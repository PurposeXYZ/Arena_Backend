import json,re,unicodedata,math
from collections import Counter,defaultdict
P=json.load(open('data/players.json'));W=json.load(open('data/wd.json'))
def n(s):
    s=unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower()
    s=re.sub(r"[.'`]",'',s);s=re.sub(r'[-/]',' ',s);s=re.sub(r'\bst\b','saint',s);s=re.sub(r'\bft\b','fort',s);s=re.sub(r'\bmt\b','mount',s)
    return re.sub(r'\s+',' ',s).strip()
US=defaultdict(list)
for i,l in enumerate(open('data/2024_Gaz_place_national.txt',encoding='utf8')):
    if i==0: continue
    c=[x.strip() for x in l.split('\t')]
    nm=re.sub(r' (city|town|village|borough|CDP|municipality|urban county|metro(politan)? government.*|consolidated government.*|unified government.*|\(balance\)|city and borough)( \(balance\))?$','',c[3])
    for k in {n(nm),n(nm.split('-')[0]),n(nm.split('/')[0])}: US[(k,c[0])].append((int(c[6]),float(c[10]),float(c[11])))
G=defaultdict(list);GI=defaultdict(list)
for l in open('data/cities500.txt',encoding='utf8'):
    c=l.split('\t');t=(int(c[14]),float(c[4]),float(c[5]),c[8],c[10])
    for k in {n(c[1]),n(c[2])}|({n(x) for x in c[3].split(',')} if c[8]!='US' else set()):
        (G[(k,c[10])] if c[8]=='US' else GI[k]).append(t)
CC=dict(zip('Canada,Australia,Nigeria,American Samoa,Germany,England,Haiti,Zimbabwe,Austria,Jamaica,Ireland,Kenya,Italy,Guinea,Japan,Egypt,Gabon,France,Belize,Puerto Rico,Denmark,Netherlands,Mexico,Lesotho,South Africa'.split(','),'CA AU NG AS DE GB HT ZW AT JM IE KE IT GN JP EG GA FR BZ PR DK NL MX LS ZA'.split()))
def espn(p):
    k=n(p['city'])
    if not k: return None
    if p['country']=='USA':
        s=p['state']
        for a in (k,k.replace('saint ','st '),k+' city',k.replace(' city','')):
            if G.get((a,s)): t=max(G[(a,s)]);return t[1],t[2]
            if US.get((a,s)): t=max(US[(a,s)]);return t[1],t[2]
        return None
    c=[t for t in GI.get(k,[]) if t[3]==CC.get(p['country'])]
    return (max(c)[1],max(c)[2]) if c else None
def km(a,b):
    la,lo,lb,lp=map(math.radians,(a[0],a[1],b[0],b[1]))
    return 12742*math.asin(min(1,math.sqrt(math.sin((lb-la)/2)**2+math.cos(la)*math.cos(lb)*math.sin((lp-lo)/2)**2)))
R=[];miss=[];conf=[]
for p in P:
    e=espn(p);w=W.get(p['id'])
    p['conflict']=False
    if w:
        lab,la,lo=w[0]
        if e and len(w)>1: lab,la,lo=min(w,key=lambda x:km(e,x[1:]))
        p.update(lat=la,lon=lo,place=lab,src='wikidata')
        if e: p['d']=km(e,(la,lo)); p['conflict']=p['d']>80; p['elat'],p['elon']=e
    elif e: p.update(lat=e[0],lon=e[1],place=p['city'],src='espn')
    else: miss.append((p['name'],p['city'],p['state'],p['country']));continue
    R.append(p)
json.dump(R,open('data/geo.json','w'))
print(len(R),'missing',len(miss),miss,'conflicts>80km',sum(p['conflict'] for p in R))
st=json.load(open('data/st50.json'));B={}
for f in st['features']:
    if f['properties']['iso_a2']!='US':continue
    g=f['geometry'];ps=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    la=[y for q in ps for x,y in q[0]];B[f['properties']['name']]=(min(la),max(la))
r=[]
for s,(a,b) in B.items():
    i=[p for p in R if a<=p['lat']<=b]; e=[p for p in R if a<=p.get('elat',p['lat'])<=b]
    r.append((len(i),len(e),s,round(a,2),round(b,2),round(len(i)/(b-a))))
for x in sorted(r,reverse=True)[:22]: print(x)
