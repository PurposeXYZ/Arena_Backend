// RB1 — "I mapped out where every Miami starter is from" — cutout faces + planes, flying globe.
// usage: node anim_um.cjs <scratchpad> [out.mp4]   STILLS=1,2 for stills
const { chromium } = require('playwright');
const fs = require('fs'), { spawn } = require('child_process');
const S = process.argv[2], R = S + '/umv', SRC = S + '/assets/src';
const FPS = 30;
const W = JSON.parse(fs.readFileSync(R + '/audio/words_vo.json')).map(x => ({ w: x.w, s: x.s, e: x.e }));
const VO_END = W[W.length - 1].e, END = VO_END + 1.5;
const atlas = JSON.parse(fs.readFileSync(S + '/iv/node/node_modules/world-atlas/countries-50m.json'));
const states = JSON.parse(fs.readFileSync(SRC + '/states.json'));
const counties = JSON.parse(fs.readFileSync(S + '/vav/assets/geo/counties.json'));

const chk = { 5: 'Miami', 20: '24', 31: 'Florida', 35: 'not', 37: 'Fort', 43: 'Malachi', 48: 'Liberty', 51: 'zoom', 54: '13', 65: 'Dar', 67: 'California', 71: 'Mohamed', 73: 'New', 80: 'Chicago', 91: 'Justin', 93: 'Two', 96: 'Vegas', 100: 'Dylan', 103: 'Australia', 104: 'Seven', 110: 'Mensah', 120: 'playbook', 126: 'shoes', 127: 'Third', 136: 'bullet', 140: 'picked', 145: 'Muhammad', 152: 'Rewind', 154: 'watch', 161: 'football', 163: 'And', 171: 'one', 177: 'South', 181: 'America', 190: 'comment', 202: 'free', 204: 'follow', 214: 'next' };
for (const k in chk) if (!W[k].w.replace(/[^A-Za-z0-9]/g, '').startsWith(chk[k])) throw new Error('word ' + k + ' = ' + W[k].w);

// ---- captions ----
const FIXI = { 36: 'Eight are,', 39: '3,', 41: '3,', 44: 'Toney,', 65: 'Darian', 72: 'Toure,', 113: 'offseason', 114: '', 145: 'Mohamed', 146: 'Toure', 191: 'GAMR,' };
let words = W.map((w, i) => ({ ...w, i, w: i in FIXI ? FIXI[i] : w.w })).filter(w => w.w);
const KEY = new Set(['MIAMI', 'FLORIDA', 'LAUDERDALE', 'LIBERTY', 'CITY', 'CALIFORNIA', 'JERSEY', 'CHICAGO', 'VEGAS', 'AUSTRALIA', 'TRANSFERS', 'STATE', 'PLAYBOOK', 'QUARTERBACK', 'PICKED', 'REWIND', 'IQ', 'TEAM', 'GAMR', 'FREE', 'FOLLOW', 'NEXT', 'BULLET', 'READ', 'U', 'EIGHT', 'TOURE', 'SCOTT', 'EVERYWHERE', "AMERICA'S", "FLORIDA'S"]);
const chunks = []; let cur = [];
words.forEach((w, i) => { cur.push(w); const p = /[,.?]$/.test(w.w); const gap = words[i + 1] && words[i + 1].s - w.e > .3;
  if (cur.length >= 3 || p || gap || i === words.length - 1) { chunks.push(cur); cur = []; } });
const caps = chunks.map((c, i) => { const toks = c.map(w => w.w.replace(/[,?]$/, '').replace(/\.$/, '').toUpperCase());
  let k = toks.findIndex(x => /\d/.test(x)); if (k < 0) k = toks.findIndex(x => KEY.has(x.replace(/[^A-Z']/g, '')));
  const nx = chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + .5;
  return { s: Math.max(0, c[0].s - .04), e: Math.min(nx - .02, c[c.length - 1].e + .45), html: toks.map((x, j) => j === k ? `<b>${x}</b>` : x).join(' ') }; });
const ts = x => `${String(Math.floor(x / 3600)).padStart(2, 0)}:${String(Math.floor(x % 3600 / 60)).padStart(2, 0)}:${String(Math.floor(x % 60)).padStart(2, 0)},${String(Math.round(x % 1 * 1000) % 1000).padStart(3, 0)}`;
fs.writeFileSync(R + '/captions.srt', caps.map((c, i) => `${i + 1}\n${ts(c.s)} --> ${ts(c.e)}\n${c.html.replace(/<\/?b>/g, '')}\n`).join('\n'));

// ---- data ----
const P = JSON.parse(fs.readFileSync(R + '/data/players.json')).map((p, i) => ({ i, n: p.n, id: p.id, pos: p.pos, b: p.b, st: p.st, r: p.r, ll: [p.ll[1], p.ll[0]], cut: `assets/cut/${p.id}.png` }));
const sfl = P.filter(p => p.r === 'sfl').length, fl = P.filter(p => p.st === 'FL').length;
if (P.length !== 24 || sfl !== 8 || fl !== 11) throw new Error('data');
const by = n => { const p = P.find(p => p.n.startsWith(n)); if (!p) throw new Error('no ' + n); return p.i; };
const F = { mensah: by('Darian'), toney: by('Malachi'), toure: by('Mohamed'), light: by('Marquise'), scott: by('Justin'), lofton: by('Elija'), alo: by('Seuseu'), joyce: by('Dylan'), lucas: by('Xavier') };
const TR = ['Darian', 'Cooper', 'Mohamed', 'Ethan', 'Zechariah', 'Xavier', 'Jake'].map(by);
const GR = { ftl: P.filter(p => p.b === 'Fort Lauderdale').map(p => p.i), mia: P.filter(p => p.b === 'Miami' || p.b === 'Liberty City').map(p => p.i) };
if (GR.ftl.length !== 3 || GR.mia.length !== 3) throw new Error('groups');
const RI = fs.readdirSync(R + '/assets/gamr/ri').sort().map(f => 'assets/gamr/ri/' + f), EC = fs.readdirSync(R + '/assets/gamr/end').sort().map(f => 'assets/gamr/end/' + f);
const DATA = { P, F, TR, GR, caps, VO_END, END, T: Object.fromEntries(W.map((w, i) => [i, w.s])), E: Object.fromEntries(W.map((w, i) => [i, w.e])), RI, EC };

const CSS = `
@font-face{font-family:AI;src:url(../assets/src/fonts/Archivo-Italic.ttf);font-weight:100 900;font-style:italic}
@font-face{font-family:M;src:url(../assets/src/fonts/JetBrainsMono.ttf);font-weight:100 800}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:#070707;color:#FDFDFD;font-family:AI}
.abs{position:absolute}
.disp{font-family:AI;font-style:italic;font-weight:900;text-transform:uppercase}
.mono{font-family:M;font-weight:600;text-transform:uppercase;letter-spacing:.16em}
.gold{background:linear-gradient(100deg,#E4A607 0%,#FDCB29 30%,#FFF4B0 46%,#FDCB29 60%,#E4A607 100%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:12px}
.card{position:absolute;left:60px;width:960px;background:rgba(8,8,8,.93);border-top:6px solid #FDCB29;padding:22px 32px 26px;box-shadow:0 30px 80px rgba(0,0,0,.6);opacity:0;backdrop-filter:blur(6px)}
.kick{color:#FFE558;font-size:21px}
#cap{position:absolute;left:0;right:0;top:1690px;display:flex;justify-content:center}
#cap span{background:rgba(0,0,0,.9);padding:10px 26px 14px;border-radius:16px;font-family:AI;font-style:italic;font-weight:900;font-size:60px;box-shadow:0 8px 30px rgba(0,0,0,.5);white-space:nowrap}
#cap b{color:#FDCB29}
.slam{position:absolute;left:0;right:0;text-align:center;opacity:0;white-space:nowrap}
.tag{display:inline-block;font-family:AI;font-style:italic;font-weight:900;text-transform:uppercase;background:#FDCB29;color:#070707;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.7)}
.ring{border-radius:50%;border:5px solid #FDCB29;object-fit:cover;object-position:50% 20%;background:#151515}
`;
const sticker = (id, top, txt, fs = 84, bg = '#FDCB29', col = '#070707', rot = -3) => `<div id=${id} class=slam style="top:${top}px"><div class=tag style="font-size:${fs}px;padding:6px 36px 14px;background:${bg};color:${col};transform:rotate(${rot}deg)">${txt}</div></div>`;
const playSVG = k => { const O = [[150, 250], [230, 250], [300, 250], [370, 250], [450, 250]]; const routes = [['M90 250 L90 120 L180 80', 'M520 250 L520 90', 'M300 290 L250 360 L150 360'], ['M90 250 L90 60', 'M520 250 L520 140 L420 100', 'M380 270 L470 200 L470 120'], ['M90 250 L160 150 L300 120', 'M520 250 L470 70', 'M300 290 L420 340']][k];
  return `<svg width=600 height=380 viewBox="0 0 600 380"><rect x=0 y=0 width=600 height=380 rx=14 fill="#F3EEDC"/>${[60, 120, 180, 240, 300, 360].map(y => `<line x1=20 x2=580 y1=${y} y2=${y} stroke="#cfc7ad" stroke-width=2 />`).join('')}
  ${O.map(([x, y]) => `<circle cx=${x} cy=${y} r=15 fill=none stroke="#070707" stroke-width=5 />`).join('')}<circle cx=300 cy=300 r=15 fill=none stroke="#C8102E" stroke-width=5 /><circle cx=90 cy=250 r=15 fill=none stroke="#070707" stroke-width=5 /><circle cx=520 cy=250 r=15 fill=none stroke="#070707" stroke-width=5 />
  ${[[120, 140], [260, 150], [340, 150], [480, 130], [300, 70], [180, 50], [430, 50]].map(([x, y]) => `<text x=${x} y=${y} font-family=AI font-style=italic font-weight=900 font-size=34 fill="#C8102E" text-anchor=middle>X</text>`).join('')}
  ${routes.map((d, j) => `<path class=rt${k} d="${d}" fill=none stroke="${j === 2 ? '#C8102E' : '#070707'}" stroke-width=6 stroke-linecap=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 marker-end=url(#ar) />`).join('')}
  <defs><marker id=ar viewBox="0 0 10 10" refX=5 refY=5 markerWidth=4 markerHeight=4 orient=auto><path d="M0 0 L10 5 L0 10z" fill="#070707"/></marker></defs></svg>`; };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(R + '/anim.html', `<!doctype html><meta charset=utf-8><style>${CSS}</style><body></body>`);
  await page.goto('file://' + R + '/anim.html');
  await page.addScriptTag({ path: SRC + '/node_modules/d3/dist/d3.min.js' });
  await page.addScriptTag({ path: SRC + '/node_modules/topojson-client/dist/topojson-client.min.js' });
  if (!fs.existsSync(R + '/grain.png')) {
    await page.evaluate(() => { document.body.style.background = 'transparent'; document.body.innerHTML = `<svg width=1080 height=1920><defs><radialGradient id=vg cx=50% cy=45% r=80%><stop offset=55% stop-color=#000 stop-opacity=0 /><stop offset=100% stop-color=#000 stop-opacity=.8 /></radialGradient>
      <filter id=gr><feTurbulence type=fractalNoise baseFrequency=.9 numOctaves=2 seed=7 /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .06 0"/></filter></defs>
      <rect width=1080 height=1920 filter=url(#gr) /><rect width=1080 height=1920 fill=url(#vg) /></svg>`; });
    await page.screenshot({ path: R + '/grain.png', omitBackground: true });
  }
  const pcF = (i, extra = '') => `<img src="${P[i].cut}" style="height:230px;display:block;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6));${extra}">`;
  const html = `
    <div id=wrap class=abs style="left:-90px;top:-160px;width:1260px;height:2240px;transform-origin:50% 50%"><canvas id=cv width=1260 height=2240 style="position:absolute;left:0;top:0"></canvas></div>
    <div id=scrim class=abs style="left:0;right:0;top:0;height:360px;background:linear-gradient(180deg,rgba(5,5,6,.92) 0%,rgba(5,5,6,.65) 45%,rgba(5,5,6,0) 100%)"></div>
    <div id=hdr class=abs style="left:56px;top:92px;right:56px"><div class=mono style="font-size:20px;color:#FFE558">Miami Hurricanes · 2026 starters</div><div id=ht class=disp style="font-size:66px;line-height:1;margin-top:6px;text-shadow:0 4px 20px rgba(0,0,0,.8)"></div></div>
    <div id=kw class=abs style="left:0;right:0;top:210px;text-align:center">${['Every', 'Miami starter', 'Where they\'re from'].map((w, i) => `<div id=kw${i} class="disp${i === 1 ? ' gold' : ''}" style="font-size:${[96, 104, 56][i]}px;line-height:1.02;opacity:0;text-shadow:${i === 1 ? 'none' : '0 8px 30px rgba(0,0,0,.8)'}">${w}</div>`).join('')}</div>
    <div id=live class="abs mono" style="left:0;right:0;top:1120px;text-align:center;font-size:24px;opacity:0"><span style="background:rgba(7,7,7,.85);padding:8px 18px;border-radius:8px"><span style="color:#E5342B">●</span> Hard Rock Stadium · Miami Gardens, FL</span></div>
    <div id=sl_u class=slam style="top:640px"><div class="disp gold" style="font-size:150px;line-height:1;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">The U</div></div>
    <div id=sl_24 class=slam style="top:1230px"><div id=n24t class="disp gold" style="font-size:300px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">24</div><div class=disp style="font-size:70px;text-shadow:0 6px 24px #000">starters</div></div>
    ${sticker('sl_not', 1150, "Well… they're not", 80, '#E5342B', '#FDFDFD')}
    <div id=sl_8 class=slam style="top:1120px"><div class="disp gold" style="font-size:280px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">8</div><div class=disp style="font-size:62px;text-shadow:0 6px 24px #000">from South Florida</div></div>
    <div id=grp class=card style="top:1230px"><div class="kick mono">South Florida · 8 of 24</div>
      ${[['ftl', 'Fort Lauderdale', GR.ftl], ['mia', 'Miami', GR.mia]].map(([k, n, g]) => `<div id=gr${k} style="display:flex;align-items:center;gap:16px;margin-top:12px;opacity:.15"><div class=disp style="width:430px;font-size:54px">${n}</div><div style="display:flex;gap:6px;flex:1">${g.map(i => `<img class=ring src="${P[i].cut}" style="width:96px;height:96px">`).join('')}</div><div class="disp gold" style="font-size:90px">3</div></div>`).join('')}</div>
    <div id=sl_13 class=slam style="top:1110px"><div class="disp gold" style="font-size:300px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">13</div><div class=disp style="font-size:62px;text-shadow:0 6px 24px #000">not from Florida</div></div>
    <div id=pc class=card style="top:1300px;display:flex;align-items:flex-end;gap:26px;padding-bottom:22px"><div id=pcf style="margin:-90px 0 -22px -14px"></div><div style="flex:1;min-width:0;padding-bottom:8px"><div id=pck class="kick mono"></div><div id=pcn class=disp style="font-size:68px;line-height:.95;margin-top:6px;white-space:nowrap"></div><div id=pcs class=mono style="font-size:21px;margin-top:10px;opacity:.9"></div></div></div>
    <div id=duo class=card style="top:1300px"><div id=duok class="kick mono"></div><div id=duof style="display:flex;justify-content:center;gap:30px;margin-top:-60px"></div><div id=duon class=disp style="font-size:48px;text-align:center;margin-top:4px"></div></div>
    <div id=trc class=card style="top:1240px"><div style="display:flex;align-items:center;gap:20px"><div class="disp gold" style="font-size:150px;line-height:1">7</div><div><div class=disp style="font-size:70px;line-height:.95">Transfers</div><div class="mono kick" style="margin-top:6px">in the starting lineup</div></div></div>
      <div style="display:flex;gap:8px;margin-top:14px">${TR.map((i, j) => `<div id=tr${j} style="flex:1;text-align:center;opacity:0;position:relative"><img class=ring src="${P[i].cut}" style="width:112px;height:112px"><div class=disp style="font-size:22px;margin-top:4px">${P[i].n.split(' ').slice(-1)[0].replace("O'Connor", "O'Connor")}</div><div class=mono style="position:absolute;top:-8px;right:0;background:#FDCB29;color:#070707;font-size:15px;padding:2px 6px;border-radius:6px">TR</div></div>`).join('')}</div></div>
    <div id=fsu class=slam style="top:1150px"><div class=tag style="font-size:76px;padding:6px 36px 14px;transform:rotate(-3deg)">FSU <span style="font-family:M;font-style:normal">→</span> The U</div></div>
    <div id=pb class=card style="top:1080px;height:560px;padding:0;overflow:visible"><div id=pbf class=abs style="left:-10px;bottom:0"><img src="${P[F.mensah].cut}" style="height:420px;display:block;filter:drop-shadow(0 10px 30px rgba(0,0,0,.7))"></div>
      <div class="kick mono abs" style="left:34px;top:24px">QB · Darian Mensah</div>
      <div id=pbbook class=abs style="left:330px;top:70px;width:600px;height:380px;perspective:1600px">${[0, 1, 2].map(k => `<div id=pg${k} class=abs style="inset:0;transform-origin:0 50%;box-shadow:0 18px 40px rgba(0,0,0,.6);border-radius:14px">${playSVG(k)}</div>`).join('')}</div>
      <div id=pbs class="tag abs" style="right:-10px;top:-30px;font-size:56px;padding:4px 26px 10px;opacity:0">1 offseason</div>
      <div class="disp abs" style="left:330px;bottom:30px;font-size:40px">Brand-new <span class=gold>playbook</span></div></div>
    <div id=phone class=abs style="left:250px;top:330px;width:580px;height:1031px;border-radius:64px;background:#0b0b0b;border:14px solid #1d1d1f;box-shadow:0 0 0 3px #3a3a3c,0 40px 120px rgba(0,0,0,.85);overflow:hidden;opacity:0">
      <img id=pimg style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:50%;top:14px;width:150px;height:34px;margin-left:-75px;background:#000;border-radius:20px"></div>
      <div id=rwv class=abs style="inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.0) 0 14px,rgba(255,255,255,.18) 14px 17px);opacity:0"></div></div>
    <div id=pin1 class=abs style="left:150px;top:300px;opacity:0;text-align:center"><img class=ring src="${P[F.mensah].cut}" style="width:170px;height:170px"><div class=disp style="font-size:30px;text-shadow:0 3px 12px #000">Mensah</div><div class=mono style="font-size:16px;color:#FFE558">QB</div></div>
    <div id=pin2 class=abs style="left:760px;top:300px;opacity:0;text-align:center"><img class=ring src="${P[F.toure].cut}" style="width:170px;height:170px"><div class=disp style="font-size:30px;text-shadow:0 3px 12px #000">Toure</div><div class=mono style="font-size:16px;color:#FFE558">LB · 88 TKL</div></div>
    <div id=tslam class=abs style="left:520px;top:880px;opacity:0"><img src="${P[F.toure].cut}" style="height:520px;display:block;filter:drop-shadow(0 20px 40px rgba(0,0,0,.8))"><div class=tag style="position:absolute;left:-60px;top:20px;font-size:92px;padding:4px 30px 12px;background:#E5342B;color:#FDFDFD;transform:rotate(-8deg)">INT</div></div>
    <div id=tstat class=abs style="left:60px;top:1150px;opacity:0"><div style="background:rgba(8,8,8,.94);border-left:10px solid #FDCB29;border-radius:12px;padding:12px 26px 16px"><div class="mono kick">Leading tackler</div><div style="display:flex;align-items:baseline;gap:14px"><div id=tsn class="disp gold" style="font-size:130px;line-height:1">0</div><div class=disp style="font-size:52px">tackles</div></div></div></div>
    <div id=badr class=abs style="left:0;right:0;top:1440px;text-align:center;opacity:0"><div class=tag style="font-size:110px;padding:6px 44px 16px;background:#E5342B;color:#FDFDFD;transform:rotate(-5deg)">Bad read</div></div>
    <div id=rwt class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><span class=disp style="font-size:96px;color:#FDFDFD;text-shadow:4px 0 0 #E5342B,-4px 0 0 #2BB3E5">◀◀ Rewind</span></div>
    <div id=ans class=abs style="left:60px;right:60px;top:1170px;opacity:0">${[['sf', "South Florida's team?", 8], ['us', "America's team?", 16]].map(([k, n, v]) => `<div id=an${k} style="display:flex;align-items:center;gap:20px;background:rgba(8,8,8,.92);border-left:10px solid #FDCB29;border-radius:12px;padding:14px 26px;margin-top:18px;opacity:.2"><div class=disp style="flex:1;font-size:58px">${n}</div><div class="disp gold" style="font-size:100px;line-height:1">${v}</div></div>`).join('')}</div>
    <div id=cbox class=abs style="left:60px;right:60px;top:1240px;opacity:0"><div style="display:flex;align-items:center;gap:20px;background:#FDFDFD;border-radius:60px;padding:18px 30px;box-shadow:0 20px 60px rgba(0,0,0,.6)"><div style="width:74px;height:74px;border-radius:50%;background:#FDCB29;display:flex;align-items:center;justify-content:center" class=disp><span style="color:#070707;font-size:30px">YOU</span></div><div id=ctyp class=disp style="flex:1;color:#070707;font-size:64px">&nbsp;</div><div id=csend class=mono style="color:#2B7BE5;font-size:30px;letter-spacing:.05em">POST</div></div>
      <div id=dm style="margin-top:26px;background:rgba(8,8,8,.94);border-top:6px solid #FDCB29;border-radius:10px;padding:20px 28px;display:flex;gap:20px;align-items:center;opacity:0"><div style="font-size:64px">✈</div><div style="flex:1"><div class="mono kick">New message · RB1</div><div class=disp style="font-size:46px;margin-top:4px">playgamr.com/<span class=gold>daily</span></div></div><div id=free class=tag style="font-size:54px;padding:4px 22px 10px;opacity:0;transform:rotate(-6deg)">Free</div></div></div>
    <div id=fol class=abs style="left:0;right:0;top:1300px;text-align:center;opacity:0"><div id=folb class=disp style="display:inline-block;font-size:80px;padding:12px 70px 20px;border-radius:22px;background:#2B7BE5;color:#FDFDFD;box-shadow:0 20px 60px rgba(0,0,0,.7)">Follow</div><div class=disp style="font-size:58px;margin-top:24px;text-shadow:0 4px 20px #000">Which team is <span class=gold>next?</span></div></div>
    <div id=cap><span></span></div>
    <div id=flash class=abs style="inset:0;background:#FDFDFD;opacity:0"></div><img class=abs src="grain.png" style="left:0;top:0">
    <div id=endc class=abs style="inset:0;background:#070707;opacity:0"></div>`;

  await page.evaluate(async ({ atlas, states, counties, D, html }) => {
    document.body.innerHTML = html;
    const $ = id => document.getElementById(id);
    const cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
    const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eout = x => 1 - Math.pow(1 - x, 3);
    const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    const win = (t, a, b, fi = .15, fo = .15) => t < a || t > b ? 0 : Math.min(cl((t - a) / fi), cl((b - t) / fo));
    const T = D.T, E = D.E, PP = D.P, F = D.F;
    const C = { every: T[4], miami: T[5], builds: T[17], u: T[19], n24: T[20], south: T[30], well: T[33], not: T[35], eight: T[36], fort: T[37], mia: T[40], incl: T[42], toney: T[43], liberty: T[48],
      but: T[50], n13: T[54], qb: T[63], cal: T[67], lead: T[68], toure: T[71], nj: T[73], sack: T[75], light: T[78], chi: T[80], andso: T[81], scott: T[91], two: T[93], vegas: T[96], punter: T[97], joyce: T[100], aus: T[103],
      seven: T[104], andm: T[109], one: T[112], playbook: T[120], so: T[121], shoes: T[126], third: T[127], qb2: T[132], youthrow: T[133], bullet: T[136], picked: T[140], thats: T[142], tour2: T[145], bad: T[150], rewind: T[152], watch: T[154],
      thatsread: T[157], iq: T[161], andit: T[163], oneteam: T[171], team: T[172], so2: T[173], sfl2: T[177], amer: T[181], ifyou: T[183], comment: T[190], gamr: T[191], ill: T[193], free: T[202], follow: T[204], which: T[210], end: D.VO_END };
    window.__C = C;
    const MIA = [-80.239, 25.958], TLH = [-84.28, 30.44], US = [-96, 37.6], USR = 1450;
    const pll = i => PP[i].ll;
    const GS = C.third - .3, GE = C.andit - .1;           // GAMR phone window
    // ---- camera: [t, lon, lat, R, cy, {e, hop}] ----
    const K = [
      [0, -80.239, 25.958, 160000, 960], [.35, -80.25, 25.97, 120000, 960, { e: 'lin' }], [1.5, -84, 29, 2300, 980, { e: 'o', hop: 0 }], [C.n24, -86, 33, 1750, 980, { e: 'lin' }], [C.n24 + 1.6, ...US, USR, 940, { e: 'io' }], [C.south - .05, -95.5, 37.4, USR + 60, 940, { e: 'lin' }],
      [C.not + .2, -80.35, 26.15, 21000, 1000, { e: 'io' }], [C.incl, -80.25, 26.1, 23500, 1000, { e: 'lin' }],
      [C.toney + .3, ...pll(F.toney), 90000, 1000, { e: 'io' }], [C.but, pll(F.toney)[0], pll(F.toney)[1] + .003, 100000, 1000, { e: 'lin' }],
      [C.n13 - .1, -82.6, 27.9, 6200, 960, { e: 'o' }], [C.n13 + .9, ...US, USR, 920, { e: 'io' }], [C.qb, -95.5, 37.5, USR + 80, 920, { e: 'lin' }],
      [C.cal - .3, ...pll(F.mensah), 5200, 1000], [C.lead - .9, pll(F.mensah)[0] + .2, pll(F.mensah)[1], 5800, 1000, { e: 'lin' }], [C.lead + .1, -101, 33.5, 1700, 960],
      [C.nj - .2, ...pll(F.toure), 6000, 1000], [C.sack - .9, pll(F.toure)[0] - .2, pll(F.toure)[1], 6600, 1000, { e: 'lin' }], [C.sack + .1, -80, 35, 2600, 960],
      [C.chi - .2, ...pll(F.light), 6600, 1000], [C.two - .8, pll(F.light)[0], pll(F.light)[1] - .3, 7600, 1000, { e: 'lin' }], [C.two + .3, -99, 39, 1700, 960],
      [C.vegas + .1, ...pll(F.lofton), 6500, 1000], [C.punter, pll(F.lofton)[0] + .2, pll(F.lofton)[1], 6800, 1000, { e: 'lin' }],
      [C.joyce, -165, 10, 470, 900, { e: 'io', hop: 0 }], [C.aus, ...pll(F.joyce), 3200, 1000, { e: 'io', hop: 0 }], [C.aus + .9, pll(F.joyce)[0] - 2, pll(F.joyce)[1], 3400, 1000, { e: 'lin' }],
      [C.seven + .1, -150, -2, 560, 900, { e: 'io', hop: 0 }], [C.seven + 1.3, ...US, USR, 920, { e: 'io', hop: 0 }], [C.andm - .1, -95.5, 37.4, USR + 60, 920, { e: 'lin' }],
      [C.andm + 1.1, -82.2, 28.2, 6600, 1000], [C.shoes - .3, -82, 27.6, 7200, 900, { e: 'lin' }],
      [GS + .4, ...US, USR + 100, 900, { e: 'io' }], [C.rewind, -93, 37, USR + 300, 900, { e: 'lin' }], [C.watch, -99, 38, USR - 100, 900, { e: 'io' }], [C.andit, -96, 37, USR, 900, { e: 'lin' }],
      [C.oneteam - .6, -92, 34, 1700, 960, { e: 'lin' }], [C.team + .2, ...MIA, 9000, 1150, { e: 'io' }], [C.so2 + .3, MIA[0], MIA[1], 10500, 1150, { e: 'lin' }],
      [C.sfl2 + .1, -80.3, 26.2, 20000, 1150, { e: 'io' }], [C.amer - .2, -80.3, 26.2, 21000, 1150, { e: 'lin' }], [C.amer + .4, ...US, USR, 1000, { e: 'io' }], [C.ifyou, -95, 37.5, USR + 60, 1000, { e: 'lin' }],
      [C.follow, -70, 30, 700, 900, { e: 'io' }], [D.END + .5, 10, 20, 470, 900, { e: 'lin' }]];
    const camAt = t => {
      let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
      const a = K[i], b = K[i + 1], o = b[5] || {};
      const raw = cl((t - a[0]) / (b[0] - a[0])); const u = o.e === 'lin' ? raw : o.e === 'o' ? eout(raw) : eio(raw);
      const p = d3.geoInterpolate([a[1], a[2]], [b[1], b[2]])(u); const dist = d3.geoDistance([a[1], a[2]], [b[1], b[2]]);
      const hop = o.hop != null ? o.hop : (dist > .05 && Math.max(a[3], b[3]) > 3000 ? Math.min(1.4, dist * 2.2) : 0);
      return { lon: p[0], lat: p[1], R: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u) - hop * Math.sin(Math.PI * u)), cy: lerp(a[4], b[4], u) };
    };
    // ---- geo ----
    const countries = topojson.feature(atlas, atlas.objects.countries).features.filter(f => f.properties.name !== 'United States of America');
    const st = topojson.feature(states, states.objects.states).features; const stMesh = topojson.mesh(states, states.objects.states, (a, b) => a !== b);
    const flC = topojson.feature(counties, counties.objects.counties).features.filter(f => String(f.id).startsWith('12'));
    const flMesh = topojson.mesh(counties, counties.objects.counties, (a, b) => a !== b && String(a.id).startsWith('12') && String(b.id).startsWith('12'));
    const grat = d3.geoGraticule10(); const AUS = countries.find(f => f.properties.name === 'Australia');
    const cv = $('cv'), ctx = cv.getContext('2d'); const OX = 90, OY = 160;
    const proj = d3.geoOrthographic().clipAngle(90).precision(.3); const path = d3.geoPath(proj, ctx);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
    const stars = [...Array(420)].map(() => [rnd() * 1260, rnd() * 2240, rnd() * 1.6 + .3, rnd()]);
    const IM = {}; await Promise.all(PP.map(p => new Promise(r => { const im = new Image(); im.onload = () => { IM[p.i] = im; r(); }; im.onerror = r; im.src = p.cut; })));
    const SFLs = new Set(PP.filter(p => p.r === 'sfl').map(p => p.i)), FLs = new Set(PP.filter(p => p.st === 'FL').map(p => p.i)), TRs = new Set(D.TR);
    const NON = PP.filter(p => p.st !== 'FL').map(p => p.i);
    // team photo slots (screen coords of cutout base)
    const ORD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
    const photo = (i, top, h) => { const k = ORD.indexOf(i); const row = Math.floor(k / 8), col = k % 8; return [OX + 540 + (col - 3.5) * 118 + (row === 1 ? 30 : 0) - 15, OY + top + row * h * .62, h]; };
    const UPT = (() => { const pts = []; for (let k = 0; k < 7; k++) pts.push([330, 560 + k * 50]); for (let k = 0; k < 10; k++) { const a = Math.PI - (k + .5) / 10 * Math.PI; pts.push([540 + Math.cos(a) * 210, 880 + Math.sin(a) * 190]); } for (let k = 6; k >= 0; k--) pts.push([750, 560 + k * 50]); return pts; })();
    const hookPos = (i, t) => { const j = ORD.indexOf(i);
      const intro = cl((t + .3 - j * .01) / .2);
      const ang = j * 2.39996, rr = 90 + 13 * j; const B = [540 + Math.cos(ang) * rr * 1.15, 960 + Math.sin(ang) * rr * .95, 150];
      const a = j / 24 * 6.2832 + (t - 1.0) * 1.5; const d = (Math.sin(a) + 1) / 2; const Rg = [540 + Math.cos(a) * 400, 980 + Math.sin(a) * 200, 85 + 85 * d];
      const U = [UPT[j][0], UPT[j][1] + 55, 112];
      const k1 = eio(cl((t - .95 - j * .015) / .55)), k2 = eio(cl((t - C.builds + .35 - j * .02) / .5));
      let x = lerp(lerp(B[0], Rg[0], k1), U[0], k2), y = lerp(lerp(B[1], Rg[1], k1), U[1], k2), h = lerp(lerp(B[2], Rg[2], k1), U[2], k2);
      h *= 1.7 - .7 * back(intro); const ex = 1 - eout(cl((t + .05 - j * .012) / .45)); x = lerp(x, 540 + Math.cos(j * 2.4) * 120, ex); y = lerp(y, 960 + Math.sin(j * 2.4) * 90, ex); h *= 1 - .35 * ex;
      const ub = t >= C.u - .05 ? 1 + .22 * Math.max(0, 1 - (t - C.u + .05) / .3) : 1; h *= ub;
      const nb = t >= C.n24 + j * .03 ? 1 + .3 * Math.max(0, 1 - (t - C.n24 - j * .03) / .2) : 1; h *= nb;
      const rot = (((j * 37) % 30) - 15) * (1 - k1) * Math.PI / 180 + Math.sin(t * 3 + j) * .05 * (1 - k2) + Math.sin(t * 2.4 + j) * .02;
      x += Math.sin(t * 1.7 + j * .9) * 6 * k2; y += Math.cos(t * 2.1 + j) * 5;
      return [OX + x, OY + y, h, rot, intro]; };
    // flights: [t0, t1, from, to, i, opts]
    const FL = [];
    NON.forEach((i, j) => FL.push([C.n13 + .9 + j * .09, C.n13 + 2.6 + j * .09, pll(i), MIA, i]));
    FL.push([C.lead - .8, C.lead + .5, pll(F.mensah), MIA, F.mensah, { big: 1 }]);
    FL.push([C.sack - .8, C.sack + .4, pll(F.toure), MIA, F.toure, { big: 1 }]);
    FL.push([C.two - .8, C.two + .5, pll(F.light), MIA, F.light, { big: 1 }], [C.two - .65, C.two + .65, pll(F.scott), MIA, F.scott, { big: 1 }]);
    FL.push([C.aus + 1.0, C.seven + 1.2, pll(F.joyce), MIA, F.joyce, { big: 1 }]);
    PP.forEach((p, j) => FL.push([C.andit + .2 + (j % 8) * .06, C.oneteam + .05 + (j % 8) * .03, p.ll, MIA, p.i, { fin: 1 }]));
    Object.assign(C, { flights: FL.map(f => f[0]) });
    const setSrc = async (el, src) => { if (el.dataset.src !== src) { el.dataset.src = src; el.src = src; try { await el.decode(); } catch (e) { } } };
    // clip time mapping for the GAMR rep (VO time -> clip seconds)
    const CM = [[C.third - .05, 0], [C.qb2 + .5, 1.4], [C.youthrow, 1.5], [C.bullet, 3.4], [C.picked - .3, 4.9], [C.picked - .02, 5.14], [C.rewind - .05, 6.6], [C.rewind, 6.76], [C.watch - .03, 8.3], [C.thatsread, 10.8], [C.andit - .1, 13.5]];
    const clipT = t => { if (t <= CM[0][0]) return 0; for (let k = 0; k < CM.length - 1; k++) if (t < CM[k + 1][0]) return lerp(CM[k][1], CM[k + 1][1], (t - CM[k][0]) / (CM[k + 1][0] - CM[k][0])); return CM[CM.length - 1][1]; };
    // rewind time for map ambience
    const ambT = t => t < C.rewind ? t : t < C.watch ? C.rewind - (t - C.rewind) * 3 : C.rewind - (C.watch - C.rewind) * 3 + (t - C.watch);

    const drawPlane = (x, y, ang, s, i, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s / 40, s / 40);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 10;
      ctx.beginPath(); ctx.moveTo(34, 0); ctx.quadraticCurveTo(30, -5, 20, -5); ctx.lineTo(4, -5); ctx.lineTo(-10, -32); ctx.lineTo(-18, -32); ctx.lineTo(-8, -5); ctx.lineTo(-24, -5); ctx.lineTo(-31, -15); ctx.lineTo(-37, -15); ctx.lineTo(-33, 0);
      ctx.lineTo(-37, 15); ctx.lineTo(-31, 15); ctx.lineTo(-24, 5); ctx.lineTo(-8, 5); ctx.lineTo(-18, 32); ctx.lineTo(-10, 32); ctx.lineTo(4, 5); ctx.lineTo(20, 5); ctx.quadraticCurveTo(30, 5, 34, 0); ctx.closePath();
      ctx.fillStyle = '#FDFDFD'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 2.4; ctx.strokeStyle = '#070707'; ctx.stroke();
      ctx.fillStyle = '#FDCB29'; ctx.fillRect(-36, -2, 12, 4); ctx.restore();
      if (i != null && IM[i]) { const r = s * .62; const fx = x - Math.cos(ang) * s * .1, fy = y - s * 1.05; ctx.save(); ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(fx, fy, r + 4, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#151515'; ctx.fillRect(fx - r, fy - r, 2 * r, 2 * r);
        const im = IM[i], sh = im.height * .62; ctx.drawImage(im, im.width / 2 - sh / 2, im.height * .04, sh, sh, fx - r, fy - r, 2 * r, 2 * r); ctx.restore(); }
    };
    let prev = null;
    window.render = async t => {
      const cam = camAt(t), cpre = camAt(Math.max(0, t - 1 / 30));
      const vel = d3.geoDistance([cam.lon, cam.lat], [cpre.lon, cpre.lat]) * Math.min(cam.R, cpre.R) + Math.abs(Math.log(cam.R / cpre.R)) * 900;
      const HITS = [[.05, 1.2], [C.miami, .9], [C.builds, .8], [C.u, 1.2], [C.n24, 1], [C.not, 1.4], [C.eight, 1], [C.n13, 1.4], [C.aus, 1], [C.seven, 1], [C.picked, 1.6], [C.thats, 1.1], [C.bad, 1.5], [C.oneteam, 1.6], [C.gamr, 1], [C.follow, .8]];
      let shx = 0, shy = 0; for (const [h, a] of HITS) { const d = t - h; if (d >= 0 && d < .35) { const k = (1 - d / .35) * 14 * a; shx += Math.sin(d * 90) * k; shy += Math.cos(d * 77) * k * .7; } }
      document.body.style.transform = `translate(${shx}px,${shy}px)`;
      let fl = 0; for (const h of [C.u, C.n24, C.n13, C.picked, C.oneteam, C.gamr]) { const d = t - h + .02; if (d >= 0 && d < .22) fl = Math.max(fl, (1 - d / .22) * .8); } $('flash').style.opacity = fl;
      // ---- globe ----
      const R = cam.R, cx = 540 + OX, cy = cam.cy + OY;
      proj.rotate([-cam.lon, -cam.lat, 0]).scale(R).translate([cx, cy]);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1500); bg.addColorStop(0, '#11131a'); bg.addColorStop(1, '#030304'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 1260, 2240);
      if (R < 3000) { const so = cl((3000 - R) / 2000); for (const [x, y, r, ph] of stars) { const xx = ((x - cam.lon * 3 * r) % 1260 + 1260) % 1260, yy = ((y + cam.lat * 3 * r) % 2240 + 2240) % 2240; ctx.globalAlpha = so * (.35 + .5 * Math.abs(Math.sin(t * 1.3 + ph * 9))); ctx.fillStyle = '#fff'; ctx.fillRect(xx, yy, r, r); } ctx.globalAlpha = 1; }
      if (R < 2600) { const ag = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.22); ag.addColorStop(0, 'rgba(253,203,41,.35)'); ag.addColorStop(.25, 'rgba(120,170,255,.16)'); ag.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, 7); ctx.fill(); }
      const og = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R * 1.05); og.addColorStop(0, '#162231'); og.addColorStop(1, '#06090e');
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = R > 6000 ? '#0c1520' : og; ctx.fill();
      ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(253,203,41,.07)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); countries.forEach(f => path(f)); ctx.fillStyle = '#1c1f24'; ctx.fill(); ctx.strokeStyle = 'rgba(253,253,253,.12)'; ctx.lineWidth = 1; ctx.stroke();
      { const ag = win(t, C.joyce, C.seven + .6, .4, .4); if (ag > 0) { ctx.beginPath(); path(AUS); ctx.fillStyle = `rgba(253,203,41,${.45 * ag})`; ctx.fill(); ctx.strokeStyle = `rgba(255,229,88,${ag})`; ctx.lineWidth = 2.5; ctx.stroke(); } }
      // highlight state: SFL glow / FL glow / US glow
      const flGlow = win(t, C.south - .1, C.but + .4, .4, .4) * .22 + win(t, C.but, C.n13 + .3, .2, .3) * .3 + win(t, C.andm + .3, GS + .6, .3, .4) * .3 + win(t, C.sfl2 - .1, C.amer - .1, .2, .2) * .3;
      const usGlow = win(t, C.n13 + .1, C.qb + .2, .3, .4) * .45 + win(t, C.amer - .05, C.ifyou + 1, .2, .4) * .55;
      for (const f of st) { const isFL = f.properties.name === 'Florida'; let a = .1 + usGlow * .6; if (isFL) a = Math.max(a, .14 + flGlow);
        ctx.beginPath(); path(f); ctx.fillStyle = '#23272e'; ctx.fill(); ctx.fillStyle = `rgba(253,203,41,${a})`; ctx.fill(); }
      ctx.beginPath(); path(stMesh); ctx.strokeStyle = 'rgba(253,253,253,.28)'; ctx.lineWidth = R > 5000 ? 1.8 : 1.1; ctx.stroke();
      if (R > 9000) { ctx.beginPath(); path(flMesh); ctx.strokeStyle = 'rgba(253,253,253,.14)'; ctx.lineWidth = 1.2; ctx.stroke(); }
      if (R < 6000) { const sh = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .2, cx, cy, R); sh.addColorStop(0, 'rgba(255,255,255,.05)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = sh; ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = 'rgba(253,203,41,.45)'; ctx.lineWidth = 2; ctx.stroke(); }
      const vis = p => d3.geoDistance(p, [cam.lon, cam.lat]) < Math.PI / 2 - .02;
      // Hard Rock marker
      if (vis(MIA)) { const [x, y] = proj(MIA); for (let k = 0; k < 3; k++) { const ph = ((t * .8 + k / 3) % 1); ctx.beginPath(); ctx.arc(x, y, 10 + ph * 70, 0, 7); ctx.strokeStyle = `rgba(253,203,41,${(1 - ph) * .7})`; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 3; ctx.stroke();
        if (R > 5000 && !(t > C.toney && t < C.but)) { ctx.font = '600 20px M'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tx = 'HARD ROCK STADIUM'; const tw = ctx.measureText(tx).width + 20; ctx.fillStyle = 'rgba(7,7,7,.85)'; ctx.beginPath(); ctx.roundRect(x + 22, y - 17, tw, 34, 6); ctx.fill(); ctx.fillStyle = '#FFE558'; ctx.fillText(tx, x + 32, y + 1); } }
      if (t < 1.6 && vis(MIA)) { const [x, y] = proj(MIA); const fo = 1 - cl((t - .9) / .7);
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * .9); for (let k = 0; k < 18; k++) { ctx.rotate(Math.PI * 2 / 18); const g = ctx.createLinearGradient(0, 0, 1300, 0); g.addColorStop(0, `rgba(255,229,88,${.55 * fo})`); g.addColorStop(1, 'rgba(253,203,41,0)');
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1300, -60 - 30 * Math.sin(k)); ctx.lineTo(1300, 60 + 30 * Math.sin(k)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); } ctx.restore();
        for (const [d, w] of [[0, 14], [.18, 8], [.36, 5]]) { const u = cl((t - d) / .8); if (u <= 0 || u >= 1) continue; ctx.beginPath(); ctx.arc(x, y, 40 + eout(u) * 1100, 0, 7); ctx.strokeStyle = `rgba(253,253,253,${(1 - u) * .8})`; ctx.lineWidth = w; ctx.stroke(); }
        const cg = ctx.createRadialGradient(x, y, 0, x, y, 260); cg.addColorStop(0, `rgba(255,244,176,${.95 * fo})`); cg.addColorStop(1, 'rgba(253,203,41,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, 260, 0, 7); ctx.fill(); }
      // ---- flights ----
      const at = (t > GS && t < GE) ? ambT(t) : t;
      const flight = (a, b, u, i, opt, alpha) => {
        const ip = d3.geoInterpolate(a, b); const pa = proj(a), pb = proj(b); const dpx = pa && pb ? Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) : 600;
        const lift = Math.min(opt.big ? 220 : 150, dpx * .3); const n = 50, pts = [];
        const sp = k => { const g = ip(k); if (!vis(g)) return null; const s = proj(g); return [s[0], s[1] - lift * Math.sin(Math.PI * k)]; };
        for (let k = 0; k <= n; k++) { const kk = k / n * u; const s = sp(kk); pts.push(s); }
        ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
        for (const [w, col, dash] of [[opt.big ? 12 : 8, 'rgba(253,203,41,.22)', 0], [opt.big ? 4 : 3, '#FDCB29', 1]]) { ctx.beginPath(); let pen = false; for (const s of pts) { if (!s) { pen = false; continue; } pen ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); pen = true; }
          ctx.lineWidth = w; ctx.strokeStyle = col; ctx.setLineDash(dash ? [16, 12] : []); ctx.lineDashOffset = -t * 70; ctx.stroke(); }
        ctx.setLineDash([]); ctx.restore();
        const s0 = sp(u), s1 = sp(Math.min(1, u + .01)), sm = sp(Math.max(0, u - .01));
        if (s0 && u < 1) { const q = s1 && u < .99 ? s1 : s0, r = sm || s0; const ang = Math.atan2(q[1] - r[1], q[0] - r[0]); const sz = (opt.big ? 52 : 38) * (1 + .25 * Math.sin(Math.PI * u));
          drawPlane(s0[0], s0[1], ang, sz, i, alpha);
          if (opt.lab && u > .1) { ctx.save(); ctx.globalAlpha = alpha; ctx.font = 'italic 900 34px AI'; ctx.textAlign = 'center'; const tw = ctx.measureText(opt.lab).width + 30; ctx.fillStyle = '#FDCB29'; ctx.beginPath(); ctx.roundRect(s0[0] - tw / 2, s0[1] + 40, tw, 50, 10); ctx.fill(); ctx.fillStyle = '#070707'; ctx.textBaseline = 'middle'; ctx.fillText(opt.lab, s0[0], s0[1] + 66); ctx.restore(); } }
      };
      for (const [t0, t1, a, b, i, opt = {}] of FL) { if (t < t0 || t > t1 + .7) continue; const u = eio(cl((t - t0) / (t1 - t0))); flight(a, b, u, i, opt, 1 - cl((t - t1) / .7)); }
      if (t > 1.1 && t < C.n24 + 1.4) { const fo = cl((t - 1.1) / .4) * cl((C.n24 + 1.4 - t) / .4); NON.forEach((i, j) => { const u = ((t * .45 + j * .173) % 1); flight(PP[i].ll, MIA, eio(u), null, {}, Math.min(1, u * 6, (1 - u) * 6) * .8 * fo); }); }
      if (t > GS && t < GE) PP.forEach((p, j) => { if (p.r === 'sfl') return; const u = ((at * .32 + j * .137) % 1 + 1) % 1; const al = Math.min(1, u * 6, (1 - u) * 6) * .9; flight(p.ll, MIA, eio(u), p.i, {}, al); });
      // ---- cutouts ----
      const h0 = Math.max(52, Math.min(150, 52 + 21 * Math.log2(R / 1450)));
      const feat = new Map(); const FT = [[C.toney - .1, C.but, F.toney], [C.qb, C.lead, F.mensah], [C.lead, C.sack, F.toure], [C.sack, C.two, F.light], [C.scott - .1, C.two, F.scott], [C.two, C.punter, F.lofton], [C.two, C.punter, F.alo], [C.punter, C.seven, F.joyce]];
      for (const [a, b, i] of FT) if (t >= a && t < b) feat.set(i, Math.min(back(cl((t - a) / .4)), cl((b - t) / .3) * .8 + .2));
      const dimSet = t >= C.eight - .1 && t < C.but ? SFLs : t >= C.n13 - .1 && t < C.qb ? new Set(NON) : (t >= C.seven - .1 && t < C.andm) ? TRs : null;
      const pulse = i => (t >= C.fort - .1 && t < C.mia - .1 && D.GR.ftl.includes(i)) || (t >= C.mia - .1 && t < C.incl && D.GR.mia.includes(i)) ? 1 + .12 * Math.abs(Math.sin(t * 7)) : 1;
      const fin = t >= C.andit + .2; const items = [];
      for (const p of PP) {
        if (!IM[p.i]) continue; const im = IM[p.i];
        let a = 1, sc = 1; if (dimSet && !dimSet.has(p.i)) { a = .3; sc = .8; } if (feat.has(p.i)) sc = lerp(1, R > 30000 ? 1.9 : 2.5, feat.get(p.i)); sc *= pulse(p.i);
        if (fin) { const myf = FL.find(f => f[4] === p.i && f[5] && f[5].fin); a *= 1 - cl((t - myf[0]) / .3); }
        if (t > GS + .3 && t < GE) a *= .45;
        let h = h0 * sc; const w = h * im.width / im.height;
        let ax, ay, on = vis(p.ll); if (on) [ax, ay] = proj(p.ll); else { ax = 540 + OX; ay = cy + 2000; }
        items.push({ p, im, a, h, w, ax, ay, x: ax, y: ay, on, f: feat.has(p.i) });
      }
      // relax overlaps (circle around head)
      for (let it = 0; it < 40; it++) for (let m = 0; m < items.length; m++) for (let n = m + 1; n < items.length; n++) { const A = items[m], B = items[n]; if (!A.on || !B.on || A.a < .05 || B.a < .05) continue;
        const ra = A.w * .36, rb = B.w * .36; const dx = B.x - A.x, dy = (B.y - B.h * .55) - (A.y - A.h * .55); const d = Math.hypot(dx, dy) || .01; const ov = ra + rb - d; if (ov <= 0) continue;
        const wa = A.f ? .1 : B.f ? .9 : .5; const ux = dx / d, uy = dy / d; A.x -= ux * ov * wa; A.y -= uy * ov * wa; B.x += ux * ov * (1 - wa); B.y += uy * ov * (1 - wa); }
      // team photo blend (hook + finale)
      const PH1 = C.n24 + .9, ph = i => { const j = ORD.indexOf(i); if (t < PH1 + j * .035) return 1; return 1 - eio(cl((t - PH1 - j * .035) / .9)); };
      const pho2 = t >= C.oneteam - .05 ? cl((t - C.oneteam + .05) / .35) * (1 - win(t, C.ifyou - .2, C.comment + .1, .3, .3)) * (1 - cl((t - D.END + .3) / .3)) : 0;
      items.sort((A, B) => (A.f - B.f) || (A.y - B.y));
      for (const q of items) {
        let { x, y, h, w, a } = q; const k = ph(q.p.i);
        let rot = 0;
        if (k > 0) { const [px, py, phh, hr, intro] = hookPos(q.p.i, t); const pw = phh * q.im.width / q.im.height;
          x = lerp(x, px, k); y = lerp(y, py, k); w = lerp(w, pw, k); h = lerp(h, phh, k); a = lerp(a, intro, k); rot = hr * k; if (!q.on && k < 1) a *= k; }
        else if (!q.on) continue;
        if (a <= .01) continue;
        const bob = Math.sin(t * 2.2 + q.p.i) * 2.5;
        ctx.save(); ctx.globalAlpha = a;
        if (k < 1 && q.on) { ctx.globalAlpha = a * (1 - k); if (Math.hypot(x - q.ax, y - q.ay) > 8) { ctx.beginPath(); ctx.moveTo(q.ax, q.ay); ctx.lineTo(x, y); ctx.strokeStyle = 'rgba(253,203,41,.8)'; ctx.lineWidth = 2.5; ctx.stroke(); }
          ctx.beginPath(); ctx.arc(q.ax, q.ay, 6, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x, y + 2, w * .32, w * .07, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); ctx.globalAlpha = a; }
        ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
        if (rot) { ctx.translate(x, y - h / 2); ctx.rotate(rot); ctx.drawImage(q.im, -w / 2, -h / 2, w, h); } else ctx.drawImage(q.im, x - w / 2, y - h + bob * (1 - k), w, h); ctx.restore();
        if (q.f && k === 0 && h > 110) { ctx.save(); ctx.font = `italic 900 ${Math.min(40, h * .16)}px AI`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const nm = q.p.n.replace(/ (Jr\.|Sr\.)$/, '').split(' ').slice(-1)[0].toUpperCase(); const tw = ctx.measureText(nm).width + 30, th = Math.min(52, h * .2);
          ctx.fillStyle = '#FDCB29'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th * .3, tw, th, 8); ctx.fill(); ctx.fillStyle = '#070707'; ctx.fillText(nm, x, y + th * .2); ctx.restore(); }
      }
      // finale team photo
      if (pho2 > 0) { const P2 = [...PP].sort((A, B) => ORD.indexOf(A.i) - ORD.indexOf(B.i)); for (const p of P2) { const im = IM[p.i]; const [px, py, phh] = photo(p.i, 700, 170); const j = ORD.indexOf(p.i); const kk = cl((t - C.oneteam - j * .02) / .3);
          const s = 1.5 - .5 * back(kk); const hh = phh * s, ww = hh * im.width / im.height; ctx.save(); ctx.globalAlpha = Math.min(pho2, kk); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 18; ctx.drawImage(im, px - ww / 2, py - hh, ww, hh); ctx.restore(); } }
      // camera feel
      const sp = cl((vel - 25) / 260); const roll = 2.5 * Math.sin(t * .37) + sp * 5 * Math.sin(t * 1.7);
      $('wrap').style.transform = `perspective(1700px) rotateX(${sp * 14 + 3}deg) rotate(${roll}deg) scale(${1.02 + .03 * Math.sin(t * .5) + sp * .07})`;
      $('wrap').style.filter = (vel > 40 ? `blur(${Math.min(2.5, (vel - 40) / 100).toFixed(2)}px) ` : '') + (t > C.rewind && t < C.watch ? 'saturate(.3) hue-rotate(-20deg)' : '');
      // ---- DOM ----
      for (let i = 0; i < 3; i++) { const a = [C.every, C.miami, 1.25][i] - .04; const el = $('kw' + i); const o = win(t, i === 2 ? 1.2 : a, C.n24 - .1, .1, .2); el.style.opacity = o; const q = cl((t - a) / .22); el.style.transform = `scale(${o ? 1 + .6 * (1 - eout(q)) : 1}) rotate(${(1 - eout(q)) * (i % 2 ? 8 : -8) + Math.sin(t * 2 + i) * 1.2}deg) translateY(${Math.sin(t * 2.6 + i) * 6}px)`; }
      const slam = (id, a, b, big = 1.8) => { const el = $(id); const o = win(t, a, b, .06, .15); el.style.opacity = o; if (o) el.style.transform = `scale(${1 + (big - 1) * (1 - eout(cl((t - a) / .22)))}) rotate(${(1 - eout(cl((t - a) / .3))) * -4}deg)`; };
      $('live').style.opacity = t < 1.3 ? cl(t / .1) * (1 - cl((t - 1.0) / .3)) : 0;
      slam('sl_u', C.u - .1, C.n24 + .9, 2.6); $('n24t').textContent = Math.max(1, Math.round(24 * eout(cl((t - C.n24 + .05) / .75)))); slam('sl_24', C.n24 - .05, C.south - .3, 2); slam('sl_not', C.not - .05, C.eight - .1, 1.6); slam('sl_8', C.eight - .05, C.fort - .1, 2); slam('sl_13', C.n13 - .05, C.qb - .1, 2);
      // groups card
      { const o = win(t, C.fort - .15, C.incl - .05, .2, .2); $('grp').style.opacity = o; if (o) { $('grp').style.transform = `translateY(${(1 - back(cl((t - C.fort + .15) / .3))) * 60}px)`; $('grftl').style.opacity = t >= C.fort - .1 ? 1 : .15; $('grmia').style.opacity = t >= C.mia - .1 ? 1 : .15; } }
      // player cards
      const PC = [[C.toney - .05, C.but - .1, F.toney, 'WR · 89 catches', 'Liberty City · Miami, FL'], [C.qb + .2, C.lead - .1, F.mensah, 'Quarterback', 'San Luis Obispo, California'], [C.lead, C.sack - .1, F.toure, 'Leading tackler · 88 tackles', 'Pleasantville, New Jersey'],
        [C.sack, C.andso, F.light, 'Sack leader · 9.5 sacks', 'Chicago, Illinois'], [C.punter, C.seven - .1, F.joyce, 'Punter', 'Kyabram, Victoria · Australia']];
      let pc = null; for (const s of PC) if (t >= s[0] && t < s[1]) pc = s;
      { const el = $('pc'); if (!pc) el.style.opacity = 0; else { const p = PP[pc[2]]; if (el.dataset.k != pc[2]) { el.dataset.k = pc[2]; $('pcf').innerHTML = `<img src="${p.cut}" style="height:250px;display:block;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))">`; $('pck').textContent = pc[3]; $('pcn').textContent = p.n; $('pcn').style.fontSize = (p.n.length > 15 ? 50 : p.n.length > 12 ? 58 : 68) + 'px'; $('pcs').textContent = pc[4]; }
          const k = cl((t - pc[0]) / .3), ko = cl((pc[1] - t) / .15); el.style.opacity = Math.min(k * 2, ko); el.style.transform = `translateX(${(1 - back(k)) * -120}px)`;
          const f = $('pcf').firstChild; if (f) f.style.transform = `translateY(${(1 - back(k)) * 80}px) scale(${1 + .2 * (1 - eout(k))})`; } }
      // duo cards
      const DU = [[C.andso, C.two - .1, [F.light, F.scott], 'Chicago · lined up side by side', 'Lightfoot <span class=gold>+</span> Scott'], [C.two, C.punter - .1, [F.lofton, F.alo], 'Las Vegas, Nevada', 'Lofton <span class=gold>+</span> Alofaituli']];
      let du = null; for (const s of DU) if (t >= s[0] && t < s[1]) du = s;
      { const el = $('duo'); if (!du) el.style.opacity = 0; else { if (el.dataset.k != du[0]) { el.dataset.k = du[0]; $('duok').textContent = du[3]; $('duon').innerHTML = du[4]; $('duof').innerHTML = du[2].map(i => `<img src="${PP[i].cut}" style="height:230px;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))">`).join(''); }
          const k = cl((t - du[0]) / .3), ko = cl((du[1] - t) / .15); el.style.opacity = Math.min(k * 2, ko); el.style.transform = `translateY(${(1 - back(k)) * 70}px)`;
          [...$('duof').children].forEach((im, j) => { const q = cl((t - du[0] - j * (du[0] === C.andso ? C.scott - C.andso : .15)) / .3); im.style.opacity = j && du[0] === C.andso ? q : 1; im.style.transform = `translateY(${(1 - back(q)) * 60}px)`; }); } }
      // transfers
      { const o = win(t, C.seven - .1, C.andm - .1, .2, .15); $('trc').style.opacity = o; if (o) { $('trc').style.transform = `translateY(${(1 - back(cl((t - C.seven + .1) / .3))) * 60}px)`; D.TR.forEach((_, j) => { const q = cl((t - C.seven - .25 - j * .12) / .22); $('tr' + j).style.opacity = q; $('tr' + j).style.transform = `scale(${.6 + .4 * back(q)})`; }); } }
      // playbook
      { const a = C.andm - .1, o = win(t, a, C.shoes - .1, .2, .2); $('pb').style.opacity = o; if (o) { $('pb').style.transform = `translateY(${(1 - back(cl((t - a) / .35))) * 80}px)`;
        const pages = 3, dur = (C.playbook + .6 - C.one) / pages; for (let k = 0; k < pages; k++) { const s = C.one - .2 + k * dur; const pg = $('pg' + k); const flip = k < pages - 1 ? cl((t - s - dur) / .25) : 0; pg.style.transform = `rotateY(${-100 * eio(flip)}deg)`; pg.style.zIndex = pages - k; pg.style.opacity = flip >= 1 ? 0 : 1;
          pg.querySelectorAll('path[class]').forEach((pth, j) => pth.style.strokeDashoffset = 1 - eio(cl((t - s - .1 - j * .12) / .45))); }
        const q = cl((t - C.one + .05) / .2); $('pbs').style.opacity = q; $('pbs').style.transform = `rotate(-6deg) scale(${1 + .8 * (1 - eout(q))})`; $('pbf').style.transform = `translateY(${(1 - back(cl((t - a) / .4))) * 120}px)`; } }
      // phone (GAMR rep + CTA end card)
      { const o1 = win(t, GS, GE, .35, .3), o2 = win(t, C.ifyou - .1, C.comment + .2, .3, .3); const o = Math.max(o1, o2); const el = $('phone'); el.style.opacity = o;
        if (o > 0) { const ka = o1 ? cl((t - GS) / .45) : cl((t - C.ifyou + .1) / .45); const pk = o1 ? win(t, C.picked - .05, C.rewind - .05, .12, .25) : 0;
          const sl = o1 ? eio(cl((t - C.thats + .15) / .35)) * (1 - eio(cl((t - C.rewind + .25) / .3))) : 0; el.style.transform = `translate(${-200 * sl}px,${(1 - back(ka)) * 500 - 60 * sl}px) rotate(${(1 - eout(ka)) * 8 + Math.sin(t * .9) * .8 - 7 * sl}deg) scale(${(1 + .22 * pk) * (1 - .22 * sl)})`;
          if (o1) await setSrc($('pimg'), D.RI[Math.min(D.RI.length - 1, Math.floor(clipT(t) * 30))]); else await setSrc($('pimg'), D.EC[Math.min(D.EC.length - 1, Math.max(0, Math.floor((t - C.ifyou + .1) * 30)))]);
          $('rwv').style.opacity = t > C.rewind && t < C.watch ? .6 + .3 * Math.sin(t * 40) : 0; $('rwv').style.backgroundPosition = `0 ${t * 300}px`; } }
      { const o = win(t, GS + .3, C.picked - .1, .3, .2) + win(t, C.watch, GE, .3, .3); for (const [id, d] of [['pin1', 1], ['pin2', -1]]) { const el = $(id); el.style.opacity = o; el.style.transform = `translateY(${Math.sin(t * 2 + d) * 8}px) rotate(${d * -6}deg)`; } }
      { const a = C.thats - .1, o = win(t, a, C.rewind - .05, .12, .15); $('tslam').style.opacity = o; if (o) { const q = cl((t - a) / .3); $('tslam').style.transform = `translate(${(1 - back(q)) * 600 - 40}px,${-120 + Math.sin(t * 2) * 8}px) rotate(${(1 - eout(q)) * 14 + Math.sin(t * 1.5) * 1.5}deg) scale(${1.05 + .06 * (t - a)})`; } }
      { const a = C.tour2 + .1, o = win(t, a, C.rewind - .05, .15, .15); $('tstat').style.opacity = o; if (o) { const q = cl((t - a) / .3); $('tstat').style.transform = `translateX(${(1 - back(q)) * -300}px)`; $('tsn').textContent = Math.round(88 * eout(cl((t - a) / .7))); } }
      { const a = C.bad - .05, o = win(t, a, C.rewind - .02, .06, .12); $('badr').style.opacity = o; if (o) $('badr').style.transform = `scale(${1 + 1.2 * (1 - eout(cl((t - a) / .22)))})`; }
      { const o = win(t, C.rewind - .05, C.watch, .06, .15); $('rwt').style.opacity = o; $('rwt').style.transform = `translateX(${Math.sin(t * 30) * 6}px) skewX(${Math.sin(t * 17) * 4}deg)`; }
      // question
      { const a = C.so2 + .2, o = win(t, a, C.ifyou - .15, .25, .2); $('ans').style.opacity = o; if (o) { $('ans').style.transform = `translateY(${(1 - eout(cl((t - a) / .3))) * 60}px)`;
        [['sf', C.sfl2 - .1], ['us', C.amer - .1]].forEach(([k, s]) => { const q = cl((t - s) / .2); $('an' + k).style.opacity = .2 + .8 * q; $('an' + k).style.transform = `scale(${1 + .08 * Math.sin(Math.min(1, q) * Math.PI)})`; }); } }
      // comment + DM
      { const a = C.comment - .15, o = win(t, a, C.follow - .15, .2, .2); $('cbox').style.opacity = o; if (o) { $('cbox').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 80}px)`;
        const n = Math.max(0, Math.min(4, Math.floor((t - C.comment) / .1) + 1)); const txt = 'GAMR'.slice(0, n); if ($('ctyp').dataset.k !== txt) { $('ctyp').dataset.k = txt; $('ctyp').innerHTML = txt ? txt + (n < 4 ? '|' : '') : '<span style="color:#999;font-size:44px">Add a comment…</span>'; }
        $('csend').style.transform = `scale(${t > C.gamr + .35 && t < C.gamr + .6 ? 1.3 : 1})`;
        const dq = cl((t - C.ill + .05) / .3); $('dm').style.opacity = dq; $('dm').style.transform = `translateY(${(1 - back(dq)) * 60}px)`;
        const fq = cl((t - C.free + .05) / .2); $('free').style.opacity = fq; $('free').style.transform = `rotate(-6deg) scale(${1 + 1 * (1 - eout(fq))})`; } }
      { const a = C.follow - .1, o = win(t, a, D.END, .2, .3); $('fol').style.opacity = o; if (o) { $('fol').style.transform = `scale(${.8 + .2 * back(cl((t - a) / .3))})`; const pr = t > C.follow + .45;
        $('folb').style.background = pr ? '#2a2a2c' : '#2B7BE5'; $('folb').textContent = pr ? 'Following ✓' : 'Follow'; $('folb').style.transform = `scale(${t > C.follow + .35 && t < C.follow + .5 ? .9 : 1})`; } }
      // header
      const HD = [[-1, ''], [C.n24 - .1, '24 <span class=gold>starters</span>'], [C.south - .1, 'All from South <span class=gold>Florida?</span>'], [C.eight - .1, '<span class=gold>8</span> from South Florida'], [C.but - .05, 'Zoom <span class=gold>out</span>'], [C.n13 - .1, '<span class=gold>13</span> not from Florida'],
        [C.qb, 'From <span class=gold>everywhere</span>'], [C.seven - .1, '<span class=gold>7</span> transfers'], [C.andm, 'One <span class=gold>offseason</span>'], [C.so, 'Your <span class=gold>rep</span>'], [C.andit, 'One <span class=gold>team</span>'], [C.so2, 'Whose <span class=gold>team?</span>'], [C.ifyou, 'Train your <span class=gold>IQ</span>']];
      let H = HD[0]; for (const h of HD) if (t >= h[0]) H = h;
      if ($('ht').dataset.k !== H[1]) { $('ht').innerHTML = H[1]; $('ht').dataset.k = H[1]; }
      { const q = cl((t - H[0]) / .25); $('ht').style.opacity = q; $('ht').style.transform = `translateX(${(1 - eout(q)) * -60}px)`; $('hdr').style.opacity = t < C.n24 - .2 ? 0 : 1; $('scrim').style.opacity = t < C.n24 - .2 ? .5 : 1; }
      document.querySelectorAll('.gold').forEach((g, i) => g.style.backgroundPosition = `${(100 - ((t * 38 + i * 17) % 160))}% 0`);
      const c = t < D.END ? D.caps.find(c => t >= c.s && t < c.e) : null; const spn = document.querySelector('#cap span');
      if (c) { if (spn.dataset.k !== c.html) { spn.innerHTML = c.html; spn.dataset.k = c.html; } spn.style.display = ''; spn.style.transform = `scale(${.85 + .15 * eout(cl((t - c.s) / .1))})`; } else spn.style.display = 'none';
      $('endc').style.opacity = cl((t - C.end - .8) / .5);
    };
  }, { atlas, states, counties, D: DATA, html });

  const V = R + '/video'; fs.mkdirSync(V + '/stills', { recursive: true });
  if (process.env.STILLS) { for (const t of process.env.STILLS.split(',').map(Number)) { await page.evaluate(t => window.render(t), t); await page.screenshot({ path: `${V}/stills/t${t.toFixed(2)}.png` }); }
    fs.writeFileSync(V + '/cues.json', JSON.stringify(await page.evaluate(() => window.__C), null, 1)); await browser.close(); return; }
  const N = Math.round(END * FPS), out = process.argv[3] || V + '/picture.mp4';
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) { await page.evaluate(t => window.render(t), f / FPS); const b = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); console.log('done', out);
})().catch(e => { console.error(e); process.exit(1); });
