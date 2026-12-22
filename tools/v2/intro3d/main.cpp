#include "scA.h"
#include "post.h"
#include "scB.h"
#include "scC.h"
#include "scE.h"
#include "scG.h"
#include "boss.h"
#include "cut.h"
int main(int c,char**v){W=atoi(v[1]);H=atoi(v[2]);FB.resize((W+16)*H);std::vector<uint8_t>o(W*H*3);
 auto one=[&](float t,int fi){std::fill(FB.begin(),FB.end(),Px{0,0,0,1e6f});Grade g;static int bk=getenv("BOSS")?atoi(getenv("BOSS")):-1;if(bk>=0)Z::go(bk,t,g);else shot(t,g);post(g,o.data(),fi);fxaa(o.data());fwrite(o.data(),1,o.size(),stdout);};
 if(!strcmp(v[3],"at"))for(int i=4;i<c;i++){float t=atof(v[i]);double a=omp_get_wtime();one(t,(int)(t*30));fprintf(stderr,"%s %.2fs\n",v[i],omp_get_wtime()-a);}
 else{int a=atoi(v[4]),b=atoi(v[5]);for(int i=a;i<b;i++)one((i+.5f)/30.f,i);}fflush(stdout);_Exit(0);}
