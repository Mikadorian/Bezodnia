import torch,cv2,numpy as np,glob,os,sys,time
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
C='/home/claude/cine/'
for f in [C+'title.jpg',*sorted(glob.glob(C+'b_*.png')),*sorted(glob.glob(C+'h_*.png'))]:
    n=os.path.basename(f)[:-4]; t=time.time(); im=cv2.imread(f,-1)
    if im.shape[2]==4:
        al=im[...,3]; rgb=im[...,:3].copy(); hole=(al<200).astype(np.uint8)
        rgb=cv2.inpaint(rgb,cv2.dilate(hole,np.ones((3,3),np.uint8))*0+hole,3,cv2.INPAINT_TELEA) if im.shape[0]<900 else np.where(hole[...,None]>0,cv2.dilate(np.where(hole[...,None]>0,0,rgb).astype(np.uint8),np.ones((9,9),np.uint8)),rgb)
        if n[0]=='h': rgb=cv2.resize(rgb,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA); al=cv2.resize(al,(rgb.shape[1],rgb.shape[0]),interpolation=cv2.INTER_AREA)
        o=up(rgb); a=up(cv2.merge([al]*3))[...,0]; o=np.dstack([o,a])
        s=.6 if n[0]=='h' else .85; o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    else: o=cv2.resize(up(im),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    cv2.imwrite('/home/claude/film/up/'+n+'.png',o); print(n,o.shape,'%.0fs'%(time.time()-t),flush=True)
