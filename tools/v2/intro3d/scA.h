#include "core.h"
// ---- камінь: цегляна кладка зі сколами ----
IN void brick(F u,F v,float bw,float bh,F&h,F&id){F r=ffloor(v/bh);F uu=u/bw+fract(r*.5f)+hsh(r,f1(3))*.3f;F c=ffloor(uu);F x=fabs_(uu-c-.5f)*2.f,y=fabs_(v/bh-r-.5f)*2.f;id=hsh(c,r,5);F e=mx(ss(.9f,1.f,x)*1.f,ss(.84f,1.f,y));h=(1.f-e)*(.75f+.25f*id);}
IN void stoneUV(F u,F v,V T,V B,V n,float bw,float bh,float bump,V&nn,F&alb){F h0,h1,h2,i,j;float e=.02f;brick(u,v,bw,bh,h0,i);brick(u+e,v,bw,bh,h1,j);brick(u,v+e,bw,bh,h2,j);F n0=noise2(u*5.f,v*5.f)*.6f+noise2(u*13.f,v*13.f)*.4f,n1=noise2((u+e)*5.f,v*5.f)*.6f+noise2((u+e)*13.f,v*13.f)*.4f,n2=noise2(u*5.f,(v+e)*5.f)*.6f+noise2(u*13.f,(v+e)*13.f)*.4f;h0+=n0*.9f;h1+=n1*.9f;h2+=n2*.9f;nn=norm(n-(T*(h1-h0)+B*(h2-h0))*(bump*.035f/e));alb=(.35f+.4f*i)*(.45f+.8f*n0)*(.35f+.65f*sat(h0));}
IN void stone(V p,V n,float bw,float bh,float bump,V&nn,F&alb){V a=v3(fabs_(n.x),fabs_(n.y),fabs_(n.z));I mxx=(a.x>a.y)&(a.x>a.z),my=(a.y>=a.x)&(a.y>a.z);F u=sel(mxx,p.z,p.x),v=sel(my,p.z,p.y);V T=sel(mxx,v3(0,0,1),v3(1,0,0)),B=sel(my,v3(0,0,1),v3(0,1,0));stoneUV(u,v,T,B,n,bw,bh,bump,nn,alb);}
IN V plight(V p,V n,V rd,S3 lp,S3 c,float fall,F gloss=f1(0)){V l=v3(lp)-p;F d2=dot(l,l);V L=l*(1.f/fsqrt(d2));F nl=sat(dot(n,L)*.85f+.15f);V h=norm(L-rd);F s=fpow(sat(dot(n,h)),28.f)*gloss;return v3(c)*((nl+s*3.f)/(1.f+d2*fall));}

// ================= А. Зала ста двадцяти трьох свічок =================
namespace A{
const float c=1.1f;float T;int mode;const int KX=4,KZ=14;
struct Cd{F x,z,h,r,base;I on;};
IN void cell(F i,F k,Cd&q){F h1=hsh(i,k,1),h2=hsh(i,k,2),h3=hsh(i,k,3),h4=hsh(i,k,4);I hero=(i==0.f)&(k==1.f);q.on=((h4>.09f)|hero)&(fabs_(i)<=(float)KX)&(k>=0.f)&(k<=(float)KZ);q.x=i*c+sel(hero,f1(0),(h1-.5f)*.55f);q.z=k*c+sel(hero,f1(0),(h2-.5f)*.55f);q.h=sel(hero,f1(.5f),.16f+.6f*h3*h3+.1f*h1);q.r=.07f+.035f*h2;q.base=mn(mx(ffloor(q.z/2.2f),0.f),6.f)*.32f;}
struct Cs{float x,z,h,r,base;bool on;};
Cs cellS(int i,int k){Cd q;cell(f1(i),f1(k),q);return{q.x[0],q.z[0],q.h[0],q.r[0],q.base[0],q.on[0]!=0};}
float litS(int i,int k){float h=hs(i,k,9);bool hero=i==0&&k==1;if(mode==0){if(hero)return sst(.7f,1.3f,T);float d=hypotf(i*c,(k-1)*c);return sst(0,.35f,T-(4.0f+d*.17f+h*.5f));}
 float t0=46.6f+(KZ-k)*.27f+h*.5f;if(hero)t0=51.35f;return 1-sst(0,.22f,T-t0);}
F lit(F i,F k){F h=hsh(i,k,9);I hero=(i==0.f)&(k==1.f);if(mode==0){F d=len2(i*c,(k-1.f)*c);return sel(hero,f1(sst(.7f,1.3f,T)),ss(0.f,.35f,T-(4.0f+d*.17f+h*.5f)));}
 F t0=sel(hero,f1(51.35f),46.6f+((float)KZ-k)*.27f+h*.5f);return 1.f-ss(0.f,.22f,T-t0);}
F floorD(V p){F n=mn(mx(ffloor(p.z/2.2f),-1.f),6.f);F hc=mx(n,0.f)*.32f;F d=p.y-hc;F dz=(n+1.f)*2.2f-p.z,dy=p.y-(mx(n+1.f,0.f)*.32f);F X=mx(dz,0.f);F s=sel(dy>0.f,fsqrt(X*X+dy*dy),X);return mn(d,sel((n<6.f)&(n>=0.f),s,f1(9)));}
F candD(V p){F i=mn(mx(fround(p.x/c),-(float)KX),(float)KX),k=mn(mx(fround(p.z/c),0.f),(float)KZ);Cd q;cell(i,k,q);V l=v3(p.x-q.x,p.y-q.base-q.h*.5f,p.z-q.z);F an=noise2(fatan2(l.z,l.x)*2.f+i*7.f,l.y*2.f+k)*.028f*sat(l.y/q.h+.9f);F d=len2(l.x,l.z)-q.r-an,y=fabs_(l.y)-q.h*.5f;F X=mx(d,0.f),Y=mx(y,0.f);F dc=fsqrt(X*X+Y*Y)+mn(mx(d,y),0.f)-.008f;dc=sel(q.on,dc,f1(9));F bd=c*.5f-mx(fabs_(p.x-i*c),fabs_(p.z-k*c));return mn(dc,mx(mx(bd,.0f)+.13f,p.y-2.95f));}
F archD(V p){F yy=mx(p.y-5.2f,0.f);F r=len2(p.x,yy);F w=6.7f-r;F z=rep(p.z-1.1f,4.4f);F rib=len2(r-6.55f,z)-.3f;V q=v3(fabs_(p.x)-5.6f,p.y,z);F a=fatan2(q.z,q.x);F pl=len2(q.x,q.z)-.42f+.03f*fabs_(fsin(a*6.f));F bs=sdBox(v3(q.x,q.y-.35f-.0f,q.z),.6f,.9f,.6f)-.03f;F cp=sdBox(v3(q.x,q.y-5.2f,q.z),.6f,.18f,.6f)-.04f;return mn(mn(w,rib),mn(mx(pl,p.y-5.4f),mn(bs,cp)));}
F map(V p){F e=19.f-p.z;return mn(mn(floorD(p),candD(p)),mn(archD(p),mn(e,p.z+14.f)));}
void run(float t,int m){T=t;mode=m;Cam C;float u;
 if(m==0){float k=easeIO((t-2.7f)/5.6f);S3 a={.16f+.05f*sinf(t*.4f),.80f,.42f},b={0,3.0f,-6.2f};S3 o=lerp(a,b,k);o.y+=.55f*sinf(k*3.14159f);C=look(o,lerp(S3{0,.74f,1.1f},S3{0,2.2f,9},powf(k,.8f)),lerp(38,58,k),.02f*sinf(t*.5f));}
 else{u=(t-44.5f)/7.5f;float k=easeIO(u*1.02f);C=look(lerp(S3{1.5f,3.3f,-4.6f},S3{.10f,1.02f,-.55f},k),lerp(S3{0,1.9f,9},S3{0,.72f,1.1f},k),lerp(56,42,k),.03f*(1-k));}
 float win=m==0?sst(4.2f,7.f,t)*.9f:.9f-.45f*sst(47,51,t);S3 wp={0,6.2f,18.6f};float amb=m==0?sst(4,7.5f,t):1.f-.75f*sst(47.f,50.6f,t);
 render(C,[&](V ro,V rd,F px,F py,V&col,F&z){F t=march(map,ro,rd,.02f,34.f,mode?190:150,.86f);z=t;V p=ro+rd*t;V n=nrm(map,p,.002f+.0008f*t);F dc=candD(p),df=floorD(p),da=archD(p);I cd=(dc<df)&(dc<da)&(dc<.02f+.002f*t);F i=fround(p.x/c),k=fround(p.z/c);
  V nn;F alb;stone(p,n,.95f,.5f,1.f,nn,alb);V A=mix(v3(.36f,.31f,.29f),v3(.25f,.24f,.32f),sat(p.y*.12f))*alb;F gl=sel(n.y>.7f,.35f+.65f*ss(.45f,.7f,fbm2(p.x*.7f,p.z*.7f,3)),f1(.1f));Cd q0;cell(i,k,q0);
  F hh=sat((p.y-q0.base)/q0.h);A=sel(cd,v3(.86f,.74f,.56f),A);nn=sel(cd,n,nn);gl=sel(cd,f1(.35f),gl);
  F oc=ao(map,p,n,.45f);V L=v3(0,0,0);
  for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){F I_=i+(float)a,K_=k+(float)b;Cd q;cell(I_,K_,q);F l=lit(I_,K_)*sel(q.on,f1(1),f1(0));l=l*(.82f+.3f*noise2(T*6.f+I_*3.1f,K_*5.7f));V lv=v3(q.x,q.base+q.h+.16f,q.z)-p;F d2=dot(lv,lv);V Ld=lv*(1.f/fsqrt(d2));F nl=sat(dot(nn,Ld)*.85f+.15f);F sp=fpow(sat(dot(nn,norm(Ld-rd))),40.f)*gl;F sh=sel((n.y>.5f)&(d2>0.f),ss(.0f,.16f,len2(lv.x,lv.z))*.7f+.3f,f1(1));L+=v3(1.f,.50f,.19f)*(l*sh*(nl+sp*5.f)*1.0f/(.06f+d2*1.25f));}
  // сукупне тепло від поля свічок
  F zf=sat((p.z+7.f)/9.f)*sat((24.f-p.z)/8.f);F far=0.f*zf;{for(int b=0;b<5;b++){float zz=1.5f+b*3.4f;float l=0;for(int g=-4;g<=4;g+=2)l+=litS(g,(int)(zz/c))*.2f;L+=plight(p,nn,rd,{0,1.4f+b*.45f,zz},{1.5f*l,.72f*l,.27f*l},.10f,gl*.35f);}}(void)far;
  L+=plight(p,nn,rd,wp,{.9f*win,.62f*win,2.2f*win},.012f,gl*1.5f);L+=v3(.012f,.011f,.022f)*(1.f+n.y);
  col=A*L*oc;
  // просвічування воску
  V sss=v3(1.5f,.52f,.14f)*(fpow(hh,3.f)*1.5f+hh*.12f)*lit(i,k);col=sel(cd,col+sss*oc,col);
  // вітражна роза
  F rw=len2(p.x,p.y-6.2f);I onW=(p.z>18.9f)&(rw<2.5f);F an=fatan2(p.y-6.2f,p.x);F pet=fabs_(fsin(an*6.f));F lead=ss(.03f,.09f,fabs_(rw-1.3f))*ss(.03f,.09f,fabs_(rw-.55f))*ss(.05f,.2f,pet)*ss(2.5f,2.38f,rw);F hv=hsh(ffloor(an*1.9098593f+20.f),ffloor(rw*1.3f),4);V wc=mix(v3(.55f,.22f,1.6f),v3(.2f,.55f,1.7f),hv);wc=mix(wc,v3(1.6f,.35f,.8f),ss(.75f,.9f,hv));col=sel(onW,wc*(lead*win*1.5f)+v3(.004f,.003f,.008f),col);
  F fg=1.f-fexp(-t*.022f);col=mix(col,v3(.030f*amb+.004f,.020f*amb+.003f,.045f*amb+.006f),fg);col+=v3(.55f,.34f,1.2f)*(inscat(ro,rd,wp,t,1.2f)*.42f*win);
  col+=v3(1.f,.45f,.16f)*(inscat(ro,rd,{0,1.6f,7},t,3.f)*.10f*amb*(m==0?1.f:1.f-sst(47,50,T)));
 });
 for(int k=KZ;k>=0;k--)for(int i=-KX;i<=KX;i++){Cs q=cellS(i,k);if(!q.on)continue;float l=litS(i,k);S3 p={q.x,q.base+q.h+.012f,q.z};S3 s=C.pr(p),s2=C.pr(p+S3{0,.055f,0});if(s.z>.1f&&s.z<6){float w=C.k*H*.5f/s.z*.006f;for(int j=0;j<10;j++){float g=j/9.f;splat2(lerp(s.x,s2.x,g)+g*g*w,lerp(s.y,s2.y,g),w*1.5f,w*1.5f,{-.25f,-.22f,-.18f},1.f);}}
  flame(C,p+S3{0,.035f,0},i==0&&k==1?.17f:.15f+.05f*hs(i,k,6),t,l*(m==0&&t<1.35f&&t>.7f?1.35f:1.f),hs(i,k,7)*40,m==1?.5f*sst(46,47,t)*sinf(t*5+k):0);
  if(m==1&&l<.98f){float t0=46.6f+(KZ-k)*.27f+hs(i,k,9)*.5f;if(i==0&&k==1)t0=51.35f;float a=t-t0;if(a>0&&a<3.2f){for(int j=0;j<16;j++){float g=j/16.f,y=a*(.35f+.55f*g);if(g>a*2)continue;splat(C,p+S3{sinf(y*4+i+g*2)*.06f*y,y,cosf(y*3+k)*.05f*y},.05f+.10f*y,{.16f,.15f,.20f},.10f*(1-a/3.2f)*(1-g*.6f));}
    splat(C,p+S3{sinf(a*2+i)*.15f,a*1.1f+.1f,0},.16f,{.35f,.9f,1.2f},.55f*cl(a*3)*cl(1.6f-a*.6f));splat(C,p+S3{sinf(a*2+i)*.15f,a*1.1f+.1f,0},.05f,{1,1.3f,1.4f},1.2f*cl(a*3)*cl(1.6f-a*.6f));}}}
 for(int j=0;j<170;j++){float a=hs(j,1),b=hs(j,2),d=hs(j,3);float y=fmodf(a*6+t*(.12f+.25f*b),6);S3 p={(hs(j,4)-.5f)*9+sinf(t*.6f+j)*.3f,y,-3+hs(j,5)*18};splat(C,p,.018f+.02f*d,{1.f,.6f,.3f},.55f*amb*(.4f+.6f*sinf(t*2+j)*sinf(t*2+j))*cl(y));}
 if(m==0&&t<4.5f)for(int j=0;j<26;j++){float a=t-.75f-hs(j,8)*.25f-(j>13?hs(j,9)*3:0);if(a<0||a>1.6f)continue;float an=hs(j,1)*6.28f;S3 p={sinf(an)*a*.10f,.78f+a*(.30f+.3f*hs(j,2)),1.1f+cosf(an)*a*.1f};splat(C,p,.0055f,{1.5f,.7f,.22f},1.6f*(1-a/1.6f));}
}}
