const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
// node render.cjs webdir outdir fps part parts | node render.cjs webdir outdir still t1,t2
const [,,web,out,fps,a,b]=process.argv,EPI=process.env.EP;fs.mkdirSync(out,{recursive:true});
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(web,q.url.startsWith('/?ep=draft')?'engine_draft.html':q.url.startsWith('/?')?'engine.html':q.url=='/'?'index.html':decodeURIComponent(q.url));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'x'});r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:'+sv.address().port+(EPI?'/?ep='+EPI:'/'));await p.waitForFunction('window.READY',null,{timeout:+(process.env.WT||30000)});
if(a=='rev'){fs.writeFileSync(path.join(out,'rev.json'),JSON.stringify(await p.evaluate('REV')))}
let L=[];if(fps=='still')L=a.split(',').map(t=>[+t,'s'+t]);else if(a!='rev'){const N=Math.round(await p.evaluate('DUR')*fps);for(let i=0;i<N;i++)if(Math.floor(i/30)%b==a)L.push([i/fps,String(i).padStart(5,'0')])}
const t0=Date.now();for(const[t,n]of L){const f=path.join(out,n+'.jpg');if(fps!='still'&&fs.existsSync(f))continue;await p.evaluate(t=>draw(t),t);await p.screenshot({path:f,type:'jpeg',quality:94})}console.log(L.length,'frames',(Date.now()-t0)/1000,'s');await br.close();sv.close()})()
