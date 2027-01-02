# redchk.py <id>: is every stop's red fill really there in the rendered frames? (middle of each hold, all 4 workers covered)
import json,sys
from PIL import Image;import numpy as np
from concurrent.futures import ThreadPoolExecutor
i=sys.argv[1];rev=json.load(open(f'still_{i}/rev.json'));end=float(sys.argv[2])
def red(f):
    a=np.asarray(Image.open(f'fr_{i}/{f:05d}.jpg').crop((0,600,1080,1900)).resize((270,325))).astype(int)
    return int(((a[...,0]>105)&(a[...,0]>a[...,1]*1.9)&(a[...,2]<a[...,0]*.75)).sum())
bad=[]
with ThreadPoolExecutor(4) as e:
    for k,r in enumerate(rev):
        a=r[0]-.1;b=(rev[k+1][0]-.1) if k+1<len(rev) else end
        fs=list(range(int((a+.22)*60),int((b-.06)*60),6));v=list(e.map(red,fs))
        if not v or min(v)<.35*max(v) or max(v)<60:bad.append((r[3],fs[:1],v))
print(i,'stops',len(rev),'suspect',bad)
