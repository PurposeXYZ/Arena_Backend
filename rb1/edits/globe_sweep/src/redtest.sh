# redtest.sh <id> <TE>: render the middle of every stop in 4 browsers at once; every browser must show every fill
id=$1; T=$(python3 - $id $2 <<'P'
import json,sys
r=json.load(open(f'still_{sys.argv[1]}/rev.json'));e=[x[0]-.1 for x in r]+[float(sys.argv[2])]
print(','.join(str(round(a+(b-a)*.62,2)) for a,b in zip(e,e[1:])))
P
)
for k in 0 1 2 3; do rm -rf rt_$k; EP=$id WT=60000 node src/render.cjs web rt_$k still $T > rt_$k.log 2>&1 & done; wait; grep -h ERR rt_*.log
python3 - $id $T <<'P'
import sys,json
from PIL import Image;import numpy as np
r=json.load(open(f'still_{sys.argv[1]}/rev.json'));bad=0
for x,t in zip(r,sys.argv[2].split(',')):
    v=[]
    for k in range(4):
        a=np.asarray(Image.open(f'rt_{k}/s{float(t):g}.jpg').crop((0,600,1080,1385)).resize((540,392))).astype(int)
        v.append(int(((a[...,0]>105)&(a[...,0]>a[...,1]*1.9)&(a[...,2]<a[...,0]*.75)).sum()))
    if min(v)<.9*max(v) or max(v)<400:bad+=1;print('check',x[3],t,v)
print('stops',len(r),'flagged',bad)
P
