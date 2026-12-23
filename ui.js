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
function toast(t) { const d = document.createElement('div'); d.textContent = t; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2600); }
/* Jedes schließbare Fenster hat oben ein ✕; Tippen daneben und Esc schließen ebenfalls */
function modal(html) {
  const back = html ? (html.match(/data-a="(closeModal|nameBack)"/) || [])[1] : '';
  $('#modal').innerHTML = html ? `<div class="dlg">${back ? `<button class="mx" data-a="${back}" aria-label="Schließen">✕</button>` : ''}${html}</div>` : '';
}
function modalOut() { const x = $('#modal .mx'); if (x) A[x.dataset.a](x); }
document.addEventListener('click', e => { if (e.target.id === 'modal') modalOut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') modalOut(); });
function hud(small, big, back) {
  const st = S && S.firm && S.firm.done;
  return `<div class="hud">${back !== false ? `<button class="back" data-a="${back || 'back'}">←</button>` : ''}
<div class="crumb"><small>${esc(small || '')}</small><b>${esc(big || '')}</b></div>
${st ? `<div class="chips"><span class="chip" title="Marktanteil"><i>👑</i>${dec(S.share || 0, 1)}%</span><span class="chip" title="Fans"><i>👥</i>${num(S.fans)}</span>
<span class="chip date" data-a="speedCycle" title="Zeit"><span>${S.y}</span><small>${S.speed ? '▶'.repeat(S.speed) : '❚❚'}</small></span><span class="chip hide-s">${MONTHS[S.m]}</span>
<span class="chip" title="Budget"><i>💵</i>${money(S.money)}</span><span class="chip" title="Forschungspunkte"><i>⚗</i>${Math.floor(S.rp)}</span></div>
<button class="hbtn gold" data-a="go" data-v="finance" title="Finanzen">$</button><button class="hbtn" data-a="go" data-v="hub" title="Büro">⌂</button>` : '<div class="chips"></div>'}</div>`;
}
function adv(text, who = 'Max Berger', eng) {
  if (!text) return '';
  return `<div class="adv">${eng ? engineerSVG() : advisorSVG()}<div class="bub" data-a="closeAdv"><b>${esc(who)}</b><p>${text}</p><small>Tippen zum Schließen</small></div></div>`;
}
function say(t, eng) { UI.msg = {t, eng}; }

/* ---------- Hauptmenü ---------- */
function scrMenu() {
  const has = !!loadRaw();
  return `<div class="scr"><div class="menu"><div class="hero"><h1>ERSCHAFFE DEINEN TRAUM!</h1>${heroSVG()}</div>
<div class="mpanel"><div class="brand"><b>⚙ AUTOWERK</b><i>Tycoon</i><small>Version ${APP_VERSION}</small></div>
<div class="mrow">${has ? '<button class="mbtn bd" style="width:64px" data-a="newGame" title="Neues Spiel">＋</button><button class="bs" style="flex:1" data-a="continue">▶ Weiterspielen</button>' : '<button class="bs" style="flex:1" data-a="newGame">▶ Neues Spiel</button>'}</div>
<button class="mbtn" data-a="changelog">📰 Neuigkeiten<span class="dot">!</span></button>
<button class="mbtn" data-a="settings">⚙ Einstellungen</button>
<button class="mbtn" data-a="help">❔ So wird gespielt</button></div></div></div>`;
}

/* ---------- Gründung ---------- */
const WIZ = ['name', 'logo', 'hq', 'goal', 'job', 'sum'];
function scrWiz() {
  const f = S.firm, st = WIZ[UI.step];
  const crumbs = {name:'Firmenname', logo:'Logowahl', hq:'Hauptsitz', goal:'Globales Ziel', job:'Beruf', sum:'Übersicht'};
  let body = '';
  if (st === 'name') body = `<h2>„Willkommen, Boss!“</h2><p class="say">💬 Wie soll unsere neue Autofirma heißen?</p>
<input class="nameIn" id="fname" maxlength="22" value="${esc(f.name)}" placeholder="Firmenname" autocomplete="off">
<div class="mrow"><button class="bp" data-a="wizNext" style="flex:1">✓ Ja, bestätigen</button><button class="bd" data-a="randName">🎲 Schlag etwas vor</button></div>`;
  if (st === 'logo') {
    const L = f.logo;
    const symT = LOGO_SYM.map((p, i) => `<button class="lthumb ${L.sym === i ? 'on' : ''}" data-a="logoSet" data-k="sym" data-v="${i}"><svg viewBox="0 0 100 100"><path d="${p}" fill="hsl(${L.h1},70%,58%)" fill-rule="evenodd" stroke="#0008" stroke-width="3"/></svg></button>`).join('');
    const shT = LOGO_SHAPE.map((p, i) => `<button class="lthumb ${L.shape === i ? 'on' : ''}" data-a="logoSet" data-k="shape" data-v="${i}"><svg viewBox="-4 -4 108 108"><path d="${p}" fill="hsl(${L.h2},70%,50%)" fill-rule="evenodd" stroke="#fff8" stroke-width="3"/></svg></button>`).join('');
    body = `<h2>„Großartig, weiter zum Logo“</h2><p class="say">💬 Unsere Designer haben einige Optionen vorbereitet, wie gefallen sie Ihnen?</p>
<div class="logoBox"><div class="lprev"><div id="logoPrev">${logoSVG(L)}</div><b>${esc(f.name)}</b></div><div class="lctl">
<div class="lpanel"><div class="lhead"><span>✱ Symbol</span><small>${L.sym + 1}/${LOGO_SYM.length}</small></div><div class="lstrip">${symT}</div>
<div class="lcol"><span>Farbe</span><input type="range" class="hue" min="0" max="360" value="${L.h1}" data-r="logo.h1"><i id="dot1" style="background:hsl(${L.h1},70%,55%)"></i></div></div>
<div class="lpanel"><div class="lhead"><span>■ Form</span><small>${L.shape + 1}/${LOGO_SHAPE.length}</small></div><div class="lstrip">${shT}</div>
<div class="lcol"><span>Farbe</span><input type="range" class="hue" min="0" max="360" value="${L.h2}" data-r="logo.h2"><i id="dot2" style="background:hsl(${L.h2},70%,55%)"></i></div></div></div></div>
<div class="mrow"><button class="bp" data-a="wizNext" style="flex:1">✓ Ja, bestätigen</button><button class="bd" data-a="randLogo">🎲 Schlag etwas vor</button></div>`;
  }
  if (st === 'hq') body = `<h2>Wo sollen wir unsere Zentrale eröffnen?</h2><p class="say">💬 Wir haben die Weltmärkte untersucht und möchten einige Optionen vorschlagen. Im Land des Hauptsitzes verkaufen Sie ohne Zusatzkosten.</p>
<div class="cities">${HQS.map(h => `<button class="city ${f.hq === h.id ? 'on' : ''}" data-a="pickHQ" data-v="${h.id}">${cityPic(h)}<small>${h.area}</small><b>${h.city}</b><span>${h.d}</span></button>`).join('')}</div>
<button class="bp" data-a="wizNext" ${f.hq ? '' : 'disabled'}>✓ Ja, bestätigen</button>`;
  if (st === 'goal') body = `<h2>Erzählen Sie uns das globale Ziel unserer Firma</h2><p class="say">💬 Wir würden gerne Ihre Meinung hören</p>
<div class="grid2">${GOALS.map(g => `<button class="pick ${f.goal === g.id ? 'on' : ''}" data-a="pickGoal" data-v="${g.id}"><span class="t">${g.n}</span><span class="d">${g.d}</span>${icon(g.ic)}</button>`).join('')}</div>
<button class="bp" data-a="wizNext">✓ Ja, bestätigen</button>`;
  if (st === 'job') body = `<h2>Erzählen Sie uns ein wenig über sich</h2><p class="say">Ihr Beruf kann beim Management helfen</p>
<div class="grid2">${JOBS.map(g => `<button class="pick ${f.job === g.id ? 'on' : ''}" data-a="pickJob" data-v="${g.id}"><span class="t">${g.n}</span><span class="d">${g.d}</span>${icon(g.ic)}</button>`).join('')}</div>
<button class="bp" data-a="wizNext">✓ Ja, bestätigen</button>`;
  if (st === 'sum') {
    const h = HQS.find(x => x.id === f.hq), g = GOALS.find(x => x.id === f.goal), j = JOBS.find(x => x.id === f.job);
    body = `<div style="text-align:center"><div style="width:140px;margin:0 auto">${logoSVG(f.logo, 'ls')}</div><h2 style="text-transform:none">${esc(f.name)}</h2></div>
<div class="sumrow"><div>${icon(g.ic, 'x').replace('class="x"', 'width="70" height="70"')}<small>Globales Ziel</small><b>${g.n}</b><span>${g.d}</span></div>
<div><div style="width:120px;margin:0 auto 6px">${cityPic(h)}</div><small>Hauptsitz</small><b>${h.city}</b><span>${h.d.split('.')[0]}.</span></div>
<div>${icon(j.ic, 'x').replace('class="x"', 'width="70" height="70"')}<small>Charakter</small><b>${j.n}</b><span>${j.d}</span></div></div>
<div class="mrow"><button class="bd" data-a="wizBack" style="flex:1">✕ Abbrechen</button><button class="bp" data-a="found" style="flex:1">✓ Ja, bestätigen</button></div>`;
  }
  return `<div class="scr">${hud(UI.step ? crumbs[WIZ[UI.step - 1]] : 'Hauptmenü', crumbs[st], 'wizBack')}
<div class="wiz"><div class="por">${advisorSVG()}</div><div class="wbody"><div class="who">◂ Max Berger</div>${body}</div></div></div>`;
}

/* ---------- Konstrukteur: Felder ---------- */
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
  return `<div class="card"><button class="info" data-a="info" data-k="${f.k}" data-o="${f.o}" title="Info">i</button><div class="l">${f.l}</div>
<div class="v ${dis ? 'lock' : ''}">${dis ? 'Nichts' : esc((L[cur] || L[0]).n)}</div>
<div class="pager"><button data-a="opt" data-o="${f.o}" data-k="${f.k}" data-d="-1" ${pos <= 0 || dis ? 'disabled' : ''}>◂</button><span>${dis ? '1/1' : (pos + 1) + '/' + av.length}</span><button data-a="opt" data-o="${f.o}" data-k="${f.k}" data-d="1" ${pos >= av.length - 1 || dis ? 'disabled' : ''}>▸</button></div>
${lt && !dis ? `<div class="hint">🔒 ${esc(nextLock.n)} – ${esc(lt)}</div>` : ''}</div>`;
}
function sldCard(f) {
  const obj = objOf(f.o), v = obj[f.k], p = (v - f.min) / (f.max - f.min) * 100;
  return `<div class="card"><button class="info" data-a="info" data-k="${f.k}" data-o="${f.o}" title="Info">i</button><div class="slrow"><span>${f.l}</span><b id="sv_${f.k}">${f.fmt ? f.fmt(v) : v + (f.u || '')}</b></div>
<div class="sl"><button data-a="sld" data-o="${f.o}" data-k="${f.k}" data-d="${-f.st}">−</button><input type="range" min="${f.min}" max="${f.max}" step="${f.st}" value="${v}" style="--p:${p}%" data-r="${f.o}.${f.k}"><button data-a="sld" data-o="${f.o}" data-k="${f.k}" data-d="${f.st}">+</button></div></div>`;
}
function morphCard(C) {
  if (!C.morph) C.morph = {};
  const M = [['len', 'Länge'], ['hgt', 'Höhe'], ['roof', 'Dachlinie (Stufe ↔ Fließheck)'], ['hood', 'Motorhaube'], ['clear', 'Bodenfreiheit']];
  return `<div class="card mcard"><button class="info" data-a="info" data-k="morph" data-o="car" title="Info">i</button><div class="slrow"><span>✎ Karosserie formen <small>(wie in Automation)</small></span><button class="bd" style="min-height:30px;padding:0 10px;font-size:12px" data-a="morphReset" title="Zurücksetzen">↺ Reset</button></div>
${M.map(([k, n]) => { const v = C.morph[k] || 0; return `<div class="mrowm"><span>${n}</span><input type="range" min="-10" max="10" step="1" value="${v}" style="--p:${(v + 10) * 5}%" data-r="car.morph.${k}"><b id="sv_m${k}">${v > 0 ? '+' : ''}${v}</b></div>`; }).join('')}
<div class="hint">Formänderungen wirken auf Luftwiderstand, Gewicht, Nutzwert, Fahrverhalten und Gelände.</div></div>`;
}
function qCard(o, key) {
  const obj = objOf(o); if (!obj.q) obj.q = {};
  const v = obj.q[key] || 0;
  return `<div class="card qcard"><button class="info" data-a="info" data-k="q" data-q="${key}" data-o="${o}" title="Info">i</button><div class="slrow"><span>⚙ Qualität <small>(wie in Automation)</small></span><b id="sv_q">${v > 0 ? '+' : ''}${v}</b></div>
<input type="range" min="-15" max="15" step="1" value="${v}" style="--p:${(v + 15) / 30 * 100}%" data-r="${o}.q.${key}"><div class="hint">Mehr Qualität verbessert die Werte, kostet aber mehr pro Stück.</div></div>`;
}
function limitsCard() {
  const e = calcEngine(D().E, S), L = e.limits, r = D().E.rpm; if (!L) return '';
  const row = (n, v) => `<span>${n}</span><b class="${r > v ? 'neg' : 'pos'}">${num(v)} U/Min</b>`;
  return `<div class="card" id="limits"><button class="info" data-a="info" data-k="limits" data-o="eng" title="Info">i</button><div class="l">Belastungsgrenzen</div><div class="kv" style="margin-top:4px">${row('Kolben', L.piston)}${row('Pleuel', L.rod)}${row('Kurbelwelle', L.crank)}${row('Ventiltrieb', L.valve)}<span>Ihr Begrenzer</span><b>${num(r)} U/Min</b></div>
<div class="hint">${e.over ? '⚠ Begrenzer über der Grenze – der Motor wird unzuverlässig!' : 'Alles im grünen Bereich.'}</div></div>`;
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
  {id:'body', t:'Karosserie'}, {id:'cls', t:'Klassifizierung'}, {id:'safety', t:'Sicherheit', q:1}, {id:'crash', t:'Sicherheit', hide:1},
  {id:'engine', t:'Motor'},
  {id:'gear', t:'Getriebe', q:1, pages:[{t:'Getriebe', f:[{k:'gearbox', l:'Getriebe', o:'car'}, {k:'gears', l:'Gänge', o:'car'}, {k:'diff', l:'Differenzial', o:'car'}, {k:'drive', l:'Antriebstyp', o:'car'}]},
    {t:'Assistenzsysteme', f:[{k:'assist', l:'Traktionshilfen', o:'car'}]}]},
  {id:'chassis', t:'Fahrwerk', q:1, pages:[{t:'Federung', f:[{k:'susp', l:'Aufhängung', o:'car'}]},
    {t:'Bremsen', f:[{k:'brakeR', l:'Heckbremsen', o:'car', list:() => OPT.brake}, {k:'brakeF', l:'Bremsen vorne', o:'car', list:() => OPT.brake},
      {k:'calR', l:'Hinterer Bremssattel', o:'car', list:() => OPT.caliper, dis:() => D().C.brakeR === 0}, {k:'calF', l:'Vorderer Bremssattel', o:'car', list:() => OPT.caliper, dis:() => D().C.brakeF === 0}]},
    {t:'Bremsengröße', f:[{s:1, k:'discR', l:'Bremsscheibengröße hinten', o:'car', min:170, max:400, st:5, u:' mm'}, {s:1, k:'discF', l:'Bremsscheibengröße vorne', o:'car', min:170, max:400, st:5, u:' mm'}]}]},
  {id:'tires', t:'Reifen', q:1, pages:[{t:'Reifenlieferant', brands:1}, {t:'Reifen', f:[{k:'tiretype', l:'Reifen', o:'car'}, {k:'rim', l:'Felgengröße', o:'car'}, {s:1, k:'tireW', l:'Reifenbreite', o:'car', min:135, max:335, st:5, u:' mm'}]}]},
  {id:'look', t:'Erscheinungsbild'},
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
function specList() {
  const d = D();
  if (d.mode === 'eng') {
    const e = calcEngine(d.E, S);
    const fake = Object.assign(newCar(S), {body:'limo'});
    const R = calcCar(fake, S, {d: d.E});
    return [['⚡', 'Leistung', Math.round(e.peakP) + ' <em>PS</em>'], ['⚙', 'Drehmoment', Math.round(e.peakT) + ' <em>NM</em>' + (e.kind === 'ice' ? '<em class="at">bei ' + num(e.peakTr) + '/min</em>' : '')],
      e.kind === 'ev' ? ['🔋', 'Batterie', d.E.evkwh + ' <em>kWh</em>'] : ['▯', 'Motorvolumen', dec(e.disp, 2) + ' <em>L</em>'], ['💧', 'Wirtschaftlichkeit', Math.round(e.eff) + ' <em>%</em>'],
      ['🔧', 'Zuverlässigkeit', Math.round(e.rel) + ' <em>%</em>'], ['〰', 'Laufruhe', Math.round(e.lauf) + ' <em>%</em>'], ['☁', 'Emissionen', Math.round(R.emis) + ' <em>G/KM</em>'], ['🛠', 'Reparaturkosten', money(e.repair)],
      ['⚖', 'Gewicht', Math.round(e.weight) + ' <em>KG</em>'], ['⟳', 'Max. Drehzahl', (e.kind === 'ev' ? '–' : d.E.rpm) + ' <em>U/Min</em>'], [e.over ? '⚠' : '✓', 'Sichere Drehzahl', e.kind === 'ev' ? '–' : e.safe + ' <em>U/Min</em>', e.over]];
  }
  const R = calcCar(viewCar(), S);
  const e = R.eng;
  return [['⚡', 'Leistung', Math.round(R.ps) + ' <em>PS</em>'], ['⚙', 'Drehmoment', e ? Math.round(e.peakT) + ' <em>NM</em>' + (e.kind === 'ice' ? '<em class="at">bei ' + num(e.peakTr) + '/min</em>' : '') : '–'],
    ['▯', 'Motorvolumen', e ? (e.kind === 'ev' ? 'E-Motor' : dec(e.disp, 1) + ' <em>L</em>') : '–'],
    ['💧', 'Verbrauch', e ? (R.ev ? dec(R.kwh100) + ' <em>kWh/100KM</em>' : dec(R.fuel) + ' <em>L/100KM</em>') : '–'],
    ['🔧', 'Zuverlässigkeit', Math.round(R.rel) + ' <em>%</em>'], ['☁', 'Emissionen', e ? Math.round(R.emis) + ' <em>G/KM</em>' : '–'],
    ['🛠', 'Reparaturkosten', e ? money(R.repair) : '–'], ['⚖', 'Gewicht', Math.round(R.kg) + ' <em>KG</em>'],
    ['⟳', 'Max. Drehzahl', e && e.kind === 'ice' ? e.lim + ' <em>U/Min</em>' : '–'], ['🏁', '0-100', e ? dec(R.acc) + ' <em>SEK</em>' : '–'], ['➤', 'Höchstgeschw.', e ? Math.round(R.vmax) + ' <em>KM/H</em>' : '–'],
    ['🛡', 'Sicherheit', dec(R.stars) + ' <em>/ 5</em>']];
}
function specsHTML() {
  const views = ['Spezifikationen', 'Leistungskurve', 'Marktbewertung'];
  let inner = '';
  if (UI.specView === 0) inner = specList().map(r => `<div class="sp ${r[3] ? 'warn' : ''}" data-a="info" data-spec="${r[1]}" role="button"><i>${r[0]}</i><span>${r[1]} <u class="ii">i</u></span><b>${r[2]}</b></div>`).join('');
  else if (UI.specView === 1) inner = `<div class="box" style="padding:6px"><svg class="dyno" id="dyno" viewBox="0 0 300 220">${dynoSVG()}</svg></div><div class="sp"><i>━</i><span style="color:#ffb347">Leistung (PS)</span></div><div class="sp"><i>━</i><span style="color:#5fb0ff">Drehmoment (Nm)</span></div>`;
  else inner = marketHTML();
  const se = D().mode !== 'eng' && stepNow().id === 'engine' ? selEngine() : null;
  const note = se ? `<div class="spnote">Werte mit <b>${esc(se.name)}</b>${se.id === D().C.engine ? ' · eingebaut' : ' · noch nicht eingebaut'}</div>` : '';
  return `<button class="sh" data-a="specView">⌄ ${views[UI.specView]} ⌄</button>${note}${inner}`;
}
function curEngineData() { const d = D(); if (d.mode === 'eng') return d.E; const e = S.engines.find(x => x.id === viewCar().engine); return e ? e.d : null; }
function dynoSVG() {
  const E = curEngineData(); if (!E) return '<text x="150" y="110" fill="#93a3c8" text-anchor="middle" font-size="14">Noch kein Motor</text>';
  const eng = calcEngine(E, S), pts = engineCurve(E, S, eng);
  const maxR = pts[pts.length - 1].r, maxV = Math.max(...pts.map(p => Math.max(p.t, p.p))) * 1.15 || 1;
  const X = r => 30 + r / maxR * 260, Y = v => 195 - v / maxV * 180;
  const line = k => pts.map((p, i) => (i ? 'L' : 'M') + X(p.r).toFixed(1) + ' ' + Y(p[k]).toFixed(1)).join('');
  let grid = '';
  for (let r = 1000; r < maxR; r += 1000) grid += `<path d="M${X(r)} 15 V195" stroke="#ffffff12"/><text x="${X(r)}" y="210" font-size="10" fill="#93a3c8" text-anchor="middle">${r / 1000}k</text>`;
  const safeX = eng.kind === 'ice' ? `<path d="M${X(Math.min(eng.safe, maxR))} 15 V195" stroke="#ff5a4e" stroke-dasharray="4 3"/>` : '';
  return `${grid}${safeX}<path d="M30 195 H290" stroke="#ffffff40"/><path d="${line('t')}" stroke="#5fb0ff" stroke-width="2.5" fill="none"/><path d="${line('p')}" stroke="#ffb347" stroke-width="2.5" fill="none"/>
<text x="34" y="26" font-size="11" fill="#ffb347">${Math.round(eng.peakP)} PS</text><text x="34" y="40" font-size="11" fill="#5fb0ff">${Math.round(eng.peakT)} Nm</text>`;
}
function marketHTML() {
  const C = viewCar(); if (D().mode === 'eng' || C.engine == null) return '<div class="sp"><span>Erst nach dem Motoreinbau</span></div>';
  const R = calcCar(C, S);
  return C.cls.filter(Boolean).map(id => {
    const c = CLASSES.find(x => x.id === id), q = classScore(R, id, S.y);
    return `<div class="sp"><i>${q >= 1 ? '▲' : '▼'}</i><span>${c.n}</span><b style="color:${q >= 1 ? 'var(--ok)' : q > .85 ? 'var(--gold)' : 'var(--bad)'}">${Math.round(q * 100)} <em>%</em></b></div>`;
  }).join('') + '<div class="sp"><span style="font-size:12px">100 % = Durchschnitt der Konkurrenz in diesem Jahr</span></div>' +
  Object.entries(ratings(R)).map(([k, v]) => `<div class="sp"><span>${{perf:'Leistung', eco:'Sparsamkeit', rel:'Zuverlässigkeit', comfort:'Komfort', safety:'Sicherheit', util:'Nutzwert', handling:'Fahrverhalten', offroad:'Gelände', prestige:'Prestige'}[k]}</span><b>${Math.round(v)} <em>/ ${Math.round(expect(k, S.y))}</em></b></div>`).join('');
}
function costHTML() {
  const d = D();
  if (d.mode === 'eng') return `<small>Selbstkostenpreis Motor</small><b>💵 ${money(calcEngine(d.E, S).cost)}</b>`;
  const st = stepNow();
  if (st.id === 'body' || st.id === 'cls') return `<small>Kosten für Produktionsausstattung</small><b style="font-size:30px">💵 ${money(calcCar(d.C, S).tooling)}</b>`;
  return `<small>Selbstkostenpreis</small><b>💵 ${money(calcCar(viewCar(), S).cost)}</b>`;
}
function meter(lbl, v, ic = '') { return `<div class="meter"><small>${ic} ${lbl}</small><div class="mbar"><span>${dec(v, v < 10 ? 1 : 0)}%</span><div><i class="${v < 25 ? 'lo' : ''}" style="width:${clamp(v, 0, 100)}%"></i></div><span>100%</span></div></div>`; }
function metersHTML() {
  const d = D(); if (d.mode === 'eng') {
    const e = calcEngine(d.E, S), b = bodyOf(d.C);
    if (e.kind === 'ev') return '';
    return `<div class="meter" style="max-width:420px"><small>▲ Karosseriekapazität</small><div class="mbar"><span>${dec(e.disp, 2)} L.</span><div><i class="${e.disp > b.cap ? 'lo' : ''}" style="width:${clamp(e.disp / b.cap * 100, 1, 100)}%"></i></div><span>${b.cap} L.</span></div></div>`;
  }
  const st = stepNow().id, R = calcCar(viewCar(), S);
  if (st === 'body') return `<div class="meter" style="max-width:420px"><small>▲ Karosseriekapazität</small><div class="mbar"><span>max.</span><div><i style="width:${bodyOf(d.C).cap / 7 * 100}%"></i></div><span>${bodyOf(d.C).cap} L.</span></div></div>`;
  if (st === 'safety') return meter('Sicherheit', R.safety, '🛡') + `<div class="meter"><small>Grundgewicht der Karosserie</small><div class="mbar"><span>800</span><div><i style="width:${clamp((bodyOf(d.C).w * OPT.material[d.C.material].w - 400) / 16, 0, 100)}%"></i></div><span>2000</span></div></div>`;
  if (['gear', 'chassis', 'tires'].includes(st)) return meter('Fahrverhalten', R.handling, '◉') + meter('Gelände', R.offroad, '▲');
  if (st === 'look') return meter('Attraktivität', R.att, '🔥');
  if (st === 'inside') return meter('Komfort', R.comfort, '🛋') + meter('Prestige', R.prestige, '💎');
  if (st === 'aero') return meter('Fahrverhalten', R.handling, '◉');
  return '';
}
function v3d(svg, spec) {
  UI._v3d = spec;
  if (UI.v2d || !window.View3D || !View3D.ok) return svg;
  const views = spec.k === 'car' ? [['three', 'Schräg'], ['side', 'Seite'], ['front', 'Front'], ['rear', 'Heck']] : [];
  return `<div class="v3d" id="v3d"><div class="v3dfb">${svg}</div><div class="v3dbar">${views.map(v => `<button class="${(UI.cam || 'three') === v[0] ? 'on' : ''}" data-a="camSet" data-v="${v[0]}">${v[1]}</button>`).join('')}<button data-a="spin3d" title="Automatisch drehen">⟲</button><button data-a="toggle2d">2D</button></div><div class="v3dhint">Ziehen zum Drehen · Zwei Finger zum Zoomen</div></div>`;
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
    if (st === 'efinal') { const e = calcEngine(d.E, S); return `<div class="dynobig"><div class="dhead"><span>Leistungsprüfstand</span><b style="color:#ffb347">${Math.round(e.peakP)} PS @ ${num(e.peakPr)}</b><b style="color:#5fb0ff">${Math.round(e.peakT)} Nm @ ${num(e.peakTr)}</b></div><svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet">${dynoSVG()}</svg></div>`; }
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
function nameCard() { const C = D().C; return `<button class="card ncard" data-a="nameEdit"><span><small>Name des Autos</small><b>${C.name ? esc(fullName(C)) : 'Jetzt benennen'}</b></span><em>✎ Ändern</em></button>`; }
function optsHTML() { const d = D(), id = stepNow().id; return (d.mode === 'car' && (id === 'body' || id === 'final' || (id === 'cls' && d.C.trimOf)) ? nameCard() : '') + optsInner(); }
function optsInner() {
  const d = D(), st = stepNow(), C = d.C;
  if (st.id === 'body') {
    const b = bodyOf(C), g = genOf(C), gens = BODY_GENS[C.body];
    const mini = (body, gi) => carSVG(Object.assign({}, C, {body, gen:gi, year:BODY_GENS[body][gi][0], seats:-1, color:{h:215, s:6, l:74}, rim:Math.max(0, RIM_SIZES.findIndex(r => r[0] === ERAS[BODY_GENS[body][gi][2]].rimSize)), rimStyle:ERAS[BODY_GENS[body][gi][2]].rimStyle, chrome:1, ww:ERAS[BODY_GENS[body][gi][2]].ww}), {raw:1, wheels:1});
    const gal = BODIES.map(x => { const lock = x.y > S.y, gi = genIdxFor(x.id, Math.max(S.y, x.y));
      return `<button class="btile ${x.id === C.body ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="bodySet" data-v="${x.id}" ${lock ? 'disabled' : ''}>${mini(x.id, gi)}<b>${x.n}</b>${lock ? `<small>🔒 ab ${x.y}</small>` : `<small>${BODY_GENS[x.id].filter(q => q[0] <= S.y).length} Designs</small>`}</button>`; }).join('');
    const gstrip = gens.map((q, i) => { const lock = q[0] > S.y; return `<button class="gtile ${i === g.i ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="genSet" data-v="${i}" ${lock ? 'disabled' : ''}>${mini(C.body, i)}<b>${q[1]}</b><small>${lock ? '🔒 ' : ''}${q[0]} · ${ERAS[q[2]].n}</small></button>`; }).join('');
    const ageY = Math.max(0, S.y - g.y), att = Math.round(clamp(106 - ageY * 3.2, 40, 120));
    return `<div class="ohead"><div class="t">Design-Generation · ${b.n}</div></div><div class="gstrip">${gstrip}</div>
<div class="card kv"><span>Design</span><b>${g.n} (${g.y})</b><span>Attraktivität des Designs</span><b class="${att >= 90 ? 'pos' : att < 70 ? 'neg' : ''}">${att} %</b><span>Max. Motorvolumen</span><b>${b.cap} L</b><span>Sitzplätze</span><b>${b.seats.join(' / ')}</b><span>Nutzwert</span><b>${Math.round(b.u * 100)} %</b></div>
<div class="card"><div class="hint" style="font-size:13px">Neue Designs wirken modern und verkaufen sich besser. Ältere sind billiger in der Ausstattung, veralten aber schneller.</div></div>
${morphCard(C)}
<div class="ohead"><div class="t">Fahrzeugauswahl · ${BODIES.filter(x => x.y <= S.y).length}/${BODIES.length}</div></div><div class="bgal">${gal}</div>`;
  }
  if (st.id === 'safety') return qCard('car', 'safety') + [{k:'material', l:'Karosseriematerial', o:'car'}, {k:'airbag', l:'Airbags', o:'car'}, {k:'passive', l:'Passive Sicherheit', o:'car'}].map(optCard).join('');
  if (st.id === 'crash') { const R = calcCar(C, S); return `<div class="card"><div class="l">Sicherheitsbewertung</div><div class="v">${'★'.repeat(Math.floor(R.stars))}${'☆'.repeat(5 - Math.floor(R.stars))}</div><div class="hint" style="font-size:14px">Die Erwartung der Käufer steigt jedes Jahr. Ab 1990 achten sie besonders auf Sicherheit.</div></div>`; }
  if (st.id === 'engine') {
    const list = S.engines.filter(e => !e.hidden), e = list[UI.sel], b = bodyOf(C);
    const ce = e ? calcEngine(e.d, S) : null;
    return `<div class="card"><div class="l">Motor</div><div class="v">${e ? esc(e.name) : '—'}</div><div class="pager"><button data-a="engSel" data-d="-1" ${UI.sel <= 0 ? 'disabled' : ''}>◂</button><span>${list.length ? UI.sel + 1 : 0}/${list.length}</span><button data-a="engSel" data-d="1" ${UI.sel >= list.length - 1 ? 'disabled' : ''}>▸</button></div>
${ce ? `<div class="kv" style="margin-top:8px"><span>Leistung</span><b>${Math.round(ce.peakP)} PS</b><span>Volumen</span><b>${ce.kind === 'ev' ? 'E-Motor' : dec(ce.disp, 2) + ' L'}</b><span>Kosten (heute)</span><b>${money(ce.cost)}</b><span>Gebaut</span><b>${e.year}</b></div>${ce.disp > b.cap ? '<div class="hint neg">Zu groß für diese Karosserie!</div>' : ''}` : ''}</div>
<div class="mrow"><button class="bs" style="flex:1" data-a="newEngine">⚙ Motor erstellen</button>${e ? `<button class="bd" data-a="editEngine" title="Als Vorlage">✎</button><button class="bd" data-a="delEngine" title="Löschen">🗑</button>` : ''}</div>`;
  }
  if (st.id === 'look') {
    const c = C.color;
    return `<button class="bs wide" data-a="randLook">Zufälliges Aussehen</button>
<div class="card"><div class="slrow"><span>Hauptfarbe – Farbton</span></div><input type="range" class="hue" min="0" max="360" value="${c.h}" data-r="car.color.h"></div>
<div class="card"><div class="slrow"><span>Sättigung</span><b id="sv_cs">${c.s}%</b></div><input type="range" min="0" max="100" value="${c.s}" style="--p:${c.s}%" data-r="car.color.s"></div>
<div class="card"><div class="slrow"><span>Helligkeit</span><b id="sv_cl">${c.l}%</b></div><input type="range" min="8" max="92" value="${c.l}" style="--p:${(c.l - 8) / 84 * 100}%" data-r="car.color.l"></div>
<div class="card"><button class="info" data-a="info" data-k="finish" data-o="car" title="Info">i</button><div class="l">Lackart</div><div class="pager fin">${FINISHES.map((f, i) => `<button class="${(C.finish || 0) === i ? 'chosen' : ''}" data-a="finishSet" data-v="${i}" ${f.y > S.y ? 'disabled' : ''}>${f.y > S.y ? '🔒 ' : ''}${f.n}</button>`).join('')}</div><div class="hint" style="font-size:13px;margin-top:6px">${FINISHES[C.finish || 0].d}${FINISHES[C.finish || 0].c ? ` · +${money(FINISHES[C.finish || 0].c * INF(S.y))} je Auto` : ''}</div></div>
${optCard({k:'rimStyle', l:'Felgendesign', o:'car'})}
${genOf(C).E.bump === 'chrome' ? `<div class="card"><div class="l">Chromteile</div><div class="pager"><button class="${C.chrome ? '' : 'chosen'}" data-a="chrome" data-v="0">Aus</button><button class="${C.chrome ? 'chosen' : ''}" data-a="chrome" data-v="1">An</button></div></div>
<div class="card"><div class="l">Weißwandreifen</div><div class="pager"><button class="${C.ww ? '' : 'chosen'}" data-a="wwSet" data-v="0">Aus</button><button class="${C.ww ? 'chosen' : ''}" data-a="wwSet" data-v="1">An</button></div></div>` : ''}`;
  }
  if (st.id === 'aero') {
    return `<div class="card"><div class="slrow"><span>Auftrieb ↔ Abtrieb</span><b id="sv_aero">${100 - C.aero}% / ${C.aero}%</b></div><input type="range" min="0" max="100" value="${C.aero}" style="--p:${C.aero}%" data-r="car.aero"></div>
${optCard({k:'spoiler', l:'Spoiler', o:'car'})}<div class="card"><div class="hint" style="font-size:14px">Mehr Abtrieb drückt das Auto auf die Straße: besseres Fahrverhalten, aber mehr Luftwiderstand.</div></div>`;
  }
  if (st.id === 'final') {
    const R = calcCar(C, S), tab = UI.ftab || 0;
    const segs = `<div class="segs">${['Testwerte', 'Zielgruppen'].map((t, i) => `<button class="${tab === i ? 'on' : ''}" data-a="ftab" data-v="${i}">${t}</button>`).join('')}</div>`;
    if (tab === 1) {
      return segs + `<div class="card"><div class="l">Eignung je Käufergruppe (100 % = Konkurrenz)</div>${CLASSES.map(c => { const q = classScore(R, c.id, S.y), on = C.cls.includes(c.id);
        return `<div class="tbar ${on ? 'on' : ''}"><span>${on ? '★ ' : ''}${c.n}</span><div><i style="width:${clamp(q * 50, 1, 100)}%;background:${q >= 1 ? 'var(--ok)' : q > .85 ? 'var(--gold)' : 'var(--bad)'}"></i></div><b>${Math.round(q * 100)}%</b></div>`; }).join('')}
<div class="hint">★ = gewählte Klasse. Über 100 % verkauft sich das Auto besser als die Konkurrenz.</div></div>`;
    }
    const rt = ratings(R);
    const T = [['Fahrbarkeit', R.drive], ['Sportlichkeit', rt.perf * .6 + rt.handling * .4], ['Komfort', R.comfort], ['Prestige', R.prestige], ['Sicherheit', R.safety], ['Praktikabilität', R.util], ['Nutzwert', R.nutz], ['Gelände', R.offroad], ['Zuverlässigkeit', R.rel], ['Sparsamkeit', rt.eco], ['Attraktivität', Math.min(100, R.att)]];
    return segs + `<div class="card">${T.map(([n, v]) => `<div class="tbar" data-a="info" data-spec="${n}" role="button"><span>${n} <u class="ii">i</u></span><div><i style="width:${clamp(v, 1, 100)}%;background:hsl(${clamp(v, 0, 100) * 1.2},70%,50%)"></i></div><b>${Math.round(v)}</b></div>`).join('')}</div>`;
  }
  if (st.id === 'efinal') return '';
  if (st.id === 'cls') return CLASSES.map(c => { const okc = !c.r || S.tech[c.r]; const top = Object.entries(c.w).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => ({price:'Preis', eco:'Verbrauch', rel:'Zuverlässigkeit', comfort:'Komfort', safety:'Sicherheit', util:'Nutzwert', perf:'Leistung', handling:'Fahrverhalten', offroad:'Gelände', prestige:'Prestige'}[k])).join(', ');
    return `<div class="card" style="${okc ? '' : 'opacity:.5'}"><div class="l">${c.n}${okc ? '' : ' 🔒'}</div><div class="hint" style="font-size:13px">Käufer achten auf: ${top}. Marktpreis ≈ ${money(expPrice(c.id, S.y))}</div></div>`; }).join('');
  const pages = st.pages || [], p = pages[d.page] || pages[0];
  let head = '';
  if (pages.length > 1) head = `<div class="ohead"><button class="nav" data-a="page" data-d="-1">◂</button><div class="t">${p.t}<span class="pg">${pages.map((_, i) => `<u class="${i === d.page ? 'on' : ''}"></u>`).join('')}</span></div><button class="nav" data-a="page" data-d="1">▸</button></div>`;
  else head = `<div class="ohead"><div class="t">${p.t}</div></div>`;
  const qc = st.q && d.page === 0 ? qCard(d.mode === 'eng' ? 'eng' : 'car', st.id) : '';
  if (p.brands) return head + qc + TIRE_BRANDS.map(t => `<button class="tire ${C.tireBrand === t.id ? 'chosen' : ''}" data-a="brand" data-v="${t.id}"><b style="color:${t.col}">${t.n}</b><div class="pc">${t.pros.map(x => `<span class="pos">▲ ${x}</span>`).join('')}${t.cons.map(x => `<span class="neg">▼ ${x}</span>`).join('')}</div></button>`).join('');
  return head + qc + p.f.map(f => f.s ? sldCard(f) : optCard(f)).join('') + (p.limits ? limitsCard() : '');
}

/* Klassifizierung: eigene Ansicht */
function clsHTML() {
  const C = D().C;
  const slot = i => { const c = CLASSES.find(x => x.id === C.cls[i]); return `<button class="box slot" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px" data-a="clsClear" data-v="${i}">${c ? `${icon(c.ic, 'x').replace('class="x"', 'width="54" height="54"')}<b class="up">${c.n}</b><small style="color:var(--dim)">Tippen zum Entfernen</small>` : `<span style="font-size:22px">🪝</span><span style="color:#c7d2ee">Klassenkarte hierher legen</span><small style="color:var(--dim)">${i ? 'optional' : 'Hauptklasse'}</small>`}</button>`; };
  return `<div style="display:flex;gap:14px;width:100%;margin-bottom:12px">${slot(0)}${slot(1)}</div><h2 style="font-size:clamp(22px,4vw,40px);text-align:center;margin:6px 0 10px">FAHRZEUGKLASSIFIZIERUNG</h2>
<div class="clsrow">${CLASSES.map(c => { const okc = !c.r || S.tech[c.r]; const on = C.cls.includes(c.id);
    return `<button class="tile ${okc ? '' : 'lock'} ${on ? 'chosen' : ''}" style="flex:0 0 120px;align-items:center;text-align:center" data-a="clsPick" data-v="${c.id}" ${okc ? '' : 'disabled'}>${icon(c.ic, 'x').replace('class="x"', 'width="60" height="60"')}<b class="up" style="font-size:14px">${c.n}</b>${okc ? '' : '<small>🔒 Forschung</small>'}</button>`; }).join('')}</div>`;
}

/* Abschluss-Motor: Drehzahltest */
function efinalSide() {
  const e = calcEngine(D().E, S);
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div id="gauge" style="width:min(240px,100%)">${gaugeSVG(800, e.lim, 0)}</div>
<button id="ign" class="bs ign" data-a="ignition">${rev.run ? '⏻ Motor aus' : '🔑 Motor starten'}</button>
<button id="pedal" class="bs" style="width:150px;height:150px;flex-direction:column;border-radius:14px;background:repeating-linear-gradient(0deg,#cfd4db 0 14px,#9aa1ab 14px 18px);font-size:13px">👇<br>Gaspedal<br>gedrückt halten</button>
<div class="card" style="width:100%"><div class="l">Motorname</div><input id="engName" class="nameIn" style="font-size:18px;margin:4px 0 0" maxlength="24" value="${esc(D().E.name || e.name)}"></div></div>`;
}

function scrDesigner() {
  const d = D(), st = stepNow(), list = steps();
  const vis = list.filter(s => !s.hide), cur = vis.indexOf(st) >= 0 ? vis.indexOf(st) : vis.findIndex(s => s.t === st.t);
  const tabs = vis.map((s, i) => ({s, i})).map(x => `<span class="tab ${x.i < cur ? 'done' : x.i === cur ? 'cur' : ''}">${x.i < cur ? '✓ ' : ''}${x.s.t}</span>`).join('');
  const prev = d.step > 0 ? list[d.step - 1].t : (d.mode === 'eng' ? 'Motor' : 'Hauptmenü');
  let goBtn = `<button class="bp go" data-a="next" ${canNext() ? '' : 'disabled'}>✓ Fortfahren</button>`;
  if (st.id === 'engine') { const e = S.engines.filter(x => !x.hidden)[UI.sel]; goBtn = `<button class="bp go" data-a="install" ${e && calcEngine(e.d, S).disp <= bodyOf(d.C).cap ? '' : 'disabled'}>🪝 Motor installieren</button>`; }
  if (st.id === 'efinal') goBtn = `<button class="bp go" data-a="saveEngine">⚙ Erstellung starten</button>`;
  const center = st.id === 'cls' ? `<div class="view" style="flex-direction:column;justify-content:flex-start;padding-top:8px">${clsHTML()}</div>` :
    `<div class="cost" id="cost">${costHTML()}</div><div class="view" id="view">${viewHTML()}</div><div class="meters" id="meters">${metersHTML()}</div>`;
  const right = st.id === 'efinal' ? efinalSide() : `<div id="opts" class="opts">${optsHTML()}</div>`;
  const hint = !canNext() && st.id === 'cls' ? '<div class="hint" style="color:var(--gold)">Mindestens eine Klasse wählen</div>' : '';
  return `<div class="scr">${hud(prev, st.id === 'crash' ? 'Sicherheitsbewertung' : st.t, 'dBack')}<div class="des">
<div class="specs" id="specs">${specsHTML()}</div>
<div class="stage ${st.id === 'cls' ? 'tall' : ''} ${d.mode === 'eng' ? 'bpgrid' : ''}"><div class="tabs" id="tabs">${tabs}</div>${center}${hint}${goBtn}</div>
<div class="rcol">${right}</div></div>${UI.msg ? adv(UI.msg.t, UI.msg.eng ? 'Ingenieur' : 'Max Berger', UI.msg.eng) : ''}</div>`;
}
function canNext() {
  const d = D(), st = stepNow();
  if (st.id === 'cls') return !!d.C.cls[0];
  if (d.mode === 'car' && st.id === 'final') return d.C.engine != null;
  return true;
}
function refreshParts() {
  const set = (id, h) => { const el = document.getElementById(id); if (el) el.innerHTML = h; };
  set('specs', specsHTML()); set('cost', costHTML()); set('view', viewHTML()); set('meters', metersHTML()); mount3D();
  const lc = document.getElementById('limits'); if (lc) lc.outerHTML = limitsCard();
}

/* ---------- Regionen ---------- */
function regCost(r) { if (S.regions[r.id]) return 0; const h = HQS.find(x => x.id === S.firm.hq); if (h && (h.reg === r.id || h.reg2 === r.id)) return 0; return 175000 * INF(S.y) * (S.tech.logistik ? .6 : 1) * (r.size > 50000 ? 1.4 : 1); }
function scrRegions() {
  const C = D().C, R = calcCar(C, S);
  const sel = C.regions, total = sel.reduce((a, id) => a + regCost(REGIONS.find(r => r.id === id)), 0);
  const r = UI.sel != null ? REGIONS.find(x => x.id === UI.sel) : null;
  const pins = REGIONS.map(x => { const lim = emLimit(x, S.y), bad = R.emis > lim; return `<button class="pin ${sel.includes(x.id) ? 'on' : ''} ${bad ? 'bad' : ''}" style="left:${x.x}%;top:${x.y}%" data-a="regOpen" data-v="${x.id}"><i></i>${x.n}</button>`; }).join('');
  let panel = '';
  if (r) {
    const lim = emLimit(r, S.y), pass = R.emis <= lim, on = sel.includes(r.id), c = regCost(r);
    panel = `<div class="rpanel"><div class="pic">${regionPic(r)}</div><button class="back" style="position:absolute;left:10px;top:10px" data-a="regClose">←</button><h3>${r.n.toUpperCase()}</h3><p>${r.d}</p>
<div class="rline"><span>🍃 Umweltstandard</span><span>${lim === Infinity ? 'keiner' : lim + ' G/KM'}</span></div><div class="rline ${pass ? 'ok' : 'no'}"><span>${pass ? '✓ Bestanden' : '✕ Nicht bestanden – Ihr Auto: ' + Math.round(R.emis) + ' g/km'}</span></div>
<div class="rline"><span>💰 Preis</span><span>${c ? money(c) : (S.regions[r.id] ? 'bereits erschlossen' : 'Heimatmarkt')}</span></div>
<div class="rline" style="font-weight:400"><span>🚚 Transport / Zoll</span><span>${covered(S, r.id) ? 'keiner (eigenes Werk)' : '8 % vom Preis'}</span></div>
<div class="rline" style="font-weight:400"><span>Marktgröße</span><span>${num(r.size * Math.pow(1 + r.g, S.y - START_YEAR))} Autos/Monat</span></div>
<div style="padding:14px 18px"><button class="bp wide" data-a="regToggle" data-v="${r.id}" ${pass ? '' : 'disabled'}>${on ? '✕ Abwählen' : '✓ Auswählen'}</button></div></div>`;
  }
  const chips = REGIONS.map(x => `<button class="${sel.includes(x.id) ? 'on' : ''} ${R.emis > emLimit(x, S.y) ? 'bad' : ''}" data-a="regOpen" data-v="${x.id}">${sel.includes(x.id) ? '✓ ' : ''}${x.n}</button>`).join('');
  return `<div class="scr"><div class="map"><div class="mapin">${worldSVG()}${pins}</div></div>${hud('Autoerstellung', 'Verkaufsregionen', 'regBack')}<div class="reglist">${chips}</div>
<div class="regtitle"><h2>VERKAUFSREGIONEN AUSWÄHLEN</h2><div class="cost" style="display:inline-block"><small>Preis</small><b>💵 ${money(total)}</b></div></div>
<div class="regGo"><button class="bp" data-a="regNext" ${sel.length ? '' : 'disabled'}>${sel.length ? '✓ Fortfahren' : 'Nicht verfügbar'}</button></div>${panel}</div>`;
}

/* ---------- Preis ---------- */
function scrPrice() {
  const C = D().C, R = calcCar(C, S), cost = R.cost;
  if (!C.price) C.price = Math.round(cost * 2.8 / 10) * 10;
  const ep = expPrice(C.cls[0], S.y) * clamp(classScore(R, C.cls[0], S.y), .6, 1.8);
  const p = C.price, min = Math.round(cost * .8), max = Math.round(cost * 7);
  return `<div class="scr price"><div class="a"><small class="up">Preis</small><div class="num" id="pv">💵 ${num(p)}</div>
<div class="mini">${S.tech.sales ? `<small>Durchschnittlicher Marktpreis</small><div><b>💵 ${num(ep)}</b></div>` : '<small>Durchschnittlicher Marktpreis</small><div>🔒 Verkaufsabteilung</div>'}</div>
<button class="bp" style="margin-top:40px;min-width:240px" data-a="priceOk">Bestätigen</button></div>
<div class="b"><small class="up">Selbstkostenpreis</small><div class="num">💵 ${num(cost)}</div><div class="mini"><small>Verdienst je Auto</small><div><b id="pm" class="${p - cost < 0 ? 'neg' : ''}">💵 ${num(p - cost)}</b></div></div>
<button class="bd" style="margin-top:40px;min-width:240px" data-a="priceBack">Zurück</button></div>
<div class="knob" id="pknob"><span>‹</span><i></i><span>›</span></div>
<div class="foot"><div class="prow"><button class="bd" data-pstep="-1" aria-label="Preis senken">−</button><div class="ptrack" id="ptrack">${S.tech.sales && ep > min && ep < max ? `<em style="left:calc(13px + (100% - 26px) * ${((ep - min) / (max - min)).toFixed(4)})" title="Marktpreis"></em>` : ''}<input type="range" id="priceR" min="${min}" max="${max}" step="10" value="${p}" data-r="car.price" aria-label="Autopreis"></div><button class="bd" data-pstep="1" aria-label="Preis erhöhen">＋</button></div>
<small>Regler oder Griff ziehen${S.tech.sales ? ' · gelber Strich = Marktpreis' : ''}</small></div></div>`;
}

/* ---------- Produktion ---------- */
function capPerDay() { return (S.factory.lines + (S.plants || []).length) * 100 * (1 + S.factory.speed * 0.5); }
function scrProduction() {
  const C = D().C, R = calcCar(C, S), d = D();
  if (!d.units) d.units = 5000;
  const regs = C.regions.reduce((a, id) => a + regCost(REGIONS.find(r => r.id === id)), 0);
  const pres = 3e6 * INF(S.y);
  const busy = S.models.filter(m => m.order > m.made).length;
  const days = Math.ceil(d.units / (capPerDay() / (busy + 1)));
  return `<div class="scr">${hud('Preis', 'Produktion', 'prodBack')}<div class="hub prodgrid">
<div class="prodcar"><h1>${esc(fullName(C))}</h1>
<div style="width:100%;max-width:640px">${carSVG(C, {wheels:1})}</div><div style="width:100%;max-width:640px;height:26px;border-radius:13px;background:repeating-linear-gradient(90deg,#9aa1ab 0 30px,#5b616b 30px 34px);margin-top:-30px"></div>
<button class="bp go" data-a="startProd">⚙ Erstellung starten</button></div>
<div class="side"><div class="box" style="display:flex;gap:10px;align-items:flex-start"><div style="width:70px;flex:none">${advisorSVG()}</div><div><b>Max Berger</b><p style="margin:4px 0 0;color:#dfe6f5;font-size:14px">Boss! Sie können die Stückzahl selbst festlegen oder mir vertrauen: Mit „Auto-Auswahl“ produziere ich automatisch nach, sobald das Lager leer wird.</p></div></div>
<div class="card"><div class="slrow"><span>⊙ Auflage</span><b id="sv_units">${num(d.units)}</b></div><div class="sl"><button data-a="units" data-d="-1000">−</button><input type="range" min="1000" max="200000" step="1000" value="${d.units}" style="--p:${(d.units - 1000) / 1990}%" data-r="d.units"><button data-a="units" data-d="1000">+</button></div></div>
<div class="row"><span class="grow">⟳ Auto-Auswahl</span><button class="${d.auto ? 'bp' : 'bd'}" style="min-height:36px;padding:0 14px" data-a="toggleAuto">${d.auto ? '✓' : '✕'}</button></div>
<div class="row"><span class="grow">🚘 Auto-Präsentation <small>(mehr Aufmerksamkeit beim Start)</small></span><b>${money(pres)}</b><button class="${d.pres ? 'bp' : 'bd'}" style="min-height:36px;padding:0 14px" data-a="togglePres">${d.pres ? '✓' : '✕'}</button></div>
<div class="tiles t3"><div class="tile" style="text-align:center"><small>Kosten für Produktions&shy;ausstattung</small><b>💵 ${money(R.tooling + regs)}</b></div>
<div class="tile" style="text-align:center"><small>Materialkosten der Auflage</small><b id="mc">💵 ${money(R.cost * d.units)}</b></div><div class="tile" style="text-align:center"><small>Produktions&shy;geschwindigkeit</small><b id="pd">${num(days)} Tage</b></div></div>
<div class="hint" style="color:var(--dim);font-size:13px">Ausstattung und Regionen werden sofort bezahlt, das Material während der Produktion.</div></div></div></div>`;
}
