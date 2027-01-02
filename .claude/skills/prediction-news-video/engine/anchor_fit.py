import numpy as np,json,struct
from scipy.spatial import cKDTree
d=open('mpfb.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
  a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=NC[a['type']];return np.frombuffer(B,CT[a['componentType']],a['count']*c,o).reshape(-1,c)
m=[m for m in J['meshes'] if m['name']=='base'][0]['primitives'][0];A=m['attributes']
P=acc(A['POSITION']);UV=acc(A['TEXCOORD_0']);JT=acc(A['JOINTS_0']);WT=acc(A['WEIGHTS_0']).astype(float);WT=WT/WT.sum(1,keepdims=True);IDX=acc(m['indices']).ravel()
def obj(f):
  v=[];t=[];F=[]
  for l in open(f,errors='ignore'):
    s=l.split()
    if not s: continue
    if s[0]=='v': v.append([float(x) for x in s[1:4]])
    elif s[0]=='vt': t.append([float(x) for x in s[1:3]])
    elif s[0]=='f': F.append([tuple(int(y)-1 if y else -1 for y in (x.split('/')+[''])[:2]) for x in s[1:]])
  return np.array(v),np.array(t),F
bv,bt,bf=obj('base.obj')
pairs={(a,b) for f in bf for a,b in f if a<13380 and b>=0};pa=np.array(list(pairs))
T=cKDTree(np.c_[bt[pa[:,1],0],1-bt[pa[:,1],1]]);dd,ii=T.query(UV);ok=dd<2e-4
bi=pa[ii,0];print('matched',ok.mean(),P.min(0),P.max(0),bv.min(0),bv.max(0))
src=bv[bi[ok]];dst=P[ok].astype(float);g2=np.where(ok)[0]
# sanity: similarity residual
s=(dst.max(0)-dst.min(0))/(src.max(0)-src.min(0));print('scale',s)
u,uix=np.unique(bi[ok],return_index=True);src=src[uix];dst=dst[uix];gi=g2[uix];
def mh(f,v):
  L=open(f.replace('.obj','.mhclo')).read().split('\n');sc3=np.ones(3);out=[];on=False
  for l in L:
    s=l.split()
    if s and s[0] in('x_scale','y_scale','z_scale'): i='xyz'.index(s[0][0]);sc3[i]=abs(bv[int(s[1]),i]-bv[int(s[2]),i])/float(s[3])
    if s and s[0]=='verts': on=True;continue
    if on:
      if len(s)==9: a=[int(x) for x in s[:3]];w=[float(x) for x in s[3:6]];o=np.array([float(x) for x in s[6:9]]);out.append(sum(bv[i]*q for i,q in zip(a,w))+o*sc3)
      elif len(s)==1 and s[0].isdigit(): out.append(bv[int(s[0])])
      elif out and s: on=False
  out=np.array(out);print(f,'mhclo',out.shape,v.shape,'scale',sc3,'moved',np.abs(out-v).max(0));return out
# add casual suit as a source (torso is cut out of the glb body)
c=[x for x in J['meshes'] if x['name']=='female_casualsuit01'][0]['primitives'][0]['attributes']
P2=acc(c['POSITION']).astype(float);U2=acc(c['TEXCOORD_0']);J2=acc(c['JOINTS_0']);W2=acc(c['WEIGHTS_0']).astype(float);W2/=W2.sum(1,keepdims=True)
cv,ct,cf=obj('sys/clothes/female_casualsuit01/female_casualsuit01.obj')
cv=mh('sys/clothes/female_casualsuit01/female_casualsuit01.obj',cv)
pc=np.array(list({(a,b) for f in cf for a,b in f if b>=0}));T2=cKDTree(np.c_[ct[pc[:,1],0],1-ct[pc[:,1],1]]);d2,i2=T2.query(U2);k2=d2<2e-4;print('casual match',k2.mean())
ci=pc[i2,0];gi=np.r_[gi,np.where(k2)[0]+len(P)];src=np.r_[src,cv[ci[k2]]];dst=np.r_[dst,P2[k2]];JT=np.r_[JT,J2];WT=np.r_[WT,W2]
KD=cKDTree(src);sc=float(np.median(s[:2]))
def fit(f,name,head=False,k=12,inflate=0):
  v,t,F=obj(f);v=mh(f,v);dist,ix=KD.query(v,k=k);w=1/(dist+.03)**2;w/=w.sum(1,keepdims=True)
  q=np.einsum('ij,ijk->ik',w,dst[ix]-src[ix]*sc)+v*sc
  key={};pos=[];uv=[];vi=[];idx=[]
  for fc in F:
    r=[]
    for a,b in fc:
      if (a,b) not in key: key[(a,b)]=len(vi);vi.append(a);uv.append([t[b][0],1-t[b][1]] if b>=0 else [0,0])
      r.append(key[(a,b)])
    for i in range(1,len(r)-1): idx+=[r[0],r[i],r[i+1]]
  vi=np.array(vi);SI=np.zeros((len(vi),4),int);SW=np.zeros((len(vi),4))
  names=[J['nodes'][j]['name'] for j in J['skins'][0]['joints']]
  FW=np.zeros((len(v),len(names)));SM=14
  for r,a in enumerate(vi):
    if head: SI[r,0]=names.index('Head');SW[r,0]=1;continue
    acc_={}
    for kk in range(k):
      gg=gi[ix[a,kk]]
      for c in range(4): acc_[int(JT[gg,c])]=acc_.get(int(JT[gg,c]),0)+w[a,kk]*WT[gg,c]
    FW[a]=0
    for j,x in acc_.items(): FW[a,j]=x
  if not head:
    nb=[set() for _ in v]
    for fc in F:
      for i in range(len(fc)): nb[fc[i][0]].add(fc[i-1][0]);nb[fc[i-1][0]].add(fc[i][0])
    from scipy.sparse import csr_matrix
    rr=[i for i,n in enumerate(nb) for _ in n];cc=[x for n in nb for x in n];M=csr_matrix((np.ones(len(rr)),(rr,cc)),(len(v),len(v)));dg=np.maximum(np.asarray(M.sum(1)),1)
    FW/=np.maximum(FW.sum(1,keepdims=True),1e-9)
    for _ in range(SM): FW=.4*FW+.6*(M@FW)/dg
    dq=q-v*sc
    for _ in range(20): dq=.4*dq+.6*(M@dq)/dg
    q=v*sc+dq
    # feminine cut: pull the torso in at the waist and the padded shoulders in
    tor=1-FW[:,[i for i,n_ in enumerate(names) if 'Arm' in n_ or 'Hand' in n_]].sum(1);y=q[:,1]
    g=lambda c,s_:np.exp(-((y-c)/s_)**2)
    q[:,0]*=1-tor*(.17*g(1.12,.14)+.05*g(1.38,.1));q[:,2]=q[:,2]*(1-tor*.10*g(1.12,.14))
    for r,a in enumerate(vi):
      t4=np.argsort(-FW[a])[:4];SI[r]=t4;SW[r]=FW[a,t4]/FW[a,t4].sum()
  json.dump(dict(pos=np.round(q[vi],5).ravel().tolist(),uv=np.round(np.array(uv),5).ravel().tolist(),idx=idx,vi=vi.tolist(),si=SI.ravel().tolist(),sw=np.round(SW,4).ravel().tolist()),open(f'../r/{name}.json','w'));print(name,len(vi),q.min(0),q.max(0))
fit('sys/clothes/male_elegantsuit01/male_elegantsuit01.obj','suit');fit('sys/hair/long01/long01.obj','hair',True)

