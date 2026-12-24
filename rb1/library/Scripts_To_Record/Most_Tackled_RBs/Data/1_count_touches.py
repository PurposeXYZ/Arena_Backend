import pandas as pd, pyarrow.parquet as pq, sys
from concurrent.futures import ProcessPoolExecutor
D=sys.argv[1]
def f(y):
  p=f'{D}/play_by_play_{y}.parquet'; have=set(pq.ParquetFile(p).schema.names)
  tc=[c for c in ['solo_tackle_1_player_id','solo_tackle_2_player_id','assist_tackle_1_player_id','tackle_with_assist_1_player_id','tackle_for_loss_1_player_id'] if c in have]
  c=['game_id','season','season_type','week','game_date','play_type','rusher_player_id','receiver_player_id','complete_pass','rush_attempt','qb_kneel','out_of_bounds','touchdown','fumble','fumble_lost','two_point_attempt','play_deleted','aborted_play','desc','yards_gained']
  d=pq.read_table(p,columns=[x for x in c if x in have]+tc).to_pandas()
  mx=d.game_date.max(); n=d.game_id.nunique()
  d['pid']=d.rusher_player_id.where((d.rush_attempt==1)&d.rusher_player_id.notna())
  d['pid']=d.pid.fillna(d.receiver_player_id.where(d.complete_pass==1))
  d=d[d.pid.notna()&(d.two_point_attempt!=1)&(d.qb_kneel!=1)]
  d['t']=d[tc].notna().any(axis=1)
  # tackler named in parentheses, cross-check
  d['par']=d.desc.str.contains(r'\((?:[A-Z][A-Za-z]*\.|\d+-)',regex=True)
  d['rush']=d.rush_attempt==1
  d['ob']=d.desc.str.contains('ob at|out of bounds|pushed|ran ob',regex=True)
  d['td']=d.touchdown==1
  return d[['season','season_type','game_id','game_date','pid','t','par','rush','ob','td','fumble_lost']],(y,mx,n)
if __name__=='__main__':
  with ProcessPoolExecutor(4) as e: r=list(e.map(f,range(1999,2027)))
  a=pd.concat([x[0] for x in r]); a.to_parquet(f'{D}/touches.parquet')
  print([x[1] for x in r][-2:])
  print(a.groupby('season')[['t','par','ob','td']].mean().round(3).T.to_string())
  print(pd.crosstab(a.t,a.par)); print(pd.crosstab(a.t,a.td)); print(pd.crosstab(a.t,a.ob))
  P=pd.read_parquet(f'{D}/players.parquet'); print(list(P.columns))
