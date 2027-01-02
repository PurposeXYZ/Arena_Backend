# per-frame voice loudness for the anchor's mouth; also sets the video length (NF = final.wav length x 30)
import wave,numpy as np,json,soundfile as sf
w=wave.open('v16.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.
n=int(sf.info('final.wav').duration*30);f=lambda i:a[int(i/30*16000):int((i/30+.05)*16000)]
e=np.array([float(np.sqrt((f(i)**2).mean())) if len(f(i))>10 else 0 for i in range(n)]);e=np.clip(e/np.percentile(e[e>.02],85),0,1)
json.dump([round(float(x),3) for x in e],open('../r/env.json','w'));print(n)
