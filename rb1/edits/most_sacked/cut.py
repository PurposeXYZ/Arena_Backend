import wave,numpy as np,json
w=wave.open('raw.wav');sr=48000;a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
F=.01;L=-58
db=lambda t:20*np.log10(np.sqrt(np.mean(a[int(t*sr):int((t+F)*sr)]**2))+1e-12)
def on(t,lim):
    x=t
    while x<lim and db(x)<=L:x+=F
    return max(0,x-.05)
def off(t,lim):
    x=t
    while x>lim and db(x)<=L:x-=F
    return x+F+.08
SEG=[('hook',1.7,5.75,.3),('count',5.78,12.7,.32),('half',12.8,18.0,.3),('t300',18.1,22.4,.32),('carr',25.45,30.9,.3),('five',30.92,35.6,.32),('staff',35.65,40.05,.28),
('ben',43.3,46.35,.28),('brady',46.38,49.2,.28),('russ',49.2,51.98,.35),('who',52.0,54.6,.4),('rod',54.9,58.35,.35),('b61',58.4,64.6,.32),('yds',71.2,77.6,.38),
('hurt',100.7,112.9,.35),('wish',114.6,118.4,.3),('once',118.42,121.4,.34),('follow',121.41,125.0,0)]
P=[];out=[]
for n,s,e,g in SEG:
    p0,p1=on(s,e),off(e,s);P.append((n,round(p0,2),round(p1,2)));x=a[int(p0*sr):int(p1*sr)].copy();f=720;x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);out+=[x,np.zeros(int(g*sr))]
b=np.concatenate(out+[np.zeros(int(.4*sr))]);b*=.89/abs(b).max()
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((b*32767).astype(np.int16).tobytes());o.close();print(P,round(len(b)/sr,2))
