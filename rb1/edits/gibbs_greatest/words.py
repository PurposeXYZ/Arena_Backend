import json
a=json.load(open('h0.json'));b=[[x+50,y+50,t] for x,y,t in json.load(open('h1.json'))]
w=[q for q in a if q[0]<50.5]+[q for q in b if q[0]>=50.9]
M={'Jameer':'Jahmyr','Emmett':'Emmitt','LaDenia':'LaDainian','Thompson':'Tomlinson','breakdown':'break down'}
o=[]
for x,y,t in w:
    if t=="'Veon":o[-1]=[o[-1][0],y,"Le'Veon"];continue
    p=t.rstrip('.,?');t=M.get(p,p)+t[len(p):]
    if t=='this' and 69<x<69.2:t='his'
    if t in('faster','improving'):t+='.'
    o.append([round(x,2),round(y,2),t])
json.dump(o,open('vo.json','w'))
