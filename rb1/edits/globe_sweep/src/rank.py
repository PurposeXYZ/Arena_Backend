# strict band counts for every state x sport. Writes sp/<league>_geo.json: every located player + both-source coordinates
import json,math
from collections import Counter,defaultdict
src=open('src/geo.py').read();exec(src.split("CC=dict(")[0]);exec("def km"+src.split("def km")[1].split("R=[];miss")[0])
CI={}
for l in open('data/countryInfo.txt',encoding='utf8'):
    if l[0]!='#':
        c=l.split('\t');CI[n(c[4])]=c[0];CI[c[1].lower()]=c[0]
CI.update({'usa':'US','united states':'US','england':'GB','wal':'GB','scotland':'GB','sui':'CH','ger':'DE','den':'DK','lat':'LV','ussr':'RU*','czechoslovakia':'CZ*','turkiye':'TR','bosnia & herzegovina':'BA','congo':'CG','democratic republic of congo':'CD','czech republic':'CZ','virgin islands':'VI','curacao':'CW','netherlands':'NL'})
A1={}
for l in open('data/admin1.txt',encoding='utf8'):
    c=l.split('\t');
    if c[0][:3]=='US.':A1[n(c[1])]=c[0][3:]
def espn(p):
    k=n(p['city']);cc=CI.get(n(p['country']))
    if not k or not cc:return None
    if cc=='US':
        s=p['state'] or '';s=A1.get(n(s),s)
        for a in(k,k.replace('saint ','st '),k+' city',k.replace(' city','')):
            for T in(G,US):
                if T.get((a,s)):t=max(T[(a,s)]);return t[1],t[2]
        return None
    ccs={'RU*':{'RU','UA','BY','LV','LT','EE','KZ'},'CZ*':{'CZ','SK'}}.get(cc,{cc})
    c=[t for t in GI.get(k,[]) if t[3] in ccs]
    return max(c)[1:3] if c else None
st=json.load(open('data/st50.json'));B={}
for f in st['features']:
    if f['properties']['iso_a2']!='US':continue
    g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    la=[y for q in ps for x,y in q[0]];B[f['properties']['name']]=(min(la),max(la))
def locate(lg):
    if lg=='nfl':return json.load(open('data/kept.json'))+json.load(open('data/split.json')),6
    P,W=json.load(open(f'sp/{lg}.json'));R=[];miss=[]
    for p in P:
        e=espn(p);w=W.get(p['id'])
        if w:
            lab,la,lo=min(w,key=lambda x:km(e,x[1:])) if e else w[0]
            p.update(place=lab,lat=la,lon=lo,src='wikidata')
            if e:p['elat'],p['elon']=e
        elif e:p.update(place=p['city'],lat=e[0],lon=e[1],src='espn')
        else:miss.append((p['name'],p['city'],p['state'],p['country']));continue
        R.append(p)
    print(lg,'located',len(R),'missing',len(miss),miss[:14]);return R,len(miss)
if __name__=='__main__':
    T={}
    for lg in('nfl','nba','mlb','nhl','wnba'):
        R,m=locate(lg);json.dump([R,m],open(f'sp/{lg}_geo.json','w'))
        for s,(a,b) in B.items():
            ok=[p for p in R if (a<=p['lat']<=b)==(a<=p.get('elat',p['lat'])<=b)];i=[p for p in ok if a<=p['lat']<=b]
            T.setdefault(s,{})[lg]=(len(i),len(i)/len(ok),sum(not -170<p['lon']<-52 for p in i),(len(i)/len(R)))
    print('state lat | sport: count pct (overseas)')
    for s in sorted(B,key=lambda s:-T[s]['nfl'][0]):print(f'{s:15}{B[s][0]:.1f}-{B[s][1]:.1f}',*[f'{lg} {v[0]:4} {v[1]:.0%} ({v[2]})' for lg,v in T[s].items()],sep=' | ')
