import pandas as pd,glob,sys,re
from concurrent.futures import ThreadPoolExecutor as T
c=['season','season_type','week','game_id','game_date','play_id','posteam','defteam','sack','yards_gained','passer_player_id','passer_player_name','fumble_lost','qb_dropback','two_point_attempt','desc','sack_player_id','sack_player_name','half_sack_1_player_id','half_sack_1_player_name','half_sack_2_player_id','half_sack_2_player_name','play_deleted']
F=[f for f in sorted(glob.glob('nfl/play_by_play_*.parquet')) if '2026' not in f]+['new/play_by_play_2026.parquet']
d=pd.concat(T(4).map(lambda f:pd.read_parquet(f,columns=c),F));print('latest',d[d.sack.notna()].game_date.max(),'dupes',d.duplicated(['game_id','play_id']).sum())
d=d[(d.season_type=='REG')&(d.two_point_attempt!=1)]
p=pd.read_parquet('nfl/players.parquet').drop_duplicates('gsis_id').set_index('gsis_id')
s=d[(d.sack==1)&d.passer_player_id.notna()].copy();s['pos']=s.passer_player_id.map(p.position);print('sacks',len(s),'no passer',((d.sack==1)&d.passer_player_id.isna()).sum(),'non-QB',(s.pos!='QB').sum())
ln=s.passer_player_name.str.split('.').str[-1];print('name in text',round(sum(str(a) in str(b) for a,b in zip(ln,s.desc))/len(s)*100,2))
q=s[s.pos=='QB'];g=d[d.passer_player_id.notna()|(d.qb_dropback==1)];gm=d[d.passer_player_id.notna()].groupby('passer_player_id').game_id.nunique();db=d[d.passer_player_id.notna()&(d.qb_dropback==1)].groupby('passer_player_id').size()
t=q.groupby('passer_player_id').agg(n=('sack','size'),yds=('yards_gained','sum'),a=('season','min'),b=('season','max'));t['g']=gm;t['db']=db;t['pg']=(t.n/t.g).round(2);t['pct']=(t.n/t.db*100).round(1);t['rk']=p.rookie_season.reindex(t.index);t['name']=p.display_name.reindex(t.index)
t=t.sort_values('n',ascending=False);print(t.head(16).to_string(index=False))
for lab,u in [('all',t),('10+g',t[t.g>=10]),('10+g rookie99+',t[(t.g>=10)&(t.rk>=1999)])]:print(lab,len(u),'median',u.n.median(),{k:int((u.n>=k).sum()) for k in (100,200,300,400,500,600)},'total',u.n.sum())
u=t[t.db>=2000];print('LOW\n',u.sort_values('pct').head(6)[['name','n','g','pg','pct']],'\nHIGH\n',u.sort_values('pct').tail(6)[['name','n','g','pg','pct']])
y=q.groupby(['passer_player_id','season']).size().sort_values(ascending=False).head(6);print([(p.display_name[i],k,v) for (i,k),v in y.items()])
y=q.groupby(['passer_player_id','game_id']).size().sort_values(ascending=False).head(4);print([(p.display_name[i],k,v) for (i,k),v in y.items()])
R=t.index[0];r=q[q.passer_player_id==R];print(r.groupby('season').size().to_dict());print(r.groupby('posteam').size().to_dict(),r.groupby('defteam').size().sort_values(ascending=False).head(5).to_dict(),'fum lost',r.fumble_lost.sum())
v=pd.concat([r.groupby('sack_player_name').size(),r.groupby('half_sack_1_player_name').size()*.5,r.groupby('half_sack_2_player_name').size()*.5]).groupby(level=0).sum().sort_values(ascending=False);print(v.head(6).to_dict(),'different sackers',len(v));print(t[(t.b==2026)].head(8)[['name','n']].to_string(index=False))
print('=====');x=r[r.season==2023];print(x[['game_date','week','sack_player_name','yards_gained','desc']].to_string())
ad=d[(d.season==2023)&(d.passer_player_id==R)];print('2023 rodgers plays',len(ad))
g23=pd.read_parquet('nfl/play_by_play_2023.parquet');z=g23[(g23.game_id==x.game_id.iloc[0])].sort_values('play_id');i=list(z.play_id).index(x.play_id.iloc[0]);print(z.iloc[max(0,i-6):i+4][['play_id','posteam','play_type','desc']].to_string(max_colwidth=150))
fl=pd.concat([r[r.sack_player_name=='L.Floyd'],r[(r.half_sack_1_player_name=='L.Floyd')|(r.half_sack_2_player_name=='L.Floyd')]]);print('Floyd',fl.groupby(['season','defteam']).size().to_dict())
bad=s[[str(a) not in str(b) for a,b in zip(ln,s.desc)]];print('mismatch top',bad.passer_player_name.value_counts().head(6).to_dict());print(bad[bad.passer_player_id==R].desc.head(5).tolist(), (bad.passer_player_id==R).sum())
print('Rodgers 2026 games',sorted(r[r.season==2026].week.unique()),'latest PIT',d[(d.season==2026)&(d.posteam=='PIT')].game_date.max(),'LA',d[(d.season==2026)&(d.posteam=='LA')].game_date.max(), 'Carr 2002 yds',q[(q.passer_player_id=='00-0020608')&(q.season==2002)].yards_gained.sum())
m=u if False else t[(t.g>=10)&(t.rk>=1999)];print(m.sort_values('n').iloc[len(m)//2-3:len(m)//2+3][['name','n']].to_string(index=False))
print('#####',{k:int((m.n>k).sum()) for k in (100,200,300,400,500)},'group',len(m),'total',m.n.sum(),'half<=72',(m.n<=72).sum())
o='00-0026498';print('Stafford 2026 weeks',sorted(d[(d.season==2026)&(d.passer_player_id==o)].week.unique().tolist()),p.display_name[o])
c=q[(q.passer_player_id=='00-0020608')&(q.season==2002)];print('Carr rookie',p.rookie_season['00-0020608'],len(c),d[(d.season==2002)&(d.passer_player_id=='00-0020608')].game_id.nunique())
