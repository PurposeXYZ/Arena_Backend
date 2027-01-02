import csv,collections,re,sys
ex={'Brandon Aiyuk':'Reno (Wikidata) vs Rocklin, CA (Wikipedia, ESPN)','Rome Odunze':'Las Vegas (ESPN) vs Orem, UT (Wikipedia)','Tyrell Crosby':'Henderson vs Bountiful, UT','Nick Bell':'Las Vegas vs San Francisco','Duke Williams':'Reno vs Louisiana'}
cur={}
for r in csv.DictReader(open('roster.csv')):
    k=re.sub(' (II|III|Jr\\.?)$','',r['full_name'])+r['birth_date']
    if k not in cur or int(r['week'])>=int(cur[k]['week']):cur[k]=r
rows=[]
for l in open('j.out'):
    f=l.rstrip('\n').split('|')
    if len(f)<6:continue
    n,c,co,pfr,dob,pos=f[:6];co='Clark' if 'Clark' in co else co.replace(' County','')
    if n=='Frank McNally':co='Pershing'
    r=cur.get(re.sub(' II$','',n)+dob);t=r['team'] if r and r['week']=='17' and r['status'] not in('CUT','RET') else ''
    p=f[5:] if len(f)>8 else ['','','','']
    rows.append([n,c,co,p[0] if p[0]!='-' else '',p[1],p[2],t,r['status'] if t else '','no' if n in ex else 'yes',ex.get(n,'')])
rows.append(['Austin Corbett','Reno / Sparks','Washoe','G','2018','2026','BUF','ACT','yes','Wikipedia Reno, ESPN Sparks'])
w=csv.writer(open(sys.argv[1]+'/nv_players.csv','w'));w.writerow('name,birthplace,county,pos,first_season,last_season,current_team,status,counted,note'.split(','));w.writerows(rows)
k=[r for r in rows if r[8]=='yes'];print(len(k),collections.Counter(r[2] for r in k));c=[r for r in k if r[6]];print('current',len(c),collections.Counter(r[6] for r in c));print([(r[0],r[3],r[6],r[7],r[2]) for r in c])
print('TE',[r[0] for r in k if r[3]=='TE']);print([r[:3] for r in k if r[2] not in('Clark','Washoe')])
