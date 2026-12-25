import json,glob,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
P=[]
for f in glob.glob('data/r[0-9]*.json'):
    r=json.load(open(f))
    for g in r['athletes']:
        for a in g['items']:
            b=a.get('birthPlace') or {}
            P.append(dict(id=a['id'],name=a['fullName'],team=r['team']['abbreviation'],pos=a['position']['abbreviation'],group=g['position'],status=a['status']['name'],city=b.get('city'),state=b.get('state'),country=b.get('country'),dob=(a.get('dateOfBirth')or'')[:10],college=(a.get('college')or{}).get('name'),head=(a.get('headshot')or{}).get('href')))
print(len(P),len({p['id'] for p in P}))
def q(ids):
    s='SELECT ?e ?pl ?plLabel ?c WHERE{VALUES ?e{%s} ?p wdt:P3686 ?e; wdt:P19 ?pl. OPTIONAL{?pl wdt:P625 ?c} SERVICE wikibase:label{bd:serviceParam wikibase:language "en"}}'%' '.join('"%s"'%i for i in ids)
    for k in range(4):
        try:
            rq=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':s,'format':'json'}).encode(),headers={'User-Agent':'data-video-research/1.0'})
            return json.load(urllib.request.urlopen(rq,timeout=60))['results']['bindings']
        except Exception as e: print(e);time.sleep(5*(k+1))
    return []
ids=[p['id'] for p in P];W={}
with ThreadPoolExecutor(2) as ex:
    for res in ex.map(q,[ids[i:i+300] for i in range(0,len(ids),300)]):
        for b in res:
            c=b.get('c',{}).get('value','')
            if c.startswith('Point('):
                lo,la=map(float,c[6:-1].split()); W.setdefault(b['e']['value'],[]).append([b['plLabel']['value'],la,lo])
print('wikidata',len(W))
json.dump(P,open('data/players.json','w'));json.dump(W,open('data/wd.json','w'))
from collections import Counter
print(Counter(p['country'] for p in P).most_common(40));print(Counter(p['status'] for p in P));print(sum(1 for p in P if not p['city']))
