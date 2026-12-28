# which US state a birthplace is in: detailed 10m borders, ESPN's own state when the town name matches
import json
_t=json.load(open('data/states-10m.json'));_k,_o=_t['transform']['scale'],_t['transform']['translate'];_A=[]
for a in _t['arcs']:
    x=y=0;r=[]
    for d in a:x+=d[0];y+=d[1];r.append((x*_k[0]+_o[0],y*_k[1]+_o[1]))
    _A.append(r)
def _ring(ix):
    r=[]
    for i in ix:r+=(_A[i] if i>=0 else _A[~i][::-1])[1 if r else 0:]
    return r
S10={g['properties']['name']:[[_ring(q) for q in p] for p in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']])] for g in _t['objects']['states']['geometries']}
BX={s:(min(x for p in P for x,_ in p[0]),max(x for p in P for x,_ in p[0]),min(y for p in P for _,y in p[0]),max(y for p in P for _,y in p[0])) for s,P in S10.items()}
def _pip(x,y,r):
    c=False;j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>y)!=(r[j][1]>y) and x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]:c=not c
        j=i
    return c
def geo10(x,y):
    for s,(a,b,c,d) in BX.items():
        if a<=x<=b and c<=y<=d and any(_pip(x,y,p[0]) and not any(_pip(x,y,h) for h in p[1:]) for p in S10[s]):return s
