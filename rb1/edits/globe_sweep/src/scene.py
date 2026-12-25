import json,urllib.request
from collections import Counter,defaultdict
B=json.load(open('data/band.json'));K=json.load(open('data/kept.json'));split=json.load(open('data/split.json'))
st=json.load(open('data/st50.json'))
def pip(x,y,r):
    c=False;j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>y)!=(r[j][1]>y) and x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: c=not c
        j=i
    return c
S={}
for f in st['features']:
    if f['properties']['iso_a2']!='US':continue
    g=f['geometry'];S[f['properties']['name']]=[q[0] for q in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
def state(p):
    for s,rs in S.items():
        if any(pip(p['lon'],p['lat'],r) for r in rs): return s
    if -125<p['lon']<-66:  # coastal cities just outside the simplified coastline: nearest vertex
        return min(S,key=lambda s:min((x-p['lon'])**2+(y-p['lat'])**2 for r in S[s] for x,y in r))
    return {'Ichikawa':'Japan','Tokyo':'Japan','Heraklion':'Greece'}[p['place']]
for p in B:p['st']=state(p)
C=Counter(p['st'] for p in B);print(C)
pts=defaultdict(list)
for p in B: pts[(round(p['lon']*5)/5,round(p['lat']*5)/5,p['st']=='Texas')].append(p)
out=[dict(lon=sum(q['lon'] for q in l)/len(l),lat=sum(q['lat'] for q in l)/len(l),n=len(l),tx=k[2]) for k,l in pts.items()]
want=[('Patrick Mahomes','KC'),('Bijan Robinson','ATL'),('Jayden Daniels','WSH'),('Kansei Matsuzawa','LV'),('Kyle Hamilton','BAL'),('Andrei Iosivas','CIN'),('Lamar Jackson','BAL'),('Jahmyr Gibbs','DET'),('Justin Jefferson','MIN'),('Derrick Henry','BAL'),('George Pickens','DAL')]
stars={}
for n,t in want:
    p=next(p for p in B if p['name']==n and p['team']==t);print(n,p['place'],p['st'],p['lon'],p['head'])
    if p['head']:urllib.request.urlretrieve(p['head'],'web/heads/%s.png'%p['id'])
    stars[n]=dict(id=p['id'],lon=p['lon'],lat=p['lat'],place=p['place'],st=p['st'],head=bool(p['head']))
tx=max(S['Texas'],key=len)
json.dump(dict(total=len(B),kept=len(K),states=C,pts=out,stars=stars,texas=tx,lat=[min(y for x,y in tx),max(y for x,y in tx)],lons=[p['lon'] for p in B]),open('web/scene.json','w'))
print(len(out),max(o['n'] for o in out),[ (round(o['lon'],1),round(o['lat'],1),o['n']) for o in sorted(out,key=lambda o:-o['n'])[:6]],len(split))
mi=[p for p in K if abs(p['lat']-25.77)<.03 and abs(p['lon']+80.2)<.1];print('Miami city, just south of the line:',len(mi),{(p['place'],round(p['lat'],2)) for p in mi})
