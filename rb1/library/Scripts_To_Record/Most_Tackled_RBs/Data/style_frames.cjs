const {chromium}=require('playwright'),fs=require('fs');const B=process.argv[2];
const b64=f=>fs.readFileSync(B+'/'+f).toString('base64');
const data=JSON.parse(fs.readFileSync(B+'/data.json')),faces=JSON.parse(fs.readFileSync(B+'/faces.json')),fum=JSON.parse(fs.readFileSync(B+'/fum.json'));
for(const [n,f] of [['LaDainian Tomlinson','e2553.png'],['Adrian Peterson','e10452.png'],['Ricky Williams','e1756.png']]){ if(fs.existsSync(B+'/'+f)&&fs.statSync(B+'/'+f).size>5000&&b64(f).startsWith('iVBOR')) faces[n]='data:image/png;base64,'+b64(f); else delete faces[n];}
const html=`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${b64('package/files/archivo-latin-standard-italic.woff2')});font-weight:100 900;font-stretch:62% 125%;font-style:italic}
@font-face{font-family:J;src:url(data:font/ttf;base64,${b64('JetBrainsMono-Bold.ttf')})}body{margin:0;background:#070707}canvas{display:block}</style><span style="font:italic 900 20px A">a</span><span style="font:20px J">a</span><canvas id=c width=3300 height=3960></canvas>
<script>
const data=${JSON.stringify(data)},F=${JSON.stringify(faces)},X=${JSON.stringify(fum)};
const G='#FDCB29',W='#FDFDFD',K='#070707',c=document.getElementById('c').getContext('2d');
const by=n=>data.filter(d=>d.n==n).sort((a,b)=>b.y.length-a.y.length)[0];
(async()=>{await document.fonts.load('italic 900 80px A');await document.fonts.load('30px J');await document.fonts.ready;
const im={};for(const n in F){const i=new Image();i.src=F[n];await i.decode();im[n]=i}
function T(s,x,y,f,col,al='left'){c.font=f;c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y)}
const A=z=>'italic 900 '+z+'px A',J=z=>z+'px J';
function R(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function frame(i,o){c.save();c.translate((i%3)*1100+10,Math.floor(i/3)*1980+30);c.beginPath();c.rect(0,0,1080,1920);c.clip();
 c.fillStyle=K;c.fillRect(0,0,1080,1920);
 c.strokeStyle='rgba(253,253,253,.07)';c.lineWidth=2;for(let y=60;y<1920;y+=120){c.beginPath();c.moveTo(0,y);c.lineTo(1080,y);c.stroke()} // yard lines
 for(let y=60;y<1920;y+=24){for(const x of [350,710]){c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y);c.stroke()}}
 const x0=130,y0=1380,mx=o.mx||260,my=o.my||4500,w=800,h=o.h||800,px=g=>x0+g/mx*w,py=v=>y0-v/my*h;
 c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.moveTo(x0,y0-h);c.lineTo(x0,y0);c.lineTo(x0+w,y0);c.stroke();
 T('TIMES TACKLED',x0,y0-h-24,J(26),W);
 for(let v=1000;v<=my;v+=1000)T(v/1000+'K',x0-14,py(v)+10,J(26),'#bbb','right');
 for(let g=50;g<=mx;g+=50)T(g,px(g),y0+38,J(26),'#bbb','center');T('GAMES',x0-14,y0+38,J(20),'#bbb','right');
 const L=(d,col,lw,lim=999)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(px(0),py(0));d.y.slice(0,lim).forEach((v,k)=>c.lineTo(px(k+1),py(v)));c.stroke()};
 const E=(d,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(px(d.y.length),py(d.y.at(-1)),r,0,7);c.fill()};
 c.save();if(o.band){c.beginPath();c.rect(x0,y0-h,w+4,h+4);c.clip()}
 if(o.band){const gr=c.createLinearGradient(0,0,1080,0);gr.addColorStop(0,'rgba(253,203,41,.5)');gr.addColorStop(1,'rgba(253,203,41,.12)');c.fillStyle=gr;c.fillRect(x0,py(o.band),w,y0-py(o.band))}
 data.forEach(d=>{L(d,'rgba(253,253,253,'+(o.dim??.2)+')',1.6,o.lim);if(!o.lim)E(d,o.band&&d.y.at(-1)<=o.band?G:'rgba(253,253,253,'+(o.dot??.7)+')',o.band?3.5:3)});
 c.restore();(o.th||[]).forEach(v=>{c.setLineDash([12,9]);c.strokeStyle=G;c.lineWidth=3;c.beginPath();c.moveTo(x0,py(v));c.lineTo(x0+w,py(v));c.stroke();c.setLineDash([]);R(x0+6,py(v)-24,118,48,8,G);T(v.toLocaleString(),x0+65,py(v)+10,J(28),K,'center')});
 if(o.above)data.filter(d=>d.y.at(-1)>o.above).forEach(d=>{L(d,W,4);E(d,G,7)});
 (o.hero||[]).forEach(q=>{const d=by(q.n);L(d,q.c||G,9);
  if(q.x)X[q.n].forEach(g=>{const a=px(g),b=py(d.y[g-1]);c.strokeStyle='#FF3B30';c.lineWidth=5;c.beginPath();c.moveTo(a-9,b-9);c.lineTo(a+9,b+9);c.moveTo(a+9,b-9);c.lineTo(a-9,b+9);c.stroke()});
  const a=px(d.y.length)+(q.dx??70),b=py(d.y.at(-1))+(q.dy??-20),r=q.r||58;
  c.save();c.beginPath();c.arc(a,b,r,0,7);c.fillStyle='#262626';c.fill();c.clip();const m=im[q.n];if(m){const k=['Frank Gore','Derrick Henry'].includes(q.n)?1.95:1.75,H=2*r*k*.8,WW=H*m.width/m.height;c.drawImage(m,a-WW/2,b-r-H*.02,WW,H)}else T(q.n.split(' ').map(s=>s[0]).join(''),a,b+16,A(46),W,'center');c.restore();
  c.strokeStyle=q.c||G;c.lineWidth=5;c.beginPath();c.arc(a,b,r,0,7);c.stroke();
  if(q.tag){c.font=J(24);const t=c.measureText(q.tag).width+24;R(a-t/2,b+r+6,t,38,7,q.tc||'#FF3B30');T(q.tag,a,b+r+33,J(24),q.tc?K:W,'center')}});
 if(o.card){const [k,n,s]=o.card,x=o.cx??400,y=o.cy??1130;c.font=J(28);R(x,y,c.measureText(k).width+36,50,6,G);T(k,x+18,y+36,J(28),K);R(x,y+50,570,130,6,W);c.font=A(112);const nw=c.measureText(n).width;T(n,x+22,y+156,A(112),K);T(s[0],x+nw+46,y+106,J(25),K);T(s[1],x+nw+46,y+142,J(25),K)}
 if(o.title){T('TACKLED',540,300,A(196),G,'center');T('THE MOST',540,410,A(112),W,'center');T('Every RB to enter the NFL since 1999',540,468,J(29),'#ccc','center')}
 if(o.count){T(o.count,930,1270,A(92),G,'right');T('TACKLES COUNTED',930,1314,J(27),W,'right')}
 if(o.top){T(o.top[0],540,330,A(o.ts||110),W,'center');T(o.top[1],540,440,A(o.ts||110),G,'center')}
 c.font=A(56);const a=o.cap[0]+' ',ww=c.measureText(a+o.cap[1]).width,wa=c.measureText(a).width;R(540-ww/2-28,1470,ww+56,88,14,'#1d1d1d');T(a,540-ww/2,1532,A(56),W);T(o.cap[1],540-ww/2+wa,1532,A(56),G);
 T('Source: nflverse play-by-play, regular season thru Dec 21, 2026',540,1625,J(22),'#999','center');T('RB1',540,1680,A(38),G,'center');c.strokeStyle='#444';c.lineWidth=6;c.strokeRect(0,0,1080,1920);c.restore()}
frame(0,{title:1,h:680,lim:95,count:'${process.argv[3]}',cap:['been tackled','the most?']});
frame(1,{band:279,mx:130,my:1500,dim:.13,card:['HALF OF ALL RBs','279',['career tackles','or fewer']],cx:255,cy:330,cap:['279','or fewer']});
frame(2,{dim:.05,dot:.3,above:2500,th:[2500],top:['ONLY 12','PAST 2,500'],cap:['just','12']});
frame(3,{dim:.05,dot:.25,top:['50+ FUMBLES','EACH'],hero:[{n:'Ricky Williams',c:W,x:1,tag:'52 FUM',dx:95,dy:60},{n:'Adrian Peterson',x:1,tag:'50 FUM',dx:75,dy:-60}],cap:['fumbled','50 times']});
frame(4,{dim:.05,dot:.25,th:[3000],top:['32 AWAY','FROM 3,000'],hero:[{n:'Derrick Henry',tag:'2,968',tc:G,dx:90,dy:-70,r:78}],cap:['still','going']});
frame(5,{dim:.05,dot:.2,top:['FRANK','GORE'],ts:150,hero:[{n:'LaDainian Tomlinson',c:'#9a9a9a',full:1,dx:-70,dy:-40},{n:'Frank Gore',dx:55,dy:-55,r:78}],card:['FRANK GORE','4,113',['tackles in','240 games']],cx:395,cy:1140,cap:['tackled','4,113 times']});
document.title='ok'})().catch(e=>document.title='ERR '+e);
</script>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:3300,height:3960}});p.on('pageerror',e=>console.log(e.message));await p.setContent(html);await p.waitForFunction(()=>document.title,{timeout:20000});console.log(await p.title());await p.locator('#c').screenshot({path:B+'/board.png'});await b.close()})();
