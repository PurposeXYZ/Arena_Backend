import csv,collections,re
R={}
for r in csv.DictReader(open('wd.csv')):
    d=R.setdefault(r['p'],dict(n=r['pLabel'],b=set(),c=set(),pfr='',espn='',dob='',sl='',xy=''))
    d['b'].add(r['bLabel']);d['c'].add(r['countyLabel']);d['xy']=r['coord']
    for k,a in(('pfr','pfr'),('espn','espn'),('dob','dob'),('sl','sl')):d[k]=d[k] or r[a]
P=list(csv.DictReader(open('players.csv')))
bp={p['pfr_id']:p for p in P if p['pfr_id']}
cur={}
for r in csv.DictReader(open('roster.csv')):
    k=r['gsis_id']; cur[k]=(r['team'],r['status'],int(r['week']),r['full_name'])
mw=max(v[2] for v in cur.values());print('wk',mw,'wikidata people',len(R))
def nm(s):return re.sub(r'[^a-z]','',re.sub(r'\b(jr|sr|ii|iii|iv)\b\.?','',s.lower()))
bn=collections.defaultdict(list)
for p in P:bn[nm(p['display_name'])].append(p)
for q,d in sorted(R.items(),key=lambda x:x[1]['n']):
    p=bp.get(d['pfr'])
    if not p:
        c=[x for x in bn[nm(d['n'])] if x['birth_date'][:10]==d['dob'][:10] and d['dob']]
        p=c[0] if c else None
    if p or d['pfr']:
        c=cur.get(p['gsis_id']) if p else None
        print('|'.join([d['n'],'/'.join(d['b']),'/'.join(d['c']),d['pfr'],d['dob'][:10],*( [p['position'],p['rookie_season'],p['last_season'],p['college_name'],str(p['draft_round']),p['draft_team']] if p else ['-']),str(c[:3]) if c else '']))
