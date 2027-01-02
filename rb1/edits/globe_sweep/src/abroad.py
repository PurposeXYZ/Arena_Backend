# everyone either source puts outside the 50 states + D.C.
import json
exec(open('src/episodes.py').read().split("EP=dict(")[0])
R=json.load(open('data/kept.json'))+json.load(open('data/split.json'));json.dump([R,6],open('sp/nfl_geo.json','w'))
n=0
for p in sorted(R,key=lambda p:(p['country'] or '?',p['name'])):
    s=st2(p);us=s in S10 and s not in('Puerto Rico','Guam','American Samoa','United States Virgin Islands') and -170<p['lon']<-66 and p['lat']>18
    if not us or p['country']!='USA':
        n+=1;print(p['name'],'|',p['team'],p['pos'],'|',p['src'],p['place'],round(p['lat'],1),round(p['lon'],1),s,'| ESPN',p['city'],p['state'],p['country'],'|','' if p['head'] else 'NOHEAD',p['college'])
print(n)
