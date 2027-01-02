# career curves per game (with a touch) for every back since 2000: touchdowns and scrimmage yards
import pandas as pd,json,sys
S=sys.argv[1];g=pd.read_pickle(S+'/rbg.pkl');first=g.groupby('id').season.min();car=g.groupby('id').car.sum()
p=pd.read_parquet(S+'/nfl/players.parquet');print([c for c in p.columns if any(k in c for k in('gsis','espn','head','pos','name','rook'))])
pos=p.set_index('gsis_id').position
K=[i for i in car.index if car[i]>=100 and first[i]>1999 and pos.get(i) in('RB','FB','HB')]
out=[]
nm=p.set_index('gsis_id').display_name
for i in K:
  d=g[g.id==i].sort_values(['season','week']);out.append(dict(id=i,n=nm[i],td=d.td.cumsum().astype(int).tolist(),y=d.scr.cumsum().astype(int).tolist()))
out.sort(key=lambda o:-(o['td'][min(62,len(o['td'])-1)]));json.dump(out,open(S+'/gv/data.json','w'));print(len(out),[(o['n'],o['td'][62]) for o in out if len(o['td'])>62][:12]);print([(o['n'],o['y'][62]) for o in sorted([o for o in out if len(o['y'])>62],key=lambda o:-o['y'][62])[:10]])
