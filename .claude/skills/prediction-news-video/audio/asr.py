import wave,numpy as np,json
from faster_whisper import WhisperModel
w=wave.open('v16.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
s,_=WhisperModel('small',compute_type='int8').transcribe(a,language='en',word_timestamps=True)
W=[(x.word.strip(),round(x.start,2)) for q in s for x in q.words]; json.dump(W,open('w.json','w')); print(' '.join(f'{a}@{b}' for a,b in W))
