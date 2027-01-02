import soundfile as sf,numpy as np,json
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
# (scene, text, gap after)
L=[(0,"I simulated football in twenty twenty-seven. One million times.",.28),
(1,"January. Jaxon Smith En-jigba breaks Megatron's record.",.22),
(2,"Six NFL coaches are out.",.22),
(3,"Georgia wins the national title.",.25),
(4,"February. Mister Irrelevant wins MVP.",.22),
(5,"Belichick makes the Hall of Fame. One year late.",.25),
(6,"The Bills win the Super Bowl.",.18),(6,"Yes. The Bills.",.3),
(7,"March. Aaron Rodgers retires. For real this time.",.25),
(8,"April. Miami drafts Drew Mestemaker, number one overall.",.15),(8,"He never started a game in high school.",.28),
(9,"August. Caleb Williams signs for seventy million a year. Highest paid player in football.",0.279),
(10,"October. The Browns start five and oh.",.2),(10,"Somebody bet on it.",.25),
(11,"Cam Little hits from seventy yards.",.25),
(12,"Thanksgiving. A last place team is in first.",.25),
(13,"December. Jett Harrison is the number one high school player in the country.",.22),
(14,"An eight and four team makes the playoff.",.22),
(15,"Alabama's Keelon Russell wins the Heisman.",.4),
(16,"Then, the breakthrough. Doctors diagnose CTE in a living player.",.2),(16,"That has never been done.",.5),
(17,"That was football, twenty twenty-seven.",2.6),
(18,"Now you make the read. Play GAMR Daily, free.",.9)]
# spoken spellings: what the voice should SAY (on-screen text is unaffected)
SAY={'GAMR':'Gamer','Caleb':'Kaylub'}
def say(t):
  for a,b in SAY.items(): t=t.replace(a,b)
  return t
L=[(s,say(t),g) for s,t,g in L]
sr=24000; out=[np.zeros(int(.12*sr))]; cue=[]; t=.12
for s,x,g in L:
  a,_=k.create(x,voice='af_heart',speed=1.12); e=np.where(np.abs(a)>.012)[0]; a=a[max(0,e[0]-240):e[-1]+1200]
  cue.append(dict(s=s,t=round(t,3),e=round(t+len(a)/sr,3),x=x)); out+=[a,np.zeros(int(g*sr))]; t+=len(a)/sr+g
a=np.concatenate(out); sf.write('vo_raw.wav',a,sr); json.dump(cue,open('cue.json','w')); print(t)
for c in cue: print(c)
