s=open('/home/claude/film/upscale.py').read().split("C='/home/claude/cine/'")[0]; exec(s)
o=up(cv2.imread('/home/claude/cine/title_en.png')); cv2.imwrite('/home/claude/film/up/title_en.png',cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
t=open('/home/claude/film/tx.py').read(); i=t.index("O='/home/claude/film/tx/'"); j=t.index("for f in glob.glob("); k=t.index("# логотип"); l=t.index("# ходьба")
b=t[i:j]+t[k:l]; b=b.replace("up/title.png","up/title_en.png").replace("wr('logo',im)","wr('logo_en',im)").replace("/tmp/logo.png","/tmp/logo_en.png")
# літери трохи виходять за рамку — додаємо їхній силует у маску
b=b.replace("gc=np.full(","a0=cv2.imread('/home/claude/film/letters.png',0); a0=cv2.resize(a0,(w,h)); m=np.maximum(m,(a0>127).astype(np.uint8)*255)\ngc=np.full(").replace("gc[small>0]=cv2.GC_FGD","gc[small>0]=cv2.GC_FGD; gc[a0>127]=cv2.GC_FGD")
exec(b)
