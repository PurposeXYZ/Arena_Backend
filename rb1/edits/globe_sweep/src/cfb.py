# every D1 (FBS=80, FCS=81) football roster from ESPN -> sp/cfb.json. ESPN's college "birthPlace" is the listed HOMETOWN.
import json,re,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
def get(u):
    for k in range(4):
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'data-video-research/1.0'}),timeout=40))
        except Exception as e:err=e;time.sleep(2*(k+1))
    print('FAIL',u,err)
T={}
for g,d in((80,'FBS'),(81,'FCS')):
    pg=1
    while True:
        r=get(f'https://sports.core.api.espn.com/v2/sports/football/leagues/college-football/seasons/2026/types/2/groups/{g}/teams?limit=200&page={pg}')
        for i in (r or {'items':[]})['items']:T[re.search(r'teams/(\d+)',i['$ref'])[1]]=d
        if not r or pg>=r['pageCount']:break
        pg+=1
print('teams',len(T),{d:list(T.values()).count(d) for d in('FBS','FCS')})
P={};bad=[]
def one(i):return i,get(f'https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/{i}/roster')
with ThreadPoolExecutor(6) as ex:
    for i,r in ex.map(one,T):
        n=0
        for g in (r or {}).get('athletes',[]):
            for a in g['items']:
                b=a.get('birthPlace') or {};n+=1
                P[a['id']]=dict(id=a['id'],name=a['fullName'],team=r['team']['displayName'],div=T[i],pos=(a.get('position')or{}).get('abbreviation'),yr=(a.get('experience')or{}).get('displayValue'),city=b.get('city'),state=b.get('state'),country=b.get('country'),head=(a.get('headshot')or{}).get('href'))
        if n<60:bad.append(((r or {}).get('team',{}).get('displayName',i),T[i],n))
P=list(P.values());json.dump([P,{}],open('sp/cfb.json','w'))
from collections import Counter
print('players',len(P),Counter(p['div'] for p in P),'no city',sum(not p['city'] for p in P),'small rosters',bad)
print(Counter(p['country'] for p in P).most_common(40))
