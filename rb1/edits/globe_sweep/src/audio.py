import json,sys,numpy as np,wave
# audio.py <ep id> <semitones> <bpm>
EPI,TR,BPM=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]);QA,QB=json.load(open(f'web/ep_{EPI}.json'))['quiet']
sr=48000;D=40;N=sr*D;L=np.zeros(N+sr*3);R=L.copy();rng=np.random.default_rng(1)
def add(t,s,g=1,pan=0):
    i=int(t*sr)
    if i<0 or i>=N:return
    e=min(len(L),i+len(s));L[i:e]+=s[:e-i]*g*(1-max(0,pan));R[i:e]+=s[:e-i]*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def kick():t=T(.35);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*9)
def hat(d=.05):t=T(d);n=rng.normal(size=len(t));return np.diff(n,prepend=0)*np.exp(-t*70)
def clap():t=T(.2);n=rng.normal(size=len(t));n=n-np.convolve(n,np.ones(30)/30,'same');return n*np.exp(-t*22)
def tone(f,d,dec,h=(1,.4,.15)):t=T(d);return sum(a*np.sin(2*np.pi*f*(k+1)*t) for k,a in enumerate(h))*np.exp(-t*dec)*np.minimum(1,t*300)
m=lambda n:440*2**((n+TR-69)/12)
b=60/BPM;ch=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,65)]
k,c=kick(),clap();end=33.7
for i in range(int(D/b)):
    t=i*b;q=ch[(i//4)%4]
    quiet=QA<t<QB or t>end      # stripped back over the empty ocean, full beat for the US
    if not quiet:
        add(t,k,.75);add(t+b/2,hat(),.10,.3)
        if i%2:add(t,c,.13)
    elif t<end:
        if i%4==0:add(t,k,.5)
        add(t+b/2,hat(),.05,-.3)
    if i%4==0:
        d=4*b+.3;t0=T(d);env=np.minimum(1,t0*4)*np.minimum(1,(d-t0)*4)
        for j,x in enumerate(q):add(t,(np.sin(2*np.pi*m(x)*t0)+.5*np.sin(2*np.pi*m(x)*1.004*t0))*env,.045,(-.4,.4)[j%2])
    for h in(0,.75) if not quiet else (0,):add(t+h*b,tone(m(q[0]-24),.45,5),.26)
    for h in range(2):add(t+h*b/2,tone(m(q[(i*2+h)%4]+12),.4,9),.05 if quiet else .07,(-.5,.5)[h])
MUSIC=len(sys.argv)>4 and sys.argv[4]=='music'  # house rule: FX only, no music
TK=1 if MUSIC else 2.4  # reveal ticks carry the counter, so lift them once the beat is gone
if not MUSIC:L[:]=0;R[:]=0
rev=json.load(open('still_'+EPI+'/rev.json'));last=-1
sc=[69,72,74,76,79,81,84,86,88,91]
for at,n in sorted(rev):
    if at>0 and at-last>.075:
        last=at;add(at,tone(m(sc[int(min(9,max(0,(at-21)*.9 if at>21 else at*.8)))]+12),.18,26,(1,.2)),(.055+.004*min(n,20))*TK,.2)
over=[rv for rv,n in rev if QA+1<rv<QB-.8]
for at in over: add(at,tone(m(88),1.6,3,(1,.5,.3)),.2 if len(over)<8 else .07);add(at,k,.7 if len(over)<8 else .2)
def riser(d):t=T(d);n=np.cumsum(rng.normal(size=len(t)));n-=np.convolve(n,np.ones(200)/200,'same');n/=abs(n).max();return n*(t/d)**2.5
add(QB-1.9,riser(1.9),.4);add(31.9,riser(1.75),.3)
for t in(QB,33.75):bo=T(1.8);add(t,np.sin(2*np.pi*(38*bo+7*(1-np.exp(-bo*12))))*np.exp(-bo*2.4),.8);add(t,clap(),.2)
x=np.stack([L,R],1)[:N];x[-int(.6*sr):]*=np.linspace(1,0,int(.6*sr))[:,None];x=np.tanh(x*1.1);x/=abs(x).max()*1.1
w=wave.open(('bed_' if MUSIC else 'fx_')+EPI+'.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype('<i2').tobytes())
