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
 for(let k=0;k<2500;k++){for(const a of f){a.x+=(a.tx-a.x)*.012;a.y+=(a.ty-a.y)*.012}
  for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i],b=f[j];let dx=b.x-a.x,dy=b.y-a.y,q=Math.hypot(dx,dy)||.01;const m=a.r+b.r+3;if(q<m){if(q<.1){dx=Math.cos(i*7+j);dy=Math.sin(i*7+j);q=1}const u=(m-q)/2/q;a.x-=dx*u;a.y-=dy*u;b.x+=dx*u;b.y+=dy*u}}
  for(const a of f){a.y=Math.min(a.y,fl-a.r-4);a.y=Math.max(a.y,box[1]+a.r);a.x=Math.max(box[0]+a.r,Math.min(box[2]-a.r,a.x))}}
 let ov=0;for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(Math.hypot(f[i].x-f[j].x,f[i].y-f[j].y)<f[i].r+f[j].r-4)ov++;console.log('layout',f.length,'overlaps',ov);
 return f.map(a=>[a.d.i,Math.round(a.x-a.tx),Math.round(a.y-a.ty),Math.round(a.r*10)/10])}
function greedy(list,mx,my,r0,skip){const f=[];for(const d of list){const [x,y]=pos(d,mx,my);if(x>CH.x0+CH.w||y<CH.y0-CH.h+r0||y>CH.y0-r0-1||x<CH.x0+r0||skip(x,y))continue;if(f.every(q=>Math.hypot(q[4]-x,q[5]-y)>2*r0+2))f.push([d.i,0,0,r0,x,y])}return f.map(q=>q.slice(0,4))}
const sd=(d,k)=>((d.i*k)%1),withPh=data.filter(d=>d.ph&&!secret(d));
const t107=data.filter(d=>d.e>1000),t12=data.filter(d=>d.e>2500);
const L107=relax(t107,250,4400,d=>secret(d)?33:d.e>2500?31:d.e>1800?24.5:20,1000,[215,575,1000,1400]);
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
 const im2=hi[i];if(im2){const H=2*R0*1.3,w2=H*im2.width/im2.height;g.imageSmoothingQuality='high';g.drawImage(im2,-w2/2,-R0*1.05,w2,H)}else{const q=data[i].end>3500,tx=q?'?':data[i].n.split(' ').map(z=>z[0]).join('');g.font=A(R0*(q?1.3:.95));g.fillStyle=q?G:W;g.textAlign='center';g.fillText(tx,-R0*.05,R0*(q?.45:.34))}g.restore();g.strokeStyle=col;g.lineWidth=Math.max(3.4,R0*.09);g.beginPath();g.arc(0,0,R0,0,7);g.stroke();return ck[k]=o}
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
 crew(LAY.LALL,t<9.4?win(t,3.4,9.35,.01,.3):0,W,d=>back((g-d.y.length)/10)*cl((t-4.7)/.5));
 crew(LAY.LHALF,win(t,9.7,16.5,.2,.3),d=>d.end<=279?G:'#9b9b9b',d=>d.end<=279?back((t-10.95-d.seed*.7)/.3):back((t-9.75-d.seed*.5)/.3));
 crew(LAY.L107,win(t,17.5,22.55,.2,.25),d=>d.end>2500?G:W,d=>back((t-17.75-d.seed*.55)/.32),1);
 {const J2=[...T12];crew(LAY.L12,win(t,22.3,25.75,.15,.25),G,d=>back((t-22.45-J2.indexOf(d)*.07-.35)/.32),1)}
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
 // cards
 card(t,10.85,16.35,'HALF OF ALL 589 RBs',[279,Math.min(279,279*eo((t-10.8)/.8))],['tackles or fewer','WHOLE CAREER'],300,600);
 card(t,54.05,62.15,'FRANK GORE',[4113,4113*eo((t-54.05)/.9)],[t<57.75?'tackles':'tackles in',t<57.75?'since 1999':'240 GAMES'],300,1130);
 // big counter
 {const o=win(t,-1,9.15,.1,.2);if(o>0){const v=t<7.2?TOT(g):321830,s=t>7.2?1+.16*(1-eo((t-7.2)/.4)):1;c.save();c.translate(920,1262);c.scale(s,s);T(fmt(v),0,0,A(100),G,'right',o);T('TACKLES COUNTED',0,46,J(29),W,'right',o);c.restore()}}
 // headlines
 {const o=cl((3.25-t)/.15);if(o>0){c.save();c.globalAlpha=o;c.translate(540,360);const s=1+.02*Math.sin(t*2.4+1);c.scale(s,s);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=26;c.textAlign='center';c.font=A(190);c.fillStyle=G;c.fillText('TACKLED',0,0);c.font=A(118);c.fillStyle=W;c.fillText('THE MOST',0,112);c.restore()}}
 head(t,3.3,9.15,'EVERY TACKLE','SINCE 1999');head(t,9.3,16.3,'HALF OF THEM','279 OR FEWER');head(t,17.35,22.1,'ONLY 107','PAST 1,000');head(t,22.35,25.5,'JUST 12','PAST 2,500');
 head(t,25.6,29.5,'RICKY WILLIAMS','& ADRIAN PETERSON');head(t,29.65,32.4,'50+ FUMBLES','EACH');head(t,32.95,37.9,'DERRICK','HENRY',150);head(t,38.0,38.93,'AND HE’S','STILL PLAYING');head(t,38.95,41.35,'YES.','STILL PLAYING.',170,118);
 head(t,41.6,45.85,'ONLY 2','PAST 3,500');head(t,45.95,49.75,'LADAINIAN','TOMLINSON');head(t,49.85,52.6,'TACKLED THE','MOST?');head(t,52.62,59.8,'FRANK','GORE',150);head(t,59.95,62.1,'17 TACKLES','A GAME');head(t,62.15,63.95,'FOR 16','SEASONS',150);
 T('Source: nflverse play-by-play · regular season thru Dec 21, 2026',540,1600,J(21),'#a8a8a8','center');T('RBs who entered the NFL 1999+ · 10+ games',540,1630,J(21),'#a8a8a8','center');
 // flashes
 for(const [a,m] of [[7.2,.25],[38.95,.4],[52.62,.7]])if(t>=a&&t<a+.28){c.fillStyle='rgba(255,245,210,'+m*(1-(t-a)/.28)+')';c.fillRect(-60,-60,1200,2040)}
 }else{ // GAMR
 const u=t-63.95,k=Math.min(GM.length-1,Math.floor(u*30*.86)),s=1+.012*u+.12*(1-eo(u/.3));c.translate(540,960);c.scale(s,s);c.drawImage(gi[k],-540,-960,1080,1920);c.setTransform(1,0,0,1,0,0);
 const q=(t-66.45)/.35;if(q>0){const z=back(q)*(1+.02*Math.sin(t*9));c.save();c.translate(540,345);c.scale(z,z);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=40;R(-400,-82,800,164,30,W);c.shadowBlur=0;c.font=A(74);c.textAlign='left';c.fillStyle=K;const n=Math.floor(cl((t-66.75)/.4)*4+.01);c.fillText('COMMENT',-362,27);R(82,-58,284,116,16,K);c.fillStyle=G;c.fillText('GAMR'.slice(0,n)+(n<4?'|':''),104,27);c.restore()}
 if(u<.2){c.fillStyle='rgba(255,245,210,'+.8*(1-u/.2)+')';c.fillRect(0,0,1080,1920)}}
 // captions
 const cp=CAPS.find(q=>t>=q.s&&t<q.e);if(cp&&t<66.4){c.setTransform(1,0,0,1,0,0);const z=mix(.86,1,back((t-cp.s)/.16)),fs=66;c.font=A(fs);const sp=c.measureText(' ').width*1.05,ws=cp.w.map(q=>c.measureText(q.t).width),tw=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);c.save();c.translate(540,t>63.95?915:1492);c.scale(z,z);R(-tw/2-28,-54,tw+56,96,16,'rgba(18,18,18,.94)');let x=-tw/2;cp.w.forEach((q,i)=>{T(q.t,x,24,A(fs),q.k?G:W,'left',t>=q.s-.04?1:.42);x+=ws[i]+sp});c.restore()}
};
(async()=>{await document.fonts.load('italic 900 80px A');await document.fonts.load('30px J');const L=async s=>{const i=new Image();i.src=s;await i.decode();return i};for(const n in F)im[n]=await L(F[n]);for(const k in HS)hi[k]=await L(HS[k]);for(const s of GM)gi.push(await L(s));draw(0);document.title='ok'})().catch(e=>document.title='ERR '+e);
</script>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));fs.writeFileSync(D+'/_p'+process.pid+'.html',html);await p.goto('file://'+D+'/_p'+process.pid+'.html');await p.waitForFunction(()=>document.title,{timeout:60000});const ti=await p.title();if(ti!='ok')console.log(ti);
const shot=t=>p.evaluate(t=>{draw(t);return cv.toDataURL('image/jpeg',.94).slice(23)},t);
if(mode=='stills'){let i=0;for(const t of a1.split(','))fs.writeFileSync(D+'/st'+String(i++).padStart(2,'0')+'.jpg',Buffer.from(await shot(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 for(let f=+a1;f<+a2;f++){if(!ff.stdin.write(Buffer.from(await shot(f/FPS),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();fs.unlinkSync(D+'/_p'+process.pid+'.html')})();
