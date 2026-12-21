import wave,numpy as np
w=wave.open('raw48.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(10**9),np.int16).astype(float)
F=int(.01*sr);e=20*np.log10(np.sqrt(np.array([np.mean((a[i*F:(i+1)*F]/32768)**2) for i in range(len(a)//F)]))+1e-9)
def refine(s,t):
    i=int(s*100); 
    while i>int((s-.25)*100) and e[i-1]>-42: i-=1
    j=int(t*100)
    while j<int((t+.3)*100) and e[j]>-42: j+=1
    return i/100,j/100
SEG=[(4.87,25.00,.34),(28.30,29.24,.26),(33.05,36.42,.34),(38.13,40.32,.30),(40.87,48.00,.30),(55.71,57.78,.30),(58.33,64.95,.30),(65.40,69.50,.26),(72.77,74.68,.34),
(75.61,83.76,.30),(92.92,99.66,.34),(99.96,101.64,.26),(105.20,125.38,.34),(127.72,137.46,0)]
out=[];f=int(.015*sr);log=[]
for s,t,g in SEG:
    s2,t2=refine(s,t); s2=s if s in (38.13,) else s2; x=a[int((s2-.02)*sr):int((t2+.04)*sr)].copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    out+= [x,np.zeros(int(g*sr))]; log.append((s2,t2))
out.append(np.zeros(int(.4*sr))); b=np.concatenate(out)
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(b.astype(np.int16).tobytes());o.close()
print(log);print('len',len(b)/sr)
