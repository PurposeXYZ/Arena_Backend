# match the long-term voice spectrum of this recording to a reference recording (Miami raw)
import sys,wave,numpy as np
from scipy.signal import firwin2,fftconvolve
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(10**9),np.int16).astype(float)/32768,w.getframerate()
def ltas(a,sr,N=8192):
    fr=np.fft.rfftfreq(N,1/sr);S=np.zeros(len(fr));F=480
    e=np.array([np.mean(a[i:i+N]**2) for i in range(0,len(a)-N,N)]);th=np.percentile(e,40)
    for k,i in enumerate(range(0,len(a)-N,N)):
        if e[k]>th: S+=np.abs(np.fft.rfft(a[i:i+N]*np.hanning(N)))**2
    return fr,S
ref,sr=rd(sys.argv[1]); x,_=rd(sys.argv[2]); mx=float(sys.argv[4])
fr,Sr=ltas(ref,sr); _,Sx=ltas(x,sr)
def smooth(S):  # 1/3 octave
    o=np.zeros_like(S)
    for i,f in enumerate(fr):
        m=(fr>=f/2**(1/6))&(fr<=f*2**(1/6)); o[i]=S[m].mean() if m.any() else S[i]
    return o
d=10*np.log10(smooth(Sr)+1e-20)-10*np.log10(smooth(Sx)+1e-20)
band=(fr>150)&(fr<4000); d-=np.median(d[band]); d=np.clip(d,-mx,mx); d[fr<70]=0; d[fr>17000]=d[fr>17000].clip(max=0)
for f in [100,200,400,800,1600,3000,5000,8000,12000]: print(f,round(float(np.interp(f,fr,d)),1))
h=firwin2(2047,fr/(sr/2),10**(d/20)); y=fftconvolve(x,h)[1023:1023+len(x)]
y*=np.abs(x).max()/np.abs(y).max()
o=wave.open(sys.argv[3],'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());o.close()
