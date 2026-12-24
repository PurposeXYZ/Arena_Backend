import wave,numpy as np
w=wave.open('raw.wav');sr=48000;a=np.frombuffer(w.readframes(10**9),np.int16).astype(float)
F=480;e=20*np.log10(np.sqrt((a[:len(a)//F*F].reshape(-1,F)/32768)**2@np.ones(F)/F)+1e-9)
def refine(s,t):
    i=int(s*100)
    while i>int((s-.12)*100) and e[i-1]>-44: i-=1
    j=int(t*100)
    while j<int((t+.15)*100) and e[j]>-44: j+=1
    return i/100,j/100
SEG=[(6.83,9.74,.3),(14.9,20.61,.32),(21.04,27.86,.28),(28.29,33.77,.28),(34.18,37.39,.34),(38.45,45.29,.32),(45.73,51.19,.26),(51.54,54.75,.32),(55.4,59.57,.3),(64.01,67.82,.34),(68.67,72.55,.32),(73.09,78.69,.28),(79.05,82.95,.34),(83.77,87.30,0)]
f=int(.015*sr);out=[]
for s,t,g in SEG:
    s,t=refine(s,t);x=a[int((s-.02)*sr):int((t+.04)*sr)].copy();x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);out+=[x,np.zeros(int(g*sr))]
b=np.concatenate(out+[np.zeros(int(.6*sr))])
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(b.astype(np.int16).tobytes());o.close();print(len(b)/sr)
