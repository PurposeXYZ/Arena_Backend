import numpy as np,subprocess,wave
sr=48000;rng=np.random.default_rng(1)
def rd(p,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.int16)/32768.
END=98.95;N=int(END*sr);v=rd('vo2.wav');vo=np.zeros(N);vo[:len(v)]=v[:N];fx=np.zeros(N)
P={k:rd(f'../ed/pack/{k}.wav','loudnorm=I=-16:TP=-2') for k in['06_vine_boom','01_fahhh','07_bass_drop','02_core']}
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
for a in[0,1.45,4.1,6.55,8.55,12.55,15.15,17.65,19.6,21.55,23.1,25.05,28.15,31.2,32.85,36.4,37.4,41.25,46.0,50.95,53.05,56.35,58.8,62.05,63.6,67.65,73.45,74.2,76.45,80.3,82.35,84.8,87.5,90.45,94.65,95.45]:add(whoosh(),a-.1,.24)
for a in[1.5,11.25,12.6,18.66,30.1,32.1,34.45,41.45,51.65,54.88,56.4,61.45,67.0,78.66,82.5,89.75,92.4]:add(boom(),a-.03,.28)
add(boom(),24.27,.5);add(boom(),48.88,.5);add(boom(),63.05,.45);add(boom(),58.3,.45)
for a in[19.6,20.8,28.35,29.75,31.3,36.5,36.6,36.7,36.8,36.9,43.7,55.1,58.95,59.95,61.45,84.9,85.3,85.95,86.55,90.7,91.9,92.4,92.9]:add(pop,a,.24)
for i in range(72):add(tick,8.95+i/72*2.45,.10)
for i in range(61):add(tick,17.7+.9*(1-(1-i/61)**(1/3)),.05)
for i in range(72):add(tick,23.0+i/72*1.25,.07)
for i in range(4):add(pop,15.95+i*.17,.16)
for i in range(72):add(pop,33.3+i*.033,.045)
for i in range(40):add(tick,46.3+i/40*2.5,.06)
for i in range(22):add(tick,68.0+i*.238,.07)
for i in range(44):add(tick,74.3+i*.0991,.07)
for i in range(5):add(tick,89.45+i*.07,.3)
f=94.7
for i in range(1,23):add(tick,f+.95+1.85*(1-(1-i/22)**(1/1.9)),.2)
add(pop,f+.62,.35);add(boom(),f+2.77,.36);add(riser(1.1),72.35,.13);add(riser(1.6),22.6,.10)
add(P['06_vine_boom'],24.27,.5);add(P['01_fahhh'],28.0,.34);add(P['07_bass_drop'],73.52,.55)

def shut():
    n=int(.16*sr);q=np.arange(n)/sr;z=rng.normal(size=n);return z*(np.exp(-q*160)+.7*np.exp(-abs(q-.07)*220))*.5
for a in[2.95,9.0,82.33]:add(shut(),a,.35)
def tvon():
    n=int(.35*sr);q=np.arange(n)/sr;return (rng.normal(size=n)*.35*np.exp(-q*11)+.3*np.sin(2*np.pi*np.cumsum(200+2400*np.exp(-q*14))/sr)*np.exp(-q*9))
add(tvon(),32.86,.3);add(tvon(),73.95,.22);add(whoosh(),12.2,.2);fx*=1.32;o=vo+fx;k=max(1,abs(o).max()/.98)
w=wave.open('mix3.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o/k*32767).astype(np.int16).tobytes());w.close()
r=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
for n,a,b in[('open',0,1),('past',24.3,24.9),('no',28,28.5),('speed',73.5,74.2),('whole',0,END)]:print(n,'vo',r(vo,a,b),'fx',r(fx,a,b))
