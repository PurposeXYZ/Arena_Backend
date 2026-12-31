import pandas as pd,glob,json,urllib.request,hashlib,collections,concurrent.futures as cf
c=['season','season_type','week','game_id','game_date','sack','passer_player_id','two_point_attempt','qb_dropback','yards_gained']
F=[f for f in sorted(glob.glob('nfl/play_by_play_*.parquet')) if '2026' not in f]+['new/play_by_play_2026.parquet']
with cf.ThreadPoolExecutor(4) as e:d=pd.concat(e.map(lambda f:pd.read_parquet(f,columns=c),F))
d=d[(d.season_type=='REG')&(d.two_point_attempt!=1)&d.passer_player_id.notna()]
P=pd.read_parquet('nfl/players.parquet').drop_duplicates('gsis_id').set_index('gsis_id')
d=d[(d.passer_player_id.map(P.position)=='QB')&(d.passer_player_id.map(P.rookie_season)>=1999)]
g=d.groupby(['passer_player_id','game_date','game_id']).agg(k=('sack','sum'),s=('season','first')).reset_index().sort_values('game_date')
out=[]
for i,x in g.groupby('passer_player_id'):
  if len(x)>=10:out.append(dict(id=i,n=P.display_name[i],sk=int(x.k.sum()),g=len(x),c=[int(v) for v in x.k.cumsum()],s=[int(v) for v in x.s]))
out.sort(key=lambda x:-x['sk']);json.dump(out,open('qb/data.json','w'));print(len(out),sum(o['sk'] for o in out),[(o['n'],o['sk']) for o in out[:6]])
def get(u):
  try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=12).read()
  except Exception:return None
def f(o):
  q=P.loc[o['id']];b=None;e=q.espn_id
  if pd.notna(e) and str(e):b=get(f'https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/{int(float(e))}.png&w=350&h=254')
  if not b and isinstance(q.headshot,str) and q.headshot:b=get(q.headshot.replace('f_auto,q_auto','f_png,w_350'))
  return o,b
with cf.ThreadPoolExecutor(8) as e:R=list(e.map(f,out))
h=collections.Counter(hashlib.md5(b).hexdigest() for _,b in R if b);miss=[]
for r,(o,b) in enumerate(R):
  if b and h[hashlib.md5(b).hexdigest()]==1:open(f"qb/hs/{o['id']}.png",'wb').write(b)
  else:miss.append((r+1,o['n'],o['sk']))
print('photos',len(out)-len(miss),'missing',len(miss),miss)
