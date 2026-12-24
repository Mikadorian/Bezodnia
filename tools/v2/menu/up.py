import torch,cv2,numpy as np,sys,time
from spandrel import ModelLoader
m=ModelLoader().load_from_file('/home/claude/film/dl/an6.pth').model.eval(); torch.set_num_threads(2)
def up(bgr):
    H,W=bgr.shape[:2]; out=np.zeros((H*4,W*4,3),np.uint8); T=192; P=12
    for y in range(0,H,T):
        for x in range(0,W,T):
            y0,x0=max(0,y-P),max(0,x-P); y1,x1=min(H,y+T+P),min(W,x+T+P)
            a=torch.from_numpy(bgr[y0:y1,x0:x1,::-1].copy()).permute(2,0,1)[None].float()/255
            with torch.no_grad(): r=(m(a)[0].permute(1,2,0).clamp(0,1).numpy()*255).astype(np.uint8)[:,:,::-1]
            ye,xe=min(H,y+T),min(W,x+T); out[y*4:ye*4,x*4:xe*4]=r[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]
    return out
U='/mnt/user-data/uploads/'
for n,f in(('s2','4a19353f'),('s4','88d018d5')):
    t=time.time(); im=cv2.imread(U+f+'-image.png',-1)
    if im.shape[2]==4:
        a=im[...,3]; rgb=im[...,:3].copy(); rgb[a<8]=(20,8,14); al=cv2.resize(up(cv2.merge([a]*3))[...,0],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
        o=np.dstack([cv2.resize(up(rgb),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),al])
    else: o=cv2.resize(up(im),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    cv2.imwrite(n+'.png',o); print(n,o.shape,time.time()-t,flush=True)
