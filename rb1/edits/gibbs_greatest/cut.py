import wave,numpy as np,json
w=wave.open('raw.wav');sr=48000;a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
F=.01;L=-62
db=lambda t:20*np.log10(np.sqrt(np.mean(a[int(t*sr):int((t+F)*sr)]**2))+1e-12)
def on(t,lim):
    x=t
    while x<lim and db(x)<=L:x+=F
    return max(0,x-.05)
def off(t,lim):
    x=t
    while x>lim and db(x)<=L:x-=F
    return x+F+.08
SEG=[('open',5.7,35.85,.28),('same',39.3,43.9,.3),('nobody',46.45,66.45,.35),('f72',68.3,86.9,.4),('speed',114.65,143.3,.35),('follow',90.95,93.7,0)]
for n,s_,e_,g_ in SEG:print(n,'edge dB',[round(db(s_+k*.05)) for k in(-2,-1,0,1)],[round(db(e_+k*.05)) for k in(-1,0,1,2)])
P=[];out=[]
for n,s,e,g in SEG:
    p0,p1=on(s,e),off(e,s);P.append((n,round(p0,2),round(p1,2)));x=a[int(p0*sr):int(p1*sr)].copy();f=720;x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);out+=[x,np.zeros(int(g*sr))]
b=np.concatenate(out+[np.zeros(int(.4*sr))]);b*=.89/abs(b).max()
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((b*32767).astype(np.int16).tobytes());o.close();print(P,round(len(b)/sr,2))
