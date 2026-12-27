# locate every D1 player by listed hometown -> sp/cfb_geo.json
import json,re
from collections import Counter,defaultdict
exec(open('src/rank.py').read().split("def locate")[0])
def nospace(k):return re.sub(r'[^a-z]','',k)
SQ={}
for T in(G,US):
    for (k,s),v in T.items():
        SQ.setdefault((nospace(k),s),max(v)[1:3])
def tw(k):return nospace(re.sub(r'\b(township of|town of|city of|village of|borough of|township|twp|town|borough|village)\b','',k))
BIG={}
for l in open('gn/US.txt',encoding='utf8'):  # full GeoNames US: townships, neighbourhoods, counties
    c=l.split('\t')
    if c[6] not in 'PA' or c[7] in('ADM1','ADMD','PPLH','PPLQ') :continue
    t=(c[6]=='P',int(c[14]),float(c[4]),float(c[5]))
    for k in {tw(n(c[1])),tw(n(c[2]))}|{tw(n(x)) for x in c[3].split(',') if len(x)>4}:
        q=(k,c[10])
        if q not in BIG or t[:2]>BIG[q][:2]:BIG[q]=t
AL={'pgcounty':'princegeorgescounty','princegeorgecounty':'princegeorgescounty','ftlauderhill':'lauderhill','lakeinthh':'lakeinthehills','lakeintheh':'lakeinthehills','southcentral':'southlosangeles','inlandempire':'sanbernardino','gwinnett':'gwinnettcounty','palosverdes':'palosverdesestates'}
P,_=json.load(open('sp/cfb.json'));R=[];miss=[]
def loc(p):
    e=loc0(p)
    if e or not p['city'] or CI.get(n(p['country']))!='US':return e
    s=A1.get(n(p['state']),p['state'])
    for v in(p['city'],re.sub(r'\(.*?\)','',p['city']),p['city'].split(',')[0].split('/')[0]):
        k=tw(n(v));x=BIG.get((AL.get(k,k),s))
        if x:return x[2:]
def loc0(p):
    e=espn(p)
    if e:return e
    if CI.get(n(p['country']))!='US' or not p['city']:return None
    s=A1.get(n(p['state']),p['state']);c=p['city']
    for v in(c,re.sub(r'\(.*?\)','',c),c.split(',')[0],c.split('/')[0],re.sub(r'\b(Township|Twp\.?|Heights|Hts\.?|City|County|Village|Borough)\b','',c),re.sub(r'^(North|South|East|West|New)\s+','',c),c.replace('Mt.','Mount').replace('Ft.','Fort').replace('St.','Saint').replace('Hts','Heights').replace('Spgs','Springs')):
        x=SQ.get((nospace(n(v)),s))
        if x:return x
for p in P:
    e=loc(p)
    if e:p.update(place=p['city'],lat=e[0],lon=e[1],src='espn-hometown');R.append(p)
    else:miss.append(p)
json.dump([R,len(miss)],open('sp/cfb_geo.json','w'))
print('located',len(R),'missing',len(miss),f'{len(miss)/len(P):.1%}')
print('missing by state',Counter(p['state'] or p['country'] for p in miss).most_common(25));print(Counter((p['city'],p['state'] or p['country']) for p in miss).most_common(70))
a,b=B['Nevada'];I=[p for p in R if a<=p['lat']<=b];ov=[p for p in I if not -170<p['lon']<-52]
print('NEVADA',a,b,len(I),f'{len(I)/len(R):.1%}',Counter(p['div'] for p in I),Counter(p['div'] for p in R),'overseas',len(ov),Counter(p['country'] for p in ov))
print([(p['name'],p['team'],p['pos'],p['city'],p['country'],round(p['lat'],1),bool(p['head'])) for p in ov])
