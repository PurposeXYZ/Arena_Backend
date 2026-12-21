import wave,numpy as np
w=wave.open('raw.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
SEG=[(7.69,17.68,.34),(20.04,22.50,.26),(22.85,44.05,.30),(56.39,58.42,.34),(59.11,64.05,.30),(67.02,68.42,.26),(69.04,73.55,.26),(79.01,79.84,.20),(83.65,84.04,.36),
(87.89,99.07,.22),(99.35,100.45,.26),(103.99,106.05,.34),(106.55,120.36,.26),(120.70,124.71,.36),(127.24,131.81,.36),(132.96,143.03,0)]
out=[]
for s,e,g in SEG:
    x=a[int((s-.03)*sr):int((e+.05)*sr)].copy();f=int(.015*sr);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    out+= [x,np.zeros(int(g*sr))]
out.append(np.zeros(int(.4*sr)));b=np.concatenate(out)
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((b.clip(-1,1)*32767).astype(np.int16).tobytes());o.close();print(round(len(b)/sr,2))
