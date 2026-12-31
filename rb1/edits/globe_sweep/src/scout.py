# scout.py <State> : band count + who is there, before writing the episode
import sys
exec(open('src/episodes.py').read().split("EP=dict(")[0])
from collections import Counter
R=json.load(open('data/kept.json'))+json.load(open('data/split.json'));json.dump([R,6],open('sp/nfl_geo.json','w'))
us=json.load(open('web/states-10m.json')) if os.path.exists('web/states-10m.json') else None
s=sys.argv[1];LAT=(float(sys.argv[2]),float(sys.argv[3]))
inn=lambda y:LAT[0]<=y<=LAT[1]
ok=[];dis=[]
for p in R:
    if 'elat' in p and p['place'].split(',')[0].lower()==(p['city'] or '').lower() and p['country']=='USA' and abs(p['lat']-p['elat'])+abs(p['lon']-p['elon'])>1.2:p['lat'],p['lon']=p['elat'],p['elon']
    p['st']=st2(p);a=inn(p['lat']);b=inn(p['elat']) if 'elat' in p else a
    if a and b:ok.append(p)
    elif a or b:dis.append(p)
print('in',len(ok),'disputed',len(dis),Counter(p['st'] or p['country'] for p in ok).most_common(25))
print('OVERSEAS',[(p['name'],p['place'],p['country'],round(p['lat'],2),round(p['lon'],1)) for p in ok if p['st'] not in S10])
print('DISPUTED',[(p['name'],p['place'],p['country'],p['city'],p['state']) for p in dis])
for st in(s,'Louisiana','Texas','Alabama','Arkansas','Oklahoma','New Mexico'):
    print('##',st,[(p['name'],p['team'],p['pos'],p['place'],round(p['lon'],1)) for p in sorted(ok,key=lambda p:p['lon']) if p['st']==st and (st==s or len([1 for q in ok if q['st']==st])<100)])
print('towns',Counter((p['place'],p['st']) for p in ok).most_common(12))
