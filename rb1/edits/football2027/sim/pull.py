import json,urllib.request as u,time,concurrent.futures as cf
def g(x):
  for i in range(4):
    try: return json.load(u.urlopen(u.Request(x,headers={'User-Agent':'Mozilla/5.0'}),timeout=40))
    except Exception as e: err=e; time.sleep(2*(i+1))
  print('ERR',x,err); return {}
B='https://site.api.espn.com/apis/site/v2/sports/football/'
G=[]
for yr in (2025,2026):
  for t,ws in ((2,range(1,19)),(3,range(1,6))):
    if yr==2026 and t==3: continue
    for w in ws:
      d=g(f'{B}nfl/scoreboard?dates={yr}&seasontype={t}&week={w}')
      for e in d.get('events',[]):
        c=e['competitions'][0]; h,a=[next(x for x in c['competitors'] if x['homeAway']==k) for k in('home','away')]
        G.append(dict(yr=yr,t=t,w=w,date=e['date'],done=c['status']['type']['completed'],h=h['team']['abbreviation'],a=a['team']['abbreviation'],hs=int(h.get('score') or 0),as_=int(a.get('score')or 0),neu=c.get('neutralSite',False),odds=(c.get('odds') or [{}])[0].get('details') if c.get('odds') and c['odds'][0] else None))
json.dump(G,open('nfl.json','w')); print(len(G),sum(x['done'] for x in G if x['yr']==2026))
json.dump(g('https://site.api.espn.com/apis/v2/sports/football/nfl/standings?level=3'),open('st.json','w'))
# cfp
for rng in('20261215-20270131',):
  d=g(f'{B}college-football/scoreboard?dates={rng}&groups=80&limit=200')
  for e in d.get('events',[]):
    c=e['competitions'][0]; n=(c.get('notes') or [{}]); n=n[0].get('headline','') if n else ''
    if 'layoff' in n or 'CFP' in n or 'National' in n: print(e['date'],n,[(x['team']['displayName'],x.get('curatedRank',{}).get('current'),x.get('score'),x.get('winner')) for x in c['competitors']],c['status']['type']['description'],[o and o.get('details') for o in c.get('odds',[])])
