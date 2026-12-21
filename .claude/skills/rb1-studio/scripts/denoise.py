# ONLY for noisy/hummy takes (gap noise <35 dB under speech): 50 Hz hum notches + stationary noise reduction learned from the quietest frames. usage: denoise.py in.wav out.wav 0.85  (then matcheq to the chain ref, max 4)
import sys,wave,numpy as np,noisereduce as nr
from scipy.signal import iirnotch,filtfilt
inp,out,prop=sys.argv[1],sys.argv[2],float(sys.argv[3])
w=wave.open(inp);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
for f in range(100,601,50):                      # 50 Hz hum harmonics
    b,c=iirnotch(f,35,sr); a=filtfilt(b,c,a)
F=int(.02*sr);n=len(a)//F;e=np.array([np.mean(a[i*F:(i+1)*F]**2) for i in range(n)])
q=np.sort(np.argsort(e)[:n//8]); noise=np.concatenate([a[i*F:(i+1)*F] for i in q])
y=nr.reduce_noise(y=a,sr=sr,y_noise=noise,stationary=True,prop_decrease=prop,n_fft=2048,freq_mask_smooth_hz=300,time_mask_smooth_ms=60)
assert len(y)==len(a)
o=wave.open(out,'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());o.close()
