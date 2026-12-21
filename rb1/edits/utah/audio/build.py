import wave,numpy as np
w=wave.open('raw48.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(10**9),np.int16).astype(float)
F=int(.01*sr);e=20*np.log10(np.sqrt(np.array([np.mean((a[i*F:(i+1)*F]/32768)**2) for i in range(len(a)//F)]))+1e-9)
def refine(s,t):
    i=int(s*100); 
    while i>int((s-.25)*100) and e[i-1]>-42: i-=1
    j=int(t*100)
    while j<int((t+.3)*100) and e[j]>-42: j+=1
    return i/100,j/100
SEG=[(1.96,14.0,.30),(15.6,43.1,.34),(48.6,55.45,.26),(58.62,89.8,.34),(91.25,108.7,0)]
out=[];f=int(.015*sr);log=[]
for s,t,g in SEG:
    s2,t2=refine(s,t); x=a[int((s2-.02)*sr):int((t2+.04)*sr)].copy(); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    out+= [x,np.zeros(int(g*sr))]; log.append((s2,t2))
out.append(np.zeros(int(.4*sr))); b=np.concatenate(out)
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(b.astype(np.int16).tobytes());o.close()
print(log);print('len',len(b)/sr)
