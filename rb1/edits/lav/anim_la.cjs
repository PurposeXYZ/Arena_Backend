// RB1 — "I mapped out every NFL player born in Louisiana" — cutout faces + planes, flying globe.
// usage: node anim_la.cjs <scratchpad> [out.mp4]   STILLS=1,2 for stills
const { chromium } = require('playwright');
const fs = require('fs'), { spawn } = require('child_process');
const S = process.argv[2], R = S + '/lav', SRC = S + '/assets/src';
const FPS = 30;
const AUD = process.env.AUD || R + '/audio';
const W = JSON.parse(fs.readFileSync(AUD + '/words_vo.json')).map(x => ({ w: x.w, s: x.s, e: x.e }));
const VO_END = W[W.length - 1].e, END = VO_END + 1.5;
const atlas = JSON.parse(fs.readFileSync(S + '/iv/node/node_modules/world-atlas/countries-50m.json'));
const states = JSON.parse(fs.readFileSync(SRC + '/states.json'));
const counties = JSON.parse(fs.readFileSync(S + '/vav/assets/geo/counties.json'));

const chk = { 4: 'NFL', 8: 'Louisiana', 19: '90', 22: '30', 25: '32', 27: 'New', 31: '24', 32: 'Baton', 34: '20', 37: 'north', 38: 'Monroe', 43: 'Will', 48: 'Plat', 50: '6', 54: 'four', 63: 'wide', 65: '23', 68: 'Jamar', 73: 'Justin', 77: 'C', 80: 'Opelousas', 81: 'Three', 93: 'couple', 98: 'And', 103: 'Malik', 105: 'Lafayette', 106: 'Brian', 109: 'Walker', 110: 'Devonta', 112: 'Amy', 115: 'Saints', 117: 'three', 121: 'Louisiana', 132: 'throw', 140: 'Dak', 143: 'Garrett', 149: '15', 152: 'so', 158: 'third', 163: 'quarterback', 164: 'you', 167: 'bullet', 171: 'picked', 173: 'rewind', 175: 'watch', 178: 'that', 182: 'football', 186: 'and', 194: 'map', 196: 'everybody', 198: 'so', 205: 'New', 208: 'Baton', 210: 'If', 220: 'comment', 221: 'Gamer', 223: 'I', 232: 'free', 234: 'follow', 244: 'next' };
const MAP = fs.existsSync(AUD + '/old2new.json') ? JSON.parse(fs.readFileSync(AUD + '/old2new.json')) : null; const ix = k => MAP ? MAP[k] : +k; const NOLD = MAP ? Object.keys(MAP).length : W.length;
if (MAP) { delete chk[158]; chk[48] = 'Pla'; chk[80] = 'Op'; }
for (const k in chk) if (!W[ix(k)].w.replace(/[^A-Za-z0-9]/g, '').toLowerCase().startsWith(chk[k].toLowerCase())) throw new Error('word ' + k + ' = ' + W[ix(k)].w);

// ---- captions ----
const FIXI = { 48: 'Plaquemine,', 50: '6,000', 51: '', 68: "Ja'Marr", 77: 'CeeDee', 78: '', 104: 'Nabers,', 110: 'DeVonta', 112: 'Amite.', 118: 'Louisiana-born', 119: '', 144: 'Nussmeier.', 75: 'St. Rose.', 76: '', 145: 'They', 151: 'apart.', 152: 'So', 157: 'pocket.', 158: 'Third', 160: 'eight.', 161: "You're", 163: 'quarterback.', 164: 'You', 170: 'two.', 171: 'Picked', 172: 'off.', 173: 'Rewind', 174: 'it.', 175: 'Watch', 177: 'one.', 178: "That's", 180: 'read.', 181: "That's", 183: 'IQ,', 185: 'guy.', 186: 'And', 197: 'else.', 198: 'So', 204: 'it?', 205: 'New', 221: 'GAMR,', 232: 'free,', 234: 'follow,' };
const FIX0 = { ...FIXI, 80: 'Opelousas.', 79: 'Lamb,' }; if (MAP) { delete FIX0[145]; delete FIX0[159]; delete FIX0[160]; FIX0[158] = 'Third and eight.'; }
const FIXN = {}; for (const k in FIX0) FIXN[ix(k)] = FIX0[k];
let words = W.map((w, i) => ({ ...w, i, w: i in FIXN ? FIXN[i] : w.w })).filter(w => w.w);
const KEY = new Set(['LOUISIANA', 'NFL', 'ORLEANS', 'ROUGE', 'NORTH', 'MONROE', 'CAMPBELL', 'PLAQUEMINE', 'RECEIVERS', 'HARVEY', 'ROSE', 'OPELOUSAS', 'HOURS', 'LAFAYETTE', 'WALKER', 'AMITE', 'SAINTS', 'THROW', 'QUARTERBACKS', 'MINUTES', 'POCKET', 'BULLET', 'PICKED', 'REWIND', 'READ', 'IQ', 'MAP', 'GAMR', 'FREE', 'FOLLOW', 'NEXT', 'CATCH', 'MOST', 'QUARTERBACK']);
const chunks = []; let cur = [];
words.forEach((w, i) => { cur.push(w); const p = /[,.?]$/.test(w.w); const gap = words[i + 1] && words[i + 1].s - w.e > .3;
  if (cur.length >= 3 || p || gap || i === words.length - 1) { chunks.push(cur); cur = []; } });
const caps = chunks.map((c, i) => { const toks = c.map(w => w.w.replace(/[,?]$/, '').replace(/\.$/, '').toUpperCase());
  let k = toks.findIndex(x => /\d/.test(x)); if (k < 0) k = toks.findIndex(x => KEY.has(x.replace(/[^A-Z']/g, '').replace(/-BORN$/, '')));
  const nx = chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + .5;
  return { s: Math.max(0, c[0].s - .04), e: Math.min(nx - .02, c[c.length - 1].e + .45), html: toks.map((x, j) => j === k ? `<b>${x}</b>` : x).join(' ') }; });
const ts = x => `${String(Math.floor(x / 3600)).padStart(2, 0)}:${String(Math.floor(x % 3600 / 60)).padStart(2, 0)}:${String(Math.floor(x % 60)).padStart(2, 0)},${String(Math.round(x % 1 * 1000) % 1000).padStart(3, 0)}`;
fs.writeFileSync(R + '/captions.srt', caps.map((c, i) => `${i + 1}\n${ts(c.s)} --> ${ts(c.e)}\n${c.html.replace(/<\/?b>/g, '')}\n`).join('\n'));

// ---- data ----
const TEAMS = { 'Arizona Cardinals': ['ARI', -112.263, 33.528], 'Atlanta Falcons': ['ATL', -84.401, 33.755], 'Baltimore Ravens': ['BAL', -76.623, 39.278], 'Buffalo Bills': ['BUF', -78.787, 42.774], 'Carolina Panthers': ['CAR', -80.853, 35.226],
  'Chicago Bears': ['CHI', -87.617, 41.862], 'Cincinnati Bengals': ['CIN', -84.516, 39.095], 'Cleveland Browns': ['CLE', -81.7, 41.506], 'Dallas Cowboys': ['DAL', -97.093, 32.748], 'Denver Broncos': ['DEN', -105.02, 39.744], 'Detroit Lions': ['DET', -83.046, 42.34],
  'Green Bay Packers': ['GB', -88.062, 44.501], 'Houston Texans': ['HOU', -95.411, 29.685], 'Indianapolis Colts': ['IND', -86.164, 39.76], 'Jacksonville Jaguars': ['JAX', -81.637, 30.324], 'Kansas City Chiefs': ['KC', -94.484, 39.049], 'Las Vegas Raiders': ['LV', -115.184, 36.091],
  'Los Angeles Chargers': ['LAC', -118.339, 33.953], 'Miami Dolphins': ['MIA', -80.239, 25.958], 'Minnesota Vikings': ['MIN', -93.258, 44.974], 'New England Patriots': ['NE', -71.264, 42.091], 'New Orleans Saints': ['NO', -90.081, 29.951], 'New York Giants': ['NYG', -74.074, 40.814],
  'New York Jets': ['NYJ', -74.074, 40.814], 'Philadelphia Eagles': ['PHI', -75.168, 39.901], 'Pittsburgh Steelers': ['PIT', -80.016, 40.447], 'San Francisco 49ers': ['SF', -121.97, 37.403], 'Seattle Seahawks': ['SEA', -122.332, 47.595], 'Tennessee Titans': ['TEN', -86.771, 36.166], 'Washington Commanders': ['WAS', -76.864, 38.908] };
const P = JSON.parse(fs.readFileSync(R + '/data/players.json')).map((p, i) => ({ i, n: p.n, id: p.id, pos: p.pos, team: p.team, city: p.city, r: p.region, ll: p.ll, cut: `assets/cut/${p.id}.png` }));
const cnt = f => P.filter(f).length;
if (P.length !== 90 || cnt(p => p.r.startsWith('New Orleans')) !== 24 || cnt(p => p.r.startsWith('Baton')) !== 20 || cnt(p => p.city === 'Monroe') !== 5 || cnt(p => p.city === 'Plaquemine') !== 4 || cnt(p => p.pos === 'WR') !== 23 || cnt(p => p.team.includes('Saints')) !== 3 || new Set(P.map(p => p.team)).size !== 30) throw new Error('data');
for (const p of P) if (!TEAMS[p.team]) throw new Error('team ' + p.team);
const by = n => { const p = P.find(p => p.n.startsWith(n)); if (!p) throw new Error('no ' + n); return p.i; };
const F = { campbell: by('Will Campbell'), chase: by("Ja'Marr"), jeff: by('Justin Jefferson'), lamb: by('CeeDee'), nabers: by('Malik Nabers'), btj: by('Brian Thomas'), devonta: by('DeVonta'), dak: by('Dak'), nuss: by('Garrett') };
const GR = { monroe: P.filter(p => p.city === 'Monroe').map(p => p.i).sort((a, b) => (b === F.campbell) - (a === F.campbell)), plaq: P.filter(p => p.city === 'Plaquemine').map(p => p.i), saints: P.filter(p => p.team.includes('Saints')).map(p => p.i) };
const TEAMLIST = [...new Set(P.map(p => p.team))].map(t => ({ t, ab: TEAMS[t][0], ll: [TEAMS[t][1], TEAMS[t][2]], rep: P.find(p => p.team === t).i }));
const RI = fs.readdirSync(R + '/assets/gamr/ri').sort().map(f => 'assets/gamr/ri/' + f), EC = fs.readdirSync(R + '/assets/gamr/end').sort().map(f => 'assets/gamr/end/' + f);
const DATA = { P, F, GR, TEAMLIST, caps, VO_END, END, T: Object.fromEntries([...Array(NOLD).keys()].map(i => [i, W[ix(i)].s])), E: Object.fromEntries([...Array(NOLD).keys()].map(i => [i, W[ix(i)].e])), RI, EC };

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
const bigNum = (id, top, num, lab, fs = 280) => `<div id=${id} class=slam style="top:${top}px"><div id=${id}n class="disp gold" style="font-size:${fs}px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">${num}</div><div class=disp style="font-size:62px;text-shadow:0 6px 24px #000">${lab}</div></div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync(R + '/anim.html', `<!doctype html><meta charset=utf-8><style>${CSS}</style><body></body>`);
  await page.goto('file://' + R + '/anim.html');
  await page.addScriptTag({ path: SRC + '/node_modules/d3/dist/d3.min.js' });
  await page.addScriptTag({ path: SRC + '/node_modules/topojson-client/dist/topojson-client.min.js' });
  const ring = (i, s) => `<img class=ring src="${P[i].cut}" style="width:${s}px;height:${s}px">`;
  const last = i => P[i].n.replace(/ (Jr\.|Sr\.)$/, '').split(' ').slice(-1)[0];
  const html = `
    <div id=wrap class=abs style="left:-90px;top:-160px;width:1260px;height:2240px;transform-origin:50% 50%"><canvas id=cv width=1260 height=2240 style="position:absolute;left:0;top:0"></canvas></div>
    <div id=scrim class=abs style="left:0;right:0;top:0;height:360px;background:linear-gradient(180deg,rgba(5,5,6,.92) 0%,rgba(5,5,6,.65) 45%,rgba(5,5,6,0) 100%)"></div>
    <div id=hdr class=abs style="left:56px;top:92px;right:56px"><div class=mono style="font-size:20px;color:#FFE558">Born in Louisiana · active NFL players</div><div id=ht class=disp style="font-size:66px;line-height:1;margin-top:6px;text-shadow:0 4px 20px rgba(0,0,0,.8)"></div></div>
    <div id=kw class=abs style="left:0;right:0;top:200px;text-align:center">${['Every NFL player', 'born in Louisiana', 'Which part produces the most?'].map((w, i) => `<div id=kw${i} class="disp${i === 1 ? ' gold' : ''}" style="font-size:${[92, 104, 50][i]}px;line-height:1.04;opacity:0;text-shadow:${i === 1 ? 'none' : '0 8px 30px rgba(0,0,0,.8)'}">${w}</div>`).join('')}</div>
    <div id=live class="abs mono" style="left:0;right:0;top:1120px;text-align:center;font-size:24px;opacity:0"><span style="background:rgba(7,7,7,.85);padding:8px 18px;border-radius:8px"><span style="color:#E5342B">●</span> Caesars Superdome · New Orleans, LA</span></div>
    ${bigNum('sl_90', 1150, '90', 'NFL players', 300)}
    <div id=sl_30 class=slam style="top:1150px"><div class="disp gold" style="font-size:230px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))"><span id=n30>30</span><span style="font-size:110px;color:#FDFDFD;-webkit-text-fill-color:#FDFDFD"> / 32</span></div><div class=disp style="font-size:62px;text-shadow:0 6px 24px #000">NFL teams</div></div>
    ${bigNum('sl_24', 1180, '24', 'New Orleans metro')}
    ${bigNum('sl_20', 1180, '20', 'Baton Rouge area')}
    ${sticker('sl_north', 1180, 'Look north ↑', 84)}
    <div id=grm class=card style="top:1180px"><div class="kick mono">Monroe, LA · <span class=gold style="font-size:30px">5</span> NFL players</div>
      <div style="display:flex;gap:14px;margin-top:14px;align-items:flex-end">${GR.monroe.map((i, j) => `<div id=gm${j} style="flex:${j ? 1 : 1.6};text-align:center;opacity:0">${ring(i, j ? 120 : 200)}<div class=disp style="font-size:${j ? 24 : 34}px;margin-top:4px">${last(i)}</div>${j ? '' : '<div class="mono kick" style="font-size:16px">OT · No. 4 pick · Patriots</div>'}</div>`).join('')}</div></div>
    <div id=grp class=card style="top:1150px"><div style="display:flex;align-items:center;gap:22px"><div><div class="kick mono">Plaquemine, LA</div><div class=disp style="font-size:66px;line-height:1">Pop. <span class=gold>~6,000</span></div></div><div id=gp4 class=tag style="margin-left:auto;font-size:64px;padding:4px 24px 10px;transform:rotate(-5deg);opacity:0">4 NFL players</div></div>
      <div style="display:flex;gap:10px;margin-top:16px">${GR.plaq.map((i, j) => `<div id=gq${j} style="flex:1;text-align:center;opacity:0">${ring(i, 150)}<div class=disp style="font-size:28px;margin-top:4px">${last(i)}</div><div class=mono style="font-size:15px;color:#FFE558">${P[i].pos} · ${TEAMS[P[i].team][0]}</div></div>`).join('')}</div></div>
    ${bigNum('sl_23', 1150, '23', 'wide receivers')}
    <div id=pc class=card style="top:1300px;display:flex;align-items:flex-end;gap:26px;padding-bottom:22px"><div id=pcf style="margin:-90px 0 -22px -14px"></div><div style="flex:1;min-width:0;padding-bottom:8px"><div id=pck class="kick mono"></div><div id=pcn class=disp style="font-size:68px;line-height:.95;margin-top:6px;white-space:nowrap"></div><div id=pcs class=mono style="font-size:21px;margin-top:10px;opacity:.9"></div></div></div>
    <div id=tri class=card style="top:1180px"><div class="kick mono">Born a couple hours apart</div><div style="display:flex;justify-content:space-around;margin-top:10px">${[F.chase, F.jeff, F.lamb].map((i, j) => `<div id=tr${j} style="text-align:center;opacity:0">${ring(i, 190)}<div class=disp style="font-size:36px;margin-top:4px">${last(i)}</div><div class=mono style="font-size:16px;color:#FFE558">${P[i].city}</div></div>`).join('')}</div></div>
    ${sticker('sl_stop', 1200, "It doesn't stop", 80, '#FDFDFD', '#070707', -4)}
    <div id=sts class=card style="top:1150px"><div style="display:flex;align-items:center;gap:20px"><div class="disp gold" style="font-size:170px;line-height:1">3</div><div><div class=disp style="font-size:64px;line-height:.95">New Orleans Saints</div><div class="mono kick" style="margin-top:8px">Louisiana-born · on the roster</div></div></div>
      <div style="display:flex;gap:10px;margin-top:12px">${GR.saints.map((i, j) => `<div id=ss${j} style="flex:1;text-align:center;opacity:0">${ring(i, 140)}<div class=disp style="font-size:28px;margin-top:4px">${last(i)}</div><div class=mono style="font-size:15px;color:#FFE558">${P[i].pos} · ${P[i].city}</div></div>`).join('')}</div></div>
    <div id=sl_only class=slam style="top:1040px"><div class=tag style="font-size:70px;padding:4px 30px 12px;background:#E5342B;color:#FDFDFD;transform:rotate(-4deg)">Only 3 of 90</div></div>
    <div id=cth class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><div class=disp style="font-size:96px;line-height:1;text-shadow:0 8px 30px #000"><span id=cth1>They <span class=gold>catch</span> it</span></div><div id=cth2 class=disp style="font-size:96px;line-height:1.05;text-shadow:0 8px 30px #000;opacity:0">Who <span class=gold>throws</span> it?</div></div>
    <div id=qb class=card style="top:1130px"><div class="kick mono">The state's only 2 QBs</div><div style="display:flex;justify-content:space-around;align-items:flex-end;margin-top:-10px">${[F.dak, F.nuss].map((i, j) => `<div id=qb${j} style="text-align:center;opacity:0"><img src="${P[i].cut}" style="height:260px;display:block;margin:0 auto;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))"><div class=disp style="font-size:44px">${last(i)}</div><div class=mono style="font-size:17px;color:#FFE558">${P[i].city} · ${TEAMS[P[i].team][0]}</div></div>`).join('')}</div>
      <div id=q15 class="tag abs" style="left:50%;top:150px;margin-left:-120px;font-size:58px;padding:4px 24px 10px;transform:rotate(-5deg);opacity:0">15 min</div></div>
    <div id=phone class=abs style="left:250px;top:330px;width:580px;height:1031px;border-radius:64px;background:#0b0b0b;border:14px solid #1d1d1f;box-shadow:0 0 0 3px #3a3a3c,0 40px 120px rgba(0,0,0,.85);overflow:hidden;opacity:0">
      <img id=pimg style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;left:50%;top:14px;width:150px;height:34px;margin-left:-75px;background:#000;border-radius:20px"></div>
      <div id=rwv class=abs style="inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.0) 0 14px,rgba(255,255,255,.18) 14px 17px);opacity:0"></div></div>
    <div id=pin1 class=abs style="left:40px;top:1050px;opacity:0;text-align:center"><img src="${P[F.dak].cut}" style="height:330px;display:block;filter:drop-shadow(0 14px 30px rgba(0,0,0,.8))"><div class=tag style="font-size:34px;padding:2px 16px 6px;margin-top:-30px;position:relative">QB · YOU</div></div>
    <div id=pkd class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><div class=tag style="font-size:110px;padding:6px 44px 16px;background:#E5342B;color:#FDFDFD;transform:rotate(-5deg)">Picked off</div></div>
    <div id=rwt class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><span class=disp style="font-size:96px;color:#FDFDFD;text-shadow:4px 0 0 #E5342B,-4px 0 0 #2BB3E5">◀◀ Rewind</span></div>
    <div id=trd class=abs style="left:0;right:0;top:1400px;text-align:center;opacity:0"><div class=tag style="font-size:100px;padding:6px 44px 16px;transform:rotate(-4deg)">That's the read</div></div>
    <div id=fiq class=abs style="left:0;right:0;top:600px;text-align:center;opacity:0"><div class="disp gold" style="font-size:170px;line-height:.9;filter:drop-shadow(0 12px 40px rgba(0,0,0,.9))">Football IQ</div></div>
    <div id=ans class=abs style="left:60px;right:60px;top:1170px;opacity:0">${[['no', 'New Orleans?', 24], ['br', 'Baton Rouge?', 20]].map(([k, n, v]) => `<div id=an${k} style="display:flex;align-items:center;gap:20px;background:rgba(8,8,8,.92);border-left:10px solid #FDCB29;border-radius:12px;padding:14px 26px;margin-top:18px;opacity:.2"><div class=disp style="flex:1;font-size:62px">${n}</div><div class="disp gold" style="font-size:100px;line-height:1">${v}</div></div>`).join('')}</div>
    <div id=cbox class=abs style="left:60px;right:60px;top:1240px;opacity:0"><div style="display:flex;align-items:center;gap:20px;background:#FDFDFD;border-radius:60px;padding:18px 30px;box-shadow:0 20px 60px rgba(0,0,0,.6)"><div style="width:74px;height:74px;border-radius:50%;background:#FDCB29;display:flex;align-items:center;justify-content:center" class=disp><span style="color:#070707;font-size:30px">YOU</span></div><div id=ctyp class=disp style="flex:1;color:#070707;font-size:64px">&nbsp;</div><div id=csend class=mono style="color:#2B7BE5;font-size:30px;letter-spacing:.05em">POST</div></div>
      <div id=dm style="margin-top:26px;background:rgba(8,8,8,.94);border-top:6px solid #FDCB29;border-radius:10px;padding:20px 28px;display:flex;gap:20px;align-items:center;opacity:0"><div style="font-size:64px">✈</div><div style="flex:1"><div class="mono kick">New message · RB1</div><div class=disp style="font-size:46px;margin-top:4px">playgamr.com/<span class=gold>daily</span></div></div><div id=free class=tag style="font-size:54px;padding:4px 22px 10px;opacity:0;transform:rotate(-6deg)">Free</div></div></div>
    <div id=fol class=abs style="left:0;right:0;top:1300px;text-align:center;opacity:0"><div id=folb class=disp style="display:inline-block;font-size:80px;padding:12px 70px 20px;border-radius:22px;background:#2B7BE5;color:#FDFDFD;box-shadow:0 20px 60px rgba(0,0,0,.7)">Follow</div><div class=disp style="font-size:58px;margin-top:24px;text-shadow:0 4px 20px #000">Which state is <span class=gold>next?</span></div></div>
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
    const T = D.T, E = D.E, PP = D.P, F = D.F, N = PP.length;
    const C = { nfl: T[4], la: T[8], to: T[9], most: T[18], n90: T[19], on: T[21], n30: T[22], no: T[27], n24: T[31], br: T[32], n20: T[34], but: T[35], north: T[37], monroe: T[38], five: T[41], will: T[43],
      but2: T[45], plaq: T[48], about: T[49], six: T[50], four: T[54], but3: T[57], builds: T[62], wide: T[63], n23: T[65], chase: T[68], harvey: T[72], jeff: T[73], rose: T[75], lamb: T[77], opel: T[80], three: T[81], all: T[89], couple: T[93],
      andit: T[98], malik: T[103], laf: T[105], brian: T[106], walker: T[109], devonta: T[110], amite: T[112], but4: T[113], saints: T[115], only: T[116], three2: T[117], lamakes: T[121], catch: T[126], butsb: T[128], throw: T[132], and2: T[134], two: T[138],
      dak: T[140], garrett: T[143], they: T[145], n15: T[149], so: T[152], third: T[158], qb2: T[163], youthrow: T[164], bullet: T[167], picked: T[171], rewind: T[173], watch: T[175], thatsread: T[178], football: T[182], iq: T[183],
      andthats: T[186], guys: T[191], map: T[194], everybody: T[196], so2: T[198], no2: T[205], br2: T[208], ifyou: T[210], comment: T[220], gamr: T[221], ill: T[223], free: T[232], follow: T[234], end: D.VO_END };
    window.__C = C;
    const DOME = [-90.0812, 29.9511], LA = [-91.95, 31.05], LAR = 11500, US = [-95, 37.2], USR = 1450;
    const pll = i => PP[i].ll;
    const GS = C.so - .25, GE = C.andthats - .1;           // GAMR phone window
    const NOc = [-90.15, 30.0], BRc = [-91.1, 30.48], MONc = [-92.12, 32.51], PLQ = [-91.234, 30.289];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // ---- camera: [t, lon, lat, R, cy, {e, hop}] ----
    const K = [
      [0, ...DOME, 160000, 960], [.35, DOME[0] - .01, DOME[1] + .01, 120000, 960, { e: 'lin' }], [C.la + .2, ...LA, LAR * .8, 960, { e: 'o', hop: 0 }], [C.n90 - .2, LA[0], LA[1] - .1, LAR, 960, { e: 'lin' }],
      [C.on + .5, ...US, USR, 900, { e: 'io' }], [C.no - .4, -94.5, 37, USR + 60, 900, { e: 'lin' }],
      [C.no + .5, ...NOc, 52000, 1000, { e: 'io' }], [C.br - .3, NOc[0] - .03, NOc[1], 56000, 1000, { e: 'lin' }], [C.br + .4, ...BRc, 50000, 1000, { e: 'io', hop: 0 }], [C.but, BRc[0] + .02, BRc[1], 54000, 1000, { e: 'lin' }],
      [C.north + .5, ...LA, LAR, 960, { e: 'io' }], [C.monroe + .3, ...MONc, 65000, 980, { e: 'io' }], [C.but2 - .1, MONc[0] + .01, MONc[1], 72000, 980, { e: 'lin' }],
      [C.plaq + .2, ...PLQ, 110000, 980, { e: 'io' }], [C.but3 - .1, PLQ[0] + .01, PLQ[1] - .005, 125000, 980, { e: 'lin' }],
      [C.wide, ...LA, LAR, 960, { e: 'io' }], [C.chase - .1, LA[0] + .2, LA[1], LAR + 600, 960, { e: 'lin' }],
      [C.harvey - .2, ...pll(F.chase), 70000, 1000, { e: 'io' }], [C.jeff - .1, pll(F.chase)[0] + .01, pll(F.chase)[1], 76000, 1000, { e: 'lin' }],
      [C.rose - .2, ...pll(F.jeff), 70000, 1000, { e: 'io', hop: .4 }], [C.lamb - .1, pll(F.jeff)[0] + .01, pll(F.jeff)[1], 76000, 1000, { e: 'lin' }],
      [C.opel - .1, ...pll(F.lamb), 60000, 1000, { e: 'io', hop: .8 }], [C.three - .1, pll(F.lamb)[0] + .01, pll(F.lamb)[1], 64000, 1000, { e: 'lin' }],
      [C.all - .2, -91.0, 30.2, 22000, 1000, { e: 'io' }], [C.andit - .1, -91.0, 30.2, 24000, 1000, { e: 'lin' }],
      [C.laf - .2, ...pll(F.nabers), 48000, 1000, { e: 'io' }], [C.brian, pll(F.nabers)[0] + .01, pll(F.nabers)[1], 52000, 1000, { e: 'lin' }],
      [C.walker - .2, ...pll(F.btj), 48000, 1000, { e: 'io' }], [C.devonta, pll(F.btj)[0] + .01, pll(F.btj)[1], 52000, 1000, { e: 'lin' }],
      [C.amite - .2, ...pll(F.devonta), 48000, 1000, { e: 'io' }], [C.but4, pll(F.devonta)[0], pll(F.devonta)[1] + .01, 52000, 1000, { e: 'lin' }],
      [C.saints + .1, ...DOME, 90000, 1000, { e: 'io' }], [C.only + .2, DOME[0], DOME[1] + .005, 100000, 1000, { e: 'lin' }], [C.lamakes - .2, ...LA, LAR * 1.1, 940, { e: 'io' }],
      [C.throw, LA[0] + .3, LA[1] - .2, LAR * 1.2, 940, { e: 'lin' }], [C.dak - .2, ...mid(pll(F.dak), pll(F.nuss)), 150000, 1000, { e: 'io' }], [C.so - .1, mid(pll(F.dak), pll(F.nuss))[0], mid(pll(F.dak), pll(F.nuss))[1], 170000, 1000, { e: 'lin' }],
      [GS + .6, ...LA, LAR * 1.3, 900, { e: 'io' }], [C.rewind, LA[0] + .4, LA[1], LAR * 1.4, 900, { e: 'lin' }], [C.watch, LA[0] - .4, LA[1], LAR * 1.1, 900, { e: 'io' }], [C.andthats, ...LA, LAR * 1.2, 900, { e: 'lin' }],
      [C.guys, ...LA, LAR, 960, { e: 'io' }], [C.everybody - .2, LA[0], LA[1] + .05, LAR * 1.05, 960, { e: 'lin' }], [C.so2 + .1, -91.5, 34, 2400, 960, { e: 'io' }],
      [C.so2 + .9, ...mid(NOc, BRc), 30000, 1000, { e: 'io' }], [C.ifyou - .1, mid(NOc, BRc)[0], mid(NOc, BRc)[1], 33000, 1000, { e: 'lin' }],
      [C.ifyou + .6, ...LA, LAR * 1.2, 1000, { e: 'io' }], [C.follow, -92, 33, 2200, 900, { e: 'io' }], [D.END + .5, -80, 30, 700, 900, { e: 'lin' }]];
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
    const laC = topojson.feature(counties, counties.objects.counties).features.filter(f => String(f.id).startsWith('22'));
    const laMesh = topojson.mesh(counties, counties.objects.counties, (a, b) => a !== b && String(a.id).startsWith('22') && String(b.id).startsWith('22'));
    const LAF = st.find(f => f.properties.name === 'Louisiana');
    // parishes per region (data-driven: parishes containing that region's hometowns)
    const RP = {}; for (const p of PP) { const f = laC.find(f => d3.geoContains(f, p.ll)); if (!f) continue; (RP[p.r] = RP[p.r] || new Set()).add(f.id); }
    const parishOf = {}; for (const p of PP) { const f = laC.find(f => d3.geoContains(f, p.ll)); parishOf[p.i] = f ? f.id : null; }
    const grat = d3.geoGraticule10();
    const cv = $('cv'), ctx = cv.getContext('2d'); const OX = 90, OY = 160;
    const proj = d3.geoOrthographic().clipAngle(90).precision(.3); const path = d3.geoPath(proj, ctx);
    const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
    const stars = [...Array(420)].map(() => [rnd() * 1260, rnd() * 2240, rnd() * 1.6 + .3, rnd()]);
    const IM = {}; await Promise.all(PP.map(p => new Promise(r => { const im = new Image(); im.onload = () => { IM[p.i] = im; r(); }; im.onerror = r; im.src = p.cut; })));
    const WRs = new Set(PP.filter(p => p.pos === 'WR').map(p => p.i)), NOs = new Set(PP.filter(p => p.r.startsWith('New Orleans')).map(p => p.i)), BRs = new Set(PP.filter(p => p.r.startsWith('Baton')).map(p => p.i));
    const MONs = new Set(D.GR.monroe), PLQs = new Set(D.GR.plaq), SAs = new Set(D.GR.saints), QBs = new Set([F.dak, F.nuss]);
    // hook: burst from the Dome -> two-ring carousel -> fly home
    const hookPos = (i, t) => { const j = i;
      const intro = cl((t + .3 - j * .004) / .2);
      const ang = j * 2.39996, rr = 40 + 30 * Math.sqrt(j); const B = [540 + Math.cos(ang) * rr * 1.2, 960 + Math.sin(ang) * rr, 120];
      const ringN = j % 2, nn = ringN ? 45 : 45, kk = Math.floor(j / 2); const a = kk / nn * 6.2832 + (t - 1.0) * (ringN ? -1.1 : 1.4); const d = (Math.sin(a) + 1) / 2;
      const Rg = [540 + Math.cos(a) * (ringN ? 300 : 430), (ringN ? 900 : 1000) + Math.sin(a) * (ringN ? 130 : 210), 60 + 70 * d];
      const k1 = eio(cl((t - .85 - j * .004) / .6));
      let x = lerp(B[0], Rg[0], k1), y = lerp(B[1], Rg[1], k1), h = lerp(B[2], Rg[2], k1);
      h *= 1.6 - .6 * back(intro); const ex = 1 - eout(cl((t + .05 - j * .003) / .45)); x = lerp(x, 540 + Math.cos(j * 2.4) * 80, ex); y = lerp(y, 960 + Math.sin(j * 2.4) * 60, ex); h *= 1 - .35 * ex;
      const lb = t >= C.la - .05 ? 1 + .25 * Math.max(0, 1 - (t - C.la + .05) / .3) : 1; h *= lb;
      const rot = (((j * 37) % 30) - 15) * (1 - k1) * Math.PI / 180 + Math.sin(t * 3 + j) * .05;
      y += Math.cos(t * 2.1 + j) * 4;
      return [OX + x, OY + y, h, rot, intro, d]; };
    // flights: [t0, t1, from, to, i, opts]
    const FL = [];
    D.TEAMLIST.forEach((tm, j) => FL.push([C.on + .2 + j * .045, C.n30 + 1.5 + j * .03, LA, tm.ll, tm.rep, { lab: tm.ab, dot: 1 }]));
    PP.filter(p => !SAs.has(p.i)).forEach((p, j) => { if (j % 3) return; const tm = D.TEAMLIST.find(x => x.t === p.team); FL.push([C.only + .1 + (j % 12) * .05, C.lamakes + .3 + (j % 12) * .04, p.ll, tm.ll, null, {}]); });
    Object.assign(C, { flights: FL.map(f => f[0]) });
    const setSrc = async (el, src) => { if (el.dataset.src !== src) { el.dataset.src = src; el.src = src; try { await el.decode(); } catch (e) { } } };
    // clip time mapping for the GAMR rep (VO time -> clip seconds); verified frames: picked 5.13s, rewind 6.73s, watch 8.27s
    const CM = [[C.third - .05, 0], [C.qb2 + .3, 1.4], [C.youthrow, 1.5], [C.bullet, 3.4], [C.picked - .3, 4.9], [C.picked - .02, 5.14], [C.rewind - .05, 6.6], [C.rewind, 6.76], [C.watch - .03, 8.3], [C.thatsread, 10.8], [C.andthats - .1, 13.5]];
    const clipT = t => { if (t <= CM[0][0]) return 0; for (let k = 0; k < CM.length - 1; k++) if (t < CM[k + 1][0]) return lerp(CM[k][1], CM[k + 1][1], (t - CM[k][0]) / (CM[k + 1][0] - CM[k][0])); return CM[CM.length - 1][1]; };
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
    const tagAt = (x, y, txt, fsz = 22, bg = 'rgba(7,7,7,.85)', fg = '#FFE558', al = 1) => { ctx.save(); ctx.globalAlpha = al; ctx.font = `600 ${fsz}px M`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(txt).width + 20; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y - fsz * .85, tw, fsz * 1.7, 6); ctx.fill(); ctx.fillStyle = fg; ctx.fillText(txt, x + 10, y + 1); ctx.restore(); };
    window.render = async t => {
      const cam = camAt(t), cpre = camAt(Math.max(0, t - 1 / 30));
      const vel = d3.geoDistance([cam.lon, cam.lat], [cpre.lon, cpre.lat]) * Math.min(cam.R, cpre.R) + Math.abs(Math.log(cam.R / cpre.R)) * 900;
      const HITS = [[.05, 1.2], [C.nfl, .8], [C.la, 1.2], [C.n90, 1.2], [C.n30, 1], [C.n24, 1.1], [C.n20, 1], [C.monroe, .9], [C.plaq, 1], [C.four, 1.2], [C.n23, 1.3], [C.chase, 1], [C.jeff, 1], [C.lamb, 1], [C.saints, 1], [C.only, 1.3], [C.n15, 1],
        [C.picked, 1.6], [C.thatsread, 1], [C.iq, 1.3], [C.map, 1.2], [C.gamr, 1], [C.follow, .8]];
      let shx = 0, shy = 0; for (const [h, a] of HITS) { const d = t - h; if (d >= 0 && d < .35) { const k = (1 - d / .35) * 14 * a; shx += Math.sin(d * 90) * k; shy += Math.cos(d * 77) * k * .7; } }
      document.body.style.transform = `translate(${shx}px,${shy}px)`;
      let fl = 0; for (const h of [C.la, C.n90, C.four, C.n23, C.picked, C.iq, C.map, C.gamr]) { const d = t - h + .02; if (d >= 0 && d < .22) fl = Math.max(fl, (1 - d / .22) * .7); } $('flash').style.opacity = fl;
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
      const laGlow = .16 + win(t, C.la - .1, C.n90 + .5, .3, .4) * .2 + win(t, C.map - .2, C.so2 + .5, .2, .4) * .3 + win(t, C.ifyou + .3, D.END + 2, .4, .4) * .15;
      const usDim = win(t, C.everybody - .1, C.so2 + .6, .3, .4);
      for (const f of st) { const isLA = f === LAF; let a = isLA ? laGlow : .1 * (1 - usDim * .7);
        ctx.beginPath(); path(f); ctx.fillStyle = '#23272e'; ctx.fill(); ctx.fillStyle = `rgba(253,203,41,${a})`; ctx.fill(); }
      // region parish glow
      const RG = [['New Orleans metro', win(t, C.no - .1, C.br - .05, .3, .2) + win(t, C.no2 - .1, C.ifyou, .2, .3) * (1 - .6 * win(t, C.br2 - .1, C.ifyou, .15, .1))], ['Baton Rouge area', win(t, C.br - .05, C.but + .3, .2, .3) + win(t, C.br2 - .1, C.ifyou, .15, .3)]];
      for (const [r, g] of RG) if (g > 0 && RP[r]) { for (const f of laC) if (RP[r].has(f.id)) { ctx.beginPath(); path(f); ctx.fillStyle = `rgba(253,203,41,${.42 * g})`; ctx.fill(); ctx.strokeStyle = `rgba(255,229,88,${.9 * g})`; ctx.lineWidth = 2.5; ctx.stroke(); } }
      { const g = win(t, C.monroe - .1, C.but2, .2, .3); if (g > 0) for (const f of laC) if (D.GR.monroe.some(i => parishOf[i] === f.id)) { ctx.beginPath(); path(f); ctx.fillStyle = `rgba(253,203,41,${.42 * g})`; ctx.fill(); } }
      { const g = win(t, C.plaq - .1, C.but3, .2, .3); if (g > 0) for (const f of laC) if (D.GR.plaq.some(i => parishOf[i] === f.id)) { ctx.beginPath(); path(f); ctx.fillStyle = `rgba(253,203,41,${.38 * g})`; ctx.fill(); } }
      ctx.beginPath(); path(stMesh); ctx.strokeStyle = 'rgba(253,253,253,.28)'; ctx.lineWidth = R > 5000 ? 1.8 : 1.1; ctx.stroke();
      if (R > 7000) { ctx.beginPath(); path(laMesh); ctx.strokeStyle = 'rgba(253,253,253,.16)'; ctx.lineWidth = 1.2; ctx.stroke(); }
      if (R > 5000 && R < 30000) { ctx.beginPath(); path(LAF); ctx.strokeStyle = 'rgba(253,203,41,.85)'; ctx.lineWidth = 3; ctx.stroke(); }
      if (R < 6000) { const sh = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .2, cx, cy, R); sh.addColorStop(0, 'rgba(255,255,255,.05)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = sh; ctx.fill(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = 'rgba(253,203,41,.45)'; ctx.lineWidth = 2; ctx.stroke(); }
      const vis = p => d3.geoDistance(p, [cam.lon, cam.lat]) < Math.PI / 2 - .02;
      // Superdome marker
      if (vis(DOME) && (t < C.n90 || (t > C.saints - .2 && t < C.lamakes))) { const [x, y] = proj(DOME); for (let k = 0; k < 3; k++) { const ph = ((t * .8 + k / 3) % 1); ctx.beginPath(); ctx.arc(x, y, 10 + ph * 70, 0, 7); ctx.strokeStyle = `rgba(253,203,41,${(1 - ph) * .7})`; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 3; ctx.stroke();
        if (R > 30000 && t > 1.2) tagAt(x + 22, y, 'CAESARS SUPERDOME', 20); }
      if (t < 1.6 && vis(DOME)) { const [x, y] = proj(DOME); const fo = 1 - cl((t - .9) / .7);
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * .9); for (let k = 0; k < 18; k++) { ctx.rotate(Math.PI * 2 / 18); const g = ctx.createLinearGradient(0, 0, 1300, 0); g.addColorStop(0, `rgba(255,229,88,${.55 * fo})`); g.addColorStop(1, 'rgba(253,203,41,0)');
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1300, -60 - 30 * Math.sin(k)); ctx.lineTo(1300, 60 + 30 * Math.sin(k)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); } ctx.restore();
        for (const [d, w] of [[0, 14], [.18, 8], [.36, 5]]) { const u = cl((t - d) / .8); if (u <= 0 || u >= 1) continue; ctx.beginPath(); ctx.arc(x, y, 40 + eout(u) * 1100, 0, 7); ctx.strokeStyle = `rgba(253,253,253,${(1 - u) * .8})`; ctx.lineWidth = w; ctx.stroke(); }
        const cg = ctx.createRadialGradient(x, y, 0, x, y, 260); cg.addColorStop(0, `rgba(255,244,176,${.95 * fo})`); cg.addColorStop(1, 'rgba(253,203,41,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, 260, 0, 7); ctx.fill(); }
      // place tags at region dives
      const PT = [[C.no + .3, C.br - .1, NOc, 'NEW ORLEANS METRO'], [C.br + .3, C.but, BRc, 'BATON ROUGE'], [C.monroe + .2, C.but2, MONc, 'MONROE'], [C.plaq + .1, C.but3, PLQ, 'PLAQUEMINE'],
        [C.harvey - .1, C.jeff, pll(F.chase), 'HARVEY'], [C.rose - .1, C.lamb, pll(F.jeff), 'ST. ROSE'], [C.opel - .05, C.three, pll(F.lamb), 'OPELOUSAS'], [C.laf - .1, C.brian, pll(F.nabers), 'LAFAYETTE'], [C.walker - .1, C.devonta, pll(F.btj), 'WALKER'], [C.amite - .1, C.but4, pll(F.devonta), 'AMITE'],
        [C.dak - .1, C.so, pll(F.dak), 'SULPHUR'], [C.garrett - .1, C.so, pll(F.nuss), 'LAKE CHARLES']];
      for (const [a, b, ll, tx] of PT) { const o = win(t, a, b, .2, .2); if (o > 0 && vis(ll)) { const [x, y] = proj(ll); tagAt(x + 24, y + 36, tx, 24, '#FDCB29', '#070707', o); } }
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
        if (opt.dot && pb && vis(b) && u > .97) { ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(pb[0], pb[1], 9, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          if (opt.lab) tagAt(pb[0] + 12, pb[1] - 16, opt.lab, 17, 'rgba(7,7,7,.85)', '#FFE558', alpha * cl((u - .97) / .03)); }
        const s0 = sp(u), s1 = sp(Math.min(1, u + .01)), sm = sp(Math.max(0, u - .01));
        if (s0 && u < 1) { const q = s1 && u < .99 ? s1 : s0, r = sm || s0; const ang = Math.atan2(q[1] - r[1], q[0] - r[0]); const sz = (opt.big ? 52 : 34) * (1 + .25 * Math.sin(Math.PI * u));
          drawPlane(s0[0], s0[1], ang, sz, i, alpha); }
      };
      for (const [t0, t1, a, b, i, opt = {}] of FL) { if (t < t0 || t > t1 + (opt.dot ? 1.4 : .7)) continue; const u = eio(cl((t - t0) / (t1 - t0))); flight(a, b, u, i, opt, 1 - cl((t - t1 - (opt.dot ? .7 : 0)) / .7)); }
      if (t > GS && t < GE) D.TEAMLIST.forEach((tm, j) => { if (j % 2) return; const u = ((at * .3 + j * .137) % 1 + 1) % 1; const al = Math.min(1, u * 6, (1 - u) * 6) * .9; flight(LA, tm.ll, eio(u), tm.rep, {}, al); });
      // QB 15-min link
      { const o = win(t, C.they - .1, C.so + .1, .25, .2); if (o > 0 && vis(pll(F.dak))) { const a = proj(pll(F.dak)), b = proj(pll(F.nuss)); const u = eio(cl((t - C.they + .1) / .6)); ctx.save(); ctx.globalAlpha = o; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 6; ctx.strokeStyle = '#FDCB29'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); ctx.stroke(); ctx.restore(); } }
      // WR triangle
      const triO = win(t, C.all - .3, C.andit + .2, .3, .3);
      if (triO > 0) { const pts = [F.chase, F.jeff, F.lamb].map(i => proj(pll(i))); const u = eio(cl((t - C.all + .3) / .8)); ctx.save(); ctx.globalAlpha = triO; ctx.fillStyle = 'rgba(253,203,41,.16)'; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
        ctx.setLineDash([20, 12]); ctx.lineDashOffset = -t * 70; ctx.lineWidth = 6; ctx.strokeStyle = '#FDCB29'; ctx.beginPath(); for (let k = 0; k < 3; k++) { const A = pts[k], B = pts[(k + 1) % 3]; const uu = cl(u * 3 - k); if (uu <= 0) break; ctx.moveTo(A[0], A[1]); ctx.lineTo(lerp(A[0], B[0], uu), lerp(A[1], B[1], uu)); } ctx.stroke(); ctx.restore(); }
      // ---- cutouts ----
      const h0 = Math.max(40, Math.min(150, 50 + 20 * Math.log2(R / LAR)));
      const feat = new Map(); const FT = [[C.will - .1, C.but2, F.campbell], [C.chase - .1, C.jeff, F.chase], [C.jeff - .1, C.lamb, F.jeff], [C.lamb - .1, C.three, F.lamb], [C.malik - .1, C.brian, F.nabers], [C.brian - .1, C.devonta, F.btj], [C.devonta - .1, C.but4, F.devonta], [C.dak - .1, C.so, F.dak], [C.garrett - .1, C.so, F.nuss]];
      for (const [a, b, i] of FT) if (t >= a && t < b) feat.set(i, Math.min(back(cl((t - a) / .4)), cl((b - t) / .3) * .8 + .2));
      const dimSet = t >= C.no - .1 && t < C.br - .05 ? NOs : t >= C.br - .05 && t < C.but ? BRs : t >= C.monroe - .1 && t < C.but2 ? MONs : t >= C.plaq - .1 && t < C.but3 ? PLQs : t >= C.wide - .1 && t < C.but4 ? WRs : t >= C.saints - .1 && t < C.lamakes ? SAs : t >= C.two - .1 && t < C.so ? QBs : t >= C.no2 - .1 && t < C.br2 - .05 ? NOs : t >= C.br2 - .05 && t < C.ifyou ? BRs : null;
      const wave = i => { const d = t - C.map - (PP[i].ll[0] + 94) * .06; return d >= 0 && d < .3 ? 1 + .45 * Math.sin(d / .3 * Math.PI) : 1; };
      const items = [];
      const mapA = t < C.n90 ? 1 : (1 - win(t, C.on + .1, C.no + .2, .4, .4)) * (1 - .55 * win(t, GS + .3, GE, .3, .3)) * (1 - win(t, C.so2 + .1, C.so2 + 1.0, .2, .3) * .8) * (1 - win(t, C.follow - .3, D.END + 3, .4, .1));
      for (const p of PP) {
        if (!IM[p.i]) continue; const im = IM[p.i];
        let a = mapA, sc = 1; if (dimSet && !dimSet.has(p.i)) { a *= .22; sc = .75; } if (feat.has(p.i)) sc = lerp(1, R > 60000 ? 2.0 : 2.6, feat.get(p.i)); sc *= wave(p.i);
        let h = h0 * sc; const w = h * im.width / im.height;
        let ax, ay, on = vis(p.ll); if (on) [ax, ay] = proj(p.ll); else { ax = 540 + OX; ay = cy + 2000; }
        items.push({ p, im, a, h, w, ax, ay, x: ax, y: ay, on, f: feat.has(p.i), hi: dimSet ? dimSet.has(p.i) : false });
      }
      // relax overlaps (circle around head)
      const live = items.filter(q => q.on && q.a > .05 && q.ax > -300 && q.ax < 1560 && q.ay > -300 && q.ay < 2540);
      for (let it = 0; it < 30; it++) for (let m = 0; m < live.length; m++) for (let n = m + 1; n < live.length; n++) { const A = live[m], B = live[n];
        const ra = A.w * .33, rb = B.w * .33; const dx = B.x - A.x, dy = (B.y - B.h * .55) - (A.y - A.h * .55); let d = Math.hypot(dx, dy), ux, uy; if (d < .5) { const g = (A.p.i * 7 + B.p.i * 13) % 360 * Math.PI / 180; ux = Math.cos(g); uy = Math.sin(g); d = .5; } else { ux = dx / d; uy = dy / d; } const ov = ra + rb - d; if (ov <= 0) continue;
        const wa = A.f ? .1 : B.f ? .9 : (A.hi && !B.hi) ? .2 : (B.hi && !A.hi) ? .8 : .5; A.x -= ux * ov * wa; A.y -= uy * ov * wa; B.x += ux * ov * (1 - wa); B.y += uy * ov * (1 - wa); }
      // hook blend
      const PH1 = C.to - .1, ph = i => { if (t < PH1 + i * .012) return 1; return 1 - eio(cl((t - PH1 - i * .012) / .9)); };
      items.sort((A, B) => (A.f - B.f) || (A.hi - B.hi) || (A.y - B.y));
      if (t < PH1 + 2.2) items.sort((A, B) => { const ka = ph(A.p.i), kb = ph(B.p.i); if (ka > 0 && kb > 0 && t < PH1 + .1) return hookPos(A.p.i, t)[5] - hookPos(B.p.i, t)[5]; return 0; });
      for (const q of items) {
        let { x, y, h, w, a } = q; const k = ph(q.p.i);
        let rot = 0;
        if (k > 0) { const [px, py, phh, hr, intro] = hookPos(q.p.i, t); const pw = phh * q.im.width / q.im.height;
          x = lerp(x, px, k); y = lerp(y, py, k); w = lerp(w, pw, k); h = lerp(h, phh, k); a = lerp(a, intro, k); rot = hr * k; if (!q.on && k < 1) a *= k; }
        else if (!q.on) continue;
        if (a <= .01) continue;
        const bob = Math.sin(t * 2.2 + q.p.i) * 2.5;
        ctx.save(); ctx.globalAlpha = a;
        if (k < 1 && q.on) { ctx.globalAlpha = a * (1 - k); if (Math.hypot(x - q.ax, y - q.ay) > 8) { ctx.beginPath(); ctx.moveTo(q.ax, q.ay); ctx.lineTo(x, y); ctx.strokeStyle = 'rgba(253,203,41,.8)'; ctx.lineWidth = 2; ctx.stroke(); }
          ctx.beginPath(); ctx.arc(q.ax, q.ay, 5, 0, 7); ctx.fillStyle = '#FDCB29'; ctx.fill(); ctx.strokeStyle = '#070707'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = a; }
        ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
        if (rot) { ctx.translate(x, y - h / 2); ctx.rotate(rot); ctx.drawImage(q.im, -w / 2, -h / 2, w, h); } else ctx.drawImage(q.im, x - w / 2, y - h + bob * (1 - k), w, h); ctx.restore();
        if (q.f && k === 0 && h > 110) { ctx.save(); ctx.globalAlpha = a; ctx.font = `italic 900 ${Math.min(40, h * .16)}px AI`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const nm = q.p.n.replace(/ (Jr\.|Sr\.)$/, '').split(' ').slice(-1)[0].toUpperCase(); const tw = ctx.measureText(nm).width + 30, th = Math.min(52, h * .2);
          ctx.fillStyle = '#FDCB29'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th * .3, tw, th, 8); ctx.fill(); ctx.fillStyle = '#070707'; ctx.fillText(nm, x, y + th * .2); ctx.restore(); }
      }
      // camera feel
      const sp = cl((vel - 25) / 260); const roll = 2.5 * Math.sin(t * .37) + sp * 5 * Math.sin(t * 1.7);
      $('wrap').style.transform = `perspective(1700px) rotateX(${sp * 14 + 3}deg) rotate(${roll}deg) scale(${1.02 + .03 * Math.sin(t * .5) + sp * .07})`;
      $('wrap').style.filter = (vel > 40 ? `blur(${Math.min(2.5, (vel - 40) / 100).toFixed(2)}px) ` : '') + (t > C.rewind && t < C.watch ? 'saturate(.3) hue-rotate(-20deg)' : '');
      // ---- DOM ----
      for (let i = 0; i < 3; i++) { const a = [0.0, C.la, C.to][i] - .04; const el = $('kw' + i); const o = win(t, Math.max(0, a), C.n90 - .15, .1, .2); el.style.opacity = o; const q = cl((t - a) / .22); el.style.transform = `scale(${o ? 1 + .6 * (1 - eout(q)) : 1}) rotate(${(1 - eout(q)) * (i % 2 ? 8 : -8) + Math.sin(t * 2 + i) * 1.2}deg) translateY(${Math.sin(t * 2.6 + i) * 6}px)`; }
      const slam = (id, a, b, big = 1.8) => { const el = $(id); const o = win(t, a, b, .06, .15); el.style.opacity = o; if (o) el.style.transform = `scale(${1 + (big - 1) * (1 - eout(cl((t - a) / .22)))}) rotate(${(1 - eout(cl((t - a) / .3))) * -4}deg)`; };
      $('live').style.opacity = t < 1.3 ? cl(t / .1) * (1 - cl((t - 1.0) / .3)) : 0;
      const cnt = (id, n, a, d = .7) => { $(id).textContent = Math.max(1, Math.round(n * eout(cl((t - a) / d)))); };
      slam('sl_90', C.n90 - .05, C.on + .1, 2.2); cnt('sl_90n', 90, C.n90 - .05, .6);
      slam('sl_30', C.n30 - .05, C.no - .15, 1.8); cnt('n30', 30, C.n30 - .05, .5);
      slam('sl_24', C.n24 - .05, C.br - .1, 2); cnt('sl_24n', 24, C.n24 - .05, .45);
      slam('sl_20', C.n20 - .05, C.but - .05, 2); cnt('sl_20n', 20, C.n20 - .05, .45);
      slam('sl_north', C.north - .05, C.monroe + .1, 1.6);
      slam('sl_23', C.n23 - .05, C.chase - .1, 2); cnt('sl_23n', 23, C.n23 - .05, .5);
      slam('sl_stop', C.andit - .05, C.malik - .1, 1.6);
      // Monroe card
      { const a = C.five - .1, o = win(t, a, C.but2 - .05, .2, .2); $('grm').style.opacity = o; if (o) { $('grm').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`; D.GR.monroe.forEach((_, j) => { const q = cl((t - (j ? a + .1 + j * .08 : C.will - .1)) / .25); $('gm' + j).style.opacity = q; $('gm' + j).style.transform = `scale(${.6 + .4 * back(q)})`; }); } }
      // Plaquemine card
      { const a = C.plaq - .05, o = win(t, a, C.but3 - .05, .2, .2); $('grp').style.opacity = o; if (o) { $('grp').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`;
        D.GR.plaq.forEach((_, j) => { const q = cl((t - C.four + .1 - j * .1) / .25); $('gq' + j).style.opacity = q; $('gq' + j).style.transform = `scale(${.6 + .4 * back(q)})`; });
        const q = cl((t - C.four + .05) / .2); $('gp4').style.opacity = q; $('gp4').style.transform = `rotate(-5deg) scale(${1 + 1 * (1 - eout(q))})`; } }
      // player cards
      const PC = [[C.chase - .05, C.jeff - .1, F.chase, 'WR · Cincinnati Bengals', 'Born in Harvey, LA'], [C.jeff - .05, C.lamb - .1, F.jeff, 'WR · Minnesota Vikings', 'Born in St. Rose, LA'], [C.lamb - .05, C.three - .1, F.lamb, 'WR · Dallas Cowboys', 'Born in Opelousas, LA'],
        [C.malik - .05, C.brian - .1, F.nabers, 'WR · New York Giants', 'Born in Lafayette, LA'], [C.brian - .05, C.devonta - .1, F.btj, 'WR · Jacksonville Jaguars', 'Born in Walker, LA'], [C.devonta - .05, C.but4 - .05, F.devonta, 'WR · Philadelphia Eagles', 'Born in Amite, LA']];
      let pc = null; for (const s of PC) if (t >= s[0] && t < s[1]) pc = s;
      { const el = $('pc'); if (!pc) el.style.opacity = 0; else { const p = PP[pc[2]]; if (el.dataset.k != pc[2]) { el.dataset.k = pc[2]; $('pcf').innerHTML = `<img src="${p.cut}" style="height:250px;display:block;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))">`; $('pck').textContent = pc[3]; $('pcn').textContent = p.n; $('pcn').style.fontSize = (p.n.length > 15 ? 54 : p.n.length > 12 ? 60 : 68) + 'px'; $('pcs').textContent = pc[4]; }
          const k = cl((t - pc[0]) / .3), ko = cl((pc[1] - t) / .15); el.style.opacity = Math.min(k * 2, ko); el.style.transform = `translateX(${(1 - back(k)) * -120}px)`;
          const f = $('pcf').firstChild; if (f) f.style.transform = `translateY(${(1 - back(k)) * 80}px) scale(${1 + .2 * (1 - eout(k))})`; } }
      // triangle card
      { const a = C.three - .1, o = win(t, a, C.andit - .1, .2, .2); $('tri').style.opacity = o; if (o) { $('tri').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`; [0, 1, 2].forEach(j => { const q = cl((t - a - .1 - j * .12) / .25); $('tr' + j).style.opacity = q; $('tr' + j).style.transform = `scale(${.6 + .4 * back(q)}) translateY(${Math.sin(t * 2.5 + j) * 5}px)`; }); } }
      // Saints card
      { const a = C.saints - .1, o = win(t, a, C.lamakes - .1, .2, .2); $('sts').style.opacity = o; if (o) { $('sts').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`; D.GR.saints.forEach((_, j) => { const q = cl((t - C.three2 - j * .12 + .1) / .25); $('ss' + j).style.opacity = q; $('ss' + j).style.transform = `scale(${.6 + .4 * back(q)})`; }); } }
      slam('sl_only', C.only - .05, C.lamakes - .1, 1.7);
      // catch / throw
      { const o = win(t, C.lamakes - .05, C.and2 - .05, .2, .2); $('cth').style.opacity = o; if (o) { const q = cl((t - C.catch + .1) / .25); $('cth1').style.display = 'inline'; $('cth').style.transform = `translateY(${(1 - eout(cl((t - C.lamakes) / .3))) * 60}px)`;
        const q2 = cl((t - C.throw + .1) / .2); $('cth2').style.opacity = q2; $('cth2').style.transform = `scale(${1 + .7 * (1 - eout(q2))}) rotate(-3deg)`; } }
      // QB card
      { const a = C.two - .1, o = win(t, a, C.so + .1, .2, .25); $('qb').style.opacity = o; if (o) { $('qb').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 60}px)`;
        [[0, C.dak - .1], [1, C.garrett - .1]].forEach(([j, s]) => { const q = cl((t - s) / .3); $('qb' + j).style.opacity = q; $('qb' + j).firstChild.style.transform = `translateY(${(1 - back(q)) * 80}px)`; });
        const q = cl((t - C.n15 + .05) / .2); $('q15').style.opacity = q; $('q15').style.transform = `rotate(-5deg) scale(${1 + 1.2 * (1 - eout(q))})`; } }
      // phone (GAMR rep + CTA end card)
      { const o1 = win(t, GS, GE, .35, .3), o2 = win(t, C.ifyou - .1, C.comment + .2, .3, .3); const o = Math.max(o1, o2); const el = $('phone'); el.style.opacity = o;
        if (o > 0) { const ka = o1 ? cl((t - GS) / .45) : cl((t - C.ifyou + .1) / .45); const pk = o1 ? win(t, C.picked - .05, C.rewind - .05, .12, .25) : 0;
          el.style.transform = `translate(${o1 ? 90 : 0}px,${(1 - back(ka)) * 500}px) rotate(${(1 - eout(ka)) * 8 + Math.sin(t * .9) * .8}deg) scale(${(1 + .12 * pk) * (o1 ? .94 : 1)})`;
          if (o1) await setSrc($('pimg'), D.RI[Math.min(D.RI.length - 1, Math.floor(clipT(t) * 30))]); else await setSrc($('pimg'), D.EC[Math.min(D.EC.length - 1, Math.max(0, Math.floor((t - C.ifyou + .1) * 30)))]);
          $('rwv').style.opacity = t > C.rewind && t < C.watch ? .6 + .3 * Math.sin(t * 40) : 0; $('rwv').style.backgroundPosition = `0 ${t * 300}px`; } }
      { const a = GS + .3, o = win(t, a, GE, .3, .3); $('pin1').style.opacity = o; if (o) $('pin1').style.transform = `translateX(${(1 - back(cl((t - a) / .4))) * -300}px) translateY(${Math.sin(t * 2) * 8}px) rotate(${-4 + Math.sin(t * 1.3) * 2}deg)`; }
      { const a = C.picked - .05, o = win(t, a, C.rewind - .05, .06, .12); $('pkd').style.opacity = o; if (o) $('pkd').style.transform = `scale(${1 + 1.2 * (1 - eout(cl((t - a) / .22)))})`; }
      { const o = win(t, C.rewind - .05, C.watch, .06, .15); $('rwt').style.opacity = o; $('rwt').style.transform = `translateX(${Math.sin(t * 30) * 6}px) skewX(${Math.sin(t * 17) * 4}deg)`; }
      { const a = C.thatsread - .05, o = win(t, a, C.football - .1, .06, .15); $('trd').style.opacity = o; if (o) $('trd').style.transform = `scale(${1 + .9 * (1 - eout(cl((t - a) / .22)))})`; }
      { const a = C.football - .05, o = win(t, a, GE, .08, .2); $('fiq').style.opacity = o; if (o) $('fiq').style.transform = `scale(${1 + 1.2 * (1 - eout(cl((t - a) / .25))) + .03 * Math.sin(t * 4)}) rotate(-4deg)`; }
      // question
      { const a = C.so2 + .2, o = win(t, a, C.ifyou - .15, .25, .2); $('ans').style.opacity = o; if (o) { $('ans').style.transform = `translateY(${(1 - eout(cl((t - a) / .3))) * 60}px)`;
        [['no', C.no2 - .1], ['br', C.br2 - .1]].forEach(([k, s]) => { const q = cl((t - s) / .2); $('an' + k).style.opacity = .2 + .8 * q; $('an' + k).style.transform = `scale(${1 + .08 * Math.sin(Math.min(1, q) * Math.PI)})`; }); } }
      // comment + DM
      { const a = C.comment - .15, o = win(t, a, C.follow - .15, .2, .2); $('cbox').style.opacity = o; if (o) { $('cbox').style.transform = `translateY(${(1 - back(cl((t - a) / .3))) * 80}px)`;
        const n = Math.max(0, Math.min(4, Math.floor((t - C.comment) / .1) + 1)); const txt = 'GAMR'.slice(0, n); if ($('ctyp').dataset.k !== txt) { $('ctyp').dataset.k = txt; $('ctyp').innerHTML = txt ? txt + (n < 4 ? '|' : '') : '<span style="color:#999;font-size:44px">Add a comment…</span>'; }
        $('csend').style.transform = `scale(${t > C.gamr + .35 && t < C.gamr + .6 ? 1.3 : 1})`;
        const dq = cl((t - C.ill + .05) / .3); $('dm').style.opacity = dq; $('dm').style.transform = `translateY(${(1 - back(dq)) * 60}px)`;
        const fq = cl((t - C.free + .05) / .2); $('free').style.opacity = fq; $('free').style.transform = `rotate(-6deg) scale(${1 + 1 * (1 - eout(fq))})`; } }
      { const a = C.follow - .1, o = win(t, a, D.END, .2, .3); $('fol').style.opacity = o; if (o) { $('fol').style.transform = `scale(${.8 + .2 * back(cl((t - a) / .3))})`; const pr = t > C.follow + .45;
        $('folb').style.background = pr ? '#2a2a2c' : '#2B7BE5'; $('folb').textContent = pr ? 'Following ✓' : 'Follow'; $('folb').style.transform = `scale(${t > C.follow + .35 && t < C.follow + .5 ? .9 : 1})`; } }
      // header
      const HD = [[-1, ''], [C.n90 - .1, '<span class=gold>90</span> NFL players'], [C.n30 - .1, 'On <span class=gold>30</span> of 32 teams'], [C.no - .1, 'New Orleans <span class=gold>24</span>'], [C.br - .1, 'Baton Rouge <span class=gold>20</span>'], [C.north - .1, 'Look <span class=gold>north</span>'],
        [C.plaq - .1, 'Plaquemine, <span class=gold>LA</span>'], [C.but3, 'What Louisiana <span class=gold>builds</span>'], [C.n23 - .1, '<span class=gold>23</span> wide receivers'], [C.andit - .1, 'More <span class=gold>WRs</span>'], [C.saints - .1, 'The <span class=gold>Saints?</span>'], [C.two - .1, 'Only <span class=gold>2</span> QBs'],
        [C.so, 'Your <span class=gold>rep</span>'], [C.andthats, 'The <span class=gold>difference</span>'], [C.so2, 'Who runs <span class=gold>it?</span>'], [C.ifyou, 'Train your <span class=gold>IQ</span>']];
      let H = HD[0]; for (const h of HD) if (t >= h[0]) H = h;
      if ($('ht').dataset.k !== H[1]) { $('ht').innerHTML = H[1]; $('ht').dataset.k = H[1]; }
      { const q = cl((t - H[0]) / .25); $('ht').style.opacity = q; $('ht').style.transform = `translateX(${(1 - eout(q)) * -60}px)`; $('hdr').style.opacity = t < C.n90 - .2 ? 0 : 1; $('scrim').style.opacity = t < C.n90 - .2 ? .5 : 1; }
      document.querySelectorAll('.gold').forEach((g, i) => g.style.backgroundPosition = `${(100 - ((t * 38 + i * 17) % 160))}% 0`);
      const c = t < D.END ? D.caps.find(c => t >= c.s && t < c.e) : null; const spn = document.querySelector('#cap span');
      if (c) { if (spn.dataset.k !== c.html) { spn.innerHTML = c.html; spn.dataset.k = c.html; } spn.style.display = ''; spn.style.transform = `scale(${.85 + .15 * eout(cl((t - c.s) / .1))})`; } else spn.style.display = 'none';
      $('endc').style.opacity = cl((t - C.end - .8) / .5);
    };
  }, { atlas, states, counties, D: DATA, html });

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
