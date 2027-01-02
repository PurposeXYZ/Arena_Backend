import json,numpy as np,datetime,sys
rng=np.random.default_rng(2027)
G=json.load(open('nfl.json'))
T=sorted({g['h'] for g in G if g['yr']==2026}); ix={t:i for i,t in enumerate(T)}; assert len(T)==32,T
st=json.load(open('st.json')); div=np.zeros(32,int); conf=np.zeros(32,int); k=0; dn=[]
for ci,c in enumerate(st['children']):
  for d in c['children']:
    for e in d['standings']['entries']: div[ix[e['team']['abbreviation']]]=k; conf[ix[e['team']['abbreviation']]]=ci
    dn.append(d['name']); k+=1
# ratings: ridge on margins (cap 24), 2025 games weight .25, week-17 market lines weight 3
rows=[];y=[];w=[]
for g in G:
  if g['h'] not in ix or g['a'] not in ix: continue
  r=np.zeros(33); r[ix[g['h']]]=1; r[ix[g['a']]]=-1; r[32]=0 if g['neu'] else 1
  if g['done']:
    rows.append(r); y.append(np.clip(g['hs']-g['as_'],-24,24)); w.append(.2 if g['yr']==2025 else .6+.4*g['w']/17)
  elif g['odds'] and ' ' in g['odds']:
    t,l=g['odds'].split(); m=-float(l)*(1 if t==g['h'] else -1); rows.append(r); y.append(m); w.append(4)
X=np.array(rows);y=np.array(y,float);w=np.array(w)
P=np.diag([2.5]*32+[0]); b=np.linalg.solve(X.T@(w[:,None]*X)+P,X.T@(w*y)); R=b[:32]-b[:32].mean(); H=b[32]
if len(sys.argv)<2: print('HFA',round(H,2),[(T[i],round(R[i],1)) for i in np.argsort(-R)])
fin=[g for g in G if g['yr']==2026 and g['done']]; rem=[g for g in G if g['yr']==2026 and not g['done']]
W=np.zeros(32);CW=np.zeros(32);DW=np.zeros(32)
def add(W,CW,DW,h,a,rh):
  W[h]+=rh;W[a]+=1-rh
  if conf[h]==conf[a]: CW[h]+=rh;CW[a]+=1-rh
  if div[h]==div[a]: DW[h]+=rh;DW[a]+=1-rh
for g in fin: add(W,CW,DW,ix[g['h']],ix[g['a']],1. if g['hs']>g['as_'] else 0. if g['hs']<g['as_'] else .5)
SD=12.8
def play(N,R0,W,CW,DW):
  # rating uncertainty 2.5 pts per team
  R=R0+rng.normal(0,2.5,(N,32)).astype(np.float32)
  w=np.tile(W,(N,1)).astype(np.float32);c=np.tile(CW,(N,1)).astype(np.float32);d=np.tile(DW,(N,1)).astype(np.float32)
  for g in rem:
    h,a=ix[g['h']],ix[g['a']]; x=(R[:,h]-R[:,a]+H+rng.normal(0,SD,N)>0).astype(np.float32)
    w[:,h]+=x;w[:,a]+=1-x
    if conf[h]==conf[a]: c[:,h]+=x;c[:,a]+=1-x
    if div[h]==div[a]: d[:,h]+=x;d[:,a]+=1-x
  nz=rng.random((N,32)).astype(np.float32)*1e-4
  kd=w+d*.01+c*.001+nz; kc=w+c*.01+nz
  I=np.arange(N); ch=[]
  for cf in (0,1):
    win=np.zeros((N,32),bool)
    for dv in range(8):
      m=np.where(div==dv)[0]
      if conf[m[0]]!=cf: continue
      win[I,m[kd[:,m].argmax(1)]]=True
    k=np.where(conf==cf,kc,-99)+np.where(win,100,0); s=np.argsort(-k,1)[:,:7]
    def gm(x,y): # indices of seeds (arrays), better seed hosts
      hi=np.minimum(x,y);lo=np.maximum(x,y); m=R[I,s[I,hi]]-R[I,s[I,lo]]+H+rng.normal(0,SD,N); return np.where(m>0,hi,lo)
    f=lambda v:np.full(N,v)
    q=np.sort(np.stack([gm(f(1),f(6)),gm(f(2),f(5)),gm(f(3),f(4))],1),1)
    a=gm(f(0),q[:,2]); b2=gm(q[:,0],q[:,1]); z=gm(a,b2); ch.append(s[I,z])
  m=R[I,ch[0]]-R[I,ch[1]]+rng.normal(0,SD,N); return np.where(m>0,ch[0],ch[1]),ch
if __name__=='__main__':
  N=100000; cnt=np.zeros(32);cc=np.zeros(32)
  for _ in range(10):
    c,ch=play(N,R,W,CW,DW); cnt+=np.bincount(c,minlength=32); cc+=np.bincount(ch[0],minlength=32)+np.bincount(ch[1],minlength=32)
  print([(T[i],round(cnt[i]/1e4,1),round(cc[i]/1e4,1)) for i in np.argsort(-cnt)[:12]])
