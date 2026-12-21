import wave,numpy as np,sys,json
src,dst=sys.argv[1],sys.argv[2]
w=wave.open(src);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
H=int(.01*sr);N=int(.03*sr);win=np.hanning(N);f=np.fft.rfftfreq(N,1/sr)
n=(len(a)-N)//H; rms=np.zeros(n);lo=np.zeros(n);cen=np.zeros(n)
for k in range(n):
    x=a[k*H:k*H+N]; X=np.abs(np.fft.rfft(x*win))+1e-9
    rms[k]=20*np.log10(np.sqrt(np.mean(x**2))+1e-12); lo[k]=X[(f>80)&(f<450)].sum()/X.sum(); cen[k]=(f*X).sum()/X.sum()
voiced=((lo>0.22)&(rms>-38))|(rms>-20)
fric=(cen>4800)&(rms>-34)
# protect: voiced dilated 70ms each side; fricatives only when within 250ms of voiced
def binary_dilation(m,iterations=1):
    k=np.ones(2*iterations+1)
    return np.convolve(m.astype(float),k,'same')>0
vd=binary_dilation(voiced,iterations=7)
near=binary_dilation(voiced,iterations=25)
protect=vd|(fric&near)
cand=(~protect)&(rms>-60)
# runs >=120ms
runs=[];s=None
for k,c in enumerate(np.append(cand,False)):
    if c and s is None:s=k
    if not c and s is not None:
        if k-s>=12: runs.append((s,k))
        s=None
g=np.ones(len(a)); F=int(.025*sr); att=10**(-16/20)
out=[]
for s,e in runs:
    i0,i1=s*H+N//2,e*H+N//2
    seg=np.full(i1-i0,att); r=min(F,(i1-i0)//2)
    seg[:r]=np.linspace(1,att,r); seg[-r:]=np.linspace(att,1,r)
    g[i0:i1]=np.minimum(g[i0:i1],seg); out.append((round(i0/sr,2),round(i1/sr,2),round(float(rms[s:e].max()),1)))
b=a*g
o=wave.open(dst,'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(b,-1,1)*32767).astype(np.int16).tobytes());o.close()
json.dump(out,open('breath_regions.json','w'))
print(len(out),'regions ducked; total',round(sum(e-s for s,e,_ in out),1),'s');print(out)
