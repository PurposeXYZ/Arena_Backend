import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
w=wave.open(sys.argv[1]); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel('medium',compute_type='int8')
seg,_=m.transcribe(a,language='en',word_timestamps=True,vad_filter=False,condition_on_previous_text=False)
W=[]
for s in seg:
  for x in s.words: W.append(dict(w=x.word.strip(),s=round(x.start,2),e=round(x.end,2)))
json.dump(W,open(sys.argv[2],'w'))
for i,x in enumerate(W): print(i,x['s'],x['e'],x['w'])
