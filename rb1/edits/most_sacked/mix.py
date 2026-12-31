import numpy as np,subprocess,wave
sr=48000;rng=np.random.default_rng(1)
def rd(p,af=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.int16)/32768.
END=79.0;N=int(END*sr);v=rd('vo.wav');vo=np.zeros(N);vo[:len(v)]=v[:N];fx=np.zeros(N)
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
for a in[0,3.4,8.25,10.25,15.2,19.3,24.25,27.75,32.55,35.15,37.95,46.35,51.65,55.3,58.05,60.05,61.6,68.55,72.05,74.65,75.5]:add(whoosh(),a-.1,.24)
for a in[7.35,15.8,21.8,25.05,33.55,36.0,38.85,29.5,44.2,50.2,60.2]:add(boom(),a-.03,.28)
add(boom(),57.3,.42);add(boom(),64.23,.55);add(boom(),67.68,.38);add(boom(),72.8,.3)
for a in[19.6,28.35,31.0,32.9,35.5,38.3,46.95,49.9,63.65,63.8,63.95,73.1,73.35]:add(pop,a,.24)
for a in np.arange(.05,3.3,.07):add(tick,a,.035)
for a in np.arange(3.5,7.35,.09):add(tick,a,.03)
for i in range(60):add(tick,8.3+i*.02,.05)
for i in range(26):add(tick,15.75+i*.042,.10)
for i in range(76):add(tick,19.7+i/76*2.1,.075)
for i in range(21):add(boom()[:int(.2*sr)]*np.linspace(1,0,int(.2*sr)),25.05+i*.025,.06)
for a in np.arange(51.95,54.2,.05):add(tick,a,.05)
for i in range(43):add(tick,55.4+i/43*1.15,.09)
for i in range(22):add(pop,58.08+i*.035,.07)
f=74.7
for i in range(1,23):add(tick,f+.95+1.85*(1-(1-i/22)**(1/1.9)),.2)
add(pop,f+.62,.35);add(boom(),f+2.77,.36)
add(riser(2.1),40.6,.16)
add(P['02_core'],24.22,.4);add(P['06_vine_boom'],42.68,.8);add(P['01_fahhh'],57.9,.32)
o=vo+fx;k=max(1,abs(o).max()/.98)
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o/k*32767).astype(np.int16).tobytes());w.close()
r=lambda x,a,b:round(20*np.log10(np.sqrt((x[int(a*sr):int(b*sr)]**2).mean())+1e-9),1)
for n,a,b in[('open',0,1),('core',24.2,24.6),('boom',42.68,43.2),('fahhh',57.95,58.4),('snap',64.2,64.8),('whole',0,END)]:print(n,'vo',r(vo,a,b),'fx',r(fx,a,b))
