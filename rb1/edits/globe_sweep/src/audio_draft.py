# FX only for the state tour: a tick per flyover, a bigger hit + bell on every state with faces
import json,sys,numpy as np,wave
D,TE=float(sys.argv[1]),float(sys.argv[2]);ID=sys.argv[3] if len(sys.argv)>3 else 'draft';GAP=(2.1,5.4) if ID=='world' else (2,5.6);ID=sys.argv[3] if len(sys.argv)>3 else 'draft';GAP=(2.1,5.4) if ID=='world' else (2,5.6);TR=0;BPM=120
sr=48000;N=int(sr*D);L=np.zeros(N+sr*3);R=L.copy();rng=np.random.default_rng(1)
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
ch=[(57,60,64,67),(53,57,60,64),(60,64,67,71),(55,59,62,65)]
def riser(d):t=T(d);n=np.cumsum(rng.normal(size=len(t)));n-=np.convolve(n,np.ones(200)/200,'same');n/=abs(n).max();return n*(t/d)**2.5

def boom(t,g):
    bo=T(1.6);add(t,np.sin(2*np.pi*(40*bo+7*(1-np.exp(-bo*12))))*np.exp(-bo*2.8),g)
def whoosh(d):
    t=T(d);n=rng.normal(size=len(t));n=np.convolve(n,np.ones(24)/24,'same');n/=abs(n).max();return n*np.sin(np.pi*t/d)**2
rev=json.load(open(f'still_{ID}/rev.json'));sc=[69,72,74,76,79,81,84,86,88,91]
for i,(at,n,big,s) in enumerate(rev):
    f=sc[int(min(9,i/len(rev)*10))]
    if big:
        if at>.3:add(at-.42,whoosh(.6),.22)
        boom(at,.6);add(at,tone(m(f+12),1.1,4,(1,.5,.3)),.16)
        for j in range(12):add(at+.12+j*.06,tone(m(sc[j%10]+12),.16,28),.09,(-.4,.4)[j%2])
    else:add(at,tone(m(f+12),.3,15,(1,.4,.2)),.2,(-.25,.25)[i%2]);add(at,kick(),.22)
E0=TE+GAP[0];E1=E0+GAP[1]
add(E0-1.8,riser(1.75),.3);boom(E0,.8);add(E0,clap(),.15);add(E1-1.2,riser(1.15),.2);boom(E1,.7);add(E1,clap(),.15)
x=np.stack([L,R],1)[:N];x[-int(.6*sr):]*=np.linspace(1,0,int(.6*sr))[:,None];x=np.tanh(x*1.1);x/=abs(x).max()*1.1
w=wave.open(f'fx_{ID}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype('<i2').tobytes())
