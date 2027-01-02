# studio master v2. usage: master2.py assembled.wav old_vo_chain.wav old_vo_db.wav tone_ref.wav out.wav
# tone-shaping toward the approved voice + air, phrase riding, gentle 2-stage compression, split-band de-ess, light warmth.
# breath fades and pause cuts are taken from the approved pass, so timing stays identical.
import sys,wave,json,numpy as np
from scipy.signal import firwin2,fftconvolve,butter,sosfiltfilt,resample_poly
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
from pedalboard import Pedalboard,Compressor,HighpassFilter,Limiter,LowShelfFilter
import pyloudnorm as pl
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(10**9),np.int16).astype(float)/32768
sr=48000;asm,ch,dbd,ref=map(rd,sys.argv[1:5])
# the approved chain delays the voice slightly; measure it and line this pass up
def lag(a,b):
    a,b=a[sr*10:sr*40],b[sr*10:sr*40];n=len(a)*2;A,B=np.fft.rfft(a,n),np.fft.rfft(b,n);c=np.fft.irfft(B*np.conj(A)/(abs(A*B)+1e-9),n);W=sr//5;c=np.r_[c[-W:],c[:W]];return int(np.argmax(abs(c)))-W
L0=lag(asm,ch);print('chain delay ms',L0/48);asm=np.roll(asm,L0)
import subprocess
asm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af','afftdn=nf=-60:nr=10:tn=1,atrim=0:%f'%(len(asm)/sr+1),'-f','f32le','-'],input=asm.astype(np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float)
L1=lag(ch,asm);asm=np.roll(np.pad(asm,(0,max(0,len(ch)-len(asm))))[:len(ch)],-L1);print('denoise delay ms',L1/48)
# 1 tone
def ltas(a,N=8192):
    X=[a[i:i+N] for i in range(0,len(a)-N,N//2)];e=np.array([(x**2).mean() for x in X]);t=np.percentile(e,40)
    return sum(np.abs(np.fft.rfft(x*np.hanning(N)))**2 for x,q in zip(X,e) if q>t)
fr=np.fft.rfftfreq(8192,1/sr)
def sm(P):
    c=np.concatenate([[0],np.cumsum(P)]);lo=np.searchsorted(fr,fr/2**(1/6));hi=np.maximum(np.searchsorted(fr,fr*2**(1/6),'right'),lo+1);return (c[hi]-c[lo])/(hi-lo)
d=10*np.log10(sm(ltas(ref))+1e-20)-10*np.log10(sm(ltas(asm))+1e-20)
lf=np.log2(np.maximum(fr,1));bell=lambda f,w,g:g*np.exp(-.5*((lf-np.log2(f))/w)**2);shelf=lambda f,w,g:g/(1+np.exp(-(lf-np.log2(f))/w))
d+=bell(115,.35,1.0)+bell(330,.45,-2.5)+bell(3600,.35,-1.5)+shelf(9500,.18,2.0)
d-=np.median(d[(fr>150)&(fr<4000)]);d=np.clip(d,-9,9);d[fr<65]=0
x=fftconvolve(asm,firwin2(4095,fr/(sr/2),10**(d/20)))[2047:2047+len(asm)]
x=Pedalboard([HighpassFilter(75)])(x.astype(np.float32),sr).astype(float)
# 2 ride phrases to one level; gain is held through pauses so room is never lifted
H=480;n=len(x)//H;e=10*np.log10((x[:n*H].reshape(n,H)**2).mean(1)+1e-12);pk=np.percentile(e,92);sp=e>pk-16
w=sp*1.;k=35;lv=10*np.log10(gaussian_filter1d(10**(e/10)*w,k)/np.maximum(gaussian_filter1d(w,k),1e-4)+1e-12)
g=np.clip(np.median(lv[sp])-lv,-5,5)*.85;idx=np.where(sp)[0];g=np.interp(np.arange(n),idx,g[idx]);g=gaussian_filter1d(g,8)
x*=10**(np.interp(np.arange(len(x)),np.arange(n)*H+H/2,g)/20);print('ride dB',round(g.min(),1),round(g.max(),1))
# 3 compression
x*=10**(-20/20)/np.sqrt((x[np.repeat(sp,H).nonzero()[0]]**2).mean())
def comp(x,**k):return Pedalboard([Compressor(**k)])(x.astype(np.float32),sr).astype(float)
x=comp(x,threshold_db=-20,ratio=2,attack_ms=12,release_ms=160);x=comp(x,threshold_db=-13,ratio=3,attack_ms=2,release_ms=80)
# 4 split-band de-ess
s=sosfiltfilt(butter(4,[5200,10500],'band',fs=sr,output='sos'),x)
E=lambda y,t:np.sqrt(gaussian_filter1d(y**2,t*sr))
r=20*np.log10(E(s,.003)+1e-9);th=np.percentile(r,90);gr=-np.clip((r-th)*.65,0,8);x+=s*(10**(gaussian_filter1d(gr,.002*sr)/20)-1)
# 5 light warmth, 4x oversampled
u=resample_poly(x,4,1);z=u*2.2;z=(np.tanh(z+.12)-np.tanh(.12))/2.2;x=.75*x+.25*resample_poly(z,1,4)[:len(x)];x-=x.mean()
# 6 same breath fades + pause cuts as the approved pass
env=lambda y:np.sqrt(np.convolve(y**2,np.ones(481)/481,'same'))
m=np.ones(len(x));q=env(dbd)/np.maximum(env(ch),1e-7);q=np.where(env(ch)>3e-4,q,1);m=np.clip(q**1.4,.07,1);x*=np.where(m>.97,1,m)
md=dbd;nF=len(md)//H;D=10*np.log10((md[:nF*H].reshape(nF,H)**2).mean(1)+1e-18);gaps=[];s0=None
for i,v in enumerate(D):
    if v<=-27 and s0 is None:s0=i
    if v>-27 and s0 is not None:
        if i-s0>=25:gaps.append([s0*.01,i*.01])
        s0=None
mg=[]
for a in gaps:
    if mg and a[0]-mg[-1][1]<=.06:mg[-1][1]=a[1]
    else:mg.append(a)
cuts=[]
for a,b in mg:
    if b>len(md)/sr-.5:continue
    L=b-a
    if L>.33:c=(a+b)/2;cuts.append((c-(L-.3)/2,c+(L-.3)/2))
o=[];p=0;f=288
for a,b in cuts+[(len(x)/sr,)*2]:
    y=x[int(p*sr):int(a*sr)].copy()
    if len(y)>2*f:y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
    o.append(y);p=b
x=np.concatenate(o)
M=pl.Meter(sr)
from scipy.ndimage import minimum_filter1d
for _ in range(3):
    x=x*10**((-14-M.integrated_loudness(x))/20);pkv=maximum_filter1d(abs(x),241);gl=np.minimum(1,.83/np.maximum(pkv,1e-6));x=x*gaussian_filter1d(minimum_filter1d(gl,241),60)
x=np.clip(x,-.84,.84);print('len',len(x)/sr,'LUFS',round(M.integrated_loudness(x),1))
w=wave.open(sys.argv[5],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
