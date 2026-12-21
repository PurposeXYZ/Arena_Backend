import sys,wave,numpy as np
for p in sys.argv[1:]:
    w=wave.open(p);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
    F=int(.01*sr);n=len(a)//F;e=10*np.log10(np.array([np.mean(a[i*F:(i+1)*F]**2) for i in range(n)])+1e-10)
    pk=np.percentile(e,95); R=[]
    for i in range(20,n-40):
        if e[i-1]>pk-15 and e[i]<=pk-15 and e[i+5:i+40].max()<pk-20:  # end of phrase followed by silence
            R.append([e[i+k]-e[i-1] for k in (3,8,15,25)])
    R=np.median(np.array(R),0); print(p,'decay at 30/80/150/250ms: ',np.round(R,1),'n',len(R) if False else '')
