import json
s=json.load(open('../d/sim.json')); P=dict(zip(s['names'],s['p']))
I=[('jsn','JAN 10','SEATTLE',"JSN BREAKS MEGATRON'S RECORD","JSN breaks Megatron's record","1,734 yards with two games left. The record is 1,964.",48,'KALSHI'),
('coaches6','JAN 11','BLACK MONDAY',"SIX NFL COACHES ARE OUT","Six or more NFL coaches out","Nobody had been fired in-season through Week 16.",0,''),
('georgia','JAN 25','NATIONAL TITLE',"GEORGIA WINS THE NATIONAL TITLE","Georgia wins the national title","The No. 1 seed beat BYU 31-15 on New Year's Day.",56,'KALSHI'),
('purdy','FEB 13','NFL HONORS',"MR. IRRELEVANT WINS MVP","Brock Purdy wins MVP","Brock Purdy went 262nd of 262 in 2022. The 49ers are 13-2.",63,'KALSHI'),
('belichick','FEB 13','CANTON',"BELICHICK MAKES THE HALL OF FAME","Belichick makes the Hall of Fame","Voters passed on him in 2026. He's a finalist again.",76,'KALSHI'),
('bills','FEB 14','SUPER BOWL LXI',"BILLS WIN THE SUPER BOWL","Bills win the Super Bowl","0-4 all time. The betting favorite is San Francisco.",20,'KALSHI'),
('rodgers','MAR 10','END OF AN ERA',"AARON RODGERS RETIRES","Aaron Rodgers retires","He said 2026 was his last. Pittsburgh cut him Nov. 25.",83,'KALSHI'),
('mestemaker','APR 29','NFL DRAFT',"MIAMI DRAFTS MESTEMAKER NO. 1","Mestemaker goes No. 1 to Miami","Miami is 1-14. He was a zero-star walk-on QB.",0,''),
('caleb','AUG 18','HIGHEST PAID',"CALEB WILLIAMS: $70M A YEAR","Caleb Williams is highest paid","Mahomes leads now at about $63M. Williams can sign in 2027.",0,''),
('browns50','OCT 10','CLEVELAND',"THE BROWNS START THE SEASON 5-0","Browns start 5-0","Not once since the team came back in 1999.",0,''),
('little70','OCT 31','JACKSONVILLE',"CAM LITTLE HITS FROM 70","Cam Little hits from 70","The record is 68, and it's already his.",0,''),
('lastfirst','NOV 25','THANKSGIVING',"LAST PLACE TEAM IS IN FIRST","2026 last-place team is in first","New England and Chicago both went worst to first in 2025.",0,''),
('jett','DEC 1','HIGH SCHOOL',"JETT HARRISON IS THE NO. 1 RECRUIT","Jett Harrison is the No. 1 recruit","Rivals has the Ohio State commit No. 1 in the 2028 class.",0,''),
('8-4','DEC 5','SELECTION DAY',"AN 8-4 TEAM MAKES THE PLAYOFF","An 8-4 team makes the playoff","The field grows to 24. Eight 8-4 teams were in this year's top 24.",0,''),
('russell','DEC 11','HEISMAN TROPHY',"KEELON RUSSELL WINS THE HEISMAN","Keelon Russell wins the Heisman","He's coming back to Alabama. 11% leads a wide-open field.",11,'KALSHI'),
('cte','DEC 16','THE BREAKTHROUGH',"CTE DIAGNOSED IN A LIVING PLAYER","CTE diagnosed in a living player","Today it takes an autopsy. In November, a blood test showed promise.",0,'')]
# small market description shown bottom right, in the market's color
MT=dict(jsn="JSN sets the yardage record",georgia="Georgia wins the title",purdy="Purdy wins MVP",belichick="Belichick gets in",bills="Bills win the Super Bowl",rodgers="Rodgers retires",russell="Russell wins the 2027 Heisman")
# ticker: Kalshi Super Bowl prices (Jan 2 2027); the colored number is our odds minus Kalshi, in points
KS=dict(SF=28,BUF=20,CHI=10,JAX=9,SEA=8,KC=8)
json.dump(dict(title=[[a,p,round(p-KS[a],1) if a in KS else None] for a,p in s['title'] if p>=.3],items=[dict(d=d.split(),k=k,h=h,s=sh,b=b,p=round(100*P[n]),m=m,ml=ml,mt=MT.get(n,'')) for n,d,k,h,sh,b,m,ml in I]),open('data.json','w'))
