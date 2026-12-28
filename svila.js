/* Svila: jedno WebGL2 platno, bez biblioteka.
   Tkanina je mreža koju oblikuje sjenčar. Oblici: 0 mreža, 1 krila, 2 uže, 3 zatvorena mreža, 4 pismo. */
'use strict';
(() => {
// iz mjesta tkanine u prizor: isto za svilu i za plesačicu na njoj
const SV = `uniform float T,S,SW,AS,VEL,SPR,RAZ; uniform vec3 O,YP; uniform vec4 M;
const float H=1.9, D=7., WZ=1.15;
vec4 inst;
vec3 svijet(vec3 q,float u){
  float t=T+inst.w*3.7, y=YP.x+SW*(.2*sin(t*.41)+inst.w*.35*SPR*RAZ), cy=cos(y),sy=sin(y),cp=cos(YP.y),sp=sin(YP.y),cr=cos(YP.z),sr=sin(YP.z);
  q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy); q=vec3(q.x,q.y*cp-q.z*sp,q.y*sp+q.z*cp); q=vec3(q.x*cr-q.y*sr,q.x*sr+q.y*cr,q.z);
  q*=S; float h=max(0.,2.2-q.y);
  q.x+=SW*h*.052*sin(t*.53); q.z+=SW*h*.05*sin(t*.37+1.);
  q.z+=VEL*.16*sin(q.y*2.2+u); q.y+=VEL*.07*h*(1.-.3*abs(u))*min(1.,SW);
  q+=O+vec3(inst.x*SPR*AS*H,inst.y*SPR,inst.z*SPR);
  vec2 dm=q.xy-M.xy; float g=exp(-dot(dm,dm)*2.4); q.xy+=M.zw*g*.42; q.z-=length(M.zw)*g*.34;
  return q;
}`;
const VS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec2 a;
${SV}
uniform int A,RD; uniform vec4 PA; uniform bool SH; uniform highp sampler2D TX;
uniform vec4 I[5]; uniform vec3 C[6];
centroid out vec3 vN,vP,vT,vC,vU;
float gF;
vec2 nabor(float u,float n,float f){ float q=u*n+f; float s=sin(q)+.5*sin(q*1.73+1.9)+.34*sin(q*3.1+f*1.7)+.16*sin(q*5.3-f); gF=s*.58; return vec2(-.42*cos(q),s*.58); }
vec3 put(float s,vec4 p){
  float q=abs(s),g=s<0.?-1.:1.; const float c=.36;
  if(q<c){ float h=q/c*1.5708; return vec3(g*p.x*sin(h),-1.+p.z*(1.-cos(h)),0.); }
  float k=(q-c)/(1.-c), e=k*k/(k+.22)*1.22; return vec3(g*mix(p.x,p.y,e),-1.+p.z+k*(4.3-p.z),0.);
}
vec4 red(float v,int r){ float x=v*280.; int i=int(clamp(floor(x),0.,279.)), y=RD+gl_InstanceID*4+r; return mix(texelFetch(TX,ivec2(i,y),0),texelFetch(TX,ivec2(i+1,y),0),x-float(i)); }
/* koliko tkanina mora ustupiti tijelu u smjeru d: preko svake kosti se zateže kao šator, pa nikad ne ulazi u kožu */
float ustupi(vec3 x,vec3 d,float g){
  const float TG=1.05, SE=1.4500, SI=.7241, Q=.011; float s=1.; int y=RD+gl_InstanceID*4+3; bool sj=d.y<-.35;
  for(int i=0;i<37;i++){ if((i>18&&i<23)||(i>24&&i<29)||(sj&&((i>9&&i<29)||i==30||i==31||i==32||i>33))) continue; vec4 A=texelFetch(TX,ivec2(i*2,y),0),B=texelFetch(TX,ivec2(i*2+1,y),0); if(i==18||i==24) B=mix(A,B,.70);
    vec3 a=A.xyz-x,b=B.xyz-x; float h0=dot(a,d),h1=dot(b,d); a-=d*h0; b-=d*h1; vec3 e=b-a; float l2=max(dot(e,e),1e-6),l=sqrt(l2),t0=-dot(a,e)/l2, k=(h1-h0)/l; vec3 o=a+e*t0; float n=length(o), t=clamp(t0+(abs(k)<TG?n/l*k/sqrt(TG*TG-k*k):sign(k)*9.),0.,1.);
    float r=mix(A.w,B.w,t)+.014, q=length(a+e*t), h=mix(h0,h1,t)+(q<r*SI?sqrt(max(0.,r*r-q*q)):r*SE-q*TG); s+=exp(clamp(h/Q,-40.,75.)); }
  return Q*log(s);
}
vec3 nosi(float u,float v,float t){
  vec4 c=red(v,0),b=red(v,1),d=red(v,2); float g=b.w,w=c.w; vec3 D=normalize(d.xyz),W=normalize(b.xyz),tn=cross(W,D);
  vec2 f=nabor(u,mix(9.5,12.,g),1.1*sin(v*5.2+.8)+.5*sin(v*11.+t*.23)+t*.05);
  float am=mix(.034,.032,smoothstep(0.,.5,g))*mix(.52,1.,smoothstep(.15,.8,d.w));
  vec3 x=c.xyz+W*w*(u+f.x*.11)+D*(.022*sin(v*23.-t*.8+u*2.)*g-u*u*w*.30*(1.-g));
  float h=ustupi(x,D,g)*smoothstep(.16,.42,d.w), k=smoothstep(.004,.05,h);
  return x+D*(h+mix(f.y*am,(f.y*.5+.5)*am*.62,k));
}
vec3 oblik(int id,float u,float v,vec4 p,float t){
  float s=v*2.-1., q=abs(s);
  if(id==0) return nosi(u,v,t);
  if(id==3){
    vec3 c=put(s,p), d=normalize(put(s+.012,p)-put(s-.012,p)); vec3 n=vec3(-d.y,d.x,0.);
    float g=smoothstep(.08,.95,q), w=mix(p.w,.085,pow(g,.62)), r=mix(0.,.95,smoothstep(.12,.7,q))*(id==3?.25:1.);
    vec3 z=vec3(0.,0.,1.), b=cos(r)*z+sin(r)*n*(s<0.?-1.:1.), m=normalize(cross(b,d)); if(dot(m,n)<0.)m=-m;
    vec2 f=nabor(u,mix(10.5,12.,g),1.1*sin(v*5.2+.8)+.5*sin(v*11.+t*.23)+t*.05);
    float am=mix(.036,.056,smoothstep(0.,.35,q))*mix(1.,.6,g);
    c+=b*w*(u+f.x*.11)+m*f.y*am;
    c+=n*(u*u*.13*(1.-g));                                   // zdjela na dnu
    c.y-=(1.-g)*.10*u*(id==3?0.:1.);                         // prednji rub niže
    c+=m*.03*sin(v*17.-t*.8+u*2.)*(1.-g*.8);
    return c;
  }
  if(id==1){
    float g=s<0.?-1.:1., th=mix(-1.12,1.2,.5+.5*u);
    float R=.84+.86*exp(-pow((th-.66)/.46,2.))+.26*exp(-pow((th+.78)/.3,2.));
    vec2 f=nabor(u,14.,.35*sin(q*4.)+g*.4+t*.06); float e=pow(q,.85), la=fract((u*.5+.5)*7.+.5)-.5; R*=1.-.30*la*la*q*q;
    vec3 c=vec3(cos(th+f.x*.05*q)*R*e,sin(th+f.x*.05*q)*R*e+u*.07*(1.-q),f.y*.030*pow(q,.7));
    c.z+=.09*sin(q*6.-t*1.1+u*1.4)*q;
    float fl=p.y+p.z*sin(t*.72-q*.9)+.05*sin(t*.31)+g*p.w*1.3, ka=p.w*q*q; // p.w: vrhovi kasne za leđima
    c.z-=q*q*.22; c=vec3(c.x*cos(fl)-c.z*sin(fl)*.4,c.y,c.x*sin(fl)+c.z*cos(fl));
    c.x*=g; c.xy=vec2(c.x*cos(ka)-c.y*sin(ka),c.x*sin(ka)+c.y*cos(ka)); return c*p.x;
  }
  if(id==2){
    vec4 c=red(v,0),b=red(v,1),d=red(v,2); vec2 f=nabor(u,9.5,.6*sin(v*4.)); float r=c.w*(.80+.26*f.y);
    float h=u*3.02+p.y*(v-.5)*6.2832+t*.16+f.x*.12; r*=1.+.05*sin(v*60.+t*.4);
    return c.xyz+(normalize(b.xyz)*cos(h)+normalize(d.xyz)*sin(h))*r;
  }
  // pismo: p.x p.y pola širine i visine, p.z savijanje
  vec3 c=vec3(u*p.x,mix(p.y,-p.y,v),0.); float mi=1.-p.z;
  gF=.5*sin(u*7.+1.5*sin(v*3.+t*.2)+t*.25);
  float tr=p.y/3., a1=smoothstep(0.,.55,p.z)*3.08, a2=smoothstep(.45,1.,p.z)*3.02;
  c.z+=mi*(gF*.022+.035*sin(v*5.-t*.7+u));
  if(c.y<-tr){ float l=-tr-c.y; c.y=-tr-l*cos(a1); c.z=c.z*mi+l*sin(a1)+.012*p.z; }
  else if(c.y>tr){ float l=c.y-tr; c.y=tr+l*cos(a2); c.z=c.z*mi+l*sin(a2)+.03*p.z; }
  return c;
}
vec3 F(float u,float v){ return svijet(oblik(A,u,v,PA,T+inst.w*3.7),u); }
void main(){
  inst=I[gl_InstanceID]; float u=a.x,v=a.y; vec3 p=F(u,v); float f=gF;
  if(SH){ p.xy+=(p.z+WZ)*vec2(.42,-.40); float w=D+WZ; gl_Position=vec4(p.x*D/(H*AS),p.y*D/H,0.,w); return; }
  float e=.006; vec3 pu=F(u+e,v)-p, pv=F(u,v+e*.5)-p; vN=cross(pu,pv); vT=pv; vP=p; vU=vec3(u,v,f);
  vC=mix(C[0],C[gl_InstanceID+1],smoothstep(0.,.45,SPR));
  float w=D-p.z; gl_Position=vec4(p.x*D/(H*AS),p.y*D/H,w*1.0834-1.0417,w);
}`;
const FS = `#version 300 es
precision highp float; precision highp int;
centroid in vec3 vN,vP,vT,vC,vU; out vec4 o; uniform bool SH; uniform sampler2D NT; uniform float MAT,AL,KR;
// sjaj se sabija prije zaglađivanja ivica: nema bijelih, nazubljenih rubova
vec3 ton(vec3 c){ float m=max(c.r,max(c.g,c.b)), k=m<.70?m:.70+.29*(1.-exp(-(m-.70)/.29)); c*=k/max(m,1e-4); return mix(c,vec3(k),.22*smoothstep(1.,2.2,m)); }
float mir(vec3 N){ vec3 x=dFdx(N),y=dFdy(N); return min(.30,.6*(dot(x,x)+dot(y,y))); }
float sjaj(float d,float n,float v){ float e=n/(1.+n*v); return pow(max(0.,d),e)*mix(1.,e/n,.7); }
// krila po muralu iz studija: latice u redovima, tamne žile, plavo prema malini
vec3 krilo(vec2 w,out float zil){
  float r=abs(w.y*2.-1.), a=w.x*.5+.5, s0=a*7.+.5+.40*sin(r*2.4+a*2.), ds=max(fwidth(s0),1e-4), dr=max(fwidth(r),1e-4);
  // red latica: vrh svake je luk, susjedni red je pomjeren za pola
  float f=fract(s0)-.5, q=r*2.9+2.6*f*f*smoothstep(0.,.3,r), n=floor(q); f=fract(s0+.5*mod(n,2.))-.5; q=r*2.9+2.6*f*f*smoothstep(0.,.3,r); float k=fract(q), px=dr*2.9+abs(f)*5.2*ds;
  float l1=1.-smoothstep(.040,.040+px*1.6,min(k,1.-k)), l2=(1.-smoothstep(.030,.030+ds*1.6,.5-abs(f)))*smoothstep(.02,.12,r), l3=(1.-smoothstep(.012,.012+ds*1.6,abs(f+.10*sin(k*3.+a*9.))))*smoothstep(.12,.4,k)*smoothstep(.95,.6,k)*.55;
  zil=1.-.94*max(max(l1,l2),l3)*smoothstep(1.02,.88,r);
  float g=r+.13*(k-.5)+.05*sin(a*21.);
  vec3 b=mix(vec3(.02,.26,.34),vec3(.04,.62,.60),smoothstep(.04,.26,g)); b=mix(b,vec3(.80,1.,.90),smoothstep(.26,.58,g)*(.35+.65*k)); b=mix(b,vec3(1.,.72,.20),smoothstep(.62,.78,g)); b=mix(b,vec3(1.,.14,.40),smoothstep(.78,.95,g));
  return b*mix(.80,1.14,k);
}
void main(){
  if(SH){ o=vec4(1.); return; }
  vec3 V=normalize(vec3(0.,0.,7.)-vP), N=normalize(vN), Td=normalize(vT); float strana=1.;
  float nv=dot(N,V); if(nv<0.)N=-N; strana=clamp(nv*7.,-1.,1.);
  // sitni uzdužni nabori i tkanje
  float n1=texture(NT,vec2(vU.x*1.6,vU.y*.55)).r-.5, n2=texture(NT,vec2(vU.x*5.2,vU.y*1.1+.3)).r-.5;
  vec3 Bi=normalize(cross(N,Td)); float n3=texture(NT,vec2(vU.x*4.3+n1*.16,vU.y*.3+.6)).r-.5; N=normalize(N+Bi*(n1*.7+n2*.6+n3*1.5)*MAT);
  vec3 L=normalize(vec3(-.55,.62,.72)), L2=normalize(vec3(.85,.15,-.35)), Hv=normalize(L+V);
  float nl=dot(N,L), d=clamp((nl+.28)/1.28,0.,1.), f=vU.z*strana;
  float ao=mix(.34,1.,smoothstep(-.95,.45,f));
  float th=dot(Td,Hv), an=pow(max(0.,1.-th*th),34.)*smoothstep(-.1,.5,nl);
  float sp=sjaj(dot(N,Hv),26.,mir(N)), sr=pow(max(0.,dot(N,Hv)),5.);
  float fr=pow(1.-max(0.,dot(N,V)),3.), tr=max(0.,dot(-N,L2))*.5+max(0.,dot(N,L2))*.35;
  float zil=1.; vec3 b=vC; if(KR>1.5){ vec2 x=dFdx(vU.xy)*.38,y=dFdy(vU.xy)*.38; float z1,z2,z3,z4; b=(krilo(vU.xy+x*1.5+y*.5,z1)+krilo(vU.xy-x*.5+y*1.5,z2)+krilo(vU.xy-x*1.5-y*.5,z3)+krilo(vU.xy+x*.5-y*1.5,z4))*.25; zil=(z1+z2+z3+z4)*.25; } else if(KR>.5) b=krilo(vU.xy,zil);
  vec3 tam=b*b*vec3(.34,.27,.34), sv=mix(b,vec3(1.,.95,.9),.62);
  vec3 c=mix(tam,b,d*d*(3.-2.*d)*ao);
  c=mix(c,b*1.1,sr*.34*ao);
  c+=sv*(sp*.26+an*.15*(1.+n2*1.6))*ao*MAT;
  c+=sv*fr*.20*(.4+.6*d);
  c+=b*tr*.36;
  c*=mix(.74,1.,strana*.5+.5);
  c*=1.-.03*n2; if(KR>.5) c=mix(vec3(.02,.10,.12),mix(c,b,.60)*1.12,zil);
  o=vec4(ton(c),1.);
}`;
/* plesačica: pravo tijelo (tijelo.js) na 42 kosti; svaki vrh prati do četiri kosti, bez gužvanja na zglobovima */
const PV = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec4 a; layout(location=1) in vec4 n; layout(location=2) in uvec4 k; layout(location=3) in vec4 w;
${SV}
uniform vec4 KO[84],IN; uniform vec2 KB; uniform bool SH;
out vec3 vN,vP,vR,vD; out vec2 vM;
vec3 okr(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){
  inst=IN; vec3 r=a.xyz/28000., p=r*KB.x, m=n.xyz; p.x*=KB.y; m.x*=KB.y;
  vec4 q=vec4(0.),d=vec4(0.),q0=KO[k.x*2u]; for(int i=0;i<4;i++){ vec4 e=KO[k[i]*2u]; float g=w[i]*(dot(e,q0)<0.?-1.:1.); q+=e*g; d+=KO[k[i]*2u+1u]*g; }
  float l=length(q); q/=l; d/=l; p=okr(q,p)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz)); m=okr(q,m);
  vec3 s=svijet(p,0.); if(SH){ s.xy+=(s.z+WZ)*vec2(.42,-.40); gl_Position=vec4(s.x*D/(H*AS),s.y*D/H,0.,D+WZ); return; }
  vN=(svijet(p+m*.01,0.)-s)*100.; vec3 t=r-vec3(0.,.72,-.13); vD=(svijet(p+okr(q,vec3(t.x*KB.y,t.yz))*.01,0.)-s)*100.; vP=s; vR=r; vM=vec2(n.w,a.w);
  float z=D-s.z; gl_Position=vec4(s.x*D/(H*AS),s.y*D/H,z*1.0834-1.0417,z);
}`;
const PF = `#version 300 es
precision highp float;
in vec3 vN,vP,vR,vD; in vec2 vM; out vec4 o; uniform bool SH; uniform vec3 BO[4]; uniform sampler2D NT; // odijelo, koža, kosa, odsjaj svile
vec3 ton(vec3 c){ float m=max(c.r,max(c.g,c.b)), k=m<.70?m:.70+.29*(1.-exp(-(m-.70)/.29)); c*=k/max(m,1e-4); return mix(c,vec3(k),.22*smoothstep(1.,2.2,m)); }
float mir(vec3 N){ vec3 x=dFdx(N),y=dFdy(N); return min(.30,.6*(dot(x,x)+dot(y,y))); }
float sjaj(float d,float n,float v){ float e=n/(1.+n*v); return pow(max(0.,d),e)*mix(1.,e/n,.7); }
float ivica(float d){ return clamp(d/max(fwidth(d),1e-5)+.5,0.,1.); }
float luk(vec2 p,vec2 a,vec2 b,float h){ float t=clamp((p.x-a.x)/(b.x-a.x),0.,1.); return p.y-mix(a.y,b.y,t)-h*4.*t*(1.-t); }
void main(){
  if(SH){ o=vec4(1.); return; }
  vec3 V=normalize(vec3(0.,0.,7.)-vP), N=normalize(vN), L=normalize(vec3(-.55,.62,.72)), L2=normalize(vec3(.9,.25,-.45)), Hv=normalize(L+V);
  float x=abs(vR.x), pun=step(.5,vM.y); vec3 g=(vR-vec3(0.,.588,.023))/.098; float gx=abs(g.x);
  // kosa: ista linija kao u tijelo.cs, mekan rub od sitnih vlasi
  float ug=atan(gx,g.z-.05)/3.14159, ly=.93-.60*smoothstep(.16,.47,ug)-.63*smoothstep(.47,.72,ug), uho=step(.66,gx)*step(length(vec2((g.z+.045)/.145,(g.y-.08)/.26)),1.);
  vec3 kg=vec3(g.x,g.y-1.34,g.z+1.55); float vl=atan(kg.x,kg.y+.35)*9.+length(kg.xy)*.8, v1=texture(NT,vec2(vl*.42,length(kg)*.10)).r-.5, v2=texture(NT,vec2(vl*1.4,length(kg)*.16+.4)).r-.5;
  float ks=max(pun,step(.45,vR.y)*(1.-uho)*smoothstep(-.05,.07,g.y-ly+v2*.16));
  // odijelo: izrez, naramenice, gležanj
  float pz=.345-vR.y, iz=.082*(1.-length(vec2(x/.080,min(0.,vR.y-.435)/mix(.150,.104,smoothstep(-.12,.08,vR.z))))), kr=max(max(iz,x-(.121+.47*(pz+sqrt(pz*pz+.0012)))),-.775-vR.y), od=ivica(-kr)*(1.-pun)*step(vR.y,.47)*step(x,.27), rub=smoothstep(.0048,.0034,abs(kr+.0036));
  float nl=dot(N,L), sup=clamp(vM.x,-1.,1.), nh=max(0.,dot(N,Hv)), nv=max(0.,dot(N,V)), fr=pow(1.-nv,3.)*step(-.04,dot(N,V)), r2=max(0.,dot(N,L2)+.25), ne=N.y*.5+.5, mi=mir(N), ao=mix(1.,.62,smoothstep(0.,.8,sup));
  // koža: svjetlo ulazi pod površinu, pa je prelaz u sjenu topao
  float st=texture(NT,vR.xy*2.3+vR.z).r-.5, si=texture(NT,vR.xy*13.+vR.z*9.).r-.5; vec3 kz=BO[1]*(1.+st*.10+si*.05), d3=smoothstep(vec3(-.62,-.38,-.32),vec3(1.05,1.,.98),vec3(nl));
  float fa=step(.45,vR.y)*step(.2,g.z)*(1.-ks), rum=0.; kz=mix(kz,kz*vec3(1.06,.80,.76),.55*max(smoothstep(-.80,-.88,vR.y),smoothstep(.17,.24,vR.z)*step(.35,x)));
  float obr=0.,usn=0.,trep=0.; if(fa>.5){
    vec2 q=vec2(gx,g.y); rum=exp(-dot((q-vec2(.50,-.02))/vec2(.24,.20),(q-vec2(.50,-.02))/vec2(.24,.20))); kz=mix(kz,kz*vec3(1.05,.80,.78),rum*.32);
    kz=mix(kz,kz*vec3(.86,.70,.68),.5*exp(-dot((q-vec2(.31,.33))/vec2(.20,.09),(q-vec2(.31,.33))/vec2(.20,.09))));
    obr=OBRVA; trep=TREP; usn=USNE; }
  vec3 c=kz*mix(vec3(.33,.17,.17)+BO[3]*.05,vec3(1.),d3*ao); c+=kz*vec3(.20,.10,.07)*ne*.45*ao;
  c+=vec3(1.,.90,.80)*(sjaj(nh,38.,mi)*.13+sjaj(nh,9.,mi)*.075)*ao*smoothstep(-.1,.3,nl); c=mix(c,c*vec3(.80,.36,.40)+vec3(1.,.8,.8)*sjaj(nh,46.,mi)*.16,usn*.62);
  c=mix(c,BO[2]*(.45+.5*d3.r),obr*.80); c=mix(c,BO[2]*.35,trep*.92);
  c*=1.-.30*od*0.-.22*smoothstep(.012,.0,kr)*step(0.,kr)*step(vR.y,.47)*(1.-pun);
  // pletivo: mat, s mekim sjajem po rubu, šav u struku i sitni nabori na pregibima
  float tk=texture(NT,vR.xy*vec2(5.,9.)+vR.z*3.).r-.5, pas=smoothstep(.004,.0025,abs(vR.y-.062-.012*cos(vR.x*16.))), hl=smoothstep(.001,-.001,vR.y-.062-.012*cos(vR.x*16.)); float dn=clamp((nl+.22)/1.22,0.,1.);
  vec3 b=BO[0]*mix(1.,.84,hl)*(1.+tk*.07), to=mix(b*b*vec3(.60,.50,.56)+BO[3]*.03,b,dn*dn*(3.-2.*dn)*ao); to+=mix(b,vec3(1.),.35)*(pow(nh,7.)*.10+fr*.16*(.4+.6*dn))*ao; to*=1.-.28*max(pas,rub);
  c=mix(c,to,od);
  // kosa: pramenovi idu prema punđi, sjaj leži poprijeko vlasi
  vec3 T=normalize(vD-N*dot(vD,N)+1e-4); if(pun>.5) T=normalize(cross(N,vec3(.2,.6,-.77))+1e-4); float th=dot(T,normalize(Hv+N*(v1*.9+v2*.7))), an=sqrt(max(0.,1.-th*th)); vec3 kb=BO[2]*(1.+v1*1.1+v2*1.2);
  vec3 ko=kb*(.42+.85*clamp((nl+.3)/1.3,0.,1.))*mix(1.,.6,smoothstep(0.,.7,sup)); ko+=(vec3(1.,.66,.46)*pow(an,60.)*.22+BO[2]*pow(an,14.)*.9)*smoothstep(-.2,.6,nl);
  c=mix(c,ko,ks);
  c+=mix(BO[3],vec3(1.,.93,.88),.35)*fr*r2*mix(.55,.30,ks)*ao; c+=BO[3]*max(0.,-N.y)*.12*ao;
  o=vec4(ton(c),1.);
}`.replace('OBRVA', '(1.-smoothstep(.018,.040,abs(luk(q,vec2(.12,.47),vec2(.54,.47),.075))+.030*smoothstep(.30,.54,q.x)))*step(.12,q.x)*step(q.x,.54)').replace('TREP', '(1.-smoothstep(.008,.022,abs(luk(q,vec2(.155,.262),vec2(.44,.275),-.045))))*step(.155,q.x)*step(q.x,.45)').replace('USNE', 'smoothstep(.018,-.012,max(q.y+.34-.085*(1.-pow(q.x/.24,2.))+.022*exp(-q.x*q.x*400.),-(q.y+.34)-.125*(1.-pow(q.x/.24,2.))))*step(q.x,.24)*step(.6,g.z)');
const BV = `#version 300 es
layout(location=0) in vec2 a; out vec2 q; void main(){ q=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;
const BF = `#version 300 es
precision highp float;
in vec2 q; out vec4 o; uniform float AS,T,SAG,SJ,RA; uniform vec2 E; uniform vec3 Z[6],RC; uniform vec4 R; uniform sampler2D SD,NT,RT; uniform vec2 LP;
void main(){
  vec2 p=vec2(q.x,1.-q.y); float l=1.-pow(2.*p.x-1.,2.);
  float e1=p.y-(E.x+SAG*l), e2=p.y-(E.y+SAG*l);
  float k1=smoothstep(-.11,.11,e1), k2=smoothstep(-.11,.11,e2); // boje se pretapaju, bez oštre linije
  vec3 a=mix(mix(Z[0],Z[2],k1),Z[4],k2), b=mix(mix(Z[1],Z[3],k1),Z[5],k2);
  // zid: meko svjetlo s lijeve strane, trag prozora, malter
  vec2 w=vec2((p.x-LP.x)*AS,p.y-LP.y); float g=smoothstep(1.25,.0,length(w*vec2(.9,1.)));
  float zr=(p.x*AS)*.62+p.y*.78, pr=smoothstep(.34,.52,zr)*smoothstep(1.02,.78,zr)*(1.-.55*smoothstep(.03,.0,abs(zr-.67)));
  float nz=texture(NT,p*vec2(AS,1.)*.7).r-.5, nf=texture(NT,p*vec2(AS,1.)*3.3).r-.5;
  vec3 c=mix(b,a,g*.86+pr*.20+nz*.10); c*=1.+nf*.035;
  c*=1.-.3*k1*(1.-k1)-.3*k2*(1.-k2);
  vec2 t=(p-R.xy)/R.zw; if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.) c=mix(c,RC,texture(RT,t).a*RA);
  float sh=0.; vec2 r=vec2(.011/AS,.011);
  sh+=textureLod(SD,q,2.).r*2.; sh+=textureLod(SD,q+r*vec2(1.,1.),2.4).r; sh+=textureLod(SD,q-r*vec2(1.,1.),2.4).r; sh+=textureLod(SD,q+r*vec2(1.6,-1.2),2.6).r; sh+=textureLod(SD,q+r*vec2(-1.6,1.2),2.6).r;
  sh/=6.; c*=mix(vec3(1.),c*.42+vec3(.30,.26,.28),sh*SJ);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  o=vec4(c,1.);
}`;

/* naslov preko svile, a iza plesačice: čita se uvijek, a ona stoji ispred slova */
const NV = `#version 300 es
layout(location=0) in vec2 a; uniform vec4 R; out vec2 q; void main(){ q=vec2(a.x,1.-a.y)*.5+.5; vec2 p=R.xy+q*R.zw; gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`;
const NF = `#version 300 es
precision mediump float; in vec2 q; out vec4 o; uniform sampler2D RT; uniform vec3 RC; uniform float RA;
void main(){ if(q.x>1.||q.y>1.) discard; float a=texture(RT,q).a*RA; o=vec4(RC*a,a); }`;
/* leptiri s murala: svaki je par krila koji leti polako, kroz dubinu */
const LV = `#version 300 es
precision highp float; layout(location=0) in vec2 a; uniform float T,AS,LE; uniform vec4 Z; out vec2 q; out float b,h0; flat out float id;
float h(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
void main(){
  float i=float(gl_InstanceID/2), g=gl_InstanceID%2==0?-1.:1., f=h(i+.3); id=i; q=a*.5+.5; h0=f;
  float z=mix(-.6,1.6,h(i+7.)), pol=fract(h(i+1.)+T*(.018+.014*f)), v=smoothstep(0.,.12,pol)*smoothstep(1.,.84,pol);
  vec3 c=vec3((h(i+2.)*2.-1.)*1.9*AS*Z.z+.16*sin(T*.5+i)+.07*sin(T*1.3+i*2.), Z.y+mix(-1.,1.15,pol)*Z.w+.09*sin(T*.9+i*3.), z); c.x+=Z.x;
  float l=1.05*sin(T*(2.4+1.2*f)+i*2.4)*(.55+.45*sin(T*.4+i))+.35, s=mix(.075,.13,h(i+4.))*v*LE*(AS>1.&&Z.z>.95?1.-(1.-smoothstep(-.60,-.40,c.x/(1.9*AS)))*(1.-smoothstep(0.,.3,c.y-Z.y)):1.), na=.6*sin(T*.45+i*1.7), nz=.45+.3*sin(T*.3+i);
  vec3 p=vec3(q.x*g*cos(l),(a.y*.95),q.x*sin(l)*1.); p=vec3(p.x,p.y*cos(nz)-p.z*sin(nz),p.y*sin(nz)+p.z*cos(nz)); p=vec3(p.x*cos(na)-p.y*sin(na),p.x*sin(na)+p.y*cos(na),p.z)*s+c;
  b=.72+.5*sin(l); float d=7.-p.z; gl_Position=vec4(p.x*7./(1.9*AS),p.y*7./1.9,d*1.0834-1.0417,d);
}`;
const LF = `#version 300 es
precision highp float; in vec2 q; in float b,h0; flat in float id; out vec4 o; uniform vec3 C[6]; uniform float SA; uniform sampler2D DT;
void main(){ if(gl_FragCoord.z>texelFetch(DT,ivec2(gl_FragCoord.xy),0).r) discard;
  vec2 p=vec2(q.x,q.y*2.-1.); p.y+=.06; float r=length(p),t=atan(p.y,p.x), R=.50+.44*exp(-pow((t-.72)/.46,2.))+.20*exp(-pow((t+.82)/.36,2.)), e=fwidth(r)*1.2, al=1.-smoothstep(R-e,R,r); if(al<.02) discard;
  float g=r/R, l=smoothstep(.93,.86,g)*smoothstep(.0,.13,abs(fract(t*2.2+.2)-.5)*g+.02); vec3 k=mix(vec3(.04,.58,.56),vec3(.80,1.,.90),smoothstep(.15,.6,g)); k=mix(k,h0>.5?vec3(1.,.20,.44):vec3(1.,.72,.20),smoothstep(.6,.92,g));
  if(SA>.5) k=mix(C[1+int(mod(id,5.))],vec3(1.),.28*smoothstep(.7,.1,g)); k=mix(k*.16,k,l)*b*1.1; o=vec4(k*al,al);
}`;
/* tamnjenje u dodirima: iz dubine se računa koliko je svaka tačka zaklonjena */
const AF = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o; uniform sampler2D DT; uniform vec2 VE; uniform float AS;
vec3 mj(ivec2 p,out float d){ p=clamp(p,ivec2(0),ivec2(VE)-1); d=texelFetch(DT,p,0).r; float w=1.0417/(1.0834-(d*2.-1.)); vec2 n=(vec2(p)+.5)/VE*2.-1.; return vec3(n*vec2(1.9*AS,1.9)*w/7.,7.-w); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy)*2; float d,q; vec3 P=mj(p,d); if(d>.9999){ o=vec4(1.); return; }
  vec3 r=mj(p+ivec2(2,0),q)-P,l=P-mj(p-ivec2(2,0),q),g=mj(p+ivec2(0,2),q)-P,b=P-mj(p-ivec2(0,2),q); vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(g.z)<abs(b.z)?g:b)); if(n.z<0.)n=-n;
  float R=.36, px=R*7./(1.9*(7.-P.z))*.5*VE.y, fi=6.28318*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), s=0.;
  for(int i=0;i<12;i++){ float a=(float(i)+.6)/12., t=fi+float(i)*2.39996; vec3 v=mj(p+ivec2(a*px*vec2(cos(t),sin(t))),q)-P; if(q>.9999) continue; float vv=dot(v,v); s+=max(0.,dot(v,n)-.014)/(vv+.004)*max(0.,1.-vv/(R*R)); }
  o=vec4(clamp(1.-s*.030,0.,1.));
}`;
/* sloj sa svilom i plesačicom: tamnjenje, oštrina i providnost za pretapanje */
const KF = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D KT,AT; uniform highp sampler2D DT; uniform float VI,OS,AO; uniform vec2 VE;
float dalj(ivec2 p){ return 1.0417/(1.0834-(texelFetch(DT,clamp(p,ivec2(0),ivec2(VE)-1),0).r*2.-1.)); }
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(VE)-1; vec4 e=texelFetch(KT,p,0); if(e.a<.003) discard;
  vec4 a=texelFetch(KT,min(p+ivec2(1,0),m),0),b=texelFetch(KT,max(p-ivec2(1,0),ivec2(0)),0),c=texelFetch(KT,min(p+ivec2(0,1),m),0),d=texelFetch(KT,max(p-ivec2(0,1),ivec2(0)),0);
  // usamljena tačka na pregibu se povuče među susjede
  vec4 lo=min(min(a,b),min(c,d)), hi=max(max(a,b),max(c,d)); if(min(e.a,lo.a)>.99){ vec3 sr=(a.rgb+b.rgb+c.rgb+d.rgb-lo.rgb-hi.rgb)*.5; e.rgb=mix(clamp(e.rgb,lo.rgb,hi.rgb),max(e.rgb,sr),.62*smoothstep(.04,.16,sr.g-e.g+sr.r-e.r)); }
  vec3 mn=min(e.rgb,min(min(a.rgb,b.rgb),min(c.rgb,d.rgb))), mx=max(e.rgb,max(max(a.rgb,b.rgb),max(c.rgb,d.rgb))), w=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*-OS*step(.99,min(e.a,min(min(a.a,b.a),min(c.a,d.a))));
  vec3 k=clamp((e.rgb+(a.rgb+b.rgb+c.rgb+d.rgb)*w)/(1.+4.*w),0.,1.); vec2 h=2./VE; float z=1.;
  if(AO>.5){ // samo susjedi na istoj dubini: sjena ne curi preko ruba nabora
    float d0=dalj(p), zb=0., tz=0., naj=1e3, dal=0.; for(int i=0;i<8;i++){ ivec2 t=i<4?ivec2((i&1)*2-1,(i&2)-1)*2:ivec2(i==4?4:i==5?-4:0,i==6?4:i==7?-4:0); float dd=dalj(p+t), r=(dd-d0)*22., g=1./(1.+r*r*r*r); naj=min(naj,dd); dal=max(dal,abs(dd-d0)); zb+=texture(AT,q+vec2(t)/VE).r*g; tz+=g; }
    z=tz>1.2?zb/tz:1.; z=mix(z,1.,.6*smoothstep(1.2,4.,8.-tz)*step(naj+.03,d0)*step(e.a,1.)); k*=mix(vec3(.26,.16,.20),vec3(1.),z); }
  k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*e.a; o=vec4(k,e.a)*VI;
}`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

window.Svila = canvas => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', stencil: false });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); p['s' + t] = o; }
    gl.linkProgram(p); return p;
  };
  const uni = p => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error([p.s35633, p.s35632].map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return u;
  };
  const P = prog(VS, FS), Q = prog(BV, BF), G = prog(PV, PF), J = prog(NV, NF), Le = prog(LV, LF), Ao = prog(BV, AF), Ks = prog(BV, KF); let U, W, X, Y, V, Au, Ku;
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const spremno = () => !ext || (gl.getProgramParameter(P, ext.COMPLETION_STATUS_KHR) && gl.getProgramParameter(Q, ext.COMPLETION_STATUS_KHR) && [G, Le, Ao, Ks].every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)));

  const krilce = gl.createVertexArray(); gl.bindVertexArray(krilce); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const mreza = (nu, nv) => {
    const v = new Float32Array((nu + 1) * (nv + 1) * 2), x = new Uint16Array(nu * nv * 6); let i = 0, k = 0;
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { v[i++] = a / nu * 2 - 1; v[i++] = b / nv; }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const q = b * (nu + 1) + a, r = q + nu + 1; x.set([q, r, q + 1, q + 1, r, r + 1], k); k += 6; }
    const o = gl.createVertexArray(); gl.bindVertexArray(o);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, x, gl.STATIC_DRAW); return { o, n: k };
  };
  const gusta = mreza(88, 280), rijetka = mreza(44, 140), sitna = mreza(20, 70); // redova uvijek 280, 140 ili 70: isti redovi kao u plesacica.js
  // tijelo: jedan niz tačaka, dvije gustoće (rijetka koristi samo prvi dio)
  const tijelo = (() => { const s = atob(TIJELO.B), b = Uint8Array.from(s, c => c.charCodeAt(0)).buffer, [n, , i1, i2] = new Int32Array(b, 0, 4), o = gl.createVertexArray(); gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 16, n * 20), gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 20, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 8); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 20, 12); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b, 16 + n * 20, i1 + i2), gl.STATIC_DRAW); return { o, i1, i2 }; })();
  const plo = gl.createVertexArray(); gl.bindVertexArray(plo); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tex = (j, min, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
  // šum: tri oktave, ponavlja se bez šava
  tex(0, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  { const N = 128, d = new Uint8Array(N * N); let sj = 7; const rnd = () => (sj = sj * 16807 % 2147483647) / 2147483647, sl = [[8, .5], [16, .3], [40, .2]].map(([n, a]) => ({ n, a, g: Array.from({ length: n * n }, rnd) })), m = t => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (const { n, a, g } of sl) { const X = x / N * n, Y = y / N * n, i = X | 0, j = Y | 0, u = m(X - i), v = m(Y - j), G = (p, q) => g[(q % n) * n + p % n]; s += a * ((G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v); } d[y * N + x] = s * 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); }
  const sjena = tex(1, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE), fb = gl.createFramebuffer(); let sw = 0, sh = 0;
  const rijeci = tex(2, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  // sloj prizora: četiri uzorka po tački, pa se spaja u sliku i dubinu
  const uz = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), msF = gl.createFramebuffer(), msB = gl.createRenderbuffer(), msD = gl.createRenderbuffer(), reF = gl.createFramebuffer(), aoF = gl.createFramebuffer();
  const slika = tex(3, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); const zaklon = tex(4, gl.LINEAR, gl.CLAMP_TO_EDGE), dubina = tex(5, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  let slB = -1, slW = 0, slH = 0, aoW = 0, aoH = 0;
  const sloj = br => {
    if (slW === sirina && slH === visina && slB === br) return; slB = br; slW = sirina; slH = visina; aoW = Math.max(1, slW >> 1); aoH = Math.max(1, slH >> 1);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msB); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, br, gl.RGBA8, slW, slH); gl.bindRenderbuffer(gl.RENDERBUFFER, msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, br, gl.DEPTH_COMPONENT24, slW, slH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msB); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msD);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, slika); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, slW, slH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, dubina); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, slW, slH, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, reF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, slika, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dubina, 0);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, zaklon); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, aoW, aoH, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, aoF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, zaklon, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  // red platana za rođendan: x (dio širine), y, z, faza
  const inst = new Float32Array([0, 0, .25, 0, -.52, .22, -.35, 1, .5, .12, -.2, 2, -.98, -.02, .1, 3, .97, .3, .05, 4]);
  let sirina = 0, visina = 0;
  const velicina = (w, h, r) => { sirina = Math.round(w * r); visina = Math.round(h * r); if (canvas.width !== sirina || canvas.height !== visina) { canvas.width = sirina; canvas.height = visina; }
    const a = 200, b = Math.max(64, Math.round(200 * h / w)), k = Math.min(1, 400 / b), x = Math.round(a * k), y = Math.round(b * k);
    if (x !== sw || y !== sh) { sw = x; sh = y; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, sw, sh, 0, gl.RED, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sjena, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } };

  const SIR = 284, put = tex(6, gl.NEAREST, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, SIR, 40, 0, gl.RGBA, gl.FLOAT, null);
  const NULA = new Float32Array(4), DALEKO = new Float32Array([9, 9, 1, 1]);
  // jedan prizor: položaj, boje i oblik svile
  const mjesto = (u, s, as) => { gl.uniform1f(u.T, s.t); gl.uniform1f(u.S, s.s); gl.uniform1f(u.SW, s.sw); gl.uniform1f(u.AS, as); gl.uniform1f(u.VEL, s.vel); gl.uniform1f(u.SPR, s.spr); gl.uniform1f(u.RAZ, s.raz ?? 1); gl.uniform3f(u.O, s.x * 1.9 * as, s.y * 1.9, s.z || 0); gl.uniform3f(u.YP, s.yaw, s.pit, s.rol); gl.uniform4fv(u.M, s.mis); };
  const tkanina = (s, as, j, uSjeni) => {
    const n = s.spr > .004 ? (s.ples ? s.ples.length : 5) : 1; gl.useProgram(P); mjesto(U, s, as); gl.uniform1i(U.SH, uSjeni ? 1 : 0); gl.uniform1i(U.A, s.id); gl.uniform1i(U.RD, j * 20); gl.uniform4fv(U.PA, s.p); gl.uniform4fv(U.I, s.red || inst); gl.uniform3fv(U.C, s.boje); gl.uniform1f(U.MAT, s.mat); gl.uniform1f(U.KR, s.id === 1 ? (s.gruba ? 1 : 2) : 0);
    const m = uSjeni ? sitna : n > 1 || s.gruba ? rijetka : gusta; gl.bindVertexArray(m.o); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, n);
    const pl = s.ples; if (!pl || !pl.length) return; gl.useProgram(G); mjesto(X, s, as); gl.uniform1i(X.SH, uSjeni ? 1 : 0); 
    const rj = uSjeni || pl.length > 1 || s.gruba; gl.bindVertexArray(tijelo.o);
    for (const p of pl) { gl.uniform4fv(X.KO, p.kosti.dq); gl.uniform2f(X.KB, p.kosti.B, p.kosti.zr); gl.uniform4fv(X.IN, p.i == null ? NULA : (s.red || inst).subarray(p.i * 4, p.i * 4 + 4)); gl.uniform3fv(X.BO, p.boje); gl.drawElements(gl.TRIANGLES, rj ? tijelo.i2 : tijelo.i1, gl.UNSIGNED_SHORT, rj ? tijelo.i1 * 2 : 0); }
  };
  // s: zajedničko (zid, vrijeme, naslov) i s.sc: jedan ili dva prizora u isto vrijeme, jer jedna odlazi dok druga dolazi
  const crtaj = s => {
    if (!U) { U = uni(P); W = uni(Q); X = uni(G); Y = uni(J); gl.useProgram(J); gl.uniform1i(Y.RT, 2); V = uni(Le); gl.useProgram(Le); gl.uniform1i(V.DT, 5); Au = uni(Ao); gl.useProgram(Ao); gl.uniform1i(Au.DT, 5); Ku = uni(Ks); gl.useProgram(Ks); gl.uniform1i(Ku.KT, 3); gl.uniform1i(Ku.AT, 4); gl.uniform1i(Ku.DT, 5); gl.useProgram(G); gl.uniform1i(X.NT, 0); gl.useProgram(P); gl.uniform1i(U.NT, 0); gl.uniform1i(U.TX, 6); gl.uniform4fv(U.I, inst); gl.useProgram(Q); gl.uniform1i(W.NT, 0); gl.uniform1i(W.SD, 1); gl.uniform1i(W.RT, 2); }
    const as = sirina / visina, vid = s.vid ?? 1, sc = vid > .004 ? s.sc : [], ima = sc.length > 0, ra = s.ra ?? 1; sloj(s.gruba ? 0 : uz);
    gl.activeTexture(gl.TEXTURE6); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); sc.forEach((c, j) => c.ples && c.ples.forEach((p, i) => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j * 20 + i * 4, SIR, 4, gl.RGBA, gl.FLOAT, p.put)));
    // sjena na zidu, mala tekstura
    gl.disable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, sw, sh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    sc.forEach((c, j) => tkanina(c, as, j, true));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, sjena); gl.generateMipmap(gl.TEXTURE_2D);
    const ao = ima && !s.gruba && !s.bezAo;
    if (ima) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.viewport(0, 0, sirina, visina); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      sc.forEach((c, j) => tkanina(c, as, j, false)); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, reF); gl.blitFramebuffer(0, 0, sirina, visina, 0, 0, sirina, visina, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      if (ao) { gl.bindFramebuffer(gl.FRAMEBUFFER, aoF); gl.viewport(0, 0, aoW, aoH); gl.useProgram(Ao); gl.uniform2f(Au.VE, sirina, visina); gl.uniform1f(Au.AS, as); gl.bindVertexArray(plo); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, sirina, visina); gl.clearColor(0, 0, 0, s.proz ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindVertexArray(plo);
    if (!s.proz) {
      gl.useProgram(Q); gl.uniform1f(W.AS, as); gl.uniform1f(W.SAG, s.sag); gl.uniform1f(W.SJ, s.sj * vid); gl.uniform1f(W.RA, ra); gl.uniform2fv(W.E, s.rub); gl.uniform3fv(W.Z, s.zid); gl.uniform3fv(W.RC, s.rb); gl.uniform4fv(W.R, s.naprijed ? DALEKO : s.rr); gl.uniform2fv(W.LP, s.lp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (ima) { gl.useProgram(Ks); gl.uniform1f(Ku.VI, vid); gl.uniform1f(Ku.OS, s.ostro ?? .16); gl.uniform1f(Ku.AO, ao ? 1 : 0); gl.uniform2f(Ku.VE, sirina, visina); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (s.naprijed && s.rr[0] < 5) { gl.useProgram(J); gl.uniform4fv(Y.R, s.rr); gl.uniform3fv(Y.RC, s.rb); gl.uniform1f(Y.RA, ra); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    const le = sc.find(c => c.lept > .01); if (le) { gl.useProgram(Le); gl.uniform1f(V.T, s.t); gl.uniform1f(V.AS, as); gl.uniform1f(V.LE, le.lept * vid); gl.uniform4fv(V.Z, le.leptZ); gl.uniform3fv(V.C, le.boje); gl.uniform1f(V.SA, le.id === 1 ? 0 : 1); gl.bindVertexArray(krilce); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.gruba ? 14 : 22); }
    gl.disable(gl.BLEND);
  };
  const rijec = c => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, rijeci); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
  return { gl, spremno, velicina, crtaj, rijec, hex };
};
})();
