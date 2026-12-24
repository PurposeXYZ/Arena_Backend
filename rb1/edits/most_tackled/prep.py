import pandas as pd,sys,json,urllib.request,concurrent.futures as cf
D,O=sys.argv[1:]
P=pd.read_parquet(D+'/players.parquet');t=pd.read_parquet(D+'/touches.parquet').reset_index(drop=True)
N=['Frank Gore','LaDainian Tomlinson','Adrian Peterson','Edgerrin James','Steven Jackson','Derrick Henry','LeSean McCoy','Matt Forte','Ricky Williams','Marshawn Lynch','Christian McCaffrey','Saquon Barkley']
reg=t[t.season_type=='REG'];cnt=reg.pid.value_counts();ids={}
for n in N:
  q=P[(P.display_name==n)&(P.position=='RB')];q=q.assign(c=q.gsis_id.map(cnt).fillna(0)).sort_values('c').iloc[-1];ids[n]=(q.gsis_id,int(float(q.espn_id)))
def g(n):
  try:
    b=urllib.request.urlopen(f'https://a.espncdn.com/i/headshots/nfl/players/full/{ids[n][1]}.png',timeout=15).read();open(f"{O}/faces/{n.replace(' ','_')}.png",'wb').write(b);return n,ids[n],len(b)
  except Exception as e:return n,ids[n],str(e)
with cf.ThreadPoolExecutor(4) as e: [print(x) for x in e.map(g,N)]
x=reg[reg.pid==ids['Frank Gore'][0]].groupby('season').game_id.nunique();json.dump([int(v) for v in x.cumsum()],open(O+'/gore_seasons.json','w'));print(len(x),x.cumsum().tolist())
