import json,re
w=json.load(open('vo.json'));s=open('../ed/caps3.py').read()
o=[];i=0;M={('27',',000'):'27,000',('4',',300'):'4,300'}
while i<len(w):
  a,b,t=w[i];n=w[i+1][2] if i+1<len(w) else ''
  if (t,n) in M:o.append([a,w[i+1][1],M[t,n],'']);i+=2;continue
  e=t[-1] in '.?,';o.append([a,b,t.strip('.,').upper().replace("'",'’'),e]);i+=1
key={'SACKED','MOST?','SACK','1999','27,000','209','HALF','72','26','300','DAVID','CARR','76','ROOKIE','FIVE','500','MATTHEW','STAFFORD','548','BIG','BEN','554','TOM','BRADY','565','RUSSELL','WILSON','570','AARON','RODGERS','631','61','66','4,300','43','BACKWARDS','HURT','2023','JET','FOURTH','SNAP','TORN','ACHILLES','SEASON','OVER','ENDURE','ONE','FOLLOW','POSITION','NEXT'}
s=s.replace("q[0]-cur[-1][1]>.3)","q[0]-cur[-1][1]>.3 or q[2]=='NEW')") #KEEPNEW
exec(s[s.index('C=[];cur=[]'):])
