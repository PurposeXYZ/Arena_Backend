import pandas as pd,pyarrow.parquet as pq,sys,json
D,O=sys.argv[1:];ids={'Adrian Peterson':10452,'Ricky Williams':1756}
P=pd.read_parquet(D+'/players.parquet');t=pd.read_parquet(D+'/touches.parquet').reset_index(drop=True);r={}
for n,e in ids.items():
  g=P[P.espn_id.astype(str).str.replace('.0','')==str(e)].gsis_id.iloc[0]
  games=t[(t.pid==g)&(t.season_type=='REG')][['game_id','game_date']].drop_duplicates().sort_values('game_date').game_id.tolist();x=[]
  for y in range(1999,2022):
    d=pq.read_table(f'{D}/play_by_play_{y}.parquet',columns=['game_id','season_type','fumbled_1_player_id','rusher_player_id','receiver_player_id','rush_attempt','complete_pass','two_point_attempt']).to_pandas()
    d=d[(d.season_type=='REG')&(d.two_point_attempt!=1)&(d.fumbled_1_player_id==g)&(((d.rush_attempt==1)&(d.rusher_player_id==g))|((d.complete_pass==1)&(d.receiver_player_id==g)))]
    x+=[games.index(i)+1 for i in d.game_id]
  r[n]=x;print(n,len(x))
json.dump(r,open(O+'/fum.json','w'))
