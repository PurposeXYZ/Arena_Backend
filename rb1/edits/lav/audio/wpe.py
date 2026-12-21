import sys,wave,numpy as np
from nara_wpe.wpe import wpe
from nara_wpe.utils import stft, istft
w=wave.open(sys.argv[1]);sr=w.getframerate();ch=w.getnchannels()
a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1).astype(np.float64)/32768
taps=int(sys.argv[3]) if len(sys.argv)>3 else 10; delay=3
Y=stft(a[None],size=1024,shift=256).transpose(2,0,1)
Z=wpe(Y,taps=taps,delay=delay,iterations=3,statistics_mode='full').transpose(1,2,0)
z=istft(Z,size=1024,shift=256)[0][:len(a)]
z=z/np.abs(z).max()*np.abs(a).max()
o=wave.open(sys.argv[2],'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(z,-1,1)*32767).astype(np.int16).tobytes());o.close();print('ok')
