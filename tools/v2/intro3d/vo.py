import numpy as np,json,unicodedata,onnxruntime as ort,soundfile as sf
D='/home/claude/film/dl/m_vits-piper-uk_UA-ukrainian_tts-medium/uk_UA-ukrainian_tts-medium.onnx'
C=json.load(open(D+'.json')); P=C['phoneme_id_map']; S=ort.InferenceSession(D)
def uk(t,spk=1,ls=1.25,ns=.5,nw=.6,seed=0):
    t=unicodedata.normalize('NFD',t.lower().replace('’',"'").replace('+','\u0301')); ids=[1,0]
    for ch in t:
        if ch in P: ids+=P[ch]+[0]
        else: print('??',ch,hex(ord(ch)))
    ids.append(2)
    return S.run(None,{'input':np.array([ids],np.int64),'input_lengths':np.array([len(ids)],np.int64),'scales':np.array([ns,ls,nw],np.float32),'sid':np.array([spk],np.int64)})[0].squeeze()
