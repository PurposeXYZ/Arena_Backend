import * as THREE from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {LipsyncEn} from './lipsync-en.mjs';
const V=`#include <common>
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
varying vec2 vU;varying vec3 vN,vV,vP;void main(){vU=uv;
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
vP=position;vec4 m=modelViewMatrix*vec4(transformed,1.);vN=normalize(normalMatrix*objectNormal);vV=-m.xyz;gl_Position=projectionMatrix*m;}`;
const F=`
#define HX .44
#define OPY 1.388
#define OPK .52
uniform sampler2D map;uniform int kind;uniform float rev,fr;uniform vec3 flat3,tint;varying vec2 vU;varying vec3 vN,vV,vP;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=i.x*17.+i.y*59.+i.z*113.;
#define H(o) fract(sin(a+o)*4375.5)
return mix(mix(mix(H(0.),H(17.),f.x),mix(H(59.),H(76.),f.x),f.y),mix(mix(H(113.),H(130.),f.x),mix(H(172.),H(189.),f.x),f.y),f.z);}
void main(){vec4 t=texture2D(map,vU);if((kind==2&&t.a<.35)||((kind==3||kind==5)&&t.a<.5))discard;if(vn(vP*26.)*.8+h(floor(gl_FragCoord.xy*.5))*.2>rev*1.05)discard;
vec3 n=normalize(vN),v=normalize(vV);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.);float rim=pow(1.-nv,2.2);float d=max(dot(n,normalize(vec3(.35,.5,.8))),0.);
float g=h(floor(gl_FragCoord.xy/1.5)+floor(fr)*0.);vec3 c;
if(kind==0){if(vP.y<1.44&&abs(vP.x)<HX)discard;c=pow(t.rgb,vec3(1.1))*(.36+.66*d);c=mix(vec3(dot(c,vec3(.33))),c,.92)*vec3(1.04,1.0,.92)+vec3(1.,.8,.62)*rim*.38;c*=.93+.14*g;}
else if(kind==1){float l=max(t.r,max(t.g,t.b));bool isl=vU.x>.345&&vU.y<.19&&vU.x<.499-(vU.y-.067)*1.052;float vq=(vP.y-1.085)*.27-abs(vP.x+.004);bool inV=!isl&&vP.z>.02&&abs(vP.x)<.13&&vP.y<1.475&&vq>0.;float sh=(isl||inV)?1.:smoothstep(.35,.5,l);
 float seam=smoothstep(.155,.115,l)*(1.-sh);if(vP.z>.02&&vP.y<1.475&&abs(vP.x)<.15&&vq<=0.)seam=max(seam,smoothstep(.0035,.0,abs(vq+.0035)));
 vec3 su=vec3(.030,.034,.044)*(.35+.9*d)+vec3(.007,.009,.014);su*=.3+1.55*g;su+=vec3(.36,.43,.66)*pow(1.-nv,2.5)*(.35+.85*g)*.85;su=mix(su,vec3(.42,.47,.6)*(.4+.9*g),seam*.55);
 vec3 st=vec3(.66,.67,.70)*(.35+.65*d)*(.35+1.05*step(.42,g));
 float op=(vP.y-OPY)*OPK-abs(vP.x);if((isl||inV)&&op>0.&&vP.z>0.){st=vec3(.66,.46,.35)*(.45+.55*d)*(.9+.2*g);}if(isl||inV)st*=1.-.8*smoothstep(.0035,.0,abs(op))*step(OPY,vP.y);if((isl||inV)&&vP.y<OPY)st*=1.-.6*smoothstep(.0025,.0,abs(vP.x));
 c=mix(su,st,sh);}
else if(kind==2){c=pow(t.rgb,vec3(1.4))*vec3(.62,.60,.56)*(.3+.8*d)+vec3(1.,.5,.38)*pow(1.-nv,2.5)*.5;c*=.8+.35*g;}
else if(kind==5){float l=dot(t.rgb,vec3(.33));c=vec3(l*l*1.5)*vec3(.96,.98,1.04)*(.55+.45*d)+.004;}
else c=(kind==4?flat3:mix(vec3(dot(t.rgb,vec3(.33))),t.rgb,.3)*vec3(1.,.97,.92)*flat3)*(.5+.6*d);
c=mix(c,c*(.7+.6*tint),.25);
#ifdef OUTL
if(vP.z>0.&&vP.y>OPY-.01&&abs(vP.x)<(vP.y-OPY)*OPK+.012)discard;c=vec3(.004,.005,.01);
#endif
gl_FragColor=vec4(c,1.);}`;
export async function makeAnchor(){
 const g=await new GLTFLoader().loadAsync('anchor.glb');const root=g.scene,ms={};root.traverse(o=>{if(o.isMesh)ms[o.name.replace('Human.','').replace('Human','')]=o});
 const U={rev:{value:1},fr:{value:0},tint:{value:new THREE.Color(1,1,1)}};const mk=(map,kind,f='#fff')=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,side:THREE.DoubleSide,uniforms:{...U,map:{value:map},kind:{value:kind},flat3:{value:new THREE.Color(f)}}});
 const tl=new THREE.TextureLoader(),L=async u=>{const t=await tl.loadAsync(u);t.flipY=false;return t};const sT=await L('suit.png'),hT=await L('hair.png');const J=async u=>(await fetch(u)).json();
 let body;const all=[];for(const k in ms){const m=ms[k],n=m.material.name;const mp=m.material.map;m.frustumCulled=false;all.push(m);if(/body/.test(n)){body=m;m.material=mk(mp,0)}else if(/casualsuit|ponytail/.test(n))m.visible=false;else if(/eyebrow/.test(n))m.material=mk(mp,4,'#2a150d');else if(/eyelash/.test(n))m.material=mk(mp,4,'#0c0605');else if(/high-poly/.test(n))m.material=mk(m.material.map,5,'#ffffff');else m.material=mk(mp,3,/tongue/.test(n)?'#4a1a16':'#77706a')}

 for(const[f,k,tx]of[['suit',1,sT],['hair',2,hT]]){const j=await J(f+'.json'),b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(j.pos,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(j.uv,2));b.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(j.si,4));b.setAttribute('skinWeight',new THREE.Float32BufferAttribute(j.sw,4));b.setIndex(j.idx);b.computeVertexNormals();
  {const N=b.attributes.normal,ac={};j.vi.forEach((v,i)=>{(ac[v]??=new THREE.Vector3()).add(new THREE.Vector3().fromBufferAttribute(N,i))});j.vi.forEach((v,i)=>{const q=ac[v].clone().normalize();N.setXYZ(i,q.x,q.y,q.z)})}
  const s=new THREE.SkinnedMesh(b,mk(tx,k));body.parent.add(s);s.bind(body.skeleton,body.bindMatrix);s.frustumCulled=false;all.push(s)}
 const bn={};root.traverse(o=>{if(o.isBone)bn[o.name]=o});const rest={};for(const k in bn)rest[k]=bn[k].quaternion.clone();
 // thin dark contour behind suit + hair
 for(const s of all.filter(o=>o.material.uniforms&&[1,2].includes(o.material.uniforms.kind.value))){const m=s.material.clone();m.side=THREE.BackSide;m.uniforms.rev=U.rev;m.uniforms.fr=U.fr;m.uniforms.tint=U.tint;m.uniforms.map=s.material.uniforms.map;m.vertexShader=V.replace('#include <skinning_vertex>','transformed+=objectNormal*.004;\n#include <skinning_vertex>');m.fragmentShader='#define OUTL\n'+F;const q=new THREE.SkinnedMesh(s.geometry,m);s.parent.add(q);q.bind(s.skeleton,s.bindMatrix);q.frustumCulled=false;q.renderOrder=-1}
 const wp=b=>b.getWorldPosition(new THREE.Vector3());const aim=(b,ch,to)=>{root.updateMatrixWorld(true);const a=wp(bn[ch]).sub(wp(bn[b])).normalize(),q=new THREE.Quaternion().setFromUnitVectors(a,to.clone().normalize());const pw=bn[b].parent.getWorldQuaternion(new THREE.Quaternion()),w=bn[b].getWorldQuaternion(new THREE.Quaternion());bn[b].quaternion.copy(pw.invert().multiply(q.multiply(w)))};
 const twist=(b,ax,an)=>{root.updateMatrixWorld(true);const q=new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(),an);const pw=bn[b].parent.getWorldQuaternion(new THREE.Quaternion()),w=bn[b].getWorldQuaternion(new THREE.Quaternion());bn[b].quaternion.copy(pw.invert().multiply(q.multiply(w)))};
 const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const lip=new LipsyncEn();const inf=(n,v)=>{for(const m of all){const d=m.morphTargetDictionary;if(d&&n in d)m.morphTargetInfluences[d[n]]=v}};
 const VN=['aa','E','I','O','U','PP','SS','TH','DD','FF','kk','nn','RR','CH'];
 const ho=new THREE.Group();ho.add(root);
 return{obj:ho,U,lip,pose(t,track,env,bind){const sv=[ho.position.clone(),ho.quaternion.clone(),ho.scale.clone()];ho.position.set(0,0,0);ho.quaternion.identity();ho.scale.set(1,1,1);for(const k in bn)bn[k].quaternion.copy(rest[k]);
   if(bind)return;const br=Math.sin(t*1.5)*.004,ge=Math.sin(t*2.1)*.012*env;
   for(const[S,s]of[['Left',1],['Right',-1]]){aim(S+'Arm',S+'ForeArm',v3(s*.36,-.92,.06));root.updateMatrixWorld(true);const e=wp(bn[S+'ForeArm']);aim(S+'ForeArm',S+'Hand',v3(s*.055,1.035+br+ge+(s>0?.012:-.008),.235+(s>0?.02:-.005)).sub(e));aim(S+'Hand',S+'HandMiddle1',v3(-s*.8,-.52,.22));twist(S+'Hand',v3(-s*.8,-.52,.22),s*ANCH.tw);
     for(const f of['Index','Middle','Ring','Pinky'])for(const q of[1,2])bn[S+'Hand'+f+q].rotateX(ANCH.cu)}
   bn.Head.rotateX(.02*Math.sin(t*1.9)+.035*env*Math.sin(t*5.1));bn.Head.rotateY(.05*Math.sin(t*.9));bn.Head.rotateZ(.02*Math.sin(t*1.3+1));bn.Neck.rotateY(.03*Math.sin(t*.7));bn.Spine1.rotateY(.02*Math.sin(t*.6));
   for(const v of VN)inf('viseme_'+v,0);let jo=0;for(const[a,b,n]of track){const c=(a+b)/2,w=Math.max(.045,(b-a)*.75);const x=1-Math.abs(t-c)/w;if(x>0)inf('viseme_'+n,Math.min(1,Math.max(0,x*x*(3-2*x))*.72))}
   inf('jawOpen',.16*env);const bl=(t+1.9)%3.3;const k=bl<.16?Math.sin(bl/.16*3.14):0;inf('eyeBlinkLeft',k);inf('eyeBlinkRight',k);inf('browInnerUp',.22+.2*env);inf('mouthSmileLeft',.2);inf('mouthSmileRight',.2);
   ho.position.copy(sv[0]);ho.quaternion.copy(sv[1]);ho.scale.copy(sv[2])}}}
export const ANCH={tw:-1.0,cu:.25};
