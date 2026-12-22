void shot(float t,Grade&g){
 if(t<8.5f){A::run(t,0);g.fade=1-sst(.1f,1.0f,t);g.fade=std::max(g.fade,sst(8.1f,8.5f,t)*.9f);}
 else if(t<19.5f){Bm::run(t);g.fade=1-sst(8.5f,9.3f,t);g.exp=1.0f;float r=cl((t-18.2f)/1.3f);g.flash=.8f*powf(r,4);g.fl={.75f,.45f,1.f};}
 else if(t<29)Cs_::run(t,g);else if(t<37)D::run(t,g);else if(t<44.5f){E::run(t,g);g.fade=1-sst(37,37.35f,t);g.fade=std::max(g.fade,sst(44.05f,44.45f,t));}
 else if(t<52.5f){A::run(std::min(t,51.95f),1);g.exp=.85f;g.fade=1-sst(44.5f,44.95f,t);if(t>51.8f)g.fade=std::max(g.fade,sst(51.75f,52.3f,t));}
 else if(t<61){float s[]={52.5f,54.5f,56.5f,58.7f,61};int i=t<54.5f?0:t<56.5f?1:t<58.7f?2:3;Fb::run(t,i,t-s[i],s[i+1]-s[i],g,true);float u=t-s[i];g.fade=std::max(1-sst(0,.18f,u),sst(s[i+1]-.10f,s[i+1],t));}
 else if(t<66){int i=(int)(t-61);Fb::run(t,4+i,t-61-i,1,g,false);}
 else if(t<75)Gb::run(t,g);
 else if(t<81){int i=std::min(3,(int)((t-75)/1.5f));Fb::run(t,10+i,t-75-i*1.5f,1.5f,g,false);}
 else if(t<88)Hh::run(t,g);
 else if(t<91.5f){float u=t-88;Fb::run(t,9,.3f+u*.2f,1,g,false);Bs&B=BS[9];(void)B;g.flash=.5f*powf(cl(1-u/.2f),2);g.shock=u>1.3f&&u<2.2f?(u-1.3f)*1.4f:-1;g.fade=sst(91.0f,91.35f,t);}
 else J::run(t,g);}
