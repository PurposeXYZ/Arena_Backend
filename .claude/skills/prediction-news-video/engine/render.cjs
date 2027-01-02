const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [,,a,b,step,out]=process.argv;const list=a.includes(',')?a.split(',').map(x=>Math.round(+x*30)):null;
(async()=>{fs.mkdirSync(out,{recursive:true});const srv=http.createServer((q,r)=>{const p=path.join(__dirname,path.normalize(q.url.split('?')[0]));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':p.endsWith('js')?'text/javascript':p.endsWith('html')?'text/html':'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await br.newPage();pg.on('console',m=>{if(m.type()=='error'||m.text().includes('ERR'))console.log(m.type(),m.text().slice(0,600))});pg.on('pageerror',e=>console.log('PE',e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.V?'?v=1':''}`);await pg.waitForFunction('window.ready',null,{timeout:25000});
const F=list||[];const B=Math.min(+b,await pg.evaluate('window.NF'));if(!list)for(let f=+a;f<B;f+=+step)F.push(f);const t0=Date.now();
for(const f of F){const o=`${out}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(o)&&!list)continue;const d=await pg.evaluate(f=>window.frame(f),f);fs.writeFileSync(o+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.tmp',o)}
console.log('ok',F.length,((Date.now()-t0)/F.length|0)+'ms/f');await br.close();srv.close()})();
