# web/covers.json: one entry per video. Columns on the map = that video's own players from that state.
import json
exec(open('src/episodes.py').read().split("Y=lambda")[0])
R=json.load(open('sp/nfl_geo.json'))[0]
tx=[p for p in R if 25.8<=p['lat']<=36.6 and -107<p['lon']<-93.4 and region(p)=='Texas']
A=dict(ms_nfl=('Mississippi','NFL players','🇺🇸','Mississippi','🇲🇦','Casablanca'),fl_nfl=('Florida','NFL players','🇺🇸','Florida','🇹🇼','Taipei'),ga_nfl=('Georgia','NFL players','🇺🇸','Georgia','🇨🇳','Shanghai'),ks_nfl=('Kansas','NFL players','🇺🇸','Kansas','🇬🇷','Athens'),tx_nfl=('Texas','NFL players','🇺🇸','Texas','🇯🇵','Tokyo'),sc_nfl=('South Carolina','NFL players','🇺🇸','South Carolina','🇺🇸','Los Angeles'),ca_nba=('California','NBA players','🇺🇸','California','🇬🇷','Athens'),
 id_nhl=('Idaho','NHL players','🇺🇸','Idaho','🇨🇭','Switzerland'),ma_all=('Massachusetts','Pro athletes','🇺🇸','Massachusetts','🇪🇸','Spain'),al_nfl=('Alabama','NFL players','🇺🇸','Alabama','🇺🇸','San Diego'),nv_cfb=('Nevada','D1 players','🇺🇸','Nevada','🇪🇸','Madrid'))
O={}
for k,(s,l,f1,a,f2,b) in A.items():
    B=tx if k=='tx_nfl' else [p for p in json.load(open(f'sp/{k}_band.json')) if p['st']==s]
    O[k]=dict(state=s,l1=l,l2='level with '+s,f1=f1,a=a,f2=f2,b=b,pts=[[p['lon'],p['lat']] for p in B]);print(k,len(B))
json.dump(O,open('web/covers.json','w'))
# whole-country cover for the state tour
from draft_pts import P as DP
O['draft']=dict(state='USA',l1='NFL players',l2='ranked by state',f1='',a='',f2='',b='',pill='<em>🏈</em>Where does yours rank?',pts=DP);json.dump(O,open('web/covers.json','w'))
W=json.load(open('web/ep_world.json'))
O['world']=dict(state='WORLD',l1='NFL players',l2='born outside the U.S.',f1='',a='',f2='',b='',pill='<em>🌍</em>Which country has the most?',pts=[[p['lon'],p['lat']] for p in W['pts'] if p['s']!='American Samoa' for _ in range(p['n'])]);json.dump(O,open('web/covers.json','w'))
