import pandas as pd,sys,json,urllib.request,os,base64
D,O=sys.argv[1:]
a=pd.read_parquet(D+'/touches.parquet').reset_index(drop=True);P=pd.read_parquet(D+'/players.parquet').drop_duplicates('gsis_id').set_index('gsis_id')
a=a[(a.season_type=='REG')&(a.pid.map(P.position)=='RB')&(a.pid.map(P.rookie_season)>=1999)]
a['tk']=a.t&~a.td
g=a.groupby(['pid','game_date','game_id']).tk.sum().reset_index().sort_values(['pid','game_date'])
out=[]
for p,x in g.groupby('pid'):
  if len(x)>=10: out.append(dict(n=P.display_name[p],y=[int(v) for v in x.tk.cumsum()]))
out.sort(key=lambda r:r['y'][-1]); json.dump(out,open(O+'/data.json','w'))
print(len(out),sum(r['y'][-1] for r in out),[ (r['n'],r['y'][-1],len(r['y'])) for r in out[-13:]])
import statistics as s;print('median',s.median(r['y'][-1] for r in out),sum(r['y'][-1]<=279 for r in out))
faces={}
for n in ['Frank Gore','LaDainian Tomlinson','Adrian Peterson','Ricky Williams','Derrick Henry','Saquon Barkley']:
  h=P[(P.display_name==n)&(P.position=='RB')].headshot.iloc[0]
  try:
    b=urllib.request.urlopen(urllib.request.Request(h.replace('f_auto','f_png'),headers={'User-Agent':'Mozilla/5.0'}),timeout=10).read(); faces[n]='data:image/png;base64,'+base64.b64encode(b).decode(); print(n,len(b))
  except Exception as e: print(n,h,e)
json.dump(faces,open(O+'/faces.json','w'))
