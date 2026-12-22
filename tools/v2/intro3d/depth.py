import onnxruntime as ort,cv2,numpy as np,glob,os
S=ort.InferenceSession('/home/claude/film/dl/da2s.onnx'); i=S.get_inputs()[0]; print(i.shape,[o.shape for o in S.get_outputs()])
sh=[]
for f in sorted(glob.glob('/home/claude/film/up/[bh]_*.png')):
    n=os.path.basename(f)[:-4]; im=cv2.imread(f,-1); a=im[...,3].astype(np.float32); al=np.clip((a-60)/150,0,1); ys=np.where((al*255).max(1)>40)[0]; xs=np.where((al*255).max(0)>40)[0]; im=im[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; al=al[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; h,w=al.shape
    rgb=im[...,:3]*al[...,None]+(1-al[...,None])*70; P=int(max(h,w)*1.1); C=np.full((P,P,3),70,np.float32); y0,x0=(P-h)//2,(P-w)//2; C[y0:y0+h,x0:x0+w]=rgb
    N=518; x=cv2.resize(C,(N,N),interpolation=cv2.INTER_AREA)[...,::-1]/255; x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32); d=np.squeeze(S.run(None,{i.name:x})[0]); d=cv2.resize(d,(P,P),interpolation=cv2.INTER_CUBIC)[y0:y0+h,x0:x0+w]
    m=al>.5; lo,hi=np.percentile(d[m],[2,99]); d=np.clip((d-lo)/(hi-lo),0,1)
    # заповнюємо поза силуетом, щоб край не тягнувся
    q=cv2.resize(np.where(m,d,0).astype(np.float32),(w//4,h//4),interpolation=cv2.INTER_AREA); mm=cv2.resize(m.astype(np.float32),(w//4,h//4),interpolation=cv2.INTER_AREA); num,den=q.copy(),mm.copy()
    for s in(2,5,12,30): num=np.where(den>.02,num,cv2.GaussianBlur(num,(0,0),s)); den=np.where(den>.02,den,cv2.GaussianBlur(den,(0,0),s))
    dd=num/np.maximum(den,1e-4); dd=cv2.GaussianBlur(dd,(0,0),1.6)
    # нормалі: глибина + дрібний рельєф із яскравості
    g=cv2.resize(cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2GRAY),(w//2,h//2),interpolation=cv2.INTER_AREA).astype(np.float32)/255; D=cv2.resize(dd,(w//2,h//2),interpolation=cv2.INTER_CUBIC); A=cv2.resize(al,(w//2,h//2),interpolation=cv2.INTER_AREA); dome=cv2.GaussianBlur(A,(0,0),h*.012)
    H_=D*h*.10+(cv2.GaussianBlur(g,(0,0),1.5)-cv2.GaussianBlur(g,(0,0),14))*9+dome*h*.022; gx=cv2.Sobel(H_,cv2.CV_32F,1,0,scale=.125); gy=cv2.Sobel(H_,cv2.CV_32F,0,1,scale=.125); nz=np.ones_like(gx); L=np.sqrt(gx*gx+gy*gy+1); N3=np.dstack([-gx/L,gy/L,nz/L])
    o=np.dstack([N3*127.5+127.5,D*255]).clip(0,255).astype(np.uint8); open(f'/home/claude/film/tx/n_{n}.bin','wb').write(np.array([o.shape[1],o.shape[0]],np.int32).tobytes()+o.tobytes()); v=np.hstack([cv2.resize(rgb.astype(np.uint8),(200,260)),cv2.resize(cv2.cvtColor((D*255).clip(0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR),(200,260)),cv2.resize(o[...,:3],(200,260))]); sh.append(v); print(n,flush=True)
while len(sh)%5: sh.append(sh[-1]*0)
cv2.imwrite('/tmp/dp.png',np.vstack([np.hstack(sh[k:k+5]) for k in range(0,len(sh),5)]))
