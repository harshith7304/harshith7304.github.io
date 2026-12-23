const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;

const SCENE_NAMES = ['tower', 'orrery', 'scales', 'stairs', 'frame', 'pillars', 'books', 'marbles', 'crowd', 'call'];
// Small 3D scenes, shaded with a handful of colours and an ordered dither.
const SCENE_SHADER = id => `#version 300 es
#define uS ${id}
#define SCENE ${SCENE_NAMES[id]}
precision highp float;out vec4 o;
uniform vec2 uR;uniform float uTm,uP,uBgA;uniform vec3 uK;uniform vec3 uM;uniform vec3 uCam;uniform vec3 uB;uniform float uN;
#define PI 6.28318
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h1(float n){return fract(sin(n*91.7)*4375.5);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.5);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float tor(vec3 p,float r,float w){return length(vec2(length(p.xz)-r,p.y))-w;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 planet(float k){float a=k*PI/5.-.6+(uS==1?uTm*.14:0.);return vec3(cos(a)*1.62,sin(a*2.+1.)*.16,sin(a)*1.62);}
vec2 tower(vec3 p){
 p.xz*=R(uTm*.13);vec2 d=vec2(cyl(p+vec3(0,1.86,0),2.15,.07),0.);
 float f=clamp(floor((p.y+1.8)/.52),0.,6.);
 for(float i=max(f-1.,0.);i<=min(f+1.,6.);i++){
  float ri=1.62-i*.19;vec3 q=p-vec3(0,-1.54+i*.52,0);float len=length(q.xz),an=atan(q.z,q.x);
  float b=cyl(q,ri,.25),n=20.-i*2.,sg=PI/n,a=mod(an+sg*.5,sg)-sg*.5;
  vec3 s=vec3(len*cos(a)-ri,q.y+.03,len*sin(a));float aw=ri*sg*.29;
  vec2 bx=abs(vec2(s.z,s.y+.07))-vec2(aw,.1);
  float ar=min(max(bx.x,bx.y),length(vec2(s.z,s.y-.03))-aw);ar=max(ar,abs(s.x)-.17);
  b=max(b,-ar);
  if(i>4.5){float top=floor((an/PI+.5)*7.)/7.;b=max(b,q.y+.25-(i>5.5?top*.62-.1:.22+top*.4));}
  d=mn(d,vec2(b*.85,len<ri-.1?1.:(i>4.5?2.:0.)));
  d=mn(d,vec2(cyl(q-vec3(0,.25,0),ri+.045,.022)+(i>4.5?1.:0.),0.));
 }
 for(float k=0.;k<6.;k++){float t=fract(uTm*.09+k/6.),a=k*2.4+t*2.4,r=mix(1.75,.42,t*t);vec3 q=p-vec3(cos(a)*r,mix(.2,2.05,sin(t*1.9)/.95),sin(a)*r);
  q.xz*=R(a);q.xy*=R((1.-t)*3.);d=mn(d,vec2(box(q,vec3(.13,.075,.085))-.01,mod(k,3.)<.5?3.:2.));}
 return d;}
vec2 orrery(vec3 p){
 vec2 d=vec2(length(p)-.56,3.);
 d=mn(d,vec2(tor(p,1.62,.02),5.));vec3 q=p;q.xy*=R(.5);d=mn(d,vec2(tor(q,1.05,.022),5.));q=p;q.zy*=R(1.15);q.xz*=R(uTm*.1);d=mn(d,vec2(tor(q,2.02,.028),5.));
 for(float k=0.;k<5.;k++){vec3 c=planet(k);float on=1.-min(abs(uK.x-1.-k),1.);d=mn(d,vec2(length(p-c)-.23-.13*on*uK.y,on*uK.y>.4?2.:mod(k,2.)<.5?0.:5.));
  if(on>.5&&uK.y>.05){d=mn(d,vec2(cap(p,vec3(0),c*uK.y,.028),2.));vec3 c2=c*fract(uTm*.55);d=mn(d,vec2(length(p-c2)-.075,0.));}}
 d=mn(d,vec2(cyl(p+vec3(0,1.5,0),.05,1.),0.));d=mn(d,vec2(cyl(p+vec3(0,2.45,0),.6,.06),0.));return d;}
vec2 scales(vec3 p){
 vec2 d=vec2(cyl(p+vec3(0,.2,0),.06,1.5),0.);d=mn(d,vec2(cyl(p+vec3(0,1.7,0),.62,.09),0.));d=mn(d,vec2(length(p-vec3(0,1.4,0))-.15,3.));
 float t=sin(uTm*.8)*.17;vec3 q=p-vec3(0,1.2,0);q.xy*=R(t);d=mn(d,vec2(box(q,vec3(1.45,.045,.045)),3.));
 for(float s=-1.;s<2.;s+=2.){vec3 c=vec3(s*1.42*cos(t),1.2-s*1.42*sin(t),0);
  d=mn(d,vec2(cap(p,c,c+vec3(-.45,-1.2,0),.014),5.));d=mn(d,vec2(cap(p,c,c+vec3(.45,-1.2,0),.014),5.));
  vec3 g=p-c+vec3(0,1.24,0);d=mn(d,vec2(cyl(g,.56,.035),0.));
  if(s<0.){vec3 b=g-vec3(0,.3,0);b.xz*=R(.6);d=mn(d,vec2(box(b,vec3(.24)),2.));}else d=mn(d,vec2(length(g-vec3(0,.32,0))-.3,5.));}
 return d;}
vec2 stairs(vec3 p){
 float t=uTm*.5;vec2 d=vec2(9.,0.);float z=p.z+t,f=floor(z/.5);
 for(float i=-1.;i<2.;i++){float k=f+i;d=mn(d,vec2(box(p-vec3(0,(k*.5-t)*.6-1.6,(k+.5)*.5-t),vec3(1.05,1.5,.245)),mod(k,2.)<.5?0.:5.));}
 float b=abs(sin(uTm*PI*.5));float k=.5;d=mn(d,vec2(length(p-vec3(-.1,(k*.5)*.6+.17+b*.55,.25))-.27,2.));
 return d;}
vec2 frame(vec3 p){
 float f=max(box(p,vec3(1.42,1.62,.13)),-box(p,vec3(1.14,1.34,.4)));vec2 d=vec2(min(f,max(box(p-vec3(0,0,.1),vec3(1.5,1.7,.06)),-box(p,vec3(1.34,1.54,.5)))),3.);
 vec2 c=floor(p.xy/.15),q=(c+.5)*.15;float pr=.5+.5*sin(uTm*.5),n=h2(c);
 float on=smoothstep(0.,.35,pr*1.4-n);float ht=mix(.07+.3*h2(c+3.),.05,on);
 float hill=.12*sin(q.x*3.+1.)-.35,hill2=.16*sin(q.x*2.4+3.)-.75;float m=q.y<hill2?1.:q.y<hill?0.:length(q-vec2(.35,.42))<.42?2.:5.;
 if(on<.5)m=floor(n*5.9);
 float b=box(p-vec3(q,-.1),vec3(.069,.069,ht));if(abs(q.x)<1.14&&abs(q.y)<1.34)d=mn(d,vec2(b*.55,m));else d=mn(d,vec2(max(box(p,vec3(1.14,1.34,.5)),.05),1.));
 return d;}
vec2 pillars(vec3 p){
 vec2 c=floor(p.xz/.27),q=(c+.5)*.27;float l=length(q);float w=sin(l*3.3-uTm*2.4)*exp(-l*.22)+.35*sin(l*7.-uTm*3.7)*exp(-l*.5);
 float ht=.52+.5*w;if(l>2.75)return vec2(max(l-2.75,.12),5.);
 return vec2(min((box(p-vec3(q.x,ht*.5-1.,q.y),vec3(.092,ht*.5+.4,.092))-.012)*.6,.2),w>.42?2.:w>.05?3.:w>-.3?0.:5.);}
vec2 books(vec3 p){
 vec2 d=vec2(9.,0.);float y=-1.75;
 for(float i=0.;i<8.;i++){float th=.15+.09*h1(i+2.);y+=th;vec3 q=p-vec3(0,y,0);q.xz*=R((h1(i)-.5)*.75+.35);
  if(i==4.)q.x-=.75*(.5+.5*sin(uTm*.7));vec3 b=vec3(1.05-.25*h1(i+7.),th,.72-.12*h1(i+4.));
  float cv=max(box(q,b),-box(q-vec3(.12,0,.0),vec3(b.x+.05,th-.045,b.z+.1)));
  float m=mod(i,4.);m=i==4.?2.:m<.5?1.:m<1.5?3.:m<2.5?5.:4.;d=mn(d,vec2(cv,m));
  d=mn(d,vec2(box(q-vec3(.03,0,0),vec3(b.x-.07,th-.04,b.z-.05)),0.));y+=th;}
 return d;}
vec2 crowd(vec3 p){
 float x=p.x+uTm*.12,s=1.5,k=floor(x/s),a=mod(x,s)-s*.5;
 float ar=min(max(abs(a)-.5,abs(p.y+.55)-1.),length(vec2(a,p.y-.45))-.5);
 float w=max(box(p-vec3(p.x,-.1,-.5),vec3(1.,1.5,.28)),-max(ar,abs(p.z+.5)-1.));vec2 d=vec2(w,0.);
 d=mn(d,vec2(box(p-vec3(p.x,1.45,-.45),vec3(1.,.07,.36)),0.));d=mn(d,vec2(p.y+1.55,5.));
 float g=.52,xx=p.x+uTm*.3;float id=floor(xx/g);
 for(float i=-1.;i<2.;i++){float n=id+i,z=.35+.55*h1(n);vec3 q=p-vec3((n+.5)*g-uTm*.3,-1.55+.04*abs(sin(uTm*4.+n*2.)),z);float hh=.72+.3*h1(n+5.);
  float bd=length(vec2(length(q.xz)-.0,0.))-mix(.24,.08,clamp(q.y/hh,0.,1.));bd=max(bd,abs(q.y-hh*.5)-hh*.5)*.8;
  float m=mod(abs(n)*3.,4.);d=mn(d,vec2(bd,m<.5?2.:m<1.5?3.:m<2.5?1.:4.));d=mn(d,vec2(length(q-vec3(0,hh+.1,0))-.13,mod(n,3.)<.5?3.:0.));}
 return d;}
vec2 station(float k){if(uN>.5)return vec2(0.,5.35-k*2.1);return vec2(mod(k,2.)<.5?-1.5:1.5,2.15-floor(k*.5)*1.75-mod(k,2.)*.55);}
vec2 icon(vec3 q,float k,float on){
 vec2 d;
 if(k<.5){d=vec2(length(q)-.34,3.);vec3 r=q;r.xy*=R(.45);r.yz*=R(.35);d=mn(d,vec2(tor(r,.5,.025),1.));vec3 m=r-.5*vec3(cos(uTm*1.6),0.,sin(uTm*1.6));return mn(d,vec2(length(m)-.075,0.));}
 if(k<1.5){vec3 r=q-vec3(-.06,.08,0);d=vec2(tor(r.xzy,.29,.055),3.);d=mn(d,vec2(cyl(r.xzy,.27,.02),5.));return mn(d,vec2(cap(q,vec3(.17,-.15,0),vec3(.42,-.4,0),.06),2.));}
 if(k<2.5){vec3 r=q-vec3(0,.1,0);d=vec2(length(r)-.32,3.);d=mn(d,vec2(cyl(q+vec3(0,.29,0),.15,.11),4.));for(float i=0.;i<5.;i++){float a=i*.785;vec3 v=vec3(cos(a),sin(a),0.);d=mn(d,vec2(cap(r,v*.42,v*(.46+.1*on),.026),3.));}return d;}
 if(k<3.5){float f=max(box(q,vec3(.47,.36,.07)),-box(q,vec3(.37,.26,.3)));d=vec2(f,3.);d=mn(d,vec2(box(q+vec3(0,0,.03),vec3(.4,.29,.03)),1.));d=mn(d,vec2(box(q+vec3(0,.19,-.01),vec3(.36,.07,.03)),0.));return mn(d,vec2(cyl((q-vec3(.13,.07,.02)).xzy,.11,.03),2.));}
 if(k<4.5){vec3 r=q;r.xy*=R(-.25);float x=clamp((r.x+.36)/.68,0.,1.);float c=max(length(r.yz)-mix(.08,.36,x*x*.6+x*.4),abs(r.x+.02)-.34)*.75;d=vec2(c,2.);d=mn(d,vec2(cyl((r-vec3(.33,0,0)).yxz,.38,.03),0.));
  for(float i=0.;i<3.;i++){float a=(i-1.)*.5;vec3 v=vec3(cos(a),sin(a),0.);if(on>.4)d=mn(d,vec2(cap(r-vec3(.33,0,0),v*.34,v*.5,.026),3.));}return d;}
 vec3 r=q-vec3(-.12,.12,0);d=vec2(box(r,vec3(.33,.2,.05))-.05,0.);d=mn(d,vec2(cap(r,vec3(-.18,-.2,0),vec3(-.26,-.36,0),.045),0.));for(float i=-1.;i<2.;i++)d=mn(d,vec2(length(r-vec3(i*.16,.03*sin(uTm*6.+i)*on,.11))-.045,4.));
 r=q-vec3(.2,-.17,.16);d=mn(d,vec2(box(r,vec3(.22,.12,.04))-.05,2.));return mn(d,vec2(cap(r,vec3(.12,-.12,0),vec3(.2,-.25,0),.04),2.));}
vec2 marbles(vec3 p){
 vec2 d=vec2(length(p-uB)-.14,2.);
 for(float k=0.;k<6.;k++){
  vec2 c=station(k);vec3 q=p-vec3(c,0.);
  float bd=length(q)-.95;if(bd>.25)d=mn(d,vec2(bd,0.));else{
   d=mn(d,vec2(cyl(q+vec3(0,.45,-.12),.6,.05),0.));d=mn(d,vec2(cyl(q+vec3(0,.53,-.12),.5,.04),1.));
   float on=uK.x==k+1.?uK.y:0.,z=1.+.16*on;vec2 i=icon((q-vec3(0,.06+.09*on,-.12))/z,k,on);d=mn(d,vec2(i.x*z,i.y));}
  if(k<4.5){vec2 n=station(k+1.),a=vec2(c.x*.6,c.y-.45),b=vec2(n.x*.6,n.y-.45);if(uN>.5){a.y-=.22;b.y+=1.1;}vec2 u=normalize(b-a);float L=length(b-a);vec2 w=p.xy-a;float x=dot(w,u),y=dot(w,vec2(-u.y,u.x));
   float sh=box(vec3(x-(L-.3)*.5,y,p.z-.2),vec3((L-.3)*.5,.035,.11));
   float hd=max(max(abs(y)-.17*(L-x)/.32,L-.32-x)*.8,abs(p.z-.2)-.11);d=mn(d,vec2(min(sh,hd),1.));}}
 return d;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// A head in profile, looking along +x. The mouth opens by m.
float head(vec3 p,float m){
 float d=length((p-vec3(-.06,.3,0))*vec3(1.,1.,1.12))-.5;
 d=sm(d,length(p-vec3(.1,-.04,0))-.33,.2);d=sm(d,length(p-vec3(.25,-.24-m*.4,0))-.15,.14);
 d=sm(d,cap(p,vec3(.4,.26,0),vec3(.55,.08,0),.045),.1);
 d=sm(d,cap(p,vec3(-.12,-.1,0),vec3(-.2,-.8,0),.21),.16);
 d=sm(d,cap(p,vec3(-.2,-1.2,-.42),vec3(-.2,-1.2,.42),.36),.22);
 d=max(d,-box(p-vec3(.46,-.1-m*.2,0),vec3(.2,.012+m*.22,.4)));
 return max(d,-1.38-p.y);}
// Who is speaking swaps every four seconds: the rep on the left, then the buyer on the right.
float turn(){return mod(floor(uTm/4.),2.);}
float loud(float t){float u=fract(t/4.);return smoothstep(.02,.1,u)*(1.-smoothstep(.84,.94,u))*(.35+.65*abs(sin(t*5.3)*sin(t*2.1+.6)));}
vec2 call(vec3 p){
 float who=turn(),v=loud(uTm);vec2 d=vec2(9.,0.);
 if(p.x<0.){
  vec3 q=(p-vec3(-1.42,.02+.02*sin(uTm*1.3),0))/1.12;q.xy*=R(.05*v*(1.-who));
  d=vec2(head(q,.2*v*(1.-who))*1.05,q.y<-.72?0.:3.);
  vec3 e=q-vec3(-.08,.22,0);e.z=abs(e.z)-.45;d=mn(d,vec2(cyl(e.xzy,.17,.07),1.));
  vec3 b=q-vec3(-.08,.27,0);d=mn(d,vec2(max(tor(b.yxz,.56,.045),-b.y),1.));
  d=mn(d,vec2(cap(q,vec3(-.02,.12,.5),vec3(.5,-.2,.3),.028),1.));d=mn(d,vec2(length(q-vec3(.52,-.2,.28))-.065,2.));
 }else{
  vec3 q=(p-vec3(1.42,.02+.02*sin(uTm*1.3+2.),0))/1.12;q.x=-q.x;float k=floor(q.y/.14),y=(k+.5)*.14;
  float a=v*who;vec3 s=q;s.x-=.13*a*sin(k*1.3-uTm*7.)+.018*sin(k*.9+uTm*1.6);
  float h=head(s,.2*a);d=vec2(max(h,abs(q.y-y)-.05)*.7,mod(k,4.)<.5?3.:2.);d=mn(d,vec2((head(q,0.)+.13)*.8,1.));
 }
 d.x=min(d.x,abs(p.x)+.62);
 float x=clamp(floor(p.x/.13+.5),-4.,4.),f=who<.5?x+4.:4.-x,w=loud(uTm-f*.07);
 float ht=.035+.44*w*(.45+.55*abs(sin(f*1.9-uTm*6.)));
 return mn(d,vec2((box(p-vec3(x*.13,-.1,0),vec3(.03,ht,.03))-.012)*.7,who<.5?3.:2.));}
vec2 map(vec3 p){
 return SCENE(p);}
vec3 pal(float m,float l){
 vec3 ink=vec3(.106,.165,.172),teal=vec3(.161,.416,.424),sage=vec3(.647,.745,.729),mint=vec3(.784,.882,.867),cream=vec3(.965,.95,.91),stone=vec3(.784,.737,.682);
 vec3 a,b,c,d;a=ink;
 if(m<.5){b=vec3(.45,.42,.38);c=stone;d=cream;}else if(m<1.5){b=vec3(.09,.27,.28);c=teal;d=vec3(.32,.6,.6);}else if(m<2.5){b=vec3(.42,.13,.09);c=vec3(.71,.27,.18);d=vec3(.9,.5,.36);}
 else if(m<3.5){b=vec3(.42,.3,.12);c=vec3(.77,.58,.26);d=vec3(.95,.83,.55);}else if(m<4.5){b=vec3(.16,.2,.2);c=vec3(.28,.33,.33);d=vec3(.57,.56,.40);}else{b=teal;c=sage;d=mint;}
 return l<1.?a:l<2.?b:l<3.?c:d;}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[i.y*4+i.x])+.5)/16.;}
void main(){
 vec2 f=gl_FragCoord.xy,s=(f-.5*uR)/min(uR.y,uR.x*uCam.z);float dz=bay(f);
 float tilt=uCam.x,dist=uCam.y,yaw=uM.x*(uS==7?.1:.35)*uM.z+(uS==2||uS==6?.45:uS==4?.38*sin(uTm*.3)+.25:uS==3?.75:uS==5?.7:uS==9?.16*sin(uTm*.35):0.);
 vec3 ro=vec3(0,0,dist),rd=normalize(vec3(s,-1.9));
 float ti=-tilt+uM.y*.12*uM.z;ro.yz*=R(ti);rd.yz*=R(ti);ro.xz*=R(yaw);rd.xz*=R(yaw);ro.y+=uK.z;
 float t=max(dist-4.5,0.);vec2 d;bool hit=false;
 float far=dist+7.;if(uS==7){t=dist-1.6-uN;far=dist+1.8+uN*1.4;}else if(uS!=5&&uS!=8){float b=dot(ro,rd),c=dot(ro,ro)-(uS==3?40.:7.6),k=b*b-c;if(k<0.)far=-1.;else{t=max(-b-sqrt(k),0.);far=-b+sqrt(k);}}
 for(int i=0;i<84;i++){if(t>far)break;d=map(ro+rd*t);if(d.x<.0025*t*.5){hit=true;break;}t+=d.x;}
 float gone=step(uP*1.7-h2(f)*.7,.0);
 if(!hit||gone>.5){if(uBgA>.5){float g=clamp(.5+s.y*.75+.12*sin(s.x*3.),0.,1.)*2.;vec3 a=vec3(.161,.416,.424),b=vec3(.32,.56,.56),c=vec3(.647,.745,.729);float q=floor(g+dz);o=vec4(q<1.?a:q<2.?b:c,1);}else o=vec4(0);return;}
 vec3 p=ro+rd*t;vec2 e=vec2(.004,-.004);
 vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
 vec3 l=normalize(vec3(-.55,.75,.6));l.xz*=R(yaw);float df=max(dot(n,l),0.),sh=1.,tt=.05;
 for(int i=0;i<14;i++){float g=map(p+n*.01+l*tt).x;sh=min(sh,9.*g/tt);tt+=clamp(g,.04,.25);if(sh<.02)break;}
 float ao=clamp(map(p+n*.16).x/.16,0.,1.);
 float v=(.16+.2*(n.y*.5+.5))*(.35+.65*ao)+df*clamp(sh,0.,1.)*.78;
 o=vec4(pal(d.y,clamp(v*3.7,0.,3.)+dz),1);
}`;
