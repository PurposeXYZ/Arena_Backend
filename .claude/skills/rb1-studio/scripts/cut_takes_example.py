import wave,numpy as np,json
w=wave.open('raw.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
F=.01
db=lambda t:20*np.log10(np.sqrt(np.mean(a[int(t*sr):int((t+F)*sr)]**2))+1e-12)
def on(t,lim):
    x=t
    while x<lim and db(x)<=-44: x+=F
    return max(0,x-.06)
def off(t,lim):
    x=t
    while x>lim and db(x)<=-44: x-=F
    return x+F+.09
SEG=[('hook',1.95,7.45,.35),('n90',7.5,11.05,.3),('chi',11.17,12.85,.25),('city',13.0,17.68,.22),('more',17.7,18.85,.3),('zoom',19.25,24.15,.32),
('barr',24.25,29.4,.15),('area',29.38,39.35,.45),('fact',40.3,47.3,.4),('down',47.75,52.36,.45),('bears',52.7,55.12,.3),('bears2',58.25,66.16,.5),
('kid',66.55,71.05,.3),('sep',79.55,82.52,.3),('read',82.65,87.25,.28),('free',87.45,88.72,.3),('built',91.75,95.2,.32),('url',98.15,100.55,.45),('city2',101.1,104.3,.7),('next',106.35,108.3,0)]
pieces=[];out=[]
for n,s,e,g in SEG:
    p0=on(s,e); p1=off(e,s); pieces.append((n,round(p0,2),round(p1,2),g))
    x=a[int(p0*sr):int(p1*sr)].copy(); f=int(.015*sr); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    out.append(x); out.append(np.zeros(int(g*sr)))
out.append(np.zeros(int(.3*sr)))
b=np.concatenate(out)
o=wave.open('assembled.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((b.clip(-1,1)*32767).astype(np.int16).tobytes());o.close()
json.dump(pieces,open('pieces.json','w')); print(pieces); print('len',round(len(b)/sr,2))
