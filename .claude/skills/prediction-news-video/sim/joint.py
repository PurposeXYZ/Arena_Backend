import sys; sys.argv=['x','q']
exec(open('sim.py').read().split("if __name__")[0])
rng=np.random.default_rng(20270102); N=100000; RUN=10
jsn=np.array([121,65,171,32,138,171,51,118,150,134,102,76,128,155,122],float)
K={'Shane Steichen':.91,'Todd Bowles':.84,'Brian Schottenheimer':.84,'Dan Quinn':.65,'Nick Sirianni':.45,'Mike McCarthy':.45,'Kellen Moore':.36,'Jim Harbaugh':.36,'Sean McVay':.30,'Matt LaFleur':.26,'Aaron Glenn':.22,'DeMeco Ryans':.18,"Kevin O'Connell":.17,'Kevin Stefanski':.16}
kp=np.array(list(K.values()))
last=[]; 
Wf=W/(np.array([sum(1 for g in fin if ix[g['h']]==i or ix[g['a']]==i) for i in range(32)]))
for dv in range(8):
  m=np.where(div==dv)[0]; last.append(m[Wf[m].argmin()])
print('last place',[T[i] for i in last])
names=['jsn','coaches6','georgia','purdy','belichick','bills','rodgers','mestemaker','caleb','browns50','little70','lastfirst','jett','8-4','russell','cte']
tot=np.zeros(16); allh=0; hist=np.zeros(17,int); cnt=np.zeros(32)
bern=lambda p:rng.random(N)<p
for r in range(RUN):
  E=np.zeros((N,16),bool)
  # JSN: bootstrap two games, shrunk 15% to 105, 4% chance each game missed/early exit
  y=np.zeros(N)
  for _ in range(2): y+=np.where(rng.random(N)<.04,15,.85*rng.choice(jsn,N)+.15*105+rng.normal(0,12,N))
  E[:,0]=np.round(y)>=231
  # coaches: shared "owner mood" shock + market prob
  from math import erf
  z=rng.normal(size=(N,1))*.35+rng.normal(size=(N,len(kp)))*np.sqrt(1-.35**2)
  from statistics import NormalDist; th=np.array([NormalDist().inv_cdf(p) for p in kp]); E[:,1]=(z<th).sum(1)>=6
  # CFP: power ratings implied by lines: ND-6 v Utah, TEX-3.5 v Wake; Georgia +7.5 on Texas (market-implied), ND even-ish with -3.5
  q={'UGA':10.,'ND':7.5,'TEX':3.,'UTAH':1.5,'WAKE':-.5}; s={k:v+rng.normal(0,3,N) for k,v in q.items()}
  w=lambda a,b:(a-b+rng.normal(0,14.5,N))>0
  opp=np.where(w(s['TEX'],s['WAKE']),s['TEX'],s['WAKE']); nd=np.where(w(s['ND'],s['UTAH']),s['ND'],s['UTAH'])
  E[:,2]=w(s['UGA'],opp)&w(s['UGA'],nd)
  E[:,3]=bern(.62); E[:,4]=bern(.76)
  c,_=play(N,R,W,CW,DW); cnt+=np.bincount(c,minlength=32); E[:,5]=c==ix['BUF']
  E[:,6]=bern(.85); E[:,7]=bern(.90)&bern(.68); E[:,8]=bern(.45)
  # 2027: ratings regress 55% + offseason noise sd 5
  R7=.45*R+rng.normal(0,5,(N,32)); ok=np.ones(N,bool)
  for g in range(5):
    o=rng.integers(0,31,N); o=o+(o>=ix['CLE']); hf=np.where(rng.random(N)<.5,H,-H)
    ok&=R7[np.arange(N),ix['CLE']]-R7[np.arange(N),o]+hf+rng.normal(0,SD,N)>0
  E[:,9]=ok
  # kicker: ~0.9 tries a league-year from 69+ for Little by Thanksgiving-ish, 12% make
  E[:,10]=rng.poisson(.7,N)>0; E[:,10]&=bern(.14)
  w11=np.zeros((N,32))
  for dv in range(8):
    m=np.where(div==dv)[0]
    for a in range(4):
      for b in range(a+1,4):   # one meeting by Thanksgiving
        x=R7[:,m[a]]-R7[:,m[b]]+rng.normal(0,SD,N)>0; w11[:,m[a]]+=x; w11[:,m[b]]+=~x
  for g in range(8):
    pm=rng.permutation(32)
    for a,b in zip(pm[::2],pm[1::2]): x=R7[:,a]-R7[:,b]+rng.normal(0,SD,N)>0; w11[:,a]+=x; w11[:,b]+=~x
  f=np.zeros(N,bool)
  for dv in range(8):
    m=np.where(div==dv)[0]; oth=[i for i in m if i!=last[dv]]; f|=w11[:,last[dv]]>w11[:,oth].max(1)
  E[:,11]=f; E[:,12]=bern(.40); E[:,13]=bern(.95); E[:,14]=bern(.11); E[:,15]=bern(.04)
  tot+=E.sum(0); h=E.sum(1); hist+=np.bincount(h,minlength=17); allh+=E.all(1).sum()
M=N*RUN
for n,t in zip(names,tot): print(n,round(100*t/M,1))
p=tot/M; print('mean hits',p.sum(),'hist%',np.round(100*hist/M,1),'all',allh,'1 in',1/np.prod(p),'max',np.nonzero(hist)[0].max())
ti=[(T[i],round(100*cnt[i]/M,1)) for i in np.argsort(-cnt)]; print(ti)
json.dump(dict(names=names,p=[float(x) for x in p],mean=float(p.sum()),title=[[a,float(b)] for a,b in ti]),open('sim.json','w'))
