struct HL{S3 p,c;};
// ================= Ґ. Сходи: обрані спускаються =================
namespace E{
float T;const float R=6.4f,PT=4.6f,NS=44;const float P2=6.2831853f;
IN float ysOf(float th){return PT*th/P2;}
F map(V p){F r=len2(p.x,p.z),th=fatan2(p.z,p.x);F w=R-r;F k=fround((p.y-th*(PT/P2)+1.0f)*(1.f/PT));F q=ffloor(th*(NS/P2));F dy=p.y-(q+.5f)*(PT/NS)-k*PT;F st=sdBox2(r-(R-1.05f),dy+.16f,1.05f,.16f)-.015f;F dys=p.y-th*(PT/P2)-k*PT;F un=sdBox2(r-(R-1.0f),dys+.55f,.95f,.25f)-.04f;
 F a=rep(th,P2/22);F po=mx(len2(a*(R-2.f),r-(R-1.98f))-.075f,fabs_(dys-.42f)-.48f);F rail=len2(r-(R-1.98f),dys-.92f)-.06f;F kn=len(v3(a*(R-2.f),dys-1.06f,r-(R-1.98f)))-.12f;
 F a2=rep(th+.15f,P2/9);F u=a2*R;F yn=rep(dys-2.45f,PT);F ar=mx(fabs_(u)-.55f,sel(yn>.35f,len2(u,yn-.35f)-.55f,fabs_(yn+.35f)-.75f));w=mx(w,-mx(ar,r-R-.7f));
 return mn(w,mn(mn(st,un),mn(po,mn(rail,kn))));}
void run(float t,Grade&g){T=t;float u=t-37;float a0=2.2f-u*.235f;const char*nm[4]={"ws_wanderer","ws_witch","ws_warden","ws_shade"};S3 lc[4],hp[4];float on[4];
 for(int i=0;i<4;i++){float th=a0-.44f+i*.285f;float q=floorf(th*NS/P2);float fr=th*NS/P2-q;float y=(q+.5f+sst(.6f,1,fr)*1.f)*(PT/NS)+.02f;float r=R-1.02f;hp[i]={cosf(th)*r,y,sinf(th)*r};on[i]=1-sst(0,.25f,t-(41.5f+i*.62f));float fl=.85f+.2f*sinf(t*11+i*2)*sinf(t*7.3f+i);float th2=th-.085f;lc[i]={cosf(th2)*(r-.22f),y+1.28f,sinf(th2)*(r-.22f)};on[i]*=fl;}
 float ac=a0+.05f;float cr=lerp(1.6f,3.1f,easeIO(u/7.5f));S3 o={-cosf(ac+.25f)*cr,ysOf(a0)+lerp(3.0f,1.5f,easeIO(u/7.5f)),-sinf(ac+.25f)*cr};Cam C=look(o,{cosf(ac)*R,ysOf(a0)+.55f,sinf(ac)*R},60,.0f);float dk=sst(41.4f,44.0f,t);
 render(C,[&](V ro,V rd,F px,F py,V&col,F&z){F t=march(map,ro,rd,.05f,40.f,130,.72f);z=t;V p=ro+rd*t;V n=nrm(map,p,.003f+.0006f*t);F r=len2(p.x,p.z),th=fatan2(p.z,p.x);V rad=v3(p.x/r,f1(0),p.z/r),tan=v3(-p.z/r,f1(0),p.x/r);V n0,n1;F a0_,a1;stoneUV(th*R,p.y,tan,v3(0,1,0),n,.8f,.4f,1.2f,n0,a0_);stone(p,n,.6f,.3f,.7f,n1,a1);I sd=r>R-.05f;V nn=sel(sd,n0,n1);V A=mix(v3(.36f,.31f,.30f),v3(.17f,.24f,.17f),ss(.5f,.75f,fbm(p*.7f,3)))*sel(sd,a0_,a1+.12f);
  F oc=ao(map,p,n,.45f);V L=v3(.014f,.014f,.034f)*(1.2f+nn.y*.8f);for(int i=0;i<4;i++)if(on[i]>.01f){V l=v3(lc[i])-p;F d=len(l);V D=l*(1.f/d);F sh=shadow(map,p+n*.03f,D,d-.15f,14.f,14);L+=plight(p,nn,rd,lc[i],{1.9f*on[i],.80f*on[i],.24f*on[i]},1.0f,f1(.15f))*(sh*.85f+.15f);}
  F dp=p.y-(ro.y-9.f);L+=v3(.40f,.13f,1.15f)*(sat(-nn.y*.5f+.5f)*1.5f/(1.f+dp*dp*.05f))*(1+dk*.8f);col=A*L*oc;F fg=1.f-fexp(-t*.03f);col=mix(col,v3(.030f,.014f,.085f)*(1+dk),fg);for(int i=0;i<4;i++)col+=v3(1.f,.45f,.14f)*(inscat(ro,rd,lc[i],t,.08f)*.030f*on[i]);col+=v3(.5f,.16f,1.5f)*(inscat(ro,rd,{0,ro.y[0]-11,0},t,3.f)*.10f);});
 for(int i=3;i>=0;i--){Bb b;b.t=nm[i];b.fr=(int)(t*7.5f+i*2)%6;b.p=hp[i];b.h=1.74f;float l=on[i];b.tint={.030f+.9f*l,.026f+.58f*l,.055f+.34f*l};b.rim={1.6f*l,.75f*l,.22f*l};b.rx=1;b.ry=.2f;b.soft=.5f;bb(C,b);S3 fp=lc[i]+S3{0,-.12f,0};if(l>.02f)flame(C,fp,.30f,t,l,i*3.3f,-.22f);else{float a=t-(41.75f+i*.62f);if(a>0)for(int j=0;j<14;j++){float y=a*(.4f+.05f*j);splat(C,fp+S3{sinf(y*5+j)*.08f*y,y,0},.05f+.10f*y,{.16f,.15f,.22f},.10f*cl(1.6f-a));}}}
 for(int j=0;j<90;j++){float s=fmodf(hs(j,1)+t*(.05f+.07f*hs(j,2)),1);float an=hs(j,3)*6.28f,r=hs(j,4)*4.6f;S3 p={cosf(an)*r,C.o.y-8+s*14,sinf(an)*r};float al=sst(38,42,t)*sinf(s*3.14f);splat(C,p,.30f,{.22f,.65f,.95f},.35f*al);splat(C,p,.05f,{.9f,1.3f,1.5f},1.5f*al);for(int q=1;q<5;q++)splat(C,p+S3{sinf(q*.6f+j)*.03f*q,-.10f*q,0},.04f,{.35f,.8f,1.f},.5f*al/q);}
 for(int i=0;i<4;i++)for(int j=0;j<10;j++){float s=fmodf(hs(j,i)+t*(.7f+.4f*hs(j,2)),1);splat(C,lc[i]+S3{(hs(j,5)-.5f)*.3f*s,s*.9f,(hs(j,6)-.5f)*.3f*s},.012f,{1.6f,.7f,.2f},on[i]*(1-s)*1.6f);}
 g.exp=.92f;}
}
// ================= Д. Боси та герої: зала з колонами =================
struct Bs{const char*t;S3 c,c2;float h,fx,fy;int part;S3 alb;float fz;};
static Bs BS[]={
 {"b_weaver",{.80f,.25f,2.1f},{.55f,.25f,1.3f},3.6f,.42f,.36f,0,{.30f,.27f,.36f},1.f},
 {"b_prism",{1.05f,.45f,2.4f},{.4f,.6f,1.8f},4.6f,.5f,.62f,1,{.30f,.26f,.42f},1.f},
 {"b_siren",{.18f,1.35f,1.5f},{.1f,.6f,.8f},4.6f,.46f,.80f,2,{.20f,.31f,.33f},1.f},
 {"b_lich",{.65f,1.5f,1.15f},{.7f,.3f,1.6f},4.7f,.55f,.80f,3,{.33f,.31f,.29f},1.f},
 {"b_rooteater",{.60f,1.5f,.25f},{.3f,.8f,.1f},4.3f,.38f,.58f,4,{.24f,.30f,.20f},1.f},
 {"b_ashsmith",{2.3f,.80f,.18f},{1.6f,.4f,.08f},4.6f,.5f,.78f,5,{.38f,.28f,.23f},1.f},
 {"b_eye",{.75f,.35f,2.2f},{.3f,.4f,1.6f},4.6f,.5f,.56f,0,{.24f,.25f,.38f},1.f},
 {"b_crimson",{2.2f,.16f,.20f},{1.3f,.05f,.08f},4.8f,.47f,.80f,6,{.36f,.22f,.23f},1.f},
 {"b_archon",{.45f,1.0f,2.3f},{.7f,.3f,1.9f},4.8f,.45f,.86f,7,{.28f,.30f,.38f},1.f},
 {"b_lord",{.95f,.32f,2.4f},{.6f,.2f,1.8f},5.2f,.5f,.76f,7,{.26f,.22f,.34f},1.f},
 {"h_wanderer",{.40f,.95f,2.0f},{1.6f,.7f,.2f},1.9f,.5f,.86f,8,{.32f,.31f,.36f},1.f},
 {"h_witch",{1.5f,.45f,1.8f},{1.6f,.7f,.2f},1.9f,.5f,.86f,8,{.34f,.29f,.36f},1.f},
 {"h_warden",{2.0f,1.15f,.35f},{1.6f,.7f,.2f},1.9f,.5f,.86f,8,{.36f,.32f,.28f},1.f},
 {"h_shade",{.45f,1.55f,.60f},{1.6f,.7f,.2f},1.9f,.5f,.86f,8,{.29f,.34f,.29f},1.f}};
namespace Fb{
float T;float wl;int kind;
F map(V p){F fl=p.y;F x=fabs_(p.x)-3.5f;F z=rep(p.z-1.f,3.6f);F a=fatan2(z,x);F r=len2(x,z);F pl=r-.42f+.035f*fabs_(fsin(a*5.f));F bs=sdBox(v3(x,p.y-.3f,z),.58f,.32f,.58f)-.03f;F cp=sdBox(v3(x,p.y-5.1f,z),.60f,.22f,.60f)-.04f;F yy=mx(p.y-5.2f,0.f);F rr=len2(p.x,yy);F vt=5.6f-rr;F rb=len2(rr-3.6f,z)-.28f;rb=mx(rb,5.1f-p.y);F d=mn(mn(fl,mx(pl,p.y-5.3f)),mn(mn(bs,cp),mn(vt,rb)));V q=v3(p.x*.9f,p.y*1.2f,p.z*.9f);F rk=noise(q*1.1f)*.5f+noise(q*2.7f)*.2f;F rub=mx(p.y-(rk-.44f)*1.1f*sat(fabs_(p.x)*.6f-.6f),p.y-.5f);return mn(d,rub*.6f);}
void run(float t,int id,float u,float D,Grade&g,bool slow){T=t;const Bs&B=BS[id];bool hero=id>=10;float bz=hero?2.6f:5.2f;float k=u/D;Tex&tx=tex(B.t);float bw=B.h*tx.w/tx.h;float fly=(id==1||id==6||id==8)?.35f+.12f*sinf(t*2):0;S3 face={(B.fx-.5f)*bw,B.fy*B.h+fly,bz};Cam C;float rev;
 if(hero){float s=id%2?1:-1;C=look({s*lerp(.55f,.12f,easeO(k)),lerp(1.0f,1.32f,k),lerp(-.10f,.55f,easeO(k*1.1f))},{s*lerp(-.10f,0,k),lerp(1.10f,1.36f,k),bz},lerp(44,38,k),s*lerp(.05f,.0f,k));rev=sst(.0f,.28f,u);}
 else if(slow){float s=id%2?1:-1;C=look({s*lerp(1.5f,.35f,easeO(k)),lerp(.7f,1.5f,easeO(k)),lerp(-1.4f,.55f,easeO(k))},lerp(S3{0,B.h*.52f+fly,bz},face,easeIO(k)*.75f),lerp(58,46,k),s*lerp(.07f,-.01f,k));rev=sst(.55f,.95f,u);}
 else{float s=id%2?1:-1;C=look({s*lerp(1.0f,.2f,k),lerp(.6f,1.3f,k),lerp(-.2f,1.0f,easeO(k))},lerp(S3{0,B.h*.55f+fly,bz},face,.5f+.4f*k),lerp(58,48,k),s*.06f*(1-k*1.4f));rev=1;}
 float fls=slow?1.6f*powf(cl(1-fabsf(u-.75f)/.35f),2):hero?1.5f*powf(cl(1-u/.4f),2):1.2f*powf(cl(1-u/.3f),2);float bk=(slow?.25f+.75f*rev:1)+fls*.8f;S3 bl={0,B.h*.55f,bz+2.2f};S3 bc=B.c*(bk*(hero?.42f:1.f));S3 kc=B.c2*(rev*.9f+fls*.5f);S3 kp={hero?-.9f:-2.4f,hero?1.7f:3.2f,bz-(hero?1.3f:2.8f)};if(hero)kc=S3{1.9f,.85f,.26f}*rev*(.9f+.12f*sinf(t*13));
 render(C,[&](V ro,V rd,F px,F py,V&col,F&z){F t=march(map,ro,rd,.05f,30.f,90,.85f);z=t;V p=ro+rd*t;auto sh=[&](V p,V rd,F t,bool sec){V n=nrm(map,p,.003f+.0008f*t);V nn;F alb;stone(p,n,.8f,.8f,.8f,nn,alb);F pud=sel(n.y>.8f,ss(.46f,.60f,fbm2(p.x*.7f+3.f,p.z*.7f,4)),f1(0))*sel(p.y<.05f,f1(1),f1(0));nn=norm(mix(nn,n+v3(fsin(p.x*9.f+T*2.f)*.012f,f1(0),fcos(p.z*8.f-T*1.7f)*.012f),pud));V A=v3(B.alb)*alb*(1.f-pud*.75f);F oc=sec?f1(1):ao(map,p,n,.5f);V L=v3(.012f,.011f,.022f)*(1.2f+nn.y);L+=plight(p,nn,rd,bl,bc*2.4f,.13f,.25f+pud*1.6f);L+=plight(p,nn,rd,kp,kc*1.5f,.22f,.1f+pud);V c=A*L*oc;F fg=1.f-fexp(-t*.05f);return std::make_pair(mix(c,bc.x+bc.y>0?v3(B.c)*(.016f*bk)+v3(.004f,.003f,.008f):c,fg),pud);};
  auto r=sh(p,rd,t,false);col=r.first;F pud=r.second;if(any(pud>.02f)){V n=v3(fsin(p.x*9.f+T*2.f)*.012f,f1(1),fcos(p.z*8.f-T*1.7f)*.012f);V rf=refl(rd,norm(n));V p2=p+v3(0,.02f,0);F t2=march(map,p2,rf,.05f,18.f,36,1.f);auto r2=sh(p2+rf*t2,rf,t2+t,true);F fr=.12f+.88f*fpow(1.f-sat(-rd.y),4.f);V gl=v3(bc)*(inscat(p2,rf,bl,t2,.35f)*.16f);col=mix(col,r2.first+gl,pud*fr*.9f);}
  F tb=(bl.z+.6f-ro.z)/rd.z;V q=ro+rd*tb;F dd=len2(q.x,(q.y-bl.y)*.9f);F nz=fbm2(q.x*.9f+T*.15f,q.y*.9f-T*.35f,5);V fogl=v3(bc)*((fexp(-dd*dd*.22f)*1.0f+fexp(-dd*.75f)*.45f)*(.25f+1.3f*nz));col+=sel(tb<t,fogl*(hero?.07f:.14f),v3(0,0,0));col+=v3(bc)*(inscat(ro,rd,bl,t,1.5f)*.022f);});
 auto fogb=[&](float zz,float a,float y){for(int i=0;i<7;i++){float x=-4+i*1.35f+sinf(t*.3f+i*2)*.6f;S3 q=C.pr({x,y+hs(i,3)*.5f,zz});if(q.z>.4f){float R=C.k*H*.5f/q.z*1.7f;splat2(q.x,q.y,R*1.5f,R*.55f,B.c*(.5f*bk)+S3{.02f,.02f,.03f},a);}}};
 fogb(bz+.9f,.10f,.25f);
 Bb b;b.t=B.t;b.p={0,fly+(hero?-.0f:0),bz};b.h=B.h*(1+.006f*sinf(t*2.6f));b.t0=t;float am=slow?.02f+.0f*k:.03f;float lit=slow?rev:1;b.tint={am+B.c2.x*.22f*lit*(1+fls),am+B.c2.y*.22f*lit*(1+fls),am+B.c2.z*.22f*lit*(1+fls)};b.tint=b.tint+S3{.52f,.52f,.56f}*(lit*(.75f+fls*.5f));b.key=kc*(hero?.55f:.75f);b.kx=-.35f;b.ky=.85f;b.kr=.55f;b.rim=B.c*(1.0f*bk+.3f);b.rx=.75f;b.ry=1;b.emi=(slow?(.6f+3.2f*sst(.12f,.4f,u)*(1-.55f*rev)):1.0f)+fls;b.fog=B.c*(.05f*bk);b.fogk=.05f;b.cut=hero?0:.28f;b.refl=.38f;b.soft=.6f;b.wob=id==2||id==6?14:id==3?8:0;if(hero){b.tint={.62f,.55f,.52f};b.key=S3{1.5f,.72f,.26f}*(rev*(.8f+.1f*sinf(t*13)));b.kx=-.45f;b.ky=.75f;b.emi=.8f;b.rim=B.c*1.1f;}bb(C,b);
 fogb(bz-.9f,.10f,.05f);
 int n=B.part==6?260:170;for(int j=0;j<n;j++){float h1=hs(j,1),h2=hs(j,2),h3=hs(j,3),h4=hs(j,4);float zz=-.2f+h3*8;float x=(h1-.5f)*(3+zz*1.1f);S3 p;S3 c=B.c;float r=.018f+.02f*h4,al=.9f;float s;
  switch(B.part){case 2:case 6:s=fmodf(h2+t*(1.1f+.4f*h4),1);p={x,5.5f*(1-s),zz};{S3 a=C.pr(p),b2=C.pr(p+S3{.0f,.22f,0});if(a.z>.4f&&a.z<9)line2(a.x,a.y,b2.x,b2.y,std::max(.5f,W*.0010f*3/a.z),B.part==6?S3{1.1f,.05f,.07f}:S3{.35f,.75f,.8f},.30f);}continue;
   case 5:case 8:s=fmodf(h2+t*(.22f+.3f*h4),1);p={x+sinf(t*2+j)*.25f*s,s*4.5f,zz};c=B.part==8&&h1>.5f?S3{1.6f,.7f,.2f}:B.c;al=1.4f*(1-s);break;
   case 1:case 7:s=fmodf(h2+t*(.04f+.05f*h4),1);p={x,s*4.5f,zz};al=.6f+.9f*powf(.5f+.5f*sinf(t*5+j*3),4);break;
   default:s=fmodf(h2+t*(.05f+.08f*h4),1);p={x+sinf(t*.8f+j)*.4f,s*4,zz};al=.9f*sinf(s*3.14f);}
  float dz=dot(p-C.o,C.f);if(dz<.25f)continue;splat(C,p,r+(dz<1.8f?.05f:0),c,dz<1.8f?.10f:al,dz<1.8f);}
 if(id==0)for(int j=0;j<9;j++){float x=(hs(j,41)-.5f)*7,x2=(hs(j,42)-.5f)*7;S3 a=C.pr({x,6,2.2f+j*.45f}),b2=C.pr({x2,.2f,2.8f+j*.4f});if(a.z>.3f&&b2.z>.3f){float px=a.x,py=a.y;for(int i=1;i<=10;i++){float q=i/10.f;float X=lerp(a.x,b2.x,q)+sinf(q*3.14f)*W*.03f*sinf(t+j),Y=lerp(a.y,b2.y,q);line2(px,py,X,Y,W*.0009f,B.c*.35f+S3{.12f,.12f,.16f},.22f*bk);px=X;py=Y;}}}
 if((id==8||id==9||id==1)&&(hs((int)(t*12),id)>.5f)){S3 q=C.pr(face);int sd=(int)(t*12);lightning(W*hs(sd,1),-20,q.x+(hs(sd,2)-.5f)*W*.7f,q.y+H*.25f*hs(sd,3),sd,B.c,.55f*rev,W*.002f);}
 S3 q=C.pr({0,B.h*.62f+fly,bz+1});g.rays=(.55f+fls*.3f)*(hero?.55f:1);g.rthr=.20f;g.rx=q.x/W;g.ry=q.y/H;g.exp=1.0f;g.flash=slow?.0f:hero?.7f*powf(cl(1-u/.16f),2):.55f*powf(cl(1-u/.13f),2);g.fl=lerp(S3{1,1,1},B.c*.5f,.4f);g.shock=hero?-1:(slow?(u>.75f?(u-.75f)*1.4f:-1):u*1.3f);if(g.shock>1.2f)g.shock=-1;g.sx=q.x/W;g.sy=q.y/H;g.sat=1.10f;}
}
