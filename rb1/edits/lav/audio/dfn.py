import sys,wave,numpy as np,torch
from df.enhance import enhance, init_df
m,st,_=init_df()
w=wave.open(sys.argv[1]);sr=w.getframerate();ch=w.getnchannels()
a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,ch).mean(1).astype(np.float32)/32768
assert sr==48000
lim=float(sys.argv[3]) if len(sys.argv)>3 else None
y=enhance(m,st,torch.from_numpy(a)[None],atten_lim_db=lim).numpy()[0]
o=wave.open(sys.argv[2],'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());o.close();print('ok',len(y)/sr)
