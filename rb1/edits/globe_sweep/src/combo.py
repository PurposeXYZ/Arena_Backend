# all-league episode: Massachusetts x (NFL+NBA+MLB+NHL+WNBA) -> web/ep_ma_all.json
import json,os,urllib.request
from collections import Counter,defaultdict
exec(open('src/episodes.py').read().split("EP=dict(")[0])
a,b=41.249468,42.881564;I=lambda y:a<=y<=b;LG=['nfl','nba','mlb','nhl','wnba'];F=json.load(open('sp/fill.json'));B=[];K=0;D=0;U=0
for l in LG:
    R,m=json.load(open(f'sp/{l}_geo.json'));h={p['id'] for p in R}
    if l!='nfl':
        ids={p['id'] for p in json.load(open(f'sp/{l}.json'))[0]};add=[p for i,p in F.items() if i in ids and i not in h];R+=add;m-=len(add)
    k=[p for p in R if I(p['lat'])==I(p.get('elat',p['lat']))];K+=len(k);D+=len(R)-len(k);U+=m
    B+=[dict(p,lg=l.upper()) for p in k if I(p['lat'])]
for p in B:p['st']=region(p)
C=Counter(p['st'] for p in B);T=Counter(p['lg'] for p in B);n=len(B);print(n,'of',K,f'{n/K:.1%}','disputed',D,'unlocated',U,T,C)
print('overseas',[(p['name'],p['place']) for p in B if not p['st']])
chips=[['AJ Dybantsa','Boston area, Massachusetts',-1,2.9,'NBA'],['Aday Mara','🇪🇸 Zaragoza, Spain',7.1,9.3,'NBA'],['Hiromi Itoh','Shikabe, Japan',13.5,15.7,'MLB'],['Caitlin Clark','West Des Moines, Iowa',21.6,23.9,'WNBA'],['Anthony Davis','Chicago, Illinois',24.4,26.6,'NBA'],['Hunter Brown','Detroit, Michigan',27,28.9,'MLB'],['Travis Kelce','Cleveland area, Ohio',29.1,30.8,'NFL'],['Jack Eichel','North Chelmsford, Massachusetts',31.1,33.5,'NHL']]
stars={}
for c in chips:
    m=[p for p in B if p['name']==c[0] and p['lg']==c[4]];assert len(m)==1,(c,m);p=m[0];print(c[0],p['team'],p['place'],p['city'],p['state'],round(p['lon'],1),p['head']);stars[c[0]]=dict(id=p['id'],lon=p['lon'],lat=p['lat'],flag=None if p['head'] else '🇯🇵')
    if p['head']:urllib.request.urlretrieve(p['head'],f"web/heads/{p['id']}.png")
cell=defaultdict(lambda:defaultdict(list))
for p in B:cell[(round(p['lon']*5)/5,round(p['lat']*5)/5,p['st']=='Massachusetts')][p['lg']].append(p)
pts=[]
for k,g in cell.items():
    al=[p for l in g.values() for p in l];lo=sum(p['lon'] for p in al)/len(al);la=sum(p['lat'] for p in al)/len(al);base=0
    for l in LG:
        l=l.upper()
        if l in g:pts.append(dict(lon=lo,lat=la,n=len(g[l]),N=len(al),b=base,lg=l,own=k[2]));base+=len(g[l])
print('biggest',sorted(((p['N'],round(p['lon'],1),round(p['lat'],1)) for p in pts if not p['b']),reverse=True)[:6])
cen=lambda s:sum(p['lon'] for p in B if p['st']==s)/C[s]
json.dump(dict(id='ma_all',multi=True,fine=True,date='Dec 26 2026',state='Massachusetts',L='',total=n,kept=K,own=C['Massachusetts'],tot=T,col=dict(NFL='#FDCB29',NBA='#FF7A2F',MLB='#4DA8FF',NHL='#F4F7FF',WNBA='#D58BFF'),lat=[a,b],L0=-71.7,shape=[],bb=[-73.9,40.9,-69.5,43.2],dir=-1,alt=.2,off=8,hs=.42,ws=.40,hi=[31,50],
 K=[[0,-.3],[2.4,.8],[4,10],[6.6,62],[8.4,72],[10.2,90],[13.4,208],[15.4,217],[17.8,307],[19,313],[20.8,334],[22.8,338.5],[25.4,344.2],[28.2,348.8],[30,352],[31.8,358],[33,360]],quiet=[4,19.8],chips=chips,
 caps=[[4.1,6.9,'Every place between these two lines<br>is at the same latitudes as Massachusetts'],[9.8,13.2,f'All of Europe and Asia<br>between the lines: {Y("barely anyone")}'],[24.2,26.7,'Then you hit '+Y('Chicago')],[27,29.3,'And then '+Y('Detroit')]],
 fact=f"Only {C['Massachusetts']} were born in Massachusetts. Illinois<br>and Michigan both have about twice as many.",cta='Comment your state,<br><span style="color:#FDCB29">I’ll map it next</span>',
 rows=[[s,C[s],cen(s)] for s in['Iowa','Illinois','Michigan','Ohio','New York','Connecticut','Massachusetts']],over=[['🌍 Overseas',C[None],60]],stars=stars,lons=[p['lon'] for p in B],pts=pts),open('web/ep_ma_all.json','w'))
json.dump(B,open('sp/ma_all_band.json','w'))
