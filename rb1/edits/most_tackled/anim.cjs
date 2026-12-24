// RB1 - "Tackled the Most". usage: node anim.cjs <editdir> <boarddir> stills t1,t2  |  range f0 f1 out.mp4
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [,,D,B,mode,a1,a2,out]=process.argv,FPS=30;
const b64=f=>fs.readFileSync(f).toString('base64'),js=f=>JSON.parse(fs.readFileSync(f));
const data=js(B+'/data.json'),fum=js(B+'/fum.json'),seas=js(D+'/gore_seasons.json'),caps=js(D+'/caps.json');
const F={};for(const f of fs.readdirSync(D+'/faces'))F[f.replace('.png','').replace('_',' ')]='data:image/png;base64,'+b64(D+'/faces/'+f);
const gm=fs.readdirSync(D+'/gamr').sort().map(f=>'data:image/jpeg;base64,'+b64(D+'/gamr/'+f));
const ppl=js(D+'/people.json');const CH={x0:128,y0:1370,w:790,h:800};
data.forEach((d,i)=>{d.i=i;d.e=d.y[d.y.length-1];const m=ppl.filter(q=>q.n==d.n&&q.tk==d.e&&q.g==d.y.length);if(m.length!=1)throw new Error('match '+d.n+' '+m.length);d.ph=fs.existsSync(D+'/hs/'+m[0].id+'.png')?m[0].id:null});
const pos=(d,mx,my)=>[CH.x0+d.y.length/mx*CH.w,CH.y0-d.e/my*CH.h];
const secret=d=>d.e>3500;
function relax(list,mx,my,rad,floorV,box){const f=list.map(d=>{const [x,y]=pos(d,mx,my);return{d,tx:x,ty:y,x,y,r:rad(d)}});const fl=CH.y0-floorV/my*CH.h;
 for(let k=0;k<4200;k++){const PU=k<1400?.012:k<2200?.003:0;for(const a of f){a.x+=(a.tx-a.x)*PU;a.y+=(a.ty-a.y)*PU}
  for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i],b=f[j];let dx=b.x-a.x,dy=b.y-a.y,q=Math.hypot(dx,dy)||.01;const m=a.r+b.r+2.5;if(q<m){if(q<.1){dx=Math.cos(i*7+j);dy=Math.sin(i*7+j);q=1}const u=(m-q)/2/q;a.x-=dx*u;a.y-=dy*u;b.x+=dx*u;b.y+=dy*u}}
  for(const a of f){a.y=Math.min(a.y,fl-a.r-4);a.y=Math.max(a.y,box[1]+a.r);a.x=Math.max(box[0]+a.r,Math.min(box[2]-a.r,a.x))}}
 let ov=0;for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(Math.hypot(f[i].x-f[j].x,f[i].y-f[j].y)<f[i].r+f[j].r)ov++;console.log('layout',f.length,'overlaps',ov);
 return f.map(a=>[a.d.i,Math.round(a.x-a.tx),Math.round(a.y-a.ty),Math.round(a.r*10)/10])}
function greedy(list,mx,my,r0,skip){const f=[];for(const d of list){const [x,y]=pos(d,mx,my);if(x>CH.x0+CH.w||y<CH.y0-CH.h+r0||y>CH.y0-r0-1||x<CH.x0+r0||skip(x,y))continue;if(f.every(q=>Math.hypot(q[4]-x,q[5]-y)>2*r0+2))f.push([d.i,0,0,r0,x,y])}return f.map(q=>q.slice(0,4))}
const sd=(d,k)=>((d.i*k)%1),withPh=data.filter(d=>d.ph&&!secret(d));
const t107=data.filter(d=>d.e>1000),t12=data.filter(d=>d.e>2500);
const L107=relax(t107,250,4400,d=>secret(d)?37:d.e>2500?36:d.e>1800?29:25.5,1000,[262,560,1015,1400]);
const L12=relax(t12,250,4400,d=>44,2500,[330,560,1010,1400]);
const LALL=greedy([...withPh].sort((a,b)=>b.e-a.e),250,4500,23,(x,y)=>x>440&&y>1125);
const LHALF=greedy([...withPh].sort((a,b)=>(a.e<=279?0:1)-(b.e<=279?0:1)||b.e-a.e),125,1250,27,(x,y)=>x<760&&x>270&&y<830||(Math.abs(y-(1370-279/1250*800))<28));
console.log('faces: all',LALL.length,'half',LHALF.length);
const need=new Set([...L107,...L12,...LALL,...LHALF].map(q=>q[0])),HS={};for(const i of need)if(data[i].ph&&!secret(data[i]))HS[i]='data:image/png;base64,'+b64(D+'/hs/'+data[i].ph+'.png');
fs.writeFileSync(D+'/used.json',JSON.stringify([...need].map(i=>[data[i].n,data[i].ph,data[i].y.length,data[i].e])));const LAY={L107,L12,LALL,LHALF};data.forEach(d=>{delete d.ph;delete d.e;delete d.i});
const html=`<!DOCTYPE html><meta charset=utf-8><style>@font-face{font-family:A;src:url(data:font/woff2;base64,${b64(B+'/package/files/archivo-latin-standard-italic.woff2')});font-weight:100 900;font-stretch:62% 125%;font-style:italic}
@font-face{font-family:J;src:url(data:font/ttf;base64,${b64(B+'/JetBrainsMono-Bold.ttf')})}body{margin:0;background:#000}canvas{display:block}</style><span style="font:italic 900 20px A">a</span><span style="font:20px J">a</span><canvas id=c width=1080 height=1920></canvas>
<script>
const data=${JSON.stringify(data)},F=${JSON.stringify(F)},X=${JSON.stringify(fum)},SEAS=${JSON.stringify(seas)},CAPS=${JSON.stringify(caps)},HS=${JSON.stringify(HS)},LAY=${JSON.stringify(LAY)},GM=${JSON.stringify(gm)};
const G='#FDCB29',W='#FDFDFD',K='#070707',RED='#FF3B30',cv=document.getElementById('c'),c=cv.getContext('2d');
const cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=cl(x);const s=1.9;return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2)},mix=(a,b,p)=>a+(b-a)*p;
const p=(t,a,d)=>cl((t-a)/d),win=(t,a,b,i=.2,o=.2)=>Math.min(cl((t-a)/i),cl((b-t)/o));
const A=z=>'italic 900 '+z+'px A',J=z=>z+'px J',fmt=v=>Math.round(v).toLocaleString('en-US');
const by=n=>data.filter(d=>d.n==n).sort((a,b)=>b.y.length-a.y.length)[0];
data.forEach((d,i)=>{d.end=d.y.at(-1);d.seed=(i*0.61803)%1});
const TOP=new Set(data.filter(d=>d.end>1000)),T12=new Set(data.filter(d=>d.end>2500)),im={},gi=[];
const TOT=g=>{let s=0;for(const d of data){const k=Math.min(Math.floor(g),d.y.length);if(k>0)s+=d.y[k-1]}return s};
// keyframed value: [time,dur,value]
const key=(ks,t)=>{let v=ks[0][2];for(const [a,d,x] of ks.slice(1))v=mix(v,x,io((t-a)/d));return v};
const CX=[[0,1,125],[2.9,1.6,250],[9.1,.9,125],[16.2,.8,250],[25.3,.8,216],[32.3,.7,235],[41.3,.7,262],[49.8,2.6,248],[52.6,.4,268]];
const CY=[[0,1,2150],[.6,2.2,3000],[2.95,1.6,4500],[9.1,.9,1250],[16.2,.8,4400],[25.3,.8,3900],[32.3,.7,3900],[41.3,.7,4500],[49.8,2.6,4300],[52.6,.4,5000]];
const TAG=[[0,1,0],[10.75,.8,279],[17.7,.8,1000],[23.5,.8,2500],[34.3,1,2968],[43.5,.7,3500],[47.4,.7,3610],[54.1,.8,4113]];
const ZM=[[0,1,1,540,940],[1.0,1.9,1.12,500,960],[2.95,.5,1,540,940],[6.2,1.2,1.28,640,900],[8.2,.8,1.0,540,940],[12.0,1.0,1.75,300,1230],[13.2,2.4,1.75,560,1180],[15.7,.7,1,540,940],
[19.25,.6,1.85,430,1040],[19.9,1.55,1.85,790,800],[21.45,.6,1,540,940],[23.6,.8,1.3,650,800],[25.1,.5,1,540,940],[26.9,.9,1.22,650,860],[28.9,.5,1.6,320,1160],[29.7,1.6,1.32,680,840],[31.6,.7,1,540,940],
[35.3,1.2,1.4,640,860],[37.6,.5,1.55,700,800],[38.5,2.2,1.3,740,720],[41.0,.6,1,540,940],[42.6,1.0,1.18,640,800],[44.9,.6,1,540,940],[46.4,1.0,1.35,620,760],[48.9,.8,1,540,940],[50.2,2.3,1.5,800,700],[52.6,.25,1,540,940],
[55.0,1.4,1.35,700,820],[57.4,.8,1.1,560,940],[59.6,2.2,1.7,300,1200],[62.0,1.1,1.45,760,760],[63.3,.5,1.15,640,880]];
const zk=(t,j)=>{let v=ZM[0][j];for(const q of ZM.slice(1))v=mix(v,q[j],io((t-q[0])/q[1]));return v};
const HITS=[[7.2,10],[10.8,8],[17.75,10],[22.45,14],[29.7,10],[34.4,10],[38.95,20],[41.75,10],[46.0,14],[52.62,30],[54.1,14],[60.2,12],[62.2,10]];
const x0=128,y0=1370,w=790,h=800;
function T(s,x,y,f,col,al='left',a=1){c.globalAlpha=a;c.font=f;c.fillStyle=col;c.textAlign=al;c.fillText(s,x,y);c.globalAlpha=1}
function R(x,y,W_,H,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,W_,H,r);c.fill()}
function head(t,a,b,l1,l2,z=116,z2){const o=win(t,a,b,.08,.16);if(o<=0)return;const s=mix(1.5,1,eo((t-a)/.24))+.012*Math.sin(t*2.6);c.save();c.globalAlpha=o;c.translate(540,360);c.scale(s,s);c.rotate(-.012+.006*Math.sin(t*1.7));
 const fit=(q,zz)=>{c.font=A(zz);const m=c.measureText(q).width;return m>930?zz*930/m:zz};c.textAlign='center';const a1=fit(l1,z),a2=fit(l2,z2||z);
 c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=26;c.font=A(a1);c.fillStyle=W;c.fillText(l1,0,-14);const q=eo((t-a-.12)/.25);c.globalAlpha=o*q;c.font=A(a2);c.fillStyle=G;c.fillText(l2,0,-14+a2*.94+(1-q)*40);c.restore()}
function face(n,x,y,r,col,al=1,pop=1){if(al<=0||pop<=0)return;c.save();c.globalAlpha=al;c.translate(x,y);c.scale(pop,pop);c.shadowColor=col;c.shadowBlur=r*.45;c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#2b2b2b';c.fill();c.shadowBlur=0;c.save();c.clip();const m=im[n];if(m){const H=2*r*1.3,w2=H*m.width/m.height;c.drawImage(m,-w2/2,-r*1.05,w2,H)}else T('?',0,r*.42,A(r*1.25),col,'center');c.restore();c.strokeStyle=col;c.lineWidth=Math.max(4,r*.08);c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.restore()}
function badge(s,x,y,bg,fg,z=30,al=1){c.save();c.globalAlpha=al;c.font=J(z);const m=c.measureText(s).width+z*.9;R(x-m/2,y,m,z*1.6,8,bg);c.fillStyle=fg;c.textAlign='center';c.fillText(s,x,y+z*1.13);c.restore()}
function card(t,a,b,k,num,s,x,y,from=1){const o=win(t,a,b,.12,.18);if(o<=0)return;const q=back((t-a)/.4);c.save();c.globalAlpha=o;c.translate(mix(from*700,0,q),4*Math.sin(t*2));c.font=A(118);const nw=c.measureText(fmt(num[0])).width;c.font=J(28);const sw=Math.max(...s.map(z=>c.measureText(z).width)),kw=c.measureText(k).width+36;c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=30;R(x,y+50,nw+sw+80,136,8,W);c.shadowBlur=0;R(x,y,kw,54,8,G);T(k,x+18,y+38,J(28),K,'left',o);T(fmt(num[1]),x+22,y+160,A(118),K,'left',o);s.forEach((z,i)=>T(z,x+nw+52,y+110+i*38,J(28),K,'left',o));c.restore()}
const hi={},ck={};
function disc(i,r,col){const k=i+'|'+Math.round(r)+'|'+col;if(ck[k])return ck[k];const R0=r*1.35,o=document.createElement('canvas');o.width=o.height=Math.ceil(R0*2+12);const g=o.getContext('2d'),m=o.width/2;g.translate(m,m);g.beginPath();g.arc(0,0,R0,0,7);g.fillStyle='#303030';g.fill();g.save();g.clip();
 const im2=hi[i];if(im2){const H=2*R0*1.3,w2=H*im2.width/im2.height;g.imageSmoothingQuality='high';g.drawImage(im2,-w2/2,-R0*1.05,w2,H)}else{const q=data[i].end>3500;g.textAlign='center';if(q){g.font=A(R0*1.3);g.fillStyle=G;g.fillText('?',-R0*.05,R0*.45)}else{
  // player badge: shoulders + helmet silhouette with the last name on a strip
  g.fillStyle='#8f8f8f';g.beginPath();g.ellipse(0,R0*.78,R0*.86,R0*.55,0,0,7);g.fill();g.beginPath();g.arc(0,-R0*.22,R0*.5,0,7);g.fill();g.fillStyle='#303030';g.beginPath();g.roundRect(-R0*.06,-R0*.26,R0*.62,R0*.3,R0*.08);g.fill();g.strokeStyle='#c9c9c9';g.lineWidth=R0*.06;g.beginPath();g.moveTo(R0*.02,R0*.02);g.lineTo(R0*.56,R0*.02);g.moveTo(R0*.05,R0*.14);g.lineTo(R0*.5,R0*.14);g.stroke();
  g.fillStyle=G;g.fillRect(-R0,R0*.3,R0*2,R0*.44);const ln=data[i].n.split(' ').slice(1).join(' ').toUpperCase();let z=R0*.44;g.font=A(z);const mw=g.measureText(ln).width;if(mw>R0*1.62){z*=R0*1.62/mw;g.font=A(z)}g.fillStyle=K;g.fillText(ln,-R0*.02,R0*.52+z*.36)}}g.restore();g.strokeStyle=col;g.lineWidth=Math.max(3.4,R0*.09);g.beginPath();g.arc(0,0,R0,0,7);g.stroke();return ck[k]=o}
function stamp(i,x,y,r,col,al,pop){if(al<=0||pop<=0)return;const o=disc(i,r,col),z=o.width/1.35*pop;c.globalAlpha=al;c.drawImage(o,x-z/2,y-z/2,z,z);c.globalAlpha=1}
window.draw=t=>{
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=K;c.fillRect(0,0,1080,1920);
 if(t<63.95){
 // camera: drift + shake + punch
 let sh=0;for(const [a,m] of HITS)if(t>=a&&t<a+.45)sh+=m*Math.pow(1-(t-a)/.45,2);
 const pun=1+.012*Math.sin(t*.9)+sh*.0016;c.translate(540+sh*Math.sin(t*71),960+sh*Math.cos(t*83));c.scale(pun,pun);c.translate(-540,-960);
 // moving field
 const off=(t*46)%120;c.strokeStyle='rgba(253,253,253,.075)';c.lineWidth=2;for(let y=-120+off;y<2060;y+=120){c.beginPath();c.moveTo(-40,y);c.lineTo(1120,y);c.stroke()}
 c.strokeStyle='rgba(253,253,253,.10)';c.beginPath();for(let y=-120+off;y<2060;y+=24)for(const x of [352,712]){c.moveTo(x,y);c.lineTo(x+16,y)}c.stroke();
 const gl=c.createRadialGradient(540,1000,50,540,1000,900);gl.addColorStop(0,'rgba(253,203,41,'+(.055+.02*Math.sin(t*1.4))+')');gl.addColorStop(1,'rgba(253,203,41,0)');c.fillStyle=gl;c.fillRect(-40,-40,1160,2000);
 const z=zk(t,2),zx=zk(t,3),zy=zk(t,4),zz=cl((z-1)/.3);c.save();c.translate(mix(zx,540,zz),mix(zy,960,zz));c.scale(z,z);c.translate(-zx,-zy);
 const mx=key(CX,t),my=key(CY,t),px=g=>x0+g/mx*w,py=v=>y0-v/my*h;
 // growth
 const g=t<3.2?mix(52,112,cl(t/3.2)):mix(112,241,io((t-3.2)/3.9));
 // axes
 c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.moveTo(x0,y0-h);c.lineTo(x0,y0);c.lineTo(x0+w,y0);c.stroke();
 if(t>=3)T('TIMES TACKLED',x0,y0-h-20,J(26),W,'left',cl((t-3)/.3));T('GAMES',x0-14,y0+40,J(22),'#cfcfcf','right');
 const st=my<1800?250:1000;for(let v=st;v<=my;v+=st)T(st==250?fmt(v):v/1000+'K',x0-14,py(v)+10,J(26),'#cfcfcf','right');
 const sg=mx<160?25:50;for(let q=sg;q<=mx;q+=sg)T(q,px(q),y0+40,J(26),'#cfcfcf','center');
 c.save();c.beginPath();c.rect(x0-4,y0-h-8,w+170,h+14);c.clip();
 const line=(d,col,lw,lim=999)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(px(0),py(0));const n=Math.min(d.y.length,lim),k=Math.floor(n);for(let i=0;i<k;i++)c.lineTo(px(i+1),py(d.y[i]));if(n>k&&d.y[k]!=null){const f=n-k,b=k?d.y[k-1]:0;c.lineTo(px(k+f),py(mix(b,d.y[k],f)))}c.stroke()};
 const at=(d,n)=>{n=Math.min(n,d.y.length);const k=Math.floor(n),b=k?d.y[k-1]:0;return [px(n),py(k<d.y.length?mix(b,d.y[k],n-k):b)]};
 // band
 const bo=win(t,10.6,16.5,.2,.3);const tv=key(TAG,t);
 if(bo>0){const gr=c.createLinearGradient(x0,0,x0+w,0);gr.addColorStop(0,'rgba(253,203,41,'+.5*bo+')');gr.addColorStop(1,'rgba(253,203,41,'+(.14+.05*Math.sin(t*5))*bo+')');c.fillStyle=gr;c.fillRect(x0,py(tv),w,y0-py(tv))}
 // crowd alpha
 const crowd=key([[0,1,.24],[17.4,.5,.06],[22.2,.4,.045],[49.8,2,.025]],t),dot=key([[0,1,.0],[5.6,1.2,.75],[17.4,.5,.22],[25.3,.5,.14],[49.8,2,.07]],t);
 const a107=win(t,17.5,22.7,.4,.4),a12=win(t,22.3,26,.35,.5);
 const lim=t<7.2?g:999;
 for(const d of data)line(d,'rgba(253,253,253,'+crowd+')',1.8,lim);
 // running sparks so the chart never sits still
 for(const d of data){if(d.seed>.42||d.y.length<30)continue;const n=((t*.16+d.seed*7)%1)*Math.min(d.y.length,lim);const [a,b]=at(d,n);c.fillStyle='rgba(253,203,41,'+(crowd>.1?.75:.32)+')';c.fillRect(a-2,b-2,4.5,4.5)}

 if(dot>0)for(const d of data){const inb=bo>0&&d.end<=tv;c.fillStyle=inb?G:'rgba(253,253,253,'+dot+')';c.beginPath();c.arc(px(d.y.length),py(d.end),inb?4.6:3.1,0,7);c.fill()}
 if(a107>0){let i=0;for(const d of TOP){line(d,'rgba(253,253,253,'+.62*a107+')',2.6,999*0+d.y.length*eo((t-17.55-d.seed*.35)/.6));}}
 if(a12>0){let i=0;for(const d of T12){const q=eo((t-22.4-(i++)*.07)/.7);line(d,'rgba(253,253,253,'+a12+')',5,d.y.length*q);}}
 c.restore();
 const crew=(L,al,col,popf,lead)=>{if(al<=0)return;for(const [i,dx,dy,r] of L){const d=data[i],X0=px(d.y.length),Y0=py(d.end);if(X0>x0+w+90||Y0<y0-h-30)continue;const pp=popf(d);if(pp<=0)continue;const b=2.2*Math.sin(t*3+i),x=X0+dx*Math.min(1,pp),y=Y0+dy*Math.min(1,pp)+b;if(lead&&Math.hypot(dx,dy)>r){c.globalAlpha=al*.55;c.strokeStyle=G;c.lineWidth=1.6;c.beginPath();c.moveTo(X0,Y0);c.lineTo(x,y);c.stroke();c.globalAlpha=1}}
  for(const [i,dx,dy,r] of L){const d=data[i],X0=px(d.y.length),Y0=py(d.end);if(X0>x0+w+90||Y0<y0-h-30)continue;const pp=popf(d),b=2.2*Math.sin(t*3+i),sp=1+.16*Math.pow(Math.max(0,Math.sin(t*2.2-X0*.012)),10);stamp(i,X0+dx*Math.min(1,pp),Y0+dy*Math.min(1,pp)+b,r,typeof col=='function'?col(d):col,al,pp*sp)}};
 {const al=t<9.4?win(t,4.55,9.35,.4,.3):0;if(al>0)for(const [i,,,r] of LAY.LALL){const d=data[i],n=Math.min(d.y.length,g*(.55+.45*cl((t-5)/1.6))),[a,b]=at(d,n),run=n<d.y.length;stamp(i,a,b+(run?5*Math.sin(t*22+i):2.5*Math.sin(t*3+i)),r,W,al,1+.16*Math.pow(Math.max(0,Math.sin(t*2.2-a*.012)),10))}}
 crew(LAY.LHALF,win(t,9.7,16.5,.2,.3),d=>d.end<=279?G:'#9b9b9b',d=>d.end<=279?back((t-10.95-d.seed*.7)/.3):back((t-9.75-d.seed*.5)/.3));

 if(t>17.45&&t<25.8){const m12=new Map(LAY.L12.map(q=>[q[0],q])),J2=[...LAY.L107].sort((a,b)=>data[a[0]].end-data[b[0]].end),ZL=t<18.9?1:0;
  const pass=big=>J2.forEach(([i,dx,dy,r],o)=>{const d=data[i],top=m12.get(i);if(!!top!==big)return;const s=17.55+o*.0102,q=cl((t-s)/.55);if(q<=0)return;const L=eo((t-s-.42)/.38),[a,b]=at(d,d.y.length*io(q));
   let x=a+dx*L,y=b+dy*L+(q<1?6*Math.sin(t*26+i):2.2*Math.sin(t*3+i)),rr=r,al=1,rot=0,pp=back((t-s)/.2)*(1+.22*Math.pow(Math.max(0,Math.sin((t-19.2)*2.6-x*.007)),14)*(t>19.2&&t<21.9?1:0));
   if(!top){const u=t-22.15-d.seed*.42;if(u>0){x+=(d.seed-.5)*560*u;y+=-260*u+2300*u*u;rot=(d.seed-.5)*16*u;al=cl((1700-y)/200)}}
   else{const e=io((t-22.35-o%12*.035)/.6);x=mix(x,px(d.y.length)+top[1],e);y=mix(y,py(d.end)+top[2]+3*Math.sin(t*3.4+i),e);rr=mix(r,top[3],e);al=cl((25.75-t)/.25);if(e>0)pp=1+.1*Math.pow(Math.max(0,Math.sin(t*5-o*.55)),8)}
   if(al<=0)return;const R1=top&&t>22.35?top[3]:r;c.save();c.translate(x,y);c.rotate(rot);stamp(i,0,0,R1,top?G:W,al,pp*rr/R1);c.restore()});pass(false);pass(true)}

 // threshold trail + tag
 [[1000,18.5],[2500,24.3],[3500,44.2]].forEach(([v,a])=>{if(t>a+.0&&v<my){c.setLineDash([12,10]);c.lineDashOffset=-t*30;const on=Math.abs(tv-v)<2;c.strokeStyle='rgba(253,203,41,'+(on?1:.28)+')';c.lineWidth=on?3.5:2;c.beginPath();c.moveTo(x0,py(v));c.lineTo(x0+w*(on?eo((t-a)/.4):1),py(v));c.stroke();c.setLineDash([])}});
 if(t>10.6){const v=fmt(tv);c.font=J(30);const m=c.measureText(v).width+26;R(x0+4,py(tv)-26,m,52,8,G);T(v,x0+4+m/2,py(tv)+11,J(30),K,'center')}
 const hero=(n,a,b,d,col,lw=9)=>{const o=win(t,a,b,.05,.3);if(o<=0)return null;const L=by(n),q=io((t-a)/d);c.save();c.globalAlpha=o;c.shadowColor=col;c.shadowBlur=18;line(L,col,lw,L.y.length*q);c.restore();const [x,y]=at(L,L.y.length*q);
  const cq=((t*.45)%1)*L.y.length*q,[u,v]=at(L,cq);c.globalAlpha=o;c.fillStyle='#fff';c.beginPath();c.arc(u,v,7,0,7);c.fill();c.globalAlpha=1;return{x,y,o,q,L}};
 // opening: faces ride the tips
 if(t<6.4){const N=['LaDainian Tomlinson','Marshawn Lynch','Christian McCaffrey','Adrian Peterson','Saquon Barkley','Frank Gore','Matt Forte','Derrick Henry'];const o=cl((5.2-t)/.5);
  N.forEach((n,i)=>{const L=by(n),gg=Math.min(L.y.length,g*(1-.098*i));line(L,'rgba(253,203,41,'+.8*o+')',4,gg);const [x,y]=at(L,gg);face(n,x+(i%2?34:-24),y-6+5*Math.sin(t*6+i),50-i*1.5,i%3?W:G,o)})}
 // fumble pair
 [['Ricky Williams',25.55,W,96,62,52],['Adrian Peterson',26.45,G,78,-66,50]].forEach(([n,a,col,dx,dy,tot])=>{const z=hero(n,a,32.6,.95,col);if(!z)return;
  const f=X[n],k=Math.floor(f.length*cl((t-29.66)/1.75));for(let i=0;i<k;i++){const [x,y]=at(z.L,f[i]),r=9*mix(3,1,eo((t-29.66-i*1.75/f.length)/.2));c.globalAlpha=z.o;c.strokeStyle=RED;c.lineWidth=5;c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y+r);c.moveTo(x+r,y-r);c.lineTo(x-r,y+r);c.stroke();c.globalAlpha=1}
  face(n,z.x+dx,z.y+dy,72,col,z.o,back((t-a-.15)/.35));if(k)badge(k+' FUMBLES',z.x+dx-14,z.y+dy+80,RED,W,27,z.o)});
 if(t>29.6&&t<32.4){c.globalAlpha=win(t,29.6,32.4);T('✕',620,y0-60,'900 40px sans-serif',RED);T('= FUMBLE',664,y0-62,J(30),W);c.globalAlpha=1}
 // Henry
 {const z=hero('Derrick Henry',33.0,41.6,1.1,G,10);if(z){
  const e=cl((t-38.0)/3.3);if(e>0){c.save();c.globalAlpha=z.o;c.setLineDash([16,13]);c.lineDashOffset=-t*70;c.strokeStyle=G;c.lineWidth=7;const X2=mix(z.x,px(228),eo(e)),Y2=mix(z.y,py(3830),eo(e));c.beginPath();c.moveTo(z.x,z.y);c.lineTo(X2,Y2);c.stroke();c.setLineDash([]);c.fillStyle=G;c.translate(X2,Y2);c.rotate(Math.atan2(py(3830)-z.y,px(228)-z.x));c.beginPath();c.moveTo(24,0);c.lineTo(-12,-18);c.lineTo(-12,18);c.fill();c.restore()}
  const pu=1+.05*Math.max(0,Math.sin(t*7))*(t>38?1:0);face('Derrick Henry',z.x+70,z.y+130,104,G,z.o,back((t-33.2)/.4)*pu);badge('2,968 TACKLES',z.x+62,z.y+246,G,K,30,z.o*cl((t-34.9)/.2))}}
 // final two as mystery, then LT, then Gore
 [['LaDainian Tomlinson',41.8,46.0],['Frank Gore',42.0,52.62]].forEach(([n,a,b],i)=>{const z=hero(n,a,b+.05,.9,i&&t>46?'#8d8d8d':W,8);if(!z)return;const an=t>50?1+.12*Math.sin(t*11):1;face('?',z.x+(i?46:-70),z.y-(i?56:30),i?66:60,i&&t>46&&t<49.8?'#8d8d8d':G,1,back((t-a-.5)/.35)*an)});
 {const z=hero('LaDainian Tomlinson',45.95,63.95,.05,t>49.8?'#7a7a7a':W,t>49.8?6:10);if(z)face('LaDainian Tomlinson',z.x-84,z.y-52+(t>49.8?6:0),t>49.8?56:100,t>49.8?'#8d8d8d':G,t>49.8?.75:1,back((t-45.95)/.35))}
 if(t>49.9&&t<52.62){const v=c.createRadialGradient(870,620,60,870,620,1000);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+.78*io((t-49.9)/2.4)+')');c.fillStyle=v;c.fillRect(-60,-60,1200,2040)}
 {const z=hero('Frank Gore',52.62,63.95,.001,G,12);if(z){
  if(t>62.1)SEAS.forEach((q,i)=>{const s=back((t-62.15-i*.055)/.2);if(s<=0)return;const [x,y]=at(z.L,q);c.fillStyle=K;c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.arc(x,y,11*s,0,7);c.fill();c.stroke()});
  face('Frank Gore',z.x-14,z.y+20,118,G,1,mix(2.6,1,eo((t-52.62)/.3))*(1+.02*Math.sin(t*4)))}}
 c.restore();
 if(z>1.01){const q=cl((z-1)/.25);let v=c.createLinearGradient(0,470,0,600);v.addColorStop(0,'rgba(7,7,7,'+q+')');v.addColorStop(1,'rgba(7,7,7,0)');c.fillStyle=v;c.fillRect(-60,-60,1200,660);v=c.createLinearGradient(0,1370,0,1450);v.addColorStop(0,'rgba(7,7,7,0)');v.addColorStop(1,'rgba(7,7,7,'+q+')');c.fillStyle=v;c.fillRect(-60,1370,1200,650)}
 // cards
 card(t,10.85,16.35,'HALF OF ALL 589 RBs',[279,Math.min(279,279*eo((t-10.8)/.8))],['tackles or fewer','WHOLE CAREER'],300,600);
 card(t,54.05,62.15,'FRANK GORE',[4113,4113*eo((t-54.05)/.9)],[t<57.75?'tackles':'tackles in',t<57.75?'since 1999':'240 GAMES'],300,1130);
 // big counter
 {const o=win(t,-1,9.15,.1,.2);if(o>0){const v=t<7.2?TOT(g):321830,s=t>7.2?1+.16*(1-eo((t-7.2)/.4)):1;c.save();c.translate(920,1262);c.scale(s,s);{const q=c.createRadialGradient(-240,-20,20,-240,-20,330);q.addColorStop(0,'rgba(7,7,7,'+.92*o+')');q.addColorStop(.6,'rgba(7,7,7,'+.7*o+')');q.addColorStop(1,'rgba(7,7,7,0)');c.fillStyle=q;c.save();c.scale(1,.42);c.fillRect(-620,-400,760,760);c.restore()}T(fmt(v),0,0,A(100),G,'right',o);T('TACKLES COUNTED',0,46,J(29),W,'right',o);c.restore()}}
 // headlines
 {const o=cl((3.25-t)/.15);if(o>0){c.save();c.globalAlpha=o;c.translate(540,360);const s=1+.02*Math.sin(t*2.4+1);c.scale(s,s);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=26;c.textAlign='center';c.font=A(190);c.fillStyle=G;c.fillText('TACKLED',0,0);c.font=A(118);c.fillStyle=W;c.fillText('THE MOST',0,112);c.restore()}}
 head(t,3.3,9.15,'EVERY TACKLE','SINCE 1999');head(t,9.3,16.3,'HALF OF THEM','279 OR FEWER');head(t,17.35,22.1,'ONLY '+Math.max(1,Math.min(107,Math.floor((t-17.55-.3)/.0102)+1)),'PAST 1,000');head(t,22.35,25.5,'JUST 12','PAST 2,500');
 head(t,25.6,29.5,'RICKY WILLIAMS','& ADRIAN PETERSON');head(t,29.65,32.4,'50+ FUMBLES','EACH');head(t,32.95,37.9,'DERRICK','HENRY',150);head(t,38.0,38.93,'AND HE’S','STILL PLAYING');head(t,38.95,41.35,'YES.','STILL PLAYING.',170,118);
 head(t,41.6,45.85,'ONLY 2','PAST 3,500');head(t,45.95,49.75,'LADAINIAN','TOMLINSON');head(t,49.85,52.6,'TACKLED THE','MOST?');head(t,52.62,59.8,'FRANK','GORE',150);head(t,59.95,62.1,'17 TACKLES','A GAME');head(t,62.15,63.95,'FOR 16','SEASONS',150);
 T('Source: nflverse play-by-play · regular season thru Dec 21, 2026',540,1600,J(21),'#a8a8a8','center');T('RBs who entered the NFL 1999+ · 10+ games',540,1630,J(21),'#a8a8a8','center');
 // flashes
 for(const [a,m] of [[7.2,.25],[38.95,.4],[52.62,.7]])if(t>=a&&t<a+.28){c.fillStyle='rgba(255,245,210,'+m*(1-(t-a)/.28)+')';c.fillRect(-60,-60,1200,2040)}
 }else{ // follow + which position next
 const u=t-63.95,sh=16*Math.pow(1-cl(u/.4),2)+12*Math.pow(1-cl((u-.62)/.3),2)*(u>.62?1:0)+22*Math.pow(1-cl((u-2.8)/.4),2)*(u>2.8?1:0);c.translate(sh*Math.sin(t*71),sh*Math.cos(t*83));
 // stream of all 107 faces
 const ids=LAY.L107.map(q=>q[0]),rows=12;c.save();c.translate(540,960);c.rotate(-.12);c.scale(1.18,1.18);c.translate(-540,-960);
 for(let k=0;k<rows;k++){const dir=k%2?1:-1,sp=(150+k%3*50),W0=9*152;for(let j=0;j<9;j++){const i=ids[(k*9+j)%ids.length],x=(((j*152+dir*u*sp+k*61)%W0)+W0)%W0-110;stamp(i,x,70+k*158,50,'#8a6f1c',.5*cl(u/.2),1)}}c.restore();
 let v=c.createLinearGradient(0,0,0,1920);v.addColorStop(0,'rgba(7,7,7,.55)');v.addColorStop(.18,'rgba(7,7,7,.86)');v.addColorStop(.8,'rgba(7,7,7,.88)');v.addColorStop(1,'rgba(7,7,7,.6)');c.fillStyle=v;c.fillRect(-60,-60,1200,2040);
 // follow button gets tapped
 {const pr=u>.42?1-.1*Math.sin(cl((u-.42)/.26)*Math.PI):1,on=u>.62,q=back(u/.3)*pr*(1+.018*Math.sin(t*8));c.save();c.translate(540,395);c.scale(q,q);c.shadowColor=on?'rgba(253,203,41,.8)':'rgba(0,0,0,.8)';c.shadowBlur=on?60:30;R(-385,-98,770,196,46,on?W:G);c.shadowBlur=0;T(on?'FOLLOWING':'FOLLOW',on?-52:0,on?32:42,A(on?84:128),K,'center');if(on){c.strokeStyle='#1DB954';c.lineWidth=17;c.lineCap='round';c.lineJoin='round';const e=eo((u-.66)/.25);c.beginPath();c.moveTo(270,2);c.lineTo(294,28);if(e>.3)c.lineTo(mix(294,340,(e-.3)/.7),mix(28,-34,(e-.3)/.7));c.stroke()}c.restore();
  if(u<1.0){const m=u<.42?eo(u/.42):1,fx=mix(1010,720,m)+Math.max(0,u-.7)*900,fy=mix(900,468,m)+Math.max(0,u-.7)*1300;c.save();c.translate(fx,fy);c.rotate(-.35);c.fillStyle=W;c.strokeStyle=K;c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(0,118);c.lineTo(29,92);c.lineTo(50,140);c.lineTo(74,130);c.lineTo(53,83);c.lineTo(92,81);c.closePath();c.fill();c.stroke();c.restore()}
  if(on){const e=eo((u-.62)/.5);c.strokeStyle='rgba(253,203,41,'+(1-e)+')';c.lineWidth=10;c.beginPath();c.roundRect(540-385-e*90,395-98-e*90,770+e*180,196+e*180,46+e*60);c.stroke()}}
 // position reel
 {const q=back((u-.95)/.35);if(q>0){const P=['QB','WR','TE','LB','CB','DE','S','OL'],stop=2.8,h1=250;c.save();c.translate(540,905);c.scale(q,q);T('WHICH POSITION',0,-262,A(96),W,'center');c.shadowColor='rgba(253,203,41,.55)';c.shadowBlur=50;R(-330,-205,660,410,34,'#0d0d0d');c.shadowBlur=0;c.save();c.beginPath();c.roundRect(-330,-205,660,410,34);c.clip();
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
(async()=>{await document.fonts.load('italic 900 80px A');await document.fonts.load('30px J');const L=async s=>{const i=new Image();i.src=s;await i.decode();return i};for(const n in F)im[n]=await L(F[n]);for(const k in HS)hi[k]=await L(HS[k]);for(const s of GM)gi.push(await L(s));draw(0);document.title='ok'})().catch(e=>document.title='ERR '+e);
</script>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));fs.writeFileSync(D+'/_p'+process.pid+'.html',html);await p.goto('file://'+D+'/_p'+process.pid+'.html');await p.waitForFunction(()=>document.title,{timeout:60000});const ti=await p.title();if(ti!='ok')console.log(ti);
const shot=t=>p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.94).slice(23)},t);
if(mode=='stills'){let i=0;for(const t of a1.split(','))fs.writeFileSync(D+'/st'+String(i++).padStart(2,'0')+'.jpg',Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 for(let f=+a1;f<+a2;f++){if(!ff.stdin.write(Buffer.from(await shot(f/FPS),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();fs.unlinkSync(D+'/_p'+process.pid+'.html')})();
