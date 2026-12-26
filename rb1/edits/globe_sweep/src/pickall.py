import json,sys
exec(open('src/pick.py').read().split("sal={}")[0].split("st=json")[0]) if 0 else None
st=json.load(open('data/st50.json'));f=next(f for f in st['features'] if f['properties']['name']==sys.argv[1]);g=f['geometry'];ys=[y for q in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]) for x,y in q[0]];a,b=min(ys),max(ys);print(a,b)
I=lambda y:a<=y<=b;T=N=D=0
for l in('nfl','nba','mlb','nhl','wnba'):
    R,m=json.load(open(f'sp/{l}_geo.json'));sp=[p for p in R if I(p['lat'])!=I(p.get('elat',p['lat']))];i=[p for p in R if I(p['lat']) and p not in sp];T+=len(i);N+=len(R)-len(sp);D+=len(sp)+m
    ov=lambda x:not -170<x<-52
    print('\n##',l,len(i),'of',len(R)-len(sp),'disputed',len(sp),'unloc',m)
    print('OVERSEAS',[(p['name'],p['team'],p['place'],round(p['lat'],2),round(p['lon']),p['city'],p['country']) for p in i if ov(p['lon'])])
    print('DISPUTED ov',[(p['name'],p['place'],round(p['lat'],2),'ESPN',p['city'],p['country']) for p in sp if ov(p['lon']) or ov(p.get('elon',-90))])
    print('US',[(p['name'],p['team'],p['place'],round(p['lon'],1)) for p in sorted(i,key=lambda p:p['lon']) if not ov(p['lon'])])
print('\nTOTAL',T,N,T/N,'worst',T/(N+D))
