h=open('web/engine_draft.html').read()
def q(a,b,n=1):
    global h
    assert h.count(a)==n,(a[:70],h.count(a));h=h.replace(a,b)
def cut(a,b,new):
    global h
    i=h.index(a);j=h.index(b,i);h=h[:i]+new+h[j:]
q("How Many NFL Players And Draft<br>Picks Does Your State Have?","How Many NFL Players Were<br>Born Outside The U.S.?")
q("'IN THE NFL'","'NFL PLAYERS'");q("'DRAFT PICKS'","'PLACES'")
q("[45,0,-45].flatMap","[45,0,-45,-90].flatMap")
q("// borders\n","await Promise.all([...Array(16).keys()].map(async i=>{const l=-180+i*22.5,t=await TL.loadAsync(`tex/hi_world_s_${i}.jpg`);t.anisotropy=8;G.add(patch(l,-46,l+22.5,12,1.0002,mk(t,-46,58),30,70))}));\n// borders\n")
q("fetch('world.json')","fetch('world10.json')");q("(a,b)=>a!==b).coordinates,.25,1.0006)","(a,b)=>a!==b).coordinates,.38,1.0006)")
q("(a,b)=>a!==b).coordinates,.42,1.0006)","(a,b)=>a!==b).coordinates,.16,1.0006)")
cut("const F=topojson.feature(us","const ST=[]","const F=topojson.feature(w,w.objects.countries).features,BIG={Australia:2.5,Nigeria:2.7,Canada:3.1,Germany:2.1,'American Samoa':2.1,'United Kingdom':1.9,Jamaica:1.5,Japan:1.5,Zimbabwe:1.35,Cameroon:1.35,Haiti:1.1,France:1.1,Austria:1.1,Greece:1.1,Samoa:1.1},ONE=.86,ORDER=D.order,TR='American Samoa';\n")
cut("const ST=[]","const cv=document","""const ST=[];{let t=0;for(const s of ORDER){const g=F.find(f=>f.properties.name==s).geometry;
 const bx=r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))],ar=r=>{const x=bx(r);return(x[2]-x[0])*(x[3]-x[1])};
 let rs=(g.type=='Polygon'?[g.coordinates]:g.coordinates).map(p=>p[0]);const mb=bx(rs.reduce((a,r)=>ar(r)>ar(a)?r:a)),lim=s=='Canada'?60:12;
 rs=rs.filter(r=>{const x=bx(r);return x[0]>mb[0]-lim&&x[2]<mb[2]+lim&&x[1]>mb[1]-lim&&x[3]<mb[3]+lim});const b=bx(rs.flat()),pp=D.pts.filter(p=>p.s==s),m=ar([[b[0],b[1]],[b[2],b[3]]])<400?b:mb;
 const lon=s=='Canada'?-95:s=='United Kingdom'?-2.5:(m[0]+m[2])/2,lat=s=='Canada'?53:s=='United Kingdom'?54:(m[1]+m[3])/2,hold=BIG[s]||ONE,span=Math.max((m[2]-m[0])*Math.cos(lat*rad),(m[3]-m[1])*1.25);
 """)
q("n:D.st[s][0],d:D.st[s][1],alt:s=='Texas'||s=='California'?.60:clamp(.12+span*.024,.15,s=='Alaska'?.66:.46)","n:s==TR?0:D.st[s],d:s==TR?0:1,c:D.st[s],alt:s=='Canada'?.98:s=='Australia'?1.3:clamp(.13+span*.023,.16,.62)")
# antimeridian-safe travel: always the short way round
q("const TE=ST[ST.length-1].t1;","for(let i=1;i<ST.length;i++){while(ST[i].lon-ST[i-1].lon>180)ST[i].lon-=360;while(ST[i].lon-ST[i-1].lon<-180)ST[i].lon+=360}\nconst TE=ST[ST.length-1].t1;")
# arc up a little on long hops
q("kn.push([TE+1.3,-94,37.5,1.42],[TE+9,-93,37.5,1.4]);","""{const L=ST[ST.length-1];kn.push([TE+1.5,L.lon+18,36,1.5],[TE+9,L.lon+22,36,1.5]);
for(let i=kn.length-1;i>0;i--){const a=kn[i-1],b=kn[i],d=Math.hypot((b[1]-a[1])*Math.cos((a[2]+b[2])/2*rad),b[2]-a[2]);if(d>22&&b[0]-a[0]>.15)kn.splice(i,0,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.min(1.25,Math.max(a[3],b[3])+d*.0055)])}}""")
q("if(h>1){const n=ST","if(h>1.2){const n=ST")
q("[q.t0+(i?.38:0),","[q.t0+(i?.42:0),")
q("[q.t0+.12,q.lon,q.lat,q.alt],[q.t0+h*.72","[q.t0+.24,q.lon,q.lat,q.alt],[q.t0+h*.8")
q("p.s=='California'?-9:q.t0+.12+(q.t1-q.t0>1?.75:.12)","q.t0==0?-9:q.t0+.2+(q.t1-q.t0>1.2?.75:.12)")
q("window.REV=ST.map(q=>[q.t0+.1,q.n,D.crews[q.s]?1:0,q.s])","window.REV=ST.map(q=>[q.t0+.1,q.c,q.t1-q.t0>1.6?1:0,q.s])")
q(">.-.20" if ">.-.20" in h else ".y>-.20?",".y>-.20?")
q("const CR=ST.filter(q=>D.crews[q.s]).map(q=>[q.s,q.n,q.t0==0?-1:q.t0+.12,q.t1-.02,","const CR=ST.filter(q=>D.crews[q.s].length).map(q=>[q.s,q.n,q.t0==0?-1:q.t0+.04,q.t1+.04,")
q("f=win(t,c[2],c[3],.22)","f=win(t,c[2],c[3],.14)")
q("g=ss(t,c[2]+.12+i*.05,c[2]+.62+i*.05),id=`g${i}`,la=t-(c[2]+.6+i*.05)","g=ss(t,c[2]+.2+i*.05,c[2]+.55+i*.05),id=`g${i}`,la=t-(c[2]+.5+i*.05)")
q("<em>No. ${q[5][2]} in ${q[5][0]}</em>","<em>${q[5]}</em>")
cut("const caps=[[","window.DUR=","""const caps=[[ST.find(q=>q.s==TR).t0,ST.find(q=>q.s==TR).t1,'U.S. territory, so not in the count']];
{const FL={Australia:'🇦🇺','New Zealand':'🇳🇿',Tonga:'🇹🇴',Samoa:'🇼🇸',Japan:'🇯🇵',Taiwan:'🇹🇼','Hong Kong':'🇭🇰',Kenya:'🇰🇪',Zimbabwe:'🇿🇼',Lesotho:'🇱🇸','South Africa':'🇿🇦',Gabon:'🇬🇦',Cameroon:'🇨🇲',Nigeria:'🇳🇬',Ghana:'🇬🇭',Liberia:'🇱🇷',Guinea:'🇬🇳',Gambia:'🇬🇲',Greece:'🇬🇷',Italy:'🇮🇹',Austria:'🇦🇹',Germany:'🇩🇪',Denmark:'🇩🇰',Netherlands:'🇳🇱',Belgium:'🇧🇪',France:'🇫🇷','United Kingdom':'🇬🇧',Ireland:'🇮🇪',Brazil:'🇧🇷',Venezuela:'🇻🇪','Trinidad and Tobago':'🇹🇹',Panama:'🇵🇦',Belize:'🇧🇿',Mexico:'🇲🇽',Haiti:'🇭🇹',Jamaica:'🇯🇲',Canada:'🇨🇦'};
const L=ST.filter(q=>q.s!=TR).sort((a,b)=>b.n-a.n||a.s.localeCompare(b.s)),H=Math.ceil(L.length/2);let h='';L.forEach((q,i)=>{const c=i/H|0,r=i%H;h+=`<div style="position:absolute;left:${84+c*476}px;top:${500+r*53}px;width:436px;height:50px;font:700 29px/50px Inter;letter-spacing:-.6px;border-bottom:1px solid #ffffff1c;display:flex;white-space:nowrap"><span style="width:58px;font:400 33px/50px 'Noto Color Emoji'">${FL[q.s]}</span><span style="flex:1;color:${i<3?'#FDCB29':'#fff'}">${q.s=='Trinidad and Tobago'?'Trinidad & Tobago':q.s}</span><span style="color:#FDCB29;font-size:31px;font-weight:800">${q.n}</span></div>`});
$('end').innerHTML=`<div class=c style="top:190px;font:900 104px/1 Inter;letter-spacing:-5px;color:#FDCB29">${D.total} players</div><div class=c style="top:316px;font:800 56px/1.2 Inter;letter-spacing:-2px">from ${D.places} places outside the U.S.</div><div class=c style="top:396px;font:600 32px/1.3 Inter;color:#c9cfdd">Plus ${D.terr} from American Samoa and ${D.pr} from Puerto Rico</div>${h}<div class=c style="top:1548px;font:500 23px/1.4 Inter;color:#aab2c4">Players born abroad on NFL rosters and practice squads, ${D.date}<br>Birthplaces: ESPN, Wikidata, Wikipedia · Map: NASA Blue Marble</div>`;
$('fol').innerHTML=`<div class=c style="top:700px;font:900 130px/1.02 Inter;letter-spacing:-5px">Follow<br>for more</div><div class=c style="top:1020px;font:700 46px/1.3 Inter">Comment <span style="color:#FDCB29">LINK</span> for your<br>free recruiting GAMR link</div>`}
const E0=TE+2.1,E1=E0+5.4;""")
q("${(cur.s=='District of Columbia'?'Washington, D.C.':cur.s).toUpperCase()}<div><u>${cur.n}</u> in the NFL &nbsp;·&nbsp; <u>${cur.d}</u> draft pick${cur.d==1?'':'s'}</div>","${cur.s.toUpperCase()}<div><u>${cur.c}</u> NFL player${cur.c==1?'':'s'}</div>")
cut(" const R5=ST.map"," if(lbo>0)"," const R5=ST.map(q=>[q,q.n*done(q,t)]).filter(x=>x[1]>.5).sort((a,b)=>b[1]-a[1]),lbo=1-ss(t,TE,TE+.3);\n")
q("v/260*330","v/24*330",2)
q("top:${1392","top:${1392") if "top:${1392" in h else None
pass  # engine_draft.html already uploads the fills up front
open('web/engine_world.html','w').write(h)
r=open('src/render.cjs').read()
if 'engine_world' not in r:r=r.replace("q.url.startsWith('/?ep=draft')","q.url.startsWith('/?ep=world')?'engine_world.html':q.url.startsWith('/?ep=draft')")
open('src/render.cjs','w').write(r)
a=open('src/audio_draft.py').read().replace("D,TE=float(sys.argv[1]),float(sys.argv[2])","D,TE=float(sys.argv[1]),float(sys.argv[2]);ID=sys.argv[3] if len(sys.argv)>3 else 'draft';GAP=(2.1,5.4) if ID=='world' else (2,5.6)").replace("'still_draft/rev.json'","f'still_{ID}/rev.json'").replace("E0=TE+2;E1=E0+5.6","E0=TE+GAP[0];E1=E0+GAP[1]").replace("'fx_draft.wav'","f'fx_{ID}.wav'")
open('src/audio_draft.py','w').write(a)
c=open('src/chk.sh').read().replace('EP=draft','EP=${2:-draft}').replace('still_draft','still_${2:-draft}');open('src/chk.sh','w').write(c)# smaller tiles: full-size ones for the whole planet run four browsers out of memory and fills drop out
h=open('web/engine_world.html').read()
for a in('tex/hi_us_draft_','tex/hi_world_s_'):
    assert h.count(a)==1;h=h.replace(a,a.replace('tex/','tex/sm_'))
a="const S=new T.Scene();";assert h.count(a)==1
h=h.replace(a,"$('g').addEventListener('webglcontextlost',()=>console.log('ERR graphics lost'));"+a)
open('web/engine_world.html','w').write(h)
