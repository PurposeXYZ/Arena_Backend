# python3 episodes.py  -> web/ep_<id>.json for the engine. One dict per episode = one video.
import json,glob,os,urllib.request
from collections import Counter,defaultdict
st=json.load(open('data/st50.json'))
SH={}
for f in st['features']:
    if f['properties']['iso_a2'] in('US','CA'):
        g=f['geometry'];SH[f['properties']['name']]=[q[0] for q in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
def pip(x,y,r):
    c=False;j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>y)!=(r[j][1]>y) and x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0]:c=not c
        j=i
    return c
def region(p):
    if not -170<p['lon']<-52:return None
    for s,rs in SH.items():
        if any(pip(p['lon'],p['lat'],r) for r in rs):return s
    return min(SH,key=lambda s:min((x-p['lon'])**2+(y-p['lat'])**2 for r in SH[s] for x,y in r))
exec(open('src/st10.py').read())
AB={l.split('\t')[0][3:]:l.split('\t')[1] for l in open('data/admin1.txt',encoding='utf8') if l[:3]=='US.'}
def st2(p):  # border cities (St. Louis, Cincinnati, DC) need real borders; Kansas City is split, so trust coordinates
    if not -170<p['lon']<-52:return None
    e=AB.get(p.get('state') or '',p.get('state'));same=(p.get('place') or '').split(',')[0].lower()==(p.get('city') or '').lower()
    return e if same and e in S10 and 'Kansas City' not in (p['city'] or '') else (geo10(p['lon'],p['lat']) or region(p))
Y=lambda s:f'<span style="color:#FDCB29">{s}</span>'
EP=dict(
 ms_nfl=dict(state='Mississippi',lg='nfl',L='NFL',dir=-1,alt=.42,off=11.9,hi=[23,43],verified=[],quiet=[10.6,16.3],date='Dec 31 2026',
  K=[[0,-.3],[2.9,.6],[3.5,2.4],[5.6,3.6],[6.1,5.2],[8.1,6.2],[8.6,7.6],[10.4,9.2],[11.3,40],[12.6,100],[14.2,200],[16.3,330.6],[18.5,332.6],[19,337.2],[20.9,338.7],[21.4,351.6],[23.6,353.6],[24.1,357],[26.2,358.3],[26.8,359.3],[29.3,359.7],[32.4,359.95],[33,360]],
  chips=[],crews=[
   ['Mississippi',['Mississippi'],-1,3,['Chris Jones','A.J. Brown','DK Metcalf','Demario Davis','Nakobe Dean','Charles Cross']],
   ['Alabama',['Alabama'],3.3,5.7,['George Pickens','Nico Collins','Quinnen Williams','Marlon Humphrey','Jameis Winston','Quinshon Judkins']],
   ['Georgia',['Georgia'],5.9,8.2,['Jahmyr Gibbs','Will Anderson Jr.','Alvin Kamara','Caleb Downs','Roquan Smith','Ladd McConkey']],
   ['Florida + South Carolina',['Florida','South Carolina'],8.4,10.6,['Derrick Henry','Ashton Jeanty','Devon Witherspoon','Terrion Arnold','Jadeveon Clowney','Xavier Legette']],
   ['California',['California'],16.2,18.7,['Amon-Ra St. Brown','C.J. Stroud','Jayden Daniels','Fred Warner','Drake London','Sam Darnold']],
   ['Arizona',['Arizona'],18.9,21.1,['Brock Purdy','Bijan Robinson','Mark Andrews','Ricky Pearsall','Tyler Shough','Rashid Shaheed']],
   ['Texas',['Texas'],21.3,23.8,['Patrick Mahomes','Myles Garrett','Baker Mayfield','Jaxon Smith-Njigba','Shedeur Sanders','Quentin Johnston']],
   ['Louisiana',['Louisiana'],24,26.4,['Dak Prescott','DeVonta Smith','Derek Stingley Jr.','Travis Etienne Jr.','Patrick Queen','Brian Thomas Jr.']],
   ['North Mississippi',[('Mississippi',33,36)],26.6,29.4,['Elgton Jenkins','Trey Benson','Emmanuel Forbes Jr.','Willie Gay Jr.','Luke Altmyer','Dee Alford']],
   ['South Mississippi',[('Mississippi',29,33)],29.6,32.6,['Kenny Gainwell','Gardner Minshew II','Charvarius Ward','Damien Lewis','Derick Hall','Jonathan Mingo']]],
  caps=[[10.7,12.7,'Every place between these two lines<br>is at the same latitudes as Mississippi'],[12.9,15,'All of Africa and Asia<br>between the lines: '+Y('0 players')],[15.1,16.3,'Then you hit '+Y('California')],[29.8,32.6,'Mississippi has '+Y('{own}')+' NFL players']],
  fact='That’s {pct}% of the NFL. Georgia leads<br>with {GA}. Mississippi has {own}.',rows=['California','Arizona','Texas','Louisiana','Mississippi','Alabama','Georgia'],over=[['🌍 Overseas','ALL',60]]),
 fl_nfl=dict(state='Florida',lg='nfl',L='NFL',dir=-1,alt=.45,off=11.9,hi=[17,41],verified=['John Metchie III'],quiet=[3.3,14.1],date='Dec 28 2026',
  K=[[0,-.1],[2.9,.7],[3.6,6],[5.6,55],[7.8,106],[8.9,150],[9.8,203.2],[12.7,206.8],[14.3,345.6],[16.6,347.7],[17.1,348.8],[19.3,350],[19.8,352],[22,353.9],[22.5,355],[24.3,356.4],[24.8,358.2],[26.9,359.2],[29.4,359.7],[32.3,359.95],[33,360]],
  chips=[],crews=[
   ['Florida',['Florida'],-1,3,['Lamar Jackson','Derrick Henry','Nick Bosa','Jalen Carter','Ashton Jeanty','Pat Surtain II']],
   ['Asia',[None],9.7,12.9,['John Metchie III']],
   ['Texas',['Texas'],14.1,16.8,['Baker Mayfield','CeeDee Lamb','Courtland Sutton',"De'Von Achane",'J.K. Dobbins','Cam Ward']],
   ['Houston, Texas',[('place','Houston','Texas')],17,19.5,['Jalen Hurts','Jaylen Waddle','Ed Oliver','Matthew Golden','Jalen Milroe',"K'Lavon Chaisson"]],
   ['Louisiana',['Louisiana'],19.7,22.2,["Ja'Marr Chase",'Justin Jefferson','Malik Nabers','DeVonta Smith','Derek Stingley Jr.','Travis Etienne Jr.']],
   ['Mississippi + Alabama',['Mississippi','Alabama'],22.4,24.5,['Derick Hall','Jalen Tolbert','Roger McCreary','Velus Jones Jr.',"Cor'Dale Flott",'Malik McClain']],
   ['North Florida',[('Florida',29.25,32)],24.7,27.1,['Devon Witherspoon','Terrion Arnold','Quinyon Mitchell','Anthony Richardson Sr.','Carson Beck','DeMario Douglas']],
   ['Central Florida',[('Florida',27,29.25)],27.3,29.6,['Derwin James Jr.','Christian Watson','Michael Penix Jr.','Trey Hendrickson','Khalil Mack','RJ Harvey']],
   ['South Florida',[('Florida',24,27)],29.8,32.6,['James Cook III','Zay Flowers','Jerry Jeudy','Brian Burns','Geno Smith','Nik Bonitto']]],
  caps=[[3.4,5.9,'Every place between these two lines<br>is at the same latitudes as Florida'],[6.2,8.9,'All of Africa between the lines:<br>'+Y('0 players')],[10.2,12.9,'Metchie was born in '+Y('Taiwan')],[13,14.2,'Then you hit '+Y('Texas')],[30,32.6,'Florida '+Y('{own}')+'. Georgia '+Y('193')+'.']],
  fact='That’s {pct}% of the NFL. Florida has {own},<br>more than the rest of the strip combined.',rows=['Texas','Louisiana','Mississippi','Alabama','Florida'],over=[['🇹🇼 Taiwan',['John Metchie III'],121]]),
 ga_nfl=dict(state='Georgia',lg='nfl',L='NFL',dir=-1,alt=.42,off=11.9,hi=[23,44],verified=[],quiet=[5.9,13],date='Dec 28 2026',
  K=[[0,-1.2],[2.9,.2],[3.5,1.9],[5.6,3.8],[6.5,20],[8.3,75],[10.2,150],[11.8,250],[13.1,324.2],[15.6,326.2],[16.1,330.8],[18.3,332.6],[18.9,345.6],[21.6,348.9],[22.1,350.9],[24.1,352.7],[24.6,353.2],[26.5,354.7],[27,355.6],[29.1,357.3],[29.6,358.6],[32.4,359.8],[33,360]],
  chips=[],crews=[
   ['Georgia',['Georgia'],-1,3,['Jahmyr Gibbs','Will Anderson Jr.','Alvin Kamara','Caleb Downs','Roquan Smith','Aaron Jones Sr.']],
   ['South Carolina',['South Carolina'],3.3,5.8,['Jadeveon Clowney','DeMarcus Lawrence','Jalin Hyatt','Cobie Durant','Riley Leonard','Xavier Legette']],
   ['California',['California'],12.9,15.8,['Amon-Ra St. Brown','C.J. Stroud','Jayden Daniels','Fred Warner','Drake London','Sam Darnold']],
   ['Arizona',['Arizona'],16,18.5,['Brock Purdy','Bijan Robinson','Mark Andrews','Ricky Pearsall','Tyler Shough','Rashid Shaheed']],
   ['Texas',['Texas'],18.8,21.8,['Patrick Mahomes','Myles Garrett','Kyler Murray','Jaxon Smith-Njigba','Shedeur Sanders','Quentin Johnston']],
   ['Louisiana',['Louisiana'],22,24.3,['DeVonta Smith','Derek Stingley Jr.','Brian Thomas Jr.','Patrick Queen','Keon Coleman','Tyjae Spears']],
   ['Mississippi',['Mississippi'],24.5,26.7,['A.J. Brown','Chris Jones','DK Metcalf','Gardner Minshew II','Nakobe Dean','Kenny Gainwell']],
   ['Alabama',['Alabama'],26.9,29.3,['George Pickens','Nico Collins','Quinnen Williams','Marlon Humphrey','Jameis Winston','Quinshon Judkins']],
   ['Georgia',['Georgia'],29.5,32.6,['Ladd McConkey','Justin Fields','Brian Branch','Xavier McKinney','Jaycee Horn','Rashod Bateman']]],
  caps=[[6,8.3,'Every place between these two lines<br>is at the same latitudes as Georgia'],[8.5,11.4,'All of Africa and Asia<br>between the lines: '+Y('0 players')],[11.6,12.9,'Then you hit '+Y('California')],[29.8,32.5,'And nobody beats '+Y('Georgia')]],
  fact='That’s {pct}% of the NFL. Georgia leads<br>with {GA} of them. Texas has {TX}.',rows=['California','Arizona','Texas','Louisiana','Mississippi','Alabama','Georgia'],over=[['🌍 Overseas','ALL',60]]),
 ks_nfl=dict(state='Kansas',lg='nfl',L='NFL',dir=1,alt=.36,off=11.6,hi=[26,49],verified=['George Karlaftis'],quiet=[9,19.3],date='Dec 28 2026',
  K=[[0,-1.2],[2.8,1],[3.4,6.4],[5.8,8],[6.5,23],[9,25],[9.8,38],[11.4,110],[13.4,218],[14.3,236],[17,241],[18.4,310],[19.3,335.8],[20.2,336.9],[21.7,337.8],[22.2,339],[24.6,341.4],[25.1,344.8],[27.2,346.8],[27.6,348.2],[29.6,350],[30,352.6],[32.2,355.6],[33,360]],
  chips=[],crews=[
   ['Kansas',['Kansas'],-1,2.9,['Ben Powers','DJ Giddens','Teven Jenkins','Devin Neal','Isaiah Simmons','Cooper Beebe']],
   ['Colorado',['Colorado'],3.2,5.9,['Christian McCaffrey','Luke McCaffrey','Calais Campbell','Terrance Ferguson','Gunnar Helm','Christian Elliss']],
   ['California',['California'],6.3,9.1,['Jared Goff','Brock Bowers','Davante Adams','Vita Vea','Cam Skattebo','DaRon Bland']],
   ['Europe',[None],14.2,17.2,['George Karlaftis']],
   ['Pennsylvania + New Jersey',['Pennsylvania','New Jersey'],19.2,21.8,['Abdul Carter','Marvin Harrison Jr.','Kyle Pitts Sr.',"D'Andre Swift",'DJ Moore','Jonathan Taylor']],
   ['D.C. + Maryland + Virginia',['District of Columbia','Maryland','Virginia'],22,24.7,['TreVeyon Henderson','Jordan Addison','Stefon Diggs','Trevon Diggs','Caleb Williams','Chase Young'],1],
   ['Ohio',['Ohio'],24.9,27.3,['Jared Verse','Jack Sawyer','Sonny Styles','David Montgomery','DaVon Hamilton','Kaleb Johnson']],
   ['Indiana + Kentucky',['Indiana','Kentucky'],27.5,29.7,['Terry McLaurin','Tyrone Tracy Jr.','Omar Cooper Jr.','Jeremy Chinn',"Wan'Dale Robinson",'Michael Mayer']],
   ['Missouri',['Missouri'],29.9,32.4,['Kyren Williams','Jameson Williams','Luther Burden III','Jeremiyah Love','Rachaad White','Drew Lock']]],
  caps=[[9.3,11.4,'Every place between these two lines<br>is at the same latitudes as Kansas'],[11.6,13.9,'All of Asia between the lines:<br>'+Y('0 players')],[14.9,17.2,'And Karlaftis plays for '+Y('Kansas City')],[17.5,19.2,'Then you hit the '+Y('East Coast')]],
  fact='That’s {pct}% of the NFL. Maryland has {MD}<br>of them. Kansas has {own}.',rows=['California','Colorado','Kansas','Missouri','Ohio','Virginia','Maryland'],over=[['🇬🇷 Greece',['George Karlaftis'],24]]),
 nv_cfb=dict(state='Nevada',lg='cfb',L='D1 Football',dir=1,alt=.46,off=11.9,hi=[25,50],verified=[],quiet=[4.6,18.6],date='Dec 27 2026',hometown=True,hs=.24,ws=.55,
  K=[[0,-1],[2,2],[3.6,5.5],[5.2,13],[7.2,45],[9.8,103],[11.4,110],[13.6,215],[15.4,232],[17.2,249],[19.2,306],[20.8,316],[22.8,320.5],[24.8,326],[26.6,331],[28.6,340.5],[30.2,348.5],[31.6,355],[33,360]],
  chips=[['JJ Buchanan','Henderson, Nevada',-1,2.2,'Michigan WR'],['Darian Mensah','San Luis Obispo, California',2.4,4.5,'Miami QB'],['Shin Tanaka','🇯🇵 Kyoto, Japan',9.7,12,'Central Conn. DL'],['Jorge Diaz Nicolas','🇪🇸 Madrid, Spain',16,18.3,'Marshall K'],['Jesse Legree','Baltimore, Maryland',21.4,23.5,'Oregon State WR'],['Collin Dixon','Tallmadge, Ohio',23.7,25.5,'Illinois WR'],['Charlie Becker','Nashville, Tennessee',25.7,27.5,'Indiana WR'],['Kamden Sixkiller','Norman, Oklahoma',27.8,29.8,'Campbell QB'],['Faletau Satuala','Bountiful, Utah',30.6,32.8,'BYU S']],
  caps=[[4.8,8.2,'Every place between these two lines<br>is at the same latitudes as Nevada'],[12.2,15.8,f'All of Asia and Europe<br>between the lines: {Y("{over} players")}'],[19,21.6,'Then you hit the '+Y('East Coast')],[23.4,25.4,'Then '+Y('Ohio')]],
  fact='That’s {pct}% of D1 football. Ohio has {OH}<br>of them. Nevada has {own}.',rows=['California','Nevada','Illinois','Tennessee','Ohio','North Carolina','New Jersey'],over=[['🇪🇸 Spain',['Jorge Diaz Nicolas','Nico Cavanillas Alti','Alejandro De La Poza','Vito Moriana-Sigel'],-4],['🇯🇵 Japan',['Shin Tanaka'],136]]),
 al_nfl=dict(state='Alabama',lg='nfl',L='NFL',dir=-1,alt=.42,off=11.9,hi=[26,41],verified=[],quiet=[5,15.4],date='Dec 26 2026',
  K=[[0,-.2],[2,1.2],[3.4,3.2],[5,9],[6.8,60],[10.2,165],[12.8,250],[14.8,322],[16.6,329.5],[18.6,335.6],[20.6,346],[22.8,350.3],[25,351.8],[27.6,355.8],[30.2,357.8],[33,360]],
  chips=[['George Pickens','Hoover, Alabama',-1,2.3],['Will Anderson Jr.','Hampton, Georgia',2.5,4.4],['Chris Olave','San Marcos, California',15.6,17.6],['Brock Purdy','Queen Creek, Arizona',17.9,19.9],['Kyler Murray','Bedford, Texas',21.4,23.6],['Brian Thomas Jr.','Walker, Louisiana',26.4,28.6],['Chris Jones','Houston, Mississippi',29.1,31.6]],
  caps=[[5,8,'Every place between these two lines<br>is at the same latitudes as Alabama'],[8.8,12.4,f'All of Europe, Africa and Asia<br>between the lines: {Y("{over} players")}'],[20.2,23,'Then you reach '+Y('Texas')],[25.6,28.2,'Then '+Y('Louisiana')]],
  fact='That’s {pct}% of the NFL. Georgia alone has<br>{GA} of them. Alabama has {own}.',rows=['California','Arizona','Texas','Louisiana','Mississippi','Alabama','Georgia'],over=[['🌍 Overseas','ALL',60]]),
 sc_nfl=dict(state='South Carolina',lg='nfl',L='NFL',dir=-1,alt=.36,off=11.6,hi=[28,40],verified=[],quiet=[4.4,15],
  K=[[0,-.6],[2.4,1.2],[4.2,14],[6.2,80],[10,170],[12.6,240],[14.6,318],[16.2,324.5],[18.2,330],[20.5,341],[22.5,344.5],[25,349],[27.5,353.5],[30.5,357],[33,360]],
  chips=[['Jadeveon Clowney','Rock Hill, South Carolina',-1,2.9],['Amon-Ra St. Brown','Anaheim Hills, California',15.2,17.6],['Myles Garrett','Arlington, Texas',21.2,23.6],['A.J. Brown','Starkville, Mississippi',25.4,27.6],['Will Anderson Jr.','Hampton, Georgia',29.1,31.4]],
  caps=[[4.4,7.8,'Every place between these two lines<br>is at the same latitudes as South Carolina'],[8.8,12.4,f'All of Europe, Africa and Asia<br>between the lines: {Y("0 players")}'],[17.8,20.8,'Then you reach '+Y('Texas')],[27.7,29.8,'And then '+Y('Georgia')]],
  fact='That’s {pct}% of the NFL, from a strip<br>only about 220 miles tall.',rows=['California','Arizona','Texas','Mississippi','Alabama','Georgia','South Carolina'],over=[['🌍 Overseas','ALL',60]]),
 ca_nba=dict(state='California',lg='nba',L='NBA',dir=1,alt=.52,off=12,hi=[24,50],verified=['Deni Avdija'],quiet=[7,20.6],
  K=[[0,-1],[2.4,1.5],[5,12],[7,30],[9.6,94],[11.6,103.5],[14.2,208],[16.4,220],[18.2,246],[20.8,306],[23,315.5],[26,322.5],[29,331.5],[31,341],[33,360]],
  chips=[['James Harden','Los Angeles, California',-1,2.9],['Rui Hachimura','🇯🇵 Toyama, Japan',9.8,12.3],['Giannis Antetokounmpo','🇬🇷 Athens, Greece',14.4,16.9],['Jalen Brunson','New Brunswick, New Jersey',21.7,24.1],['Stephen Curry','Akron, Ohio',24.5,26.9],['Jayson Tatum','St. Louis, Missouri',27.4,29.8]],
  caps=[[5.2,8.6,'Every place between these two lines<br>is at the same latitudes as California'],[17.4,20.6,f'All of Asia and Europe<br>between the lines: {Y("{over} players")}'],[21,23.8,'Then you hit the '+Y('East Coast')]],
  fact='That’s {pct}% of the NBA. More than everywhere<br>else on Earth combined.',rows=['California','Texas','Illinois','Georgia','Ohio','North Carolina','New Jersey'],over=[['🇪🇸 Spain',['Hugo Gonzalez','Sergio de Larrea','Zaccharie Risacher','Baba Miller','Aday Mara'],-4],['🇯🇵 Japan',['Rui Hachimura','Cam Thomas'],139]]),
 id_nhl=dict(state='Idaho',lg='nhl',L='NHL',dir=1,alt=.44,off=11.9,hi=[33,58],verified=[],quiet=[7,21.2],
  K=[[0,-1],[2.4,2],[5,14],[7,40],[9.6,106],[11.2,116],[13.4,190],[15,208],[17.2,234],[19.2,243],[21.4,303],[23.4,311],[26,321],[28.6,327],[30.8,339],[33,360]],
  chips=[['Nikita Kucherov','🇷🇺 Maykop, Russia',13.8,16.1],['Roman Josi','🇨🇭 Bern, Switzerland',16.6,19.3],['Sidney Crosby','Cole Harbour, Nova Scotia',22,24.4],['Connor McDavid','Richmond Hill, Ontario',26.6,29],['Brock Faber','Maple Grove, Minnesota',29.9,32.2]],
  caps=[[.6,3.8,f'NHL players born in Idaho: {Y("{own}")}'],[5.2,8.6,'Every place between these two lines<br>is at the same latitudes as Idaho'],[23.8,26.4,'Then you hit '+Y('Eastern Canada')]],
  fact='That’s {pct}% of the NHL. Players actually<br>born in Idaho: {own}.',rows=['Idaho','Minnesota','Michigan','Ontario','Québec','Massachusetts','Nova Scotia'],over=[['🇨🇭 Swiss',['Elijah Neuenschwander','Lian Bichsel','Akira Schmid','Kevin Fiala','Nino Niederreiter','Roman Josi','Nico Hischier','Timo Meier','Jonas Siegenthaler','Mason McTavish','Pius Suter','JJ Moser'],8],['🇷🇺 Russia',['Artem Zub','Nikita Kucherov','Ivan Miroshnichenko'],133]]))
sal={a['id']:(a.get('contract')or{}).get('salary',0) or 0 for f in glob.glob('data/r[0-9]*.json') for g in json.load(open(f))['athletes'] for a in g['items']}
os.makedirs('web/heads',exist_ok=True)
import sys
for k,e in EP.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    R,miss=json.load(open(f"sp/{e['lg']}_geo.json"));main=max(SH[e['state']],key=len);ys=[y for r in SH[e['state']] for x,y in r];xs=[x for x,y in main];a,b=min(ys),max(ys)
    I=lambda y:a<=y<=b
    if not e.get('hometown'):  # same town name, different state (Dallas GA vs Dallas TX): trust ESPN's state
        for p in R:
            if 'elat' in p and p['place'].split(',')[0].lower()==(p['city'] or '').lower() and p['country']=='USA' and abs(p['lat']-p['elat'])+abs(p['lon']-p['elon'])>1.2:
                print('   same-name town fixed:',p['name'],p['place'],p['state'],round(p['lon'],1),'->',round(p['elon'],1),'in' if I(p['elat']) else 'out');p['lat'],p['lon']=p['elat'],p['elon']
    keep=[p for p in R if I(p['lat'])==I(p.get('elat',p['lat'])) or p['name'] in e['verified']];B=[p for p in keep if I(p['lat'])]
    if e.get('hometown'):
        AB={l.split('\t')[0][3:]:l.split('\t')[1] for l in open('data/admin1.txt',encoding='utf8') if l[:3]=='US.'}
        for p in B:p['st']=AB.get(p['state']) if -170<p['lon']<-52 else None
    else:
        for p in B:p['st']=st2(p)
    C=Counter(p['st'] for p in B);own=C[e['state']];over=C[None];tot=len(B);pct=round(100*tot/len(keep))
    fm=lambda s:s.replace('{pct}',str(pct)).replace('{own}',str(own)).replace('{over}',str(over)).replace('{GA}',str(C['Georgia'])).replace('{MD}',str(C['Maryland'])).replace('{TX}',str(C['Texas'])).replace('{OH}',f"{C['Ohio']:,}")
    assert all(C[x] or x==e['state'] for x in e['rows'])
    stars={}
    for c in e['chips']:
        m=[p for p in B if p['name']==c[0] and (not e.get('hometown') or p['city'] in c[1])];assert len(m)==1,(c,len(m));p=m[0];f=f"web/heads/{p['id']}.png"
        if not os.path.exists(f):urllib.request.urlretrieve(p['head'],f)
        stars[c[0]]=dict(id=p['id'],lon=p['lon'],lat=p['lat']);print('  ',c[0],p['team'],p['place'],'->',c[1])
    def inn(p,x):  # x: state | None (overseas) | (state,lat0,lat1) | ('place',town,state)
        if not isinstance(x,tuple):return p['st']==x
        return p['place']==x[1] and p['st']==x[2] if x[0]=='place' else p['st']==x[0] and x[1]<=p['lat']<x[2]
    crews=[]  # rows of up to 6 faces per area: [label, count, t0, t1, [id, first, last, lon, lat]]
    for l,sts,t0,t1,names,*fixed in e.get('crews',[]):  # trailing 1 = keep this left-to-right order (stops lines crossing)
        F=[]
        for nm in names:
            m=[p for p in B if p['name']==nm and any(inn(p,x) for x in sts)];assert len(m)==1 and m[0]['head'],(nm,len(m));p=m[0];f=f"web/heads/{p['id']}.png"
            if not os.path.exists(f):urllib.request.urlretrieve(p['head'],f)
            a1,_,b1=nm.partition(' ');F.append([p['id'],a1,b1,p['lon'],p['lat']]);print('  ',l,nm,p['team'],p['place'],p['pos'],round(p['lon'],1))
        crews.append([l,sum(any(inn(p,x) for x in sts) for p in B),t0,t1,F if fixed else sorted(F,key=lambda q:q[3])])
    pts=defaultdict(list)
    for p in B:pts[(round(p['lon']*5)/5,round(p['lat']*5)/5,p['st']==e['state'])].append(p)
    ov=[]
    for l,names,x in e['over']:
        v=over if names=='ALL' else sum(p['name'] in names for p in B)
        assert names=='ALL' or v==len(names),(l,v,len(names));ov.append([l,v,x])
    cen=lambda s:sum(p['lon'] for p in B if p['st']==s)/C[s] if C[s] else (min(xs)+max(xs))/2
    json.dump(dict(id=k,crews=crews,home=e.get('hometown'),hs=e.get('hs'),ws=e.get('ws'),col={c[4]:'#FDCB29' for c in e['chips'] if len(c)>4},fine=k in('al_nfl','nv_cfb') or bool(e.get('crews')),date=e.get('date'),state=e['state'],L=e['L'],total=tot,kept=len(keep),pct=pct,own=own,lat=[a,b],L0=(min(xs)+max(xs))/2,shape=main,bb=[min(xs)-.6,a-.5,max(xs)+.6,b+.5],dir=e['dir'],alt=e['alt'],off=e['off'],hi=e['hi'],K=e['K'],quiet=e['quiet'],chips=e['chips'],caps=[[x,y,fm(s)] for x,y,s in e['caps']],fact=fm(e['fact']),rows=[[s,C[s],cen(s)] for s in e['rows']],over=ov,stars=stars,lons=[p['lon'] for p in B],
      pts=[dict(lon=sum(q['lon'] for q in l)/len(l),lat=sum(q['lat'] for q in l)/len(l),n=len(l),own=x[2]) for x,l in pts.items()]),open(f'web/ep_{k}.json','w'))
    json.dump(B,open(f'sp/{k}_band.json','w'))
    print(k,'TOTAL',tot,'of',len(keep),f'{tot/len(keep):.1%}','disputed out',len(R)-len(keep),'unlocated',miss,'worst',f'{tot/(len(R)+miss):.1%}','own',own,'over',over,C.most_common(12),'\n')
