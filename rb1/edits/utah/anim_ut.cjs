// RB1 — "I mapped out every Utah starter" — cutout faces + planes on a flying globe.
// usage: node anim_ut.cjs <scratchpad> [out.mp4]   STILLS=1,2 for stills
const { chromium } = require('playwright');
const fs = require('fs'), { spawn } = require('child_process');
const S = process.argv[2], R = S + '/utah', SRC = S + '/assets/src';
const FPS = 30;
const W = JSON.parse(fs.readFileSync(R + '/audio/words_vo.json')).map(x => ({ w: x.w, s: x.s, e: x.e }));
const VO_END = W[W.length - 1].e, END = VO_END + 1.5;
const atlas = JSON.parse(fs.readFileSync(S + '/iv/node/node_modules/world-atlas/countries-50m.json'));
const states = JSON.parse(fs.readFileSync(SRC + '/states.json'));

const chk = { 4: 'Utah', 8: 'which', 15: 'undefeated', 23: 'Miami', 26: 'fiesta', 28: 'I', 33: 'edge', 34: '24', 38: 'five', 41: 'Utah', 42: 'California', 45: 'six', 46: 'Arizona', 51: 'quarterback', 52: 'Devon', 60: 'blind', 62: 'left', 65: 'Williams', 68: 'Phoenix', 69: 'Two', 72: 'brothers', 78: 'Holladay', 79: 'And', 84: 'punter', 90: 'Australia', 91: 'But', 95: 'Florida', 96: 'Miami', 103: '11', 108: 'Utah', 110: 'four', 113: 'three', 119: 'secondary', 120: 'The', 126: 'cover', 128: 'So', 134: 'Third', 138: 'corner', 145: 'receiver', 147: 'you', 150: 'bullet', 154: 'picked', 156: 'rewind', 158: 'Watch', 161: 'That', 164: 'One', 167: 'two', 171: 'playoff', 179: 'football', 181: 'So', 188: 'Miami', 190: 'Utah', 191: 'If', 202: 'come', 204: 'Gamer', 206: 'I', 214: 'free', 216: 'follow', 226: 'next' };
for (const k in chk) if (!W[k].w.replace(/[^A-Za-z0-9]/g, '').toLowerCase().startsWith(chk[k].toLowerCase())) throw new Error('word ' + k + ' = ' + W[k].w);

// ---- captions ----
const FIXI = { 64: 'Zereoue', 76: 'Bennee', 202: 'comment', 203: '', 204: 'GAMR,', 207: 'send you', 26: 'Fiesta', 27: 'Bowl.', 190: "Utah's?" };
let words = W.map((w, i) => ({ ...w, i, w: i in FIXI ? FIXI[i] : w.w })).filter(w => w.w);
const KEY = new Set(['UTAH', 'MIAMI', 'FIESTA', 'UNDEFEATED', 'EDGE', 'CALIFORNIA', 'ARIZONA', 'DAMPIER', 'WILLIAMS', 'PHOENIX', 'BROTHERS', 'HOLLADAY', 'AUSTRALIA', 'FLORIDA', 'FLORIDIANS', 'SECONDARY', 'POCKET', 'BULLET', 'PICKED', 'REWIND', 'READ', 'IQ', 'PLAYOFF', 'GAMR', 'FREE', 'FOLLOW', 'NEXT', 'PUNTER', 'TWIST', "MIAMI'S", "UTAH'S"]);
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
const P = JSON.parse(fs.readFileSync(R + '/data/players.json')).map((p, i) => ({ i, n: p.n, id: p.id, pos: p.pos, city: p.city, st: p.st, ll: p.ll, cut: `assets/cut/${p.id}.png` }));
const cnt = f => P.filter(f).length;
if (P.length !== 24 || cnt(p => p.st === 'UT') !== 5 || cnt(p => p.st === 'CA') !== 6 || cnt(p => p.st === 'AZ') !== 3 || cnt(p => p.st === 'FL') !== 4) throw new Error('data');
const by = n => { const p = P.find(p => p.n.startsWith(n)); if (!p) throw new Error('no ' + n); return p.i; };
const F = { dampier: by('Devon'), williams: by('Zereoue'), noah: by('Noah'), jackson: by('Jackson'), phillips: by('Orion'), davis: by('Elijah Davis'), chenault: by('James Chenault'), evans: by('Rabbit') };
const MP = JSON.parse(fs.readFileSync(S + '/umv/data/players.json')).map(p => ({ n: p.n, id: p.id, pos: p.pos, st: p.st, b: p.b, ll: [p.ll[1], p.ll[0]], cut: `assets/mia/${p.id}.png` }));
const MFL = MP.filter(p => p.st === 'FL'); if (MFL.length !== 11) throw new Error('mia fl');
const JOY = MP.find(p => p.n === 'Dylan Joyce'), MEN = MP.find(p => p.n === 'Darian Mensah');
const RI = fs.readdirSync(R + '/assets/gamr/ri').sort().map(f => 'assets/gamr/ri/' + f), EC = fs.readdirSync(R + '/assets/gamr/end').sort().map(f => 'assets/gamr/end/' + f);
const DATA = { P, F, MFL, JOY, MEN, caps, VO_END, END, T: Object.fromEntries(W.map((w, i) => [i, w.s])), E: Object.fromEntries(W.map((w, i) => [i, w.e])), RI, EC };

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
const bigNum = (id, top, num, lab, fs = 280, lfs = 62) => `<div id=${id} class=slam style="top:${top}px"><div id=${id}n class="disp gold" style="font-size:${fs}px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">${num}</div><div class=disp style="font-size:${lfs}px;text-shadow:0 6px 24px #000">${lab}</div></div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(R + '/anim.html', `<!doctype html><meta charset=utf-8><style>${CSS}</style><body></body>`);
  await page.goto('file://' + R + '/anim.html');
  await page.addScriptTag({ path: SRC + '/node_modules/d3/dist/d3.min.js' });
  await page.addScriptTag({ path: SRC + '/node_modules/topojson-client/dist/topojson-client.min.js' });
  const ring = (src, s) => `<img class=ring src="${src}" style="width:${s}px;height:${s}px">`;
  const last = n => n.replace(/ (Jr\.|Sr\.)$/, '').split(' ').slice(-1)[0];
  const duo = (id, top) => `<div id=${id} class=card style="top:${top}px"><div id=${id}k class="kick mono"></div><div id=${id}f style="display:flex;justify-content:center;gap:40px;margin-top:8px;align-items:flex-end"></div><div id=${id}n class=disp style="font-size:50px;text-align:center;margin-top:6px"></div><div id=${id}s class="mono" style="font-size:19px;text-align:center;margin-top:6px;color:#FFE558"></div></div>`;
  const html = `
    <div id=wrap class=abs style="left:-90px;top:-160px;width:1260px;height:2240px;transform-origin:50% 50%"><canvas id=cv width=1260 height=2240 style="position:absolute;left:0;top:0"></canvas></div>
    <div id=scrim class=abs style="left:0;right:0;top:0;height:360px;background:linear-gradient(180deg,rgba(5,5,6,.92) 0%,rgba(5,5,6,.65) 45%,rgba(5,5,6,0) 100%)"></div>
    <div id=hdr class=abs style="left:56px;top:92px;right:56px"><div class=mono style="font-size:20px;color:#FFE558">Utah Utes · 2026 starters · hometowns</div><div id=ht class=disp style="font-size:66px;line-height:1;margin-top:6px;text-shadow:0 4px 20px rgba(0,0,0,.8)"></div></div>
    <div id=kw class=abs style="left:0;right:0;top:210px;text-align:center">${['Every', 'Utah starter', 'Which state produces the most?'].map((w, i) => `<div id=kw${i} class="disp${i === 1 ? ' gold' : ''}" style="font-size:${[96, 110, 50][i]}px;line-height:1.04;opacity:0;text-shadow:${i === 1 ? 'none' : '0 8px 30px rgba(0,0,0,.8)'}">${w}</div>`).join('')}</div>
    <div id=live class="abs mono" style="left:0;right:0;top:1120px;text-align:center;font-size:24px;opacity:0"><span style="background:rgba(7,7,7,.85);padding:8px 18px;border-radius:8px"><span style="color:#E5342B">●</span> Rice-Eccles Stadium · Salt Lake City, UT</span></div>
    <div id=vs class=card style="top:1130px"><div class="kick mono" style="text-align:center">CFP quarterfinal · Fiesta Bowl</div>
      <div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:-30px">
        <div id=vsa style="text-align:center;width:360px"><img src="${P[F.dampier].cut}" style="height:250px;display:block;margin:0 auto;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))"><div class=disp style="font-size:54px">Utah</div><div id=vsu class=tag style="font-size:30px;padding:2px 14px 6px;opacity:0">No. 2 · Undefeated</div></div>
        <div id=vsx class="disp gold" style="font-size:120px;line-height:1;margin-bottom:60px">VS</div>
        <div id=vsb style="text-align:center;width:360px;opacity:0"><img src="${MEN.cut}" style="height:250px;display:block;margin:0 auto;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))"><div class=disp style="font-size:54px">Miami</div><div class=mono style="font-size:18px;color:#FFE558;margin-top:6px">The U</div></div></div></div>
    ${sticker('sl_edge', 1500, "RB1's pick: Miami", 66, '#FDFDFD', '#070707', -5)}
    <div id=sl_5 class=slam style="top:1150px"><div class="disp gold" style="font-size:280px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))"><span id=n5>5</span><span style="font-size:120px;-webkit-text-fill-color:#FDFDFD"> / 24</span></div><div class=disp style="font-size:62px;text-shadow:0 6px 24px #000">from Utah</div></div>
    ${bigNum('sl_6', 1150, '6', 'from California')}
    ${duo('duo', 1170)}
    ${bigNum('sl_11', 1130, '11', 'Miami starters from Florida', 280, 50)}
    <div id=dbc class=card style="top:1150px"><div style="display:flex;align-items:center;gap:20px"><div class="disp gold" style="font-size:150px;line-height:1">4</div><div><div class=disp style="font-size:62px;line-height:.95">Utes from Florida</div><div class="mono kick" style="margin-top:8px">3 in the secondary</div></div></div>
      <div style="display:flex;gap:10px;margin-top:12px">${[F.davis, F.chenault, F.evans].map((i, j) => `<div id=db${j} style="flex:1;text-align:center;opacity:0">${ring(P[i].cut, 140)}<div class=disp style="font-size:30px;margin-top:4px">${last(P[i].n)}</div><div class=mono style="font-size:15px;color:#FFE558">${P[i].pos} · ${P[i].city}</div></div>`).join('')}</div>
      <div id=dbt class="tag abs" style="right:-14px;top:-34px;font-size:52px;padding:4px 24px 10px;background:#E5342B;color:#FDFDFD;transform:rotate(-6deg);opacity:0">Covers Miami</div></div>
    <div id=pc class=card style="top:1300px;display:flex;align-items:flex-end;gap:26px;padding-bottom:22px"><div id=pcf style="margin:-90px 0 -22px -14px"></div><div style="flex:1;min-width:0;padding-bottom:8px"><div id=pck class="kick mono"></div><div id=pcn class=disp style="font-size:68px;line-height:.95;margin-top:6px;white-space:nowrap"></div><div id=pcs class=mono style="font-size:21px;margin-top:10px;opacity:.9"></div></div></div>
    <div id=phone class=abs style="left:250px;top:330px;width:580px;height:1031px;border-radius:64px;background:#0b0b0b;border:14px solid #1d1d1f;box-shadow:0 0 0 3px #3a3a3c,0 40px 120px rgba(0,0,0,.85);overflow:hidden;opacity:0">
      <img id=pimg style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:50%;top:14px;width:150px;height:34px;margin-left:-75px;background:#000;border-radius:20px"></div>
      <div id=rwv class=abs style="inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.0) 0 14px,rgba(255,255,255,.18) 14px 17px);opacity:0"></div></div>
    <div id=pin1 class=abs style="left:30px;top:1040px;opacity:0;text-align:center"><img src="${MEN.cut}" style="height:320px;display:block;filter:drop-shadow(0 14px 30px rgba(0,0,0,.8))"><div class=tag style="font-size:32px;padding:2px 16px 6px;margin-top:-30px;position:relative">Miami QB · You</div></div>
    <div id=pin2 class=abs style="right:20px;top:1000px;opacity:0;text-align:center"><img src="${P[F.davis].cut}" style="height:300px;display:block;filter:drop-shadow(0 14px 30px rgba(0,0,0,.8))"><div class=tag style="font-size:28px;padding:2px 14px 6px;margin-top:-30px;position:relative;background:#E5342B;color:#FDFDFD">CB · Florida</div></div>
    <div id=pkd class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><div class=tag style="font-size:110px;padding:6px 44px 16px;background:#E5342B;color:#FDFDFD;transform:rotate(-5deg)">Picked off</div></div>
    <div id=rwt class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><span class=disp style="font-size:96px;color:#FDFDFD;text-shadow:4px 0 0 #E5342B,-4px 0 0 #2BB3E5">◀◀ Rewind</span></div>
    <div id=trd class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><div class=tag style="font-size:100px;padding:6px 44px 16px;transform:rotate(-4deg)">That's the read</div></div>
    <div id=tws class=abs style="left:0;right:0;top:1380px;text-align:center;opacity:0"><div class="disp gold" style="font-size:150px;line-height:1;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))"><span id=twn>0.0</span> SEC</div><div class=disp style="font-size:46px;text-shadow:0 6px 24px #000">One read decides it</div></div>
    <div id=fiq class=abs style="left:0;right:0;top:600px;text-align:center;opacity:0"><div class="disp gold" style="font-size:170px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">Football IQ</div></div>
    <div id=ans class=abs style="left:60px;right:60px;top:1170px;opacity:0">${[['mi', "Miami's map?", '11 FL'], ['ut', "Utah's map?", '9 states']].map(([k, n, v]) => `<div id=an${k} style="display:flex;align-items:center;gap:20px;background:rgba(8,8,8,.92);border-left:10px solid #FDCB29;border-radius:12px;padding:14px 26px;margin-top:18px;opacity:.2"><div class=disp style="flex:1;font-size:62px">${n}</div><div class="disp gold" style="font-size:66px;line-height:1">${v}</div></div>`).join('')}</div>
    <div id=cbox class=abs style="left:60px;right:60px;top:1240px;opacity:0"><div style="display:flex;align-items:center;gap:20px;background:#FDFDFD;border-radius:60px;padding:18px 30px;box-shadow:0 20px 60px rgba(0,0,0,.6)"><div style="width:74px;height:74px;border-radius:50%;background:#FDCB29;display:flex;align-items:center;justify-content:center" class=disp><span style="color:#070707;font-size:30px">YOU</span></div><div id=ctyp class=disp style="flex:1;color:#070707;font-size:64px">&nbsp;</div><div id=csend class=mono style="color:#2B7BE5;font-size:30px;letter-spacing:.05em">POST</div></div>
      <div id=dm style="margin-top:26px;background:rgba(8,8,8,.94);border-top:6px solid #FDCB29;border-radius:10px;padding:20px 28px;display:flex;gap:20px;align-items:center;opacity:0"><div style="font-size:64px">✈</div><div style="flex:1"><div class="mono kick">New message · RB1</div><div class=disp style="font-size:46px;margin-top:4px">playgamr.com/<span class=gold>daily</span></div></div><div id=free class=tag style="font-size:54px;padding:4px 22px 10px;opacity:0;transform:rotate(-6deg)">Free</div></div></div>
    <div id=fol class=abs style="left:0;right:0;top:1300px;text-align:center;opacity:0"><div id=folb class=disp style="display:inline-block;font-size:80px;padding:12px 70px 20px;border-radius:22px;background:#2B7BE5;color:#FDFDFD;box-shadow:0 20px 60px rgba(0,0,0,.7)">Follow</div><div class=disp style="font-size:58px;margin-top:24px;text-shadow:0 4px 20px #000">Which team is <span class=gold>next?</span></div></div>
    <div id=cap><span></span></div>
    <div id=flash class=abs style="inset:0;background:#FDFDFD;opacity:0"></div><img class=abs src="grain.png" style="left:0;top:0">
    <div id=endc class=abs style="inset:0;background:#070707;opacity:0"></div>`;

  await page.evaluate(async ({ atlas, states, D, html }) => {
    document.body.innerHTML = html;
    const $ = id => document.getElementById(id);
    const cl = x => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
    const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eout = x => 1 - Math.pow(1 - x, 3);
    const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    const win = (t, a, b, fi = .15, fo = .15) => t < a || t > b ? 0 : Math.min(cl((t - a) / fi), cl((b - t) / fo));
    const T = D.T, PP = D.P, F = D.F;
    const C = { every: T[3], utah: T[4], which: T[8], most: T[12], undef: T[15], seed: T[17], miami: T[23], fiesta: T[26], think: T[28], edge: T[33], n24: T[34], five: T[38], utahs: T[41], cal: T[42], six: T[45], ariz: T[46], three: T[48],
      qb: T[51], dampier: T[52], blind: T[60], lt: T[62], z: T[64], phoenix: T[68], two: T[69], brothers: T[72], noah: T[73], holladay: T[78], andboth: T[79], punter: T[84], aus: T[90], twist: T[91], florida: T[95], miami2: T[96], n11: T[103],
      uhas: T[108], four: T[110], three2: T[113], secondary: T[119], exact: T[120], cover: T[126], so: T[128], third: T[134], corner: T[138], receiver: T[145], youthrow: T[147], bullet: T[150], picked: T[154], rewind: T[156], watch: T[158],
      thatsread: T[161], one: T[164], twosec: T[167], playoff: T[171], thatswhat: T[175], football: T[179], so2: T[181], miamis: T[188], utahq: T[190], ifyou: T[191], comment: T[202], gamr: T[204], ill: T[206], free: T[214], follow: T[216], end: D.VO_END };
    window.__C = C;
    const RES = [-111.8489, 40.76], GLEN = [-112.2626, 33.5276], MIA = [-80.239, 25.958], UTc = [-111.6, 39.4], CAc = [-119.4, 36.3], PHX = [-112.07, 33.42], HOL = [-111.82, 40.66], VIC = [145.2, -37.4], FLc = [-81.9, 28.2], US = [-98, 37.5], USR = 1450;
    const pll = i => PP[i].ll;
    const GS = C.so - .25, GE = C.so2 - .1;
    const K = [
      [0, ...RES, 160000, 960], [.35, RES[0] - .01, RES[1] + .01, 120000, 960, { e: 'lin' }], [C.which + .2, -111.5, 39.6, 6000, 960, { e: 'o', hop: 0 }], [C.which + 1.3, ...US, USR, 940, { e: 'io' }], [C.undef, -99, 38, USR + 60, 940, { e: 'lin' }],
      [C.miami - .1, -97, 33.5, 1650, 980, { e: 'io' }], [C.n24 - .3, -97.5, 33.8, 1720, 980, { e: 'lin' }],
      [C.five - .1, ...UTc, 7200, 980, { e: 'io' }], [C.cal - .3, UTc[0] + .1, UTc[1], 7800, 980, { e: 'lin' }],
      [C.cal + .4, ...CAc, 4300, 980, { e: 'io' }], [C.ariz - .2, CAc[0] + .2, CAc[1], 4700, 980, { e: 'lin' }],
      [C.ariz + .4, ...PHX, 26000, 1000, { e: 'io' }], [C.two - .3, PHX[0] + .01, PHX[1], 30000, 1000, { e: 'lin' }],
      [C.two + .4, ...HOL, 52000, 1000, { e: 'io' }], [C.andboth - .1, HOL[0] + .01, HOL[1], 58000, 1000, { e: 'lin' }],
      [C.punter, ...VIC, 3000, 1000, { e: 'io' }], [C.aus + .5, VIC[0] - .4, VIC[1], 3300, 1000, { e: 'lin' }],
      [C.florida - .1, ...FLc, 4300, 1000, { e: 'io' }], [C.uhas - .3, FLc[0] + .2, FLc[1], 4700, 1000, { e: 'lin' }],
      [C.uhas + .7, -97, 35.5, 1650, 960, { e: 'io' }], [C.cover, -97.5, 35.5, 1720, 960, { e: 'lin' }],
      [GS + .6, ...US, USR + 100, 900, { e: 'io' }], [C.rewind, -95, 37, USR + 300, 900, { e: 'lin' }], [C.watch, -101, 38, USR - 100, 900, { e: 'io' }], [GE, -98, 37, USR, 900, { e: 'lin' }],
      [C.so2 + .5, -97, 33.5, 1650, 1000, { e: 'io' }], [C.ifyou - .1, -97.5, 33.8, 1720, 1000, { e: 'lin' }],
      [C.ifyou + .6, ...US, USR, 1000, { e: 'io' }], [C.follow, -100, 33, 800, 900, { e: 'io' }], [D.END + .5, -80, 28, 650, 900, { e: 'lin' }]];
    const camAt = t => {
      let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
      const a = K[i], b = K[i + 1], o = b[5] || {};
      const raw = cl((t - a[0]) / (b[0] - a[0])); const u = o.e === 'lin' ? raw : o.e === 'o' ? eout(raw) : eio(raw);
      const p = d3.geoInterpolate([a[1], a[2]], [b[1], b[2]])(u); const dist = d3.geoDistance([a[1], a[2]], [b[1], b[2]]);
      const hop = o.hop != null ? o.hop : (dist > .05 && Math.max(a[3], b[3]) > 3000 ? Math.min(1.4, dist * 2.2) : 0);
      return { lon: p[0], lat: p[1], R: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u) - hop * Math.sin(Math.PI * u)), cy: lerp(a[4], b[4], u) };
    };
    const countries = topojson.feature(atlas, atlas.objects.countries).features.filter(f => f.properties.name !== 'United States of America');
    const st = topojson.feature(states, states.objects.states).features; const stMesh = topojson.mesh(states, states.objects.states, (a, b) => a !== b);
    const SF = n => st.find(f => f.properties.name === n); const UTF = SF('Utah'), CAF = SF('California'), AZF = SF('Arizona'), FLF = SF('Florida');
    const AUS = countries.find(f => f.properties.name === 'Australia');
    const grat = d3.geoGraticule10();
    const cv = $('cv'), ctx = cv.getContext('2d'); const OX = 90, OY = 160;
    const proj = d3.geoOrthographic().clipAngle(90).precision(.3); const path = d3.geoPath(proj, ctx);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
    const stars = [...Array(420)].map(() => [rnd() * 1260, rnd() * 2240, rnd() * 1.6 + .3, rnd()]);
    const load = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
    const IM = {}; for (const p of PP) IM[p.i] = await load(p.cut);
    const MIM = []; for (const p of D.MFL) MIM.push(await load(p.cut)); const JIM = await load(D.JOY.cut), MENIM = await load(D.MEN.cut);
    const UTs = new Set(PP.filter(p => p.st === 'UT').map(p => p.i)), CAs = new Set(PP.filter(p => p.st === 'CA').map(p => p.i)), AZs = new Set(PP.filter(p => p.st === 'AZ').map(p => p.i)), FLs = new Set(PP.filter(p => p.st === 'FL').map(p => p.i));
    const DBs = new Set([F.davis, F.chenault, F.evans]);
    const hookPos = (i, t) => { const j = i;
      const intro = cl((t + .3 - j * .01) / .2);
      const ang = j * 2.39996, rr = 70 + 16 * j; const B = [540 + Math.cos(ang) * rr * 1.15, 960 + Math.sin(ang) * rr * .95, 150];
      const a = j / 24 * 6.2832 + (t - .9) * 1.5; const d = (Math.sin(a) + 1) / 2; const Rg = [540 + Math.cos(a) * 400, 990 + Math.sin(a) * 200, 85 + 90 * d];
      const k1 = eio(cl((t - .85 - j * .012) / .55));
      let x = lerp(B[0], Rg[0], k1), y = lerp(B[1], Rg[1], k1), h = lerp(B[2], Rg[2], k1);
      h *= 1.7 - .7 * back(intro); const ex = 1 - eout(cl((t + .05 - j * .01) / .45)); x = lerp(x, 540 + Math.cos(j * 2.4) * 110, ex); y = lerp(y, 960 + Math.sin(j * 2.4) * 80, ex); h *= 1 - .35 * ex;
      const ub = t >= C.utah - .05 ? 1 + .25 * Math.max(0, 1 - (t - C.utah + .05) / .3) : 1; h *= ub;
      const rot = (((j * 37) % 30) - 15) * (1 - k1) * Math.PI / 180 + Math.sin(t * 3 + j) * .05;
      y += Math.cos(t * 2.1 + j) * 5;
      return [OX + x, OY + y, h, rot, intro, d]; };
    const FL = [];
    FL.push([C.miami - .4, C.fiesta + .5, RES, GLEN, F.dampier, { big: 1 }], [C.miami - .2, C.fiesta + .7, MIA, GLEN, 'MEN', { big: 1 }]);
    PP.filter(p => p.st === 'CA').forEach((p, j) => FL.push([C.six - .2 + j * .08, C.six + 1.1 + j * .08, p.ll, RES, p.i, {}]));
    PP.filter(p => p.st === 'FL').forEach((p, j) => FL.push([C.uhas + .3 + j * .1, C.secondary + j * .08, p.ll, RES, p.i, { big: DBs.has(p.i) ? 1 : 0 }]));
    Object.assign(C, { flights: FL.map(f => f[0]) });
    const setSrc = async (el, src) => { if (el.dataset.src !== src) { el.dataset.src = src; el.src = src; try { await el.decode(); } catch (e) { } } };
    // GAMR clip mapping (verified frames: picked 5.13s, rewind 6.73s, watch 8.27s)
    const CM = [[C.third - .05, 0], [C.receiver, 1.4], [C.youthrow, 1.5], [C.bullet, 3.4], [C.picked - .3, 4.9], [C.picked - .02, 5.14], [C.rewind - .05, 6.6], [C.rewind, 6.76], [C.watch - .03, 8.3], [C.thatsread, 10.8], [C.thatswhat, 13.5]];
    const clipT = t => { if (t <= CM[0][0]) return 0; for (let k = 0; k < CM.length - 1; k++) if (t < CM[k + 1][0]) return lerp(CM[k][1], CM[k + 1][1], (t - CM[k][0]) / (CM[k + 1][0] - CM[k][0])); return CM[CM.length - 1][1]; };
    const ambT = t => t < C.rewind ? t : t < C.watch ? C.rewind - (t - C.rewind) * 3 : C.rewind - (C.watch - C.rewind) * 3 + (t - C.watch);
    const drawPlane = (x, y, ang, s, i, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s / 40, s / 40);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 10;
      ctx.beginPath(); ctx.moveTo(34, 0); ctx.quadraticCurveTo(30, -5, 20, -5); ctx.lineTo(4, -5); ctx.lineTo(-10, -32); ctx.lineTo(-18, -32); ctx.lineTo(-8, -5); ctx.lineTo(-24, -5); ctx.lineTo(-31, -15); ctx.lineTo(-37, -15); ctx.lineTo(-33, 0);
      ctx.lineTo(-37, 15); ctx.lineTo(-31, 15); ctx.lineTo(-24, 5); ctx.lineTo(-8, 5); ctx.lineTo(-18, 32); ctx.lineTo(-10, 32); ctx.lineTo(4, 5); ctx.lineTo(20, 5); ctx.quadraticCurveTo(30, 5, 34, 0); ctx.closePath();
      ctx.fillStyle = '#FDFDFD'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 2.4; ctx.strokeStyle = '#070707'; ctx.stroke();
      ctx.fillStyle = '#FDCB29'; ctx.fillRect(-36, -2, 12, 4); ctx.restore();
      const im = i === 'MEN' ? MENIM : i != null ? IM[i] : null;
      if (im) { const r = s * .62; const fx = x - Math.cos(ang) * s * .1, fy = y - s * 1.05; ctx.save(); ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(fx, fy, r + 4, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#151515'; ctx.fillRect(fx - r, fy - r, 2 * r, 2 * r);
        const sh = im.height * .62; ctx.drawImage(im, im.width / 2 - sh / 2, im.height * .04, sh, sh, fx - r, fy - r, 2 * r, 2 * r); ctx.restore(); }
    };
    const tagAt = (x, y, txt, fsz = 22, bg = 'rgba(7,7,7,.85)', fg = '#FFE558', al = 1) => { ctx.save(); ctx.globalAlpha = al; ctx.font = `600 ${fsz}px M`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(txt).width + 20; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y - fsz * .85, tw, fsz * 1.7, 6); ctx.fill(); ctx.fillStyle = fg; ctx.fillText(txt, x + 10, y + 1); ctx.restore(); };
    window.render = async t => {
      const cam = camAt(t), cpre = camAt(Math.max(0, t - 1 / 30));
      const vel = d3.geoDistance([cam.lon, cam.lat], [cpre.lon, cpre.lat]) * Math.min(cam.R, cpre.R) + Math.abs(Math.log(cam.R / cpre.R)) * 900;
      const HITS = [[.05, 1.2], [C.utah, 1], [C.undef, .9], [C.miami, 1.1], [C.edge, .8], [C.five, 1.3], [C.six, 1.1], [C.phoenix, 1], [C.brothers, .9], [C.aus, 1], [C.florida, 1.3], [C.n11, 1.1], [C.four, 1], [C.cover, 1.1], [C.picked, 1.6], [C.thatsread, 1], [C.twosec, 1.1], [C.football, 1.3], [C.gamr, 1], [C.follow, .8]];
      let shx = 0, shy = 0; for (const [h, a] of HITS) { const d = t - h; if (d >= 0 && d < .35) { const k = (1 - d / .35) * 14 * a; shx += Math.sin(d * 90) * k; shy += Math.cos(d * 77) * k * .7; } }
      document.body.style.transform = `translate(${shx}px,${shy}px)`;
      let fl = 0; for (const h of [C.utah, C.miami, C.five, C.florida, C.picked, C.football, C.gamr]) { const d = t - h + .02; if (d >= 0 && d < .22) fl = Math.max(fl, (1 - d / .22) * .7); } $('flash').style.opacity = fl;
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
      { const ag = win(t, C.andboth, C.twist, .4, .4); if (ag > 0) { ctx.beginPath(); path(AUS); ctx.fillStyle = `rgba(253,203,41,${.4 * ag})`; ctx.fill(); ctx.strokeStyle = `rgba(255,229,88,${ag})`; ctx.lineWidth = 2.5; ctx.stroke(); } }
      const GL = new Map([[UTF, .14 + win(t, C.which - .2, C.which + 1.6, .3, .5) * .25 + win(t, C.n24 + .2, C.cal, .3, .3) * .4 + win(t, C.two + .2, C.andboth, .3, .3) * .3], [CAF, win(t, C.cal - .1, C.ariz, .3, .3) * .45], [AZF, win(t, C.ariz - .1, C.two, .3, .3) * .4 + win(t, C.miami - .2, C.edge + .3, .3, .3) * .3], [FLF, win(t, C.florida - .2, C.cover + .3, .3, .4) * .45 + win(t, C.miamis - .1, C.utahq, .2, .2) * .35]]);
      for (const f of st) { const a = GL.has(f) ? Math.max(.1, GL.get(f)) : .1;
        ctx.beginPath(); path(f); ctx.fillStyle = '#23272e'; ctx.fill(); ctx.fillStyle = `rgba(253,203,41,${a})`; ctx.fill(); }
      ctx.beginPath(); path(stMesh); ctx.strokeStyle = 'rgba(253,253,253,.28)'; ctx.lineWidth = R > 5000 ? 1.8 : 1.1; ctx.stroke();
      if (R < 6000) { const sh = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .2, cx, cy, R); sh.addColorStop(0, 'rgba(255,255,255,.05)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = sh; ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = 'rgba(253,203,41,.45)'; ctx.lineWidth = 2; ctx.stroke(); }
      const vis = p => d3.geoDistance(p, [cam.lon, cam.lat]) < Math.PI / 2 - .02;
      // markers: Rice-Eccles, Fiesta Bowl, Miami
      const mark = (ll, lab, show, labR = 3000) => { if (!vis(ll) || !show) return; const [x, y] = proj(ll); for (let k = 0; k < 3; k++) { const ph = ((t * .8 + k / 3) % 1); ctx.beginPath(); ctx.arc(x, y, 10 + ph * 60, 0, 7); ctx.strokeStyle = `rgba(253,203,41,${(1 - ph) * .7})`; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 3; ctx.stroke(); if (lab && R > labR) tagAt(x + 22, y, lab, 20); };
      mark(RES, R > 30000 && t > 1.2 ? 'RICE-ECCLES STADIUM' : 'SALT LAKE CITY', t < C.n24 || (t > C.uhas && t < C.so2) || t > C.ifyou, 1400);
      mark(GLEN, 'FIESTA BOWL · GLENDALE', (t > C.miami - .3 && t < C.n24) || (t > C.so2 && t < C.ifyou), 1400);
      mark(MIA, 'MIAMI', (t > C.miami - .3 && t < C.n24) || (t > C.so2 && t < C.ifyou), 1400);
      if (t < 1.6 && vis(RES)) { const [x, y] = proj(RES); const fo = 1 - cl((t - .9) / .7);
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * .9); for (let k = 0; k < 18; k++) { ctx.rotate(Math.PI * 2 / 18); const g = ctx.createLinearGradient(0, 0, 1300, 0); g.addColorStop(0, `rgba(255,229,88,${.55 * fo})`); g.addColorStop(1, 'rgba(253,203,41,0)');
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1300, -60 - 30 * Math.sin(k)); ctx.lineTo(1300, 60 + 30 * Math.sin(k)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); } ctx.restore();
        for (const [d, w] of [[0, 14], [.18, 8], [.36, 5]]) { const u = cl((t - d) / .8); if (u <= 0 || u >= 1) continue; ctx.beginPath(); ctx.arc(x, y, 40 + eout(u) * 1100, 0, 7); ctx.strokeStyle = `rgba(253,253,253,${(1 - u) * .8})`; ctx.lineWidth = w; ctx.stroke(); }
        const cg = ctx.createRadialGradient(x, y, 0, x, y, 260); cg.addColorStop(0, `rgba(255,244,176,${.95 * fo})`); cg.addColorStop(1, 'rgba(253,203,41,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, 260, 0, 7); ctx.fill(); }
      const PT = [[C.ariz + .3, C.two, PHX, 'PHOENIX, AZ'], [C.two + .3, C.andboth, HOL, 'HOLLADAY, UT'], [C.punter + .4, C.twist, [145.0, -37.95], 'SANDRINGHAM'], [C.punter + .4, C.twist, D.JOY.ll, 'KYABRAM'], [C.cal + .3, C.ariz, CAc, 'CALIFORNIA']];
      for (const [a, b, ll, tx] of PT) { const o = win(t, a, b, .2, .2); if (o > 0 && vis(ll)) { const [x, y] = proj(ll); tagAt(x + 24, y + 36, tx, 24, '#FDCB29', '#070707', o); } }
      // flights
      const at = (t > GS && t < GE) ? ambT(t) : t;
      const flight = (a, b, u, i, opt, alpha) => {
        const ip = d3.geoInterpolate(a, b); const pa = proj(a), pb = proj(b); const dpx = pa && pb ? Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) : 600;
        const lift = Math.min(opt.big ? 220 : 150, dpx * .3); const n = 50, pts = [];
        const sp = k => { const g = ip(k); if (!vis(g)) return null; const s = proj(g); return [s[0], s[1] - lift * Math.sin(Math.PI * k)]; };
        for (let k = 0; k <= n; k++) pts.push(sp(k / n * u));
        ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
        for (const [w, col, dash] of [[opt.big ? 12 : 8, 'rgba(253,203,41,.22)', 0], [opt.big ? 4 : 3, '#FDCB29', 1]]) { ctx.beginPath(); let pen = false; for (const s of pts) { if (!s) { pen = false; continue; } pen ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); pen = true; }
          ctx.lineWidth = w; ctx.strokeStyle = col; ctx.setLineDash(dash ? [16, 12] : []); ctx.lineDashOffset = -t * 70; ctx.stroke(); }
        ctx.setLineDash([]); ctx.restore();
        const s0 = sp(u), s1 = sp(Math.min(1, u + .01)), sm = sp(Math.max(0, u - .01));
        if (s0 && u < 1) { const q = s1 && u < .99 ? s1 : s0, r = sm || s0; const ang = Math.atan2(q[1] - r[1], q[0] - r[0]); const sz = (opt.big ? 54 : 40) * (1 + .25 * Math.sin(Math.PI * u)); drawPlane(s0[0], s0[1], ang, sz, i, alpha); }
      };
      for (const [t0, t1, a, b, i, opt = {}] of FL) { if (t < t0 || t > t1 + .7) continue; const u = eio(cl((t - t0) / (t1 - t0))); flight(a, b, u, i, opt, 1 - cl((t - t1) / .7)); }
      if (t > GS && t < GE) PP.forEach((p, j) => { if (p.st === 'UT' || p.st === 'VIC') return; const u = ((at * .3 + j * .137) % 1 + 1) % 1; const al = Math.min(1, u * 6, (1 - u) * 6) * .9; flight(p.ll, RES, eio(u), p.i, {}, al); });
      if (t > C.so2 && t < C.ifyou + .2) { const o = win(t, C.so2 + .2, C.ifyou + .2, .3, .3); D.MFL.forEach((p, j) => { const u = ((t * .35 + j * .21) % 1); flight(p.ll, MIA, eio(u), null, {}, Math.min(1, u * 6, (1 - u) * 6) * .5 * o); }); }
      // cutouts
      const h0 = Math.max(54, Math.min(150, 54 + 21 * Math.log2(R / 1450)));
      const feat = new Map(); const FT = [[C.qb - .1, C.two, F.dampier], [C.lt - .1, C.two, F.williams], [C.noah - .1, C.andboth, F.noah], [C.noah + .3, C.andboth, F.jackson], [C.punter, C.twist, F.phillips], [C.three2 - .1, C.cover + .3, F.davis], [C.three2, C.cover + .3, F.chenault], [C.three2 + .1, C.cover + .3, F.evans]];
      for (const [a, b, i] of FT) if (t >= a && t < b) feat.set(i, Math.min(back(cl((t - a) / .4)), cl((b - t) / .3) * .8 + .2));
      const dimSet = t >= C.five - .1 && t < C.cal ? UTs : t >= C.cal && t < C.ariz ? CAs : t >= C.ariz && t < C.two ? AZs : t >= C.florida - .1 && t < C.so ? FLs : null;
      const mapA = (1 - .55 * win(t, GS + .3, GE, .3, .3)) * (1 - win(t, C.follow - .3, D.END + 3, .4, .1) * .8);
      const items = [];
      for (const p of PP) { const im = IM[p.i]; if (!im) continue;
        let a = mapA, sc = 1; if (dimSet && !dimSet.has(p.i)) { a *= .25; sc = .78; } if (feat.has(p.i)) sc = lerp(1, R > 20000 ? 2.0 : 2.5, feat.get(p.i));
        if (FLs.has(p.i)) { const myf = FL.find(f => f[4] === p.i); if (t > myf[0] && t < myf[1] + .3) a *= .35; }
        let h = h0 * sc; const w = h * im.width / im.height; let ax, ay, on = vis(p.ll); if (on) [ax, ay] = proj(p.ll); else { ax = 540 + OX; ay = cy + 2000; }
        items.push({ p, im, a, h, w, ax, ay, x: ax, y: ay, on, f: feat.has(p.i), hi: dimSet ? dimSet.has(p.i) : false, mia: 0 }); }
      // Miami's Florida starters + Joyce (shown in the twist / punter / question scenes)
      const mo = Math.max(win(t, C.miami2 - .1, C.uhas + .2, .3, .3), win(t, C.miamis - .2, C.ifyou, .2, .3) * .8);
      if (mo > 0) D.MFL.forEach((p, j) => { const im = MIM[j]; if (!im) return; const on = vis(p.ll); if (!on) return; const [ax, ay] = proj(p.ll); const h = h0 * .9; items.push({ p: { i: 100 + j, n: p.n }, im, a: mo * cl((t - C.miami2 + .1 - j * .05) / .2 + (t > C.miamis - .2 ? 1 : 0)), h, w: h * im.width / im.height, ax, ay, x: ax, y: ay, on, f: false, hi: true, mia: 1 }); });
      { const o = win(t, C.punter, C.twist, .3, .3); if (o > 0 && JIM && vis(D.JOY.ll)) { const [ax, ay] = proj(D.JOY.ll); const h = h0 * 2.2; items.push({ p: { i: 200, n: D.JOY.n }, im: JIM, a: o, h, w: h * JIM.width / JIM.height, ax, ay, x: ax, y: ay, on: true, f: true, hi: true, mia: 1 }); } }
      const live = items.filter(q => q.on && q.a > .05);
      for (let it = 0; it < 40; it++) for (let m = 0; m < live.length; m++) for (let n = m + 1; n < live.length; n++) { const A = live[m], B = live[n];
        const ra = A.w * .34, rb = B.w * .34; const dx = B.x - A.x, dy = (B.y - B.h * .55) - (A.y - A.h * .55); let d = Math.hypot(dx, dy), ux, uy; if (d < .5) { const g = ((A.p.i * 7 + B.p.i * 13) % 360) * Math.PI / 180; ux = Math.cos(g); uy = Math.sin(g); d = .5; } else { ux = dx / d; uy = dy / d; }
        const ov = ra + rb - d; if (ov <= 0) continue; const wa = A.f ? .1 : B.f ? .9 : (A.hi && !B.hi) ? .2 : (B.hi && !A.hi) ? .8 : .5; A.x -= ux * ov * wa; A.y -= uy * ov * wa; B.x += ux * ov * (1 - wa); B.y += uy * ov * (1 - wa); }
      const PH1 = C.which - .1, ph = i => { if (i >= 100) return 0; if (t < PH1 + i * .03) return 1; return 1 - eio(cl((t - PH1 - i * .03) / .9)); };
      items.sort((A, B) => (A.f - B.f) || (A.hi - B.hi) || (A.y - B.y));
      for (const q of items) {
        let { x, y, h, w, a } = q; const k = ph(q.p.i); let rot = 0;
        if (k > 0) { const [px, py, phh, hr, intro] = hookPos(q.p.i, t); const pw = phh * q.im.width / q.im.height; x = lerp(x, px, k); y = lerp(y, py, k); w = lerp(w, pw, k); h = lerp(h, phh, k); a = lerp(a, intro, k); rot = hr * k; if (!q.on && k < 1) a *= k; }
        else if (!q.on) continue;
        if (a <= .01) continue;
        const bob = Math.sin(t * 2.2 + q.p.i) * 2.5;
        ctx.save(); ctx.globalAlpha = a;
        if (k < 1 && q.on) { ctx.globalAlpha = a * (1 - k); if (Math.hypot(x - q.ax, y - q.ay) > 8) { ctx.beginPath(); ctx.moveTo(q.ax, q.ay); ctx.lineTo(x, y); ctx.strokeStyle = q.mia ? 'rgba(244,115,33,.9)' : 'rgba(253,203,41,.8)'; ctx.lineWidth = 2.5; ctx.stroke(); }
          ctx.beginPath(); ctx.arc(q.ax, q.ay, 6, 0, 7); ctx.fillStyle = q.mia ? '#F47321' : '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = a; }
        ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
        if (rot) { ctx.translate(x, y - h / 2); ctx.rotate(rot); ctx.drawImage(q.im, -w / 2, -h / 2, w, h); } else ctx.drawImage(q.im, x - w / 2, y - h + bob * (1 - k), w, h); ctx.restore();
        if (q.mia && k === 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = '600 15px M'; ctx.textAlign = 'center'; const tw = 52; ctx.fillStyle = '#F47321'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - h - 6, tw, 22, 5); ctx.fill(); ctx.fillStyle = '#070707'; ctx.textBaseline = 'middle'; ctx.fillText('MIA', x, y - h + 5); ctx.restore(); }
        if (q.f && k === 0 && h > 110) { ctx.save(); ctx.globalAlpha = a; ctx.font = `italic 900 ${Math.min(40, h * .16)}px AI`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const nm = q.p.n.replace(/ (Jr\.|Sr\.)$/, '').split(' ').slice(-1)[0].toUpperCase(); const tw = ctx.measureText(nm).width + 30, th = Math.min(52, h * .2);
          ctx.fillStyle = q.mia ? '#F47321' : '#FDCB29'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th * .3, tw, th, 8); ctx.fill(); ctx.fillStyle = '#070707'; ctx.fillText(nm, x, y + th * .2); ctx.restore(); }
      }
      const sp = cl((vel - 25) / 260); const roll = 2.5 * Math.sin(t * .37) + sp * 5 * Math.sin(t * 1.7);
      $('wrap').style.transform = `perspective(1700px) rotateX(${sp * 14 + 3}deg) rotate(${roll}deg) scale(${1.02 + .03 * Math.sin(t * .5) + sp * .07})`;
      $('wrap').style.filter = (vel > 40 ? `blur(${Math.min(2.5, (vel - 40) / 100).toFixed(2)}px) ` : '') + (t > C.rewind && t < C.watch ? 'saturate(.3) hue-rotate(-20deg)' : '');
      // ---- DOM ----
      for (let i = 0; i < 3; i++) { const a = [0, C.utah, C.which][i] - .04; const el = $('kw' + i); const o = win(t, Math.max(0, a), C.undef - .2, .1, .2); el.style.opacity = o; const q = cl((t - a) / .22); el.style.transform = `scale(${o ? 1 + .6 * (1 - eout(q)) : 1}) rotate(${(1 - eout(q)) * (i % 2 ? 8 : -8) + Math.sin(t * 2 + i) * 1.2}deg) translateY(${Math.sin(t * 2.6 + i) * 6}px)`; }
      const slam = (id, a, b, big = 1.8) => { const el = $(id); const o = win(t, a, b, .06, .15); el.style.opacity = o; if (o) el.style.transform = `scale(${1 + (big - 1) * (1 - eout(cl((t - a) / .22)))}) rotate(${(1 - eout(cl((t - a) / .3))) * -4}deg)`; };
      const cnt = (id, n, a, d = .5) => { $(id).textContent = Math.max(1, Math.round(n * eout(cl((t - a) / d)))); };
      $('live').style.opacity = t < 1.3 ? cl(t / .1) * (1 - cl((t - 1.0) / .3)) : 0;
      // VS card
      { const a = C.undef - .1, o = win(t, a, C.n24 - .1, .2, .2); $('vs').style.opacity = o; if (o) { $('vs').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`; const q = cl((t - C.seed + .05) / .2); $('vsu').style.opacity = q; $('vsu').style.transform = `scale(${1 + .8 * (1 - eout(q))})`;
        const qb = cl((t - C.miami + .05) / .3); $('vsb').style.opacity = qb; $('vsb').style.transform = `translateX(${(1 - back(qb)) * 200}px)`; $('vsx').style.transform = `scale(${1 + .5 * (1 - eout(qb)) + .04 * Math.sin(t * 5)})`; } }
      slam('sl_edge', C.think - .05, C.n24 - .1, 1.5);
      slam('sl_5', C.five - .05, C.cal - .1, 2); cnt('n5', 5, C.five - .05, .35);
      slam('sl_6', C.six - .05, C.ariz - .1, 2); cnt('sl_6n', 6, C.six - .05, .35);
      slam('sl_11', C.n11 - .05, C.uhas - .1, 2); cnt('sl_11n', 11, C.n11 - .05, .45);
      // duo cards
      const DU = [[C.qb, C.two - .1, [[PP[F.dampier].cut, C.qb], [PP[F.williams].cut, C.lt]], 'Phoenix, Arizona', 'Dampier <span class=gold>+</span> Williams', 'QB + his blind side'],
        [C.brothers - .1, C.andboth - .1, [[PP[F.noah].cut, C.noah], [PP[F.jackson].cut, C.noah + .35]], 'Holladay, Utah · brothers', 'Noah <span class=gold>+</span> Jackson Bennee', 'TE + DB · Olympus High'],
        [C.punter, C.twist - .1, [[PP[F.phillips].cut, C.punter], [D.JOY.cut, C.punter + .4]], 'Both punters · Victoria, Australia', 'Phillips <span class=gold>vs</span> Joyce', 'Utah: Sandringham · Miami: Kyabram']];
      let du = null; for (const s of DU) if (t >= s[0] && t < s[1]) du = s;
      { const el = $('duo'); if (!du) el.style.opacity = 0; else { if (el.dataset.k != du[0]) { el.dataset.k = du[0]; $('duok').textContent = du[3]; $('duon').innerHTML = du[4]; $('duos').textContent = du[5]; $('duof').innerHTML = du[2].map(([src]) => `<img src="${src}" style="height:220px;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))">`).join(''); }
          const k = cl((t - du[0]) / .3), ko = cl((du[1] - t) / .15); el.style.opacity = Math.min(k * 2, ko); el.style.transform = `translateY(${(1 - back(k)) * 70}px)`;
          [...$('duof').children].forEach((im, j) => { const q = cl((t - du[2][j][1] + .05) / .3); im.style.opacity = q; im.style.transform = `translateY(${(1 - back(q)) * 60}px)`; }); } }
      // DB card
      { const a = C.four - .1, o = win(t, a, C.so - .1, .2, .2); $('dbc').style.opacity = o; if (o) { $('dbc').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`; [0, 1, 2].forEach(j => { const q = cl((t - C.three2 + .1 - j * .12) / .25); $('db' + j).style.opacity = q; $('db' + j).style.transform = `scale(${.6 + .4 * back(q)})`; });
        const q = cl((t - C.cover + .05) / .2); $('dbt').style.opacity = q; $('dbt').style.transform = `rotate(-6deg) scale(${1 + 1 * (1 - eout(q))})`; } }
      // phone
      { const o1 = win(t, GS, GE, .35, .3), o2 = win(t, C.ifyou - .1, C.comment + .2, .3, .3); const o = Math.max(o1, o2); const el = $('phone'); el.style.opacity = o;
        if (o > 0) { const ka = o1 ? cl((t - GS) / .45) : cl((t - C.ifyou + .1) / .45); const pk = o1 ? win(t, C.picked - .05, C.rewind - .05, .12, .25) : 0;
          el.style.transform = `translate(${o1 ? 40 : 0}px,${(1 - back(ka)) * 500}px) rotate(${(1 - eout(ka)) * 8 + Math.sin(t * .9) * .8}deg) scale(${(1 + .12 * pk) * (o1 ? .92 : 1)})`;
          if (o1) await setSrc($('pimg'), D.RI[Math.min(D.RI.length - 1, Math.floor(clipT(t) * 30))]); else await setSrc($('pimg'), D.EC[Math.min(D.EC.length - 1, Math.max(0, Math.floor((t - C.ifyou + .1) * 30)))]);
          $('rwv').style.opacity = t > C.rewind && t < C.watch ? .6 + .3 * Math.sin(t * 40) : 0; $('rwv').style.backgroundPosition = `0 ${t * 300}px`; } }
      { const a = GS + .3, o = win(t, a, C.twosec - .1, .3, .3); $('pin1').style.opacity = o; if (o) $('pin1').style.transform = `translateX(${(1 - back(cl((t - a) / .4))) * -300}px) translateY(${Math.sin(t * 2) * 8}px) rotate(${-4 + Math.sin(t * 1.3) * 2}deg)`; }
      { const a = C.corner - .1, o = win(t, a, C.twosec - .1, .3, .3); $('pin2').style.opacity = o; if (o) $('pin2').style.transform = `translateX(${(1 - back(cl((t - a) / .4))) * 300}px) translateY(${Math.sin(t * 2 + 1) * 8}px) rotate(${4 + Math.sin(t * 1.3) * 2}deg) scale(${t > C.picked - .05 && t < C.rewind ? 1.15 : 1})`; }
      { const a = C.picked - .05, o = win(t, a, C.rewind - .05, .06, .12); $('pkd').style.opacity = o; if (o) $('pkd').style.transform = `scale(${1 + 1.2 * (1 - eout(cl((t - a) / .22)))})`; }
      { const o = win(t, C.rewind - .05, C.watch, .06, .15); $('rwt').style.opacity = o; $('rwt').style.transform = `translateX(${Math.sin(t * 30) * 6}px) skewX(${Math.sin(t * 17) * 4}deg)`; }
      { const a = C.thatsread - .05, o = win(t, a, C.one - .1, .06, .15); $('trd').style.opacity = o; if (o) $('trd').style.transform = `scale(${1 + .9 * (1 - eout(cl((t - a) / .22)))})`; }
      { const a = C.one - .05, o = win(t, a, C.thatswhat - .1, .1, .2); $('tws').style.opacity = o; if (o) { $('tws').style.transform = `scale(${1 + .6 * (1 - eout(cl((t - a) / .25)))})`; $('twn').textContent = (2 * eout(cl((t - C.twosec + .2) / .5))).toFixed(1); } }
      { const a = C.football - .05, o = win(t, a, GE, .08, .2); $('fiq').style.opacity = o; if (o) $('fiq').style.transform = `scale(${1 + 1.2 * (1 - eout(cl((t - a) / .25))) + .03 * Math.sin(t * 4)}) rotate(-4deg)`; }
      // question
      { const a = C.so2 + .2, o = win(t, a, C.ifyou - .15, .25, .2); $('ans').style.opacity = o; if (o) { $('ans').style.transform = `translateY(${(1 - eout(cl((t - a) / .3))) * 60}px)`;
        [['mi', C.miamis - .1], ['ut', C.utahq - .1]].forEach(([k, s]) => { const q = cl((t - s) / .2); $('an' + k).style.opacity = .2 + .8 * q; $('an' + k).style.transform = `scale(${1 + .08 * Math.sin(Math.min(1, q) * Math.PI)})`; }); } }
      // comment + DM
      { const a = C.comment - .15, o = win(t, a, C.follow - .15, .2, .2); $('cbox').style.opacity = o; if (o) { $('cbox').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 80}px)`;
        const n = Math.max(0, Math.min(4, Math.floor((t - C.comment) / .1) + 1)); const txt = 'GAMR'.slice(0, n); if ($('ctyp').dataset.k !== txt) { $('ctyp').dataset.k = txt; $('ctyp').innerHTML = txt ? txt + (n < 4 ? '|' : '') : '<span style="color:#999;font-size:44px">Add a comment…</span>'; }
        $('csend').style.transform = `scale(${t > C.gamr + .35 && t < C.gamr + .6 ? 1.3 : 1})`;
        const dq = cl((t - C.ill + .05) / .3); $('dm').style.opacity = dq; $('dm').style.transform = `translateY(${(1 - back(dq)) * 60}px)`;
        const fq = cl((t - C.free + .05) / .2); $('free').style.opacity = fq; $('free').style.transform = `rotate(-6deg) scale(${1 + 1 * (1 - eout(fq))})`; } }
      { const a = C.follow - .1, o = win(t, a, D.END, .2, .3); $('fol').style.opacity = o; if (o) { $('fol').style.transform = `scale(${.8 + .2 * back(cl((t - a) / .3))})`; const pr = t > C.follow + .45;
        $('folb').style.background = pr ? '#2a2a2c' : '#2B7BE5'; $('folb').textContent = pr ? 'Following ✓' : 'Follow'; $('folb').style.transform = `scale(${t > C.follow + .35 && t < C.follow + .5 ? .9 : 1})`; } }
      // header
      const HD = [[-1, ''], [C.undef - .1, '<span class=gold>Undefeated</span> Utah'], [C.miami - .1, 'Utah <span class=gold>vs</span> Miami'], [C.n24 - .1, '24 <span class=gold>starters</span>'], [C.cal - .1, '<span class=gold>California</span> leads'], [C.ariz - .1, 'Arizona <span class=gold>3</span>'],
        [C.two - .1, 'The <span class=gold>brothers</span>'], [C.andboth - .1, 'Down <span class=gold>under</span>'], [C.twist - .1, 'The <span class=gold>twist</span>'], [C.so, 'Your <span class=gold>rep</span>'], [C.so2, 'Whose <span class=gold>map?</span>'], [C.ifyou, 'Train your <span class=gold>IQ</span>']];
      let H = HD[0]; for (const h of HD) if (t >= h[0]) H = h;
      if ($('ht').dataset.k !== H[1]) { $('ht').innerHTML = H[1]; $('ht').dataset.k = H[1]; }
      { const q = cl((t - H[0]) / .25); $('ht').style.opacity = q; $('ht').style.transform = `translateX(${(1 - eout(q)) * -60}px)`; $('hdr').style.opacity = t < C.undef - .2 ? 0 : 1; $('scrim').style.opacity = t < C.undef - .2 ? .5 : 1; }
      document.querySelectorAll('.gold').forEach((g, i) => g.style.backgroundPosition = `${(100 - ((t * 38 + i * 17) % 160))}% 0`);
      const c = t < D.END ? D.caps.find(c => t >= c.s && t < c.e) : null; const spn = document.querySelector('#cap span');
      if (c) { if (spn.dataset.k !== c.html) { spn.innerHTML = c.html; spn.dataset.k = c.html; } spn.style.display = ''; spn.style.transform = `scale(${.85 + .15 * eout(cl((t - c.s) / .1))})`; } else spn.style.display = 'none';
      $('endc').style.opacity = cl((t - C.end - .8) / .5);
    };
  }, { atlas, states, D: DATA, html });

  const V = R + '/video'; fs.mkdirSync(V + '/stills', { recursive: true });
  if (process.env.STILLS) { for (const t of process.env.STILLS.split(',').map(Number)) { await page.evaluate(t => window.render(t), t); await page.screenshot({ path: `${V}/stills/t${t.toFixed(2)}.png` }); }
    fs.writeFileSync(V + '/cues.json', JSON.stringify(await page.evaluate(() => window.__C), null, 1)); await browser.close(); return; }
  const NF = Math.round(END * FPS), out = process.argv[3] || V + '/picture.mp4';
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < NF; f++) { await page.evaluate(t => window.render(t), f / FPS); const b = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${NF} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); console.log('done', out);
})().catch(e => { console.error(e); process.exit(1); });
