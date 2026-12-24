import pandas as pd, pyarrow.parquet as pq, sys
from concurrent.futures import ProcessPoolExecutor
D=sys.argv[1]
def fum(y):
  d=pq.read_table(f'{D}/play_by_play_{y}.parquet',columns=['season','season_type','game_id','fumbled_1_player_id','fumble_lost','fumble','rusher_player_id','receiver_player_id','rush_attempt','complete_pass','two_point_attempt']).to_pandas()
  d=d[(d.two_point_attempt!=1)&d.fumbled_1_player_id.notna()]
  return d[((d.rush_attempt==1)&(d.fumbled_1_player_id==d.rusher_player_id))|((d.complete_pass==1)&(d.fumbled_1_player_id==d.receiver_player_id))]
if __name__=='__main__':
  a=pd.read_parquet(f'{D}/touches.parquet').reset_index(drop=True)
  print(pd.crosstab(a.t,a.par)); print(pd.crosstab(a.t,a.td)); print(pd.crosstab(a.t,a.ob))
  with ProcessPoolExecutor(4) as e: F=pd.concat(e.map(fum,range(1999,2027)))
  P=pd.read_parquet(f'{D}/players.parquet').drop_duplicates('gsis_id').set_index('gsis_id')
  print(list(P.columns))
  a['name']=a.pid.map(P.display_name);a['pos']=a.pid.map(P.position);a['rk']=a.pid.map(P.rookie_season)
  a['tk']=a.t&~a.td
  print('unmatched pid touches',a.name.isna().sum(), 'games',a.game_id.nunique())
  for lab,m in [('REG',a.season_type=='REG'),('REG+POST',a.season_type.notna())]:
    x=a[m]; g=x.groupby('pid').agg(name=('name','first'),pos=('pos','first'),rk=('rk','first'),tk=('tk','sum'),touch=('tk','size'),runs=('rush','sum'),g=('game_id','nunique'),last=('season','max'))
    f=F[F.season_type=='REG'] if lab=='REG' else F
    g['fum']=f.groupby('fumbled_1_player_id').size().reindex(g.index).fillna(0).astype(int)
    g['lost']=f[f.fumble_lost==1].groupby('fumbled_1_player_id').size().reindex(g.index).fillna(0).astype(int)
    g['tpg']=(g.tk/g.g).round(1); g['tkpct']=(g.tk/g.touch).round(3)
    print('\n==',lab,'ALL POSITIONS'); print(g.sort_values('tk',ascending=False).head(12).to_string(index=False))
    r=g[g.pos.isin(['RB','HB','FB'])]; print('pos counts',r.pos.value_counts().to_dict())
    r=r[r.pos!='FB']; c=r[r.rk>=1999]; q=c[c.g>=10]
    print(lab,'RBs all since 1999: total tackles',r.tk.sum(),'n',len(r)); print(r.sort_values('tk',ascending=False).head(25).to_string(index=False))
    print('rookies>=1999 & 10+ games: n',len(q),'total',q.tk.sum(),'median',q.tk.median(),'share<=med',(q.tk<=q.tk.median()).mean(),{k:int((q.tk>k).sum()) for k in(500,1000,1500,2000,2500,3000,3500)})
    print('missing rookie yr RBs w>200',r[r.rk.isna()&(r.tk>200)].name.tolist())
    print('active 2026:');print(c[c['last']==2026].sort_values('tk',ascending=False).head(10).to_string(index=False))
    print('fewest fumbles, 1000+:');print(c[c.tk>=1000].assign(per=lambda d:d.tk/d.fum.clip(lower=1)).sort_values('per',ascending=False).head(8).to_string(index=False))
    print('most fumbles:');print(c.sort_values('fum',ascending=False).head(6).to_string(index=False))
    print('per game (100+ g):');print(c[c.g>=100].sort_values('tpg',ascending=False).head(6).to_string(index=False))
