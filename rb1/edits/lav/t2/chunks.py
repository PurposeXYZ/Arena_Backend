import wave,numpy as np,json
from faster_whisper import WhisperModel
w=wave.open('raw16.wav');sr=16000;a=np.frombuffer(w.readframes(10**9),np.int16).astype(np.float32)/32768
F=160;e=20*np.log10(np.sqrt(np.array([np.mean(a[i*F:(i+1)*F]**2) for i in range(len(a)//F)]))+1e-9)
th=-36; v=e>th; ch=[];s=None;sil=0
for i,x in enumerate(v):
    if x:
        if s is None: s=i
        sil=0;last=i
    elif s is not None:
        sil+=1
        if sil>=15: ch.append((s,last));s=None
if s is not None: ch.append((s,last))
m=WhisperModel('medium',compute_type='int8')
P="Louisiana, Plaquemine, Opelousas, Nabers, Amite, Nussmeier, CeeDee Lamb, Ja'Marr Chase, DeVonta Smith, GAMR, um, uh, but, and"
out=[]
for s,t in ch:
    t0,t1=s*.01,(t+1)*.01
    if t1-t0<.08: continue
    x=a[max(0,int((t0-.05)*sr)):int((t1+.05)*sr)]
    seg,_=m.transcribe(x,language='en',initial_prompt=P,condition_on_previous_text=False)
    txt=' '.join(z.text.strip() for z in seg); out.append((t0,t1,txt)); print('%.2f-%.2f %s'%(t0,t1,txt))
json.dump(out,open('chunks.json','w'))
