// RB1 - "Sacked the Most". usage: node qb.cjs <workdir> <boarddir> stills t1,t2  |  range f0 f1 out.mp4
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [,,D,B,mode,a1,a2,out]=process.argv,FPS=30,OUT=D;
const b64=f=>fs.readFileSync(f).toString('base64'),js=f=>JSON.parse(fs.readFileSync(f));
const data=js(D+'/../qb/data.json').map(d=>({n:d.n,id:d.id,y:d.c,s:d.s})),caps=js(D+'/caps.json'),HD=D+'/../qb/hs/';
const CH={x0:128,y0:1370,w:790,h:800},RG=data.findIndex(d=>d.n=='Aaron Rodgers');
data.forEach((d,i)=>{d.i=i;d.e=d.y[d.y.length-1];d.ph=fs.existsSync(HD+d.id+'.png')});
const pos=(d,mx,my)=>[CH.x0+d.y.length/mx*CH.w,CH.y0-d.e/my*CH.h];
function relax(list,mx,my,rad,floorV,box){const f=list.map(d=>{const [x,y]=pos(d,mx,my);return{d,tx:x,ty:y,x,y,r:rad(d)}});const fl=CH.y0-floorV/my*CH.h;
 for(let k=0;k<4200;k++){const PU=k<1400?.012:k<2200?.003:0;for(const a of f){a.x+=(a.tx-a.x)*PU;a.y+=(a.ty-a.y)*PU}
  for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i],b=f[j];let dx=b.x-a.x,dy=b.y-a.y,q=Math.hypot(dx,dy)||.01;const m=a.r+b.r+2.5;if(q<m){if(q<.1){dx=Math.cos(i*7+j);dy=Math.sin(i*7+j);q=1}const u=(m-q)/2/q;a.x-=dx*u;a.y-=dy*u;b.x+=dx*u;b.y+=dy*u}}
  for(const a of f){a.y=Math.min(a.y,fl-a.r-4);a.y=Math.max(a.y,box[1]+a.r);a.x=Math.max(box[0]+a.r,Math.min(box[2]-a.r,a.x))}}
 let ov=0;for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(Math.hypot(f[i].x-f[j].x,f[i].y-f[j].y)<f[i].r+f[j].r)ov++;console.log('layout',f.length,'overlaps',ov);
 return f.map(a=>[a.d.i,Math.round(a.x-a.tx),Math.round(a.y-a.ty),Math.round(a.r*10)/10])}
function greedy(list,mx,my,r0,skip){const f=[];for(const d of list){const [x,y]=pos(d,mx,my);if(x>CH.x0+CH.w||y<CH.y0-CH.h+r0||y>CH.y0-r0-1||x<CH.x0+r0||skip(x,y))continue;if(f.every(q=>Math.hypot(q[4]-x,q[5]-y)>2*r0+2))f.push([d.i,0,0,r0,x,y])}return f.map(q=>q.slice(0,4))}

const seen=data.filter(d=>d.ph&&d.i!=RG);
const L26=relax(data.filter(d=>d.e>300),350,680,d=>d.e>500?46:41,300,[262,575,1015,1400]);
const LALL=greedy([...seen].sort((a,b)=>b.e-a.e),350,680,25,(x,y)=>x>430&&y>1130);
const LHALF=greedy([...seen].sort((a,b)=>(a.e<=72?0:1)-(b.e<=72?0:1)||b.e-a.e),115,230,31,(x,y)=>x<830&&x>270&&y<830||Math.abs(y-(1370-72/230*800))<32);
const WALL=data.filter(d=>d.ph).sort((a,b)=>b.e-a.e).map(d=>d.i);const LEND=seen.sort((a,b)=>b.e-a.e).slice(0,108).map(d=>[d.i,0,0,40]);
console.log('faces: all',LALL.length,'half',LHALF.length,'median',data.map(d=>d.e).sort((a,b)=>a-b)[104],'>300',data.filter(d=>d.e>300).length,'>500',data.filter(d=>d.e>500).length,'<=72',data.filter(d=>d.e<=72).length);
const need=new Set([...L26,...LALL,...LHALF,...LEND].map(q=>q[0]).concat(WALL));need.add(RG);['David Carr','Russell Wilson','Tom Brady','Ben Roethlisberger','Matthew Stafford'].forEach(n=>need.add(data.findIndex(d=>d.n==n)));
const HS={};for(const i of need)if(data[i].ph)HS[i]='data:image/png;base64,'+b64(HD+data[i].id+'.png');else console.log('NO PHOTO',data[i].n);
fs.writeFileSync(D+'/used.json',JSON.stringify([...need].map(i=>[data[i].n,data[i].id])));const LAY={L26,LALL,LHALF,LEND,WALL};data.forEach(d=>{delete d.ph;delete d.e;delete d.i;delete d.id});
const html=`<!DOCTYPE html><meta charset=utf-8><style>@font-face{font-family:A;src:url(data:font/woff2;base64,${b64(B+'/package/files/archivo-latin-standard-italic.woff2')});font-weight:100 900;font-stretch:62% 125%;font-style:italic}
@font-face{font-family:J;src:url(data:font/ttf;base64,${b64(B+'/JetBrainsMono-Bold.ttf')})}body{margin:0;background:#000}canvas{display:block}</style><span style="font:italic 900 20px A">a</span><span style="font:20px J">a</span><canvas id=c width=1080 height=1920></canvas>
<script>
const data=${JSON.stringify(data)},CAPS=${JSON.stringify(caps)},HS=${JSON.stringify(HS)},LAY=${JSON.stringify(LAY)},RG=${RG},im={},FT=74.7;
const G='#FDCB29',W='#FDFDFD',K='#070707',RED='#FF3B30',cv=document.getElementById('c'),c=cv.getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=cl(x);const s=1.9;return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2)},mix=(a,b,p)=>a+(b-a)*p;
const p=(t,a,d)=>cl((t-a)/d),win=(t,a,b,i=.2,o=.2)=>Math.min(cl((t-a)/i),cl((b-t)/o));
const A=z=>'italic 900 '+z+'px A',J=z=>z+'px J',fmt=v=>Math.round(v).toLocaleString('en-US');

const ix=n=>data.findIndex(d=>d.n==n),by=n=>data[ix(n)];
data.forEach((d,i)=>{d.end=d.y.at(-1);d.seed=(i*0.61803)%1});
const TOT=g=>{let s=0;for(const d of data){const k=Math.min(Math.floor(g),d.y.length);if(k>0)s+=d.y[k-1]}return s},ALL=TOT(999);
const key=(ks,t)=>{let v=ks[0][2];for(const [a,d,x] of ks.slice(1))v=mix(v,x,io((t-a)/d));return v};
const CX=[[0,1,130],[3.4,1.4,350],[10.2,.8,115],[15.2,.8,350],[19.2,.7,17.5],[24.2,.8,350]],CY=[[0,1,270],[.6,2.4,420],[3.4,1.4,680],[10.2,.8,230],[15.2,.8,680],[19.2,.7,92],[24.2,.8,680],[42.2,.5,660]];
const NX=[[0,1,0],[27.7,.8,150]],NY=[[0,1,0],[27.7,.8,470]];
const TAG=[[0,1,0],[11.25,.8,72],[17.4,.7,300],[26.6,.7,500]];
const ZM=[[0,1,1,540,940],[.9,2,1.13,470,960],[3.3,.6,1,540,940],[5.6,1.2,1.25,620,880],[8.2,.8,1,540,940],[12.8,1,1.45,400,1180],[14.9,.6,1,540,940],[20.4,1.6,1.1,520,960],[22.2,1.6,1.22,600,860],[24.0,.4,1,540,940],
[28.6,.8,1.35,590,1120],[31.0,.5,1.5,600,1160],[32.5,.7,1.35,480,960],[35.2,.7,1.4,800,960],[37.9,.7,1.4,330,960],[40.2,.5,1,540,940],[41.0,1.9,1.3,600,760],[42.9,.25,1,540,940],[44.1,1.2,1.12,520,820],[46.2,.6,1.18,720,900],[48.6,1.4,1.3,680,880]];
const zk=(t,j)=>{let v=ZM[0][j];for(const q of ZM.slice(1))v=mix(v,q[j],io((t-q[0])/q[1]));return v};
const HITS=[[2.4,10],[7.35,12],[11.3,8],[15.8,12],[20.7,18],[25.0,12],[29.5,10],[33.55,10],[36.0,10],[38.85,12],[42.8,30],[44.2,14],[46.9,8],[50.2,14],[52.7,12],[55.85,14],[57.3,18],[60.2,14],[64.26,30],[65.24,10],[67.7,16],[72.8,8]];
const x0=128,y0=1370,w=790,h=800,RED2='255,59,48';
function T(s,x,y,f,col,al='left',a=1){c.globalAlpha=a;c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y);c.globalAlpha=1}
function R(x,y,W_,H,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,W_,H,r);c.fill()}
function head(t,a,b,l1,l2,z=116,z2){const o=win(t,a,b,.08,.16);if(o<=0)return;const s=mix(1.5,1,eo((t-a)/.24))+.012*Math.sin(t*2.6);c.save();c.globalAlpha=o;c.translate(540,360);c.scale(s,s);c.rotate(-.012+.006*Math.sin(t*1.7));
 const fit=(q,zz)=>{c.font=A(zz);const m=c.measureText(q).width;return m>930?zz*930/m:zz};c.textAlign='center';const a1=fit(l1,z),a2=fit(l2,z2||z);
 c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=26;c.font=A(a1);c.fillStyle=W;c.fillText(l1,0,-14);const q=eo((t-a-.12)/.25);c.globalAlpha=o*q;c.font=A(a2);c.fillStyle=G;c.fillText(l2,0,-14+a2*.94+(1-q)*40);c.restore()}
function face(n,x,y,r,col,al=1,pop=1){if(al<=0||pop<=0)return;c.save();c.globalAlpha=al;c.translate(x,y);c.scale(pop,pop);c.shadowColor=col;c.shadowBlur=r*.45;c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#2b2b2b';c.fill();c.shadowBlur=0;c.save();c.clip();const m=im[n];if(m){const H=2*r*1.3,w2=H*m.width/m.height;c.drawImage(m,-w2/2,-r*1.05,w2,H)}else T('?',0,r*.42,A(r*1.25),col,'center');c.restore();c.strokeStyle=col;c.lineWidth=Math.max(4,r*.08);c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.restore()}
function badge(s,x,y,bg,fg,z=30,al=1){c.save();c.globalAlpha=al;c.font=J(z);const m=c.measureText(s).width+z*.9;R(x-m/2,y,m,z*1.6,8,bg);c.fillStyle=fg;c.textAlign='center';c.fillText(s,x,y+z*1.13);c.restore()}

let NOW=0;const hi={},ck={};
function disc(i,r,col){const hid=i==RG&&NOW<42.75,k=(hid?'h':'')+i+'|'+Math.round(r)+'|'+col;if(ck[k])return ck[k];const R0=r*1.35,o=document.createElement('canvas');o.width=o.height=Math.ceil(R0*2+12);const g=o.getContext('2d'),m=o.width/2;g.translate(m,m);g.beginPath();g.arc(0,0,R0,0,7);g.fillStyle='#303030';g.fill();g.save();g.clip();
const im2=hid?null:hi[i];if(im2){const H=2*R0*1.3,w2=H*im2.width/im2.height;g.imageSmoothingQuality='high';g.drawImage(im2,-w2/2,-R0*1.05,w2,H)}else{const q=i==RG;g.textAlign='center';if(q){g.font=A(R0*1.3);g.fillStyle=G;g.fillText('?',-R0*.05,R0*.45)}else{
  // player badge: shoulders + helmet silhouette with the last name on a strip
  g.fillStyle='#8f8f8f';g.beginPath();g.ellipse(0,R0*.78,R0*.86,R0*.55,0,0,7);g.fill();g.beginPath();g.arc(0,-R0*.22,R0*.5,0,7);g.fill();g.fillStyle='#303030';g.beginPath();g.roundRect(-R0*.06,-R0*.26,R0*.62,R0*.3,R0*.08);g.fill();g.strokeStyle='#c9c9c9';g.lineWidth=R0*.06;g.beginPath();g.moveTo(R0*.02,R0*.02);g.lineTo(R0*.56,R0*.02);g.moveTo(R0*.05,R0*.14);g.lineTo(R0*.5,R0*.14);g.stroke();
  g.fillStyle=G;g.fillRect(-R0,R0*.3,R0*2,R0*.44);const ln=data[i].n.split(' ').slice(1).join(' ').toUpperCase();let z=R0*.44;g.font=A(z);const mw=g.measureText(ln).width;if(mw>R0*1.62){z*=R0*1.62/mw;g.font=A(z)}g.fillStyle=K;g.fillText(ln,-R0*.02,R0*.52+z*.36)}}g.restore();g.strokeStyle=col;g.lineWidth=Math.max(3.4,R0*.09);g.beginPath();g.arc(0,0,R0,0,7);g.stroke();return ck[k]=o}
function stamp(i,x,y,r,col,al,pop){if(al<=0||pop<=0)return;const o=disc(i,r,col),z=o.width/1.35*pop;c.globalAlpha=al;c.drawImage(o,x-z/2,y-z/2,z,z);c.globalAlpha=1}

const RS={};{const d=data[RG];let p0=0;d.s.forEach((s,i)=>{RS[s]=(RS[s]||0)+d.y[i]-p0;p0=d.y[i]})}
const YRS=Object.keys(RS).map(Number).sort();
function bigTxt(s,x,y,z,col,a,t0,t,al='center'){const q=eo((t-t0)/.18);if(q<=0||a<=0)return;c.save();c.globalAlpha=a*cl(q*2);c.translate(x,y);const k=mix(1.7,1,q)*(1+.012*Math.sin(t*4));c.scale(k,k);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=24;c.font=A(z);c.fillStyle=col;c.textAlign=al;c.fillText(s,0,0);c.restore()}
function shadeEdges(q){let v=c.createLinearGradient(0,470,0,600);v.addColorStop(0,'rgba(7,7,7,'+q+')');v.addColorStop(1,'rgba(7,7,7,0)');c.fillStyle=v;c.fillRect(-60,-60,1200,660);v=c.createLinearGradient(0,1370,0,1450);v.addColorStop(0,'rgba(7,7,7,0)');v.addColorStop(1,'rgba(7,7,7,'+q+')');c.fillStyle=v;c.fillRect(-60,1370,1200,650)}
window.draw=t=>{NOW=t;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=K;c.fillRect(0,0,1080,1920);
 if(t<FT){
 let sh=0;for(const [a,m] of HITS)if(t>=a&&t<a+.45)sh+=m*Math.pow(1-(t-a)/.45,2);
 const pun=1+.012*Math.sin(t*.9)+sh*.0016;c.translate(540+sh*Math.sin(t*71),960+sh*Math.cos(t*83));c.scale(pun,pun);c.translate(-540,-960);
 const field=(sp,al)=>{const off=((t*sp)%120+120)%120;c.strokeStyle='rgba(253,253,253,'+.075*al+')';c.lineWidth=2;for(let y=-120+off;y<2060;y+=120){c.beginPath();c.moveTo(-40,y);c.lineTo(1120,y);c.stroke()}
  c.strokeStyle='rgba(253,253,253,'+.1*al+')';c.beginPath();for(let y=-120+off;y<2060;y+=24)for(const x of [352,712]){c.moveTo(x,y);c.lineTo(x+16,y)}c.stroke();
  const hurt=t>57.1,gl=c.createRadialGradient(540,1000,50,540,1000,900),g0=hurt&&t<68.4?RED2:'253,203,41';gl.addColorStop(0,'rgba('+g0+','+(.06+.025*Math.sin(t*(hurt?3:1.4)))+')');gl.addColorStop(1,'rgba('+g0+',0)');c.fillStyle=gl;c.fillRect(-40,-40,1160,2000)};
 if(t<51.7){ // ---------------- CHART
 field(46,1);
 const z=zk(t,2),zx=zk(t,3),zy=zk(t,4),zz=cl((z-1)/.3);c.save();c.translate(mix(zx,540,zz),mix(zy,960,zz));c.scale(z,z);c.translate(-zx,-zy);
 const mx=key(CX,t),my=key(CY,t),nx=key(NX,t),ny=key(NY,t),px=g=>x0+(g-nx)/(mx-nx)*w,py=v=>y0-(v-ny)/(my-ny)*h;
 const g=t<3.4?mix(58,122,cl(t/3.4)):mix(122,336,io((t-3.4)/4));
 c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.moveTo(x0,y0-h);c.lineTo(x0,y0);c.lineTo(x0+w,y0);c.stroke();
 T('TIMES SACKED',x0,y0-h-20,J(26),W,'left',cl((t-3)/.3));T('GAMES',x0-14,y0+40,J(22),'#cfcfcf','right');
 const ry=my-ny,rx=mx-nx,st=ry<120?20:ry<250?50:100,sg=rx<30?4:rx<140?25:50;
 for(let v=Math.ceil((ny+1)/st)*st;v<=my;v+=st)T(fmt(v),x0-14,py(v)+10,J(26),'#cfcfcf','right');
 for(let q=Math.ceil((nx+1)/sg)*sg;q<=mx;q+=sg)T(q,px(q),y0+40,J(26),'#cfcfcf','center');
 c.save();c.beginPath();c.rect(x0-4,y0-h-8,w+170,h+14);c.clip();
 const line=(d,col,lw,lim=999)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(px(0),py(0));const n=Math.min(d.y.length,lim),k=Math.floor(n);for(let i=0;i<k;i++)c.lineTo(px(i+1),py(d.y[i]));if(n>k&&d.y[k]!=null){const f=n-k,b=k?d.y[k-1]:0;c.lineTo(px(k+f),py(mix(b,d.y[k],f)))}c.stroke()};
 const at=(d,n)=>{n=Math.min(n,d.y.length);const k=Math.floor(n),b=k?d.y[k-1]:0;return [px(n),py(k<d.y.length?mix(b,d.y[k],n-k):b)]};
 const tv=key(TAG,t),bo=win(t,11.1,15.3,.2,.3);
 if(bo>0){const gr=c.createLinearGradient(x0,0,x0+w,0);gr.addColorStop(0,'rgba(253,203,41,'+.5*bo+')');gr.addColorStop(1,'rgba(253,203,41,'+(.14+.05*Math.sin(t*5))*bo+')');c.fillStyle=gr;c.fillRect(x0,py(tv),w,y0-py(tv))}
 const lim=t<7.5?g:999,crowd=key([[0,1,.26],[15.6,.5,.1],[19.2,.5,.05],[24.4,.5,.08],[27.7,.5,.05]],t),dot=key([[0,1,0],[6,1.2,.75],[15.6,.5,.25],[27.7,.5,.1]],t);
 data.forEach((d,i)=>{if(i!=RG||t<3.3)line(d,'rgba(253,253,253,'+crowd+')',2,i==RG&&t<9?Math.min(lim,250):lim)});
 for(const d of data){if(d.seed>.5||d.y.length<30)continue;const n=((t*.16+d.seed*7)%1)*Math.min(d.y.length,lim),[a,b]=at(d,n);c.fillStyle='rgba(253,203,41,'+(crowd>.15?.75:.32)+')';c.fillRect(a-2,b-2,5,5)}
 if(dot>0)for(const d of data){const inb=bo>0&&d.end<=tv;c.fillStyle=inb?G:'rgba(253,253,253,'+dot+')';c.beginPath();c.arc(px(d.y.length),py(d.end),inb?5:3.4,0,7);c.fill()}
 c.restore();
 const vis=(X,Y)=>X<x0+w+90&&Y>y0-h-30;
 // everyone rides their own line
 {const al=t<8.6?win(t,4.7,8.5,.4,.2):0;if(al>0)for(const [i,,,r] of LAY.LALL){const d=data[i],n=Math.min(d.y.length,g*(.5+.5*cl((t-5)/1.8))),[a,b]=at(d,n),run=n<d.y.length;stamp(i,a,b+(run?5*Math.sin(t*22+i):2.5*Math.sin(t*3+i)),r,W,al,1+.18*Math.pow(Math.max(0,Math.sin(t*2.2-a*.012)),10))}}
 // every quarterback with a photo
 if(t>8.2&&t<10.6){const v=cl((t-8.2)/.3)*cl((10.55-t)/.25);c.fillStyle='rgba(7,7,7,'+.9*v+')';c.fillRect(-60,500,1200,960);const N=LAY.WALL.length,cols=14;LAY.WALL.forEach((i,o)=>{const j=(o*67)%N,cx=540+((j%cols)-(cols-1)/2)*66,cy=566+Math.floor(j/cols)*61,d=data[i],q=eo((t-8.25-j*.0045)/.5),[a,b]=at(d,999),u=Math.max(0,t-10.3);if(q<=0)return;stamp(i,mix(a,cx,q)+3*Math.sin(t*3+cy*.02),mix(b,cy,q)+3*Math.sin(t*3+cx*.02)+u*u*6000*(.5+d.seed),21,i==RG?G:W,1,(.3+.7*q)*(1+.3*Math.pow(Math.max(0,Math.sin(t*4-(cx+cy)*.006)),10)))})}
 // half
 {const al=win(t,10.4,15.35,.2,.3);if(al>0)for(const [i,,,r] of LAY.LHALF){const d=data[i],[a,b]=at(d,999);if(!vis(a,b))continue;const lo=d.end<=72;stamp(i,a,b+2.4*Math.sin(t*3+i),r,lo?G:'#9b9b9b',al,(lo?back((t-11.3-d.seed*.7)/.3):back((t-10.5-d.seed*.5)/.3))*(1+.16*Math.pow(Math.max(0,Math.sin(t*2.2-a*.012)),10)))}}
 // 26 past 300, then only five stay
 {const one=t<20,go=one?win(t,15.6,19.55,.1,.25):win(t,24.5,27.95,.2,.25);if(go>0){[...LAY.L26].sort((a,b)=>data[a[0]].end-data[b[0]].end).forEach(([i,dx,dy,r],o)=>{const d=data[i],five=d.end>500,s=one?15.75+o*.042:24.5+o*.012,q=cl((t-s)/.5);if(q<=0)return;const L=eo((t-s-.38)/.35),[a,b]=at(d,d.y.length*io(q));
   let x=a+dx*L,y=b+dy*L+(q<1?6*Math.sin(t*26+i):2.4*Math.sin(t*3+i)),al=go,rot=0,pp=back((t-s)/.2)*(1+.2*Math.pow(Math.max(0,Math.sin((t-17)*2.6-x*.007)),12));if(!vis(a,b))return;
   if(!one&&!five){const u=t-25.05-d.seed*.5;if(u>0){x+=(d.seed-.5)*560*u;y+=-260*u+2300*u*u;rot=(d.seed-.5)*16*u;al*=cl((1700-y)/200)}}
   if(L>.05&&al>0&&Math.hypot(dx,dy)>r&&rot==0){c.globalAlpha=al*.5;c.strokeStyle=G;c.lineWidth=1.8;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();c.globalAlpha=1}
   if(al<=0)return;c.save();c.translate(x,y);c.rotate(rot);stamp(i,0,0,r,!one&&five?G:W,al,pp*(!one&&five?1.12:1));c.restore()})}}
 // threshold tag
 [[72,11.3,15.3],[300,17.4,19.3],[500,26.6,27.8]].forEach(([v,a,b])=>{const o=win(t,a,b);if(o>0){c.setLineDash([12,10]);c.lineDashOffset=-t*30;c.strokeStyle='rgba(253,203,41,'+o+')';c.lineWidth=3.5;c.beginPath();c.moveTo(x0,py(v));c.lineTo(x0+w*eo((t-a)/.4),py(v));c.stroke();c.setLineDash([]);c.globalAlpha=o;c.font=J(30);const m=c.measureText(v).width+26;R(x0+4,py(v)-26,m,52,8,G);T(v,x0+4+m/2,py(v)+11,J(30),K,'center',o)}});
 const hero=(n,a,b,d,col,lw=9)=>{const o=win(t,a,b,.05,.3);if(o<=0)return null;const L=by(n),q=io((t-a)/d);c.save();c.beginPath();c.rect(x0-4,y0-h-40,w+190,h+46);c.clip();c.globalAlpha=o;c.shadowColor=col;c.shadowBlur=18;line(L,col,lw,L.y.length*q);c.shadowBlur=0;const [u,v]=at(L,nx+((t*.45)%1)*(L.y.length*q-nx));c.fillStyle='#fff';c.beginPath();c.arc(u,v,7,0,7);c.fill();c.restore();const [x,y]=at(L,L.y.length*q);return{x,y,o,q,L}};
 const lead=(z0,x,y,col=G)=>{c.globalAlpha=z0.o;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(z0.x,z0.y);c.lineTo(x,y);c.stroke();c.fillStyle=col;c.beginPath();c.arc(z0.x,z0.y,10,0,7);c.fill();c.globalAlpha=1};
 // opening
 if(t<5.6){const N=['Tom Brady','Russell Wilson','Matthew Stafford','Ben Roethlisberger','Drew Brees','Cam Newton','Mike Vick','Eli Manning'],o=cl((5.2-t)/.5);if(o>0)N.forEach((n,i)=>{const L=by(n),gg=Math.min(L.y.length,g*(1-.115*i));line(L,'rgba(253,203,41,'+.85*o+')',4.5,gg);const [x,y]=at(L,gg);face(n,x+(i%2?36:-26),y-6+6*Math.sin(t*6+i),58-i*1.5,i%3?W:G,o)})}
 // David Carr: every sack is a red X
 if(t>19.3&&t<24.5){const d=by('David Carr'),o=win(t,19.4,24.4,.15,.25),q=cl((t-19.7)/2.1),n=16*q;c.save();c.globalAlpha=o;c.shadowColor=G;c.shadowBlur=18;line(d,G,10,n);c.restore();const k=Math.round(76*q),[x,y]=at(d,n);
  for(let i=1;i<=k;i++){let gm=d.y.findIndex(v=>v>=i),b=gm?d.y[gm-1]:0,f=(i-b)/(d.y[gm]-b),X=px(gm+f),Y=py(i),r=9*mix(3,1,eo((t-19.7-i/76*2.1)/.2))*(1+.12*Math.sin(t*7+i));c.globalAlpha=o;c.strokeStyle=RED;c.lineWidth=5;c.beginPath();c.moveTo(X-r,Y-r);c.lineTo(X+r,Y+r);c.moveTo(X+r,Y-r);c.lineTo(X-r,Y+r);c.stroke()}c.globalAlpha=1;
  face('David Carr',x-40,y-60+6*Math.sin(t*(q<1?20:3)),108,G,o,back((t-19.55)/.35));
 }
 // the 500 club
 const X4=[['Matthew Stafford',28.05,548,72,118],['Ben Roethlisberger',32.6,554,-70,-150],['Tom Brady',35.2,565,28,-122],['Russell Wilson',38.0,570,-110,-40]];
 X4.forEach(([n,a,v,dx,dy],i)=>{const br=n=='Tom Brady',cur=t<(X4[i+1]?X4[i+1][1]:40.5),z=hero(n,a,br?51.7:46.4,.7,cur||br&&t>46.3?G:W,cur?10:6);if(!z)return;const u=br?io((t-46.3)/.5):0,rv=io((t-42.7)/.4)*(1-u),r=mix(cur?92:78,60,rv),x=z.x+mix(dx,40,u),y=z.y+mix(dy,125,u)+4*Math.sin(t*3+i);lead(z,x,y,cur?G:W);const dim=mix(1,.38,rv);z.o*=dim;face(n,x,y,r,cur||u>.5?G:W,z.o,back((t-a-.3)/.35)*(cur?1+.03*Math.sin(t*6):1));const q=cl((t-a-.75)/.15);badge(String(Math.round(v*cl((t-a-.55)/.5))),x,y+r-8,cur||u>.5?G:W,K,mix(40,30,rv),z.o*cl((t-a-.55)/.15));
  if(!i&&t>30.95&&t<32.65){const o=win(t,31.0,32.6,.1,.2),k=1+.06*Math.sin(t*12);c.save();c.translate(x+0,y+r+92);c.scale(k,k);badge('STILL PLAYING',0,-10,RED,W,30,o);c.restore()}});
 // the man on top
 if(t>40.55){const d=data[RG],rev=t>=42.8,z=hero('Aaron Rodgers',40.6,51.7,2.0,rev?G:'#9b9b9b',rev?13:9);if(z){if(!rev){const k=1+.14*Math.sin(t*12)*cl((t-41.5)/1);face('?',z.x,z.y-20,92,G,z.o,back((t-40.75)/.3)*k)}
  if(rev){const cmp=io((t-46.3)/.5);
   if(cmp>0){const [bx,byy]=at(by('Tom Brady'),999),q1=eo((t-46.9)/.5),q2=eo((t-49.6)/.6);c.lineWidth=7;c.setLineDash([16,12]);c.lineDashOffset=-t*50;
    if(q1>0){c.strokeStyle=W;c.beginPath();c.moveTo(z.x,byy);c.lineTo(mix(z.x,bx,q1),byy);c.stroke();badge('+61 GAMES',(z.x+bx)/2,byy+22,W,K,30,cl((t-46.9)/.2))}
    if(q2>0){c.strokeStyle=RED;c.beginPath();c.moveTo(z.x,byy);c.lineTo(z.x,mix(byy,z.y,q2));c.stroke();c.setLineDash([]);c.save();const k=1+.05*Math.sin(t*9);c.translate(z.x+138,(byy+z.y)/2+60);c.scale(k,k);badge('+66 SACKS',0,-30,RED,W,38,cl((t-49.9)/.2));c.restore()}c.setLineDash([])}
   face('Aaron Rodgers',z.x+20,z.y+22+3*Math.sin(t*3),122,G,1,mix(2.8,1,eo((t-42.8)/.3))*(1+.02*Math.sin(t*4)))}}}
 if(t>40.6&&t<42.8){const v=c.createRadialGradient(614,735,90,614,735,900);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+.84*io((t-40.7)/2)+')');c.fillStyle=v;c.fillRect(-400,-400,2000,2700)}
 c.restore();if(z>1.01)shadeEdges(cl((z-1)/.25));
 if(t>19.6&&t<24.5){const o=win(t,19.7,24.4,.15,.25),k=Math.round(76*cl((t-19.7)/2.1)),s=1+.15*(1-eo((t-21.8)/.35))*(t>21.8?1:0);c.save();c.translate(765,1270);c.scale(s,s);c.shadowColor=K;c.shadowBlur=30;T(k,0,0,A(270),G,'center',o);T('SACKS IN 16 GAMES',0,52,J(32),W,'center',o);c.restore()}
 if(t>=44.1&&t<46.5){const o=win(t,44.1,46.4,.1,.2),q=back((t-44.1)/.35),v=Math.round(631*eo((t-44.1)/.7));c.save();c.globalAlpha=o;c.translate(mix(-600,0,q),4*Math.sin(t*2));c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=30;R(110,1120,700,220,10,W);c.shadowBlur=0;R(110,1066,350,58,8,G);T('AARON RODGERS',130,1107,J(29),K,'left',o);T(v,136,1300,A(210),K,'left',o);T('SACKS',566,1232,A(58),K,'left',o);T('274 games',568,1282,J(30),K,'left',o);c.restore()}
 {const o=win(t,-1,8.35,.1,.15);if(o>0){const v=t<7.4?TOT(g):ALL,s=t>7.35?1+.18*(1-eo((t-7.35)/.4)):1;c.save();c.translate(920,1262);c.scale(s,s);const q=c.createRadialGradient(-240,-20,20,-240,-20,330);q.addColorStop(0,'rgba(7,7,7,'+.92*o+')');q.addColorStop(.6,'rgba(7,7,7,'+.7*o+')');q.addColorStop(1,'rgba(7,7,7,0)');c.fillStyle=q;c.save();c.scale(1,.42);c.fillRect(-620,-400,760,760);c.restore();T(fmt(v),0,0,A(110),G,'right',o);T('SACKS COUNTED',0,46,J(29),W,'right',o);c.restore()}}
 {const o=cl((3.45-t)/.15);if(o>0){c.save();c.globalAlpha=o;c.translate(540,360);const s=1+.02*Math.sin(t*2.4+1);c.scale(s,s);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=26;c.textAlign='center';c.font=A(210);c.fillStyle=G;c.fillText('SACKED',0,0);c.font=A(118);c.fillStyle=W;c.fillText('THE MOST',0,112);c.restore()}}
 head(t,3.5,8.3,'EVERY SACK','SINCE 1999');head(t,8.35,10.35,'ACROSS','209 QUARTERBACKS',116,100);head(t,10.5,15.4,'HALF OF THEM','72 OR FEWER');head(t,15.5,19.4,'ONLY '+Math.max(1,Math.min(26,Math.floor((t-15.75)/.042)+1)),'PAST 300');
 head(t,19.55,22.0,'DAVID','CARR',150);head(t,22.0,24.3,'ONE SEASON.','ROOKIE YEAR.');head(t,24.45,27.95,t<25?'BUT ONLY':'ONLY 5','PAST 500',130);
 head(t,28.05,32.5,'MATTHEW','STAFFORD',130);head(t,32.55,35.1,'BIG BEN','ROETHLISBERGER',130,100);head(t,35.15,37.9,'TOM','BRADY',150);head(t,37.95,40.5,'RUSSELL','WILSON',140);head(t,40.6,42.75,'SACKED','THE MOST?',140);
 head(t,42.8,46.25,'AARON','RODGERS',150);head(t,46.3,48.4,'BRADY PLAYED','61 MORE GAMES');head(t,48.45,51.65,'RODGERS TOOK','66 MORE SACKS');
 }else if(t<58.05){ // ---------------- DRIVEN BACKWARDS
 const u=t-51.7,dist=5200*io(u/3.2)+(u>3.2?0:0)+900*Math.max(0,u-1),off=dist;c.fillStyle='#0b0b0b';c.fillRect(-60,-60,1200,2040);
 const stp=190;for(let k=-1;k<13;k++){const y=2000-k*stp-0,yy=y-((off%stp)+0),n=Math.floor(off/stp)+k;c.fillStyle=((n%2)+2)%2?'rgba(253,253,253,.035)':'rgba(253,203,41,.045)';c.fillRect(-60,yy-stp,1200,stp);c.strokeStyle='rgba(253,253,253,.30)';c.lineWidth=5;c.beginPath();c.moveTo(-60,yy);c.lineTo(1140,yy);c.stroke();
  const yd=[50,40,30,20,10,'G',10,20,30,40][((n%10)+10)%10];T(yd,95,yy+34,A(92),'rgba(253,253,253,.28)','center');T(yd,985,yy+34,A(92),'rgba(253,253,253,.28)','center');c.strokeStyle='rgba(253,253,253,.2)';c.lineWidth=4;for(let j=1;j<5;j++)for(const x of [352,712]){c.beginPath();c.moveTo(x,yy-j*stp/5);c.lineTo(x+24,yy-j*stp/5);c.stroke()}}
 // speed streaks
 for(let i=0;i<26;i++){const X=(i*197)%1080,Y=1980-((i*331+t*(1500+i*37))%2100);c.strokeStyle='rgba(253,203,41,'+(.1+.12*((i*.37)%1))+')';c.lineWidth=3+i%4;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+190);c.stroke()}
 let gv=c.createLinearGradient(0,0,0,1920);gv.addColorStop(0,'rgba(7,7,7,.85)');gv.addColorStop(.33,'rgba(7,7,7,.25)');gv.addColorStop(.7,'rgba(7,7,7,.1)');gv.addColorStop(1,'rgba(7,7,7,.9)');c.fillStyle=gv;c.fillRect(-60,-60,1200,2040);
 const fl=io((t-55.3)/.4),fx=mix(540,270,fl)+14*Math.sin(t*5),fy=mix(800,820,fl)+16*Math.sin(t*3.1);
 for(let i=5;i>0;i--)stamp(RG,fx+6*Math.sin(t*5-i*.5),fy-i*46,150,'#8a6f1c',.13*(6-i)/5+.05,1);face('Aaron Rodgers',fx,fy,mix(200,180,fl),G,1,back(u/.35)*(1+.02*Math.sin(t*9)));
 for(let i=0;i<3;i++){const a=((t*1.6+i/3)%1);c.globalAlpha=Math.sin(a*Math.PI);c.strokeStyle=RED;c.lineWidth=20;c.lineCap='round';c.lineJoin='round';const y=fy+225+a*(fl>.5?150:62);c.beginPath();c.moveTo(fx-66,y);c.lineTo(fx,y+48);c.lineTo(fx+66,y);c.stroke();c.globalAlpha=1}
 const yv=Math.round(4333*eo((t-51.95)/2.3)),o1=win(t,51.8,55.25,.1,.15);if(o1>0){bigTxt('-'+fmt(yv),540,1312,230,RED,o1,51.85,t);T('YARDS LOST ON SACKS',540,1366,J(36),W,'center',o1)}
 if(t>55.25){const k=Math.min(43,Math.floor(43*cl((t-55.4)/1.15)));for(let i=0;i<k;i++){const X=560+(i%6)*72,Y=560+Math.floor(i/6)*84,q=back((t-55.4-i/43*1.15)/.15),b=2*Math.sin(t*5+i);c.save();c.translate(X+30,Y+36+b);c.scale(q,q);R(-30,-37,60,74,5,'#1c7a3a');c.strokeStyle=W;c.lineWidth=2.5;c.strokeRect(-27,-34,54,68);c.beginPath();for(const y of [-20,-7,7,20]){c.moveTo(-27,y);c.lineTo(27,y)}c.stroke();c.fillStyle=G;c.fillRect(-27,-34,54,9);c.fillRect(-27,25,54,9);c.restore()}
  T(k,780,1330,A(170),G,'center')}
 head(t,51.75,55.2,'HE LOST OVER','4,300 YARDS');head(t,55.3,57.2,'43 FOOTBALL','FIELDS');head(t,57.25,58.05,'43 FOOTBALL FIELDS','BACKWARDS',90,150);
 }else{ // ---------------- 2023
 field(t<68.6?26:40,1);
 const Z=key([[0,1,1],[60.0,.7,1.75],[62.6,.5,1],[68.4,.8,1],[72.0,.7,1.6],[74.0,.5,1.35]],t),yi=YRS.indexOf(2023),bw=904/YRS.length,bx=i=>88+i*bw,by0=1330,bh=v=>v/52*560;const zx=bx(yi)+bw/2,zz=cl((Z-1)/.5);
 const dimB=t>63.4&&t<71.9?1-.86*win(t,63.4,71.9,.25,.5):1;
 c.save();c.globalAlpha=1;c.translate(mix(zx,620,zz),mix(by0,1290,zz));c.scale(Z,Z);c.translate(-zx,-by0);
 YRS.forEach((y,i)=>{const q=eo((t-58.05-i*.035)/.45),hot=y==2023,v=RS[y],H=bh(v)*q*(1+.015*Math.sin(t*4+i)),foc=hot&&t>60.1;c.globalAlpha=dimB*(t>60.1&&!hot?(t>72.6?.2:.42):1);R(bx(i)+3,by0-H,bw-6,Math.max(H,hot?10:0),4,hot?RED:t>60.1?'#8d8d8d':G);if(q>.6&&(t<72.6||hot)){T(v,bx(i)+bw/2,by0-H-12,J(20),W,'center',c.globalAlpha)}T("'"+String(y).slice(2),bx(i)+bw/2,by0+28,J(17),hot&&t>60?RED:'#cfcfcf','center',dimB);
  if(foc){const p1=(t*1.3)%1;c.globalAlpha=dimB*(1-p1);c.strokeStyle=RED;c.lineWidth=4/Z*2;c.beginPath();c.roundRect(bx(i)-8*p1-2,by0-40-26*p1,bw+16*p1+4,80+40*p1,8);c.stroke()}});
 c.globalAlpha=dimB;c.strokeStyle=W;c.lineWidth=3;c.beginPath();c.moveTo(80,by0);c.lineTo(1000,by0);c.stroke();c.globalAlpha=1;c.restore();if(zz>0)shadeEdges(zz);
 T('RODGERS · SACKS EACH SEASON',540,1408,J(26),W,'center',win(t,58.05,60.1)*.95);
 if(t<60.2){const r=95,q=cl((t-58.1)/1.7),X=mix(150,930,q);face('Aaron Rodgers',X,610+90+8*Math.sin(t*14),r,G,win(t,58.05,60.15,.1,.2))}
 // date + face
 {const o=win(t,60.2,63.55,.1,.2);if(o>0){face('Aaron Rodgers',540+8*Math.sin(t*2),770+6*Math.sin(t*3),165,W,o,back((t-60.25)/.35));badge('SEPT 11, 2023',540,950,G,K,42,o)}}
 // four snaps
 {const o=win(t,63.6,68.5,.1,.3);if(o>0){[63.65,63.8,63.95,64.26].forEach((a,i)=>{const q=back((t-a)/.25);if(q<=0)return;const last=i==3,X=162+i*252,s=last?1+.04*Math.sin(t*8):1;c.save();c.globalAlpha=o*(last?1:.75);c.translate(X,800+4*Math.sin(t*3+i));c.scale(q*s,q*s);if(last){c.shadowColor=RED;c.shadowBlur=50}R(-112,-140,224,280,22,last?RED:'#262626');c.shadowBlur=0;T('SNAP',0,-78,J(34),W,'center',o);T(i+1,0,92,A(190),W,'center',o);c.restore()});
  bigTxt('TORN ACHILLES',540,1110,102,RED,o,64.85,t);bigTxt('SEASON OVER',540,1250,116,W,o,67.7,t);if(t>66.05&&t<67.7){c.save();c.translate(540,1230);const k2=1+.03*Math.sin(t*7);c.scale(k2,k2);T('16 GAMES LEFT TO PLAY',0,0,J(48),W,'center',o*cl((t-66.05)/.2));c.restore()}}}
 // respect
 {const o=win(t,68.65,72.05,.3,.2);if(o>0){const k=1+.03*Math.sin(t*2.6);for(let i=0;i<3;i++){const a=((t*.5+i/3)%1);c.globalAlpha=o*(1-a)*.5;c.strokeStyle=G;c.lineWidth=5;c.beginPath();c.arc(540,900,235+a*210,0,7);c.stroke()}c.globalAlpha=1;for(let i=0;i<34;i++){const X=(i*173+30*Math.sin(t+i))%1080,Y=1450-((i*97+t*(50+i*2))%900);c.fillStyle='rgba(253,203,41,'+.5*o*Math.abs(Math.sin(t+i))+')';c.beginPath();c.arc(X,Y,3+i%3,0,7);c.fill()}face('Aaron Rodgers',540,900,235,G,o,k)}}
 if(t>72.05){const o=win(t,72.1,FT+.4,.1);bigTxt('1',300,1010,430,RED,o,72.8,t);T('SACK IN ALL',430,900,A(84),W,'left',o*cl((t-73.1)/.15));T('OF 2023',430,985,A(84),G,'left',o*cl((t-73.35)/.15))}
 head(t,58.08,60.05,'THE ONE THAT','HURT THE MOST');head(t,60.15,61.6,'IT’S','2023',150,190);head(t,61.65,63.6,'FIRST GAME','AS A JET',130);head(t,63.65,68.4,'HIS FOURTH','SNAP',130,170);head(t,68.65,72.0,'NO PLAYER SHOULD','ENDURE THIS',100);head(t,72.1,FT+.3,'SACKED','ONE TIME',150);
 }
 T(t<42.75||t>58.05?'Source: nflverse play-by-play · regular season thru Dec 28, 2026':'Source: ESPN + nflverse · regular season thru Dec 28, 2026',540,1600,J(21),'#a8a8a8','center');T('QBs who entered the NFL 1999+ · 10+ games',540,1630,J(21),'#a8a8a8','center');
 for(const [a,m] of [[7.35,.25],[20.7,.25],[42.8,.75],[51.7,.5],[58.05,.4]])if(t>=a&&t<a+.28){c.fillStyle='rgba(255,245,210,'+m*(1-(t-a)/.28)+')';c.fillRect(-60,-60,1200,2040)}
 if(t>=64.26&&t<64.6){c.fillStyle='rgba('+RED2+','+.5*(1-(t-64.26)/.34)+')';c.fillRect(-60,-60,1200,2040)}
 }else{
 const u=t-FT,sh=16*Math.pow(1-cl(u/.4),2)+12*Math.pow(1-cl((u-.62)/.3),2)*(u>.62?1:0)+22*Math.pow(1-cl((u-2.8)/.4),2)*(u>2.8?1:0);c.translate(sh*Math.sin(t*71),sh*Math.cos(t*83));
 // stream of all 107 faces
 const ids=LAY.LEND.map(q=>q[0]),rows=12;c.save();c.translate(540,960);c.rotate(-.12);c.scale(1.18,1.18);c.translate(-540,-960);
 for(let k=0;k<rows;k++){const dir=k%2?1:-1,sp=(150+k%3*50),W0=9*152;for(let j=0;j<9;j++){const i=ids[(k*9+j)%ids.length],x=(((j*152+dir*u*sp+k*61)%W0)+W0)%W0-110;stamp(i,x,70+k*158,50,'#8a6f1c',.5*cl(u/.2),1)}}c.restore();
 let v=c.createLinearGradient(0,0,0,1920);v.addColorStop(0,'rgba(7,7,7,.55)');v.addColorStop(.18,'rgba(7,7,7,.86)');v.addColorStop(.8,'rgba(7,7,7,.88)');v.addColorStop(1,'rgba(7,7,7,.6)');c.fillStyle=v;c.fillRect(-60,-60,1200,2040);
 // follow button gets tapped
 {const pr=u>.42?1-.1*Math.sin(cl((u-.42)/.26)*Math.PI):1,on=u>.62,q=back(u/.3)*pr*(1+.018*Math.sin(t*8));c.save();c.translate(540,395);c.scale(q,q);c.shadowColor=on?'rgba(253,203,41,.8)':'rgba(0,0,0,.8)';c.shadowBlur=on?60:30;R(-385,-98,770,196,46,on?W:G);c.shadowBlur=0;T(on?'FOLLOWING':'FOLLOW',on?-52:0,on?32:42,A(on?84:128),K,'center');if(on){c.strokeStyle='#1DB954';c.lineWidth=17;c.lineCap='round';c.lineJoin='round';const e=eo((u-.66)/.25);c.beginPath();c.moveTo(270,2);c.lineTo(294,28);if(e>.3)c.lineTo(mix(294,340,(e-.3)/.7),mix(28,-34,(e-.3)/.7));c.stroke()}c.restore();
  if(u<1.0){const m=u<.42?eo(u/.42):1,fx=mix(1010,720,m)+Math.max(0,u-.7)*900,fy=mix(900,468,m)+Math.max(0,u-.7)*1300;c.save();c.translate(fx,fy);c.rotate(-.35);c.fillStyle=W;c.strokeStyle=K;c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(0,118);c.lineTo(29,92);c.lineTo(50,140);c.lineTo(74,130);c.lineTo(53,83);c.lineTo(92,81);c.closePath();c.fill();c.stroke();c.restore()}
  if(on){const e=eo((u-.62)/.5);c.strokeStyle='rgba(253,203,41,'+(1-e)+')';c.lineWidth=10;c.beginPath();c.roundRect(540-385-e*90,395-98-e*90,770+e*180,196+e*180,46+e*60);c.stroke()}}
 // position reel
 {const q=back((u-.95)/.35);if(q>0){const P=['WR','TE','LB','CB','DE','S','OL','K'],stop=2.8,h1=250;c.save();c.translate(540,905);c.scale(q,q);T('WHICH POSITION',0,-262,A(96),W,'center');c.shadowColor='rgba(253,203,41,.55)';c.shadowBlur=50;R(-330,-205,660,410,34,'#0d0d0d');c.shadowBlur=0;c.save();c.beginPath();c.roundRect(-330,-205,660,410,34);c.clip();
   const tau=Math.max(0,u-.95),TT=stop-.95,off=tau<TT?22*(1-Math.pow(1-tau/TT,1.9)):22,n=Math.floor(off),f=off-n;for(let k=-1;k<=1;k++){const m=n+k,y=(k-f)*h1,last=m>=22,tx=last?(m==22?'?':P[m%8]):P[((m%8)+8)%8],fade=1-Math.min(.85,Math.abs(y)/300);const speed=tau<TT?1.9*22/TT*Math.pow(1-tau/TT,.9):0;for(let g2=speed>7?2:0;g2>=0;g2--)T(tx,0,y+88+g2*speed*1.6,A(270),last&&m==22?G:W,'center',fade*(g2?.22:1))}
   const e=c.createLinearGradient(0,-205,0,205);e.addColorStop(0,'rgba(13,13,13,.95)');e.addColorStop(.3,'rgba(13,13,13,0)');e.addColorStop(.7,'rgba(13,13,13,0)');e.addColorStop(1,'rgba(13,13,13,.95)');c.fillStyle=e;c.fillRect(-330,-205,660,410);c.restore();c.strokeStyle=G;c.lineWidth=9+(u>2.8?5*Math.sin(t*14):0);c.beginPath();c.roundRect(-330,-205,660,410,34);c.stroke();
   for(const d of [-1,1]){c.fillStyle=G;c.beginPath();c.moveTo(d*372,-34);c.lineTo(d*372,34);c.lineTo(d*(326+6*Math.sin(t*10)),0);c.fill()}
   T('DO WE MAP NEXT?',0,302,A(88),G,'center');c.restore()}}
 {const q=eo((u-2.0)/.3);if(q>0){c.globalAlpha=q;R(150,1318+(1-q)*40,780,84,14,G);T('COMMENT YOUR POSITION',540,1376+(1-q)*40,A(50),K,'center',q)}}
 T('Train your football IQ free · playgamr.com/daily',540,1608,J(27),W,'center',.9*cl((u-.3)/.3));
 if(u<.2){c.setTransform(1,0,0,1,0,0);c.fillStyle='rgba(255,245,210,'+.8*(1-u/.2)+')';c.fillRect(0,0,1080,1920)}}
 // captions
 const cp=CAPS.find(q=>t>=q.s&&t<q.e);if(cp){c.setTransform(1,0,0,1,0,0);const z=mix(.86,1,back((t-cp.s)/.16)),fs=66;c.font=A(fs);const sp=c.measureText(' ').width*1.05,ws=cp.w.map(q=>c.measureText(q.t).width),tw=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);c.save();c.translate(540,1492);c.scale(z,z);R(-tw/2-28,-54,tw+56,96,16,'rgba(18,18,18,.94)');let x=-tw/2;cp.w.forEach((q,i)=>{T(q.t,x,24,A(fs),q.k?G:W,'left',t>=q.s-.04?1:.42);x+=ws[i]+sp});c.restore()}
};
(async()=>{await document.fonts.load('italic 900 80px A');await document.fonts.load('30px J');const L=async s=>{const i=new Image();i.src=s;await i.decode();return i};for(const k in HS)hi[k]=await L(HS[k]);for(const k in hi)im[data[k].n]=hi[k];draw(0);document.title='ok'})().catch(e=>document.title='ERR '+e);
</script>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));fs.writeFileSync(OUT+'/_p'+process.pid+'.html',html);await p.goto('file://'+OUT+'/_p'+process.pid+'.html');await p.waitForFunction(()=>document.title,{timeout:60000});const ti=await p.title();if(ti!='ok')console.log(ti);
const shot=t=>p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.94).slice(23)},t);
if(mode=='stills'){let i=0;for(const t of a1.split(','))fs.writeFileSync(OUT+'/st'+String(i++).padStart(2,'0')+'.jpg',Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 for(let f=+a1;f<+a2;f++){if(!ff.stdin.write(Buffer.from(await shot(f/FPS),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();fs.unlinkSync(OUT+'/_p'+process.pid+'.html')})();
