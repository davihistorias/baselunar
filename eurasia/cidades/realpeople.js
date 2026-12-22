/* Pessoas realistas (malhas MakeHuman CC0 do Lago Aurora) para as cidades em three.js moderno.
   VISUAL.person(k, tint) devolve um boneco com o mesmo jeito de andar, sentar, conversar e acenar. */
(function(){'use strict';
const T=THREE,V3=T.Vector3,clamp=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const cr=(t,p)=>{p=(p%1+1)%1*t.length;const i=p|0,f=p-i,n=t.length,a=t[(i+n-1)%n],b=t[i],c=t[(i+1)%n],d=t[(i+2)%n];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))};
/* ângulos articulares da marcha humana, em graus, por décimos do ciclo */
const HIP=[32,29,20,8,-5,-13,-8,13,29,34].map(x=>x*Math.PI/180),KNEE=[3,12,13,8,5,12,38,62,48,15].map(x=>x*Math.PI/180),ANK=[0,-5,3,7,10,6,-15,-9,0,2].map(x=>x*Math.PI/180),TOE=[0,0,0,0,6,24,16,0,0,4].map(x=>x*Math.PI/180);
function geoms(){return NPCS.map(c=>{const b=Uint8Array.from(atob(c.b),x=>x.charCodeAt(0)).buffer,n=c.n;let o=0;const q=new Uint16Array(b,0,n*3);o=n*6;const U2=new Uint16Array(b.slice(o,o+n*4));o+=n*4;const nn=new Int8Array(b.slice(o,o+n*4));o+=n*4;const bi=new Uint8Array(b.slice(o,o+n*4));o+=n*4;const bw=new Uint8Array(b.slice(o,o+n*4));o+=n*4;const ix=new Uint16Array(b.slice(o));
 const P3=new Float32Array(n*3),fl=new Float32Array(n),N3=new Float32Array(n*3);for(let i=0;i<n;i++){for(let k=0;k<3;k++){P3[i*3+k]=c.mn[k]+(c.mx[k]-c.mn[k])*q[i*3+k]/65535;N3[i*3+k]=nn[i*4+k]/127}fl[i]=nn[i*4+3]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P3,3));g.setAttribute('normal',new T.BufferAttribute(N3,3));g.setAttribute('uv',new T.BufferAttribute(U2,2,true));g.setAttribute('aF',new T.BufferAttribute(fl,1));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bi,4));g.setAttribute('skinWeight',new T.BufferAttribute(bw,4,true));g.setIndex(new T.BufferAttribute(ix,1));
 const gl=new T.BufferGeometry();for(const k in g.attributes)gl.setAttribute(k,g.attributes[k]);gl.setIndex(new T.BufferAttribute(ix.slice(c.i[0]),1));g.setIndex(new T.BufferAttribute(ix.slice(0,c.i[0]),1));
 const img=new Image(),t=new T.Texture(img);t.flipY=false;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;const ok=new Promise(r=>{img.onload=()=>{t.needsUpdate=true;r()};img.onerror=r});img.src=c.t;
 /* medidas da perna: altura do quadril e comprimento da passada sem escorregar */
 const J=k=>c.j[NPCB.findIndex(z=>z[0]==k)],h=J('thighL'),k=J('shinL'),a=J('footL'),to=J('toeL');
 const foot=p=>{const A=-cr(HIP,p),K=A+cr(KNEE,p),F=K-cr(ANK,p),rt=(y,z,t)=>[y*Math.cos(t)-z*Math.sin(t),y*Math.sin(t)+z*Math.cos(t)];const v1=rt(k[1]-h[1],k[2]-h[2],A),v2=rt(a[1]-k[1],a[2]-k[2],K),he=rt(-a[1],-.05,F),ba=rt(.0-a[1],to[2]-a[2],F),y=v1[0]+v2[0],z=v1[1]+v2[1];return{lo:Math.min(y+he[0],y+ba[0]),z}};
 const root=[];for(let i=0;i<20;i++){const p=i/20;root.push(-Math.max(-1e9,Math.min(foot(p).lo,foot(p+.5).lo))-h[1])}
 return{g,gl,t,ok,c,J,root,stride:(foot(.12).z-foot(.42).z)/.30,hip:h[1],knee:k[1],thigh:h[1]-k[1],l0:c.i[0],l1:c.i[1]}})}
class VPerson{constructor(k,o){Object.assign(this,{x:0,z:0,yaw:0,v:0,w:0,ph:Math.random(),s:Math.random()*50,hy:0,hp:0,talk:0,arm:0,wave:0,sit:0,vis:true,said:0,lane:0,sp:1.3},o);const G=this.G=NG[k];this.k=k;
  const bs=NPCB.map(b=>{const B=new T.Bone();B.name=b[0];return B});this.b={};NPCB.forEach((b,i)=>{const j=G.c.j[i],q=b[1]<0?[0,0,0]:G.c.j[b[1]];bs[i].position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);this.b[b[0]]=bs[i];if(b[1]>=0)bs[b[1]].add(bs[i])});
  this.r0=bs[0].position.clone();this.a={};const m=this.m=new T.SkinnedMesh(G.g,G.mat(o.tint));m.add(bs[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(bs));m.frustumCulled=false;m.castShadow=true;m.rotation.order='YXZ';this.g0=G.g;this.g1=G.gl;}
 rot(n,x,y,z,r){const a=this.a[n]||(this.a[n]=[x,y,z]);a[0]+=(x-a[0])*r;a[1]+=(y-a[1])*r;a[2]+=(z-a[2])*r;this.b[n].rotation.set(a[0],a[1],a[2])}
 tick(dt,D){const t=performance.now()/1000+this.s,G=this.G,W0=this.w,I=1-W0,pi2=6.28318,p=this.ph,sn=Math.sin(p*pi2),cs=Math.cos(p*pi2),r=dt?Math.min(1,dt*7):1,fast=mix(r,1,W0);
  const n1=Math.sin(t*.43)+.6*Math.sin(t*.29+2),n2=Math.sin(t*.37+4)+.6*Math.sin(t*.61),br=Math.sin(t*1.55),sh=Math.sin(t*.23+this.s)*.9,sf=clamp(sh*2.2,-1,1),S=this.sit,E=1-S;
  const am=clamp(this.v/1.35,.55,1.2);
  /* quadril */
  let ry=cr(G.root,p)*W0;const hipY=S?this.seat+.115-G.hip:0;
  this.b.root.position.set(this.r0.x+.022*sn*W0+sf*.030*I*E,this.r0.y+ry-(.006+.008*Math.abs(sf))*I*E+hipY,this.r0.z);
  this.rot('root',.02*W0-.10*S,-.09*cs*am*W0,.055*sn*W0+sf*.035*I*E,fast);
  this.rot('spine',.03*W0+.012*br*I+.12*S*this.lean,.06*cs*W0,-.045*sn*W0-sf*.028*I*E,fast);
  this.rot('chest',.02*W0+.016*br+.10*S*this.lean+n1*.01,.11*cs*am*W0+n2*.02*I+this.hy*.22,-.025*sn*W0-sf*.018*I,fast);
  /* cabeça acompanha o jogador */
  this.b.neck.rotation.set(this.hp*.4-.03*W0-.08*S*this.lean,this.hy*.30-.05*cs*W0,0);this.b.head.rotation.set(this.hp*.6-.02*W0-.1*S*this.lean+(this.talk?Math.sin(t*3.1)*.035:0),this.hy*.42,n1*.02+(this.talk?Math.sin(t*1.7)*.04:0));
  const kd=S?Math.asin(clamp((this.seat+.115-G.knee)/G.thigh,-.4,.6)):0;
  for(const[s,o,g]of[['L',0,1],['R',.5,-1]]){const q=p+o;
   const st=clamp(-sf*g,0,1)*E;/* perna relaxada quando o peso está na outra */
   const hx=-cr(HIP,q)*W0*mix(1,am,.5)+(-.10*st)*I+S*(-1.571+kd-(g>0?.05:-.02)),kx=cr(KNEE,q)*W0+.20*st*I+S*(1.571-kd+(g>0?.0:.14));
   this.rot('thigh'+s,hx+S*.1,g*.09*W0*cs*am+g*S*.12,g*.02*W0-sf*.035*I*E-.055*sn*W0+g*S*.13,fast);
   this.rot('shin'+s,kx,0,0,fast);this.rot('foot'+s,-cr(ANK,q)*W0-.10*st*I-S*.05,g*.12*I,0,fast);this.rot('toe'+s,-cr(TOE,q)*W0,0,0,fast);
   const c2=Math.cos((q)*pi2),sw=c2*.36*am;/* braço oposto à perna */
   let ax=sw*W0-.05*W0+I*(n1*.03*g+.02),ay=0,az=g*(.02+.02*I),fx=-(.22+.20*(1-c2)*.5)*W0-I*(.10+.05*n2*g),fy=0,fz=0,hz=0,hxr=0;
   ax=mix(ax,-.42-.1*this.lean,S);fx=mix(fx,-.78,S);az=mix(az,g*.10,S);fz=mix(fz,-g*.18,S);
   const T1=this.arm;if(T1>.01){const k=Math.sin(t*2.3+g)*.5+Math.sin(t*1.3+g*2)*.5,e=Math.sin(t*.7+g*1.4)*.5+.5;ax=mix(ax,-.28-.24*e-.1*k,T1*(g<0?1:.75));fx=mix(fx,-1.05-.38*k-.25*e,T1*(g<0?1:.75));fz=mix(fz,-g*(.15+.28*k),T1);hz=.18*k*T1}
   if(this.photo){ax=-.86+.02*br;fx=-1.42;az=-g*.05;fz=-g*.32;hxr=-.12}
   if(this.rail){ax=-.62;fx=-.62;az=g*.12;hxr=.3}
   if(g<0&&this.wave>.01){const k=ss(0,1,this.wave);ax=mix(ax,-.25,k);az=mix(az,-1.25,k);fx=mix(fx,-.35,k);fz=mix(fz,-1.7+Math.sin(t*9)*.28,k);hz=mix(hz,Math.sin(t*9-.6)*.25,k)}
   const ar=dt?Math.min(1,dt*(W0>.5?14:6)):1;this.rot('clav'+s,0,0,g*(this.photo?.05:0)+.006*br*g,ar);this.rot('arm'+s,ax,ay,az,ar);this.rot('fore'+s,fx,fy,fz,ar);this.rot('hand'+s,hxr,0,hz,ar)}
  this.m.position.set(this.x,this.y,this.z);this.m.rotation.y=this.yaw}}
let NG=null;
function ready(){if(NG)return NG;NG=geoms();NG.forEach(G=>{const cache={};G.mat=tint=>{const k=(tint||[1,1,1]).join(',');if(cache[k])return cache[k];const m=new T.MeshStandardMaterial({map:G.t,roughness:.72,metalness:0,alphaTest:.42,side:T.DoubleSide});
 if(tint)m.onBeforeCompile=s=>{s.uniforms.uT={value:new V3(...tint)};s.uniforms.uNeck={value:G.J('neck')[1]-.02};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aF;varying float vF,vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aF;vY=position.y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uT;uniform float uNeck;varying float vF,vY;').replace('#include <map_fragment>','#include <map_fragment>\nif(vF<.5&&vY<uNeck&&vY>.85)diffuseColor.rgb*=uT;')};
 return cache[k]=m}});return NG}
window.VISUAL=window.VISUAL||{};
VISUAL.peopleCount=()=>NPCS.length;
/* um boneco: {g (grupo), n (a pessoa), set(walk, speed), tick(dt)} */
VISUAL.person=(k,tint)=>{const NGs=ready();const n=new VPerson(((k%NGs.length)+NGs.length)%NGs.length,{x:0,z:0,y:0,yaw:0,tint,lean:.4,seat:.5});const g=new T.Group();g.add(n.m);
 return{g,n,tick(dt,walk,speed,sit){n.v+=((walk?speed:0)-n.v)*Math.min(1,dt*4);n.w+=((walk?1:0)-n.w)*Math.min(1,dt*6);if(n.v>.05)n.ph=(n.ph+n.v*dt/n.G.stride)%1;n.sit=sit?1:0;n.x=n.z=n.y=0;n.yaw=0;n.tick(dt,5);n.m.position.set(0,0,0);n.m.rotation.y=0}}};
VISUAL.ready=()=>Promise.all(ready().map(G=>G.ok));
})();
/* ===== céu, luz, névoa e água no estilo do Lago Aurora (de dia ou no pôr do sol) ===== */
(function(){'use strict';
const T=THREE;
const PAL={
 sunset:{hor0:[.62,.40,.47],hor1:[1.25,.60,.20],mid0:[.30,.31,.58],mid1:[.80,.50,.42],top:[.055,.115,.36],glow:[1,.48,.14],gk:[.32,.55],cd:[.24,.20,.38],cd1:[.62,.30,.25],cb:[1.05,.56,.46],cb1:[1.6,.86,.38],sun:[1,.72,.45],sunI:2.6,hemiS:[.55,.55,.85],hemiG:[.35,.25,.2],hemiI:.7,fog:[.78,.55,.55],fogD:.0042,exp:1.05},
 day:{hor0:[.62,.74,.88],hor1:[.85,.88,.92],mid0:[.30,.48,.80],mid1:[.45,.58,.82],top:[.08,.22,.62],glow:[1,.95,.8],gk:[.15,.4],cd:[.66,.70,.78],cd1:[.66,.70,.78],cb:[1.45,1.45,1.48],cb1:[1.45,1.45,1.48],sun:[1,.96,.88],sunI:3.0,hemiS:[.72,.84,1],hemiG:[.45,.42,.3],hemiI:.9,fog:[.70,.80,.92],fogD:.0030,exp:1.0}};
const SKYGL=`uniform vec3 uSun,uHor0,uHor1,uMid0,uMid1,uTop,uGlow,uCd,uCd1,uCb,uCb1;uniform vec2 uGk;uniform float uTime;uniform sampler2D uNoise;
vec3 skyC(vec3 d){float h=max(d.y,0.),s=max(dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5)),0.),a=max(dot(d,uSun),0.);
 vec3 hor=mix(uHor0,uHor1,pow(s,2.5)),mid=mix(uMid0,uMid1,pow(s,4.));vec3 c=mix(hor,mid,smoothstep(0.,.24,h));c=mix(c,uTop,smoothstep(.14,.72,h));
 return c+uGlow*(pow(a,10.)*uGk.x+pow(a,70.)*uGk.y);}`;
function noiseTex(){const n=256,d=new Uint8Array(n*n*4);let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const g=new Float32Array(64*64).map(rnd);
 const val=(x,y,f)=>{const X=x*f,Y=y*f,i=Math.floor(X),j=Math.floor(Y);let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(p,q)=>g[((q%f+f)%f)*64+((p%f+f)%f)];return G(i,j)+(G(i+1,j)-G(i,j))*u+(G(i,j+1)-G(i,j))*v+(G(i,j)-G(i+1,j)-G(i,j+1)+G(i+1,j+1))*u*v};
 const h=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0,a=.5,f=4;for(let k=0;k<5;k++){s+=a*val(x/n,y/n,f);f*=2;a*=.5}h[y*n+x]=s}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;d[k*4]=h[k]*255;d[k*4+1]=h[(y*n+(x+37)%n)]*255;d[k*4+2]=Math.max(0,Math.min(255,128+(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*1400));d[k*4+3]=Math.max(0,Math.min(255,128+(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*1400))}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const V=window.VISUAL=window.VISUAL||{};V.SKYGL=SKYGL;
V.env=o=>{const P=PAL[o.mode||'day'],sun=new T.Vector3(...o.sunDir).normalize(),noise=noiseTex();
 const U={uSun:{value:sun},uTime:{value:0},uNoise:{value:noise}};for(const k of['hor0','hor1','mid0','mid1','top','glow','cd','cd1','cb','cb1'])U['u'+k[0].toUpperCase()+k.slice(1)]={value:new T.Vector3(...P[k])};U.uGk={value:new T.Vector2(...P.gk)};
 const sky=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:SKYGL+`varying vec3 vd;float cl(vec2 p){return texture2D(uNoise,p).r*.62+texture2D(uNoise,p*2.7+.3).g*.26+texture2D(uNoise,p*7.1+.1).r*.16;}
  void main(){vec3 v=normalize(vd);vec3 c=skyC(v);float a=max(dot(v,uSun),0.);c+=vec3(6.,5.,3.5)*smoothstep(.99978,.99992,a);
   if(v.y>.015){vec2 p=v.xz/(v.y+.13)*.085+vec2(uTime*.00035,.17);vec2 l=normalize(uSun.xz+1e-5)*.012;float cov=texture2D(uNoise,p*.32+.41).g;float e=cl(p),f=cl(p+l);float t=mix(.60,.45,smoothstep(.36,.58,cov));
    float m=smoothstep(t,t+.13,e)*smoothstep(.015,.10,v.y);float lit=clamp(.55+(e-f)*5.,0.,1.);float s=pow(max(dot(normalize(v.xz),normalize(uSun.xz+1e-5)),0.),2.);
    c=mix(c,mix(mix(uCd,uCd1,s),mix(uCb,uCb1,s),lit),m*.9);}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));
 sky.frustumCulled=false;sky.renderOrder=-10;o.scene.add(sky);o.scene.background=null;
 o.scene.fog=new T.FogExp2(new T.Color().setRGB(...P.fog,T.LinearSRGBColorSpace),o.fogD||P.fogD);
 if(o.sun){o.sun.color.setRGB(...P.sun,T.LinearSRGBColorSpace);o.sun.intensity=(o.sunI||P.sunI);const d=o.sun.position.length()||100;o.sun.position.copy(sun).multiplyScalar(d).add(o.sun.target.position)}
 if(o.hemi){o.hemi.color.setRGB(...P.hemiS,T.LinearSRGBColorSpace);o.hemi.groundColor.setRGB(...P.hemiG,T.LinearSRGBColorSpace);o.hemi.intensity=(o.hemiI||P.hemiI)}
 if(o.renderer){o.renderer.toneMapping=T.ACESFilmicToneMapping;o.renderer.toneMappingExposure=o.exp||P.exp}
 V.U=U;V.sky=sky;V.P=P;return U};
/* água: cor da própria malha (mais escura no fundo), reflexo do céu, brilho do sol e ondinhas */
V.water=(mesh,o={})=>{const U=V.U,fog=mesh.parent&&mesh.parent.fog||null;
 const m=new T.ShaderMaterial({uniforms:Object.assign({},U,{uFogC:{value:new T.Color()},uFogD:{value:0},uAlpha:{value:o.alpha||.9},uScale:{value:o.scale||1}}),transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:!!mesh.geometry.attributes.color,
  vertexShader:`varying vec3 wp,vc;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;
   #ifdef USE_COLOR
   vc=color;
   #else
   vc=vec3(.05,.25,.3);
   #endif
   gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:SKYGL+`uniform vec3 uFogC;uniform float uFogD,uAlpha,uScale;varying vec3 wp,vc;void main(){vec3 v=cameraPosition-wp;float D=length(v);v/=D;vec2 q=wp.xz*uScale;
   vec2 a=texture2D(uNoise,q*.021+uTime*vec2(.0035,.0022)).ba-.5,b=texture2D(uNoise,q*.083-uTime*vec2(.008,-.006)).ba-.5,c=texture2D(uNoise,q*.31+uTime*vec2(.02,.013)).ba-.5;
   vec2 g=(a*.35+b*.4*smoothstep(260.,30.,D)+c*.35*smoothstep(70.,4.,D))*.5;vec3 N=normalize(vec3(-g.x,1.,-g.y));
   vec3 R=reflect(-v,N);R.y=abs(R.y);vec3 sk=skyC(normalize(R));float f=.04+.96*pow(1.-max(dot(N,v),0.),5.);f=clamp(f*1.1+.06,0.,.9);
   vec3 col=mix(vc*.85,sk*.7,f*.7);float s=max(dot(normalize(R),uSun),0.);col+=vec3(3.,2.6,2.)*(pow(s,700.)*1.4+pow(s,90.)*.08);
   float fd=1.-exp(-uFogD*uFogD*D*D);col=mix(col,uFogC,fd);gl_FragColor=vec4(col,mix(uAlpha,1.,f*.6));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 m.onBeforeRender=(r,s)=>{if(s.fog){m.uniforms.uFogC.value.copy(s.fog.color);m.uniforms.uFogD.value=s.fog.density||0}};
 mesh.material=m;mesh.renderOrder=2;return m};
V.tick=(dt,cam)=>{if(!V.U)return;V.U.uTime.value+=dt;if(V.sky&&cam){V.sky.position.copy(cam.position);V.sky.scale.setScalar(cam.far*.92)}};
})();
/* ===== objetos no capricho do Aurora: cilindros e pedras redondinhos, textura de detalhe e relevo em tudo ===== */
(function(){'use strict';const T=THREE,V=window.VISUAL;
const DET=`uniform sampler2D uNz;uniform float uK,uA,uB;varying vec3 vWp,vWn;
float triN(vec3 p,vec3 n,float sc){vec3 w=abs(n);w*=w;w/=w.x+w.y+w.z;return texture2D(uNz,p.zy*sc).r*w.x+texture2D(uNz,p.xz*sc).r*w.y+texture2D(uNz,p.xy*sc).r*w.z;}
float detH(){return triN(vWp,vWn,.06*uK)*.55+triN(vWp,vWn,.33*uK)*.3+triN(vWp,vWn,1.4*uK)*.15;}`;
V.detail=(m,k=1,amt=.3,bump=.6)=>{if(m.__det)return m;m.__det=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);
  s.uniforms.uNz=V.U.uNoise;s.uniforms.uK={value:k};s.uniforms.uA={value:amt};s.uniforms.uB={value:bump};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+DET)
   .replace('#include <color_fragment>','#include <color_fragment>\n{float a=detH();diffuseColor.rgb*=mix(1.-uA,1.+uA*.6,a);}')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n{float h=detH()*uB*.35;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);vec3 gg=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(det)*normal-gg);}')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(.8,1.15,detH()),.04,1.);')
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\n{float gy=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(vec3(gy),gl_FragColor.rgb,1.13);}');};
 m.customProgramCacheKey=()=>'det'+k+amt+bump;m.needsUpdate=true;return m};
const geoCache=new Map();
function smoothGeo(g){const p=g.parameters;if(!p)return g;const key=g.type+JSON.stringify(p);if(geoCache.has(key))return geoCache.get(key);let n=g;
 if(g.type==='CylinderGeometry'&&p.radialSegments<14)n=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,Math.max(16,p.radialSegments*3),Math.max(1,p.heightSegments),p.openEnded,p.thetaStart,p.thetaLength);
 else if(g.type==='ConeGeometry'&&p.radialSegments<14)n=new T.ConeGeometry(p.radius,p.height,Math.max(16,p.radialSegments*3),Math.max(1,p.heightSegments),p.openEnded,p.thetaStart,p.thetaLength);
 else if(g.type==='SphereGeometry'&&p.widthSegments<16)n=new T.SphereGeometry(p.radius,24,16,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);
 else if((g.type==='DodecahedronGeometry'||g.type==='IcosahedronGeometry')&&p.detail<1){n=new T.IcosahedronGeometry(p.radius,3);const a=n.attributes.position,v=new T.Vector3();let s=key.length*7;const rr=()=>(s=(s*16807)%2147483647)/2147483647;const fl=[...Array(7)].map(()=>[new T.Vector3(rr()-.5,rr()-.4,rr()-.5).normalize(),.72+rr()*.2]);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);let l=1;for(const[d,h]of fl){const t=v.dot(d)/p.radius;if(t>h)l=Math.min(l,h/t)}v.multiplyScalar(l);a.setXYZ(i,v.x,v.y,v.z)}n.computeVertexNormals();}
 geoCache.set(key,n);return n}
/* passa por toda a cena: arredonda o que é quadradão e dá textura aos materiais (não mexe em letreiros, gente, céu e água) */
V.upgrade=(scene,o={})=>{const seen=new Set();scene.traverse(m=>{if(!(m.isMesh||m.isInstancedMesh)||m.userData.human||m.isSkinnedMesh)return;const mats=Array.isArray(m.material)?m.material:[m.material];
  if(mats.some(x=>!x||x.isShaderMaterial||x.transparent||x.map))return;
  if(o.smooth!==false&&m.geometry&&m.geometry.parameters){const n=smoothGeo(m.geometry);if(n!==m.geometry)m.geometry=n;}
  for(const x of mats){if(seen.has(x)||!(x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial))continue;seen.add(x);
   const sz=(m.geometry.boundingSphere||(m.geometry.computeBoundingSphere(),m.geometry.boundingSphere)).radius*(m.scale?Math.max(m.scale.x,m.scale.y,m.scale.z):1);
   V.detail(x,sz<2?2.2:sz<8?1.2:.7,o.amt||.3,o.bump||.7);}
  if(o.shadows!==false){m.castShadow=m.castShadow||!!o.cast;m.receiveShadow=true}});};
})();
