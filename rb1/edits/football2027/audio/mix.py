import numpy as np,json,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;D=round(json.load(open("cue.json"))[-1]["e"]+1.1,1);n=int(D*sr);rng=np.random.default_rng(3)
cue=json.load(open('cue.json'));W=json.load(open('w.json'));ST={}
for c in cue: ST.setdefault(c['s'],c['t'])
B=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
LP=lambda x,f:sosfilt(butter(2,f,'low',fs=sr,output='sos'),x)
L=np.zeros(n);Rr=np.zeros(n)
def put(x,t,g=1,p=0):
  i=int(t*sr); 
  if i<0: x=x[-i:];i=0
  x=x[:n-i]
  if len(x)<=0:return
  L[i:i+len(x)]+=x*g*np.sqrt((1-p)/2)*1.41;Rr[i:i+len(x)]+=x*g*np.sqrt((1+p)/2)*1.41
T=lambda d:np.arange(int(d*sr))/sr
def saw(f,d): t=T(d);return sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,14))
def boom(f0=110,f1=36,d=1.3): t=T(d);f=f1+(f0-f1)*np.exp(-t*16);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*3.2))
def whoosh(d=.8):
  x=rng.normal(size=int(d*sr));t=np.linspace(0,1,len(x));o=np.zeros(len(x))
  for lo,hi,c in((250,900,.35),(900,2800,.5),(2800,9000,.62)): o+=B(x,lo,hi)*np.exp(-((t-c)/.17)**2)
  return o
def clap(): t=T(.25);return B(rng.normal(size=len(t)),900,6000)*np.exp(-t*26)
def tick(): t=T(.05);return B(rng.normal(size=len(t)),5000,14000)*np.exp(-t*110)
def rise(d): t=T(d);x=B(rng.normal(size=len(t)),600,7000)*(t/d)**2.4;f=180*2**(2*t/d);return x+.25*np.sin(2*np.pi*np.cumsum(f)/sr)*(t/d)**2
def ping(f,d=1.2): t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*4)
bpm=118;b=60/bpm; roots=[36.71*2,29.14*2,34.65*2,32.70*2] # D Bb C# C
hold=(ST[16]-.35,ST[17]-.1)
t=0;k=0
while t<D-.2:
  bar=int(t/(4*b));r=roots[(bar//2)%4]; quiet=hold[0]<t<hold[1]; end=t>ST[18]
  if not quiet:
    x=LP(saw(r,b/2*.95),420+260*np.sin(t*.4))*np.exp(-T(b/2*.95)*7); put(x,t,.16)
    if k%2==0: put(boom(95,42,.35),t,.30)
    if k%4==2: put(clap(),t,.10,.1)
    put(tick(),t,.10,.4);put(tick(),t+b/4,.06,-.4)
  elif k%4==0: put(boom(60,40,.5),t,.34);put(boom(55,38,.4),t+.22,.2)
  t+=b/2;k+=1
# pads
for i in range(int(D/(8*b))+1):
  r=roots[i%4]*2;d=8*b+.4;e=np.minimum(1,np.minimum(T(d)/.5,(d-T(d))/.5))
  for q,p in((1,-.5),(1.5,.5),(1.189 if i%4!=1 else 1.26,0)): put(LP(saw(r*q*(1+p*.003),d),700)*e,i*8*b,.028,p)
for s,t0 in ST.items():
  if s==0: continue
  put(whoosh(),t0-.62,.42,-.3 if s%2 else .3); put(boom(),t0+.05,.42 if s not in(6,16) else .7)
for s in(6,16,17): put(rise(1.5),ST[s]-1.5,.16)
def wt(s,re):
  import re as R
  return next((a for w,a in W if ST[s]-.1<=a<ST.get(s+1,99) and R.search(re,w,R.I)),ST[s]+1)
q=[c for c in cue]; second=lambda s:[c for c in q if c['s']==s][1]['t']
for tt in(wt(1,'breaks')+.9,wt(2,'out')-.25,wt(4,'mvp'),second(6)+.3,second(8)+.5,wt(9,'70|sev'),second(10),wt(11,'70|sev'),wt(12,'team')+.3): put(boom(150,48,.7),tt,.36);put(clap(),tt,.16)
put(B(rng.normal(size=int(.3*sr)),300,4500)*np.exp(-T(.3)*18),second(6)+.3,.5) # table crack
for i in range(34): put(tick(),3.3*(i/34)**.55,.14,(-1)**i*.5) # counter
put(ping(880),3.3,.10);put(ping(1318),3.3,.07)
for f in(587,880,1174): put(ping(f,2.6),second(16)+.2,.06)
crowd=B(rng.normal(size=int(2.8*sr)),350,2600)*np.minimum(1,T(2.8)/.25)*np.exp(-T(2.8)*.9)
for s,g in((3,.10),(6,.2),(11,.13)): put(crowd,(second(6)+.3) if s==6 else ST[s]+.4 if s==3 else wt(11,'70|sev'),g)
# reverb
ir=rng.normal(size=int(1.4*sr))*np.exp(-T(1.4)*4.2);ir=B(ir,200,6000);ir/=np.sqrt((ir**2).sum())
M=np.stack([L+.16*fftconvolve(L,ir)[:n],Rr+.16*fftconvolve(Rr,ir[::-1])[:n]],1)
subprocess.run("ffmpeg -y -v error -i vo_raw.wav -af \"aresample=48000,highpass=f=80,equalizer=f=300:t=q:w=1.1:g=-2,equalizer=f=4000:t=q:w=1:g=2.5,treble=g=2:f=9000,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=3,alimiter=limit=0.9:level=false\" vo48.wav",shell=True,check=True)
v,_=sf.read('vo48.wav');v=np.pad(v,(0,max(0,n-len(v))))[:n]
env=LP(np.abs(v),6);env=np.clip(env/(np.percentile(env,85)+1e-9),0,1);M*=(1-.55*env)[:,None]
M/=np.abs(M).max();v=v/np.abs(v).max()
out=np.tanh(M*.62+.95*v[:,None]*np.ones((1,2)));fo=int(.5*sr);out[-fo:]*=np.linspace(1,0,fo)[:,None]
sf.write('mix.wav',out*.9,sr)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean()));a=env>.5;print('vo',rms(.95*v[a]),'bed',rms(.62*M[a]))
