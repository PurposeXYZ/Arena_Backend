import sys,wave,numpy as np
def rd(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768,w.getframerate()
for p in sys.argv[1:]:
    a,sr=rd(p);F=int(.01*sr);n=len(a)//F
    e=10*np.log10(np.array([np.mean(a[i*F:(i+1)*F]**2) for i in range(n)])+1e-10)
    # find word offsets: frame where level falls below peak-20 after being near peak
    d=[]
    for i in range(10,n-15):
        pk=e[i-10:i].max()
        if pk>-30 and e[i]<pk-12 and e[i-1]>=pk-12:
            d.append(e[i+5:i+12].mean()-pk)   # 50-120ms after drop
    print(p,'tail(dB rel peak, lower=drier): %.1f  n=%d'%(np.median(d),len(d)))
