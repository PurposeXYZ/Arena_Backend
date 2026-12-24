import pandas as pd,sys,json,urllib.request,concurrent.futures as cf,hashlib,collections,os
D,O=sys.argv[1:]
P=pd.read_parquet(D+'/players.parquet').drop_duplicates('gsis_id').set_index('gsis_id')
a=pd.read_parquet(D+'/touches.parquet').reset_index(drop=True)
a=a[(a.season_type=='REG')&(a.pid.map(P.position)=='RB')&(a.pid.map(P.rookie_season)>=1999)];a['tk']=a.t&~a.td
g=a.groupby('pid').agg(tk=('tk','sum'),g=('game_id','nunique'));g=g[g.g>=10].sort_values('tk',ascending=False)
def get(u):
  try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=12).read()
  except Exception:return None
def f(p):
  q=P.loc[p];e=q.espn_id;b=None;src=''
  if pd.notna(e) and str(e): b=get(f'https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/{int(float(e))}.png&w=200&h=145');src='espn'
  nb=get(q.headshot.replace('f_auto,q_auto','f_png,w_200')) if (not b and isinstance(q.headshot,str) and q.headshot) else None
  if nb:b=nb;src='nfl'
  return p,b,src
with cf.ThreadPoolExecutor(8) as e:R=list(e.map(f,g.index))
h=collections.Counter(hashlib.md5(b).hexdigest() for _,b,_ in R if b);out={};miss=[]
for p,b,s in R:
  if b and h[hashlib.md5(b).hexdigest()]==1:open(f'{O}/hs/{p}.png','wb').write(b);out[p]=s
  elif g.tk[p]>1000:miss.append(P.display_name[p])
print('photos',len(out),'of',len(g),collections.Counter(out.values()),'dups',h.most_common(3));print('top107 missing',len(miss),miss)
json.dump([dict(id=p,n=P.display_name[p],tk=int(g.tk[p]),g=int(g.g[p])) for p in g.index],open(O+'/people.json','w'))
