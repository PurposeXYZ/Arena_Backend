import json,sys
exec(open('src/rank.py').read().split("if __name__")[0].split("def locate")[0].split("def espn")[0].split("src=open")[0])
st=json.load(open('data/st50.json'))
def band(s):
    f=next(f for f in st['features'] if f['properties']['name']==s);g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    la=[y for q in ps for x,y in q[0]];return min(la),max(la)
sal={}
import glob
for f in glob.glob('data/r[0-9]*.json'):
    for g in json.load(open(f))['athletes']:
        for a in g['items']:sal[a['id']]=(a.get('contract')or{}).get('salary',0) or 0
for lg,s in(('nfl','South Carolina'),('nba','California'),('nhl','Idaho')):
    a,b=band(s);R,_=json.load(open(f'sp/{lg}_geo.json'));I=lambda p,k='lat':a<=p.get(k,p['lat'])<=b
    sp=[p for p in R if I(p)!=I(p,'elat')];i=[p for p in R if I(p) and p not in sp]
    print('\n##',lg,s,round(a,2),round(b,2),'in',len(i),'of',len(R)-len(sp),'disputed',len(sp),'worst',round(len(i)/len(R),4))
    ov=lambda x:not -170<x<-52
    print('OVERSEAS',[(p['name'],p['team'],p['place'],round(p['lat'],1),p['city'],p['country']) for p in i if ov(p['lon'])])
    print('DISPUTED w/ overseas',[(p['name'],p['place'],round(p['lat'],1),'ESPN',p['city'],p['country']) for p in sp if ov(p['lon']) or ov(p.get('elon',-90))])
    t=sorted((p for p in i if not ov(p['lon'])),key=lambda p:-(p.get('sal') or sal.get(p['id'],0)))[:60]
    print('TOP',[(p['name'],p['team'],p['place'],p['city'],p['state'],round(p['lon']),p['src'][0]) for p in sorted(t,key=lambda p:p['lon'])])
