import numpy as np,subprocess,wave
sr=48000;rng=np.random.default_rng(1)
def rd(p,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.int16)/32768.
END=67.7;N=int(END*sr);b=rd('vo.wav');b=b[:int(63.93*sr)];k=int(.03*sr);b[-k:]*=np.linspace(1,0,k);e=rd('end_vo.wav')
def lev(x):
    f=x[:len(x)//2400*2400].reshape(-1,2400);r=np.sqrt((f**2).mean(1));r=r[r>.03];return np.sqrt((r**2).mean())
g=lev(b[-int(14*sr):])/lev(e);print('ending gain dB',round(20*np.log10(g),2));e=e*g;vo=np.zeros(N);vo[:len(b)]+=b;i0=int(64.0*sr);e=e[:N-i0];vo[i0:i0+len(e)]+=e;fx=np.zeros(N)
P={k:rd(f'pack/{k}.wav','loudnorm=I=-16:TP=-2') for k in['06_vine_boom','01_fahhh','07_bass_drop','02_core']}
def add(x,at,g):
    i=int(max(0,at)*sr);s=x[:N-i];fx[i:i+len(s)]+=s*g
def whoosh(d=.5,up=True):
    n=int(d*sr);X=np.fft.rfft(rng.normal(size=n));f=np.fft.rfftfreq(n,1/sr)
    lo=np.fft.irfft(X*np.exp(-((np.log2(f+1)-9.2)/.9)**2),n);hi=np.fft.irfft(X*np.exp(-((np.log2(f+1)-11.3)/.9)**2),n)
    p=np.linspace(0,1,n);y=(lo/abs(lo).max())*(1-p)+(hi/abs(hi).max())*p;return y*np.sin(np.pi*p**.8)**2*.6
def boom():
    n=int(.7*sr);t=np.arange(n)/sr;return np.sin(2*np.pi*(48*t+18*(1-np.exp(-t*18))/6))*np.exp(-t*6)*.9
t=np.arange(int(.05*sr))/sr;pop=np.sin(2*np.pi*(1400-9000*t)*t)*np.exp(-t*90)
t2=np.arange(int(.02*sr))/sr;tick=np.sin(2*np.pi*2400*t2)*np.exp(-t2*200)
def riser(d):
    n=int(d*sr);p=np.linspace(0,1,n);X=np.fft.rfft(rng.normal(size=n));f=np.fft.rfftfreq(n,1/sr);z=np.fft.irfft(X*((f>600)&(f<6000)),n);z/=abs(z).max()
    return (z*.5+.5*np.sin(2*np.pi*np.cumsum(120+500*p**2)/sr))*p**2*np.minimum(1,(1-p)*60)
for a in[0,3.0,9.0,16.15,22.1,25.3,32.3,41.2,45.75,63.75,64.75,19.3,55.0,59.5,28.8]:add(whoosh(),a-.1,.24)
for a in[7.2,17.75,22.45,34.4,41.75,46.0,54.1,60.2]:add(boom(),a-.03,.30)
for a in[10.85,25.9,26.8,33.35,42.45,42.6,57.75,64.37,66.0]:add(pop,a,.24)
for a in np.arange(.05,3.2,.07):add(tick,a,.035)
for a in np.arange(3.3,7.2,.09):add(tick,a,.03)
for i in range(26):add(tick,29.66+i*1.75/26,.09)
for i in range(16):add(pop,62.15+i*.055,.10)
for i in range(1,23):add(tick,64.9+1.85*(1-(1-i/22)**(1/1.9)),.22)
add(boom(),66.72,.38);add(pop,64.57,.35)
for i in range(107):add(tick,17.55+i*.0102+.9,.045+.03*(i%3))
for i in range(24):add(boom()[:int(.2*sr)]*np.linspace(1,0,int(.2*sr)),22.35+i*.035,.07)
add(riser(2.55),50.03,.16)
add(P['01_fahhh'],31.75,.6);add(P['02_core'],38.93,.7);add(P['06_vine_boom'],52.60,.85);add(P['07_bass_drop'],63.45,.6)
o=vo+fx;k=max(1,abs(o).max()/.98)
w=wave.open('mix3.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o/k*32767).astype(np.int16).tobytes());w.close()
r=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
for n,a,b in[('open',0,1),('fahhh',31.75,32.4),('core',38.95,39.4),('boom',52.65,53.2),('drop',63.5,64),('whole',0,END)]:print(n,'vo',r(vo,a,b),'fx',r(fx,a,b))
