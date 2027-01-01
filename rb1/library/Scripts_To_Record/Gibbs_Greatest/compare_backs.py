import pandas as pd,glob,sys,os
S=sys.argv[1]
C=['game_id','season','week','season_type','rusher_player_id','rusher_player_name','receiver_player_id','receiver_player_name','rushing_yards','receiving_yards','rush_attempt','complete_pass','touchdown','td_player_id','two_point_attempt','fumble_lost','fumbled_1_player_id','lateral_rush']
fs={}
for f in glob.glob(S+'/nfl/**/play_by_play_*.parquet',recursive=True)+glob.glob(S+'/new/play_by_play_*.parquet'):fs[os.path.basename(f)]=f
import pyarrow.parquet as pq
L=[]
for f in sorted(fs.values()):
  n=set(pq.read_schema(f).names);d=pd.read_parquet(f,columns=[c for c in C if c in n]);L.append(d[d.season_type=='REG'])
d=pd.concat(L);d=d[d.two_point_attempt!=1]
print(d.season.min(),d.season.max(),d[d.season==d.season.max()].week.max())
r=d[d.rusher_player_id.notna()&(d.rush_attempt==1)]
R=r.groupby(['rusher_player_id','season','week']).agg(car=('rush_attempt','sum'),ry=('rushing_yards','sum'),x20=('rushing_yards',lambda v:(v>=20).sum()),x40=('rushing_yards',lambda v:(v>=40).sum())).rename_axis(['id','season','week'])
c=d[d.receiver_player_id.notna()&(d.complete_pass==1)]
Q=c.groupby(['receiver_player_id','season','week']).agg(rec=('complete_pass','sum'),cy=('receiving_yards','sum')).rename_axis(['id','season','week'])
t=d[(d.touchdown==1)&d.td_player_id.notna()&((d.td_player_id==d.rusher_player_id)|(d.td_player_id==d.receiver_player_id))]
TD=t.groupby(['td_player_id','season','week']).size().rename('td').rename_axis(['id','season','week'])
g=pd.concat([R,Q,TD],axis=1).fillna(0).reset_index().sort_values(['id','season','week'])
nm=pd.concat([r[['rusher_player_id','rusher_player_name']].set_axis(['id','n'],axis=1)]).drop_duplicates('id',keep='last').set_index('id').n
g['n']=g.id.map(nm);g['scr']=g.ry+g.cy;g.to_pickle(S+'/rbg.pkl')
gid=g[(g.n=='J.Gibbs')&(g.season>=2023)].id.unique();print(gid)
G=g[g.id==gid[0]];print(G.groupby('season')[['car','ry','rec','cy','td','x20','x40']].sum().assign(g=G.groupby('season').size()));N=len(G);print('games',N,G[['car','ry','rec','cy','td','scr','x20','x40']].sum().to_dict())
first=g.groupby('id').season.min();car=g.groupby('id').car.sum();k=car[car>=200].index;k=[i for i in k if first[i]>1999]
h=g[g.id.isin(k)].copy();h['gn']=h.groupby('id').cumcount()+1;z=h[h.gn<=N].groupby('id').agg(n=('n','last'),y0=('season','min'),g=('gn','max'),car=('car','sum'),ry=('ry','sum'),rec=('rec','sum'),cy=('cy','sum'),td=('td','sum'),scr=('scr','sum'),x20=('x20','sum'),x40=('x40','sum'))
z=z[z.car>=200];z['ypc']=z.ry/z.car;z['ypt']=z.scr/(z.car+z.rec);z['tdg']=z.td/z.g
print('backs',len(z))
for m in['td','scr','ry','x20','x40']:print(m,z.sort_values(m,ascending=False).head(8)[['n','y0','g',m]].values.tolist())
for m in['ypc','ypt']:print(m,z[z.car>=500].sort_values(m,ascending=False).head(8)[['n','y0','g','car',m]].round(2).values.tolist())
