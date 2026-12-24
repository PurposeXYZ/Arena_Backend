import json
w=json.load(open('vo3.json'));o=[];i=0
M={'LaDani':('LADAINIAN',2),'2|,500.':('2,500',2),'2|,968':('2,968',2),'3|,500':('3,500',2),'3|,610.':('3,610',2),'4|,113':('4,113',2)}
while i<len(w):
  a,b,t=w[i];n=w[i+1][2] if i+1<len(w) else ''
  m=M.get(t+'|'+n) or M.get(t)
  if m: o.append([a,w[i+m[1]-1][1],m[0],w[i+m[1]-1][2][-1] in '.,']);i+=m[1];continue
  end=t[-1] in '.?,'
  x=t.strip('.,').upper().replace("'",'’').replace('THOMASON','TOMLINSON').replace('GAMER','GAMR')
  if t=='In' and n=='just': x='AND'
  o.append([a,b,x,end]);i+=1
for q in o:
  if q[2] in('2,500','2,968','3,500','3,610','4,113'): pass
key={'TACKLED','MOST?','TACKLE','1999','279','107','THOUSAND','12','2,500','RICKY','WILLIAMS','ADRIAN','PETERSON','FUMBLED','50','DERRICK','HENRY','2,968','YES','3,500','TWO','LADAINIAN','TOMLINSON','3,610','FRANK','GORE','4,113','240','17','16','DEFENSE','GAMR','HALF','FOLLOW','POSITION','NEXT'}
C=[];cur=[]
def fl():
  global cur
  if cur:C.append(cur);cur=[]
for q in o:
  if cur and (len(cur)>=3 or sum(len(x[2])+1 for x in cur)+len(q[2])>17 or q[0]-cur[-1][1]>.3): fl()
  cur.append(q)
  if q[3]: fl()
fl()
c=[]
for k,g in enumerate(C):
  s=max(0,g[0][0]-.05);e=g[-1][1]+.25
  if k+1<len(C): e=min(e,C[k+1][0][0]-.05)
  c.append(dict(s=round(s,2),e=round(e,2),w=[dict(t=x[2],s=x[0],k=x[2] in key) for x in g]))
json.dump(c,open('caps.json','w'))
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
open('captions.srt','w').write('\n'.join(f"{i+1}\n{f(x['s'])} --> {f(x['e'])}\n{' '.join(y['t'] for y in x['w'])}\n" for i,x in enumerate(c)))
print(' / '.join(' '.join(y['t'] for y in x['w']) for x in c))
