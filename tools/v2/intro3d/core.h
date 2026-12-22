#pragma once
#include <immintrin.h>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdint>
#include <vector>
#include <string>
#include <map>
#include <algorithm>
#include <omp.h>
typedef float F __attribute__((vector_size(64)));
typedef int32_t I __attribute__((vector_size(64)));
#define IN static inline __attribute__((always_inline))
IN F f1(float a){return (F)_mm512_set1_ps(a);}
IN I i1(int a){return (I)_mm512_set1_epi32(a);}
IN F sel(I m,F a,F b){return m?a:b;}
IN bool any(I m){return _mm512_movepi32_mask((__m512i)m)!=0;}
IN bool all(I m){return _mm512_movepi32_mask((__m512i)m)==0xFFFF;}
IN F fsqrt(F a){return (F)_mm512_sqrt_ps((__m512)a);}
IN F ffloor(F a){return (F)_mm512_roundscale_ps((__m512)a,_MM_FROUND_TO_NEG_INF|_MM_FROUND_NO_EXC);}
IN F fround(F a){return (F)_mm512_roundscale_ps((__m512)a,_MM_FROUND_TO_NEAREST_INT|_MM_FROUND_NO_EXC);}
IN F fract(F a){return a-ffloor(a);}
IN F mn(F a,F b){return (F)_mm512_min_ps((__m512)a,(__m512)b);}
IN F mx(F a,F b){return (F)_mm512_max_ps((__m512)a,(__m512)b);}
IN F mn(F a,float b){return mn(a,f1(b));} IN F mx(F a,float b){return mx(a,f1(b));}
IN F fabs_(F a){return (F)_mm512_abs_ps((__m512)a);}
IN I toi(F a){return (I)_mm512_cvttps_epi32((__m512)a);}
IN F tof(I a){return (F)_mm512_cvtepi32_ps((__m512i)a);}
IN F sat(F a){return mn(mx(a,0.f),1.f);}
IN F ss(float a,float b,F x){F t=sat((x-a)/(b-a));return t*t*(3.f-2.f*t);}
IN F ssf(F a,F b,F x){F t=sat((x-a)/(b-a));return t*t*(3.f-2.f*t);}
IN F mix(F a,F b,F k){return a+(b-a)*k;}
IN F fsin(F x){F k=fround(x*0.15915494f);x=x-k*6.2831853f; // [-pi,pi]
 F y=x*(1.27323954f-0.405284735f*fabs_(x));return y*(0.775f+0.225f*fabs_(y));}
IN F fcos(F x){return fsin(x+1.5707963f);}
IN F fatan2(F y,F x){F ax=fabs_(x),ay=fabs_(y);F a=mn(ax,ay)/mx(mx(ax,ay),1e-9f);F s=a*a;F r=((-0.0464964749f*s+0.15931422f)*s-0.327622764f)*s*a+a;r=sel(ay>ax,1.57079637f-r,r);r=sel(x<0.f,3.14159274f-r,r);return sel(y<0.f,-r,r);}
IN F facos_(F x){x=mn(mx(x,-1.f),1.f);F a=fabs_(x);F r=(((-0.0187293f*a+0.0742610f)*a-0.2121144f)*a+1.5707288f)*fsqrt(1.f-a);return sel(x<0.f,3.14159265f-r,r);}
IN F fexp(F x){x=mx(mn(x,80.f),-80.f)*1.44269504f;F k=ffloor(x);F f=x-k;F p=1.f+f*(0.6931472f+f*(0.2402265f+f*(0.0555041f+f*0.0096181f)));return (F)_mm512_scalef_ps((__m512)p,(__m512)k);}
IN F flog2(F x){__m512 e=_mm512_getexp_ps((__m512)x),m=_mm512_getmant_ps((__m512)x,_MM_MANT_NORM_1_2,_MM_MANT_SIGN_zero);F M=(F)m;F p=-1.7417939f+(2.8212026f+(-1.4699568f+(0.44717955f-0.056570851f*M)*M)*M)*M;return (F)e+(p-(-1.7417939f+2.8212026f-1.4699568f+0.44717955f-0.056570851f))*1.4425f;}
IN F fpow(F a,float b){return fexp(flog2(mx(a,1e-9f))*b*0.69314718f);}
struct V{F x,y,z;};
IN V v3(F x,F y,F z){return {x,y,z};} IN V v3(float x,float y,float z){return {f1(x),f1(y),f1(z)};}
IN V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} IN V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
IN V operator*(V a,F b){return{a.x*b,a.y*b,a.z*b};} IN V operator*(V a,float b){return{a.x*b,a.y*b,a.z*b};} IN V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
IN V& operator+=(V&a,V b){a=a+b;return a;}
IN F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} IN F len(V a){return fsqrt(dot(a,a));} IN F len2(F x,F y){return fsqrt(x*x+y*y);}
IN V norm(V a){return a*(1.f/mx(len(a),1e-9f));} IN V sel(I m,V a,V b){return{sel(m,a.x,b.x),sel(m,a.y,b.y),sel(m,a.z,b.z)};}
IN V mix(V a,V b,F k){return a+(b-a)*k;}
IN V refl(V d,V n){return d-n*(2.f*dot(d,n));}
struct S3{float x,y,z;}; IN V v3(S3 a){return v3(a.x,a.y,a.z);}
IN S3 operator+(S3 a,S3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};} IN S3 operator-(S3 a,S3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};} IN S3 operator*(S3 a,float b){return{a.x*b,a.y*b,a.z*b};}
IN float dot(S3 a,S3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} IN S3 norm(S3 a){float l=1/sqrtf(dot(a,a)+1e-12f);return a*l;} IN S3 cross(S3 a,S3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
IN S3 lerp(S3 a,S3 b,float k){return a+(b-a)*k;}
IN float cl(float x,float a=0,float b=1){return x<a?a:x>b?b:x;} IN float sst(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);} IN float lerp(float a,float b,float k){return a+(b-a)*k;}
IN float easeO(float x){x=1-cl(x);return 1-x*x*x;} IN float easeIO(float x){x=cl(x);return x*x*x*(x*(x*6-15)+10);}
// ---- шум ----
IN F hsh(I x,I y,I z){I h=x*374761393+y*668265263+z*1274126177;h=(h^((h>>13)&0x7ffff))*1274126177;h=h^((h>>16)&0xffff);return tof(h&0xffffff)*(1.f/16777216.f);}
IN F hsh(F x,F y,float s=0){return hsh(toi(ffloor(x)),toi(ffloor(y)),i1((int)(s*17)));}
IN float hs(int x,int y=0,int z=0){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static F noise(V p){F fx=ffloor(p.x),fy=ffloor(p.y),fz=ffloor(p.z);I ix=toi(fx),iy=toi(fy),iz=toi(fz);F x=p.x-fx,y=p.y-fy,z=p.z-fz;x=x*x*(3.f-2.f*x);y=y*y*(3.f-2.f*y);z=z*z*(3.f-2.f*z);
 I a=ix*374761393,b=a+374761393,c=iy*668265263,d=c+668265263,e=iz*1274126177,f=e+1274126177;
 auto H=[](I h){h=(h^((h>>13)&0x7ffff))*1274126177;h=h^((h>>16)&0xffff);return tof(h&0xffffff)*(1.f/16777216.f);};
 F n0=mix(mix(H(a+c+e),H(b+c+e),x),mix(H(a+d+e),H(b+d+e),x),y),n1=mix(mix(H(a+c+f),H(b+c+f),x),mix(H(a+d+f),H(b+d+f),x),y);return mix(n0,n1,z);}
static F noise2(F px,F py){F fx=ffloor(px),fy=ffloor(py);I ix=toi(fx),iy=toi(fy);F x=px-fx,y=py-fy;x=x*x*(3.f-2.f*x);y=y*y*(3.f-2.f*y);I a=ix*374761393,b=a+374761393,c=iy*668265263,d=c+668265263;
 auto H=[](I h){h=(h^((h>>13)&0x7ffff))*1274126177;h=h^((h>>16)&0xffff);return tof(h&0xffffff)*(1.f/16777216.f);};
 return mix(mix(H(a+c),H(b+c),x),mix(H(a+d),H(b+d),x),y);}
static F fbm(V p,int o=4){F s=f1(0);float a=.5f;for(int i=0;i<o;i++){s+=noise(p)*a;p=v3(p.y*1.6f+p.z*1.2f+3.1f,p.z*1.6f-p.y*1.2f+p.x*.3f,p.x*2.f+1.7f);a*=.5f;}return s;}
static F fbm2(F x,F y,int o=4){F s=f1(0);float a=.5f;for(int i=0;i<o;i++){s+=noise2(x,y)*a;F nx=x*1.6f+y*1.2f+5.3f;y=y*1.6f-x*1.2f+2.7f;x=nx;a*=.5f;}return s;}
// ---- SDF ----
IN F sdBox(V p,float a,float b,float c){F x=fabs_(p.x)-a,y=fabs_(p.y)-b,z=fabs_(p.z)-c;F X=mx(x,0.f),Y=mx(y,0.f),Z=mx(z,0.f);return fsqrt(X*X+Y*Y+Z*Z)+mn(mx(x,mx(y,z)),0.f);}
IN F sdBox2(F x,F y,float a,float b){x=fabs_(x)-a;y=fabs_(y)-b;F X=mx(x,0.f),Y=mx(y,0.f);return fsqrt(X*X+Y*Y)+mn(mx(x,y),0.f);}
IN F sdCyl(V p,F r,float h){F d=len2(p.x,p.z)-r,y=fabs_(p.y)-h;F X=mx(d,0.f),Y=mx(y,0.f);return fsqrt(X*X+Y*Y)+mn(mx(d,y),0.f);}
IN F smin(F a,F b,float k){F h=mx(k-fabs_(a-b),0.f)/k;return mn(a,b)-h*h*k*.25f;}
IN F sdSeg(V p,S3 a,S3 b,float r){S3 ba=b-a;V pa=p-v3(a);F h=sat(dot(pa,v3(ba))/dot(ba,ba));V q=pa-v3(ba)*h;return len(q)-r;}
IN F rep(F x,float s){return x-s*fround(x*(1.f/s));}
template<class M> IN F march(M&&map,V ro,V rd,float t0,float tmax,int n,float k=1.f){F t=f1(t0);I on=t<tmax;for(int i=0;i<n;i++){F d=map(ro+rd*t);I m=on&(d>0.0008f*t+.0004f);t=sel(on,t+mx(d,0.f)*k,t);on=m&(t<tmax);if(!any(on))break;}return t;}
template<class M> IN V nrm(M&&map,V p,F e){F a=map(v3(p.x+e,p.y-e,p.z-e)),b=map(v3(p.x-e,p.y-e,p.z+e)),c=map(v3(p.x-e,p.y+e,p.z-e)),d=map(v3(p.x+e,p.y+e,p.z+e));return norm(v3(a-b-c+d,c+d-a-b,b+d-a-c));}
template<class M> IN F shadow(M&&map,V p,V l,F ld,float k,int n){F t=f1(.03f),r=f1(1);for(int i=0;i<n;i++){F d=map(p+l*t);r=mn(r,sel(t<ld,k*d/t,r));t+=mx(mn(d,.8f),.02f);if(!any((t<ld)&(r>0.01f)))break;}r=sat(r);return r*r*(3.f-2.f*r);}
template<class M> IN F ao(M&&map,V p,V n,float s){F a=f1(0);float w=1;for(int i=1;i<=4;i++){float h=s*i*.25f;a+=(h-map(p+n*h))*w;w*=.7f;}return sat(1.f-a*(1.1f/s));}
// аналітичне світіння точкового джерела в тумані
IN F inscat(V ro,V rd,S3 lp,F t,float soft){V q=ro-v3(lp);F b=dot(rd,q),c=dot(q,q)+soft;F s=1.f/fsqrt(mx(c-b*b,1e-5f));F x=t+b;auto at=[](F v){return fatan2(v,f1(1));};return s*(at(x*s)-at(b*s));}
// ---- зображення ----
extern int W,H; struct Px{float r,g,b,z;};
struct Cam{S3 o,f,r,u;float k;S3 pr(S3 p){S3 d=p-o;float z=dot(d,f);return{W*.5f+dot(d,r)/z*k*H*.5f,H*.5f-dot(d,u)/z*k*H*.5f,z};}};
IN Cam look(S3 o,S3 a,float fov,float roll=0){Cam c;c.o=o;c.f=norm(a-o);S3 up={sinf(roll),cosf(roll),0};if(fabsf(c.f.y)>.98f)up={sinf(roll),0,cosf(roll)};c.r=norm(cross(up,c.f));c.u=cross(c.f,c.r);c.k=1/tanf(fov*.00872665f);return c;}
struct Tex{int w=0,h=0;std::vector<float>d;};
extern std::map<std::string,Tex> TX; Tex& tex(const std::string&n);
extern std::vector<Px> FB;
template<class S> void render(Cam&C,S&&shade){
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x+=16){F px,py;alignas(64)float a[16];for(int i=0;i<16;i++)a[i]=x+i+.5f;px=((F)_mm512_load_ps(a)-W*.5f)/(H*.5f);py=f1((H*.5f-y-.5f)/(H*.5f));
  V rd=norm(v3(C.f)*C.k+v3(C.r)*px+v3(C.u)*py);V col;F z;shade(v3(C.o),rd,px,py,col,z);F cz=z*dot(rd,v3(C.f));
  alignas(64)float r[16],g[16],b[16],d[16];_mm512_store_ps(r,(__m512)col.x);_mm512_store_ps(g,(__m512)col.y);_mm512_store_ps(b,(__m512)col.z);_mm512_store_ps(d,(__m512)cz);
  for(int i=0;i<16&&x+i<W;i++)FB[y*W+x+i]={r[i],g[i],b[i],d[i]};}}
struct Bb{std::string t;S3 p;float h;bool flip=false;float a=1;S3 tint={1,1,1};S3 rim={0,0,0};float rx=0,ry=1;S3 fog={0,0,0};float fogk=0;float rot=0;float emi=0;float cut=0;int fr=-1;float refl=0;float soft=.15f;S3 key={0,0,0};float kx=0,ky=0,kr=.5f;float wob=0;float t0=0;};
void bb(Cam&C,const Bb&b);
void splat(Cam&C,S3 p,float r,S3 col,float a,bool ring=false,float zb=0);
void splat2(float x,float y,float rx,float ry,S3 col,float a);
void flame(Cam&C,S3 p,float h,float t,float a,float seed,float wind=0);
void line2(float x0,float y0,float x1,float y1,float w,S3 col,float a);
void lightning(float x0,float y0,float x1,float y1,int sd,S3 col,float a,float w,int dep=0);
void smp4(const Tex&t,float u,float v,float*o);
