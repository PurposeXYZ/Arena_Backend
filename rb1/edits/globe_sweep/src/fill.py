# look up players ESPN has no birthplace for, by exact name + occupation on Wikidata
import json,urllib.request,urllib.parse,re
OUT={}
OCC={'wnba':'Q3665646','mlb':'Q10871364','nhl':'Q11774891'}
for lg,o in OCC.items():
    P,W=json.load(open(f'sp/{lg}.json'));R,m=json.load(open(f'sp/{lg}_geo.json'));have={p['id'] for p in R};M=[p for p in P if p['id'] not in have]
    names=' '.join(json.dumps(p['name'],ensure_ascii=False)+'@en' for p in M)
    q='SELECT ?n ?p ?b ?plLabel ?c WHERE{VALUES ?n{%s} ?p rdfs:label|skos:altLabel ?n; wdt:P106 wd:%s; wdt:P19 ?pl. ?pl wdt:P625 ?c. OPTIONAL{?p wdt:P569 ?b} SERVICE wikibase:label{bd:serviceParam wikibase:language "en"}}'%(names,o)
    r=json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'data-video-research/1.0'}),timeout=60))['results']['bindings']
    F={}
    for b in r:
        if b.get('b',{}).get('value','2000')[:4]>='1982':F.setdefault(b['n']['value'],{})[b['p']['value']]=(b['plLabel']['value'],b['c']['value'],b.get('b',{}).get('value','')[:10])
    print('##',lg)
    MAN={'Hiromi Itoh':('Shikabe','Point(140.82 42.04)','')}  # Baseball-Reference: Shikabe, Hokkaido
    for p in M:
        c=[MAN[p['name']]] if p['name'] in MAN else list(F.get(p['name'],{}).values())
        if len(c)==1 and c[0][0]!='Tasmania':
            lo,la=map(float,c[0][1][6:-1].split());OUT[p['id']]=dict(p,place=c[0][0],lat=la,lon=lo,src='wikidata-name' if p['name'] not in MAN else 'manual')
    for p in M:print('  ',p['name'],p['team'],p['city'],p['state'],p['country'],'->',list(F.get(p['name'],{}).values()))
json.dump(OUT,open('sp/fill.json','w'))
