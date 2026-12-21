# apply the exact same pause cuts (derived from the original vo_db.wav) + the "so what" cut to a new processed file
import sys,wave,numpy as np
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels()).astype(float),w.getframerate()
ref,sr=rd('vo_db.wav'); a,sr2=rd(sys.argv[1]); assert sr==sr2 and len(a)==len(ref)
m=ref.mean(1)/32768;F=.01;n=int(len(m)/sr/F)
d=np.array([20*np.log10(np.sqrt(np.mean(m[int(i*F*sr):int((i+1)*F*sr)]**2))+1e-9) for i in range(n)])
gaps=[];s=None
for i,v in enumerate(d):
    if v<=-27 and s is None:s=i
    if v>-27 and s is not None:
        if i-s>=25: gaps.append([s*F,i*F])
        s=None
mg=[]
for g in gaps:
    if mg and g[0]-mg[-1][1]<=.06: mg[-1][1]=g[1]
    else: mg.append(g)
cuts=[];K=.30
for t0,t1 in mg:
    if t1>len(m)/sr-.5: continue
    L=t1-t0
    if L>K+.03: c=(t0+t1)/2; cuts.append((c-(L-K)/2,c+(L-K)/2))
f=int(.006*sr);out=[];pos=0
for c0,c1 in cuts+[(len(a)/sr,len(a)/sr)]:
    x=a[int(pos*sr):int(c0*sr)].copy()
    if len(x)>2*f: x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]
    out.append(x); pos=c1
b=np.concatenate(out).astype(np.int16)
A,B=int(80.98*sr),int(81.62*sr); b=np.concatenate([b[:A],np.zeros((int(.12*sr),b.shape[1]),np.int16),b[B:]])
o=wave.open(sys.argv[2],'wb');o.setnchannels(b.shape[1]);o.setsampwidth(2);o.setframerate(sr);o.writeframes(b.tobytes());o.close()
print('len',len(b)/sr)
