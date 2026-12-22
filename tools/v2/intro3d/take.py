import sys; sys.path.insert(0,'/home/claude/film')
from vo import *
import sherpa_onnx,glob,difflib,re,os
W='/home/claude/film/dl/m_sherpa-onnx-whisper-small/'
def asr(lang): return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=glob.glob(W+'*encoder.int8.onnx')[0],decoder=glob.glob(W+'*decoder.int8.onnx')[0],tokens=glob.glob(W+'*tokens.txt')[0],language=lang,num_threads=2)
UK=[('1',"Ко+жен вого+нь коли+сь був чиї+мось життя+м."),
('2a',"Під монастире+м Ти+хого По+лум'я є ра+на у сві+ті."),('2b',"Ми зве+мо її+ Безо+днею."),
('3a',"Вона+ не ма+є дна."),('3b',"Вона+ ма+є го+лод."),
('4',"Сім печа+тей трима+ли її+ сім столі+ть."),('5',"І раз за ра+зом ми посила+ли вниз одно+го з нас."),
('6a',"Сто два+дцять три о+браних."),('6b',"Жо+ден не поверну+вся."),
('7a',"Ткаля+."),('7b',"Каменярі+."),('7c',"До+нька човняра+."),('7d',"Настоя+тель."),
('8a',"Коли+сь вони+ були+ людьми+."),('8b',"Тепе+р вони+ її+ го+лод."),
('9',"Ціє+ї но+чі дзвін уда+рив сім разі+в."),('10',"Візьми+ вого+нь."),('11',"І спуска+йся."),('12',"Наре+шті.")]
EN=[('1',"Every flame was once somebody's life."),('2a',"Beneath the Monastery of the Silent Flame lies a wound in the world."),('2b',"We call it the Abyss."),
('3a',"It has no bottom."),('3b',"It has a hunger."),('4',"Seven seals have held it for seven centuries."),('5',"And time after time, we sent one of our own below."),
('6a',"One hundred and twenty-three chosen."),('6b',"Not one returned."),('7a',"The weaver."),('7b',"The masons."),('7c',"The boatman's daughter."),('7d',"The abbot."),
('8a',"They were human once."),('8b',"Now, they are its hunger."),('9',"Tonight, the bell tolled seven times."),('10',"Take up the flame."),('11',"And descend."),('12',"At last.")]
nz=lambda s:re.sub(r"[^\w ]","",s.lower().replace('+','').replace("'",'').replace('-',' ')).strip()
def pick(R,sr,cands,ref,log):
    best=None
    for a in cands:
        s=R.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(sr//4,np.float32),a.astype(np.float32),np.zeros(sr//4,np.float32)])); R.decode_stream(s); h=nz(s.result.text); q=difflib.SequenceMatcher(None,h,nz(ref)).ratio()
        if best is None or q>best[0]: best=(q,a,h)
    print(log,'%.2f %.1fs'%(best[0],len(best[1])/sr),best[2],flush=True); return best[1]
def trim(a,sr):
    e=np.convolve(np.abs(a),np.ones(256)/256,'same'); i=np.where(e>e.max()*.02)[0]; return a[max(0,i[0]-sr//50):i[-1]+sr//12]
if __name__=='__main__':
    O='/home/claude/film/vo/'; os.makedirs(O,exist_ok=True)
    R=asr('uk')
    for k,t in UK:
        sf.write(O+f'uk_{k}.wav',pick(R,22050,[trim(uk(t,1,ls,ns,nw),22050) for ls,ns,nw in((1.12,.45,.6),(1.12,.6,.8),(1.2,.5,.6),(1.05,.4,.5),(1.05,.6,.7),(1.15,.33,.4),(1.12,.667,.8),(1.0,.5,.6))],t,'uk '+k),22050)
    K='/home/claude/film/dl/kokoro/'
    T=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=K+'model.onnx',voices=K+'voices.bin',tokens=K+'tokens.txt',data_dir=K+'espeak-ng-data',lexicon=K+'lexicon-gb-en.txt'),num_threads=2)))
    print(T.num_speakers,T.sample_rate); R=asr('en')
    for k,t in EN:
        c=[]
        for sp in (.82,.9):
            g=T.generate(t,sid=26,speed=sp); c.append(trim(np.array(g.samples),T.sample_rate))
        sf.write(O+f'en_{k}.wav',pick(R,T.sample_rate,c,t,'en '+k),T.sample_rate)
