g=open('../qv/gen.py').read();g=g[:g.index('\njs=r"""')];exec(g.replace("'../anim.cjs'","'../anim.cjs'"))
follow=follow.replace("WHICH POSITION","WHO DO WE").replace("DO WE MAP NEXT?","BREAK DOWN NEXT?").replace("A(88),G,'center'","A(80),G,'center'").replace("COMMENT YOUR POSITION","COMMENT WHO YOU WANT").replace("P=['WR','TE','LB','CB','DE','S','OL','K']","P=['QB','WR','RB','TE','LB','CB','S','DE']")
assert 'BREAK DOWN NEXT?' in follow and 'COMMENT WHO' in follow
js=r"""// RB1 - "Jahmyr Gibbs: greatest of all time?". usage: node gibbs.cjs <workdir> <boarddir> stills t1,t2  |  range f0 f1 out.mp4
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const [,,D,B,mode,a1,a2,out]=process.argv,FPS=30,OUT=D;
const b64=f=>fs.readFileSync(f).toString('base64'),js=f=>JSON.parse(fs.readFileSync(f)),png=f=>'data:image/png;base64,'+b64(f);
const all=js(D+'/data.json'),HD=D+'/../ed/hs/',caps=js(D+'/caps.json');
const data=all.filter(d=>d.td.length>=30).map(d=>({n:d.n,id:d.id,y:d.td.slice(0,63),L:d.td.length}));
data.forEach((d,i)=>{d.i=i;d.ph=fs.existsSync(HD+d.id+'.png')});
const RG=-1,GB=data.findIndex(d=>d.n=='Jahmyr Gibbs');data[GB].y=data[GB].y.slice();
// play-by-play has 19 of his 20 touchdowns in 2024; add the missing one by the end of that season (game 32) so the curve matches ESPN's 72
data[GB].y=data[GB].y.map((v,i)=>i>=31?v+1:v);if(data[GB].y[31]!=31||data[GB].y[48]!=49||data[GB].y[62]!=72)throw new Error('Gibbs totals');
const at63=data.filter(d=>d.L>=63&&d.ph&&d.i!=GB).sort((a,b)=>b.y[62]-a.y[62]).slice(0,60);
const LEND=data.filter(d=>d.ph).sort((a,b)=>b.y.at(-1)-a.y.at(-1)).slice(0,108).map(d=>[d.i,0,0,40]);
// fan the 60 faces out above game 63 without changing how many touchdowns they sit at much
const FAN=at63.map((d,o)=>[d.i,0,0,24]);
const HS={};for(const i of new Set([...LEND,...FAN].map(q=>q[0])))HS[i]=png(HD+data[i].id+'.png');HS[GB]=png(D+'/hs/Jahmyr_Gibbs_0.png');
const CUT={gibbs:png(D+'/hs/Jahmyr_Gibbs_1.png'),emmitt:png(D+'/hs/Emmitt_Smith_2.png'),davis:png(D+'/hs/Terrell_Davis_1.png'),lt:png(D+'/hs/LaDainian_Tomlinson_1.png'),bell:png(D+'/hs/LeVeon_Bell_1.png')};
const LAY={LEND,FAN};data.forEach(d=>{delete d.id;delete d.ph;delete d.i});
"""+fontcss+r"""<script>
const data=${JSON.stringify(data)},CAPS=${JSON.stringify(caps)},HS=${JSON.stringify(HS)},CUT=${JSON.stringify(CUT)},LAY=${JSON.stringify(LAY)},RG=-1,GB=${GB},im={},ct={},FT=94.7;
"""+helpers+r"""
data.forEach((d,i)=>{d.end=d.y.at(-1);d.seed=(i*0.61803)%1});
const key=(ks,t)=>{let v=ks[0][2];for(const [a,d,x] of ks.slice(1))v=mix(v,x,io((t-a)/d));return v};
const HITS=[[.3,16],[1.5,18],[4.1,10],[9.35,18],[11.2,12],[12.65,16],[16.7,10],[17.7,12],[18.66,16],[21.5,10],[24.3,30],[27.76,26],[30.1,10],[32.15,10],[32.95,14],[34.5,18],[36.5,12],[37.45,14],[41.45,24],[43.9,12],[46.05,10],[48.9,24],[51.65,24],[53.1,10],[54.9,26],[56.4,10],[58.32,24],[59.7,10],[61.1,10],[63.1,26],[63.7,10],[67.0,16],[67.7,8],[73.55,32],[74.9,10],[79.6,16],[80.35,10],[82.5,16],[85.3,8],[86.0,8],[87.55,10],[89.7,22],[92.4,16]];
const PUL=[['QB',0]];
"""+draws+discs+r"""
function bigTxt(s,x,y,z,col,a,t0,t,al='center'){const q=eo((t-t0)/.18);if(q<=0||a<=0)return;c.save();c.globalAlpha=a*cl(q*2);c.translate(x,y);const k=mix(1.7,1,q)*(1+.012*Math.sin(t*4));c.scale(k,k);c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=24;c.font=A(z);c.fillStyle=col;c.textAlign=al;c.fillText(s,0,0);c.restore()}
function cut(n,x,y,hh,al,rot=0,glow=G){const m=ct[n];if(!m||al<=0)return;c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(rot);c.shadowColor=glow;c.shadowBlur=45;const w2=hh*m.width/m.height;c.drawImage(m,-w2/2,-hh/2,w2,hh);c.restore()}
function rays(x,y,t,a,col='253,203,41',n=18){if(a<=0)return;c.save();c.translate(x,y);c.rotate(t*.35);for(let i=0;i<n;i++){c.rotate(Math.PI*2/n);const gr=c.createLinearGradient(0,0,0,-1100);gr.addColorStop(0,'rgba('+col+','+.34*a+')');gr.addColorStop(1,'rgba('+col+',0)');c.fillStyle=gr;c.beginPath();c.moveTo(0,0);c.lineTo(-58,-1100);c.lineTo(58,-1100);c.fill()}c.restore()}
function field(t,sp,al,hor){const off=((t*sp)%120+120)%120;c.strokeStyle='rgba(253,253,253,'+.08*al+')';c.lineWidth=2;if(hor){for(let x=1200-off;x>-120;x-=120){c.beginPath();c.moveTo(x,-40);c.lineTo(x,1960);c.stroke()}}else{for(let y=-120+off;y<2060;y+=120){c.beginPath();c.moveTo(-40,y);c.lineTo(1120,y);c.stroke()}c.strokeStyle='rgba(253,253,253,'+.1*al+')';c.beginPath();for(let y=-120+off;y<2060;y+=24)for(const x of [352,712]){c.moveTo(x,y);c.lineTo(x+16,y)}c.stroke()}
 const gl=c.createRadialGradient(540,1000,50,540,1000,900);gl.addColorStop(0,'rgba(253,203,41,'+(.07+.025*Math.sin(t*1.6))+')');gl.addColorStop(1,'rgba(253,203,41,0)');c.fillStyle=gl;c.fillRect(-40,-40,1160,2000)}
function embers(t,a){for(let i=0;i<36;i++){const X=(i*173+30*Math.sin(t+i))%1080,Y=1450-((i*97+t*(70+i*3))%950);c.fillStyle='rgba(253,203,41,'+.6*a*Math.abs(Math.sin(t+i))+')';c.beginPath();c.arc(X,Y,3+i%4,0,7);c.fill()}}
function ball(x,y,r,rot,al=1){c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rot);c.fillStyle='#8a4b22';c.beginPath();c.ellipse(0,0,r,r*.62,0,0,7);c.fill();c.strokeStyle=W;c.lineWidth=Math.max(2,r*.09);c.beginPath();c.moveTo(-r*.4,0);c.lineTo(r*.4,0);for(let i=-2;i<3;i++){c.moveTo(i*r*.16,-r*.15);c.lineTo(i*r*.16,r*.15)}c.stroke();c.restore()}
const x0=128,y0=1370,w=790,h=780;
function axes(mx,my,sx,sy,lx,ly,a){c.save();c.globalAlpha=a;c.strokeStyle=W;c.lineWidth=4;c.beginPath();c.moveTo(x0,y0-h);c.lineTo(x0,y0);c.lineTo(x0+w,y0);c.stroke();T(ly,x0,y0-h-20,J(26),W,'left',a);T(lx,x0-14,y0+40,J(22),'#cfcfcf','right',a);for(let v=sy;v<=my;v+=sy)T(fmt(v),x0-14,y0-v/my*h+10,J(26),'#cfcfcf','right',a);for(let q=sx;q<=mx;q+=sx)T(q,x0+q/mx*w,y0+40,J(26),'#cfcfcf','center',a);c.restore()}
const SC=[];
function Tf(s,x,y,z,mw,col,al='left',a=1){c.font=A(z);const m=c.measureText(s).width;T(s,x,y,A(m>mw?z*mw/m:z),col,al,a)}
// 0 hook: legends orbit the claim
const LEG=LAY.LEND.map(q=>q[0]).filter(i=>i!=GB).slice(0,26);
SC.push([0,4.1,(t,u,o)=>{rays(540,930,t,1);LEG.forEach((i,k)=>{const ring=k%2,R=ring?520:405,a=k/26*Math.PI*2*1+(ring?-1:1)*t*.5,X=540+R*Math.cos(a),Y=940+R*.93*Math.sin(a);stamp(i,X,Y,ring?44:50,'#8d7a3a',.62,eo((t+.35-k*.01)/.3))});
 c.save();c.globalAlpha=.55;c.fillStyle=K;c.beginPath();c.arc(540,940,330,0,7);c.fill();c.restore();const k=1+.03*Math.sin(t*3)+.1*(1-eo((t-1.45)/.35))*(t>1.45?1:0);c.save();c.beginPath();c.rect(-50,300,1200,1085);c.clip();cut('gibbs',540,1030+10*Math.sin(t*2.2),760*k,1);c.restore();
 head(t,-1,1.42,'JAHMYR','GIBBS',190);head(t,1.45,4.05,'GREATEST','OF ALL TIME',170,140)}]);
// 1 projection
SC.push([4.1,8.6,(t,u,o)=>{axes(260,300,50,100,'GAMES','TOUCHDOWNS',1);const d=data[GB],px=g=>x0+g/260*w,py=v=>y0-v/300*h,q=io(u/.8),e=io((u-.9)/2.6);c.strokeStyle=G;c.lineWidth=11;c.lineJoin='round';c.beginPath();c.moveTo(px(0),py(0));const n=63*q;for(let i=0;i<Math.floor(n);i++)c.lineTo(px(i+1),py(d.y[i]));c.stroke();
 const gx=mix(63,226,e),gy=72/63*gx;if(e>0){c.save();c.setLineDash([22,16]);c.lineDashOffset=-t*80;c.lineWidth=9;c.strokeStyle=W;c.beginPath();c.moveTo(px(63),py(72));c.lineTo(px(gx),py(gy));c.stroke();c.restore();for(let i=0;i<9;i++){const a=((t*.5+i/9)%1),gg=mix(63,gx,a);c.fillStyle=G;c.beginPath();c.arc(px(gg),py(gg*72/63),7,0,7);c.fill()}}
 const X=e>0?px(gx):px(n),Y=e>0?py(gy):py(d.y[Math.max(0,Math.floor(n)-1)]);rays(X,Y,t,.5*e);face('Jahmyr Gibbs',X,Y+4*Math.sin(t*5),mix(80,118,e),G,1,1+.03*Math.sin(t*6));if(u>2.6)bigTxt('?',300,830,330,G,.9,t<6.8?6.7:6.7,t);
 head(t,4.15,6.55,'THAT’S WHAT THE','NUMBERS SAY',108);head(t,6.6,8.55,'WHEN IT’S ALL','SAID & DONE',110)}]);
// 2 every touchdown, one at a time
const TDG=[];{let p0=0;data[GB].y.forEach((v,i)=>{for(let k=p0;k<v;k++)TDG.push([i+1,k+1]);p0=v})}
SC.push([8.6,17.65,(t,u,o)=>{const mx=70,my=80,px=g=>x0+g/mx*w,py=v=>y0-v/my*h;axes(mx,my,10,20,'GAMES','TOUCHDOWNS',1);const d=data[GB],q=cl((t-8.9)/2.5),n=63*q,all=t>12.5;
 const SE=[[15,11,'2023'],[32,31,'2024'],[49,49,'2025'],[63,72,'2026']];if(t>15.85){let p=0;SE.forEach(([g,v,y],i)=>{const s=eo((t-15.95-i*.17)/.3);if(s>0){c.fillStyle='rgba(253,203,41,'+(i%2?.16:.09)*s+')';c.fillRect(px(p),y0-h*s,px(g)-px(p),h*s)}p=g})}
 if(all){const e=io((t-12.6)/1.1);data.forEach((b,i)=>{if(i==GB)return;c.strokeStyle='rgba(253,253,253,'+.17*cl((t-12.6)/.3)+')';c.lineWidth=2;c.beginPath();c.moveTo(px(0),py(0));const m=Math.min(b.y.length,63*e);for(let k=0;k<Math.floor(m);k++)c.lineTo(px(k+1),py(b.y[k]));c.stroke()});
  const al=win(t,13.0,16.0,.3,.3);if(al>0)LAY.FAN.forEach(([i],k)=>{const b=data[i],m=Math.max(1,Math.min(63,63*e)),v=b.y[Math.floor(m)-1],col=k%6,X=px(m)-col*58*cl((e-.5)*2),Y=py(v)+((k%3)-1)*8+3*Math.sin(t*4+k);stamp(i,X,Y,23,W,al*.95,1+.16*Math.pow(Math.max(0,Math.sin(t*3-k*.2)),8))})}
 c.save();c.shadowColor=G;c.shadowBlur=20;c.strokeStyle=G;c.lineWidth=10;c.lineJoin='round';c.beginPath();c.moveTo(px(0),py(0));for(let i=0;i<Math.floor(n);i++)c.lineTo(px(i+1),py(d.y[i]));c.stroke();c.restore();
 if(t>15.85){let p=0;SE.forEach(([g,v,y],i)=>{const s=eo((t-15.95-i*.17)/.3);if(s>0){badge(y,(px(p)+px(g))/2,y0-62,K,G,26,s);badge('+'+(v-(i?SE[i-1][1]:0)),(px(p)+px(g))/2,y0-116,G,K,32,s)}p=g})}
 TDG.forEach(([g,v],i)=>{if(g>n)return;const a=8.9+g/63*2.5,s=mix(3.2,1,eo((t-a)/.25));c.fillStyle=W;c.beginPath();c.arc(px(g),py(v),4.6*s,0,7);c.fill()});
 const Y=py(d.y[Math.max(0,Math.floor(n)-1)]||0),X=px(n);face('Jahmyr Gibbs',X-10,Y-6+4*Math.sin(t*(q<1?22:3)),92,G,1,(1+.03*Math.sin(t*6))*(all?1.08:1));
 if(t<12.5){const v=TDG.filter(z=>z[0]<=n).length,s=1+.18*(1-eo((t-11.3)/.4))*(t>11.3?1:0);c.save();c.translate(730,1215);c.scale(s,s);c.shadowColor=K;c.shadowBlur=30;T(v,0,0,A(270),G,'center');T('TOUCHDOWNS',0,54,J(36),W,'center');T(Math.round(n)+' GAMES',0,104,J(36),G,'center');c.restore()}
 head(t,8.7,12.45,'72 TOUCHDOWNS','63 GAMES',112,140);head(t,12.55,15.15,'NO PLAYER IN','NFL HISTORY',118);head(t,15.2,17.6,'MORE IN HIS FIRST','4 SEASONS',98,150)}]);
// 3 the record falls
SC.push([17.65,25.05,(t,u,o)=>{const by=1360,sc=720/78,bh=v=>v*sc,dv=61*eo((t-18.2)/.6),q=io((t-23.0)/1.25),gv=72*q,brk=t>24.25;rays(740,by-bh(gv),t,.7*cl((t-24.25)/.2));
 const da=mix(1,.5,cl((t-24.3)/.2));c.globalAlpha=da;R(150,by-bh(dv),330,bh(dv),10,'#bdbdbd');c.globalAlpha=1;c.save();c.beginPath();c.rect(100,500,430,by-500);c.clip();cut('davis',315,by-bh(dv)+190+6*Math.sin(t*2.4),430,da,0,'#000');c.restore();T(Math.round(dv),315,by-36,A(150),K,'center',da);
 badge('TERRELL DAVIS',315,by+14,W,K,28,cl((t-19.6)/.2));if(t>20.75)badge('HALL OF FAMER',315,by-bh(61)-66+3*Math.sin(t*5),G,K,30,cl((t-20.8)/.15)*da);
 c.setLineDash([14,11]);c.lineDashOffset=-t*40;c.strokeStyle=brk?'#777':RED;c.lineWidth=5;c.beginPath();c.moveTo(100,by-bh(61));c.lineTo(mix(100,980,eo((t-18.7)/.5)),by-bh(61));c.stroke();c.setLineDash([]);
 if(t>21.5){R(590,by-bh(gv),330,bh(gv),10,G);c.save();c.beginPath();c.rect(540,400,430,by-400);c.clip();cut('gibbs',755,by-bh(gv)+150+(q<1?8*Math.sin(t*30):5*Math.sin(t*3)),400,cl((t-21.5)/.15),0,'#000');c.restore();T(Math.round(gv),755,by-36,A(150),K,'center',cl((t-22.9)/.2));badge('JAHMYR GIBBS',755,by+14,G,K,28)}
 if(brk){for(let i=0;i<26;i++){const a=(t-24.28),v=420+i*23,an=-Math.PI*(.05+.9*((i*.618)%1)),X=755+Math.cos(an)*v*a*1.5,Y=by-bh(61)+Math.sin(an)*v*a*1.5+900*a*a;c.save();c.globalAlpha=cl(1.2-a*1.4);c.translate(X,Y);c.rotate(a*9+i);R(-14,-7,28,14,3,i%2?G:W);c.restore()}badge('+11',535,by-bh(72)-20,RED,W,62,cl((t-24.3)/.1))}
 head(t,17.7,19.6,'THE OLD RECORD','61',110,200);head(t,19.65,21.55,'TERRELL','DAVIS',140);head(t,21.6,23.2,'HE DIDN’T JUST','BREAK IT',118,140);head(t,23.25,25.0,'HE BLEW RIGHT','PAST IT',118,160)}]);
// 4 yards? no.
SC.push([25.05,32.85,(t,u,o)=>{const no=t>27.74&&t<28.4;if(t<28.15){rays(540,930,t,.25);c.save();c.beginPath();c.rect(-50,300,1200,1085);c.clip();cut('gibbs',540,1040+8*Math.sin(t*2.3),720,no?.35:1);c.restore();for(let i=0;i<16;i++){const X=((i*211+t*(160+i*13))%1300)-100;T((i%5+1)*1000+' YDS',X,620+(i*97)%700,J(30),'rgba(253,253,253,.28)','center',.9)}if(no){c.save();c.translate(540,1010);c.rotate(-.1);const s=mix(2.6,1,eo((t-27.76)/.16));c.scale(s,s);c.shadowColor=RED;c.shadowBlur=50;c.strokeStyle=RED;c.lineWidth=24;c.strokeRect(-290,-190,580,330);T('NO',0,105,A(330),RED,'center');c.restore()}}
 else{T('RUSHING + RECEIVING YARDS · FIRST 63 GAMES',540,620,J(28),W,'center',cl((t-28.3)/.2));const ROW=[['bell','LE’VEON BELL',8105,29.75,W],['lt','LADAINIAN TOMLINSON',7921,31.3,W],['gibbs','JAHMYR GIBBS',7106,28.35,G]];ROW.forEach(([n,nm,v,a,col],i)=>{const q=eo((t-a)/.8),y=690+i*232;if(q<=0)return;const on=t>a&&(i==2?t<29.7:i==0?t<31.25:true),W2=mix(0,(v/8105)*690,q);c.save();c.globalAlpha=cl(q*3);R(250,y+52,W2,112,10,col);T(nm,256,y+36,J(30),col,'left');T(fmt(v*q),250+W2-22,y+134,A(84),K,'right');c.save();const k=on?1+.04*Math.sin(t*9):1;c.translate(160,y+96);c.scale(k,k);c.beginPath();c.arc(0,0,92,0,7);c.fillStyle='#2b2b2b';c.fill();c.save();c.clip();const m=ct[n],H=n=='lt'?225:235;c.drawImage(m,-H*m.width/m.height/2+(n=='lt'?-4:0),-100,H*m.width/m.height,H);c.restore();c.strokeStyle=col;c.lineWidth=8;c.beginPath();c.arc(0,0,92,0,7);c.stroke();c.restore();for(let j=0;j<5;j++){const sx=((t*.6+j/5)%1)*W2;c.fillStyle='rgba(0,0,0,.14)';c.fillRect(250+sx,y+52,16,112)}c.restore()})}
 head(t,25.1,27.7,'THE LEADER','IN YARDS?',130);head(t,28.2,31.15,'BELL HAD','MORE',130,170);head(t,31.2,32.8,'TOMLINSON','HAD MORE',120,150)}]);
// 5 end zone fills with 72 footballs
SC.push([32.85,36.4,(t,u,o)=>{c.fillStyle='#1b1703';c.fillRect(-60,560,1200,830);c.save();c.beginPath();c.rect(-60,560,1200,830);c.clip();c.strokeStyle='rgba(253,203,41,.22)';c.lineWidth=26;const of=(t*70)%90;for(let i=-20;i<30;i++){c.beginPath();c.moveTo(i*90+of,560);c.lineTo(i*90+of-600,1400);c.stroke()}T('END ZONE',540,1070,A(210),'rgba(253,203,41,.20)','center');
 for(let i=0;i<72;i++){const a=33.1+i*.033,q=cl((t-a)/.38);if(q<=0)continue;const X=90+(i%9)*112.5,Y=625+Math.floor(i/9)*98,e=eo(q),sx=540+((i*.618)%1-.5)*900;ball(mix(sx,X,e),mix(1700,Y,e)-Math.sin(q*Math.PI)*180+4*Math.sin(t*5+i),40*mix(1.8,1,e)*(1+.14*Math.pow(Math.max(0,Math.sin(t*4-i*.1)),8)),t*2+i)}c.restore();
 c.strokeStyle=W;c.lineWidth=10;c.beginPath();c.moveTo(-60,560);c.lineTo(1140,560);c.moveTo(-60,1390);c.lineTo(1140,1390);c.stroke();face('Jahmyr Gibbs',540+18*Math.sin(t*2),1010+12*Math.sin(t*3),190,G,1,back((t-33.0)/.35)*(1+.03*Math.sin(t*8)));
 head(t,32.9,34.3,'BUT','NOBODY',130,180);head(t,34.35,36.35,'GETS IN THE','END ZONE',120,170)}]);
// 6 math + Emmitt
SC.push([36.4,46.0,(t,u,o)=>{for(let i=0;i<22;i++){const s='+−×÷=%'[i%6];T(s,(i*193+40*Math.sin(t+i))%1080,1450-((i*131+t*(60+i*4))%1000),A(70+i%3*30),'rgba(253,203,41,.13)','center')}
 if(t<37.4){['72','÷','63','=','1.14'].forEach((s,i)=>bigTxt(s,[130,285,430,580,830][i],1000,i==4?180:128,i==4?G:W,1,36.5+i*.1,t));T('TOUCHDOWNS PER GAME',850,1060,J(28),W,'center',cl((t-36.95)/.1))}
 else{rays(540,980,t,.35);const q=back((t-37.4)/.4),shift=io((t-41.2)/.4);cut('emmitt',mix(540,330,shift)+6*Math.sin(t*2),mix(1400,990,q)+8*Math.sin(t*2.6),mix(760,640,shift),1,.015*Math.sin(t*1.5),W);
  if(t>41.3){const v=Math.round(175*eo((t-41.3)/.7));bigTxt(v,790,930,270,G,1,41.3,t);T('TOUCHDOWNS',790,985,J(36),W,'center',cl((t-41.6)/.2))}
  if(t>43.6){const n=Math.round(226*cl((t-43.7)/1.3));bigTxt(n,790,1215,210,W,1,43.7,t);T('GAMES',790,1268,J(36),G,'center',cl((t-43.9)/.2))}
  badge('EMMITT SMITH',mix(540,330,shift),1310,W,K,34,cl((t-37.7)/.2))}
 head(t,36.45,37.4,'LET’S DO','THE MATH',150);head(t,37.45,39.5,'EMMITT','SMITH',160);head(t,39.55,43.1,'MOST TDs EVER','BY A RUNNING BACK',116,92);head(t,43.15,45.95,'IT TOOK HIM','226 GAMES',120,150)}]);
// 7 the race
SC.push([46.0,53.05,(t,u,o)=>{const px=g=>x0+g/240*w,py=v=>y0-v/200*h;axes(240,200,50,50,'GAMES','TOUCHDOWNS',1);c.strokeStyle='rgba(253,253,253,.45)';c.lineWidth=3;c.setLineDash([12,10]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(x0,py(175));c.lineTo(x0+w,py(175));c.stroke();c.setLineDash([]);badge('175',x0+60,py(175)-26,W,K,30);
 const n=mix(0,154,io((t-46.2)/2.7)),e=mix(0,226,t<48.9?n/226*.98:mix(154/226,1,io((t-48.95)/1.7))),ev=e*175/226;c.lineCap='round';c.strokeStyle='#bdbdbd';c.lineWidth=9;c.beginPath();c.moveTo(px(0),py(0));c.lineTo(px(e),py(ev));c.stroke();
 const d=data[GB],r=Math.min(63,Math.floor(n));c.save();c.shadowColor=G;c.shadowBlur=20;c.strokeStyle=G;c.lineWidth=12;c.beginPath();c.moveTo(px(0),py(0));for(let i=0;i<r;i++)c.lineTo(px(i+1),py(d.y[i]));c.stroke();if(n>63){c.setLineDash([20,16]);c.lineDashOffset=-t*80;c.beginPath();c.moveTo(px(63),py(72));c.lineTo(px(n),py(n*72/63));c.stroke()}c.restore();
 if(t>48.85){rays(px(154),py(176),t,.6*win(t,48.85,53.1,.2,.2));}
 if(t>51.1){const q=eo((t-51.55)/.45);if(q>0){const Y=py(175)+150;c.strokeStyle=RED;c.lineWidth=9;c.beginPath();c.moveTo(px(226),Y);c.lineTo(mix(px(226),px(154),q),Y);c.stroke();for(const g of [154,226]){c.beginPath();c.moveTo(px(g),Y-22);c.lineTo(px(g),Y+22);c.stroke()}const k=1+.05*Math.sin(t*9);c.save();c.translate(px(190),Y+40);c.scale(k,k);badge('72 GAMES FASTER',-30,0,RED,W,40,cl((t-51.65)/.15));c.restore()}}
 {const X=px(e),Y=py(ev);c.save();c.beginPath();c.arc(X,Y+40,68,0,7);c.fillStyle='#2b2b2b';c.fill();c.save();c.clip();c.drawImage(ct.emmitt,X-126,Y-32,252,180);c.restore();c.strokeStyle=W;c.lineWidth=6;c.beginPath();c.arc(X,Y+40,68,0,7);c.stroke();c.restore();if(t>50.5)badge('226',X,Y+112,W,K,32,cl((t-50.55)/.2)*(t<51.5?1:0))}
 const gy=n<=63?(d.y[Math.max(0,r-1)]||0):n*72/63;face('Jahmyr Gibbs',px(n),py(gy)+4*Math.sin(t*(n<154?20:3)),98,G,1,1+.03*Math.sin(t*6)+.25*(1-eo((t-48.9)/.35))*(t>48.9?1:0));if(t>48.85)badge('154 GAMES',px(n)-165,py(gy)+78,G,K,40,cl((t-48.9)/.15));else T(Math.round(n)+' GAMES',700,1300,A(90),G,'center');
 head(t,46.05,48.25,'AT THIS','PACE…',150);head(t,48.3,50.95,'GIBBS PASSES HIM','IN 154',100,190);head(t,51.0,53.0,'72 GAMES','FASTER',150)}]);
// 8 only 24
SC.push([53.05,56.35,(t,u,o)=>{rays(540,960,t,.6);embers(t,1);const s=1+.05*Math.sin(t*5);if(t>54.8){c.save();c.globalAlpha=.95;c.translate(540,1190);const z=mix(2.4,1,eo((t-54.85)/.2))*s;c.scale(z,z);c.shadowColor=G;c.shadowBlur=60;T('24',0,0,A(620),G,'center');c.restore();face('Jahmyr Gibbs',540,1230+8*Math.sin(t*3),130,W,1,back((t-55.1)/.3));T('YEARS OLD',540,760-40,J(44),W,'center',cl((t-55)/.2))}else{c.save();c.beginPath();c.rect(-50,300,1200,1085);c.clip();cut('gibbs',540,1030+8*Math.sin(t*3),mix(700,900,u/1.8),1);c.restore()}
 head(t,53.1,54.75,'THE SCARY','PART?',150,190);head(t,54.8,56.3,'HE’S','ONLY 24',130,160)}]);
// 9 not yet
SC.push([56.35,58.8,(t,u,o)=>{const ny=t>58.28;LEG.slice(0,16).forEach((i,k)=>{const a=k/16*Math.PI*2+t*.7;stamp(i,540+430*Math.cos(a),960+380*Math.sin(a),56,ny?RED:'#8d7a3a',ny?.4:.85,1+.1*Math.sin(t*6+k))});face('Jahmyr Gibbs',540,960+8*Math.sin(t*3),235,ny?RED:G,ny?.5:1,1+.03*Math.sin(t*6));if(ny){c.save();c.translate(540,1010);c.rotate(-.08);const s=mix(2.4,1,eo((t-58.3)/.16));c.scale(s,s);R(-420,-150,840,230,20,RED);Tf('NOT YET',-8,35,190,760,W,'center');c.restore()}head(t,56.4,58.75,'THE GREATEST','RIGHT NOW?',125,140)}]);
// 10 the conditions
SC.push([58.8,63.6,(t,u,o)=>{const deb=t>62.05;rays(540,960,t,deb?.8:.3);if(!deb){[['STAYS HEALTHY',59.5,59.95],['KEEPS THIS PACE',60.85,61.45]].forEach(([s,a,b],i)=>{const q=back((t-a)/.3);if(q<=0)return;c.save();c.translate(540+(1-q)*600,800+i*260+5*Math.sin(t*3+i));R(-440,-95,880,190,24,'#1c1c1a');c.strokeStyle=G;c.lineWidth=6;c.beginPath();c.roundRect(-440,-95,880,190,24);c.stroke();R(-400,-55,110,110,16,t>b?G:'#3a3a36');const e=eo((t-b)/.25);if(e>0){c.strokeStyle=K;c.lineWidth=18;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-375,2);c.lineTo(-352,28);if(e>.3)c.lineTo(mix(-352,-312,(e-.3)/.7),mix(28,-30,(e-.3)/.7));c.stroke()}Tf(s,-262,28,82,655,W);c.restore()});
   for(let i=0;i<46;i++){const X=40+i*22,v=Math.abs(X-((t*420)%1200)+40),y=v<26?-90:v<50?55:0;c.fillStyle=G;c.globalAlpha=.9;c.beginPath();c.arc(X,1260+y*(1-v/60),6,0,7);c.fill()}c.globalAlpha=1}
  else{c.save();c.beginPath();c.rect(-50,300,1200,1085);c.clip();cut('gibbs',540,1040+8*Math.sin(t*3),800*(1+.04*Math.sin(t*4)),1);c.restore();embers(t,1);if(t>63.0){c.save();c.translate(540,1250);c.rotate(-.05);const s=mix(2.2,1,eo((t-63.05)/.16));c.scale(s,s);R(-430,-105,860,170,18,G);Tf('NO DEBATE',-5,40,122,780,K,'center');c.restore()}}
 head(t,58.85,62.0,'BUT IF HE…','',150);head(t,62.05,63.55,'IT WON’T EVEN','BE A DEBATE',115,130)}]);
// 11 who's yours
SC.push([63.6,67.65,(t,u,o)=>{const sp=u*3.2+Math.sin(u)*.3;for(let r=0;r<3;r++)for(let k=-1;k<7;k++){const W0=7*220,dir=r%2?1:-1,x=((((k*220+dir*u*(260+r*60))%W0)+W0)%W0)-150,i=LEG[(r*7+k+7)%LEG.length];stamp(i,x,700+r*220,92,r==1?G:W,r==1?1:.55,1)}
 R(420,760,320,320,40,'rgba(7,7,7,.0)');c.save();c.translate(540,920);const s=1+.05*Math.sin(t*8);c.scale(s,s);c.shadowColor=G;c.shadowBlur=60;c.fillStyle=G;c.beginPath();c.arc(0,0,165,0,7);c.fill();c.shadowBlur=0;T('?',-6,98,A(280),K,'center');c.restore();if(t>66.95){const q=back((t-66.95)/.3);c.save();c.translate(540,1270);c.scale(q,q);R(-380,-80,760,150,40,W);c.beginPath();c.moveTo(-250,60);c.lineTo(-300,125);c.lineTo(-190,68);c.fillStyle=W;c.fill();Tf('COMMENT IT',-5,32,110,670,K,'center');c.restore()}
 head(t,63.65,67.6,'WHO’S YOUR','GREATEST?',130,170)}]);
// 12 which trait
const TR=['POWER','VISION','HANDS','BALANCE','SPEED'];
SC.push([67.65,73.95,(t,u,o)=>{const sl=t>73.5;rays(540,960,t,sl?1:.25);if(!sl){const sw=(t*1.5)%(Math.PI*2);c.save();c.translate(540,960);for(let r=1;r<5;r++){c.strokeStyle='rgba(253,203,41,.25)';c.lineWidth=3;c.beginPath();c.arc(0,0,r*98,0,7);c.stroke()}c.rotate(sw);const gr=c.createLinearGradient(0,0,392,0);gr.addColorStop(0,'rgba(253,203,41,.5)');gr.addColorStop(1,'rgba(253,203,41,0)');c.fillStyle=gr;c.beginPath();c.moveTo(0,0);c.arc(0,0,392,-.5,0);c.fill();c.restore();
   face('Jahmyr Gibbs',540,960+6*Math.sin(t*3),150,G,1,1+.03*Math.sin(t*5));TR.forEach((s,i)=>{const a=-Math.PI/2+i/5*Math.PI*2+.12*Math.sin(t*.9),X=540+345*Math.cos(a),Y=960+335*Math.sin(a),on=Math.floor(t*4.2)%5==i,q=back((t-68.1-i*.14)/.3);if(q<=0)return;c.save();c.translate(X,Y);c.scale(q*(on?1.14:1),q*(on?1.14:1));badge(s,0,-30,on?G:'#2a2a27',on?K:W,36);c.restore()})}
  else{for(let i=0;i<40;i++){const Y=560+(i*83)%800,X=1200-((i*257+t*(2600+i*40))%1700);c.fillStyle='rgba(253,203,41,'+(.15+.3*((i*.37)%1))+')';c.fillRect(X,Y,260+i*6,5+i%5)}c.save();c.translate(540,1040);c.transform(1,0,-.12,1,0,0);const s=mix(3,1,eo((t-73.53)/.2));c.scale(s,s);c.shadowColor=G;c.shadowBlur=70;Tf('SPEED',-20,0,300,900,G,'center');c.restore()}
 head(t,67.7,70.3,'WHAT PART','OF HIS GAME…',130,130);head(t,70.35,73.45,'MAKES HIM SO','SUCCESSFUL?',120,125);head(t,73.5,74.0,'IT’S DEFINITELY','HIS SPEED',110,140)}]);
// 13 the forty
SC.push([73.95,80.3,(t,u,o)=>{field(t,1500,1.4,1);for(let i=0;i<34;i++){const Y=560+(i*89)%760,X=1200-((i*257+t*(2300+i*40))%1700);c.fillStyle='rgba(253,203,41,'+(.08+.2*((i*.37)%1))+')';c.fillRect(X,Y,220+i*6,4+i%4)}
 const q=cl((t-74.3)/4.36),p=Math.pow(q,1.18),X=mix(130,930,p);R(90,1010,900,14,7,'#3a3a36');R(90,1010,Math.max(14,X-90),14,7,G);for(let y=0;y<=40;y+=10){const x=mix(130,930,y/40);c.fillStyle=W;c.fillRect(x-2,985,5,64);T(y,x,1090,J(34),W,'center')}T('YARDS',540,1135,J(28),'#cfcfcf','center');
 for(let i=6;i>0;i--)stamp(GB,X-i*36*Math.min(1,q*5)*(q<1?1:0),850+5*Math.sin(t*25),105,'#8a6f1c',.1*(7-i)/6*(q<1?1:0)+.0,1);face('Jahmyr Gibbs',X,850+(q<1?7*Math.sin(t*26):5*Math.sin(t*3)),118,G,1,1);
 const v=Math.min(4.36,Math.max(0,t-74.3)),done=q>=1,s=done?1+.2*(1-eo((t-78.66)/.35)):1;c.save();c.translate(540,1320);c.scale(s,s);c.shadowColor=K;c.shadowBlur=20;T(v.toFixed(2),0,0,A(190),done?G:W,'center');c.restore();T('SECONDS · 2023 NFL COMBINE',540,1368,J(28),W,'center');
 head(t,74.0,76.45,'ONE OF THE','FASTEST',130,180);head(t,76.5,80.25,'AT ACCELERATING','EVER SEEN',105,150)}]);
// 14 young backs
SC.push([80.3,87.5,(t,u,o)=>{if(t<82.35){ // cone drill
   const P=[];for(let i=0;i<7;i++)P.push([i%2?810:270,1310-i*112]);P.forEach(([x,y],i)=>{const q=back((t-80.35-i*.06)/.25);if(q<=0)return;c.save();c.translate(x,y);c.scale(q,q);c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(0,-54);c.lineTo(36,26);c.lineTo(-36,26);c.fill();R(-50,24,100,14,5,'#ff7a1a');c.fillStyle=W;c.fillRect(-16,-16,32,12);c.restore()});
   const z=((u*.85)%1)*6,k=Math.min(5,Math.floor(z)),f=io(z-k),bx=mix(P[k][0],P[k+1][0],f),byy=mix(P[k][1],P[k+1][1],f);c.strokeStyle=G;c.lineWidth=10;c.lineJoin='round';c.setLineDash([22,14]);c.lineDashOffset=-t*120;c.beginPath();c.moveTo(...P[0]);for(let i=1;i<=k;i++)c.lineTo(...P[i]);c.lineTo(bx,byy);c.stroke();c.setLineDash([]);c.save();c.shadowColor=G;c.shadowBlur=40;ball(bx,byy,62,t*9);c.restore()}
  else{const g=['YEAR 1','YEAR 2','YEAR 3','YEAR 4'];T('YOUR SPEED',540,625,J(34),W,'center');g.forEach((s,i)=>{const a=[82.9,85.0,85.95,86.55][i],q=back((t-a)/.45),H=mix(0,[170,310,450,610][i],q);if(q<=0)return;const x=140+i*205;R(x,1310-H*(1+.012*Math.sin(t*6+i)),170,H,12,i==3?G:['#6d5a1a','#94781f','#c19c24'][i]);T(s,x+85,1352,J(28),W,'center');const an=((t*1.4+i*.2)%1);c.globalAlpha=Math.sin(an*Math.PI);c.strokeStyle=i==3?K:W;c.lineWidth=12;c.lineCap='round';c.lineJoin='round';c.beginPath();const y=1310-H*.25-an*H*.5;c.moveTo(x+50,y+22);c.lineTo(x+85,y-12);c.lineTo(x+120,y+22);c.stroke();c.globalAlpha=1});}
 head(t,80.35,82.35,'YOUNG','RUNNING BACK?',150,110);head(t,82.4,84.75,'THIS IS THE','TRAIT',130,190);head(t,84.8,87.45,'WORK ON IT','EVERY OFFSEASON',130,96)}]);
// 15 comment SPEED, get the workouts
SC.push([87.5,FT,(t,u,o)=>{const dm=t>90.45;rays(540,960,t,.35);if(!dm){const q=back((t-87.75)/.35);c.save();c.translate(540,930+6*Math.sin(t*3));c.scale(q,q);R(-430,-190,860,330,46,W);c.fillStyle=W;c.beginPath();c.moveTo(-290,130);c.lineTo(-350,230);c.lineTo(-200,135);c.fill();const s='SPEED'.slice(0,Math.max(0,Math.min(5,Math.floor((t-89.45)/.07)+1)));if(t>89.4)T(s,-385,62,A(208),K);if(Math.floor(t*4)%2||t>89.9){const wd=(c.font=A(208),t>89.4?c.measureText(s).width:0);c.fillStyle=G;c.fillRect(-372+wd,-95,14,165)}T('ADD A COMMENT',-380,-130,J(28),'#777');c.restore();if(t>89.8){const e=eo((t-89.8)/.5);c.strokeStyle='rgba(253,203,41,'+(1-e)+')';c.lineWidth=12;c.beginPath();c.roundRect(110-e*80,740-e*80,860+e*160,330+e*160,46);c.stroke()}}
  else{const q=back((t-90.5)/.35);c.save();c.translate(540,970+(1-q)*500);R(-330,-400,660,790,60,'#161615');c.strokeStyle=G;c.lineWidth=8;c.beginPath();c.roundRect(-330,-400,660,790,60);c.stroke();T('RB1',-280,-325,A(56),G);c.fillStyle='#3a3a36';c.fillRect(-330,-295,660,3);const b1=back((t-90.7)/.3);if(b1>0){c.save();c.translate(280,-215);c.scale(b1,b1);R(-250,-50,250,100,40,G);T('SPEED',-125,20,A(56),K,'center');c.restore()}
    [['1','SPEED WORKOUT 1',91.9],['2','SPEED WORKOUT 2',92.4],['3','SPEED WORKOUT 3',92.9]].forEach(([n,s,a],i)=>{const k=back((t-a)/.3);if(k<=0)return;c.save();c.translate(-280+(1-k)*-400,-70+i*145);R(0,-60,520,122,26,'#2a2a27');R(16,-44,90,90,18,G);T(n,61,24,A(70),K,'center');Tf(s,130,18,46,365,W);const pr=cl((t-a-.2)/1.1);R(130,32,350,10,5,'#4a4a44');R(130,32,350*pr,10,5,G);c.restore()});c.restore()}
 head(t,87.55,89.4,'NEED HELP?','',150);head(t,89.45,90.4,'COMMENT','“SPEED”',130,180);head(t,90.45,92.9,'I’LL SEND YOU OUR','SPEED WORKOUTS',96,110);head(t,92.95,FT-.05,'START','IMPROVING',130,150)}]);
window.draw=t=>{NOW=t;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=K;c.fillRect(0,0,1080,1920);
 if(t<FT){
 let sh=0;for(const [a,m] of HITS)if(t>=a&&t<a+.45)sh+=m*Math.pow(1-(t-a)/.45,2);const S=SC.find(s=>t>=s[0]&&t<s[1]),u=t-S[0];
 const pun=1+.012*Math.sin(t*.9)+sh*.0016+.05*Math.pow(1-cl(u/.3),3);c.translate(540+sh*Math.sin(t*71),960+sh*Math.cos(t*83));c.scale(pun,pun);c.translate(-540,-960);field(t,46,1);S[2](t,u);c.globalAlpha=1;
 c.fillStyle=K;c.globalAlpha=.55;c.fillRect(100,1578,880,66);c.globalAlpha=1;
 const src=t<4.1?'':t<12.5?'Source: ESPN · regular season thru Dec 31, 2026':t<17.65?'ESPN + nflverse play-by-play · backs since 2000 charted':t<25.05?'Most TDs in a player’s first 4 seasons · regular season':t<32.85?'Source: nflverse play-by-play · rushing + receiving yards':t<36.4?'72 touchdowns, 63 games · ESPN':t<53.05?'Pace: 72 TD in 63 games = 1.14 a game · lines show average pace':t>=73.95&&t<80.3?'40-yard dash, 2023 NFL Combine':'';T(src,540,1620,J(22),'#a8a8a8','center');
 if(u<.16&&S[0]>0){c.fillStyle='rgba(255,245,210,'+.45*(1-u/.16)+')';c.fillRect(-60,-60,1200,2040)}
 for(const [a,m,r] of [[24.28,.6],[48.9,.5],[73.53,.7],[27.76,.35,1],[58.3,.35,1]])if(t>=a&&t<a+.28){c.fillStyle='rgba('+(r?'255,59,48':'255,245,210')+','+m*(1-(t-a)/.28)+')';c.fillRect(-60,-60,1200,2040)}
 }else{
"""+follow+" // captions\n"+caps+tail.replace("for(const k in hi)im[data[k].n]=hi[k];","for(const k in hi)im[data[k].n]=hi[k];for(const k in CUT)ct[k]=await L(CUT[k]);")
js=js.replace("const sh=","const sh=")
open('gibbs.cjs','w').write(js)
