import json
from collections import Counter
K=json.load(open('data/kept.json'));split=json.load(open('data/split.json'));A=K+split
st=json.load(open('data/st50.json'));w=json.load(open('data/st50.json'))
B={};LON={}
for f in st['features']:
    if f['properties']['iso_a2']!='US':continue
    g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    q=max(ps,key=lambda q:len(q[0]));B[f['properties']['name']]=(min(y for r in ps for x,y in r[0]),max(y for r in ps for x,y in r[0]));LON[f['properties']['name']]=(min(x for x,y in q[0]),max(x for x,y in q[0]))
# strict: both sources must agree about being inside the band
def cnt(a,b,k='lat',e='elat',P=A):
    ok=[p for p in P if (a<=p[k]<=b)==(a<=p.get(e,p[k])<=b)];return sum(a<=p[k]<=b for p in ok),len(ok)
for s in ['Florida','Ohio','Alabama','South Carolina','Pennsylvania','Georgia','Hawaii','Louisiana','Mississippi']:
    i,t=cnt(*B[s]);l,t2=cnt(*LON[s],'lon','elon');print(s,[round(x,2) for x in B[s]],'LAT',i,t,f'{i/t:.0%}','| LON',l,f'{l/t2:.0%}')
for g in(['QB'],['RB','FB'],['WR'],['CB'],['QB1']):
    P=[p for p in A if p['pos'] in g]
    if P:i,t=cnt(*B['Texas'],P=P);print('Texas band',g,i,t,f'{i/t:.0%}')
i,t=cnt(-90,0);print('southern hemisphere',i,Counter(p['country']+':'+p['place'] for p in A if p['lat']<0))
print('one line: farthest north',max(A,key=lambda p:p['lat'])['name'],max(A,key=lambda p:p['lat'])['place'])
import numpy as np
la=np.array([p['lat'] for p in K]);print('median lat',np.median(la),'mid-50%',np.percentile(la,[25,75]))
