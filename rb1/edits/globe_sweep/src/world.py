# NFL players born outside the 50 states + D.C. -> web/ep_world.json. Sources: Wikidata + ESPN + a published country-by-country list, conflicts settled by hand.
import json,csv,re,os,urllib.request
from collections import Counter,defaultdict
exec(open('src/episodes.py').read().split("EP=dict(")[0])
R=json.load(open('data/kept.json'))+json.load(open('data/split.json'))
# born in the US despite what one source says, or not settled
OUT={'Brandon Aubrey','Nick Whiteside','Ahmed Hassanein','Mac Jones',"Kei'Trel Clark",'Deatrich Wise Jr.','Anthony Lucas','Jaylinn Hawkins'}
# settled by hand: country, lat, lon (approx=True when only the country is confirmed)
FIX={'Alaric Jackson':('Canada',42.3,-83.0,'Windsor'),'Ali Gaye':('Gambia',13.45,-16.5,''),'Josh Harris':('Germany',50.55,9.68,'Fulda'),'Mike Jackson':('Germany',50.11,8.68,'Frankfurt'),'Thomas Incoom':('Ghana',5.6,-.2,''),
'Laken Tomlinson':('Jamaica',18.1,-77.5,''),'Patrick Jones II':('Japan',35.28,139.67,'Yokosuka'),'Michael Carter':('Japan',35.7,139.5,''),'Max Iheanachor':('Nigeria',6.5,3.4,''),'Obinna Eze':('Nigeria',6.5,3.4,''),'Chukwuma Okorafor':('Nigeria',6.5,3.4,''),
'Eku Leota':('Samoa',-13.88,-171.56,'Falefa'),'Javon Kinlaw':('Trinidad and Tobago',10.55,-61.35,''),'Jermaine Eluemunor':('United Kingdom',51.5,-.1,'London'),'Nephi Sewell':('American Samoa',-14.33,-170.75,''),
'Giovanni Manu':('Tonga',-21.14,-175.2,"Nuku'alofa"),'Rene Konga':('Cameroon',3.9,11.5,''),'Seydou Traore':('France',48.86,2.35,''),'Darrell Baker Jr.':('Panama',9.0,-79.5,'Panama City'),'Federico Maranges':('Puerto Rico',18.47,-66.3,'Dorado')}
c=json.load(open('data/foreign_list.json'))['query']['pages'][0]['revisions'][0]['slots']['main']['content']
for n in('Ben|Chukwuma','Adedayo|Odeleye','Laki|Tasi'):
    i=c.find('{{sortname|'+n);print('list row',n,re.sub(r'\s+',' ',c[i-90:i+40]) if i>0 else 'NONE')
if 'sortname|Ben|Chukwuma' in c:FIX['Benjamin Chukwuma']=('Nigeria',6.5,3.4,'')
W=json.load(open('web/world10.json'));
# point in polygon on decoded topology
T=W['transform'];arcs=[]
for a in W['arcs']:
    x=y=0;o=[]
    for d in a:x+=d[0];y+=d[1];o.append((x*T['scale'][0]+T['translate'][0],y*T['scale'][1]+T['translate'][1]))
    arcs.append(o)
ring=lambda ids:[q for i in ids for q in(arcs[i] if i>=0 else arcs[~i][::-1])]
CT={}
for g in W['objects']['countries']['geometries']:
    ps=[g['arcs']] if g['type']=='Polygon' else g.get('arcs',[]);CT[g['properties']['name']]=[ring(p[0]) for p in ps]
def inp(r,x,y):
    k=False;j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>y)!=(r[j][1]>y) and x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]:k=not k
        j=i
    return k
def ctry(la,lo):
    for n,rs in [('Lesotho',CT['Lesotho'])]+list(CT.items()):  # Lesotho sits in a hole in South Africa
        if any(inp(r,lo,la) for r in rs):return n
    return min(((min((x-lo)**2+(y-la)**2 for r in rs for x,y in r),n) for n,rs in CT.items() if rs))[1]
RO=json.loads(json.dumps(R));ids={p['name'] for p in R}
import glob
NEW={'Laki Tasi':('Samoa',-13.83,-171.77,''),'Adedayo Odeleye':('Nigeria',6.5,3.4,'')}
for f in glob.glob('data/r*.json'):  # Tasi has no town on ESPN, so the locator drops them; news profile: born in Samoa
    for g in json.load(open(f))['athletes']:
        for a in g['items']:
            if a['displayName'] in NEW and a['displayName'] not in ids:
                n=a['displayName'];FIX[n]=NEW[n];R.append(dict(id=a['id'],name=n,team=json.load(open(f))['team']['abbreviation'],pos=a['position']['abbreviation'],head=a.get('headshot',{}).get('href'),lat=0,lon=0,place='',country='',state=None,city=None,src='hand'))
B=[]
for p in R:
    if p['name'] in OUT:continue
    if p['name'] in FIX:
        if p['name'] in('Josh Harris','Mike Jackson','Michael Carter') and p['team'] not in('LAC','CAR','TEN'):continue
        p['ct'],p['lat'],p['lon'],p['place']=FIX[p['name']];p['src']='hand'
    else:
        s=st2(p);us=s in S10 and s not in('Puerto Rico','Guam','American Samoa') and p['lat']>18
        if us and p['country'] in('USA',None) and not(p['lon']>-67.5 and p['lat']<30 or p['lat']<24.4 and p['lon']>-100):continue
        p['ct']=ctry(p['lat'],p['lon'])
        if p['ct']=='United States of America':print('  US?',p['name'],p['place'],p['city'],p['country']);continue
    if p['place'].startswith('Q3'):p['place']=p['city']
    B.append(p)
TERR={'American Samoa','Puerto Rico'}
C=Counter(p['ct'] for p in B);N=sum(v for k,v in C.items() if k not in TERR);print(N,'players',len([k for k in C if k not in TERR]),'places',C.most_common())
NICK=dict(ARI='Cardinals',ATL='Falcons',BAL='Ravens',BUF='Bills',CAR='Panthers',CHI='Bears',CIN='Bengals',CLE='Browns',DAL='Cowboys',DEN='Broncos',DET='Lions',GB='Packers',HOU='Texans',IND='Colts',JAX='Jaguars',KC='Chiefs',LAC='Chargers',LAR='Rams',LV='Raiders',MIA='Dolphins',MIN='Vikings',NE='Patriots',NO='Saints',NYG='Giants',NYJ='Jets',PHI='Eagles',PIT='Steelers',SEA='Seahawks',SF='49ers',TB='Buccaneers',TEN='Titans',WSH='Commanders')
ORDER=[l.strip() for l in '''Australia,New Zealand,Tonga,Samoa,American Samoa,Japan,Taiwan,Hong Kong,Kenya,Zimbabwe,Lesotho,South Africa,Gabon,Cameroon,Nigeria,Ghana,Liberia,Guinea,Gambia,Greece,Italy,Austria,Germany,Denmark,Netherlands,Belgium,France,United Kingdom,Ireland,Brazil,Venezuela,Trinidad and Tobago,Panama,Belize,Mexico,Haiti,Jamaica,Canada'''.split(',')]
assert set(ORDER)==set(C)-{'Puerto Rico'},(set(ORDER)^set(C))
PICK={'Canada':['Chuba Hubbard','Chase Brown','Jevon Holland','Elic Ayomanor','Theo Johnson','Joshua Palmer'],'Nigeria':['David Onyemata','Moro Ojomo','Samson Ebukam','Princely Umanmielen','David Ojabo','Emmanuel Ogbah'],'Australia':['Jordan Mailata','Daniel Faalele','Michael Dickson','Tory Taylor','Laekin Vakalahi','Mitch Wishnowsky'],
'Germany':['Mike Jackson','Marlin Klein','Josh Harris','Lorenz Metz','Julius Welschof','Kilian Zierer'],'American Samoa':['Penei Sewell','Frankie Luvu','Francis Mauigoa','Jonah Savaiinaea','Noah Sewell','Daniel Ekuale'],'United Kingdom':['Jermaine Eluemunor','Charlie Smyth','Mapalo Mwansa','David Olajiga','Travis Clayton']}
crews={}
for s in ORDER:
    m=[p for p in B if p['ct']==s and p['head']]
    if s in PICK:
        m=[next((q for q in m if q['name']==n),None) or print('!! missing',n) for n in PICK[s]];m=[q for q in m if q]
    F=[]
    for p in m[:6]:
        f=f"web/heads/{p['id']}.png"
        if not os.path.exists(f):urllib.request.urlretrieve(p['head'],f)
        a,_,b=p['name'].partition(' ');F.append([p['id'],a,b,p['lon'],p['lat'],NICK[p['team']]])
    crews[s]=F;print(s,C[s],[(q[1]+' '+q[2],q[5]) for q in F])
pts=defaultdict(list)
for p in B:
    if p['ct'] in ORDER:pts[(round(p['lon']),round(p['lat']),p['ct'])].append(p)
json.dump(dict(id='world',total=N,places=len([k for k in C if k not in TERR]),terr=C['American Samoa'],pr=C['Puerto Rico'],date='Jan 2 2027',order=ORDER,st={s:C[s] for s in ORDER},crews=crews,pts=[dict(lon=sum(q['lon'] for q in l)/len(l),lat=sum(q['lat'] for q in l)/len(l),n=len(l),s=k[2]) for k,l in pts.items()]),open('web/ep_world.json','w'))
w=csv.writer(open('sp/world_players.csv','w'));w.writerow('name team pos country town source'.split())
for p in sorted(B,key=lambda p:(p['ct'],p['name'])):w.writerow([p['name'],p['team'],p['pos'],p['ct'],p['place'],p['src']])
json.dump({n:list(v) for n,v in FIX.items()},open('data/birth_fix.json','w'))
old={p['name']:p for p in RO};print('wrong in the state videos:',[(n,st2(old[n])) for n in FIX if n in old and st2(old[n]) in S10 and FIX[n][0] not in TERR])
