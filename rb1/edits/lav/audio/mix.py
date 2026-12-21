import numpy as np,wave,json,subprocess
sr=48000
def rd(p):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',p,'-ac','1','-ar',str(sr),'_t.wav'],check=True)
    w=wave.open('_t.wav');return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
vo=rd('vo.wav'); C=json.load(open('../video/cues.json'))
M='../../mdhs/ig/'; wh=rd(M+'whoosh.wav'); bm=rd(M+'boom.wav'); rs=rd(M+'riser.wav')
PK='../../umv/audio/pack/'; P={n:rd(f'{PK}{n}.wav') for n in ['06_vine_boom','01_fahhh','07_bass_drop','02_core']}
n=int(.05*sr);t=np.arange(n)/sr; pop=np.sin(2*np.pi*(1400-9000*t)*t)*np.exp(-t*90)
n2=int(.03*sr);t2=np.arange(n2)/sr; tick=np.sin(2*np.pi*2400*t2)*np.exp(-t2*160)
END=C['end']+1.5; vot=np.zeros(int((END+.5)*sr)); vot[:len(vo)]+=vo; fx=np.zeros_like(vot)
def add(x,at,g):
    i=int(max(0,at)*sr); seg=x[:len(fx)-i]; fx[i:i+len(seg)]+=seg*g
for j in range(30): add(tick,.02+j*.03,.05)          # faces popping in
for k in ['on','no','br','north','monroe','plaq','wide','harvey','rose','opel','all','laf','walker','amite','saints','lamakes','dak','so','andthats','so2','ifyou','follow']: add(wh,C[k]-.3,.2)
for k in ['will','chase','jeff','lamb','malik','brian','devonta','garrett','n15','gamr','free','thatsread']: add(pop,C[k]-.08,.24)
for k in ['la','n90','n24','n20','four','iq']: add(bm,C[k]-.05,.2)
add(wh,0.0,.26); add(rs,C['nfl']-.9,.07)
add(rs[::-1],C['rewind']-.05,.12); add(wh,C['third']-.55,.24)
for f in C['flights'][:30]: add(tick,f,.035)
# RB1 sound pack: 4 hits
add(P['06_vine_boom'],C['plaq']-.02,1.0); add(P['07_bass_drop'],C['n23']-.08,.85); add(P['01_fahhh'],C['picked']-.05,.6); add(P['02_core'],C['map']-.05,.85)
out=vot+fx; pk=np.abs(out).max()
o=wave.open('mix.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(out/max(1,pk/.98),-1,1)*32767).astype(np.int16).tobytes());o.close()
print('mix ok',round(len(out)/sr,2))
