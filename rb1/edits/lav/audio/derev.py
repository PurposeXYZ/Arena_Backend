# late-reverb spectral suppression (Lebart et al.) on top of WPE output
import sys,wave,numpy as np
from scipy.signal import stft,istft
w=wave.open(sys.argv[1]);sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
T60=float(sys.argv[3]); K=float(sys.argv[4]) if len(sys.argv)>4 else 1.0
N=1024;H=256;f,t,X=stft(a,sr,nperseg=N,noverlap=N-H)
P=np.abs(X)**2; Ps=P.copy()
for i in range(1,P.shape[1]): Ps[:,i]=.6*Ps[:,i-1]+.4*P[:,i]
d=3*np.log(10)/T60; Nd=int(.05*sr/H)
L=np.zeros_like(P); L[:,Nd:]=np.exp(-2*d*Nd*H/sr)*Ps[:,:-Nd]
G=np.maximum(1-K*L/(Ps+1e-12),10**(-12/20))
for i in range(1,G.shape[1]): G[:,i]=np.maximum(G[:,i],.5*G[:,i-1]) if False else G[:,i]
_,y=istft(X*G,sr,nperseg=N,noverlap=N-H); y=y[:len(a)]
y=y/np.abs(y).max()*np.abs(a).max()
o=wave.open(sys.argv[2],'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());o.close()
