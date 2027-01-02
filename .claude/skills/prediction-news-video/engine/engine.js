import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
export {THREE};
export const WIDE=!location.search.includes('v=1');export const W=WIDE?1920:1080,H=WIDE?1080:1920,NP=110000,MAXP=40;
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const reseed=s=>{seed=s};
export const C=h=>new THREE.Color(h);
let font,font2; export async function loadFont(u,u2){if(u2)font2=new Font(new TTFLoader().parse(await(await fetch(u2)).arrayBuffer()));font=new Font(new TTFLoader().parse(await(await fetch(u)).arrayBuffer()))}
// paint geometry with color + emissive
export function G(g,col,em=0,m){ g=g.index?g.toNonIndexed():g; if(m)g.applyMatrix4(m); g.deleteAttribute('uv');g.deleteAttribute('uv1'); if(!g.attributes.normal)g.computeVertexNormals();
  const n=g.attributes.position.count,c=new Float32Array(n*3),e=new Float32Array(n),f=typeof col==='function'?col:null,k=f?null:C(col),p=g.attributes.position;
  for(let i=0;i<n;i++){const q=f?C(f(p.getX(i),p.getY(i),p.getZ(i))):k;c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b;e[i]=em}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('em',new THREE.BufferAttribute(e,1)); g.morphAttributes={}; g.clearGroups(); return g}
export const J=(...a)=>mergeGeometries(a.flat());
export const T=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
export const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), sph=(r,a=32,b=20,...k)=>new THREE.SphereGeometry(r,a,b,...k), cyl=(a,b,h,s=32,...k)=>new THREE.CylinderGeometry(a,b,h,s,1,...k), tor=(r,t,arc=6.2832,s=48)=>new THREE.TorusGeometry(r,t,10,s,arc), cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16), lathe=(pts,s=48)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),s);
export function limb(a,b,r,r2=r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();const g=new THREE.CylinderGeometry(r2,r,l,14,1);g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)));
  const s1=sph(r,14,10).applyMatrix4(T(...a)),s2=sph(r2,14,10).applyMatrix4(T(...b)); return mergeGeometries([g,s1,s2])}
export function text(s,size,col,{em=1.5,face=.12,depth=.18,max=99}={}){ const flat=size<=.4; const sm=size<.75&&font2;const sh=(sm?font2:font).generateShapes(s,size),B=flat?.012:size<.75?.014:.022; let g=new THREE.ExtrudeGeometry(sh,{depth:size*depth,bevelEnabled:true,bevelThickness:size*.02,bevelSize:size*B,bevelSegments:2,curveSegments:8});
  g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x,k=Math.min(1,max/w); g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-size*depth/2); g.scale(k,k,k);
  const cnt=g.attributes.position.count,nor=g.attributes.normal; const base=C(col),hot=base.clone().lerp(C('#fff'),.55); G(g,col,0); const c=g.attributes.color,e=g.attributes.em;
  // frosted, stippled face + thick glowing outline (em 2+ = outline, .2-.6 = face)
  for(let i=0;i<cnt;i++){const z=Math.abs(nor.getZ(i)); if(z>.95){e.setX(i,flat?.5:size<.75?.24:.34)}else if(z>.06){e.setX(i,flat?.5:size<.75?1.5:2.1);if(!flat)c.setXYZ(i,hot.r,hot.g,hot.b)}else e.setX(i,.25)} return g}
// ---------- props
export function football(R=1,col='#a8552c'){ const pts=[];for(let i=0;i<=40;i++){const a=i/40*2-1;pts.push([Math.max(.001,.58*R*Math.pow(1-Math.pow(Math.abs(a),2.1),.8)),a*R])}
  const b=G(lathe(pts,56),(x,y)=>{const a=Math.abs(y/R);return a>.56&&a<.66?'#ffffff':col}); const L=[G(box(.03*R,.62*R,.03*R),'#fff',.3,T(0,0,.585*R))];for(let i=-4;i<=4;i++)L.push(G(box(.2*R,.03*R,.03*R),'#fff',.3,T(0,i*.07*R,.59*R))); return J(b,L)}
export function helmet(R=1,col='#111',stripe='#FDCB29',mask='#ddd'){ const g=[];
  const s=new THREE.SphereGeometry(R,56,40); const p=s.attributes.position,ix=s.index.array,keep=[];
  for(let i=0;i<ix.length;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=p.getX(ix[i+k])/3;y+=p.getY(ix[i+k])/3;z+=p.getZ(ix[i+k])/3} const open=(z>.35*R&&y<.22*R&&y>-1)||(y<-.62*R&&z>-.1*R)||y<-.78*R; if(!open)keep.push(ix[i],ix[i+1],ix[i+2])}
  s.setIndex(keep); g.push(G(s,(x,y,z)=>Math.abs(x)<.13*R&&y>.1*R?stripe:col,0,T(0,0,0,0,0,0,.94,1,1.1)));
  g.push(G(sph(R*.9,32,24),'#050505',0,T(0,-.02*R,-.04*R,0,0,0,.93,.95,1.05)));
  for(const y of [-.02,-.28,-.56]) g.push(G(tor(R*.86,.035*R,Math.PI),mask,.1,T(0,y*R,.2*R,Math.PI/2,0,0,1,1.12)));
  for(const x of [-.3,0,.3]) g.push(G(limb([x*R,-.02*R,R*1.14-Math.abs(x)*.16*R],[x*R*.9,-.56*R,R*1.14-Math.abs(x)*.16*R],.03*R),mask,.1));
  for(const x of [-1,1]) g.push(G(cyl(.12*R,.12*R,.06*R,20),mask,0,T(x*.93*R,-.12*R,.05*R,0,0,Math.PI/2)));
  return J(g)}
export function player({jersey='#151515',pants='#FDCB29',helm='#111',stripe='#FDCB29',skin='#2b2e36',num=null,numc='#fff',pose={},mono=null}={}){ const m=(c)=>mono||c, g=[];
  const q=Object.assign({lh:[-.62,.35,.45],le:[-.78,.75,.1],rh:[.62,.35,.45],re:[.78,.75,.1],lk:[-.3,-.75,.12],lf:[-.33,-1.5,0],rk:[.3,-.75,.12],rf:[.33,-1.5,0]},pose);
  g.push(G(lathe([[.001,0],[.33,0],[.36,.15],[.44,.75],[.5,1.05],[.36,1.25],[.2,1.34],[.001,1.36]],32),m(jersey),0,T(0,0,0,0,0,0,1,1,.66)));
  for(const s of [-1,1]) g.push(G(sph(.33,24,16),m(jersey),0,T(s*.48,1.1,0,0,0,-s*.25,1,.72,.9)));
  g.push(G(sph(.36,24,14),m(pants),0,T(0,-.02,0,0,0,0,1,.6,.8)));
  for(const [s,e,h] of [[-.58,q.le,q.lh],[.58,q.re,q.rh]]){g.push(G(limb([s,1.02,0],e,.15,.12),m(jersey)),G(limb(e,h,.115,.085),m(skin)),G(sph(.12,14,10),m('#eee'),0,T(...h)))}
  for(const [s,k,f] of [[-.18,q.lk,q.lf],[.18,q.rk,q.rf]]){g.push(G(limb([s,-.08,0],k,.2,.15),m(pants)),G(limb(k,f,.14,.09),m('#eee')),G(box(.17,.12,.4),m('#eee'),0,T(f[0],f[1]-.08,f[2]+.1)))}
  const hh=helmet(.36,mono||helm,mono||stripe,mono||'#ccc'); hh.applyMatrix4(T(0,1.72,.05)); g.push(hh);
  if(num){g.push(G(text(num,.5,numc,{em:.5,face:.5,depth:.05}),numc,.12,T(0,.72,.34)))}
  return J(g)}
export function coach(c='#223'){ const g=[G(lathe([[.001,0],[.34,0],[.36,.3],[.42,.85],[.3,1.12],[.13,1.22],[.001,1.24]],28),c,0,T(0,0,0,0,0,0,1,1,.62)),G(box(.1,.75,.02),'#ddd',.1,T(0,.72,.24,-.1)),G(sph(.21,24,18),'#a07a62',0,T(0,1.45,0,0,0,0,.9,1.1,1)),
  G(sph(.225,24,12,0,6.2832,0,1.45),'#15181f',0,T(0,1.5,0,0,0,0,1,1,1.05)),G(cyl(.17,.17,.025,24),'#15181f',0,T(0,1.53,.2,.1,0,0,1,1,.9)),G(tor(.235,.022,Math.PI),'#dfe6ee',.4,T(0,1.5,0)),G(cyl(.075,.075,.06,18),'#dfe6ee',.3,T(.225,1.45,0,0,0,1.57)),G(cyl(.075,.075,.06,18),'#dfe6ee',.3,T(-.225,1.45,0,0,0,1.57)),G(limb([.22,1.4,.04],[.07,1.33,.24],.014),'#dfe6ee',.5)];
  for(const s of [-1,1]) g.push(G(limb([s*.4,.95,0],[s*.5,.45,.05],.12,.1),c),G(limb([s*.5,.45,.05],[s*.18,.35,.34],.1,.08),c),G(limb([s*.15,0,0],[s*.17,-1.1,0],.16,.12),'#12141a')); return J(g)}
export function field(){const g=[G(box(60,.02,46),'#15803c',.1015,T(0,-2.05,-9))];for(let i=-14;i<=14;i++)g.push(G(box(.055,.015,46),'#ffffff',1.15,T(i*1.55,-2.03,-9)));return J(g)}
export function confetti(n,cols,box_=[7.5,4.5,3.4]){const g=[];n*=2;for(let i=0;i<n;i++){const s=.05+.07*rnd();g.push(G(new THREE.PlaneGeometry(s*1.25,s),cols[i%cols.length],.28,T((rnd()*2-1)*box_[0],(rnd()*2-1)*box_[1]+1,(rnd()*2-1)*box_[2],rnd()*1.2-.6,rnd()*1.2-.6,rnd()*6)))}return J(g)}
// ---------- shaders
const NOI=`float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const LIT=`uniform vec3 tint;vec3 lit(vec3 c,float e,vec3 n,vec3 v,float z){vec3 l=normalize(vec3(.55,.75,.5)),l2=normalize(vec3(-.95,.25,-.35)),l3=normalize(vec3(.9,.2,-.5));float d=pow(max(dot(n,l),0.),1.35),d2=max(dot(n,l2),0.),d3=max(dot(n,l3),0.);float f=1.-max(dot(n,v),0.);float rim=pow(f,2.6);float s=pow(max(dot(reflect(-l,n),v),0.),36.);float s2=pow(max(dot(reflect(-l2,n),v),0.),12.);
vec3 o=c*(.045+.8*d*vec3(1.,.95,.88))+(c*.7+.06)*(d2*tint*.7+d3*vec3(1.,.9,.8)*.4)+(c*.8+mix(tint,vec3(.8,.87,1.),.6)*.42)*rim*1.25+vec3(1.,.94,.84)*s*.5+tint*s2*.25+c*e;return o*exp(-max(z-11.,0.)*.10);}`;
export const TINT={value:new THREE.Color('#5a8cff')};
export const meshMat=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{rev:{value:1},fr:{value:0},tint:TINT},vertexShader:`attribute vec3 color;attribute float em;varying vec3 vC,vN,vV,vP;varying float vE;void main(){vC=color;vE=em;vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:NOI+LIT+`varying vec3 vC,vN,vV,vP;varying float vE;uniform float rev,fr;void main(){float n=vn(vP*5.)*.75+h1(floor(vP*90.))*.25;if(n>rev*1.02)discard;vec3 v=normalize(vV),N=normalize(vN);if(dot(N,v)<0.)N=-N;vec3 c=lit(vC,vE,N,v,length(vV));float g=h1(vec3(floor(gl_FragCoord.xy/2.),fr));float g2=h1(floor(vP*70.));float gg=mix(g,h1(vec3(floor(gl_FragCoord.xy/2.),3.)),.75);c*=vE>1.5?.9+.2*gg:.28+1.18*gg+.22*g2;c+=vC*smoothstep(.12,0.,rev*1.02-n)*step(rev,.99)*2.;if(vE>.1005&&vE<.1025){float q=h1(vec3(floor(gl_FragCoord.xy/2.),5.)),q2=vn(vP*vec3(9.,1.,9.));c=vC*(.25+1.7*step(.45,q)*q2+.25*q)*exp(-max(length(vV)-9.,0.)*.13);}gl_FragColor=vec4(c,1.);}`});
export const ptMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{tint:TINT,A:{value:[]},B:{value:[]},p:{value:0},tm:{value:0},dir:{value:1}},vertexShader:NOI+LIT+`
 attribute vec4 a0,b0;attribute vec3 an,bn,ac,bc;attribute float ae,be,sd;uniform mat4 A[${MAXP}],B[${MAXP}];uniform float p,tm,dir;varying vec3 vC;varying float vA;
 void main(){mat4 MA=A[int(a0.w)],MB=B[int(b0.w)];vec3 x=(MA*vec4(a0.xyz,1.)).xyz,y=(MB*vec4(b0.xyz,1.)).xyz;float d=sd*.45;float e=smoothstep(d,d+.55,p);float k=sin(e*3.14159);
 vec3 q=mix(x,y,e);vec3 n=vec3(vn(q*.8+sd*3.+tm*.3),vn(q*.8+17.+tm*.3),vn(q*.8+41.))-.5;q+=n*k*3.4+vec3(dir*k*(sd-.3)*2.6,k*.5*(sd-.5),k*sd*3.);
 vec3 N=normalize(mat3(e<.5?MA:MB)*(e<.5?an:bn));float sh=step(.90,fract(sd*53.))*(1.-k);float lf=fract(tm*.32+sd*91.);vec3 w=q+N*(.012+sh*lf*.55)+sh*lf*(vec3(vn(q*1.5+tm*.4),vn(q*1.5+9.+tm*.4),vn(q*1.5+23.))-.42)*.9;vec4 m=modelViewMatrix*vec4(w,1.);vec3 c=mix(lit(ac,ae,normalize(normalMatrix*N),normalize(-m.xyz),length(m.xyz)),lit(bc,be,normalize(normalMatrix*N),normalize(-m.xyz),length(m.xyz)),e);
 float tw=.55+.45*sin(tm*6.+sd*400.);vC=c;vA=mix(mix((.16*tw),.55*(1.-lf)*min(lf*8.,1.),sh),.5,k);vC+=(tint*.28+.12)*k;float ms=mix(length(MA[0].xyz),length(MB[0].xyz),e);vA*=smoothstep(.02,.2,ms);vC=min(vC,vec3(1.5));vA*=1.-.72*step(.5,min(min(vC.r,vC.g),vC.b))*(1.-k);gl_Position=projectionMatrix*m;gl_PointSize=clamp((2.1+k*(1.2+5.*pow(fract(sd*77.),3.)))*10./-m.z,1.,9.);}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.25,.02,dot(d,d));gl_FragColor=vec4(vC*a*vA,1.);}`});
export function sample(parts){ // area-weighted
  let tris=[],cum=[],tot=0; parts.forEach((g,pi)=>{const p=g.attributes.position;const e=g.attributes.em;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);let ar=b.clone().sub(a).cross(c.clone().sub(a)).length()/2; ar=Math.min(ar,2)*(g.userData.w??1);tot+=ar;tris.push(pi,i);cum.push(tot)}});
  const P=new Float32Array(NP*4),N=new Float32Array(NP*3),Cc=new Float32Array(NP*3),E=new Float32Array(NP);
  for(let k=0;k<NP;k++){const r=rnd()*tot;let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<r?lo=m+1:hi=m} const g=parts[tris[lo*2]],i=tris[lo*2+1];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const w=1-u-v;
   const f=(at,o,out,s)=>{for(let j=0;j<s;j++)out[o+j]=w*at.array[i*s+j]+u*at.array[(i+1)*s+j]+v*at.array[(i+2)*s+j]}; f(g.attributes.position,k*4,P,3);P[k*4+3]=tris[lo*2];f(g.attributes.normal,k*3,N,3);f(g.attributes.color,k*3,Cc,3);f(g.attributes.em,k,E,1)}
  return {P:new THREE.BufferAttribute(P,4),N:new THREE.BufferAttribute(N,3),C:new THREE.BufferAttribute(Cc,3),E:new THREE.BufferAttribute(E,1)}}
