struct Buf{int w,h;std::vector<float>d;void rs(int a,int b){w=a;h=b;d.assign(a*b*3,0.f);}};
struct Grade{float exp=.80f,bloom=.13f,con=1.f,vig=1,sat=1.06f,ca=1,rays=0,rx=.5f,ry=.5f,flash=0,fade=0,shock=-1,sx=.5f,sy=.5f,grain=.38f;S3 tint={1,1,1},lift={0,0,0},fl={1,1,1};float rthr=.5f;};
static void down(const Buf&a,Buf&b){b.rs(a.w/2,a.h/2);
#pragma omp parallel for
 for(int y=0;y<b.h;y++)for(int x=0;x<b.w;x++)for(int c=0;c<3;c++){auto A=[&](int X,int Y){X=std::min(std::max(X,0),a.w-1);Y=std::min(std::max(Y,0),a.h-1);return a.d[(Y*a.w+X)*3+c];};int X=x*2,Y=y*2;b.d[(y*b.w+x)*3+c]=(A(X,Y)+A(X+1,Y)+A(X,Y+1)+A(X+1,Y+1))*.17f+(A(X-1,Y)+A(X+2,Y)+A(X,Y-1)+A(X,Y+2)+A(X+1,Y-1)+A(X-1,Y+1)+A(X+2,Y+1)+A(X+1,Y+2))*.04f;}}
static inline void bil(const Buf&a,float x,float y,float*o){x=std::min(std::max(x-.5f,0.f),a.w-1.001f);y=std::min(std::max(y-.5f,0.f),a.h-1.001f);int X=(int)x,Y=(int)y;float fx=x-X,fy=y-Y;int X1=std::min(X+1,a.w-1),Y1=std::min(Y+1,a.h-1);const float*p=&a.d[(Y*a.w+X)*3],*q=&a.d[(Y*a.w+X1)*3],*r=&a.d[(Y1*a.w+X)*3],*s=&a.d[(Y1*a.w+X1)*3];for(int c=0;c<3;c++)o[c]=(p[c]*(1-fx)+q[c]*fx)*(1-fy)+(r[c]*(1-fx)+s[c]*fx)*fy;}
static void upadd(const Buf&s,Buf&d,float k){
#pragma omp parallel for
 for(int y=0;y<d.h;y++)for(int x=0;x<d.w;x++){float o[3];bil(s,(x+.5f)*s.w/d.w,(y+.5f)*s.h/d.h,o);float*p=&d.d[(y*d.w+x)*3];for(int c=0;c<3;c++)p[c]=p[c]+o[c]*k;}}
static inline float aces(float x){x*=.8f;return cl(x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f));}
static void post(const Grade&g,uint8_t*out,int fi){static Buf b[8];b[0].rs(W,H);
#pragma omp parallel for
 for(int i=0;i<W*H;i++){Px&p=FB[i];float m=std::max(p.r,std::max(p.g,p.b));if(!(m<60)){float k=m>0?60/m:0;if(!(k>0))p.r=p.g=p.b=0;else{p.r*=k;p.g*=k;p.b*=k;}m=60;}b[0].d[i*3]=std::max(0.f,p.r);b[0].d[i*3+1]=std::max(0.f,p.g);b[0].d[i*3+2]=std::max(0.f,p.b);}
 int L=7;for(int i=1;i<=L;i++)down(b[i-1],b[i]);static Buf ry;
 if(g.rays>0){Buf&s=b[2];ry.rs(s.w,s.h);
 #pragma omp parallel for
  for(int y=0;y<ry.h;y++)for(int x=0;x<ry.w;x++){float ax=0,ay=0,az=0,w=1;float X=x+.5f,Y=y+.5f,dx=(g.rx*s.w-X)/42.f*.92f,dy=(g.ry*s.h-Y)/42.f*.92f;float j=hs(x,y,fi);X+=dx*j;Y+=dy*j;for(int i=0;i<42;i++){float o[3];bil(s,X,Y,o);float m=std::max(o[0],std::max(o[1],o[2]));float k=w*std::max(0.f,m-g.rthr)/(m+1e-4f);ax+=o[0]*k;ay+=o[1]*k;az+=o[2]*k;w*=.962f;X+=dx;Y+=dy;}float*p=&ry.d[(y*ry.w+x)*3];p[0]=ax/42;p[1]=ay/42;p[2]=az/42;}}
 for(int i=L;i>1;i--)upadd(b[i],b[i-1],.85f);
 const float ax=(float)W/H;
 #pragma omp parallel for schedule(static)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float u=(x+.5f)/W-.5f,v=(y+.5f)/H-.5f;float sx=x+.5f,sy=y+.5f;if(g.shock>=0){float dx=(u+.5f-g.sx)*ax,dy=v+.5f-g.sy,d=sqrtf(dx*dx+dy*dy);float e=(d-g.shock)/.06f;float k=expf(-e*e)*.022f*cl(1.3f-g.shock);sx-=dx/(d+1e-4f)*k*H;sy-=dy/(d+1e-4f)*k*H;}
  float r2=u*u*ax*ax*1.6f+v*v;float o[3],q[3];float ca=g.ca*r2*3.2f*(W/1080.f);bil(b[0],sx,sy,o);if(ca>.35f||g.shock>=0){bil(b[0],sx+u*ca*2,sy+v*ca*2,q);o[0]=q[0];bil(b[0],sx-u*ca*2,sy-v*ca*2,q);o[2]=q[2];}
  bil(b[1],sx*.5f,sy*.5f,q);for(int c=0;c<3;c++)o[c]=o[c]*(1-g.bloom*.55f)+q[c]*g.bloom*.155f;if(g.rays>0){bil(ry,sx*.25f,sy*.25f,q);for(int c=0;c<3;c++)o[c]+=q[c]*g.rays;}
  float vg=1-g.vig*cl((r2-.06f)*1.9f)*.72f;o[0]=(o[0]*g.exp*g.tint.x+g.lift.x)*vg+g.flash*g.fl.x;o[1]=(o[1]*g.exp*g.tint.y+g.lift.y)*vg+g.flash*g.fl.y;o[2]=(o[2]*g.exp*g.tint.z+g.lift.z)*vg+g.flash*g.fl.z;
  float l=o[0]*.3f+o[1]*.59f+o[2]*.11f;float gn=(hs(x,y,fi*3+1)+hs(x,y,fi*3+2)-1)*.030f*g.grain;for(int c=0;c<3;c++){float V=l+(o[c]-l)*g.sat;V=aces(std::max(0.f,V)*(1-g.fade));V=powf(V,1/2.2f);{float s_=V*V*(3-2*V);V=lerp(V,s_,.55f*g.con);}V+=gn*(.35f+.65f*(1-V))*(V>.004f?1.f:V*250);V+=(hs(x*3+c,y,fi)-.5f)/255.f;out[(y*W+x)*3+c]=(uint8_t)(cl(V)*255+.5f);}}}

static void fxaa(uint8_t*o){static std::vector<uint8_t>c;c.assign(o,o+W*H*3);auto L=[&](int x,int y){const uint8_t*p=&c[(y*W+x)*3];return p[0]*.3f+p[1]*.59f+p[2]*.11f;};
#pragma omp parallel for
 for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){float m=L(x,y),n=L(x,y-1),s=L(x,y+1),w=L(x-1,y),e=L(x+1,y);float mn=std::min(m,std::min(std::min(n,s),std::min(w,e))),mx=std::max(m,std::max(std::max(n,s),std::max(w,e)));float r=mx-mn;if(r<std::max(12.f,mx*.14f))continue;float nw=L(x-1,y-1),ne=L(x+1,y-1),sw=L(x-1,y+1),se=L(x+1,y+1);float dx=-((nw+ne)-(sw+se)),dy=(nw+sw)-(ne+se);float rd=std::max((nw+ne+sw+se)*.03125f,2.f);float k=1/(std::min(fabsf(dx),fabsf(dy))+rd);dx=std::min(6.f,std::max(-6.f,dx*k));dy=std::min(6.f,std::max(-6.f,dy*k));
  auto S=[&](float X,float Y,float*q){X=std::min(std::max(X,0.f),W-1.01f);Y=std::min(std::max(Y,0.f),H-1.01f);int i=X,j=Y;float f=X-i,h=Y-j;const uint8_t*a=&c[(j*W+i)*3],*b=a+W*3;for(int z=0;z<3;z++)q[z]=(a[z]*(1-f)+a[z+3]*f)*(1-h)+(b[z]*(1-f)+b[z+3]*f)*h;};
  float a[3],b[3],p[3],q[3];S(x-dx/6,y-dy/6,a);S(x+dx/6,y+dy/6,b);S(x-dx*.5f,y-dy*.5f,p);S(x+dx*.5f,y+dy*.5f,q);float A[3],B[3];for(int z=0;z<3;z++){A[z]=(a[z]+b[z])*.5f;B[z]=A[z]*.5f+(p[z]+q[z])*.25f;}float lb=B[0]*.3f+B[1]*.59f+B[2]*.11f;float*R=(lb<mn||lb>mx)?A:B;for(int z=0;z<3;z++)o[(y*W+x)*3+z]=(uint8_t)(R[z]+.5f);}}
