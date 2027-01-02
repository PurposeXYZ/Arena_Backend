import urllib.error,json,re,time,csv,urllib.request as u,urllib.parse as q
def api(t):
    d={'action':'query','prop':'revisions','rvprop':'content','rvslots':'main','rvsection':'0','redirects':1,'format':'json','formatversion':2,'titles':'|'.join(t)}
    r=u.Request('https://en.wikipedia.org/w/api.php',data=q.urlencode(d).encode(),headers={'User-Agent':'rb1-research/1.0 (data video)'})
    for k in range(4):
        try:j=json.load(u.urlopen(r,timeout=60));break
        except urllib.error.HTTPError as e:
            if e.code!=429 or k==3:raise
            time.sleep(max(20*(k+1),int(e.headers.get('Retry-After') or 0)))
    time.sleep(5)
    m={x['from']:x['to'] for k in('normalized','redirects') for x in j['query'].get(k,[])}
    pg={p['title']:p for p in j['query']['pages']};o={}
    for a in t:
        b=a
        for _ in range(3):b=m.get(b,b)
        p=pg.get(b,{});x=p['revisions'][0]['slots']['main']['content'] if 'revisions' in p else ''
        f=re.search(r'birth_?place\s*=\s*(.*)',x);o[a]=(f[1][:90] if f else ('DISAMBIG' if 'may refer' in x else 'no page' if not x else 'no birthplace'),)
    return o
R={}
for r in csv.DictReader(open('wd.csv')):
    if r['sl']:R[q.unquote(r['sl'].split('/wiki/')[1]).replace('_',' ')]=r
import sys
j=open('j.out').read().split('\n');names={l.split('|')[0] for l in j if '|' in l}
T=[t for t,r in R.items() if r['pLabel'] in names]
o={}
for i in range(0,len(T),20):o.update(api(T[i:i+20]))
print('--- wikipedia birthplace not Nevada, of',len(T))
for t,v in o.items():
    if 'Nevada' not in v[0]:print(t,v)
print('no wiki page:',names-{R[t]['pLabel'] for t in T})
print(api(['Austin Corbett','Davon Booth','DJ Herman','Puka Nacua','Samson Nacua','Kai Nacua','Brandon Aiyuk','Steven Jackson','Michael Mayer (American football)']))
A=json.load(open('espn.json'));L=[x for x in A if x[0]=='LV'];print('LV',len(L))
n=[x[2] for x in L];o={}
for i in range(0,len(n),20):o.update(api(n[i:i+20]))
un=[a for a in n if o[a][0] in('DISAMBIG','no page','no birthplace')or 'football' not in '' and False]
o2={}
for s in(' (American football)',' (gridiron football)'):
    if un:
        z={}
        for i in range(0,len(un),20):z.update(api([a+s for a in un[i:i+20]]));o2.update({a:z[a+s] for a in un if z[a+s][0] not in('no page',)})
E_={x[2]:x[3] for x in L}
for a in n:print(a,'|',(o2.get(a) or o[a])[0],'| ESPN',E_[a].get('city'),E_[a].get('state'))
