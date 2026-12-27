// node cover.cjs webdir outdir id...   -> 1080x1920 cover + 3:4 grid preview
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const[,,web,out,...ids]=process.argv;
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(web,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const id of ids){const p=await br.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:2});p.on('pageerror',e=>console.log(id,'ERR',e.message));await p.goto(`http://localhost:${sv.address().port}/cover.html?id=${id}`);await p.waitForFunction('window.READY',null,{timeout:40000});await p.screenshot({path:path.join(out,id+'.png')});await p.close();console.log(id)}
await br.close();sv.close()})()
