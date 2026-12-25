/* Autowerk Tycoon – Oberfläche: Gründung, Konstrukteur, Regionen, Preis, Produktion */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S = null;                    // Spielstand
const UI = {scr:'menu', step:0, page:0, msg:null, sel:null, specView:0};

/* ---------- Klang ---------- */
const SND = {ctx:null, eng:null};
function actx() {
  try {
    if (!SND.ctx) {
/* Spielton, keine Medienwiedergabe: erscheint nicht im Musikplayer / in der Dynamic Island, unterbricht keine Musik und folgt dem Lautlos-Schalter */
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}
      SND.ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive'});
    }
    if (SND.ctx.state !== 'running' && !document.hidden) SND.ctx.resume();
    if (!SND.unlocked) {                                     // iOS: ein stiller Puffer beim ersten Tippen schaltet WebAudio frei
      SND.unlocked = true;
      const b = SND.ctx.createBuffer(1, 1, 22050), src = SND.ctx.createBufferSource(); src.buffer = b; src.connect(SND.ctx.destination); src.start(0);
    }
    return SND.ctx;
  } catch (e) { return null; }
}
['pointerdown', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, () => { if (SND.ctx || SND.want) actx(); }, {capture:true, passive:true}));
/* App im Hintergrund: Motor aus und Ton komplett anhalten */
document.addEventListener('visibilitychange', () => {
  if (!SND.ctx) return;
  if (document.hidden) { if (typeof rev !== 'undefined' && rev.run) A.ignition(); setTimeout(() => { if (document.hidden) SND.ctx.suspend(); }, 150); }
  else SND.ctx.resume();
});
function blip(f = 660, d = .05, v = .05) {
  if (S && S.opt && S.opt.mute) return; const c = actx(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = v;
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + d);
}
/* Prozeduraler Motorklang (engine-audio.js): AudioWorklet, sonst ScriptProcessor mit derselben Klasse */
const EA = {node:null, port:null, dsp:null, ready:null, key:''};
function engAudioCfg(E) {
  if (E.kind === 'ev') return {kind:'ev'};
  const e = calcEngine(E, S), L = OPT.layout[E.layout];
  return {kind:'ice', cyl:e.cyl, layout:L.k, flat:L.k === 'V' && e.cyl === 8 && E.cam >= 2 && E.rpm >= 7500, manifold:E.manifold || 0, exhaust:E.exhaust || 0,
    cat:E.cat || 0, turbo:(OPT.turbo[E.turbo] || {b:0}).b, diesel:!!(OPT.fueltype[E.fueltype] || {}).diesel, carb:(E.fuelsys || 0) <= 1 && !(OPT.fueltype[E.fueltype] || {}).diesel, cam:E.cam || 0,
    intake:E.intake || 0, disp:e.disp, spool:e.base && e.base.spool || 3000};
}
function engAudioInit() {
  const c = actx(); if (!c) return null;
  if (EA.ready) return EA.ready;
  const out = c.createGain(); out.gain.value = 0.9;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.15;
  /* kurzer Raumhall (Prüfstand-Halle) */
  const conv = c.createConvolver(), len = Math.floor(c.sampleRate * 0.55), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * (i < 40 ? i / 40 : 1); }
  conv.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.16;
  out.connect(comp); out.connect(conv); conv.connect(wet); wet.connect(comp); comp.connect(c.destination);
  const viaSP = () => {
    const dsp = new EngineDSP(c.sampleRate), sp = c.createScriptProcessor(1024, 0, 2);
    sp.onaudioprocess = ev => dsp.process(ev.outputBuffer.getChannelData(0), ev.outputBuffer.getChannelData(1), 1024);
    sp.connect(out); EA.dsp = dsp; EA.node = sp; EA.port = null;
  };
  const viaWorklet = () => {
    const src = Biquad.toString() + '\n' + Pipe.toString() + '\n' + EngineDSP.toString() + `
registerProcessor('autowerk-engine', class extends AudioWorkletProcessor {
  constructor() { super(); this.dsp = new EngineDSP(sampleRate); this.port.onmessage = e => { const m = e.data; if (m.cfg) this.dsp.setConfig(m.cfg); if (m.set) this.dsp.set(m.set); }; }
  process(i, o) { const x = o[0]; this.dsp.process(x[0], x[1] || x[0], x[0].length); return true; }
});`;
    const url = URL.createObjectURL(new Blob([src], {type:'application/javascript'}));
    return c.audioWorklet.addModule(url).then(() => {
      const n = new AudioWorkletNode(c, 'autowerk-engine', {numberOfInputs:0, outputChannelCount:[2]}); n.connect(out); EA.node = n; EA.port = n.port;
    });
  };
  EA.ready = (c.audioWorklet && window.AudioWorkletNode ? viaWorklet().catch(viaSP) : Promise.resolve().then(viaSP)).catch(() => { EA.ready = null; });
  return EA.ready;
}
function engAudioSend(m) { if (EA.port) EA.port.postMessage(m); else if (EA.dsp) { if (m.cfg) EA.dsp.setConfig(m.cfg); if (m.set) EA.dsp.set(m.set); } }
function engineSound(on, E, rpm, thr, cut) {
  if (S && S.opt && S.opt.mute) on = false;
  if (!on && !EA.node) return;
  SND.want = true; const p = engAudioInit(); if (!p) return;
  p.then(() => {
    if (E) { const cfg = engAudioCfg(E), k = JSON.stringify(cfg); if (k !== EA.key) { EA.key = k; engAudioSend({cfg}); } }
    engAudioSend({set:{on, rpm, thr, cut, vol:0.55}});
  });
}

/* ---------- Kleine Bausteine ---------- */
function toast(t) {
  const box = $('#toast'); if ([...box.children].some(c => c._t === t)) return;
  const d = document.createElement('div'); d._t = d.textContent = t; box.appendChild(d); while (box.children.length > 2) box.firstChild.remove(); setTimeout(() => d.remove(), 2800);
}
/* Jedes schließbare Fenster hat oben ein ✕; Tippen daneben und Esc schließen ebenfalls */
function modal(html) {
  const back = html ? (html.match(/data-a="(closeModal|nameBack)"/) || [])[1] : '';
  $('#modal').innerHTML = html ? `<div class="dlg">${back ? `<button class="mx" data-a="${back}" aria-label="Schließen">✕</button>` : ''}${html}</div>` : ''; TR.flush(); fit($('#modal'));
  if (typeof tutSync === 'function' && UI.scr !== 'menu') tutSync();
}
function modalOut() { const x = $('#modal .mx'); if (x) A[x.dataset.a](x); }
document.addEventListener('click', e => { if (e.target.id === 'modal') modalOut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modalOut(); });
function hud(small, big, back) {
  const st = S && S.firm && S.firm.done, full = st && NAV_SCR.includes(UI.scr);
  const lead = back === false ? `<button class="hlogo" data-a="go" data-v="goals" title="Ziele">${logoSVG(S.firm.logo, 'hd')}</button>` : `<button class="back" data-a="${back || 'back'}" aria-label="Zurück">${li('left')}</button>`;
  return `<header class="hud ${full ? 'full' : ''}">${lead}<div class="crumb"><b>${esc(big || '')}</b><small ${full ? 'id="hv_date"' : ''}>${full ? `${MONTHS[S.m]} ${S.y}` : esc(small || '')}</small></div>
${full ? `<div class="stats">${hudStats().map(([k, ic, l, v, to]) => `<button class="stat" data-a="go" data-v="${to}" title="${l}">${li(ic)}<span><small>${l}</small><b id="hv_${k}">${v}</b></span></button>`).join('')}</div>
<div class="timec" role="group" aria-label="Zeit">${['pause', 'play', 'ff', 'fff'].map((ic, i) => `<button class="${S.speed === i ? 'on' : ''}" data-a="speed" data-v="${i}" title="${['Pause', 'Normal', 'Schnell', 'Sehr schnell'][i]}">${li(ic)}</button>`).join('')}</div>` :
  st ? `<div class="hmoney" title="Budget">${li('coins')}<b id="hv_money">${money(S.money)}</b></div><button class="hbtn" data-a="home" title="Zum Büro">${li('home')}</button>` : ''}</header>`;
}
/* Kennzahlen oben: Schlüssel, Symbol, Name, Wert, Zielseite */
function hudStats() {
  return [['money', 'coins', 'Budget', money(S.money), 'finance'], ['fans', 'users', 'Fans', num(S.fans), 'marketing'], ['share', 'pie', 'Marktanteil', dec(S.share || 0, 1) + ' %', 'goals'], ['rp', 'flask', 'Forschung', num(Math.floor(S.rp)), 'research']];
}
/* nur die Zahlen erneuern – Knöpfe bleiben stehen, damit kein Tippen verloren geht */
function hudLive() {
  const put = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; };
  hudStats().forEach(([k, , , v]) => put('hv_' + k, v)); put('hv_date', `${MONTHS[S.m]} ${S.y}`);
  const len = hudStats().map(x => x[3].length).join(); if (len !== hudLive.len) { hudLive.len = len; TR.flush(); fit(document, '.stat b'); }
}
/* Lange Wörter (andere Sprachen, kleine Geräte): Schrift so weit verkleinern, bis alles passt; Titel dürfen zweizeilig werden */
const FIT = [['.crumb b', 10, 1], ['.crumb small', 10], ['.stat b', 10], ['.stat small', 9], ['.mainnav button', 9, 0, 'span'], ['#pedal b,#pedal small', 9.5], ['.btns button', 12], ['.m3 .bd', 11]];
function fit(root = document, only) {
  for (const [sel, min, two, sub] of FIT) if (!only || sel === only) for (const e of root.querySelectorAll(sel)) {
    const x = sub ? e.querySelector(sub) : e; if (!x) continue; if (x.style.fontSize) x.style.fontSize = ''; e.classList.remove('two');
    const over = () => e.scrollWidth > e.clientWidth + 1; if (!e.clientWidth || !over()) continue;
    if (two && /\s/.test(e.textContent.trim())) { e.classList.add('two'); if (!over()) continue; }
    let f = parseFloat(getComputedStyle(x).fontSize); while (f > min && over()) { f = Math.max(min, f - .75); x.style.fontSize = f + 'px'; }
  }
}
addEventListener('resize', () => fit());
/* Navigation: Handy unten, sonst links */
const NAVS = [['hub', 'home', 'Büro'], ['models', 'car', 'Modelle'], ['research', 'flask', 'Forschung'], ['marketing', 'horn', 'Marketing'], ['factory', 'factory', 'Fabrik'], ['motorsport', 'flag', 'Motorsport'], ['finance', 'coins', 'Finanzen'], ['news', 'news', 'Nachrichten'], ['goals', 'target', 'Ziele']];
const NAV_SCR = NAVS.map(n => n[0]);
/* Gerät erkennen: p Handy hoch · l Handy quer · t Tablet/Fold · w Laptop/iPad quer */
function layout() { const w = innerWidth, h = innerHeight; document.documentElement.dataset.lay = h <= 520 && w > h ? 'l' : w <= 600 ? 'p' : w < 1000 || h > w ? 't' : 'w'; }
layout(); addEventListener('resize', layout);
const techReady = () => TECH.filter(t => !S.tech[t.id] && t.y <= S.y && S.rp >= t.rp).length;
function navBar() {
  const n = {research:techReady(), news:S.unread}, bdg = v => v ? `<i class="bdg">${v > 99 ? '99+' : v}</i>` : '';
  const item = ([id, ic, t]) => `<button class="n-${id} ${UI.scr === id ? 'on' : ''}" data-a="go" data-v="${id}">${li(ic)}<span>${t}</span>${bdg(n[id])}</button>`;
  return `<nav class="mainnav" aria-label="Bereiche"><button class="n-new" data-a="newCar">${li('plus')}<span>${S.draft ? 'Weiterbauen' : 'Neues Auto'}</span></button>${NAVS.map(item).join('')}
<button class="n-more ${['hub', 'models', 'research'].includes(UI.scr) ? '' : 'on'}" data-a="more">${li('dots')}<span>Mehr</span>${bdg(n.news)}</button><button class="n-menu" data-a="menuBack">${li('menu')}<span>Hauptmenü</span></button></nav>`;
}
/* Max Berger steht im Lesefluss und verdeckt nie einen Knopf */
function adv(text, who = 'Max Berger', eng) {
  if (!text) return '';
  return `<div class="adv"><span class="ava">${(eng ? engineerSVG() : advisorSVG()).replace(/viewBox="[^"]*"/, 'viewBox="22 34 156 156"')}</span><div class="bub"><b>${esc(who)}</b><p>${text}</p></div><button class="ax" data-a="closeAdv" aria-label="Schließen">${li('x')}</button></div>`;
}
const advNow = () => UI.msg ? adv(UI.msg.t, UI.msg.eng ? 'Ingenieur' : 'Max Berger', UI.msg.eng) : '';
function say(t, eng) { UI.msg = {t, eng}; }

/* ---------- Hauptmenü ---------- */
function scrMenu() {
  const s = load(), has = !!s;
  return `<div class="scr"><div class="menu"><div class="mhero"><h1>Erschaffe deinen Traum</h1><div class="mpic">${heroSVG()}</div></div>
<div class="mpanel"><div class="brand"><img src="icons/favicon.svg" alt="" width="64" height="64"><div><b>Autowerk</b><i>Tycoon</i></div></div>
${has ? `<button class="bp big2" data-a="continue">${li('play')}<span>Weiterspielen<small>${esc(s.firm.name)} · ${MONTHS[s.m]} ${s.y}</small></span></button><button class="bd" data-a="newGame">${li('plus')}Neues Spiel</button>` : `<button class="bp big2" data-a="newGame">${li('play')}<span>Neues Spiel<small>Firma gründen und loslegen</small></span></button>`}
<div class="m3"><button class="bd" data-a="changelog">${li('news')}Neuigkeiten</button><button class="bd" data-a="settings">${li('gear')}Einstellungen</button><button class="bd" data-a="help">${li('book')}Anleitung</button></div>
<div class="mfoot"><button class="langb" data-a="langs" data-nt aria-label="${tx('Sprache')}">${flagSVG(langNow()[2])}<span>${langNow()[1]}</span>${li('right')}</button><small class="ver">Version ${APP_VERSION}</small></div></div></div></div>`;
}

/* ---------- Gründung ---------- */
const WIZ = ['name', 'logo', 'hq', 'goal', 'job', 'sum'];
function scrWiz() {
  const f = S.firm, st = WIZ[UI.step];
  const crumbs = {name:'Firmenname', logo:'Logo', hq:'Hauptsitz', goal:'Globales Ziel', job:'Ihr Beruf', sum:'Übersicht'};
  let body = '', act = `<button class="bp go" data-a="wizNext" ${st === 'hq' && !f.hq ? 'disabled' : ''}>Weiter${li('right')}</button>`, h = '', p = '';
  if (st === 'name') { h = 'Willkommen, Boss!'; p = 'Wie soll unsere neue Autofirma heißen?';
    body = `<input class="nameIn" id="fname" maxlength="22" value="${esc(f.name)}" placeholder="Firmenname" autocomplete="off">`; act = `<button class="bd" data-a="randName">${li('dice')}Vorschlag</button>` + act; }
  if (st === 'logo') {
    const L = f.logo; h = 'Jetzt das Logo'; p = 'Wählen Sie Symbol und Form, dann die Farben.';
    const symT = LOGO_SYM.map((q, i) => `<button class="lthumb ${L.sym === i ? 'on' : ''}" data-a="logoSet" data-k="sym" data-v="${i}"><svg viewBox="0 0 100 100"><path d="${q}" fill="hsl(${L.h1},70%,58%)" fill-rule="evenodd" stroke="#0008" stroke-width="3"/></svg></button>`).join('');
    const shT = LOGO_SHAPE.map((q, i) => `<button class="lthumb ${L.shape === i ? 'on' : ''}" data-a="logoSet" data-k="shape" data-v="${i}"><svg viewBox="-4 -4 108 108"><path d="${q}" fill="hsl(${L.h2},70%,50%)" fill-rule="evenodd" stroke="#fff8" stroke-width="3"/></svg></button>`).join('');
    body = `<div class="logoBox"><div class="lprev"><div id="logoPrev">${logoSVG(L)}</div><b>${esc(f.name)}</b></div><div class="lctl">
<div class="lpanel"><div class="lhead"><span>Symbol</span><small>${L.sym + 1} von ${LOGO_SYM.length}</small></div><div class="lstrip">${symT}</div>
<div class="lcol"><span>Farbe</span><input type="range" class="hue" min="0" max="360" value="${L.h1}" data-r="logo.h1"><i id="dot1" style="background:hsl(${L.h1},70%,55%)"></i></div></div>
<div class="lpanel"><div class="lhead"><span>Form</span><small>${L.shape + 1} von ${LOGO_SHAPE.length}</small></div><div class="lstrip">${shT}</div>
<div class="lcol"><span>Farbe</span><input type="range" class="hue" min="0" max="360" value="${L.h2}" data-r="logo.h2"><i id="dot2" style="background:hsl(${L.h2},70%,55%)"></i></div></div></div></div>`;
    act = `<button class="bd" data-a="randLogo">${li('dice')}Vorschlag</button>` + act;
  }
  if (st === 'hq') { h = 'Wo eröffnen wir die Zentrale?'; p = 'In der Region des Hauptsitzes verkaufen Sie ohne Zusatzkosten.';
    body = `<div class="cities">${HQS.map(x => `<button class="city ${f.hq === x.id ? 'on' : ''}" data-a="pickHQ" data-v="${x.id}">${cityPic(x)}<span class="ct"><b>${x.city}</b><small>${x.area}</small></span><span class="cd">${x.d}</span></button>`).join('')}</div>`; }
  const picks = (L, cur, a) => `<div class="grid2">${L.map(g => `<button class="pick ${cur === g.id ? 'on' : ''}" data-a="${a}" data-v="${g.id}">${icon(g.ic)}<span class="t">${g.n}</span><span class="d">${g.d}</span></button>`).join('')}</div>`;
  if (st === 'goal') { h = 'Was ist unser großes Ziel?'; p = 'Sie können nach dem Erreichen weiterspielen.'; body = picks(GOALS, f.goal, 'pickGoal'); }
  if (st === 'job') { h = 'Und wer sind Sie?'; p = 'Ihr Beruf bringt einen dauerhaften Vorteil.'; body = picks(JOBS, f.job, 'pickJob'); }
  if (st === 'sum') {
    const q = HQS.find(x => x.id === f.hq), g = GOALS.find(x => x.id === f.goal), j = JOBS.find(x => x.id === f.job);
    body = `<div class="sumtop">${logoSVG(f.logo, 'ls')}<h2>${esc(f.name)}</h2></div>
<div class="sumrow"><div>${cityPic(q)}<span><small>Hauptsitz</small><b>${q.city}</b><em>${q.d}</em></span></div><div>${icon(g.ic)}<span><small>Ziel</small><b>${g.n}</b><em>${g.d}</em></span></div><div>${icon(j.ic)}<span><small>Beruf</small><b>${j.n}</b><em>${j.d}</em></span></div></div>`;
    act = `<button class="bp go" data-a="found">Firma gründen${li('check')}</button>`;
  }
  return `<div class="scr">${hud(`Schritt ${UI.step + 1} von ${WIZ.length}`, crumbs[st], 'wizBack')}<div class="wprog">${WIZ.map((_, i) => `<i class="${i <= UI.step ? 'on' : ''}"></i>`).join('')}</div>
<div class="wiz"><div class="por">${advisorSVG()}</div><div class="wbody">${h ? `<h2>${h}</h2><p class="say">${p}</p>` : ''}${body}</div></div><div class="abar wact">${act}</div></div>`;
}

/* ---------- Konstrukteur: Felder ---------- */
const dcap = v => String(v).replace('.', ',');
const D = () => S.draft;                                  // Entwurf {C, E, mode, step, page}
function objOf(o) { return o === 'eng' ? D().E : o === 'logo' ? S.firm.logo : D().C; }
function listOf(f) {
  const C = D().C, E = D().E;
  if (f.list) return f.list();
  if (f.k === 'cyl') return OPT.layout[E.layout].cyl.map(n => ({n: String(n), y:1900}));
  if (f.k === 'valves') return OPT.valves.map(v => Object.assign({}, v, {need: (v.needs || 0) > E.cam ? 1 : 0}));
  if (f.k === 'gears') { const gb = OPT.gearbox[C.gearbox]; return gb.g.map(n => ({n: n + '-Gang', y: typeof gb.gy[n] === 'number' ? gb.gy[n] : 1900, r: typeof gb.gy[n] === 'string' ? gb.gy[n] : undefined})); }
  if (f.k === 'seats') return bodyOf(C).seats.map(n => ({n: String(n), y:1900}));
  if (f.k === 'rim') return RIM_SIZES.map(([s, y]) => ({n: s + ' Zoll', y}));
  if (f.k === 'rimStyle') return OPT.rim.map(r => ({n: r.n, y:1900}));
  return OPT[f.k];
}
const ok = (o) => avail(o, S) && !o.need;
function optCard(f) {
  const obj = objOf(f.o), L = listOf(f), cur = f.k === 'seats' ? (obj.seats < 0 ? Math.min(1, L.length - 1) : obj.seats) : obj[f.k];
  const av = L.map((o, i) => ok(o) ? i : -1).filter(i => i >= 0);
  const pos = av.indexOf(cur), dis = f.dis && f.dis();
  const nextLock = L.find((o, i) => i > cur && !ok(o));
  const lt = nextLock ? (nextLock.need ? 'braucht bessere Nockenwelle' : lockText(nextLock, S)) : '';
  const btn = (d, off) => `<button data-a="opt" data-o="${f.o}" data-k="${f.k}" data-d="${d}" ${off || dis ? 'disabled' : ''} aria-label="${d < 0 ? 'Vorherige' : 'Nächste'} Variante">${li(d < 0 ? 'left' : 'right')}</button>`;
  return `<div class="card opt"><div class="l">${f.l}${infoBtn(f.k, f.o)}</div>
<div class="pager">${btn(-1, pos <= 0)}<div class="pv"><b class="v ${dis ? 'lock' : ''}">${dis ? 'Nicht vorhanden' : esc((L[cur] || L[0]).n)}</b><span class="dots">${dis || av.length < 2 ? '' : av.map((_, i) => `<i class="${i === pos ? 'on' : ''}"></i>`).join('')}</span></div>${btn(1, pos >= av.length - 1)}</div>
${lt && !dis ? `<div class="hint">${li('lock')}${esc(nextLock.n)}: ${esc(lt)}</div>` : ''}</div>`;
}
const infoBtn = (k, o, extra = '') => `<button class="info" data-a="info" data-k="${k}" data-o="${o}" ${extra} title="Was bewirkt das?" aria-label="Info">i</button>`;
function sldCard(f) {
  const obj = objOf(f.o), v = obj[f.k], p = (v - f.min) / (f.max - f.min) * 100;
  return `<div class="card"><div class="slrow"><span>${f.l}</span><b id="sv_${f.k}">${f.fmt ? f.fmt(v) : v + (f.u || '')}</b>${infoBtn(f.k, f.o)}</div>
<div class="sl"><button data-a="sld" data-o="${f.o}" data-k="${f.k}" data-d="${-f.st}" aria-label="Weniger">${li('minus')}</button><input type="range" min="${f.min}" max="${f.max}" step="${f.st}" value="${v}" style="--p:${p}%" data-r="${f.o}.${f.k}"><button data-a="sld" data-o="${f.o}" data-k="${f.k}" data-d="${f.st}" aria-label="Mehr">${li('plus')}</button></div></div>`;
}
function morphCard(C) {
  if (!C.morph) C.morph = {};
  const M = [['len', 'Länge'], ['hgt', 'Höhe'], ['roof', 'Dachlinie'], ['hood', 'Motorhaube'], ['clear', 'Bodenfreiheit']];
  return `<div class="card mcard"><div class="slrow"><span>Regler für die Form</span><button class="lnk" data-a="morphReset">${li('loop')}Zurücksetzen</button>${infoBtn('morph', 'car')}</div>
${M.map(([k, n]) => { const v = C.morph[k] || 0; return `<div class="mrowm"><span>${n}</span><input type="range" min="-10" max="10" step="1" value="${v}" style="--p:${(v + 10) * 5}%" data-r="car.morph.${k}"><b id="sv_m${k}">${v > 0 ? '+' : ''}${v}</b></div>`; }).join('')}
<div class="hint">Wirkt auf Luftwiderstand, Gewicht, Nutzwert, Fahrverhalten und Gelände.</div></div>`;
}
function qCard(o, key) {
  const obj = objOf(o); if (!obj.q) obj.q = {};
  const v = obj.q[key] || 0;
  return `<div class="card qcard"><div class="slrow"><span>Qualität</span><b id="sv_q">${v > 0 ? '+' : ''}${v}</b>${infoBtn('q', o, `data-q="${key}"`)}</div>
<input type="range" min="-15" max="15" step="1" value="${v}" style="--p:${(v + 15) / 30 * 100}%" data-r="${o}.q.${key}"><div class="hint">Mehr Qualität verbessert die Werte, kostet aber mehr pro Stück.</div></div>`;
}
function limitsCard() {
  const e = calcEngine(D().E, S), L = e.limits, r = D().E.rpm; if (!L) return '';
  const row = (n, v) => `<span>${n}</span><b class="${r > v ? 'neg' : 'pos'}">${num(v)} U/min</b>`;
  return `<div class="card" id="limits"><div class="l">Belastungsgrenzen${infoBtn('limits', 'eng')}</div><div class="kv">${row('Kolben', L.piston)}${row('Pleuel', L.rod)}${row('Kurbelwelle', L.crank)}${row('Ventiltrieb', L.valve)}<span>Ihr Begrenzer</span><b>${num(r)} U/min</b></div>
<div class="hint ${e.over ? 'neg' : ''}">${e.over ? 'Der Begrenzer liegt über der Grenze – der Motor wird unzuverlässig!' : 'Alles im grünen Bereich.'}</div></div>`;
}
const INFO = {
  bore:'Größere Bohrung = mehr Hubraum und höhere Drehzahlen, aber schwerer.', stroke:'Längerer Hub = mehr Drehmoment unten herum, aber die sichere Drehzahl sinkt.',
  rpm:'Über der sicheren Drehzahl leidet die Zuverlässigkeit stark.', mix:'Fettes Gemisch bringt Leistung, mageres spart Kraftstoff. Sehr mager wird der Motor heiß.',
  cam:'Obenliegende Nockenwellen erlauben höhere Drehzahlen.', valves:'Mehr Ventile = bessere Füllung bei hoher Drehzahl.', turbo:'Turbolader bringen viel Leistung, kosten aber Zuverlässigkeit.',
  cat:'Ohne Katalysator sind die Emissionen hoch – später verbieten viele Regionen solche Autos.', material:'Leichtere und festere Materialien verbessern Sicherheit und Fahrleistung.',
  aero:'Abtrieb verbessert das Fahrverhalten, kostet aber Höchstgeschwindigkeit.', tireBrand:'Jeder Hersteller hat eigene Stärken.'
};

/* ---------- Konstrukteur: Schritte ---------- */
const CAR_STEPS = [
  {id:'body', t:'Karosserie'}, {id:'cls', t:'Zielgruppe'}, {id:'safety', t:'Sicherheit', q:1}, {id:'crash', t:'Sicherheit', hide:1},
  {id:'engine', t:'Motor'},
  {id:'gear', t:'Getriebe', q:1, pages:[{t:'Getriebe', f:[{k:'gearbox', l:'Getriebe', o:'car'}, {k:'gears', l:'Gänge', o:'car'}, {k:'diff', l:'Differenzial', o:'car'}, {k:'drive', l:'Antriebstyp', o:'car'}]},
    {t:'Assistenzsysteme', f:[{k:'assist', l:'Traktionshilfen', o:'car'}]}]},
  {id:'chassis', t:'Fahrwerk', q:1, pages:[{t:'Federung', f:[{k:'susp', l:'Aufhängung', o:'car'}]},
    {t:'Bremsen', f:[{k:'brakeR', l:'Heckbremsen', o:'car', list:() => OPT.brake}, {k:'brakeF', l:'Bremsen vorne', o:'car', list:() => OPT.brake},
      {k:'calR', l:'Hinterer Bremssattel', o:'car', list:() => OPT.caliper, dis:() => D().C.brakeR === 0}, {k:'calF', l:'Vorderer Bremssattel', o:'car', list:() => OPT.caliper, dis:() => D().C.brakeF === 0}]},
    {t:'Bremsengröße', f:[{s:1, k:'discR', l:'Bremsscheibengröße hinten', o:'car', min:170, max:400, st:5, u:' mm'}, {s:1, k:'discF', l:'Bremsscheibengröße vorne', o:'car', min:170, max:400, st:5, u:' mm'}]}]},
  {id:'tires', t:'Reifen', q:1, pages:[{t:'Reifenlieferant', brands:1}, {t:'Reifen', f:[{k:'tiretype', l:'Reifen', o:'car'}, {k:'rim', l:'Felgengröße', o:'car'}, {s:1, k:'tireW', l:'Reifenbreite', o:'car', min:135, max:335, st:5, u:' mm'}]}]},
  {id:'look', t:'Aussehen'},
  {id:'inside', t:'Innenraum', q:1, pages:[{t:'Innenraum', f:[{k:'interior', l:'Innenraum', o:'car'}, {k:'imat', l:'Innenmaterial', o:'car'}, {k:'seats', l:'Anzahl der Sitze', o:'car'}]},
    {t:'Innenausstattung', f:[{k:'ifunc', l:'Innenraumfunktionen', o:'car'}, {k:'ent', l:'Unterhaltung', o:'car'}, {k:'acoustic', l:'Akustik', o:'car'}]}]},
  {id:'aero', t:'Aerodynamik'}, {id:'final', t:'Abschluss'}
];
const ENG_STEPS = [
  {id:'family', t:'Motorfamilie', q:1, pages:[{t:'Motorblock', f:[{k:'layout', l:'Motortyp', o:'eng'}, {k:'cyl', l:'Zylinder', o:'eng'}, {k:'block', l:'Motormaterial', o:'eng'}, {k:'head', l:'Zylinderkopfmaterial', o:'eng'}]},
    {t:'Hubraum', f:[{s:1, k:'bore', l:'Kolbendurchmesser (Bohrung)', o:'eng', min:50, max:110, st:1, u:' mm'}, {s:1, k:'stroke', l:'Kolbenhub', o:'eng', min:45, max:110, st:1, u:' mm'}]}]},
  {id:'bottom', t:'Unterbau', q:1, pages:[{t:'Kurbeltrieb', limits:1, f:[{k:'piston', l:'Kolben', o:'eng'}, {k:'rod', l:'Pleuel', o:'eng'}, {k:'crank', l:'Kurbelwelle', o:'eng'}]}]},
  {id:'top', t:'Zylinderkopf', q:1, pages:[{t:'Ventiltrieb', f:[{k:'cam', l:'Nockenwelle', o:'eng'}, {k:'valves', l:'Ventile pro Zylinder', o:'eng'}]},
    {t:'Drehzahl', limits:1, f:[{s:1, k:'rpm', l:'Drehzahlbegrenzung', o:'eng', min:2500, max:9500, st:100, u:' U/Min'}]}]},
  {id:'fuel', t:'Kraftstoff', q:1, pages:[{t:'Kraftstoffsystem', f:[{k:'fuelsys', l:'Kraftstoffsystem', o:'eng'}, {k:'fueltype', l:'Kraftstofftyp', o:'eng'}, {k:'intake', l:'Lufteinlass', o:'eng'}]},
    {t:'Motoreinstellung', f:[{s:1, k:'mix', l:'Kraftstoffgemisch', o:'eng', min:0, max:100, st:1, u:'%', fmt:v => v + '% ' + (v < 35 ? '(mager)' : v > 70 ? '(fett)' : '')}]}]},
  {id:'turbo', t:'Aufladung', q:1, pages:[{t:'Turbolader', f:[{k:'turbo', l:'Turbolader', o:'eng'}, {k:'tconf', l:'Konfiguration', o:'eng', dis:() => !D().E.turbo}, {k:'tpreset', l:'Voreinstellungen', o:'eng', dis:() => !D().E.turbo}]}]},
  {id:'exhaust', t:'Auspuff', q:1, pages:[{t:'Auspuffanlage', f:[{k:'exhaust', l:'Auspuff', o:'eng'}, {k:'manifold', l:'Auspuffkrümmer', o:'eng'}, {k:'cat', l:'Katalysator', o:'eng'}]}]},
  {id:'efinal', t:'Prüfstand'}
];
const EV_STEPS = [
  {id:'evmot', t:'Elektromotor', pages:[{t:'Elektromotor', f:[{s:1, k:'evkw', l:'Motorleistung', o:'eng', min:20, max:600, st:5, u:' kW'}, {s:1, k:'evkwh', l:'Batteriekapazität', o:'eng', min:10, max:120, st:1, u:' kWh'}]}]},
  {id:'efinal', t:'Abschluss'}
];
const TRIM_STEPS = CAR_STEPS.filter(s => s.id !== 'body');
const steps = () => D().mode === 'eng' ? (D().E.kind === 'ev' ? EV_STEPS : ENG_STEPS) : D().C && D().C.trimOf ? TRIM_STEPS : CAR_STEPS;
const stepNow = () => steps()[D().step];

/* Im Schritt „Motor“ gelten alle Werte für den gerade ausgewählten Motor, auch wenn er noch nicht eingebaut ist */
function selEngine() { return S.engines.filter(e => !e.hidden)[UI.sel || 0] || null; }
function viewCar() {
  const d = D(), C = d.C;
  if (d.mode === 'eng' || stepNow().id !== 'engine') return C;
  const e = selEngine(); return e && e.id !== C.engine ? Object.assign({}, C, {engine:e.id}) : C;
}
/* Zeile: [Symbol, Name, Anzeige, Warnung, Zahl, Richtung (+1 mehr ist besser, −1 weniger ist besser, 0 neutral), Nachkommastellen] */
function specList() {
  const d = D();
  if (d.mode === 'eng') {
    const e = calcEngine(d.E, S), ev = e.kind === 'ev';
    const fake = Object.assign(newCar(S), {body:'limo'});
    const R = calcCar(fake, S, {d: d.E});
    return [['bolt', 'Leistung', Math.round(e.peakP) + ' <em>PS</em>', 0, e.peakP, 1], ['torque', 'Drehmoment', Math.round(e.peakT) + ' <em>Nm</em>' + (ev ? '' : `<em class="at">bei ${num(e.peakTr)}/min</em>`), 0, e.peakT, 1],
      ev ? ['battery', 'Batterie', d.E.evkwh + ' <em>kWh</em>', 0, d.E.evkwh, 1] : ['piston', 'Motorvolumen', dec(e.disp, 2) + ' <em>l</em>', 0, e.disp, 0, 2], ['drop', 'Wirtschaftlichkeit', Math.round(e.eff) + ' <em>%</em>', 0, e.eff, 1],
      ['wrench', 'Zuverlässigkeit', Math.round(e.rel) + ' <em>%</em>', 0, e.rel, 1], ['wave', 'Laufruhe', Math.round(e.lauf) + ' <em>%</em>', 0, e.lauf, 1], ['cloud', 'Emissionen', Math.round(R.emis) + ' <em>g/km</em>', 0, R.emis, -1], ['hammer', 'Reparaturkosten', money(e.repair), 0, e.repair, -1],
      ['weight', 'Gewicht', Math.round(e.weight) + ' <em>kg</em>', 0, e.weight, -1], ['gauge', 'Max. Drehzahl', ev ? '–' : num(d.E.rpm) + ' <em>/min</em>', 0, ev ? null : d.E.rpm, 0], ['shield', 'Sichere Drehzahl', ev ? '–' : num(e.safe) + ' <em>/min</em>', e.over, ev ? null : e.safe, 1]];
  }
  const R = calcCar(viewCar(), S), e = R.eng, ice = e && e.kind === 'ice', n = v => e ? v : null;
  return [['bolt', 'Leistung', Math.round(R.ps) + ' <em>PS</em>', 0, n(R.ps), 1], ['torque', 'Drehmoment', e ? Math.round(e.peakT) + ' <em>Nm</em>' + (ice ? `<em class="at">bei ${num(e.peakTr)}/min</em>` : '') : '–', 0, n(e && e.peakT), 1],
    ['piston', 'Motorvolumen', e ? (e.kind === 'ev' ? 'E-Motor' : dec(e.disp, 1) + ' <em>l</em>') : '–', 0, null, 0],
    ['drop', 'Verbrauch', e ? (R.ev ? dec(R.kwh100) + ' <em>kWh/100 km</em>' : dec(R.fuel) + ' <em>l/100 km</em>') : '–', 0, n(R.ev ? R.kwh100 : R.fuel), -1, 1],
    ['wrench', 'Zuverlässigkeit', Math.round(R.rel) + ' <em>%</em>', 0, R.rel, 1], ['cloud', 'Emissionen', e ? Math.round(R.emis) + ' <em>g/km</em>' : '–', 0, n(R.emis), -1],
    ['hammer', 'Reparaturkosten', e ? money(R.repair) : '–', 0, n(R.repair), -1], ['weight', 'Gewicht', num(Math.round(R.kg)) + ' <em>kg</em>', 0, R.kg, -1],
    ['gauge', 'Max. Drehzahl', ice ? num(e.lim) + ' <em>/min</em>' : '–', 0, ice ? e.lim : null, 0], ['timer', '0-100', e ? dec(R.acc) + ' <em>s</em>' : '–', 0, n(R.acc), -1, 1], ['road', 'Höchstgeschw.', e ? Math.round(R.vmax) + ' <em>km/h</em>' : '–', 0, n(R.vmax), 1],
    ['shield', 'Sicherheit', dec(R.stars) + ' <em>/ 5</em>', 0, R.stars, 1, 1]];
}
/* Änderung seit Betreten des Schritts: grün = besser, rot = schlechter */
function specDeltas(L) {
  const d = D(), key = d.mode + d.step + '|' + (UI.sel || 0) * (stepNow().id === 'engine');
  if (!UI._q0 || UI._q0.key !== key) UI._q0 = {key, v:Object.fromEntries(L.map(r => [r[1], r[4]]))};
  const o = {};
  L.forEach(r => { const a = UI._q0.v[r[1]], b = r[4]; if (a == null || b == null) return; const k = r[6] || 0, df = +(b - a).toFixed(k); if (!df) return;
    o[r[1]] = `<em class="dl ${!r[5] ? '' : df * r[5] > 0 ? 'pos' : 'neg'}">${df > 0 ? '+' : '−'}${k ? dec(Math.abs(df), k) : num(Math.abs(df))}</em>`; });
  return o;
}
/* Kurzwerte unter dem Auto (Handy): die vier wichtigsten Zahlen sofort im Blick */
function quickHTML() {
  const L = specList(), dl = specDeltas(L), by = Object.fromEntries(L.map(r => [r[1], r]));
  const pick = D().mode === 'eng' ? ['Leistung', 'Drehmoment', 'Zuverlässigkeit', 'Laufruhe'] : by['Leistung'][4] ? ['Leistung', '0-100', 'Verbrauch', 'Zuverlässigkeit'] : ['Gewicht', 'Zuverlässigkeit', 'Sicherheit'];
  return pick.map(k => `<div data-a="info" data-spec="${k}"><small>${k}</small><b>${by[k][2].replace(/<em class="at">.*?<\/em>/, '')}</b>${dl[k] || ''}</div>`).join('');
}
function specsHTML() {
  const views = ['Werte', 'Leistung', 'Markt'];
  let inner = '';
  if (UI.specView === 0) { const L = specList(), dl = specDeltas(L); inner = `<div class="splist">${L.map(r => `<div class="sp ${r[3] ? 'warn' : ''}" data-a="info" data-spec="${r[1]}" role="button">${li(r[0])}<span>${r[1]}</span><b>${r[2]}${dl[r[1]] || ''}</b></div>`).join('')}</div>`; }
  else if (UI.specView === 1) inner = `<div class="box dbox"><svg class="dyno" id="dyno" viewBox="0 0 300 220">${dynoSVG()}</svg><div class="leg"><span style="--c:#ffb84d">Leistung (PS)</span><span style="--c:#6bb6ff">Drehmoment (Nm)</span></div></div>`;
  else inner = `<div class="splist">${marketHTML()}</div>`;
  const se = D().mode !== 'eng' && stepNow().id === 'engine' ? selEngine() : null;
  const note = se ? `<div class="spnote" data-rich>Werte mit <b>${esc(se.name)}</b>${se.id === D().C.engine ? ' · eingebaut' : ' · noch nicht eingebaut'}</div>` : '';
  return `<div class="segs3">${views.map((t, i) => `<button class="${UI.specView === i ? 'on' : ''}" data-a="specTab" data-v="${i}">${t}</button>`).join('')}</div>${note}${inner}`;
}
function curEngineData() { const d = D(); if (d.mode === 'eng') return d.E; const e = S.engines.find(x => x.id === viewCar().engine); return e ? e.d : null; }
function dynoSVG() {
  const E = curEngineData(); if (!E) return '<text x="150" y="110" fill="#93a3c8" text-anchor="middle" font-size="14">Noch kein Motor</text>';
  const eng = calcEngine(E, S), pts = engineCurve(E, S, eng);
  const maxR = pts[pts.length - 1].r, maxV = Math.max(...pts.map(p => Math.max(p.t, p.p))) * 1.15 || 1;
  const X = r => 30 + r / maxR * 260, Y = v => 195 - v / maxV * 180;
  const line = k => pts.map((p, i) => (i ? 'L' : 'M') + X(p.r).toFixed(1) + ' ' + Y(p[k]).toFixed(1)).join('');
  let grid = '';
  for (let r = 1000; r < maxR; r += 1000) grid += `<path d="M${X(r)} 15 V195" stroke="#ffffff12"/><text x="${X(r)}" y="210" font-size="11" fill="#a3b3d6" text-anchor="middle">${r / 1000}k</text>`;
  const safeX = eng.kind === 'ice' ? `<path d="M${X(Math.min(eng.safe, maxR))} 15 V195" stroke="#ff5a4e" stroke-dasharray="4 3"/>` : '';
  return `${grid}${safeX}<path d="M30 195 H290" stroke="#ffffff40"/><path d="${line('t')}" stroke="#6bb6ff" stroke-width="2.5" fill="none"/><path d="${line('p')}" stroke="#ffb84d" stroke-width="2.5" fill="none"/>
<text x="34" y="26" font-size="11" fill="#ffb84d">${Math.round(eng.peakP)} PS</text><text x="34" y="40" font-size="11" fill="#6bb6ff">${Math.round(eng.peakT)} Nm</text>`;
}
function marketHTML() {
  const C = viewCar(); if (D().mode === 'eng' || C.engine == null) return '<div class="sp"><span>Erst nach dem Motoreinbau</span></div>';
  const R = calcCar(C, S);
  return C.cls.filter(Boolean).map(id => {
    const c = CLASSES.find(x => x.id === id), q = classScore(R, id, S.y);
    return `<div class="sp">${li('target')}<span>${c.n}</span><b style="color:${q >= 1 ? 'var(--ok)' : q > .85 ? 'var(--gold)' : 'var(--bad)'}">${Math.round(q * 100)} <em>%</em></b></div>`;
  }).join('') + '<div class="spnote">100 % = Durchschnitt der Konkurrenz in diesem Jahr</div>' +
  Object.entries(ratings(R)).map(([k, v]) => `<div class="sp nb"><span>${{perf:'Leistung', eco:'Sparsamkeit', rel:'Zuverlässigkeit', comfort:'Komfort', safety:'Sicherheit', util:'Nutzwert', handling:'Fahrverhalten', offroad:'Gelände', prestige:'Prestige'}[k]}</span><b>${Math.round(v)} <em>/ ${Math.round(expect(k, S.y))}</em></b></div>`).join('');
}
function costHTML() {
  const d = D(), id = stepNow().id;
  const [l, v] = d.mode === 'eng' ? ['Kosten je Motor', calcEngine(d.E, S).cost] : id === 'body' || id === 'cls' ? ['Werkzeuge (einmalig)', calcCar(d.C, S).tooling] : ['Kosten je Auto', calcCar(viewCar(), S).cost];
  return `<small>${l}</small><b>${money(v)}</b>`;
}
function meter(lbl, v, ic = '') { return `<div class="meter"><div class="mbar">${ic ? li(ic) : ''}<span>${lbl}</span><b>${dec(v, v < 10 ? 1 : 0)} %</b></div><div class="mtr"><i class="${v < 25 ? 'lo' : ''}" style="width:${clamp(v, 0, 100)}%"></i></div></div>`; }
function metersHTML() {
  const d = D(), bar = (ic, l, t, p, lo) => `<div class="meter"><div class="mbar">${li(ic)}<span>${l}</span><b>${t}</b></div><div class="mtr"><i class="${lo ? 'lo' : ''}" style="width:${clamp(p, 1, 100)}%"></i></div></div>`;
  if (d.mode === 'eng') {
    const e = calcEngine(d.E, S), b = bodyOf(d.C);
    if (e.kind === 'ev') return '';
    return bar('box', 'Platz in der Karosserie', `${dec(e.disp, 2)} von ${dcap(b.cap)} l`, e.disp / b.cap * 100, e.disp > b.cap);
  }
  const st = stepNow().id, R = calcCar(viewCar(), S);
  if (st === 'body') return bar('box', 'Platz für den Motor', `bis ${dcap(bodyOf(d.C).cap)} l`, bodyOf(d.C).cap / 7 * 100);
  if (st === 'safety') return meter('Sicherheit', R.safety, 'shield') + bar('weight', 'Gewicht', `${num(Math.round(R.kg))} kg`, (bodyOf(d.C).w * OPT.material[d.C.material].w - 400) / 16);
  if (['gear', 'chassis', 'tires'].includes(st)) return meter('Fahrverhalten', R.handling, 'wheel') + meter('Gelände', R.offroad, 'hill');
  if (st === 'look') return meter('Attraktivität', R.att, 'star');
  if (st === 'inside') return meter('Komfort', R.comfort, 'sofa') + meter('Prestige', R.prestige, 'gem');
  if (st === 'aero') return meter('Fahrverhalten', R.handling, 'wheel');
  return '';
}
function v3d(svg, spec) {
  UI._v3d = spec;
  if (UI.v2d || !window.View3D || !View3D.ok) return svg;
  const views = spec.k === 'car' ? [['three', 'Schräg'], ['side', 'Seite'], ['front', 'Front'], ['rear', 'Heck']] : [];
  return `<div class="v3d" id="v3d"><div class="v3dfb">${svg}</div><div class="v3dbar">${views.map(v => `<button class="${(UI.cam || 'three') === v[0] ? 'on' : ''}" data-a="camSet" data-v="${v[0]}">${v[1]}</button>`).join('')}<button data-a="spin3d" title="Automatisch drehen" aria-label="Automatisch drehen">${li('loop')}</button><button data-a="toggle2d">2D</button></div></div>`;
}
function mount3D() {
  const el = document.getElementById('v3d'), sp = UI._v3d;
  if (!el || !sp || !window.View3D) return;
  const host = el; let ok;
  if (sp.k === 'car') ok = View3D.car(host, D().C, Object.assign({view:UI.cam || 'three'}, sp.o));
  else ok = View3D.engine(host, sp.E, sp.stage);
  if (ok) el.classList.add('on');
}
window.addEventListener('view3d-ready', () => { if (UI.scr === 'des') render(); });
function viewHTML() {
  const d = D(), st = stepNow().id;
  UI._v3d = null;
  const twoD = `<button class="v2dbtn" data-a="toggle2d">3D-Ansicht</button>`;
  if (d.mode === 'eng') {
    if (st === 'efinal') { const e = calcEngine(d.E, S); return `<div class="dynobig"><div class="dhead"><span>Leistungsprüfstand</span><b style="color:#ffb84d">${Math.round(e.peakP)} PS @ ${num(e.peakPr)}</b><b style="color:#6bb6ff">${Math.round(e.peakT)} Nm @ ${num(e.peakTr)}</b></div><svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet">${dynoSVG()}</svg></div>`; }
    const stage = {family:1, bottom:1, top:2, fuel:3, turbo:4, exhaust:5, evmot:9}[st];
    return v3d(engineArt(d.E, stage == 1 ? 0 : stage), {k:'eng', E:d.E, stage:stage == null ? 9 : stage}) + (UI.v2d ? twoD : '');
  }
  const C = d.C, eng = C.engine != null ? S.engines.find(e => e.id === C.engine) : null;
  const car = (o, svgO) => v3d(carSVG(C, svgO || o), {k:'car', o}) + (UI.v2d ? twoD : '');
  if (st === 'body' || st === 'cls') return `<div class="bodyv"><div class="bname">${bodyOf(C).n} <small>${genOf(C).n} · ${genOf(C).y}</small></div><div class="bcar">${car({raw:1})}</div></div>`;
  if (st === 'crash') { const R = calcCar(C, S); return `<div style="position:relative;width:100%;height:100%">${car({raw:1}, {raw:1, ghost:1})}<div class="starov">${dec(R.stars)} / 5</div></div>`; }
  if (st === 'safety') return car({raw:1});
  if (st === 'engine') {
    const list = S.engines.filter(e => !e.hidden); const e = list[UI.sel] || list[0];
    return e ? v3d(engineArt(e.d, 9), {k:'eng', E:e.d, stage:9}) + (UI.v2d ? twoD : '') : '<div style="color:var(--dim)">Noch kein Motor – erstellen Sie Ihren ersten!</div>';
  }
  if (st === 'gear') return car({raw:1}, {raw:1, engine: eng ? {E: eng.d} : null});
  if (st === 'look' || st === 'final' || st === 'aero') return car({wheels:1});
  if (st === 'inside') return car({wheels:1}, {wheels:1, ghost:1, interior:1});
  return car({wheels:1, raw:1});
}

/* rechte Spalte */
/* Namenskarte: Name von Anfang an festlegen und jederzeit ändern */
function nameCard() { const C = D().C; return `<button class="card ncard" data-a="nameEdit"><span><small>Name des Autos</small><b>${C.name ? esc(fullName(C)) : 'Jetzt benennen'}</b></span><em>${li('pencil')}Ändern</em></button>`; }
function optsHTML() { const d = D(), id = stepNow().id; return (d.mode === 'car' && (id === 'body' || id === 'final' || (id === 'cls' && d.C.trimOf)) ? nameCard() : '') + optsInner(); }
/* Zeittypische Lackfarben zum Antippen */
const PAINTS = [['Schneeweiß', 210, 8, 90], ['Silber', 214, 8, 72], ['Graphit', 215, 10, 34], ['Schwarz', 220, 12, 11], ['Signalrot', 2, 78, 42], ['Weinrot', 350, 62, 26], ['Orange', 22, 85, 50], ['Sandbeige', 40, 32, 66], ['Senfgelb', 45, 72, 50], ['Tannengrün', 152, 42, 24], ['Mintgrün', 158, 34, 66], ['Himmelblau', 203, 55, 62], ['Enzianblau', 216, 74, 38], ['Nachtblau', 224, 58, 20], ['Espresso', 24, 38, 20]];
function optsInner() {
  const d = D(), st = stepNow(), C = d.C, head = (t, r = '') => `<h3 class="sec"><span>${t}</span>${r ? `<small>${r}</small>` : ''}</h3>`;
  if (st.id === 'body') {
    const b = bodyOf(C), g = genOf(C), gens = BODY_GENS[C.body];
    const mini = (body, gi) => carSVG(Object.assign({}, C, {body, gen:gi, year:BODY_GENS[body][gi][0], seats:-1, color:{h:215, s:6, l:74}, rim:Math.max(0, RIM_SIZES.findIndex(r => r[0] === ERAS[BODY_GENS[body][gi][2]].rimSize)), rimStyle:ERAS[BODY_GENS[body][gi][2]].rimStyle, chrome:1, ww:ERAS[BODY_GENS[body][gi][2]].ww}), {raw:1, wheels:1});
    const gal = BODIES.map(x => { const lock = x.y > S.y, gi = genIdxFor(x.id, Math.max(S.y, x.y));
      return `<button class="btile ${x.id === C.body ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="bodySet" data-v="${x.id}" ${lock ? 'disabled' : ''}>${mini(x.id, gi)}<b>${x.n}</b><small>${lock ? li('lock') + 'ab ' + x.y : BODY_GENS[x.id].filter(q => q[0] <= S.y).length + ' Designs'}</small></button>`; }).join('');
    const gstrip = gens.map((q, i) => { const lock = q[0] > S.y; return `<button class="gtile ${i === g.i ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="genSet" data-v="${i}" ${lock ? 'disabled' : ''}>${mini(C.body, i)}<b>${q[1]}</b><small>${lock ? li('lock') : ''}${q[0]} · ${ERAS[q[2]].n}</small></button>`; }).join('');
    const ageY = Math.max(0, S.y - g.y), att = Math.round(clamp(106 - ageY * 3.2, 40, 120));
    return `${head('Karosserie', `${BODIES.filter(x => x.y <= S.y).length} von ${BODIES.length} verfügbar`)}<div class="bgal">${gal}</div>
${head('Design', b.n)}<div class="gstrip">${gstrip}</div>
<div class="card facts f4"><div><small>Attraktivität</small><b class="${att >= 90 ? 'pos' : att < 70 ? 'neg' : ''}">${att} %</b></div><div><small>Motor bis</small><b>${dcap(b.cap)} l</b></div><div><small>Sitze</small><b>${b.seats.join('/')}</b></div><div><small>Nutzwert</small><b>${Math.round(b.u * 100)} %</b></div></div>
<p class="note">Neue Designs verkaufen sich besser. Ältere kosten weniger Werkzeug, veralten aber schneller.</p>
${head('Form anpassen')}${morphCard(C)}`;
  }
  if (st.id === 'safety') return qCard('car', 'safety') + [{k:'material', l:'Karosseriematerial', o:'car'}, {k:'airbag', l:'Airbags', o:'car'}, {k:'passive', l:'Passive Sicherheit', o:'car'}].map(optCard).join('');
  if (st.id === 'crash') { const R = calcCar(C, S), n = Math.floor(R.stars); return `<div class="card"><div class="l">Ergebnis im Crashtest</div><div class="stars">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'on' : ''}">${li('star')}</i>`).join('')}</div><p class="note">Die Erwartung der Käufer steigt jedes Jahr. Ab 1990 achten sie besonders auf Sicherheit.</p></div>`; }
  if (st.id === 'engine') {
    const list = S.engines.filter(e => !e.hidden), b = bodyOf(C), sel = UI.sel || 0;
    const cards = list.map((e, i) => { const ce = calcEngine(e.d, S), big = ce.disp > b.cap; return `<button class="ecard ${i === sel ? 'on' : ''}" data-a="engPick" data-v="${i}"><span class="et"><b>${esc(e.name)}</b>${e.id === C.engine ? '<i class="tag g">eingebaut</i>' : big ? '<i class="tag r">zu groß</i>' : ''}</span>
<span class="ef">${Math.round(ce.peakP)} PS · ${ce.kind === 'ev' ? 'E-Motor' : dec(ce.disp, 2) + ' l'} · ${money(ce.cost)} · ${e.year}</span></button>`; }).join('');
    return `<button class="bs wide" data-a="newEngine">${li('plus')}Motor erstellen</button>${head('Ihre Motoren', list.length ? String(list.length) : '')}${list.length ? `<div class="elist">${cards}</div><div class="mrow"><button class="bd" data-a="editEngine">${li('copy')}Als Vorlage</button><button class="bd" data-a="delEngine">${li('trash')}Löschen</button></div>` : '<p class="note">Noch kein Motor. Erstellen Sie Ihren ersten – er lässt sich später in weiteren Autos verwenden.</p>'}`;
  }
  if (st.id === 'look') {
    const c = C.color, two = (l, a, v) => `<div class="card"><div class="l">${l}</div><div class="segs2"><button class="${v ? '' : 'on'}" data-a="${a}" data-v="0">Aus</button><button class="${v ? 'on' : ''}" data-a="${a}" data-v="1">An</button></div></div>`;
    return `${head('Farbe')}<div class="card"><div class="paints">${PAINTS.map((p, i) => `<button class="${c.h === p[1] && c.s === p[2] && c.l === p[3] ? 'on' : ''}" style="background:hsl(${p[1]},${p[2]}%,${p[3]}%)" data-a="paint" data-v="${i}" title="${p[0]}" aria-label="${p[0]}"></button>`).join('')}<button class="rnd" data-a="randLook" title="Zufall" aria-label="Zufällig">${li('dice')}</button></div>
<div class="slrow"><span>Farbton</span></div><input type="range" class="hue" min="0" max="360" value="${c.h}" data-r="car.color.h">
<div class="slrow"><span>Sättigung</span><b id="sv_cs">${c.s}%</b></div><input type="range" min="0" max="100" value="${c.s}" style="--p:${c.s}%" data-r="car.color.s">
<div class="slrow"><span>Helligkeit</span><b id="sv_cl">${c.l}%</b></div><input type="range" min="8" max="92" value="${c.l}" style="--p:${(c.l - 8) / 84 * 100}%" data-r="car.color.l"></div>
<div class="card"><div class="l">Lackart${infoBtn('finish', 'car')}</div><div class="segs2 s22">${FINISHES.map((f, i) => `<button class="${(C.finish || 0) === i ? 'on' : ''}" data-a="finishSet" data-v="${i}" ${f.y > S.y ? 'disabled' : ''}>${f.y > S.y ? li('lock') : ''}${f.n}</button>`).join('')}</div><div class="hint">${FINISHES[C.finish || 0].d}${FINISHES[C.finish || 0].c ? ` +${money(FINISHES[C.finish || 0].c * INF(S.y))} je Auto.` : ''}</div></div>
${optCard({k:'rimStyle', l:'Felgendesign', o:'car'})}${genOf(C).E.bump === 'chrome' ? two('Chromteile', 'chrome', C.chrome) + two('Weißwandreifen', 'wwSet', C.ww) : ''}`;
  }
  if (st.id === 'aero') {
    return `<div class="card"><div class="slrow"><span>Auftrieb / Abtrieb</span><b id="sv_aero">${100 - C.aero}% / ${C.aero}%</b></div><input type="range" min="0" max="100" value="${C.aero}" style="--p:${C.aero}%" data-r="car.aero"><p class="note">Mehr Abtrieb drückt das Auto auf die Straße: besseres Fahrverhalten, aber mehr Luftwiderstand.</p></div>
${optCard({k:'spoiler', l:'Spoiler', o:'car'})}`;
  }
  if (st.id === 'final') {
    const R = calcCar(C, S), tab = UI.ftab || 0;
    const segs = `<div class="segs3">${['Testwerte', 'Zielgruppen'].map((t, i) => `<button class="${tab === i ? 'on' : ''}" data-a="ftab" data-v="${i}">${t}</button>`).join('')}</div>`;
    if (tab === 1) {
      return segs + `<div class="card"><p class="note" style="margin-top:0">100 % = so gut wie die Konkurrenz. Darüber verkauft sich das Auto besser.</p>${CLASSES.map(c => { const q = classScore(R, c.id, S.y), on = C.cls.includes(c.id);
        return `<div class="tbar ${on ? 'on' : ''}"><span>${c.n}${on ? ' <u class="tag g">Ziel</u>' : ''}</span><div><i style="width:${clamp(q * 50, 1, 100)}%;background:${q >= 1 ? 'var(--ok)' : q > .85 ? 'var(--gold)' : 'var(--bad)'}"></i></div><b>${Math.round(q * 100)} %</b></div>`; }).join('')}</div>`;
    }
    const rt = ratings(R);
    const T = [['Fahrbarkeit', R.drive], ['Sportlichkeit', rt.perf * .6 + rt.handling * .4], ['Komfort', R.comfort], ['Prestige', R.prestige], ['Sicherheit', R.safety], ['Praktikabilität', R.util], ['Nutzwert', R.nutz], ['Gelände', R.offroad], ['Zuverlässigkeit', R.rel], ['Sparsamkeit', rt.eco], ['Attraktivität', Math.min(100, R.att)]];
    return segs + `<div class="card">${T.map(([n, v]) => `<div class="tbar" data-a="info" data-spec="${n}" role="button"><span>${n}</span><div><i style="width:${clamp(v, 1, 100)}%;background:hsl(${clamp(v, 0, 100) * 1.3 + 5},62%,52%)"></i></div><b>${Math.round(v)}</b></div>`).join('')}</div>`;
  }
  if (st.id === 'efinal') return '';
  if (st.id === 'cls') return `<div class="card"><div class="l">So wirkt die Klasse</div><p class="note">Die erste Klasse ist Ihre Hauptzielgruppe. Eine zweite Klasse bringt zusätzliche Käufer, aber nur gut halb so viele.</p></div>`;
  const pages = st.pages || [], p = pages[d.page] || pages[0];
  const sub = pages.length > 1 ? `<div class="segs3">${pages.map((x, i) => `<button class="${i === d.page ? 'on' : ''}" data-a="pageSet" data-v="${i}">${x.t}</button>`).join('')}</div>` : head(p.t);
  const qc = st.q && d.page === 0 ? qCard(d.mode === 'eng' ? 'eng' : 'car', st.id) : '';
  if (p.brands) return sub + qc + TIRE_BRANDS.map(t => `<button class="tire ${C.tireBrand === t.id ? 'chosen' : ''}" data-a="brand" data-v="${t.id}"><b style="color:${t.col}">${t.n}</b><div class="pc">${t.pros.map(x => `<span class="pos">▲ ${x}</span>`).join('')}${t.cons.map(x => `<span class="neg">▼ ${x}</span>`).join('')}</div></button>`).join('');
  return sub + qc + p.f.map(f => f.s ? sldCard(f) : optCard(f)).join('') + (p.limits ? limitsCard() : '');
}

/* Klassifizierung: eigene Ansicht */
function clsHTML() {
  const C = D().C, W = {price:'Preis', eco:'Verbrauch', rel:'Zuverlässigkeit', comfort:'Komfort', safety:'Sicherheit', util:'Nutzwert', perf:'Leistung', handling:'Fahrverhalten', offroad:'Gelände', prestige:'Prestige'};
  return `<div class="clshead"><h2>Für wen ist das Auto?</h2><p>Wählen Sie eine oder zwei Käufergruppen.</p></div><div class="clsgrid">${CLASSES.map(c => { const okc = !c.r || S.tech[c.r], n = C.cls.indexOf(c.id), tech = okc ? null : TECH.find(t => t.id === c.r);
    const top = Object.entries(c.w).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => W[k]).join(', ');
    return `<button class="clsc ${n >= 0 ? 'on' : ''} ${okc ? '' : 'lock'}" data-a="${n >= 0 ? 'clsClear' : 'clsPick'}" data-v="${n >= 0 ? n : c.id}" data-id="${c.id}" ${okc ? '' : 'disabled'}>${icon(c.ic)}<span class="ct"><b>${c.n}</b><small>${okc ? `Achten auf ${top}` : `${li('lock')}Forschung nötig${tech ? ` (ab ${tech.y})` : ''}`}</small><small>Marktpreis etwa ${money(expPrice(c.id, S.y))}</small></span>${n >= 0 ? `<i class="cn">${n ? 'Neben' : 'Haupt'}</i>` : ''}</button>`; }).join('')}</div>`;
}

/* Abschluss-Motor: Drehzahltest */
function efinalSide() {
  const e = calcEngine(D().E, S);
  return `<div class="bench"><div id="gauge">${gaugeSVG(800, e.lim, 0)}</div><div class="bctl"><button id="ign" class="bd ign" data-a="ignition">${li('key')}<span>${rev.run ? 'Motor aus' : 'Motor starten'}</span></button>
<button id="pedal"><b>Gas</b><small>gedrückt halten</small></button></div>
<div class="card"><div class="l">Name des Motors</div><input id="engName" class="nameIn" maxlength="24" value="${esc(D().E.name || e.name)}"></div></div>`;
}

function scrDesigner() {
  const d = D(), st = stepNow(), list = steps(), mk = d.mode === 'eng' ? 'maxE' : 'max'; d[mk] = Math.max(d[mk] || 0, d.step);
  const vis = list.filter(s => !s.hide), cur = vis.indexOf(st) >= 0 ? vis.indexOf(st) : vis.findIndex(s => s.t === st.t);
  const tabs = vis.map((s, i) => { const idx = list.indexOf(s), seen = idx <= d[mk]; return `<button class="tab ${i < cur ? 'done' : i === cur ? 'cur' : ''}" data-a="stepTo" data-v="${idx}" ${seen ? '' : 'disabled'}>${i < cur ? li('check') : `<i>${i + 1}</i>`}${s.t}</button>`; }).join('');
  const pages = st.pages || [], nx = d.page < pages.length - 1 ? pages[d.page + 1].t : (vis[cur + 1] || {}).t;
  const lab = (a, b) => `<span>${a}${b ? `<small>${b}</small>` : ''}</span>`;
  let goBtn = `<button class="bp go" data-a="next" ${canNext() ? '' : 'disabled'}>${d.mode === 'car' && st.id === 'final' ? lab('Name und Verkauf') : lab('Weiter', nx)}${li('right')}</button>`;
  if (st.id === 'engine') { const e = selEngine(), fit = e && calcEngine(e.d, S).disp <= bodyOf(d.C).cap; goBtn = `<button class="bp go" data-a="install" ${fit ? '' : 'disabled'}>${lab('Motor einbauen', e ? esc(e.name) : 'noch keiner da')}${li('right')}</button>`; }
  if (st.id === 'efinal') goBtn = `<button class="bp go" data-a="saveEngine">${lab('Motor fertigstellen')}${li('check')}</button>`;
  const cls = st.id === 'cls', bench = st.id === 'efinal';
  const center = cls ? `<div class="view clsv">${clsHTML()}</div>` : `<div class="view" id="view">${viewHTML()}</div><div class="meters" id="meters">${metersHTML()}</div>${bench ? '' : `<div class="quick" id="quick">${quickHTML()}</div>`}`;
  const right = bench ? efinalSide() : `<div id="opts" class="opts">${optsHTML()}</div>`;
  return `<div class="scr dscr">${hud(`${d.mode === 'eng' ? 'Motor ' : d.C.trimOf ? 'Linie ' : 'Schritt '}${cur + 1} von ${vis.length}`, st.id === 'crash' ? 'Crashtest' : st.t, 'dBack')}<div class="tabs" id="tabs">${tabs}</div>
<div class="des s-${st.id}"><div class="specs" id="specs">${specsHTML()}</div><div class="stage ${cls ? 'tall' : ''} ${d.mode === 'eng' ? 'bpgrid' : ''}">${center}</div><div class="rcol">${advNow()}${right}</div></div>
<div class="abar"><div class="acost" id="cost">${costHTML()}</div>${goBtn}</div></div>`;
}
function canNext() {
  const d = D(), st = stepNow();
  if (st.id === 'cls') return !!d.C.cls[0];
  if (d.mode === 'car' && st.id === 'final') return d.C.engine != null;
  return true;
}
function refreshParts() {
  const set = (id, h) => { const el = document.getElementById(id); if (el) el.innerHTML = h; };
  set('specs', specsHTML()); set('cost', costHTML()); set('view', viewHTML()); set('meters', metersHTML()); set('quick', quickHTML()); mount3D();
  const lc = document.getElementById('limits'); if (lc) lc.outerHTML = limitsCard();
}

/* ---------- Regionen ---------- */
function regCost(r) { if (S.regions[r.id]) return 0; const h = HQS.find(x => x.id === S.firm.hq); if (h && (h.reg === r.id || h.reg2 === r.id)) return 0; return 175000 * INF(S.y) * (S.tech.logistik ? .6 : 1) * (r.size > 50000 ? 1.4 : 1); }
function scrRegions() {
  const C = D().C, R = calcCar(C, S);
  const sel = C.regions, total = sel.reduce((a, id) => a + regCost(REGIONS.find(r => r.id === id)), 0);
  const r = UI.sel != null ? REGIONS.find(x => x.id === UI.sel) : null;
  const pins = REGIONS.map(x => { const bad = R.emis > emLimit(x, S.y), on = sel.includes(x.id); return `<button class="pin ${on ? 'on' : ''} ${bad ? 'bad' : ''}" style="left:${x.x}%;top:${x.y}%" data-a="regOpen" data-v="${x.id}"><i>${li(on ? 'check' : bad ? 'x' : 'plus')}</i><span>${x.n}</span></button>`; }).join('');
  let panel = '';
  if (r) {
    const lim = emLimit(r, S.y), pass = R.emis <= lim, on = sel.includes(r.id), c = regCost(r);
    const line = (ic, a, b, cl = '') => `<div class="rline ${cl}">${li(ic)}<span>${a}</span><b>${b}</b></div>`;
    panel = `<div class="rback" data-a="regClose"></div><div class="rpanel"><div class="pic">${regionPic(r)}</div><button class="ax" data-a="regClose" aria-label="Schließen">${li('x')}</button><h3>${r.n}</h3><p>${r.d}</p>
${line('leaf', 'Abgasnorm', lim === Infinity ? 'keine' : 'höchstens ' + lim + ' g/km')}${line(pass ? 'check' : 'x', 'Ihr Auto', `${Math.round(R.emis)} g/km – ${pass ? 'erlaubt' : 'nicht erlaubt'}`, pass ? 'ok' : 'no')}
${line('coins', 'Erschließung', c ? money(c) : (S.regions[r.id] ? 'schon bezahlt' : 'Heimatmarkt'))}${line('truck', 'Transport und Zoll', covered(S, r.id) ? 'keine' : '8 % vom Preis')}${line('users', 'Marktgröße', num(Math.round(r.size * Math.pow(1 + r.g, S.y - START_YEAR))) + ' Autos/Monat')}
<button class="${on ? 'bd' : 'bp'} wide" data-a="regToggle" data-v="${r.id}" ${pass ? '' : 'disabled'}>${on ? 'Abwählen' : 'Hier verkaufen'}</button></div>`;
  }
  const chips = REGIONS.map(x => `<button class="${sel.includes(x.id) ? 'on' : ''} ${R.emis > emLimit(x, S.y) ? 'bad' : ''}" data-a="regOpen" data-v="${x.id}">${sel.includes(x.id) ? li('check') : ''}${x.n}</button>`).join('');
  return `<div class="scr rscr"><div class="map"><div class="mapin">${worldSVG()}${pins}</div></div>${hud('Wo wird verkauft?', 'Regionen', 'regBack')}<div class="reglist">${chips}</div><div class="rfill"></div>
<div class="abar"><div class="acost"><small>${sel.length} ${sel.length === 1 ? 'Region' : 'Regionen'} · Erschließung</small><b>${total ? money(total) : 'kostenlos'}</b></div><button class="bp go" data-a="regNext" ${sel.length ? '' : 'disabled'}><span>Weiter<small>${sel.length ? 'Preis' : 'Region wählen'}</small></span>${li('right')}</button></div>${panel}</div>`;
}

/* ---------- Preis ---------- */
function scrPrice() {
  const C = D().C, R = calcCar(C, S), cost = R.cost;
  if (!C.price) C.price = Math.round(cost * 2.8 / 10) * 10;
  const ep = expPrice(C.cls[0], S.y) * clamp(classScore(R, C.cls[0], S.y), .6, 1.8);
  const p = C.price, min = Math.round(cost * .8), max = Math.round(cost * 7);
  return `<div class="scr pscr">${hud(esc(fullName(C)) || 'Verkauf', UI.priceModel ? 'Preis ändern' : 'Preis', 'priceBack')}<div class="price"><div class="a"><small>Verkaufspreis</small><div class="num" id="pv">${num(p)}</div>
<div class="mini"><small>Durchschnittlicher Marktpreis</small>${S.tech.sales ? `<b>${num(ep)}</b>` : `<b class="lk">${li('lock')}Forschung „Verkaufsabteilung“</b>`}</div></div>
<div class="b"><small>Kosten je Auto</small><div class="num">${num(cost)}</div><div class="mini"><small>Verdienst je Auto</small><b id="pm" class="${p - cost < 0 ? 'neg' : 'pos'}">${num(p - cost)}</b></div></div>
<div class="knob" id="pknob">${li('left')}<i></i>${li('right')}</div></div>
<div class="foot"><div class="prow"><button class="bd" data-pstep="-1" aria-label="Preis senken">${li('minus')}</button><div class="ptrack" id="ptrack">${S.tech.sales && ep > min && ep < max ? `<em style="left:calc(13px + (100% - 26px) * ${((ep - min) / (max - min)).toFixed(4)})" title="Marktpreis"></em>` : ''}<input type="range" id="priceR" min="${min}" max="${max}" step="10" value="${p}" data-r="car.price" aria-label="Autopreis" style="--p:${(p - min) / (max - min) * 100}%"></div><button class="bd" data-pstep="1" aria-label="Preis erhöhen">${li('plus')}</button></div>
<small>Leiste ziehen oder antippen${S.tech.sales ? ' · gelber Strich = Marktpreis' : ''}</small></div>
<div class="abar"><button class="bd" data-a="priceBack">Zurück</button><button class="bp go" data-a="priceOk"><span>${UI.priceModel ? 'Preis übernehmen' : 'Weiter<small>Produktion</small>'}</span>${li(UI.priceModel ? 'check' : 'right')}</button></div></div>`;
}

/* ---------- Produktion ---------- */
function capPerDay() { return (S.factory.lines + (S.plants || []).length) * 100 * (1 + S.factory.speed * 0.5); }
function scrProduction() {
  const C = D().C, R = calcCar(C, S), d = D();
  if (!d.units) d.units = 5000;
  const regs = C.regions.reduce((a, id) => a + regCost(REGIONS.find(r => r.id === id)), 0);
  const pres = 3e6 * INF(S.y), up = R.tooling + regs + (d.pres ? pres : 0);
  const busy = S.models.filter(m => m.order > m.made).length;
  const days = Math.ceil(d.units / (capPerDay() / (busy + 1)));
  const sw = (ic, t, s, a, on, extra = '') => `<button class="swr ${on ? 'on' : ''}" data-a="${a}" role="switch" aria-checked="${!!on}">${li(ic)}<span><b>${t}</b><small>${s}</small></span>${extra}<i class="sw"></i></button>`;
  return `<div class="scr">${hud('Letzter Schritt', 'Produktion', 'prodBack')}<div class="prodgrid"><div class="show">${showroom(C)}<h1>${esc(fullName(C))}</h1></div>
<div class="pside"><div class="card"><div class="slrow"><span>Stückzahl der ersten Auflage</span><b id="sv_units">${num(d.units)}</b></div><div class="sl"><button data-a="units" data-d="-1000" aria-label="Weniger">${li('minus')}</button><input type="range" min="1000" max="200000" step="1000" value="${d.units}" style="--p:${(d.units - 1000) / 1990}%" data-r="d.units"><button data-a="units" data-d="1000" aria-label="Mehr">${li('plus')}</button></div></div>
${sw('loop', 'Automatisch nachbauen', 'Startet eine neue Auflage, sobald das Lager leer wird', 'toggleAuto', d.auto)}${sw('horn', 'Auto-Präsentation', 'Mehr Aufmerksamkeit beim Start', 'togglePres', d.pres, `<em>${money(pres)}</em>`)}
<div class="card facts f3"><div><small>Werkzeuge und Regionen</small><b>${money(R.tooling + regs)}</b></div><div><small>Material der Auflage</small><b id="mc">${money(R.cost * d.units)}</b></div><div><small>Dauer</small><b id="pd">${num(days)} Tage</b></div></div>
<p class="note">Werkzeuge und Regionen zahlen Sie sofort, das Material nach und nach während der Produktion.</p></div></div>
<div class="abar"><div class="acost"><small>Sofort fällig</small><b class="${S.money < up ? 'neg' : ''}">${money(up)}</b></div><button class="bp go" data-a="startProd">Produktion starten${li('check')}</button></div></div>`;
}
/* Ausstellungsraum: Auto auf der Drehbühne mit Spiegelung */
function showroom(C, o = {wheels:1}) { const s = carSVG(C, o); return `<div class="shroom"><i class="beam"></i><i class="disc"></i><div class="cr rf">${s}</div><div class="cr">${s}</div></div>`; }
