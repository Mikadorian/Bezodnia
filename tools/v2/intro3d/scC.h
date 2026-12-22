IN F link(F l,F a,F b,float h,float r,float w){return len2(len2(mx(fabs_(l)-h,0.f),a)-r,b)-w;}
// ================= В. Шахта Безодні й око на дні =================
static inline float em_(float t){return sst(23.9f,24.4f,t);}
namespace Cs_{
float T,eyeY;const float R=5.6f;
F map(V p){F r=len2(p.x,p.z),th=fatan2(p.z,p.x);float N=12;F a=rep(th,6.2831853f/N);F u=a*R;F y=rep(p.y,6.5f);F lvl=fround(p.y*(1.f/6.5f));F w=R-r;
 F ar=mx(fabs_(u)-.78f,sel(y>.8f,len2(u,y-.8f)-.78f,fabs_(y+.6f)-1.4f));F nv=mx(ar,r-R-1.3f);w=mx(w,-nv);
 F c=len2(fabs_(u)-1.466f,r-R)-.30f;F led=sdBox2(r-R,y-2.6f,.75f,.20f)-.03f;F led2=sdBox2(r-R,y-2.2f,.45f,.14f)-.02f;F cr=mx(sdBox2(r-R+.55f,y-2.98f,.09f,.22f),fabs_(rep(th*R,.7f))-.2f);
 F d=mn(mn(w,c),mn(mn(led,led2),cr));
 F L2=fround(p.y*(1.f/13.f));F yb=p.y-L2*13.f-2.2f;F an=hsh(L2,f1(3),1)*3.14159f;F cs=fcos(an),sn=fsin(an);F bx=p.x*cs+p.z*sn,bz=p.z*cs-p.x*sn;F gap=2.1f+1.9f*hsh(L2,f1(7),2);F jag=noise(v3(bz*2.5f,yb*3.f,L2*7.f))*.9f;F br=mx(sdBox(v3(bx,yb,bz),7.f,.22f,.62f)-.02f,gap+jag-fabs_(bx-(hsh(L2,f1(9),3)-.5f)*1.0f));F brr=mx(sdBox(v3(bx,yb-.42f,fabs_(bz)-.56f),7.f,.22f,.07f),gap+jag+.4f-fabs_(bx-(hsh(L2,f1(9),3)-.5f)*1.0f));d=mn(d,mn(br,brr));
 for(int i=0;i<4;i++){float A=i*1.7f+.4f,rr=2.6f+.45f*i;float X=cosf(A)*rr,Z=sinf(A)*rr;F ya=rep(p.y+i*.1f,.60f),yb2=rep(p.y+i*.1f+.30f,.60f),X_=p.x-X,Z_=p.z-Z;F lk=mn(link(ya,X_,Z_,.13f,.075f,.028f),link(yb2,Z_,X_,.13f,.075f,.028f));d=mn(d,mx(lk,len2(p.x-X,p.z-Z)-.4f));}
 (void)lvl;return d;}
void run(float t,Grade&g){T=t;Cam C;float u=t-19.5f;float y=-u*3.2f-powf(u,2.1f)*.95f;S3 o={.9f*sinf(u*.45f+.4f),y,.9f*cosf(u*.45f+.4f)};float open=sst(24.4f,25.3f,t);float a=u*.24f;float til=lerp(.55f,.05f,sst(1.0f,4.5f,u));S3 f=norm(S3{sinf(a)*til,-1,cosf(a)*til});Cam Cc;Cc.o=o;Cc.f=f;S3 up={sinf(a),0.12f,cosf(a)};Cc.r=norm(cross(up,f));Cc.u=cross(Cc.f,Cc.r);Cc.k=1/tanf(lerp(66,74,sst(4,9,u))*.00872665f);C=Cc;
 float dist=lerp(120,13.5f,powf(cl(u/9.5f),.75f));eyeY=y-dist;float glowp=(1-.75f*sst(24.0f,24.5f,t)*(1-open))*(1.f+.15f*sinf(t*5));
 S3 vc={.60f,.20f,1.75f};float blink=open*(1-1.f*powf(cl(1-fabsf(t-27.25f)/.14f),1.f));float rush=powf(cl((t-28.0f)/1.0f),2);
 render(C,[&](V ro,V rd,F px,F py,V&col,F&z){float tm=dist+3;F t=march(map,ro,rd,.05f,tm,120,.92f);F te=(eyeY-ro.y)/rd.y;V pe=ro+rd*te;I eh=(rd.y<0.f)&(te>0.f)&(te<=t);t=sel(eh,te,mn(t,tm));z=t;V p=ro+rd*t;V n=nrm(map,p,.003f+.0008f*t);
  F th=fatan2(p.z,p.x),r=len2(p.x,p.z);V nn;F alb;V rad=v3(p.x/r,f1(0),p.z/r),tan=v3(-p.z/r,f1(0),p.x/r);I sd=fabs_(dot(n,rad))>.55f;V n1;F a1;stoneUV(th*R,p.y,tan,v3(0,1,0),n,.85f,.42f,1.1f,nn,alb);stone(p,n,.8f,.4f,1.f,n1,a1);nn=sel(sd,nn,n1);alb=sel(sd,alb,a1);V A=mix(v3(.30f,.27f,.36f),v3(.20f,.25f,.24f),fbm(p*.5f,3))*alb;
  F oc=ao(map,p,n,.6f);V L=v3(.040f,.036f,.080f)*(1.f+nn.y);
  // лампи в нішах: гаснуть з глибиною
  F lv=fround(p.y*(1.f/6.5f));F ni=fround(th*(12/6.2831853f));for(int dy=-1;dy<=1;dy++){F l=lv+(float)dy;for(int k=-1;k<=1;k++){F m=ni+(float)k;F mm=m-12.f*ffloor(m*(1.f/12.f));F h=hsh(mm,l,4);F on=sel(h>.55f,f1(1),f1(0))*ss(-95.f,-25.f,l*6.5f);F an=m*(6.2831853f/12.f);V lp=v3(fcos(an)*(R+.35f),l*6.5f-.9f,fsin(an)*(R+.35f));V d=lp-p;F d2=dot(d,d);V D=d*(1.f/fsqrt(d2));L+=v3(1.5f,.70f,.22f)*(on*(sat(dot(nn,D)*.8f+.2f))/(.12f+d2*.75f)*(.8f+.3f*noise2(T*6.f+h*90.f,l)));}}
  F below=sat(-nn.y*.6f+.4f);F de=p.y-eyeY;L+=v3(vc)*(below*(glowp*11.f+.8f)/(1.f+de*de*.0060f))+v3(vc)*(sat(dot(nn,rd*-1.f))*.05f);
  L+=plight(p,nn,rd,{ro.x[0],ro.y[0]-1.2f,ro.z[0]},{1.2f,1.0f,1.8f},.07f);
  col=A*L*oc;
  // око
  F er=len2(pe.x,pe.z);float ca=cosf(-a),sa=sinf(-a);F ex=(pe.x*ca+pe.z*sa),ez=(pe.z*ca-pe.x*sa);F eu=ex/R,ev=ez/R;F ea=fatan2(ev,eu),rr=er/R;float lk=.05f*sinf(T*1.3f);F iu=eu-lk,iv=ev;F ir=len2(iu,iv),ia=fatan2(iv,iu);F fil=fbm(v3(fcos(ia)*6.2f,fsin(ia)*6.2f,ir*4.2f-T*.35f),4);F fi2=noise2(fsin(ia)*14.f+20.f,fcos(ia)*14.f+ir*3.f+20.f);float pup=.13f+.05f*(1-sst(25.2f,26.0f,T))*2.f+.012f*sinf(T*7);F ps=len2(iu*2.3f,iv*.80f);
  V iris=mix(v3(.35f,.05f,1.5f),v3(1.9f,.75f,3.4f),ss(.25f,.75f,fil))*(.35f+1.5f*ss(.62f,.30f,ir)*fi2+1.6f*ss(.34f,.16f,ir))+v3(2.8f,1.5f,.5f)*ss(.30f,.17f,ir)*fil*1.5f;iris=iris*ss(.60f,.54f,ir)*ss(pup*.92f,pup*1.35f,ps);F vein=fbm(v3(fcos(ea)*3.f,fsin(ea)*3.f,rr*3.5f),5);V scl=mix(v3(.10f,.035f,.12f),v3(.55f,.05f,.16f),ss(.52f,.60f,vein)*ss(.45f,.8f,rr))*1.2f;V ey=sel(ir<.60f,iris,scl*ss(.58f,.72f,ir));ey+=v3(1.8f,1.7f,2.2f)*ss(.075f,.03f,len2(iu+.17f,iv-.20f));
  F lidw=(1.f-eu*eu*.92f);F lid=fabs_(ev)-mx(lidw,0.f)*blink*.80f;F skin=fbm2(eu*7.f,ev*7.f,4);V ls=v3(.10f,.05f,.14f)*(.3f+skin)*(1.f+2.f*ss(.10f,.0f,lid))+v3(.50f,.12f,1.3f)*ss(.09f,.0f,lid)*(.2f+.8f*blink);ey=mix(ey,ls,ss(-.015f,.02f,lid));
  F s_a=ea+rr*2.4f+T*.3f;F sw=fbm(v3(fcos(s_a)*1.6f,fsin(s_a)*1.6f,rr*4.f-T*.5f),4);V gl=v3(vc)*(1.4f+2.6f*sw)*ss(1.1f,.0f,rr)*1.5f;float em=sst(23.9f,24.5f,T);ey=mix(gl*glowp,ey,f1(em));col=sel(eh,ey,col);z=sel(eh,te,z);
  F fg=1.f-fexp(-t*.021f);col=mix(col,v3(.055f,.020f,.16f)*glowp,sel(eh,fg*.55f*(1.f-.6f*em),fg*.85f));
  F mv=fbm(ro*.35f+rd*2.6f+v3(0,T*.9f,0),3);col+=v3(vc)*(inscat(ro,rd,{0,eyeY+5,0},t,6.f)*(.10f+.18f*mv)*glowp);
  col+=v3(1.8f,.6f,3.4f)*(rush*rush*.9f);
 });
 for(int j=0;j<260;j++){float s=22;float h=hs(j,1)*s;float yy=C.o.y-1-fmodf(fmodf(h+C.o.y*(-.9f)*0-t*(2.2f+2*hs(j,2)),s)+s,s);float an=hs(j,3)*6.28f,r=sqrtf(hs(j,4))*5.2f;S3 p={cosf(an)*r,yy,sinf(an)*r};S3 q=C.pr(p);if(q.z<.3f)continue;float dz=q.z;splat(C,p,.02f+.03f*cl((2.5f-dz)*.5f),hs(j,5)>.7f?S3{1.2f,.6f,.25f}:S3{.75f,.5f,1.5f},dz<2.5f?.25f:.7f,dz<2.5f);}
 g.rays=.55f*(1-em_(t));g.rthr=.5f;S3 q=C.pr({0,eyeY,0});g.rx=q.x/W;g.ry=q.y/H;g.flash=.9f*powf(cl((t-28.6f)/.85f),2);g.fl={.75f,.45f,1.f};g.shock=t>25.25f?(t-25.25f)*1.5f:-1;g.sx=g.rx;g.sy=g.ry;if(g.shock>1.3f)g.shock=-1;g.exp=1.1f;}
}
// ================= Г. Сім печатей =================
namespace D{
float T;const float R=9.5f;
F map(V p){F r=len2(p.x,p.z),th=fatan2(p.z,p.x);F a=rep(th,6.2831853f/14);F u=a*R;F w=R-r;F y=rep(p.y-3.f,7.f);F ar=mx(fabs_(u)-1.3f,sel(y>1.2f,len2(u,y-1.2f)-1.3f,fabs_(y+.9f)-2.1f));w=mx(w,-mx(ar,r-R-2.2f));F cl=len2(fabs_(u)-2.13f,r-R)-.38f;F led=sdBox2(r-R,y-3.2f,.9f,.22f)-.03f;F d=mn(mn(w,cl),led);
 F fl=mx(p.y+3.2f,2.3f-r);F st=mx(p.y+3.2f-.25f,mx(r-4.6f,3.4f-r));F st2=mx(p.y+3.2f-.55f,mx(r-3.9f,2.9f-r));F rim=len2(r-2.75f,p.y+2.7f)-.26f;d=mn(d,mn(mn(fl,st),mn(st2,rim)));
 F a7=rep(th+.2f,6.2831853f/7);V q=v3(r*fcos(a7)-7.4f,p.y,r*fsin(a7));F ob=mx(sdBox(v3(q.x,q.y+1.2f,q.z),.36f-.0f,2.3f,.36f)-.02f,(fabs_(q.x)+fabs_(q.z))*.7f+(q.y-1.4f)*.35f-.28f);ob=mn(ob,sdBox(v3(q.x,q.y+3.0f,q.z),.55f,.3f,.55f)-.02f);d=mn(d,ob);
 // ланцюги від обелісків до стовпа
 V c=v3(q.x+2.3f,q.y-(.35f+.17f*(q.x+2.3f)*(q.x+2.3f)),q.z);F xa=rep(q.x,.72f),xb=rep(q.x+.36f,.72f);F ch=mn(link(xa,c.y,c.z,.155f,.088f,.034f),link(xb,c.z,c.y,.155f,.088f,.034f));ch=mx(ch,fabs_(q.x+2.35f)-2.35f);return mn(d,ch*.85f);}
void run(float t,Grade&g){T=t;float u=t-29;float br=sst(34.6f,36.6f,t);float a=.5f+u*.17f;float rr=lerp(7.0f,6.0f,easeIO(u/8));Cam C=look({sinf(a)*rr,lerp(-1.6f,2.6f,easeIO(u/8)),-cosf(a)*rr},{0,lerp(1.2f,2.4f,easeIO(u/8)),0},68,.04f*sinf(u*.5f));
 S3 cw={2.2f,1.05f,.34f},cv={.85f,.28f,2.5f};float shk=br*(1-sst(36.2f,37,t))*.05f;C.o=C.o+S3{shk*sinf(t*61),shk*sinf(t*73),0};float fire=(1-.72f*br)*(.92f+.12f*sinf(t*9)*sinf(t*5.3f));S3 fc=lerp(cw,cv,br);
 float al[7],yy[7],rad[7];for(int i=0;i<7;i++){float s=29.25f+i*.36f;al[i]=sst(0,.45f,t-s)*(1-0.f);yy[i]=-2.3f+i*1.45f+.10f*sinf(t*1.3f+i)+(1-easeO((t-s)/.6f))*2.2f;rad[i]=2.55f-.10f*i+.25f*fabsf(3-i)*.3f;}
 render(C,[&](V ro,V rd,F px,F py,V&col,F&z){F t=march(map,ro,rd,.05f,40.f,120,.9f);z=t;V p=ro+rd*t;V n=nrm(map,p,.003f+.0008f*t);F r=len2(p.x,p.z),th=fatan2(p.z,p.x);V rad_=v3(p.x/r,f1(0),p.z/r),tan=v3(-p.z/r,f1(0),p.x/r);V n0,n1;F a0,a1;stoneUV(th*R,p.y,tan,v3(0,1,0),n,1.1f,.55f,1.f,n0,a0);stone(p,n,.9f,.9f,.8f,n1,a1);I sd=(r>8.4f)&(fabs_(n.y)<.7f);V nn=sel(sd,n0,n1);V A=v3(.34f,.31f,.36f)*sel(sd,a0,a1);F gl=sel(n.y>.7f,.8f*ss(.42f,.62f,fbm2(p.x*.8f,p.z*.8f,4)),f1(.12f));
  F oc=ao(map,p,n,.7f);V L=v3(.014f,.013f,.028f)*(1.3f+nn.y);for(int i=0;i<4;i++){S3 lp={0,-2.0f+i*2.1f,0};L+=plight(p,nn,rd,lp,fc*(fire*.8f),.085f,gl);}
  // золоті руни на обелісках та підлозі
  F a7=rep(th+.2f,6.2831853f/7);V q=v3(r*fcos(a7)-7.4f,p.y,r*fsin(a7));I ob=(fabs_(q.x)<.42f)&(fabs_(q.z)<.42f)&(p.y>-2.6f)&(p.y<1.6f)&(fabs_(n.y)<.4f);F ru=sel(fabs_(n.x*fcos(th-a7)+n.z*fsin(th-a7))>.6f,q.z,q.x);F gy=p.y*2.6f,gc=ffloor(gy);F gu=ru*3.6f,gv=gy-gc-.5f;F h=hsh(gc,fround((th-a7)*3.f),7);F gd=mn(mx(fabs_(gu)-.05f,fabs_(gv)-.36f),mn(mx(fabs_(gu-gv*(h*1.6f-.8f)-.16f)-.05f,fabs_(gv-.1f)-.22f),mx(fabs_(gu+gv*(1.f-h*1.7f)+.1f)-.05f,fabs_(gv+.12f)-.18f)));F gr=ss(.04f,-.02f,gd)*ss(.9f,.8f,fabs_(gu));
  col=A*L*oc;col=sel(ob,col+v3(fc)*(gr*(.9f+.4f*fsin(T*3.f+gc))),col);F fr=mn(fabs_(r-6.f),fabs_(r-6.45f));I fl=(n.y>.8f)&(p.y<-3.1f)&(r>4.7f);F fg7=fabs_(fsin(th*24.5f))*ss(.2f,.1f,fabs_(r-6.22f));col=sel(fl,col+v3(fc)*((ss(.05f,.01f,fr)+ss(.6f,.8f,fg7)*.8f)*(.55f+.3f*fsin(T*2.f+th*7.f))),col);
  // стовп вогню: об'єм
  F bq=(rd.x*ro.x+rd.z*ro.z),aq=rd.x*rd.x+rd.z*rd.z;F tc=-bq/aq;F cr2=ro.x*ro.x+ro.z*ro.z-bq*bq/aq;float R0=2.0f;F hd=fsqrt(mx(R0*R0-cr2,0.f)/aq);I in=cr2<R0*R0;V ac=v3(0,0,0);if(any(in)){for(int i=0;i<16;i++){F s=tc+hd*((i+.5f)/8.f-1.f);V q=ro+rd*s;F rr=len2(q.x,q.z);F ww=.55f+.42f*fsin(q.y*.9f-T*2.2f)*.35f+.20f*q.y*.12f;V qn=v3(q.x*1.5f,q.y*.85f-T*3.4f,q.z*1.5f);F nz=fbm(qn+v3(fsin(q.y*1.3f-T*2.f)*.5f,0.f*q.y,fcos(q.y*1.1f-T*1.7f)*.5f),4);F dn=sat((nz*1.9f-.45f)-rr/(ww*1.55f)*.62f);dn=dn*sel((s<t)&in,f1(1),f1(0))*ss(-3.4f,-2.7f,q.y)*ss(14.f,6.f,q.y);F ht=sat(dn*2.2f);ac+=mix(v3(fc)*.55f,v3(2.6f,2.0f,1.2f)*(1.f-br*.55f)+v3(.4f,0,1.6f)*br,ht*ht)*(dn*hd*1.35f);}}
  col+=ac*fire*.62f;
  for(int i=0;i<7;i++){if(al[i]<=0)continue;float tl=.10f*sinf(T*.8f+i*2)+br*(.25f*sinf(i*2.1f+T*2));F tp=(yy[i]-ro.y)/(rd.y);V q=ro+rd*tp;F tt=(f1(yy[i])+q.x*tl-ro.y)/rd.y;q=ro+rd*tt;F rr=len2(q.x,q.z)/rad[i];I ok=(tt>0.f)&(tt<t)&(rr<1.1f)&(rr>.45f);if(!any(ok))continue;F an=fatan2(q.z,q.x)+T*(i%2?.35f:-.28f)*(1+br*2);F aa=.012f+fabs_(tt*.0010f/mx(fabs_(rd.y),.05f));auto lnn=[&](F d,float w){return ss(1.f,0.f,(fabs_(d)-w)/aa);};F e=lnn(rr-1.f,.018f)*1.2f+lnn(rr-.955f,.004f)+lnn(rr-.72f,.008f)+lnn(rr-.68f,.003f)+lnn(rr-.52f,.012f);
   F k=an*(24/6.2831853f),ki=ffloor(k);F gu=(k-ki-.5f)*1.0f,gv=(rr-.838f)*6.5f;F h=hsh(ki,f1((float)i),3),h2=hsh(ki,f1((float)i),8);F w_=.045f+aa*2.f;auto sw=[&](F x){return 1.f-sat((x-w_*.6f)/w_);};F g1=sw(mx(fabs_(gu),fabs_(gv)-.42f)),g2=sw(mx(fabs_(gu*.8f-gv*(h*1.5f-.75f)-.10f),fabs_(gv-.1f)-.28f)),g3=sw(mx(fabs_(gu*.8f+gv*(h2*1.5f-.75f)+.12f),fabs_(gv+.15f)-.24f));e+=mx(g1,mx(g2,g3))*.95f;F k7=an*(7/6.2831853f);F s7=fabs_(fract(k7)-.5f);e+=ss(.06f,.03f,len2(s7*.9f,rr-.60f)*1.f)*1.2f;e+=ss(1.02f,.95f,rr)*ss(.5f,.55f,rr)*.045f;
   F crk=ss(.05f,.0f,fabs_(noise2(q.x*2.2f+i*5.f,q.z*2.2f)-.5f))*br;S3 sc=lerp(S3{2.0f,1.05f,.32f},S3{1.0f,.30f,2.6f},cl(br*2.2f-i*.17f));e=e*(1.f-crk*.9f)*(br>0?.75f+.25f*fsin(f1(T*37+i*9)):f1(1.f));col+=v3(sc)*(sel(ok,e,f1(0))*al[i]*(.50f+1.1f*powf(cl(1-(T-29.25f-i*.36f-.35f)/.5f),2.f)*(T>29.3f+i*.36f)));}
  F fg=1.f-fexp(-t*.028f);col=mix(col,v3(fc)*.020f+v3(.008f,.007f,.02f),fg);col+=v3(fc)*(inscat(ro,rd,{0,0,0},t,1.6f)*.055f*fire)+v3(fc)*(inscat(ro,rd,{0,5,0},t,2.f)*.04f*fire);});
 for(int j=0;j<240;j++){float s=fmodf(hs(j,1)+t*(.10f+.16f*hs(j,2)),1);float y=-3+s*11,an=hs(j,3)*6.28f+t*.5f+y*.3f,r=.6f+hs(j,4)*3.2f*(.4f+s);splat(C,{cosf(an)*r,y,sinf(an)*r},.022f+.02f*hs(j,5),lerp(S3{1.6f,.75f,.22f},S3{1.f,.4f,2.2f},br),1.1f*sst(0,.1f,s)*(1-s));}
 if(br>0)for(int i=0;i<3;i++){float ph=floorf(t*13)+i*7;if(hs((int)ph,3)>.45f){float A=hs((int)ph,4)*6.28f;S3 a=C.pr({cosf(A)*2.3f,-2+7*hs((int)ph,5),sinf(A)*2.3f}),b=C.pr({cosf(A+.4f)*8.6f,-1+7*hs((int)ph,6),sinf(A+.4f)*8.6f});if(a.z>.5f&&b.z>.5f)lightning(a.x,a.y,b.x,b.y,(int)ph,{.8f,.4f,2.4f},br*(1-fmodf(t*13,1)*.6f),W*.0022f);}}
 g.rays=.14f;g.rthr=1.2f;S3 q=C.pr({0,1.5f,0});g.rx=q.x/W;g.ry=q.y/H;g.exp=.80f;float s7=t-34.6f;g.shock=s7>0&&s7<.95f?s7*1.5f:-1;g.sx=g.rx;g.sy=g.ry;g.flash=.35f*powf(cl(1-s7/.35f),2)*(s7>0)+.6f*powf(cl(1-(t-29)/.5f),2);g.fl={.7f,.4f,1};}
}
