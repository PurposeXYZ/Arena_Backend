import sys,wave,numpy as np
B=[(80,150),(150,300),(300,600),(600,1500),(1500,4000),(4000,8000),(8000,16000)]
print('band dB rel total:',B)
for p in sys.argv[1:]:
    w=wave.open(p);sr=w.getframerate();ch=w.getnchannels();a=np.frombuffer(w.readframes(10**9),np.int16).reshape(-1,ch).mean(1).astype(float)
    N=4096;fr=np.fft.rfftfreq(N,1/sr);S=np.zeros(len(fr))
    for i in range(0,len(a)-N,N): x=a[i:i+N]*np.hanning(N);S+=np.abs(np.fft.rfft(x))**2
    tot=S[(fr>80)&(fr<16000)].sum(); print('%-16s'%p,[round(10*np.log10(S[(fr>=lo)&(fr<hi)].sum()/tot),1) for lo,hi in B])
