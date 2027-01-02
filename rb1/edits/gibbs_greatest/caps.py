import json,re
w=json.load(open('vo.json'));s=open('../ed/caps3.py').read()
o=[];i=0;M={('27',',000'):'27,000',('4',',300'):'4,300'}
while i<len(w):
  a,b,t=w[i];n=w[i+1][2] if i+1<len(w) else ''
  if (t,n) in M:o.append([a,w[i+1][1],M[t,n],'']);i+=2;continue
  e=t[-1] in '.?,';o.append([a,b,t.strip('.,').upper().replace("'",'’'),e]);i+=1
key={'JAHMYR','GREATEST','ALL','TIME','NUMBERS','COULD','BE','72','63','TOUCHDOWNS','NO','HISTORY','FOUR','SEASONS','61','TERRELL','DAVIS','HALL','FAMER','PAST','YARDS','BELL','TOMLINSON','NOBODY','END','ZONE','MATH','EMMITT','SMITH','EVER','175','226','154','FASTER','SCARY','24','NOW','NOT','YET','HEALTHY','PACE','DEBATE','YOUR','COMMENT','SPEED','FASTEST','ACCELERATING','TRAIT','WORK','MORE','OFFSEASON','PERSONAL','WORKOUTS','IMPROVING','FOLLOW','NEXT'}
s=s.replace("q[0]-cur[-1][1]>.3)","q[0]-cur[-1][1]>.3 or q[2] in('SO','IF') and len(cur)>1)")
exec(s[s.index('C=[];cur=[]'):])
