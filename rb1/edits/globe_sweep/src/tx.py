import json
from collections import Counter,defaultdict
exec(open('src/geo.py').read().split("json.dump(R")[0].split("R=[];miss")[0])
R=json.load(open('data/geo.json'));LO,HI=25.837,36.501
have={p['id'] for p in R}
MAN={'Ellenwood':(33.61,-84.29),'Saugus':(34.41,-118.54),'Guilford':(39.17,-84.91),'Kamuela':(20.02,-155.67),'Ocean Township':(40.25,-74.04),'Sparr':(29.34,-82.11),"O' Fallon":(38.81,-90.70),'Macomb':(42.70,-82.96),'Lake Cormorant':(34.90,-90.21),'Bronx':(40.85,-73.87),'Lake Nona':(28.37,-81.27),'Huntingdon Valley':(40.12,-75.06),'Burkeville':(31.0,-93.66),'Highland Home':(31.95,-86.31),'Parkton':(39.64,-76.66),'Aylett':(37.78,-77.10),'Ponte Vedra':(30.24,-81.39),'Ona':(38.43,-82.22),'West Chester':(39.33,-84.41),'Rocky Hill':(41.66,-72.64),'Effingham':(32.37,-81.34),'Lithia':(27.87,-82.20),'Aguleri':(6.33,6.88),'Nkwere':(5.75,7.10),'Delran':(40.02,-74.95),'Westmoreland':(18.25,-78.15),'Loxahatchee':(26.68,-80.27),'Jacobsburg':(39.95,-80.90),'Bradley':(27.70,-81.98),'Inland Empire':(34.0,-117.4)}
unk=[]
for p in P:
    if p['id'] in have: continue
    if p['city'] in MAN: p.update(lat=MAN[p['city']][0],lon=MAN[p['city']][1],place=p['city'],src='espn-manual',conflict=False);R.append(p)
    else: unk.append(p['name'])
vague=Counter()
inb=lambda y:LO<=y<=HI
names=set(json.load(open('/dev/null')) if 0 else [])
states={f['properties']['name'] for f in json.load(open('data/st50.json'))['features']}|{'United States','United States of America','American Samoa'}
split=[];K=[]
for p in R:
    if p['src']=='wikidata' and p['place'] in states and 'elat' in p and p['place'] not in('New York','Washington'):
        vague[p['place']]+=1;p.update(lat=p['elat'],lon=p['elon'],place=p['city'],conflict=False)
    if p.get('conflict') and inb(p['lat'])!=inb(p['elat']): split.append(p)
    else: K.append(p)
# Checked by hand: born in Japan (Wikipedia + Wikidata: Tokyo); ESPN's Honolulu is where he grew up
VERIFIED={'Andrei Iosivas'}
K+=[p for p in split if p['name'] in VERIFIED];split=[p for p in split if p['name'] not in VERIFIED]
B=[p for p in K if inb(p['lat'])]
print('roster',len(P),'unknown',unk,'vague',vague,'split excluded',len(split),'kept',len(K),'in band',len(B),len(B)/len(K))
print('ALL wikidata-first',sum(inb(p['lat']) for p in R),len(R),'ESPN-first',sum(inb(p.get('elat',p['lat'])) for p in R))
print('worst case (splits all out)',len(B)/(len(K)+len(split)))
json.dump(K,open('data/kept.json','w'));json.dump(B,open('data/band.json','w'));json.dump(split,open('data/split.json','w'))
print('nonUS in band',[(p['name'],p['team'],p['place'],p['country'],p['src'],round(p['lat'],1),round(p['lon'],1),p['city']) for p in B if not -125<p['lon']<-66])
print(Counter(p['state'] for p in B if -125<p['lon']<-66).most_common(20))
C=defaultdict(list)
for p in B: C[p['place']].append(p)
for c,l in sorted(C.items(),key=lambda x:-len(x[1]))[:42]:
    print(len(l),c,round(l[0]['lon'],1),round(l[0]['lat'],1))
