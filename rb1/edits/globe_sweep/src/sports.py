# pulls NBA / MLB / NHL rosters (ESPN) + Wikidata birthplaces -> sp/<league>.json
import json,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'data-video-research/1.0'}
def get(u,d=None):
    for k in range(4):
        try:return json.load(urllib.request.urlopen(urllib.request.Request(u,data=d,headers=UA),timeout=50))
        except Exception as e:err=e;time.sleep(3*(k+1))
    print('FAIL',u[:90],err)
LG={'nba':('basketball','P3685'),'mlb':('baseball','P3571'),'nhl':('hockey','P3687'),'wnba':('basketball',None)}
for lg,(sp,prop) in LG.items():
    base=f'https://site.api.espn.com/apis/site/v2/sports/{sp}/{lg}/teams'
    ids=[t['team']['id'] for t in get(base+'?limit=50')['sports'][0]['leagues'][0]['teams']]
    P={}
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda i:get(f'{base}/{i}/roster'),ids):
            if not r:continue
            for g in r['athletes']:
                for a in (g['items'] if 'items' in g else [g]):
                    b=a.get('birthPlace') or {}
                    P[a['id']]=dict(id=a['id'],name=a['fullName'],team=r['team']['abbreviation'],pos=(a.get('position')or{}).get('abbreviation'),city=b.get('city'),state=b.get('state'),country=b.get('country'),head=(a.get('headshot')or{}).get('href'),sal=(a.get('contract')or{}).get('salary',0))
    P=list(P.values());W={}
    def q(c):
        if not prop:return []
        s='SELECT ?e ?pl ?plLabel ?c WHERE{VALUES ?e{%s} ?p wdt:%s ?e; wdt:P19 ?pl. ?pl wdt:P625 ?c SERVICE wikibase:label{bd:serviceParam wikibase:language "en"}}'%(' '.join('"%s"'%i for i in c),prop)
        return (get('https://query.wikidata.org/sparql',urllib.parse.urlencode({'query':s,'format':'json'}).encode()) or {'results':{'bindings':[]}})['results']['bindings']
    I=[p['id'] for p in P]
    with ThreadPoolExecutor(2) as ex:
        for res in ex.map(q,[I[i:i+300] for i in range(0,len(I),300)]):
            for b in res:
                c=b['c']['value']
                if c.startswith('Point('):lo,la=map(float,c[6:-1].split());W.setdefault(b['e']['value'],[]).append([b['plLabel']['value'],la,lo])
    json.dump([P,W],open(f'sp/{lg}.json','w'));print(lg,len(ids),'teams',len(P),'players','wikidata',len(W),'no city',sum(not p['city'] for p in P))
from collections import Counter
for lg in LG:print(lg,Counter(p['country'] for p in json.load(open(f'sp/{lg}.json'))[0]).most_common(60))
