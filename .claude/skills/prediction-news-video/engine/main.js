import {makeAnchor,ANCH} from './anchor.js';
import {WIDE,TINT,G,T,box,J,THREE,W,H,NP,MAXP,loadFont,meshMat,ptMat,sample,reseed,rnd} from './engine.js';
import {scenes} from './scenes.js';
const es=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},eo=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
const cues=await(await fetch('cue.json')).json(),words=await(await fetch('w.json')).json(),data=await(await fetch('data.json')).json();
await loadFont('bf/Black.ttf','bf/ExtraBold.ttf');const env=await(await fetch('env.json')).json();
for(const[n,u]of[['BK','Black'],['XB','ExtraBold'],['BD','Bold'],['SB','SemiBold'],['MD','Medium']]){const f=new FontFace(n,`url(bf/${u}.ttf)`);await f.load();document.fonts.add(f)}
const ST=[];cues.forEach(c=>{if(ST[c.s]===undefined)ST[c.s]=c.t});const NS=scenes.length; const TEND=ST[18]; ST[0]=0;
const sub=(s,i)=>cues.filter(c=>c.s===s)[i]?.t-ST[s];
const wd=(s,re)=>{const w=words.find(x=>x[1]>=ST[s]-.15&&x[1]<(ST[s+1]??99)&&re.test(x[0]));return w?w[1]-ST[s]:1};
const K={1:wd(1,/breaks/i),2:wd(2,/coaches/i)+.15,4:wd(4,/mvp/i),5:wd(5,/year/i)-.25,6:sub(6,1)+.3,8:sub(8,1)+.5,9:wd(9,/70|sev/i),10:sub(10,1),11:wd(11,/70|sev/i),12:wd(12,/team/i),16:sub(16,1)+.2};
const gl=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=false;
const cam=new THREE.PerspectiveCamera(WIDE?39:49.6,W/H,.1,80);cam.setViewOffset(W,H,0,WIDE?45:230,W,H);
const wld=new THREE.Scene();const pts=new THREE.Scene();
const cache={};function get(i){if(cache[i])return cache[i];reseed(1000+i*77);const d=scenes[i]();const m=meshMat(),g=new THREE.Group();const o=d.parts.map(p=>{const q=new THREE.Mesh(p,m);q.frustumCulled=false;p.computeBoundingBox();const bb=p.boundingBox;q.userData.fix=bb.max.x-bb.min.x>12;g.add(q);return q});g.visible=false;wld.add(g);return cache[i]={d,o,g,m,s:sample(d.parts)}}
const pm=ptMat();const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NP*3),3));reseed(5);pg.setAttribute('sd',new THREE.BufferAttribute(new Float32Array(NP).map(()=>rnd()),1));const P=new THREE.Points(pg,pm);P.frustumCulled=false;pts.add(P);
const id=new THREE.Matrix4();
// floating motes, mixed sizes
const dg=new THREE.BufferGeometry();{const n=1100,a=new Float32Array(n*3),z=new Float32Array(n);for(let i=0;i<n;i++){a[i*3]=(rnd()*2-1)*11;a[i*3+1]=(rnd()*2-1)*6;a[i*3+2]=rnd()*15-9;z[i]=1+Math.pow(rnd(),9)*6}dg.setAttribute('position',new THREE.BufferAttribute(a,3));dg.setAttribute('sz',new THREE.BufferAttribute(z,1))}
const dm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{tm:{value:0}},vertexShader:'attribute float sz;uniform float tm;varying float a;void main(){vec3 p=position+vec3(sin(tm*.23+position.y*3.)*.35,mod(tm*.09+position.y+6.,12.)-6.-position.y,cos(tm*.19+position.x*2.)*.3);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(sz*1.9*10./-m.z,1.,16.);a=.5/(.7+sz*.35);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.62,.63,.66)*a*smoothstep(.5,.36,d),1.);}'});
const dust=new THREE.Points(dg,dm);dust.frustumCulled=false;pts.add(dust);
// stadium: white rings in the dark
const line=(P,c,o)=>{const L=new THREE.Line(new THREE.BufferGeometry().setFromPoints(P),new THREE.LineBasicMaterial({color:c,transparent:true,opacity:o}));L.frustumCulled=false;return L};
const stad=new THREE.Group();for(let k=0;k<12;k++){const P=[];const r=17+k*.55,y=2.35+k*.52;for(let i=0;i<=120;i++){const th=(i/120-.5)*3.5;P.push(new THREE.Vector3(Math.sin(th)*r*1.15,y+Math.pow(Math.sin(th),2)*.5,-Math.cos(th)*r+3))}const crv=new THREE.CatmullRomCurve3(P);const m=new THREE.Mesh(new THREE.TubeGeometry(crv,140,.022,5),new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(.95-.035*k)}));m.frustumCulled=false;stad.add(m)}
{const P=[];for(let k=0;k<12;k++)for(let i=0;i<700;i++){const th=(rnd()-.5)*3.3,r=17+k*.55+rnd()*.5,y=2.35+k*.52+rnd()*.5;P.push(Math.sin(th)*r*1.15,y+Math.pow(Math.sin(th),2)*.5,-Math.cos(th)*r+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));stad.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#4c4a46',size:.05,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})))}wld.add(stad);
const SF=new Set([1,3,4,6,10,11,13]);
// faint grid floor
const grid=new THREE.Group();for(let i=-22;i<=22;i++)grid.add(line([new THREE.Vector3(i*1.2,-2.02,9),new THREE.Vector3(i*1.2,-2.02,-22)],'#8a94b8',.16));for(let i=0;i<26;i++)grid.add(line([new THREE.Vector3(-27,-2.02,9-i*1.2),new THREE.Vector3(27,-2.02,9-i*1.2)],'#8a94b8',.16));wld.add(grid);const GR=new Set([2,5,7,8,9,12,14,15]);
// hook fan: thousands of simulated paths
const FX=[],FC=[];reseed(21);const walk=(amp,drift)=>{const a=[0];let v=0;for(let i=1;i<=150;i++){a.push(a[i-1]+(rnd()-.5)*amp+drift/150*(1+.6*Math.sin(i*.05)))}return a};
const fanC=u=>{const c=new THREE.Color();u>.12?c.setRGB(.03,.42+.16*Math.min(1,u),.30):u>-.12?c.setRGB(.16,.30,.38):c.setRGB(.27+.12*Math.min(1,-u*.6),.10,.24);return c};
for(let n=0;n<950;n++){let g=0;for(let q=0;q<4;q++)g+=rnd()-.5;const a=walk(.16,g*2.5+.35);const c=fanC(a[150]*.45);for(let i=1;i<=150;i++){const x0=-6.9+(i-1)*.0927,x1=-6.9+i*.0927;FX.push(x0,a[i-1],-1-n*.0012,x1,a[i],-1-n*.0012);const k=.35+.65*Math.min(1,i/30);FC.push(c.r*k,c.g*k,c.b*k,c.r*k,c.g*k,c.b*k)}}
const fanG=new THREE.BufferGeometry();fanG.setAttribute('position',new THREE.Float32BufferAttribute(FX,3));fanG.setAttribute('color',new THREE.Float32BufferAttribute(FC,3));
const fanM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{x1:{value:9}},vertexShader:'attribute vec3 color;varying vec3 c;varying float x;void main(){c=color;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;varying float x;uniform float x1;void main(){if(x>x1)discard;gl_FragColor=vec4(c*.34*(1.+2.5*smoothstep(.5,0.,x1-x)),1.);}'});
const fan=new THREE.Group();const fl_=new THREE.LineSegments(fanG,fanM);fl_.frustumCulled=false;fan.add(fl_);
reseed(77);const MP=[];{let y=.25;for(let i=0;i<=150;i++){const u=i/150;y=.15-1.35*Math.exp(-Math.pow((u-.36)/.2,2))+.95*Math.pow(u,3)+(MP[i-1]?.n??0)*.0;const n=(MP.n=((MP.n||0)*.82+(rnd()-.5)*.34));MP.push(new THREE.Vector3(-6.9+i*.092,y+n,-.6))}}
const mainL=new THREE.Group();for(let i=1;i<MP.length;i++){const a=MP[i-1],b=MP[i],d=b.clone().sub(a),m=new THREE.Mesh(new THREE.BoxGeometry(d.length()+.02,.045,.02),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.45,.75)}));m.position.copy(a).add(b).multiplyScalar(.5);m.rotation.z=Math.atan2(d.y,d.x);m.frustumCulled=false;mainL.add(m)}fan.add(mainL);wld.add(fan);
const TN=['#ffb84a','#4f8dff','#ff4438','#ff3b3b','#ff5a3a','#ffb050','#3f7dff','#ff8a3a','#25e0cf','#FDCB29','#ff7a2e','#39e0d0','#ffa030','#6f8cff','#8fb4ff','#ffae50','#5fe9ff','#ffb84a'].map(c=>new THREE.Color(c));
// post
const rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:w===W});
const main=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});const b1=rt(W/4,H/4),b2=rt(W/4,H/4),c1=rt(W/12|0,H/12|0),c2=rt(W/12|0,H/12|0);
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(qm);
const fx=(f,u)=>new THREE.ShaderMaterial({depthTest:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const br=fx('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)c+=min(texture2D(t,u+(vec2(i,j)-.5)*px).rgb,vec3(4.));c/=16.;float L=dot(c,vec3(.3,.5,.2));gl_FragColor=vec4(c*max(L-.42,0.)/max(L,.001),1.);}',{t:{value:null},px:{value:new THREE.Vector2(1/W,1/H)}});
const bl=fx('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/16.);c+=texture2D(t,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}});
const fin=fx(`uniform sampler2D t,b,c;uniform float fr,fl,sh,tm,tp,dr;uniform vec3 tn;float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.25+ns(p*4.3+7.)*.14+ns(p*9.)*.07;}float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+fr)*43758.5);}
void main(){vec2 q=u-.5;vec2 o=q*dot(q,q)*.006*(1.+sh*4.);vec3 x=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);x+=texture2D(b,u).rgb*.55+texture2D(c,u).rgb*.55;
if(tp<1.){vec2 a=vec2((u.x-.5)*1.778*dr,u.y-.5);vec2 dv=normalize(vec2(-.86,.5)),pv=vec2(dv.y,-dv.x);float al=dot(a,dv),ac=dot(a,pv);
 float w1=fb(vec2(al*1.6-tp*3.5,ac*3.2)+4.),w2=fb(vec2(al*3.-tp*6.,ac*9.+w1*2.)+9.);
 float front=mix(-1.6,2.9,tp);float back_=mix(-3.4,1.5,tp);float d=smoothstep(front+.25,front-.55,al+(w1-.5)*1.5)*smoothstep(back_-.25,back_+.75,al+(w1-.5)*1.5);
 float g=hh(floor(gl_FragCoord.xy/1.5)+floor(fr*7.)),g3=hh(floor(gl_FragCoord.xy/3.)+fr*3.);
 float D=clamp(d*(.55+.95*w2+.25*w1),0.,1.);float edge=D*(1.-D)*4.;D=clamp(D+(g-.5)*edge*.9,0.,1.);
 float core=smoothstep(.35,1.,d*(w1*.9+w2*.75))*exp(-ac*ac*3.2);vec3 dc=mix(vec3(.30,.205,.125),vec3(.78,.62,.42),clamp(w2*.9+core*.8,0.,1.));dc=mix(dc,vec3(2.3,2.05,1.65),core*core);dc*=.78+.3*g+.14*g3;x=mix(x,dc,D*.97);x+=vec3(.9,.7,.45)*step(.985,g3)*edge*.7;}
x*=1.-.45*dot(q,q);x+=fl;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./1.9));x+=(h(gl_FragCoord.xy)-.5)*.055;gl_FragColor=vec4(x,1.);}`,{t:{value:main.texture},b:{value:b1.texture},c:{value:c1.texture},fr:{value:0},fl:{value:0},sh:{value:0},tm:{value:0},tp:{value:1},dr:{value:1},tn:{value:new THREE.Color()}});
// widescreen staging: part -> [mulX,dx,dy,scale,stretchX]
const WD={0:{},1:{0:[1.6,0,0,1,1.35],1:[1.6,0,0,1,1.35],2:[1.6,0,0,1.15],3:[1.6,0,0,1.15],4:[1.6,0,-.05,.9],5:[1,0,0,1,1],6:[1.6,0,0,1.3],7:[1.6,0,0,1.3]},2:{0:[1.9],1:[1.9],2:[1.9],3:[1.9],4:[1.9],5:[1.9],6:[1,0,0,1.35],7:[1,0,0,1,1]},3:{0:[1,0,-.75,1.75],3:[1,0,0,1,1],4:[1,0,0,1,1]},4:{1:[1,0,-.8,1.5],2:[1,0,-.7,1.6],3:[1,0,0,1,1]},5:{2:[1,0,0,1.3],3:[1,0,0,1.25],4:[1,0,0,1,1.9]},6:{3:[1,0,-.45,1.35],4:[1,0,-.3,1.15],5:[1,0,0,1,1],6:[1,0,0,1,1]},7:{1:[1,0,0,1.4],2:[1,0,0,1,1],3:[1,1.2,0,1]},8:{1:[1,-3.1,-.75,1.2],4:[1,2.75,2.0,.95],3:[1,0,0,1,1],0:[1,0,0,1,1.5]},9:{...Object.fromEntries([0,1,2,3].map(i=>[i,[2,0,0,1,1.5]])),...Object.fromEntries([4,5,6,7].map(i=>[i,[2,0,.05,1.3]])),...Object.fromEntries([8,9,10,11].map(i=>[i,[2,0,0,1.45]])),12:[1,0,0,1,1]},10:{0:[1,1.9,.45,1.3],1:[1,-2.3,-.75,1.15],2:[1,-2.1,1,1.1],3:[1,0,0,1,1]},11:{2:[1,0,0,1.15],3:[1,0,0,1,2],5:[1,0,0,1,1]},12:{0:[1,0,0,1,1.7],1:[1,0,0,1,1.7],2:[1,0,0,1,1.7],3:[1,0,0,1,1.7],5:[1,0,0,1,1],6:[1,0,0,1,1]},13:{2:[1,0,0,1.15],3:[1,0,0,1,1]},14:{0:[1,0,0,1,2],1:[1,0,0,1.3],2:[1,0,.05,1.2]},15:{2:[1,0,-.45,1.5],3:[1,0,0,1.25],4:[1,0,0,1,1]},16:{2:[1,0,0,1.25]},17:{}};
const stage=(i,o)=>{const w=WD[i]||{};for(const k in w){const[a=1,dx=0,dy=0,s=1,sx=1]=w[k],p=o[k];p.position.x=p.position.x*a+dx;p.position.y+=dy;p.scale.multiplyScalar(s);p.scale.x*=sx}if(AS.has(i))for(const p of o){if(p.userData.fix)continue;p.position.x=p.position.x*.8+1.75;p.position.y=p.position.y*.86+.12;p.scale.multiplyScalar(.82)}};
// anchor: her own fixed camera, always in front
const A0=await makeAnchor(),anc=new THREE.Scene(),ac=new THREE.PerspectiveCamera(20,W/H,.05,30);anc.add(A0.obj);ANCH.tw=0;
const AS=new Set([1,4,7,9,12,14,16]);
const track=[];{const lw=words.map(([w,t],i)=>{const n=words[i+1]?words[i+1][1]:t+.5;const c=cues.find(c=>t>=c.t-.2&&t<=c.e+.05);return[w,t,Math.min(n,t+.16+.075*w.length,c?c.e:99)]});
 for(const[w,t0,t1]of lw){const o=A0.lip.wordsToVisemes(A0.lip.preProcessText(w).toUpperCase());const tot=o.times.length?o.times.at(-1)+o.durations.at(-1):1;o.visemes.forEach((v,i)=>{if(v!=='sil')track.push([t0+(t1-t0)*o.times[i]/tot,t0+(t1-t0)*(o.times[i]+o.durations[i])/tot,v])})}}
window.track=track;
const pass=(m,t)=>{qm.material=m;R.setRenderTarget(t);R.clear();R.render(qs,qc)};
const TR=.8;
function gfx(t,f){
  let i=0;while(i+1<NS&&t>=ST[i+1]-TR*.55)i++;
  const tp=i===0?1:Math.min(1,(t-(ST[i]-TR*.55))/TR),B=get(i),A=i?get(i-1):B;
  for(const k in cache)cache[k].g.visible=false;
  const tm=t;B.d.anim(t-ST[i],B.o,{a:K[i]??1});stage(i,B.o);if(A!==B){A.d.anim(t-ST[i-1],A.o,{a:K[i-1]??1});stage(i-1,A.o)}
  const tr=tp<1;B.g.visible=true;B.m.uniforms.rev.value=tr?es((tp-.5)/.5):(i===0?Math.min(1,.45+t*1.4):1);B.m.uniforms.fr.value=f%97;if(tr){A.g.visible=tp<.5;A.m.uniforms.rev.value=1-es(tp/.45);A.m.uniforms.fr.value=f%97}
  for(const S of new Set([A,B]))S.g.updateMatrixWorld(true);
  const s=A.s,q=B.s;pg.setAttribute('a0',s.P);pg.setAttribute('an',s.N);pg.setAttribute('ac',s.C);pg.setAttribute('ae',s.E);pg.setAttribute('b0',q.P);pg.setAttribute('bn',q.N);pg.setAttribute('bc',q.C);pg.setAttribute('be',q.E);
  const mm=S=>{const a=S.o.map(o=>o.matrixWorld);while(a.length<MAXP)a.push(id);return a};pm.uniforms.A.value=mm(A);pm.uniforms.B.value=mm(B);pm.uniforms.p.value=tp;pm.uniforms.tm.value=t;pm.uniforms.dir.value=i%2?1:-1;
  dm.uniforms.tm.value=t;
  const q0=i?i-1:i,mx=es(tp);TINT.value.copy(TN[q0]).lerp(TN[i],mx);fin.uniforms.tn.value.copy(TINT.value);fin.uniforms.tm.value=t;fin.uniforms.tp.value=tp;fin.uniforms.dr.value=i%2?1:-1;
  const vi=tp<.5?q0:i;stad.visible=SF.has(vi);grid.visible=GR.has(vi);fan.visible=vi===0;if(vi===0){const x1=-6.9+15*eo((t+.9)/3.1);fanM.uniforms.x1.value=x1;mainL.children.forEach((m,n)=>m.visible=m.position.x<x1)}
  // camera: constant drift + punch
  const u=t-ST[i],pn=Math.exp(-Math.max(0,u)*5)*.5;const hit=[2,4,6,8,10,12,16].includes(i)&&u>K[i]?Math.exp(-(u-K[i])*9):0;
  cam.position.set(Math.sin(t*.45)*.45+hit*Math.sin(t*90)*.08,.25+Math.sin(t*.31)*.2+hit*Math.cos(t*77)*.08,10.1-.16*u-pn*1.2);cam.lookAt(0,0,0);cam.rotateZ(Math.sin(t*.37)*.012+hit*Math.sin(t*60)*.01);
  R.setRenderTarget(main);R.setClearColor(0x010103,1);R.clear();R.render(wld,cam);R.render(pts,cam);
  if(vi===0||AS.has(vi)){const e=env[f]||0,e1=((env[f-1]||0)+e+(env[f+1]||0))/3;A0.U.tint.value.copy(TINT.value);A0.U.rev.value=tr?(tp<.5?1-es(tp/.5):es((tp-.5)/.5)):1;A0.U.fr.value=f;const sw=Math.sin(t*.5)*.02;
   if(vi===0){ac.position.set(sw,1.36,3.35-.05*t);ac.lookAt(sw,1.36,0);ac.setViewOffset(W,H,0,H*-.03,W,H)}else{ac.position.set(sw,1.34,4.3-.05*u);ac.lookAt(sw,1.34,0);ac.setViewOffset(W,H,W*.285,H*.045,W,H)}
   A0.pose(t,track,e1);R.clearDepth();R.render(anc,ac)}
  br.uniforms.t.value=main.texture;pass(br,b1);for(const[x,y]of[[1,0],[0,1]]){bl.uniforms.t.value=x?b1.texture:b2.texture;bl.uniforms.d.value.set(x*4/W,y*4/H);pass(bl,x?b2:b1)}
  bl.uniforms.t.value=b1.texture;bl.uniforms.d.value.set(10/W,0);pass(bl,c2);bl.uniforms.t.value=c2.texture;bl.uniforms.d.value.set(0,10/H);pass(bl,c1);
  fin.uniforms.fr.value=f%61;fin.uniforms.fl.value=(i===17?-.0:0)+hit*.1;fin.uniforms.sh.value=hit+(tr?Math.sin(tp*3.14)*.6:0);qm.material=fin;R.setRenderTarget(null);R.clear();R.render(qs,qc);
  return i}
// ---------- HUD (reference coordinates at 1280x720, drawn x1.5)
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);const x=cv.getContext('2d');
const RED='#D60C14',DRED='#A50A10',PAP='#FBFAF6',NAVY='#0A1230',AMB='#F5B52A',INK='#0b0c12',Q=1.5;
const rc=(X,Y,w,h,c)=>{x.fillStyle=c;x.fillRect(X,Y,w,h)};
const tx=(s,X,Y,f,sz,c,al='left',ls=0)=>{x.letterSpacing=ls+'px';x.font=`${sz}px ${f}`;x.fillStyle=c;x.textAlign=al;x.fillText(s,X,Y);x.letterSpacing='0px'};const tw=(s,f,sz,ls=0)=>{x.letterSpacing=ls+'px';x.font=`${sz}px ${f}`;const w=x.measureText(s).width;x.letterSpacing='0px';return w};
const MC={KALSHI:'#2FD6A3',POLYMARKET:'#5B8CFF'};
const img={};async function gimg(n){if(!img[n]){const i=new Image();i.src=`gamrw/${String(n).padStart(3,'0')}.jpg`;await i.decode();img[n]=i}return img[n]}
const clip=(X0,X1,f)=>{if(X1<=X0)return;x.save();x.beginPath();x.rect(X0,0,X1-X0,H);x.clip();f();x.restore()};
function ticker(t){rc(0,672,1280,33,'#05070f');let X=170-t*62;const it=data.title;const w=it.map(([a,p,d])=>tw(a,'BD',19)+6+tw(p.toFixed(1)+'%','MD',19)+(d==null?0:6+tw((d>=0?'+':'')+d.toFixed(1),'SB',19))+36);const tot=w.reduce((a,b)=>a+b);
 while(X<1280){it.forEach(([a,p,d],i)=>{if(X>-180&&X<1280){let q=X;tx(a,q,695,'BD',19,'#fff');q+=tw(a,'BD',19)+6;const s=p.toFixed(1)+'%';tx(s,q,695,'MD',19,'#dfe3ee');q+=tw(s,'MD',19)+6;if(d!=null)tx((d>=0?'+':'')+d.toFixed(1),q,695,'SB',19,d>=0?'#35d07f':'#ff4b57')}X+=w[i]})}
 rc(0,672,148,33,RED);tx('SUPER BOWL',74,695.5,'XB',20,'#fff','center',.6);
 rc(0,705,1280,15,'#05070f');const M='JFMAMJJASOND',mo={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11};const px=i=>i<1?0:i>16?1280:(mo[data.items[i-1].d[0]]+(+data.items[i-1].d[1]-1)/31)*1280/12;let j=0;while(j+1<18&&t>=ST[j+1]-.2)j++;const e=eo((t-ST[j]+.2)/.6),p=j?px(j-1)+(px(j)-px(j-1))*e:0;rc(0,707,p,13,'#28407f');for(let i=0;i<12;i++){rc(i*1280/12,708,1,12,'#4a5578');tx(M[i],i*1280/12+5,717.5,'BD',9.5,'#aab3cf')}if(p>1)rc(p-1,706,2.5,14,AMB)}
function bug(){rc(1070,37,84,41,RED);tx('2027',1112,69,'BK',34,'#fff','center');rc(1154,37,83,41,PAP);tx('AI',1195.5,55,'XB',15.5,INK,'center',.2);tx('SIMULATION',1195.5,72,'XB',15.5,INK,'center',.2);rc(1070,78,167,22,NAVY);tx('MADE SAT, JAN 2, 2027',1153.5,94.5,'BD',14,'#fff','center',.3);rc(1070,100,167,19,'#060b20');tx('ODDS: 1,000,000 RUNS',1153.5,114.5,'SB',12.5,'#9aa6d2','center',.3)}
function card(i,u){const d=data.items[i-1],no=d.m?2:1,hx=174,X1=1237,ow=no>1?170.5:167,hw=X1-hx-no*ow;const pc=eo((u-.28)/.75),tin=es((u-.22)/.25);
 // headline
 rc(hx,557,hw,78,PAP);x.globalAlpha=tin;let fs=59;while(tw(d.h,'BK',fs)>hw-38)fs-=.5;tx(d.h,hx+17,596+fs*.355,'BK',fs,INK);x.globalAlpha=1;
 const od=(j,lab,v,c)=>{const a=hx+hw+j*ow;rc(a,557,ow,78,NAVY);if(j)rc(a,562,1,66,'#26346a');tx(lab,a+14,580,'BD',16.5,c,'left',.3);tx(Math.round(v*pc)+'%',a+13,620,'BK',40,'#fff');rc(a,631.5,ow,3,'#39415e');rc(a,631.5,ow*v/100*pc,3,c)};od(0,"CLAUDE'S ODDS",d.p,AMB);if(d.m)od(1,d.ml,d.m,MC[d.ml]);
 rc(hx,635,X1-hx,37,NAVY);const kw=tw(d.k,'BD',20,.7)+28;rc(hx,524,kw,33,NAVY);tx(d.k,hx+14,547.5,'BD',20,'#fff','left',.7);
 tx('BASIS',hx+17,660.5,'BD',17.5,AMB,'left',.3);tx(d.b,hx+75,661,'MD',21,'#f4f5fa');if(d.mt){const a=tw(d.mt,'MD',17.5);if(hx+75+tw(d.b,'MD',21)+a+30<X1)tx(d.mt,X1-13,660.5,'MD',17.5,MC[d.ml],'right')}
 rc(43,524,131,111,RED);tx(d.d[0],108.5,564,'BK',38,'#fff','center');tx(d.d[1],108.5,619,'BK',54,'#fff','center');rc(43,635,131,37,DRED);tx('2027',108.5,662,'XB',23,'#fff','center')}
function hookB(t){const T1=Math.min(3.05,ST[1]-.9),n=Math.round(1e6*Math.pow(Math.min(1,(t+.12)/T1),2.2)),done=n>=1e6;rc(43,535,1194,100,PAP);rc(43,535,12,100,RED);const nw=tw('1,000,000','BK',92);tx(n.toLocaleString('en-US'),74,618,'BK',92,done?RED:INK);tx('SIMULATIONS',74+nw+24,580,'BK',42,INK);tx('OF FOOTBALL IN 2027',74+nw+24,621,'BK',42,INK);rc(43,639,1194,33,NAVY);tx('Run by Claude on Saturday, January 2, 2027.',75,662,'MD',21,'#f4f5fa');rc(43,635,1194,4,'#39415e');rc(43,635,1194*Math.min(1,(t+.12)/T1),4,AMB)}
const LT=.62; // old card wipes off left to right, then the new one wipes on
function lowers(t){let j=0;while(j+1<18&&t>=ST[j+1]-.34)j++;const u=t-ST[j]+.34;
 const draw=(k,a)=>k===0?hookB(t):k<17?card(k,a):0;
 if(j&&u<.3){const X=43+1194*es(u/.3);clip(X,1280,()=>draw(j-1,9))}
 if(j===0)draw(0);else if(j<17){const v=u-.2;if(v>0){const X=43+1194*eo(v/.34);clip(0,X,()=>draw(j,v));if(v<.34)rc(X-5,557,5,78,'#fff')}}}
function board(t){const u=t-ST[17]+.1,e=eo(u/.35);if(u<0)return;rc(0,0,1280,720,`rgba(2,3,8,${.5*e})`);x.globalAlpha=e;
 tx('Simulated by Claude on Saturday, January 2, 2027.',43,52,'SB',20,'#fff');tx('Check back in a year. Not betting advice.',43,76,'MD',18,'#b9c2de');x.globalAlpha=1;
 clip(43,43+1194*e,()=>{rc(43,92,1194,56,RED);tx('2027, IN 16 HEADLINES',61,135,'BK',45,'#fff');tx("Claude's odds",1050,130,'SB',24,'#fff','right')});
 data.items.forEach((d,i)=>{const a=eo((u-.12-i*.03)/.28);if(a<=0)return;const c=i/8|0,X=43+c*601,w=593,y=156+(i%8)*55;clip(X,X+w*a,()=>{rc(X,y,w,50,NAVY);tx(d.d.join(' '),X+15,y+33,'BD',20,'#9fb0e6');tx(d.s,X+92,y+34.5,'BD',27,'#fff');tx(Math.round(d.p*eo((u-.2-i*.03)/.5))+'%',X+w-14,y+36,'BK',32,AMB,'right');rc(X,y+47,w,3,'#26305a');rc(X,y+47,w*d.p/100*a,3,AMB)})});
 x.globalAlpha=es((u-.7)/.3);rc(43,600,1194,50,PAP);tx('About 7 of 16 should hit. All 16 hit zero times in 1,000,000 runs.',61,634,'XB',27,INK);x.globalAlpha=1}
const TOT=env.length;
window.NF=TOT;
window.frame=async f=>{const t=f/30;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
 if(t<TEND+.05){gfx(t,f);x.drawImage(gl,0,0);x.setTransform(Q,0,0,Q,0,0);board(t);lowers(t);bug();ticker(t);x.setTransform(1,0,0,1,0,0)}
 if(t>=TEND-.25){const n=Math.min(75,Math.max(1,f-Math.round(TEND*30)+8));const im=await gimg(n);const e=eo((t-TEND+.25)/.3);x.save();x.beginPath();x.rect(0,0,W*e,H);x.clip();const z=1+.02*(t-TEND);x.drawImage(im,-W*(z-1)/2,-H*(z-1)/2,W*z,H*z);x.restore();if(e<1)rc(W*e-8,0,8,H,'#fff')}
 return cv.toDataURL('image/jpeg',.95)};
window.ready=true;
