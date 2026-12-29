# state-by-state: current NFL players + how many were draft picks -> web/ep_draft.json
import csv,re
from collections import Counter
exec(open('src/episodes.py').read().split("EP=dict(")[0])
R,miss=json.load(open('sp/nfl_geo.json'))
C_=list(csv.DictReader(open('data/nflv_players.csv')));N={r['espn_id'].split('.')[0]:r for r in C_ if r['espn_id']}
nk=lambda s:re.sub(r'[^a-z]','',re.sub(r'\b(jr|sr|ii|iii|iv|v)\b\.?','',s.lower()))
BN={}
for r in C_:
    if r['last_season'] in('2025','2026') or r['rookie_season'] in('2025','2026'):BN.setdefault((nk(r['display_name']),r['birth_date']),r)
S=[];bad=0;nomatch=[]
for p in R:
    if 'elat' in p and p['place'].split(',')[0].lower()==(p['city'] or '').lower() and p['country']=='USA' and abs(p['lat']-p['elat'])+abs(p['lon']-p['elon'])>1.2:p['lat'],p['lon']=p['elat'],p['elon']
    p['st']=st2(p);es=AB.get(p.get('state') or '') if p['country']=='USA' else None
    if p['src']=='wikidata' and es!=p['st'] and not(p['country']!='USA' and p['st'] not in S10):bad+=1;continue
    if p['st'] not in S10:p['st']=None
    r=N.get(p['id']) or BN.get((nk(p['name']),p['dob']))
    if not r:
        c=[x for x in C_ if nk(x['display_name'])==nk(p['name']) and x['last_season'] in('','2026','2025')];r=c[0] if len(c)==1 else None
    if not r:nomatch.append(p['name'])
    p['dr']=[int(float(r['draft_year'])),int(float(r['draft_round'])),int(float(r['draft_pick']))] if r and r['draft_round'] else None;S.append(p)
T=Counter(p['st'] for p in S);D=Counter(p['st'] for p in S if p['dr']);TOT=len(S)
print('counted',TOT,'state disputed',bad,'unlocated',miss,'no draft match',nomatch,'drafted',sum(D.values()),'overseas',T[None],D[None])
CR={'California':['C.J. Stroud','Jayden Daniels','Brock Bowers','Davante Adams','Fred Warner','Drake London'],'Texas':['Patrick Mahomes','Myles Garrett','Jalen Hurts','CeeDee Lamb','Jaxon Smith-Njigba','Baker Mayfield'],
'Louisiana':["Ja'Marr Chase",'Justin Jefferson','Malik Nabers','DeVonta Smith','Derek Stingley Jr.','Patrick Queen'],'Alabama':['George Pickens','Nico Collins','Quinnen Williams','Marlon Humphrey','Quinshon Judkins','Jameis Winston'],
'Georgia':['Jahmyr Gibbs','Will Anderson Jr.','Alvin Kamara','Caleb Downs','Roquan Smith','Ladd McConkey'],'Ohio':['Travis Kelce','Jared Verse','Sonny Styles','David Montgomery','Jack Sawyer','Kaleb Johnson'],
'Florida':['Lamar Jackson','Derrick Henry','Nick Bosa','Jalen Carter','Ashton Jeanty','Pat Surtain II'],'Pennsylvania':['Abdul Carter','Marvin Harrison Jr.','Kyle Pitts Sr.',"D'Andre Swift",'DJ Moore','Christian Barmore']}
crews={}
for s,ns in CR.items():
    F=[]
    for nm in ns:
        m=[p for p in S if p['name']==nm and p['st']==s]
        if len(m)!=1 or not m[0]['head']:print('  !!',s,nm,len(m),[(p['name'],p['st'],p['place'],p['city'],p['state']) for p in R if p['name']==nm]);continue
        p=m[0];f=f"web/heads/{p['id']}.png"
        if not os.path.exists(f):urllib.request.urlretrieve(p['head'],f)
        a1,_,b1=nm.partition(' ');F.append([p['id'],a1,b1,p['lon'],p['lat'],p['dr']]);print('  ',s,nm,p['place'],p['dr'])
    crews[s]=F
pts=defaultdict(list)
for p in S:
    if p['st'] in AB.values() and p['st'] in S10:pts[(round(p['lon']*4)/4,round(p['lat']*4)/4,p['st'])].append(p)
json.dump(dict(id='draft',pts=[dict(lon=sum(q['lon'] for q in l)/len(l),lat=sum(q['lat'] for q in l)/len(l),n=len(l),s=k[2]) for k,l in pts.items()],total=TOT,drafted=sum(D.values()),date='Dec 29 2026',st={s:[T[s],D[s]] for s in S10 if s in AB.values()},crews=crews),open('web/ep_draft.json','w'))
w=csv.writer(open('sp/draft_players.csv','w'));w.writerow('name team pos birthplace state draft_year round pick'.split())
for p in sorted(S,key=lambda p:(p['st'] or 'zz',p['name'])):w.writerow([p['name'],p['team'],p['pos'],p['place'],p['st'] or p['country'],*(p['dr'] or ['','',''])])
top=T.most_common(8);print(top,[(s,D[s]) for s,_ in D.most_common(8)]);print('top4 share',sum(T[s] for s in('Texas','Florida','California','Georgia'))/TOT)
print(sorted([(round(D[s]/T[s],2),s,T[s]) for s in T if T[s]>=30],reverse=True)[:5],len({s for s in T}&set(AB.values())))
