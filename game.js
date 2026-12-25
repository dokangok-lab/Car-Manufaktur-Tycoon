/* Autowerk Tycoon – Spielstand, Zeit, Büro, Seiten, Steuerung */
const SAVE_KEY = 'autowerk.v1';
const AI_TEAMS = ['Scuderia Vento', 'Team Nordlicht', 'Ostwerk Racing', 'Kaiyo Motorsport', 'Lancer GP', 'Corse Rapide', 'Atlas Racing', 'Brenner Sport', 'Falcon Works'];

function freshState() {
  return {v:1, firm:{name:'', logo:{sym:0, shape:1, h1:200, h2:235}, hq:null, goal:'fans', job:'mkt', done:false},
    y:START_YEAR, m:0, day:0, money:45e6, rp:0, fans:0, share:0, aw:0, mktAw:0, tech:{}, engines:[], models:[], regions:{},
    factory:{lines:1, speed:0, q:68, lab:0}, plants:[], campaigns:[], race:{y:0, model:null, pts:{}, n:0}, titles:0, hist:[], news:[], unread:0,
    speed:1, opt:{mute:false}, draft:null, goalsDone:{}, nextId:1, seen:{}, created:0};
}
function loadRaw() { try { return localStorage.getItem(SAVE_KEY); } catch (e) { return null; } }
function save() {
  if (!S || !S.firm.done) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}
function load() { try { const r = loadRaw(); if (!r) return null; const s = JSON.parse(r); return Object.assign(freshState(), s); } catch (e) { return null; } }
function news(t, type = '') { S.news.unshift({y:S.y, m:S.m, t, type}); S.news = S.news.slice(0, 80); S.unread++; }
const uid = () => S.nextId++;

/* ---------- Namen: Modell + Motor + Linie, z. B. „Rüzgar I“ + „1.8L“ + „Comfort“ ---------- */
/* Motorkürzel wird immer aus dem eingebauten Motor gebildet; C.badge = Schreibweise (0…2), -1 = ohne, -2 = eigener Text (C.badgeTxt) */
function engBadges(E) {
  if (!E) return [];
  const e = calcEngine(E, S), ps = Math.round(e.peakP) + ' ' + tx('PS');
  if (e.kind === 'ev') return [Math.round(E.evkw) + ' kW', ps, tx('Elektro')];
  const v = e.disp.toFixed(1), t = (E.turbo ? 'T' : '') + ((OPT.fueltype[E.fueltype] || {}).diesel ? 'D' : '') + (E.kind === 'hyb' ? 'H' : '');
  return [v + 'L', t ? v + t : v, ps];
}
const engBadge = (E, b, own) => b === -1 ? '' : b === -2 ? own || '' : engBadges(E)[b || 0] || '';
const joinName = (...a) => a.filter(Boolean).join(' ');
const carEng = C => { const e = S.engines.find(x => x.id === C.engine); return e ? e.d : null; };
const modelName = C => joinName(C.name, C.ver);
const fullName = C => joinName(modelName(C), engBadge(carEng(C), C.badge, C.badgeTxt), C.trim);
/* Versionscode: „Rüzgar“ + „I“ / „2“ / „E36“; bei neuer Generation wird weitergezählt */
const VER_CODES = ['', 'I', 'II', 'III', 'IV', '1', '2', '3', '4'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function splitVer(n) { const x = n.match(/^(.*\S)\s+([IVX]+|\d{1,3})$/); return x && (/^\d/.test(x[2]) || ROMAN.includes(x[2])) ? [x[1], x[2]] : [n, '']; }
function nextVer(v) {
  if (!v) return 'II';
  const i = ROMAN.indexOf(v); if (i >= 0) return ROMAN[i + 1] || v + 'I';
  const x = v.match(/^(.*?)(\d+)(\D*)$/); return x ? x[1] + String(+x[2] + 1).padStart(x[2].length, '0') + x[3] : v + ' II';
}
const lineName = m => joinName(m.eng, m.trim) || 'Basis';
/* „Rüzgar I 1.2L“ → „Rüzgar I“, wenn die Zahl am Ende zum Hubraum des Motors passt */
function stripDisp(name, E) {
  const x = name.match(/^(.*\S)\s+(\d{1,2}[.,]\d)\s?[A-Za-z]{0,3}$/); if (!x || !E || E.kind === 'ev') return name;
  return Math.abs(parseFloat(x[2].replace(',', '.')) - calcEngine(E, S).disp) < 0.11 ? x[1] : name;
}
/* ältere Spielstände: Hubraum aus dem Modellnamen lösen und jeder Linie ihr eigenes Motorkürzel geben */
function fixNames() {
  if (!S || S.namesV) return; S.namesV = 1;
  const fams = {}; S.models.forEach(m => (fams[famOf(m)] = fams[famOf(m)] || []).push(m));
  for (const id in fams) {
    const L = fams[id], old = L[0].base || L[0].name, base = stripDisp(old, L[0].Ed), has = base !== old;
    L.forEach(m => { m.base = base; m.eng = has ? engBadge(m.Ed, 0) : ''; m.C.badge = has ? 0 : -1; m.C.name = base; m.name = joinName(base, m.eng, m.trim); });
    const C = S.draft && S.draft.C; if (C && String(C.trimOf) === id) { C.name = base; C.badge = 0; }
  }
}

/* ---------- Router ---------- */
/* Scrollposition behalten, solange man auf derselben Seite / demselben Schritt bleibt */
function viewKey() { const d = S && S.draft; return UI.scr + '|' + (UI.scr === 'des' && d ? d.mode + ':' + d.step + ':' + (d.page || 0) : '') + '|' + (UI.cat || ''); }
function scrollSnap() {
  const out = {win:window.scrollY, els:[]};
  document.querySelectorAll('#app *').forEach((el, i) => { if (el.scrollTop > 0 || el.scrollLeft) out.els.push({k:(el.id ? '#' + el.id : '') + '.' + el.className + '@' + [...el.parentNode.children].indexOf(el), t:el.scrollTop, l:el.scrollLeft}); });
  return out;
}
function scrollRestore(sn) {
  if (!sn) return;
  const all = [...document.querySelectorAll('#app *')];
  sn.els.forEach(x => { const el = all.find(e => (e.id ? '#' + e.id : '') + '.' + e.className + '@' + [...e.parentNode.children].indexOf(e) === x.k); if (el) { el.scrollTop = x.t; if (!el.classList.contains('tabs') && el.id !== 'tabs') el.scrollLeft = x.l; } });
  if (sn.win) window.scrollTo(0, sn.win);
}
/* iOS: Zoom-Gesten und Doppeltipp-Zoom unterbinden (3D-Ansicht behält ihr eigenes Zoomen) */
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), {passive:false}));
document.addEventListener('dblclick', e => e.preventDefault(), {passive:false});
function render() {
  const vk = viewKey(), keep = UI._vk === vk && $('#app').firstChild ? scrollSnap() : null;
  /* Beim Öffnen des Motor-Schritts den eingebauten Motor zeigen – außer es wurde gerade ein neuer gebaut */
  if (UI._vk !== vk && UI.scr === 'des' && D().mode === 'car' && stepNow().id === 'engine') { const i = S.engines.filter(x => !x.hidden).findIndex(x => x.id === D().C.engine); if (!UI._newEng && i >= 0) UI.sel = i; UI._newEng = false; }
  UI._vk = vk;
  if (UI.msg) { const mk = UI.scr + '|' + (UI.scr === 'des' && D() ? D().mode + D().step : ''); if (!UI.msg.k) UI.msg.k = mk; else if (UI.msg.k !== mk) UI.msg = null; }
  let h = '';
  if (UI.scr === 'menu') h = scrMenu();
  else if (UI.scr === 'wiz') h = scrWiz();
  else if (UI.scr === 'des') h = scrDesigner();
  else if (UI.scr === 'regions') h = scrRegions();
  else if (UI.scr === 'price') h = scrPrice();
  else if (UI.scr === 'prod') h = scrProduction();
  else if (UI.scr === 'hub') h = scrHub();
  else h = scrPage(UI.scr);
  $('#app').innerHTML = h; TR.flush(); fit($('#app'));
  if (keep) scrollRestore(keep);
  if (UI.scr === 'des') mount3D();
  if (UI.scr === 'des' && stepNow().id === 'efinal') bindPedal();
  if (UI.scr === 'des') { const t = document.querySelector('.tab.cur'), tb = $('#tabs'); if (t && tb) tb.scrollLeft = t.offsetLeft - tb.clientWidth / 2 + t.clientWidth / 2; }
  if (typeof tutSync === 'function') tutSync();
  if (UI.scr === 'regions') { const mp = document.querySelector('.map'); if (mp && mp.scrollWidth > mp.clientWidth) { const r = REGIONS.find(x => x.id === (UI.sel || (D().C.regions[0]) || 'eu')) || REGIONS[2]; mp.scrollLeft = mp.scrollWidth * r.x / 100 - mp.clientWidth / 2; } }
}
function go(scr) { UI.scr = scr; UI.sel = null; render(); save(); if (UI.msg && scr === 'hub') { const t = UI.msg; setTimeout(() => { if (UI.msg === t) A.closeAdv(); }, 12000); } }

/* ---------- Büro ---------- */
function prodPhase(p) { return p < .2 ? 'Karosseriebau …' : p < .4 ? 'Motormontage …' : p < .6 ? 'Lackierung und Endbearbeitung …' : p < .8 ? 'Innenausstattung …' : 'Qualitätskontrolle …'; }
function prodBox() {
  const act = S.models.filter(m => m.made < m.order);
  if (!act.length) return `<section class="box"><h3>${li('factory')}Produktion</h3><p class="note">Gerade läuft keine Fertigung.</p></section>`;
  return `<section class="box"><h3>${li('factory')}Produktion</h3>${act.map(m => { const p = m.made / m.order; return `<div class="pline"><div class="pl1"><b>${esc(m.name)}</b><b>${Math.floor(p * 100)} %</b></div><div class="mtr"><i style="width:${p * 100}%"></i></div><div class="pl1"><small>${prodPhase(p)}</small><small>${num(Math.round(m.made))} von ${num(m.order)}</small></div></div>`; }).join('')}</section>`;
}
function salesBox() {
  const h = S.hist.slice(-12), max = Math.max(1, ...h.map(x => x.sales)), last = h[h.length - 1];
  const bars = h.map(x => `<div title="${MONTHS[x.m]} ${x.y}: ${num(x.sales)}"><i class="${x.profit >= 0 ? '' : 'lo'}" style="height:${Math.max(2, x.sales / max * 100)}%"></i><small>${['ja', 'ar'].includes(TR.code) ? x.m + 1 : tx(MONTHS[x.m])[0]}</small></div>`).join('');
  const onSale = S.models.filter(m => m.status !== 'stopped').slice().reverse();
  const g = GOALS.find(x => x.id === S.firm.goal), [v, m, t] = goalProg(S.firm.goal), p = clamp(v / m, 0, 1);
  return `<section class="box"><h3>${li('pie')}Verkäufe<small>${last ? `${MONTHS[last.m]} ${last.y}` : ''}</small></h3>${last ? `<div class="facts f3 bare"><div><small>Autos</small><b>${num(last.sales)}</b></div><div><small>Umsatz</small><b>${money(last.rev)}</b></div><div><small>Gewinn</small><b class="${last.profit < 0 ? 'neg' : 'pos'}">${money(last.profit)}</b></div></div><div class="bars">${bars}</div>` : '<p class="note">Sobald das erste Auto verkauft ist, sehen Sie hier Ihre Zahlen.</p>'}</section>
${onSale.length ? `<section class="box"><h3>${li('car')}Im Verkauf<button class="lnk" data-a="go" data-v="models">Alle${li('right')}</button></h3><div class="list">${onSale.slice(0, 5).map(m => `<button class="row" data-a="go" data-v="models"><span class="mini-car">${carSVG(m.C, {wheels:1})}</span><span class="grow"><b>${esc(m.name)}</b><small>${num(m.soldMonth)} im Monat · Lager ${num(Math.round(m.stock))}</small></span>${m.made < m.order ? '<i class="tag y">Bau</i>' : m.soldMonth ? '<i class="tag g">läuft</i>' : m.stock >= 1 ? '<i class="tag">Lager</i>' : '<i class="tag r">leer</i>'}</button>`).join('')}</div></section>` : ''}
<button class="box goalb" data-a="go" data-v="goals"><h3>${li('target')}${g.n}</h3><div class="mtr"><i class="go2" style="width:${Math.max(1, p * 100)}%"></i></div><small>${t}</small></button>`;
}
function scrHub() {
  const live = S.models.filter(m => m.status !== 'stopped'), star = live.slice().sort((a, b) => b.soldMonth - a.soldMonth || b.id - a.id)[0], hq = HQS.find(h => h.id === S.firm.hq);
  return `<div class="scr nv">${hud('', S.firm.name, false)}${navBar()}<main class="hub"><div class="hmain">${advNow()}
<section class="hero ${star ? '' : 'off'}">${star ? showroom(star.C) : officeSVG(false)}<div class="hcap">${star ? `<small>${star.soldMonth ? 'Meistverkauft' : 'Neuestes Modell'}</small><b>${esc(star.name)}</b><span>${Math.round(star.R.ps)} PS · ${money(star.price)}</span>` : `<small>${hq.city}</small><b>${esc(S.firm.name)}</b><span>gegründet ${START_YEAR}</span>`}</div></section>
<div id="nextBox">${nextBox()}</div><div id="prodBox">${prodBox()}</div></div><div class="hside" id="salesBox">${salesBox()}</div></main></div>`;
}
/* Vorschlag: was lohnt sich als Nächstes? */
function nextStep() {
  const live = S.models.filter(m => m.status !== 'stopped'), d = S.draft, R = (ic, t, s, btn, a, v = '') => ({ic, t, s, btn, a, v});
  if (d && d.C) return R('pencil', d.C.name ? `„${esc(fullName(d.C))}“ ist noch im Bau` : 'Ihr Entwurf wartet', `Zuletzt bei: ${(steps()[d.step] || {t:'Abschluss'}).t}`, 'Weiterbauen', 'newCar');
  if (!S.models.length) return R('plus', 'Bauen Sie Ihr erstes Auto', 'Karosserie wählen, Motor konstruieren, Preis festlegen – dann beginnt der Verkauf.', 'Auto bauen', 'newCar');
  if (S.money < 0) return R('coins', 'Das Budget ist im Minus', 'Jeden Monat fallen Zinsen an. Sehen Sie nach, wo das Geld bleibt.', 'Finanzen', 'go', 'finance');
  const empty = live.find(m => m.made >= m.order && m.stock < 1 && !m.auto);
  if (empty) return R('box', `„${esc(empty.name)}“ ist ausverkauft`, 'Lassen Sie eine neue Auflage bauen.', 'Nachbauen', 'reorder', empty.id);
  const n = techReady();
  if (n) return R('flask', n === 1 ? 'Eine Technik ist erforschbar' : `${n} Techniken sind erforschbar`, `Sie haben ${num(Math.floor(S.rp))} Forschungspunkte.`, 'Forschen', 'go', 'research');
  const newest = Math.max(...S.models.map(m => m.year)), old = live.find(m => m.year === newest && S.y - m.year >= 6);
  if (old) return R('car', `„${esc(old.base || old.name)}“ kommt in die Jahre`, 'Käufer mögen neue Designs. Ein Nachfolger bringt den Verkauf wieder hoch.', 'Neue Generation', 'newVersion', old.id);
  if (!live.length) return R('plus', 'Kein Auto im Verkauf', 'Bringen Sie ein neues Modell auf den Markt.', 'Auto bauen', 'newCar');
  if (!S.campaigns.length && awareness() < .35 && S.money > mktCost(CAMPAIGNS[0]) * 8) return R('horn', 'Kaum jemand kennt Ihre Marke', `Bekanntheit ${Math.round(awareness() * 100)} %. Werbung bringt Fans und Verkäufe.`, 'Marketing', 'go', 'marketing');
  return R('plus', 'Zeit für ein weiteres Auto', 'Mehr Modelle erreichen mehr Käufergruppen.', 'Auto bauen', 'newCar');
}
function nextBox() { const n = nextStep(); return `<section class="nextc"><span class="nic">${li(n.ic)}</span><div><small>Nächster Schritt</small><b>${n.t}</b><p>${n.s}</p></div><button class="bp" data-a="${n.a}" data-v="${n.v}">${n.btn}</button></section>`; }

/* ---------- Seiten ---------- */
const PAGE_T = {models:'Modelle', research:'Forschung', marketing:'Marketing', factory:'Fabrik', motorsport:'Motorsport', finance:'Finanzen', news:'Nachrichten', goals:'Ziele & Statistik'};
function scrPage(p) {
  let b = '';
  if (p === 'models') b = pgModels(); if (p === 'research') b = pgResearch(); if (p === 'marketing') b = pgMarketing();
  if (p === 'factory') b = pgFactory(); if (p === 'motorsport') b = pgRace(); if (p === 'finance') b = pgFinance();
  if (p === 'news') { S.unread = 0; b = S.news.length ? `<div class="box nlist">${S.news.map(n => `<div><time>${MONTHS[n.m]} ${n.y}</time><span>${esc(n.t)}</span></div>`).join('')}</div>` : '<p class="note">Noch keine Nachrichten.</p>'; }
  if (p === 'goals') b = pgGoals();
  return `<div class="scr nv">${hud('', PAGE_T[p] || p, 'hubBack')}${navBar()}<main class="page"><div class="in">${advNow()}${b}</div></main></div>`;
}
const famOf = m => m.fam || m.id;
function pgModels() {
  if (!S.models.length) return `<section class="box empty">${li('car')}<b>Noch keine Modelle</b><p class="note">Ihr erstes Auto führt Sie einmal durch den ganzen Ablauf.</p><button class="bp" data-a="newCar">${li('plus')}Erstes Auto bauen</button></section>`;
  const fams = [];
  S.models.forEach(m => { let f = fams.find(x => x.id === famOf(m)); if (!f) fams.push(f = {id:famOf(m), list:[]}); f.list.push(m); });
  const alive = f => f.list.some(m => m.status !== 'stopped');
  fams.reverse().sort((a, b) => alive(b) - alive(a));
  return `<div class="fams">${fams.map(f => {
    const base = f.list[0], live = f.list.filter(m => m.status !== 'stopped'), show = live[live.length - 1] || f.list[f.list.length - 1];
    const sold = f.list.reduce((a, m) => a + m.sold, 0), month = f.list.reduce((a, m) => a + m.soldMonth, 0), at = Math.round(attOf(show) * 100);
    const trims = f.list.map(m => {
      const prod = m.made < m.order, off = m.status === 'stopped';
      return `<div class="trim ${off ? 'off' : ''}"><div class="trh"><b>${esc(lineName(m))}</b><i class="tag ${off ? '' : prod ? 'y' : m.stock < 1 ? 'r' : 'g'}">${off ? 'eingestellt' : prod ? `im Bau ${Math.floor(m.made / m.order * 100)} %` : m.stock < 1 ? 'ausverkauft' : 'im Verkauf'}</i></div>
<div class="facts bare f3"><div><small>Preis</small><b>${money(m.price)}</b></div><div><small>Kosten</small><b>${money(m.cost)}</b></div><div><small>Leistung</small><b>${Math.round(m.R.ps)} PS</b></div><div><small>0–100</small><b>${dec(m.R.acc)} s</b></div><div><small>Lager</small><b>${num(Math.round(m.stock))}</b></div><div><small>Letzter Monat</small><b>${num(m.soldMonth)}</b></div></div>
<small class="tcls">${m.cls.filter(Boolean).map(c => CLASSES.find(x => x.id === c).n).join(' und ')}</small>
${off ? '' : `<div class="tact"><button class="bd" data-a="reorder" data-v="${m.id}">${li('plus')}Nachbauen</button><button class="bd" data-a="reprice" data-v="${m.id}">${li('tag')}Preis</button><button class="bd ${m.auto ? 'on' : ''}" data-a="modelAuto" data-v="${m.id}" aria-pressed="${!!m.auto}">${li('loop')}Auto</button><button class="bd ic" data-a="stopAsk" data-v="${m.id}" title="Verkauf einstellen" aria-label="Verkauf einstellen">${li('x')}</button></div>`}</div>`;
    }).join('');
    return `<section class="fam ${live.length ? '' : 'off'}">${showroom(show.C)}<div class="fh"><h2>${esc(base.base || base.name)}</h2><small>seit ${base.year} · ${f.list.length} ${f.list.length === 1 ? 'Linie' : 'Linien'} · ${show.regions.length} ${show.regions.length === 1 ? 'Region' : 'Regionen'}</small></div>
<div class="facts f3"><div><small>Verkauft gesamt</small><b>${num(sold)}</b></div><div><small>Letzter Monat</small><b>${num(month)}</b></div><div><small>Attraktivität</small><b class="${at >= 85 ? 'pos' : at < 60 ? 'neg' : ''}">${at} %</b></div></div>
<div class="trims">${trims}</div><div class="mrow">${live.length ? `<button class="bp" data-a="addTrim" data-v="${f.id}">${li('layers')}Neue Linie</button>` : ''}<button class="bd" data-a="newVersion" data-v="${show.id}">${li('car')}Neue Generation</button></div></section>`;
  }).join('')}</div>`;
}
function pgResearch() {
  const cats = [...new Set(TECH.map(t => t.cat))], cur = UI.cat || cats[0];
  const free = c => TECH.filter(t => t.cat === c && !S.tech[t.id] && t.y <= S.y && S.rp >= t.rp).length;
  const rank = t => S.tech[t.id] ? 1e6 + t.y : researchCost(t, S).tooFar ? 1e5 + t.y : t.y;
  const L = TECH.filter(t => t.cat === cur).sort((a, b) => rank(a) - rank(b));
  return `<div class="card facts f3"><div><small>Forschungspunkte</small><b>${num(Math.floor(S.rp))}</b></div><div><small>Pro Monat</small><b class="pos">+${dec(rpPerMonth())}</b></div><div><small>Erforscht</small><b>${Object.keys(S.tech).length} von ${TECH.length}</b></div></div>
<div class="segs">${cats.map(c => `<button class="${c === cur ? 'on' : ''}" data-a="cat" data-v="${c}">${c}${free(c) ? `<i class="bdg">${free(c)}</i>` : ''}</button>`).join('')}</div>
<div class="tiles">${L.map(t => {
    const done = S.tech[t.id], k = researchCost(t, S), early = k.yrs > 0, canRp = S.rp >= k.rp, canM = S.money >= k.money, can = !done && !k.tooFar && canRp && canM, ear = done && S.techEarly && S.techEarly[t.id];
    const foot = done ? `<span class="tag g">${li('check')}Erforscht${ear ? `, ${ear} J. früher` : ''}</span>` : k.tooFar ? `<span class="tag">${li('lock')}ab ${t.y - RES_MAX_AHEAD} vorziehbar</span>` :
      `<span class="pr"><b class="${canRp ? '' : 'neg'}">${li('flask')}${num(k.rp)}</b>${early ? `<b class="${canM ? '' : 'neg'}">${li('coins')}${money(k.money)}</b>` : ''}</span><button class="${early ? 'bs' : 'bp'}" data-a="research" data-v="${t.id}" ${can ? '' : 'disabled'}>${early ? 'Vorziehen' : 'Erforschen'}</button>`;
    return `<article class="tile ${done ? 'done' : k.tooFar ? 'lock' : early ? 'early' : ''}"><div class="th"><b>${t.n}</b><small>${early && !done ? `regulär ab ${t.y}` : t.y}</small></div><p>${t.d}</p><div class="tf">${foot}</div></article>`; }).join('')}</div>
<p class="note">Mehr Punkte bringen ein größeres Labor in der Fabrik und laufende Produktion. Zukünftige Technik lässt sich bis zu ${RES_MAX_AHEAD} Jahre vorziehen: Jedes Jahr Vorsprung kostet 1,4-mal so viele Punkte und zusätzlich Geld.</p>`;
}
const mktCost = c => c.cost * 1000 * INF(S.y) * (S.firm.job === 'mkt' ? .9 : 1) * (1 + (hqE(S).mkt || 0));
function pgMarketing() {
  return `<div class="card facts f3"><div><small>Bekanntheit</small><b>${Math.round(awareness() * 100)} %</b></div><div><small>Fans</small><b>${num(S.fans)}</b></div><div><small>Kampagnen</small><b>${S.campaigns.length}</b></div></div>
${S.campaigns.length ? `<section class="box"><h3>${li('horn')}Laufende Kampagnen</h3><div class="list">${S.campaigns.map(c => { const k = CAMPAIGNS.find(x => x.id === c.id); return `<div class="pline"><div class="pl1"><b>${k.n}</b><small>noch ${c.left} ${c.left === 1 ? 'Monat' : 'Monate'}</small></div><div class="mtr"><i style="width:${(1 - c.left / k.mo) * 100}%"></i></div></div>`; }).join('')}</div></section>` : ''}
<div class="tiles">${CAMPAIGNS.map(c => { const early = c.y > S.y, cost = mktCost(c); return `<article class="tile ${early ? 'lock' : ''}"><div class="th"><b>${c.n}</b><small>${c.mo} ${c.mo === 1 ? 'Monat' : 'Monate'}</small></div><div class="facts bare"><div><small>Neue Fans</small><b>etwa ${num(c.fans * Math.pow(1.03, S.y - START_YEAR))}</b></div><div><small>Aufmerksamkeit</small><b>+${Math.round(c.aw * 100)} %</b></div></div>
<div class="tf">${early ? `<span class="tag">${li('lock')}ab ${c.y}</span>` : `<span class="pr"><b class="${S.money >= cost ? '' : 'neg'}">${li('coins')}${money(cost)}</b></span><button class="bp" data-a="campaign" data-v="${c.id}" ${S.money >= cost ? '' : 'disabled'}>Starten</button>`}</div></article>`; }).join('')}</div>`;
}
const facCost = base => base * 1e6 * INF(S.y) * (1 + (hqE(S).fac || 0));
function pgFactory() {
  const f = S.factory;
  const items = [
    {a:'line', ic:'factory', n:'Neues Fertigungsband', d:'100 Autos mehr pro Tag, kostet monatlich Unterhalt.', v:f.lines + (f.lines === 1 ? ' Band' : ' Bänder'), c:facCost(6 + f.lines * 2), max:f.lines >= 8},
    {a:'speedUp', ic:'ff', n:'Schnellere Bänder', d:'Alle Bänder arbeiten 50 % schneller.', v:'Stufe ' + f.speed, c:facCost(4 + f.speed * 3), max:f.speed >= 5},
    {a:'quality', ic:'shield', n:'Qualitätssicherung', d:'6 % mehr Fertigungsqualität, zuverlässigere Autos.', v:f.q + ' %', c:facCost(3 + (f.q - 68) / 6 * 2.5), max:f.q >= 98},
    {a:'lab', ic:'flask', n:'Forschungslabor', d:'5 Forschungspunkte mehr pro Monat.', v:'Stufe ' + f.lab, c:facCost(2.5 + f.lab * 2.5), max:f.lab >= 8}
  ];
  const pl = PLANTS.map(p => { const has = S.plants.includes(p.id), early = p.y && p.y > S.y, c = facCost(p.cost);
    return `<article class="tile plant ${has ? 'done' : early ? 'lock' : ''}"><div class="th"><span class="pflag">${flagSVG(p.fl)}</span><b>${p.city}</b></div><p>${p.d}</p><p class="reg">${li('truck')}Ohne Zoll: ${p.regs.map(r => REGIONS.find(x => x.id === r).n).join(', ')}</p>
<div class="facts bare"><div><small>Stückkosten</small><b class="${p.unit < 0 ? 'pos' : p.unit > 0 ? 'neg' : ''}">${p.unit ? (p.unit > 0 ? '+' : '−') + Math.round(Math.abs(p.unit) * 100) + ' %' : 'unverändert'}</b></div><div><small>Kapazität</small><b>+100 am Tag</b></div></div>
<div class="tf">${has ? `<span class="tag g">${li('check')}In Betrieb</span>` : early ? `<span class="tag">${li('lock')}ab ${p.y}</span>` : `<span class="pr"><b class="${S.money >= c ? '' : 'neg'}">${li('coins')}${money(c)}</b></span><button class="bp" data-a="buildPlant" data-v="${p.id}" ${S.money >= c ? '' : 'disabled'}>Bauen</button>`}</div></article>`; }).join('');
  const hq = HQS.find(h => h.id === S.firm.hq);
  return `<div class="card facts f3"><div><small>Kapazität am Tag</small><b>${num(capPerDay())}</b></div><div><small>Unterhalt im Monat</small><b>${money(overhead())}</b></div><div><small>Werke</small><b>${1 + S.plants.length}</b></div></div>
<h3 class="sec"><span>Hauptwerk ${hq.city}</span></h3><div class="tiles">${items.map(i => `<article class="tile"><div class="th">${li(i.ic)}<b>${i.n}</b><small>${i.v}</small></div><p>${i.d}</p><div class="tf">${i.max ? `<span class="tag g">${li('check')}Voll ausgebaut</span>` : `<span class="pr"><b class="${S.money >= i.c ? '' : 'neg'}">${li('coins')}${money(i.c)}</b></span><button class="bp" data-a="fac" data-v="${i.a}" ${S.money >= i.c ? '' : 'disabled'}>Ausbauen</button>`}</div></article>`).join('')}</div>
<h3 class="sec"><span>Werke weltweit</span></h3><p class="note">Ohne Werk oder Hauptsitz in einer Region kosten Transport und Zoll 8 % vom Verkaufspreis. Ihr günstigstes Werk senkt die Stückkosten aller neuen Modelle.</p><div class="tiles">${pl}</div>`;
}
function pgRace() {
  const r = S.race, fee = 1.5e6 * INF(S.y), entered = r.y === S.y && r.model;
  const cand = S.models.filter(m => m.status !== 'stopped');
  const table = Object.entries(r.y === S.y ? r.pts : {}).sort((a, b) => b[1] - a[1]);
  return `<div class="card facts f3"><div><small>Meistertitel</small><b>${S.titles}</b></div><div><small>Rennen ${S.y}</small><b>${entered ? r.n : 0} von 5</b></div><div><small>Startgebühr</small><b>${money(fee)}</b></div></div>
${entered ? `<section class="box"><h3>${li('trophy')}Meisterschaft ${S.y}</h3><p class="note">Ihr Auto: ${esc(S.models.find(m => m.id === r.model).name)}</p>
${table.length ? `<div class="list">${table.map(([t, p], i) => `<div class="row ${t === S.firm.name ? 'me' : ''}"><b class="pos1">${i + 1}</b><span class="grow">${esc(t)}</span><b>${p} Punkte</b></div>`).join('')}</div>` : '<p class="note">Das erste Rennen steht noch aus.</p>'}</section>` :
  `<section class="box"><h3>${li('flag')}Für die Saison ${S.y} melden</h3><p class="note">${S.m > 8 ? 'Diese Saison ist fast vorbei – melden Sie sich im neuen Jahr.' : 'Am besten starten Sie mit einem Auto der Klasse Sport oder Rennstrecke.'}</p>
${cand.length ? `<div class="list">${cand.map(m => { const rt = ratings(m.R); return `<div class="row"><span class="mini-car">${carSVG(m.C, {wheels:1})}</span><span class="grow"><b>${esc(m.name)}</b><small>Rennwert ${Math.round(rt.perf * .55 + rt.handling * .45)}</small></span><button class="bp" data-a="raceEnter" data-v="${m.id}" ${S.money >= fee && S.m <= 8 ? '' : 'disabled'}>Melden</button></div>`; }).join('')}</div>` : '<p class="note">Sie brauchen zuerst ein Modell.</p>'}</section>`}
<p class="note">Eine Saison hat 5 Rennen: März, Mai, Juli, September und November. Siege bringen Fans und Preisgeld, der Titel zählt für das Ziel „Führung im Motorsport“.</p>`;
}
function pgFinance() {
  const h = S.hist.slice(-24), max = Math.max(1, ...h.map(x => Math.max(Math.abs(x.rev), Math.abs(x.cost))));
  const tot = S.hist.reduce((a, x) => ({rev:a.rev + x.rev, cost:a.cost + x.cost}), {rev:0, cost:0}), last = S.hist[S.hist.length - 1];
  return `<div class="card facts f4"><div><small>Budget</small><b class="${S.money < 0 ? 'neg' : ''}">${money(S.money)}</b></div><div><small>Gewinn im letzten Monat</small><b class="${last && last.profit < 0 ? 'neg' : 'pos'}">${last ? money(last.profit) : '–'}</b></div><div><small>Umsatz gesamt</small><b>${money(tot.rev)}</b></div><div><small>Unterhalt im Monat</small><b>${money(overhead())}</b></div></div>
<section class="box"><h3>Letzte 24 Monate<small class="leg"><span style="--c:var(--blue2)">Umsatz</span><span style="--c:var(--bad)">Ausgaben</span></small></h3><div class="fbars">${h.map(x => `<div title="${MONTHS[x.m]} ${x.y}"><span><i style="height:${x.rev / max * 100}%"></i><i class="lo" style="height:${x.cost / max * 100}%"></i></span><small>${x.m === 0 ? x.y : ''}</small></div>`).join('') || '<p class="note">Noch keine Daten.</p>'}</div></section>
${S.hist.length ? `<section class="box"><h3>Monat für Monat</h3><div class="ftab"><div class="fhd"><span>Monat</span><span>Autos</span><span>Umsatz</span><span>Gewinn</span></div>${S.hist.slice(-12).reverse().map(x => `<div><span>${MONTHS[x.m]} ${x.y}</span><span>${num(x.sales)}</span><span>${money(x.rev)}</span><b class="${x.profit < 0 ? 'neg' : 'pos'}">${money(x.profit)}</b></div>`).join('')}</div></section>` : ''}`;
}
function pgGoals() {
  const g = S.firm.goal, L = GOALS.slice().sort((a, b) => (b.id === g) - (a.id === g));
  return `<div class="goals">${L.map(x => { const [v, m, t] = goalProg(x.id), p = clamp(v / m, 0, 1);
    return `<article class="goal ${x.id === g ? 'main' : ''} ${p >= 1 ? 'done' : ''}">${icon(x.ic)}<div><b>${x.n}</b>${x.id === g ? '<i class="tag y">Ihr Ziel</i>' : ''}<p>${x.d}</p><div class="mtr"><i class="go2" style="width:${Math.max(1, p * 100)}%"></i></div><small>${t}</small></div></article>`; }).join('')}</div>
<section class="box"><h3>${li('pie')}Statistik</h3><div class="facts bare f3"><div><small>Gegründet</small><b>${START_YEAR}</b></div><div><small>Modelle gebaut</small><b>${S.created}</b></div><div><small>Autos verkauft</small><b>${num(S.models.reduce((a, m) => a + m.sold, 0))}</b></div><div><small>Marktanteil</small><b>${dec(S.share, 2)} %</b></div><div><small>Erforschte Technik</small><b>${Object.keys(S.tech).length} von ${TECH.length}</b></div><div><small>Meistertitel</small><b>${S.titles}</b></div></div></section>`;
}
/* Fortschritt eines Ziels: [Stand, Zielwert, Text] */
function goalProg(id) { return {fans:[S.fans, 1e6, num(S.fans) + ' von 1 Mio. Fans'], hist:[S.created, 200, S.created + ' von 200 Modellen'], rich:[S.money, 1e9, money(S.money) + ' von 1 Mrd.'], race:[S.titles, 1, S.titles + ' von 1 Titel']}[id]; }

/* ---------- Simulation ---------- */
function awareness() { return clamp(1 - Math.exp(-S.fans / 300000) + S.mktAw, 0, 1); }
function attOf(m) { const age = (S.y - m.year) + (S.m - (m.mon || 0)) / 12; return clamp((m.R.att / 100) * (1 - age * 0.07), .35, 1.2) + (m.hype || 0); }
function rpPerMonth() { const act = S.models.filter(m => m.made < m.order).length; return (3 + S.factory.lines * 1.5 + S.factory.lab * 5 + act * 2.5) * (1 + (hqE(S).rp || 0)); }
function overhead() { return (180000 + S.factory.lines * 60000 + S.factory.lab * 70000) * INF(S.y); }
function dayTick() {
  const act = S.models.filter(m => m.made < m.order);
  if (act.length) {
    const cap = capPerDay() / act.length;
    for (const m of act) { const n = Math.min(cap, m.order - m.made); m.made += n; m.stock += n; S.money -= n * m.cost; m.spent = (m.spent || 0) + n * m.cost;
      if (m.made >= m.order) { m.made = m.order; news(`Produktion von „${m.name}“ abgeschlossen.`); toast(`✓ „${m.name}“ fertig produziert`); } }
  }
  if (++S.day >= 30) { S.day = 0; monthTick(); }
}
function monthTick() {
  const y = S.y; let sales = 0, rev = 0, costs = 0, market = 0;
  const aw = awareness();
  for (const r of REGIONS) for (const c of CLASSES) market += r.size * Math.pow(1 + r.g, y - START_YEAR) * r.mix[c.id];
  /* Nachfrage je Modell × Region × Klasse; Ausstattungslinien desselben Modells teilen sich die Käufer */
  const groups = {}, dem = new Map();
  for (const m of S.models) {
    m.soldMonth = 0; dem.set(m, {want:0, unc:0}); if (m.status === 'stopped' && m.stock <= 0) continue;
    for (const rid of m.regions) {
      const r = REGIONS.find(x => x.id === rid);
      if (m.R.emis > emLimit(r, y)) { if (!m.banned) m.banned = {}; if (!m.banned[rid]) { m.banned[rid] = 1; news(`„${m.name}“ erfüllt die neue Abgasnorm in ${r.n} nicht mehr und darf dort nicht verkauft werden.`); } continue; }
      m.cls.filter(Boolean).forEach((cid, ci) => {
        let mk = r.size * Math.pow(1 + r.g, y - START_YEAR) * r.mix[cid];
        if (oilCrisis(y) && ['offroad', 'sport', 'luxus'].includes(cid)) mk *= .7;
        const q = classScore(m.R, cid, y, r.taste) * attOf(m) * Math.sqrt(m.R.rel / 80);
        const ep = expPrice(cid, y) * clamp(q, .5, 2.2);
        const pf = Math.min(3, Math.pow(ep / m.price, 1.8));
        const w_ = mk * 0.2 * Math.pow(clamp(q, 0, 2.5), 3) * pf * (0.2 + 0.8 * aw) * (ci ? .55 : 1);
        const k = famOf(m) + '|' + rid + '|' + cid; (groups[k] = groups[k] || []).push({m, w:w_, unc:!covered(S, rid)});
      });
    }
  }
  for (const k in groups) {
    const g = groups[k], tot = g.reduce((a, x) => a + x.w, 0); if (tot <= 0) continue;
    let D = tot;
    if (g.length > 1) { const mx = Math.max(...g.map(x => x.w)); D = Math.min(tot, mx * (1 + 0.3 * (g.length - 1))); }
    const sq = g.reduce((a, x) => a + x.w * x.w, 0);
    g.forEach(x => { const sh = g.length > 1 ? D * x.w * x.w / sq : x.w, o = dem.get(x.m); o.want += sh; if (x.unc) o.unc += sh; });
  }
  for (const m of S.models) {
    if (m.status === 'stopped' && m.stock <= 0) continue;
    let want = dem.get(m).want, wantUnc = dem.get(m).unc;
    want *= 0.9 + Math.random() * 0.2;
    if (m.status === 'stopped') want *= 1.5;
    const n = Math.floor(Math.min(m.stock, want));
    const price = m.status === 'stopped' ? m.price * .6 : m.price;
    m.stock -= n; m.sold += n; m.soldMonth = n; sales += n; rev += n * price;
    if (want > 0) costs += n * price * 0.08 * (wantUnc / want);
    const warranty = n * (m.R.repair || 0) * (1 - m.R.rel / 100) * 0.6; costs += warranty;
    const q0 = classScore(m.R, m.cls[0], y);
    S.fans += n * (0.2 * clamp(q0, .3, 2)) * (S.firm.job === 'pub' ? 1.025 : 1);
    if (m.R.rel < 55) S.fans = Math.max(0, S.fans - n * 0.15);
    m.hype = Math.max(0, (m.hype || 0) * 0.85 - 0.002);
    if (m.auto && m.status !== 'stopped' && m.made >= m.order && m.stock < Math.max(want * 1.5, 500)) {
      const add = m.batch || 10000; m.order += add; news(`Auto-Auswahl: ${num(add)} weitere „${m.name}“ in Auftrag gegeben.`);
    }
    m.revenue = (m.revenue || 0) + n * price;
  }
  const oh = overhead(), storage = S.models.reduce((a, m) => a + m.stock * m.cost * 0.004, 0);
  costs += oh + storage;
  if (S.money < 0) costs += -S.money * 0.01;
  /* Produktionskosten dieses Monats */
  const prodSpent = S.models.reduce((a, m) => a + (m.spent || 0), 0); S.models.forEach(m => m.spent = 0);
  S.money += rev - costs;
  S.share = market ? sales / market * 100 : 0;
  S.rp += rpPerMonth();
  S.mktAw *= 0.9;
  S.campaigns.forEach(c => { const k = CAMPAIGNS.find(x => x.id === c.id); S.fans += k.fans * Math.pow(1.03, y - START_YEAR) / k.mo; S.mktAw += k.aw / k.mo; c.left--; });
  S.campaigns = S.campaigns.filter(c => c.left > 0);
  S.fans = Math.round(S.fans);
  S.hist.push({y, m:S.m, sales, rev, cost:costs + prodSpent + (S.monthExtra || 0), profit:rev - costs - prodSpent - (S.monthExtra || 0)});
  S.monthExtra = 0;
  if (S.hist.length > 240) S.hist.shift();
  if ([2, 4, 6, 8, 10].includes(S.m) && S.race.y === y && S.race.model) runRace();
  if (++S.m >= 12) { S.m = 0; S.y++; yearTick(); }
  checkGoals();
  if (S.money < -15e6 * INF(S.y) && !S.broke) { S.broke = 1; S.speed = 0; modal(`<h3>Pleite!</h3><p>Die Bank kündigt Ihre Kredite. ${esc(S.firm.name)} ist zahlungsunfähig.</p><div class="btns"><button class="bd" data-a="closeModal">Trotzdem weiter</button><button class="bp" data-a="newGame">Neues Spiel</button></div>`); }
  else if (S.money < 0 && S.m % 3 === 0) toast('Budget im Minus – es fallen Zinsen an');
  save();
}
function yearTick() {
  const y = S.y;
  BODIES.filter(b => b.y === y).forEach(b => news(`Neue Karosserie verfügbar: ${b.n}.`));
  TECH.filter(t => t.y === y).forEach(t => news(`Neue Forschung möglich: ${t.n}.`));
  CAMPAIGNS.filter(c => c.y === y).forEach(c => news(`Neue Werbeform: ${c.n}.`));
  REGIONS.forEach(r => r.em.forEach(([yy, v]) => { if (yy === y) news(`${r.n}: Neue Abgasnorm – höchstens ${v} g/km.`); }));
  if (y === 1973 || y === 1979) news('Ölkrise! Benzin wird teuer, sparsame Autos sind jetzt sehr gefragt.');
  if (y === 2008) news('Finanzkrise: Käufer achten wieder stark auf den Verbrauch.');
  if (y === 1990) news('Sicherheit wird zum Verkaufsargument – Airbags und ABS sind gefragt.');
  toast(`Frohes neues Jahr ${y}!`);
}
function runRace() {
  const r = S.race, m = S.models.find(x => x.id === r.model); if (!m) return;
  const rt = ratings(m.R), y = S.y;
  const me = rt.perf * .55 + rt.handling * .45 + Math.random() * 10;
  const field = [{t:S.firm.name, s:me}].concat(AI_TEAMS.map((t, i) => ({t, s:(30 + (y - START_YEAR) * 0.9) * (0.82 + i * 0.04) + Math.random() * 14})));
  field.sort((a, b) => b.s - a.s);
  const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  field.forEach((f, i) => r.pts[f.t] = (r.pts[f.t] || 0) + PTS[i]);
  const pos = field.findIndex(f => f.t === S.firm.name) + 1;
  r.n++; const prize = (PTS[pos - 1] || 0) * 60000 * INF(y); S.money += prize;
  S.fans += Math.round((11 - pos) * 1500 * Math.pow(1.03, y - START_YEAR));
  news(`Rennen ${r.n}/5: „${m.name}“ wird ${pos}. – Preisgeld ${money(prize)}.`); toast(`Rennen ${r.n}: Platz ${pos}`);
  if (r.n >= 5) {
    const tab = Object.entries(r.pts).sort((a, b) => b[1] - a[1]), place = tab.findIndex(t => t[0] === S.firm.name) + 1;
    if (place === 1) { S.titles++; S.fans += 60000; news(`${S.firm.name} ist Meister der Saison ${y}!`); modal(`<h3>Meister!</h3><p>„${esc(m.name)}“ gewinnt die Meisterschaft ${y}. +60.000 Fans!</p><div class="btns"><button class="bp" data-a="closeModal">Super</button></div>`); }
    else news(`Saison ${y} beendet: Platz ${place} in der Meisterschaft.`);
    S.race = {y:0, model:null, pts:{}, n:0};
  }
}
function checkGoals() {
  const done = {fans:S.fans >= 1e6, hist:S.created >= 200, rich:S.money >= 1e9, race:S.titles >= 1};
  for (const g of GOALS) if (done[g.id] && !S.goalsDone[g.id]) {
    S.goalsDone[g.id] = 1; news('Ziel erreicht: ' + g.n);
    if (g.id === S.firm.goal) { S.speed = 0; modal(`<h3>Globales Ziel erreicht!</h3><p>${esc(S.firm.name)} hat „${g.n}“ geschafft (${g.d}) – im Jahr ${S.y}. Sie können einfach weiterspielen.</p><div class="btns"><button class="bp" data-a="closeModal">Weiterspielen</button></div>`); }
  }
}

/* ---------- Zeitschleife ---------- */
let acc = 0, lastT = performance.now();
setInterval(() => {
  const now = performance.now(), dt = now - lastT; lastT = now;
  if (!S || !S.firm.done || !S.speed || $('#modal').innerHTML || (typeof tutOn === 'function' && tutOn()) || !['hub', 'models', 'research', 'marketing', 'factory', 'motorsport', 'finance', 'news', 'goals'].includes(UI.scr)) return;
  acc += dt; const per = [0, 450, 160, 50][S.speed]; let n = 0, mo = S.m;
  while (acc >= per && n < 40) { acc -= per; dayTick(); n++; }
  if (n) liveRefresh(mo !== S.m);
}, 50);
function liveRefresh(newMonth) {
  hudLive();
  if (UI.scr === 'hub') { const p = $('#prodBox'); if (p) p.innerHTML = prodBox(); if (newMonth) { const s = $('#salesBox'), n = $('#nextBox'); if (s) s.innerHTML = salesBox(); if (n) n.innerHTML = nextBox(); } }
  else if (newMonth && ['models', 'finance', 'motorsport', 'goals'].includes(UI.scr)) render();
}

/* ---------- Konstrukteur-Hilfen ---------- */
function startDraft(C) {
  UI.msg = null; UI._q0 = null;
  if (C && !C.q) C.q = {};
  if (C && !C.morph) C.morph = {};
  if (!C) { C = newCar(S); C.gen = genIdxFor(C.body, S.y); applyGen(C, S); }
  else if (C.gen == null || BODY_GENS[C.body][C.gen][0] > S.y) { C.gen = genIdxFor(C.body, S.y); applyGen(C, S); }
  S.draft = {mode:'car', C: C || newCar(S), E:null, step:0, page:0, units:5000, auto:true, pres:false};
  UI.sel = 0; UI.specView = 0; UI.scr = 'des';
  if (!S.seen.firstCar && !tutDone()) { say('Fangen wir an! Wählen Sie zuerst eine Karosserie. Denken Sie daran: Je moderner die Karosserie, desto besser verkauft sich das Auto.'); S.seen.firstCar = 1; }
  render();
}
function stepEnter() {
  const st = stepNow().id, s = S.seen;
  const msgs = {cls:'Legen Sie eine oder zwei Klassenkarten in die Felder. Die Klasse bestimmt, welche Käufer das Auto ansprechen soll.', safety:'Jetzt zur Sicherheit. Bessere Materialien und Airbags schützen die Insassen.',
    engine:'Ohne Motor fährt nichts. Erstellen Sie einen neuen Motor oder nehmen Sie einen vorhandenen.', family:'Hier konstruieren Sie den Motor – vom Block bis zum Auspuff. Mit dem Qualitätsregler machen Sie jeden Bereich besser oder billiger. Links sehen Sie live die Werte, ein Tipp auf „Leistung“ zeigt die Leistungskurve.',
    gear:'Getriebe und Antrieb bestimmen Fahrverhalten und Geländetauglichkeit.', tires:'Jeder Reifenhersteller hat Stärken und Schwächen.', look:'Jetzt das Aussehen – die Farbe beeinflusst die Attraktivität.', final:'Fast fertig! Prüfen Sie die Marktbewertung: Über 100 % sind Sie besser als die Konkurrenz.'};
  if (msgs[st] && !s['st_' + st] && !tutDone()) { s['st_' + st] = 1; say(msgs[st]); }
  if (st === 'crash') { const R = calcCar(D().C, S); say(R.stars < 1 ? 'Beim nächsten Mal sollten stärkere Karosseriematerialien verwendet werden.' : R.stars < 2.5 ? 'Ordentlich, aber da geht noch mehr.' : 'Hervorragende Sicherheitswerte!', true); }
}
function moveOpt(obj, k, d, L) {
  const av = L.map((o, i) => ok(o) ? i : -1).filter(i => i >= 0);
  let cur = k === 'seats' ? (obj.seats < 0 ? Math.min(1, L.length - 1) : obj.seats) : obj[k];
  let p = av.indexOf(cur); if (p < 0) p = 0;
  const np = clamp(p + d, 0, av.length - 1); obj[k] = av[np];
}
function fixDraft() {
  const C = D().C, E = D().E;
  if (E) { const vl = listOf({k:'valves'}); if (!ok(vl[E.valves])) E.valves = 0; if (E.cyl >= OPT.layout[E.layout].cyl.length) E.cyl = 0; }
  if (C) {
    const gl = listOf({k:'gears'}); if (!gl[C.gears] || !ok(gl[C.gears])) C.gears = Math.max(0, gl.findIndex(ok));
    if (C.brakeR === 0) C.calR = 0; else if (C.calR === 0) C.calR = 1;
    if (C.brakeF === 0) C.calF = 0; else if (C.calF === 0) C.calF = 1;
  }
}

/* ---------- Motor-Probelauf ---------- */
let rev = {on:false, rpm:0, raf:0, run:false};
function bindPedal() {
  const p = $('#pedal'); if (!p) return;
  const E = D().E, e = calcEngine(E, S), ev = e.kind === 'ev';
  const down = x => { x.preventDefault(); actx(); if (!rev.run) A.ignition(); rev.on = true; };
  const up = () => { rev.on = false; };
  p.addEventListener('pointerdown', down); p.addEventListener('pointerup', up); p.addEventListener('pointerleave', up); p.addEventListener('pointercancel', up);
  cancelAnimationFrame(rev.raf);
  let last = performance.now(), t0 = 0;
  const lim = ev ? 12000 : e.lim, idle = ev ? 0 : (e.cyl >= 8 ? 700 : 820);
  const k = clamp(e.peakP / Math.max(1, e.weight) * 3.5, .45, 3.2);      // leichter, starker Motor dreht schneller hoch
  const loop = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const g = $('#gauge'); if (!g) { stopRev(); return; }
    let cut = false;
    if (!rev.run) rev.rpm += (0 - rev.rpm) * dt * 3;
    else {
      if (rev.start != null) { rev.start += dt; if (rev.start < .75) rev.rpm = 220; else { rev.rpm = Math.min(idle, rev.rpm + dt * 2600); if (rev.rpm >= idle) rev.start = null; } }
      else if (rev.on) { rev.rpm += (lim * 1.06 - rev.rpm) * dt * 1.5 * k; if (rev.rpm >= lim) { rev.rpm = lim - 60; cut = true; } }
      else rev.rpm += (idle - rev.rpm) * dt * (rev.rpm > idle + 200 ? 1.6 : 4);
    }
    const boost = E.turbo && rev.on ? clamp((rev.rpm - e.base.spool * .6) / (e.base.spool * .8), 0, 1) : 0;
    g.innerHTML = gaugeSVG(Math.max(0, rev.rpm), lim, boost);
    if (!ev) engineSound(rev.run, null, rev.rpm < 300 ? idle : rev.rpm, rev.on ? 1 : 0, cut);
    else engineSound(rev.run, null, rev.rpm, rev.on ? 1 : 0, false);
    rev.raf = requestAnimationFrame(loop);
  };
  rev.raf = requestAnimationFrame(loop);
}
function stopRev() { cancelAnimationFrame(rev.raf); rev.run = false; rev.on = false; engineSound(false); }

/* ---------- Aktionen ---------- */
const A = {
  closeAdv() { UI.msg = null; const a = document.querySelector('.adv'); if (a) a.remove(); },
  closeModal() { modal(''); render(); },
  newGame() {
    if (loadRaw() && !S.broke && !confirmNew) { confirmNew = true; modal(`<h3>Neues Spiel?</h3><p>Ihr bisheriger Spielstand wird überschrieben.</p><div class="btns"><button class="bd" data-a="closeModal">Abbrechen</button><button class="bp" data-a="newGame">Neues Spiel</button></div>`); return; }
    confirmNew = false; modal(''); try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    S = freshState(); S.firm.name = FIRM_NAMES[Math.floor(Math.random() * FIRM_NAMES.length)]; UI.step = 0; go('wiz');
  },
  continue() { const s = load(); if (!s) return; S = s; fixNames(); UI.msg = null; if (S.draft) { UI.scr = 'des'; UI.sel = 0; render(); } else go('hub'); },
  wizNext() { if (WIZ[UI.step] === 'name') { const v = ($('#fname') || {}).value; if (!v || !v.trim()) { toast('Bitte einen Namen eingeben'); return; } S.firm.name = v.trim(); } UI.step++; render(); blip(); },
  wizBack() { if (UI.step > 0) { UI.step--; render(); } else go('menu'); },
  randName() { S.firm.name = FIRM_NAMES[Math.floor(Math.random() * FIRM_NAMES.length)]; render(); },
  logo(el) { const k = el.dataset.k, n = k === 'sym' ? LOGO_SYM.length : LOGO_SHAPE.length; S.firm.logo[k] = (S.firm.logo[k] + +el.dataset.d + n) % n; render(); },
  logoSet(el) { S.firm.logo[el.dataset.k] = +el.dataset.v; render(); blip(600, .03); },
  ftab(el) { UI.ftab = +el.dataset.v; render(); },
  randLogo() { const L = S.firm.logo; L.sym = Math.floor(Math.random() * LOGO_SYM.length); L.shape = Math.floor(Math.random() * LOGO_SHAPE.length); L.h1 = Math.floor(Math.random() * 360); L.h2 = Math.floor(Math.random() * 360); render(); },
  pickHQ(el) { S.firm.hq = el.dataset.v; render(); const c = document.querySelector('.city.on'); if (c) c.scrollIntoView({inline:'center', block:'nearest'}); },
  pickGoal(el) { S.firm.goal = el.dataset.v; render(); },
  pickJob(el) { S.firm.job = el.dataset.v; render(); },
  found() {
    S.firm.done = true; if (S.firm.job === 'biz') S.money *= 1.2; if (S.firm.job === 'inv') S.rp += 50;
    news(`${S.firm.name} wurde in ${HQS.find(h => h.id === S.firm.hq).city} gegründet.`); S.unread = 0; go('hub');
  },
  /* Konstrukteur */
  next() {
    const d = D(), st = stepNow();
    if (!canNext()) return;
    if (st.pages && d.page < st.pages.length - 1) { d.page++; render(); return; }
    if (d.mode === 'car' && st.id === 'final') { A.nameCar(); return; }
    d.step++; d.page = 0; UI.msg = null; stepEnter(); render(); blip(700);
  },
  dBack() {
    const d = D(); UI.msg = null;
    if (d.page > 0) { d.page--; render(); return; }
    if (d.step > 0) { d.step--; const st = stepNow(); d.page = 0; if (st.id === 'crash') d.step--; render(); return; }
    if (d.mode === 'eng') { stopRev(); d.mode = 'car'; d.step = d.ret; d.page = 0; d.E = null; render(); return; }
    modal(`<h3>Entwurf verwerfen?</h3><p>Das Auto wird nicht gespeichert.</p><div class="btns"><button class="bd" data-a="closeModal">Weiter bauen</button><button class="bp" data-a="discard">Verwerfen</button></div>`);
  },
  discard() { S.draft = null; modal(''); go(S.models.length ? 'hub' : 'hub'); },
  page(el) { const d = D(), n = stepNow().pages.length; d.page = (d.page + +el.dataset.d + n) % n; render(); },
  opt(el) {
    const o = el.dataset.o, k = el.dataset.k, obj = objOf(o);
    const L = listOf((stepNow().pages || []).flatMap(p => p.f || []).find(f => f.k === k) || {k});
    moveOpt(obj, k, +el.dataset.d, L);
    if (k === 'layout') obj.cyl = 0;
    if (k === 'gearbox') obj.gears = 0;
    fixDraft(); render(); blip(520, .03);
  },
  sld(el) {
    const f = (stepNow().pages || []).flatMap(p => p.f || []).find(x => x.k === el.dataset.k);
    const obj = objOf(el.dataset.o); obj[f.k] = clamp(obj[f.k] + +el.dataset.d, f.min, f.max); render();
  },
  body(el) { const C = D().C, av = BODIES.filter(b => b.y <= S.y), i = av.findIndex(b => b.id === C.body); C.body = av[clamp(i + +el.dataset.d, 0, av.length - 1)].id; C.seats = -1; render(); blip(500, .03); },
  clsPick(el) { const C = D().C, v = el.dataset.v; if (C.cls.includes(v)) return; if (!C.cls[0]) C.cls[0] = v; else C.cls[1] = v; render(); blip(); },
  clsClear(el) { const C = D().C, i = +el.dataset.v; if (!C.cls[1]) { toast('Schon gewählt – eine Käufergruppe braucht jedes Auto.'); return; } if (i === 0) { C.cls[0] = C.cls[1]; C.cls[1] = null; } else C.cls[1] = null; render(); },
  brand(el) { D().C.tireBrand = el.dataset.v; render(); },
  chrome(el) { D().C.chrome = +el.dataset.v; render(); },
  randLook() { const C = D().C; C.color = {h:Math.floor(Math.random() * 360), s:Math.floor(Math.random() * 80), l:25 + Math.floor(Math.random() * 55)}; C.rimStyle = Math.floor(Math.random() * OPT.rim.length); render(); },
  specTab(el) { UI.specView = +el.dataset.v; const s = $('#specs'); if (s) s.innerHTML = specsHTML(); },
  pageSet(el) { D().page = +el.dataset.v; render(); },
  /* zu einem schon besuchten Schritt springen */
  stepTo(el) {
    const d = D(), v = +el.dataset.v; if (v === d.step) return;
    if (v > d.step && !canNext()) { toast('Bitte zuerst eine Käufergruppe wählen'); return; }
    if (d.mode === 'car' && d.C.engine == null && v > steps().findIndex(s => s.id === 'engine')) { toast('Bitte zuerst einen Motor einbauen'); return; }
    if (d.mode === 'eng') stopRev(); d.step = v; d.page = 0; stepEnter(); render(); blip(620, .03);
  },
  engPick(el) { UI.sel = +el.dataset.v; render(); blip(520, .03); },
  paint(el) { const p = PAINTS[+el.dataset.v]; D().C.color = {h:p[1], s:p[2], l:p[3]}; render(); blip(560, .03); },
  info(el) { if (el.dataset.k === 'limits' && !S.tech.w_kurbel) { infoModal(el); return; } if (el.dataset.k === 'limits') { modal(`<h3>Belastungsgrenzen</h3><p class="idesc">${DESC.limits}</p><div class="btns"><button class="bp" data-a="closeModal">Verstanden</button></div>`); return; } infoModal(el); },
  infoPick(el) { const obj = objOf(el.dataset.o); infoSetVal(obj, el.dataset.k, +el.dataset.v); if (typeof fixDraft === 'function') fixDraft(); modal(''); render(); blip(620, .04); },
  engSel(el) { const n = S.engines.filter(x => !x.hidden).length; UI.sel = clamp(UI.sel + +el.dataset.d, 0, n - 1); render(); },
  newEngine() {
    const t = [{k:'ice', n:'Motor', d:'Ein Motor, der mit Benzin oder Diesel läuft.', ok:true}, {k:'hyb', n:'Hybrid', d:'Verbrenner mit zusätzlichem Elektromotor: deutlich sparsamer.', ok:!!S.tech.e_hybrid, y:1997},
      {k:'ev', n:'Elektromotor', d:'Ein geräuscharmer und umweltfreundlicher Motor, der von einer Traktionsbatterie angetrieben wird.', ok:!!S.tech.e_elek, y:2004}];
    modal(`<h3>Motorart wählen</h3><div class="list">${t.map(x => `<button class="tile ${x.ok ? '' : 'lock'}" data-a="engKind" data-v="${x.k}" ${x.ok ? '' : 'disabled'}><b>${x.ok ? '' : li('lock')}${x.n}</b><small>${x.d}${x.ok ? '' : ' – Forschung nötig (ab ' + x.y + ')'}</small></button>`).join('')}</div><div class="btns"><button class="bd" data-a="closeModal">Abbrechen</button></div>`);
  },
  engKind(el) { const d = D(); modal(''); d.ret = d.step; d.mode = 'eng'; d.step = 0; d.page = 0; d.E = newEngine(); d.E.q = {}; if (el.dataset.v === 'ev') d.E.kind = 'ev'; if (el.dataset.v === 'hyb') d.E.hybrid = 1; stepEnter(); render(); },
  editEngine() { const d = D(), e = S.engines.filter(x => !x.hidden)[UI.sel]; if (!e) return; d.ret = d.step; d.mode = 'eng'; d.step = 0; d.page = 0; d.E = JSON.parse(JSON.stringify(e.d)); d.E.q = d.E.q || {}; d.E.name = e.name + ' B'; render(); },
  delEngine() { const e = S.engines.filter(x => !x.hidden)[UI.sel]; if (!e) return; e.hidden = true; if (D().C.engine === e.id) D().C.engine = null; UI.sel = 0; render(); },
  saveEngine() {
    const d = D(), e = calcEngine(d.E, S); stopRev();
    const name = (($('#engName') || {}).value || e.name).trim() || e.name;
    const id = uid(); d.E.name = name; S.engines.push({id, name, d: JSON.parse(JSON.stringify(d.E)), year:S.y});
    d.mode = 'car'; d.step = d.ret; d.page = 0; d.E = null;
    UI.sel = S.engines.filter(x => !x.hidden).findIndex(x => x.id === id); UI._newEng = true;
    say(S.engines.length === 1 ? 'Ausgezeichnet! Der erste Motor ist fertig. Jetzt bauen wir ihn in die Karosserie ein.' : 'Motor gespeichert. Bereit zum Einbau!');
    render(); blip(880, .12);
  },
  install() { const d = D(), e = S.engines.filter(x => !x.hidden)[UI.sel]; d.C.engine = e.id; d.step++; d.page = 0; UI.msg = null; stepEnter(); render(); blip(700); },
  nameEdit() { A.nameCar(null, true); },
  nameCar(el, edit) {
    const C = D().C, t = !!C.trimOf; if (C.badge == null) C.badge = 0; C.trim = C.trim || ''; UI.nameEdit = edit === true;
    if (!C.name) C.name = CAR_NAMES[Math.floor(Math.random() * CAR_NAMES.length)];
    if (C.ver == null) { if (t) C.ver = ''; else { const [n, v] = splitVer(C.name); C.name = n; C.ver = v || 'I'; } }
    const B = engBadges(carEng(C)), chip = (a, v, l) => `<button class="bd" data-a="${a}" data-v="${esc(v)}">${esc(l)}</button>`;
    const inp = (id, v, ph, max) => `<input id="${id}" class="nameIn" maxlength="${max}" placeholder="${ph}" value="${esc(v)}" autocomplete="off">`;
    modal(`<h3>${t ? 'Name der Ausstattungslinie' : 'Name des Autos'}</h3><div class="nprev" id="nprev"></div><div class="nbody">
${t ? '' : `<h4>Modellname</h4><div class="mrow">${inp('carName', C.name, 'Modellname', 20)}<button class="bs" data-a="diceName" title="Zufälliger Name">${li('dice')}</button></div>
<h4>Versionscode</h4><div class="trimpick n5" id="nver">${VER_CODES.map(v => chip('verPick', v, v || 'Ohne')).join('')}</div>${inp('verName', VER_CODES.includes(C.ver) ? '' : C.ver, 'Eigener Code, z. B. 5 oder R12', 8)}`}
<h4>Motor</h4><div class="trimpick n4" id="nbadge">${B.length ? B.map((x, i) => chip('badgePick', i, x)).join('') : chip('badgePick', 0, 'Automatisch')}${chip('badgePick', -1, 'Ohne')}</div>${inp('engTxt', C.badge === -2 ? C.badgeTxt : '', 'Eigener Text, z. B. 18i', 10)}
${B.length ? '' : '<div class="hint">Noch kein Motor eingebaut – „Automatisch“ setzt später z. B. „1.8L“ ein.</div>'}
<h4>Linie</h4><div class="trimpick" id="ntrim">${TRIM_NAMES.map((x, i) => chip('trimPick', i ? x : '', i ? x : 'Ohne')).join('')}</div>${inp('trimName', TRIM_NAMES.includes(C.trim) ? '' : C.trim, 'Eigene Linie', 16)}</div>
<div class="btns"><button class="bd" data-a="nameBack">Zurück</button><button class="bp" data-a="nameOk">✓ ${UI.nameEdit ? 'Übernehmen' : 'Fortfahren'}</button></div>`);
    A.nameUpd();
  },
  nameUpd() {
    const C = D().C, n = $('#carName'); if (n) C.name = n.value.trim();
    $('#nprev').textContent = fullName(C) || '…';
    const mark = (id, v) => document.querySelectorAll(id + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
    mark('#nver', C.ver); mark('#nbadge', C.badge); mark('#ntrim', C.trim);
  },
  verPick(el) { D().C.ver = el.dataset.v; $('#verName').value = ''; A.nameUpd(); },
  badgePick(el) { D().C.badge = +el.dataset.v; $('#engTxt').value = ''; A.nameUpd(); },
  trimPick(el) { D().C.trim = el.dataset.v; $('#trimName').value = ''; A.nameUpd(); },
  diceName() { $('#carName').value = CAR_NAMES[Math.floor(Math.random() * CAR_NAMES.length)]; A.nameUpd(); },
  nameBack() { modal(''); render(); },
  nameOk() {
    const C = D().C; A.nameUpd(); if (!C.name) { toast('Bitte einen Modellnamen eingeben'); return; }
    if (C.badge !== -1) C.name = stripDisp(C.name, carEng(C));
    if (UI.nameEdit) { modal(''); render(); return; }
    const full = fullName(C);
    if (S.models.some(m => m.name === full)) { toast(`„${full}“ gibt es schon – bitte einen Teil des Namens ändern`); return; }
    C.year = S.y; modal(''); const h = HQS.find(x => x.id === S.firm.hq); if (!C.regions.length) C.regions = [h.reg]; UI.sel = null; UI.scr = 'regions'; render();
  },
  regOpen(el) { UI.sel = el.dataset.v; render(); },
  regClose() { UI.sel = null; render(); },
  regToggle(el) { const r = D().C.regions, v = el.dataset.v, i = r.indexOf(v); if (i >= 0) r.splice(i, 1); else r.push(v); UI.sel = null; render(); },
  regBack() { UI.scr = 'des'; render(); },
  regNext() { UI.scr = 'price'; render(); },
  priceBack() { if (UI.priceModel) { UI.priceModel = null; S.draft = UI.keepDraft || null; go('models'); return; } UI.scr = 'regions'; render(); },
  priceOk() {
    if (UI.priceModel) { const m = S.models.find(x => x.id === UI.priceModel); m.price = D().C.price; UI.priceModel = null; S.draft = UI.keepDraft || null; toast('Preis geändert'); go('models'); return; }
    UI.scr = 'prod'; render();
  },
  prodBack() { UI.scr = 'price'; render(); },
  units(el) { const d = D(); d.units = clamp(d.units + +el.dataset.d, 1000, 200000); render(); },
  toggleAuto() { D().auto = !D().auto; render(); },
  togglePres() { D().pres = !D().pres; render(); },
  startProd() {
    const d = D(), C = d.C, R = calcCar(C, S);
    const regs = C.regions.reduce((a, id) => a + regCost(REGIONS.find(r => r.id === id)), 0), pres = d.pres ? 3e6 * INF(S.y) : 0;
    const up = R.tooling + regs + pres;
    if (S.money < up) { toast('Nicht genug Geld für Ausstattung und Regionen'); return; }
    S.money -= up; S.monthExtra = (S.monthExtra || 0) + up;
    C.regions.forEach(r => S.regions[r] = 1);
    const eng = S.engines.find(x => x.id === C.engine);
    const Rs = Object.assign({}, R); delete Rs.eng; Rs.cyl = R.eng ? R.eng.cyl : 0;
    const fam = C.trimOf ? S.models.find(x => famOf(x) === C.trimOf) : null;
    const m = {id:uid(), name:fullName(C), base:modelName(C), eng:engBadge(eng.d, C.badge, C.badgeTxt), trim:C.trim || '', fam:C.trimOf || null, C:JSON.parse(JSON.stringify(C)), Ed:JSON.parse(JSON.stringify(eng.d)), R:Rs, cls:C.cls.slice(), regions:C.regions.slice(), price:C.price, cost:R.cost,
      year:fam ? fam.year : S.y, mon:fam ? fam.mon : S.m, order:d.units, batch:d.units, made:0, stock:0, sold:0, soldMonth:0, auto:d.auto, hype:d.pres ? .25 : .08, status:'sale'};
    if (!m.fam) m.fam = m.id;
    S.models.push(m); if (!fam) S.created++; S.draft = null;
    news(`Produktion von „${m.name}“ gestartet (${num(d.units)} Stück).`);
    say(S.created === 1 ? 'Produktion gestartet! Während das Modell gebaut wird, sammeln wir Forschungspunkte – das hilft bei zukünftigen Verbesserungen. Mit ▶ läuft die Zeit.' : `„${esc(m.name)}“ geht in Produktion!`);
    if (!S.speed) S.speed = 1;
    go('hub'); blip(880, .15);
  },
  /* Büro */
  go(el) { const v = el.dataset ? el.dataset.v : el; modal(''); UI.msg = null; if (v === UI.scr) { const m = document.querySelector('.page,.hub'); if (m) m.scrollTo({top:0, behavior:'smooth'}); return; } go(v); },
  hubBack() { go('hub'); },
  back() { go('hub'); },
  menuBack() { modal(''); save(); go('menu'); },
  home() { stopRev(); save(); go('hub'); },
  more() { const n = S.unread; modal(`<h3>Alle Bereiche</h3><div class="moreg">${NAVS.slice(3).map(([id, ic, t]) => `<button class="bd ${UI.scr === id ? 'on' : ''}" data-a="go" data-v="${id}">${li(ic)}<span>${t}</span>${id === 'news' && n ? `<i class="bdg">${n}</i>` : ''}</button>`).join('')}<button class="bd" data-a="settings">${li('gear')}<span>Einstellungen</span></button><button class="bd" data-a="menuBack">${li('menu')}<span>Hauptmenü</span></button></div><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`); },
  newCar() {
    UI.msg = null; modal('');
    if (S.draft && S.draft.C) { const d = S.draft; modal(`<h3>Entwurf fortsetzen?</h3><p>${d.C.name ? `„${esc(fullName(d.C))}“` : 'Ihr angefangenes Auto'} ist noch nicht fertig (zuletzt bei „${(steps()[d.step] || {t:'Abschluss'}).t}“).</p><div class="btns"><button class="bd" data-a="freshCar">Neu anfangen</button><button class="bp" data-a="resume">Weiterbauen</button></div><button class="lnk mcl" data-a="closeModal">Abbrechen</button>`); return; }
    startDraft();
  },
  freshCar() { modal(''); S.draft = null; startDraft(); },
  resume() { modal(''); UI.scr = 'des'; UI.sel = Math.max(0, S.engines.filter(x => !x.hidden).findIndex(x => x.id === D().C.engine)); render(); },
  speed(el) { S.speed = +el.dataset.v; document.querySelectorAll('.timec button').forEach((b, i) => b.classList.toggle('on', i === S.speed)); blip(520 + S.speed * 60, .03); },
  cat(el) { UI.cat = el.dataset.v; render(); },
  research(el) {
    const t = TECH.find(x => x.id === el.dataset.v), k = researchCost(t, S);
    if (S.tech[t.id] || k.tooFar || S.rp < k.rp || S.money < k.money) return;
    S.rp -= k.rp; S.money -= k.money; if (k.money) S.monthExtra = (S.monthExtra || 0) + k.money;
    S.tech[t.id] = 1; if (k.yrs) { S.techEarly = S.techEarly || {}; S.techEarly[t.id] = k.yrs; S.fans += Math.round(k.yrs * 150 * Math.sqrt(t.rp / 20)); }
    news(k.yrs ? `Durchbruch: ${t.n} – ${k.yrs} ${k.yrs === 1 ? 'Jahr' : 'Jahre'} vor der Konkurrenz!` : 'Erforscht: ' + t.n);
    toast('✓ ' + t.n + ' erforscht' + (k.yrs ? ` (${k.yrs} J. früher)` : '')); render(); blip(880, .12);
  },
  campaign(el) { const c = CAMPAIGNS.find(x => x.id === el.dataset.v), cost = mktCost(c); if (S.money < cost) return; S.money -= cost; S.monthExtra = (S.monthExtra || 0) + cost; S.campaigns.push({id:c.id, left:c.mo}); news('Kampagne gestartet: ' + c.n); render(); },
  buildPlant(el) {
    const p = PLANTS.find(x => x.id === el.dataset.v), c = facCost(p.cost);
    if (S.money < c || S.plants.includes(p.id)) return;
    S.money -= c; S.monthExtra = (S.monthExtra || 0) + c; S.plants.push(p.id);
    news(`Neues Werk in ${p.city} eröffnet.`); toast('Werk ' + p.city + ' eröffnet'); render(); blip(880, .12);
  },
  bodySet(el) { const C = D().C; C.body = el.dataset.v; C.seats = -1; C.gen = genIdxFor(C.body, S.y); applyGen(C, S); render(); blip(500, .03); },
  genSet(el) { const C = D().C; C.gen = +el.dataset.v; applyGen(C, S); render(); blip(560, .03); },
  morphReset() { D().C.morph = {}; render(); },
  wwSet(el) { D().C.ww = +el.dataset.v; render(); },
  ignition() {
    const E = D().E; if (!E) return;
    rev.run = !rev.run; rev.start = rev.run && E.kind !== 'ev' ? 0 : null; if (!rev.run) rev.on = false;
    actx(); engineSound(rev.run, E, E.kind === 'ev' ? 0 : 800, 0, false);
    const b = $('#ign'); if (b) b.querySelector('span').textContent = rev.run ? 'Motor aus' : 'Motor starten';
  },
  finishSet(el) { D().C.finish = +el.dataset.v; render(); },
  camSet(el) { UI.cam = el.dataset.v; if (window.View3D) View3D.view(); render(); },
  spin3d() { if (window.View3D) { UI.spin = !UI.spin; View3D.spin(UI.spin); } },
  toggle2d() { UI.v2d = !UI.v2d; if (window.View3D) View3D.view(); render(); },
  fac(el) {
    const f = S.factory, a = el.dataset.v;
    const c = {line:facCost(6 + f.lines * 2), speedUp:facCost(4 + f.speed * 3), quality:facCost(3 + (f.q - 68) / 6 * 2.5), lab:facCost(2.5 + f.lab * 2.5)}[a];
    if (S.money < c) return; S.money -= c; S.monthExtra = (S.monthExtra || 0) + c;
    if (a === 'line') f.lines++; if (a === 'speedUp') f.speed++; if (a === 'quality') f.q = Math.min(98, f.q + 6); if (a === 'lab') f.lab++;
    toast('✓ Ausgebaut'); render();
  },
  raceEnter(el) { const fee = 1.5e6 * INF(S.y); if (S.money < fee) return; S.money -= fee; S.monthExtra = (S.monthExtra || 0) + fee; S.race = {y:S.y, model:+el.dataset.v, pts:{}, n:0}; news('Für die Motorsport-Saison ' + S.y + ' gemeldet.'); render(); },
  reorder(el) {
    const m = S.models.find(x => x.id === +el.dataset.v);
    modal(`<h3>„${esc(m.name)}“ nachproduzieren</h3><p>Stückkosten ${money(m.cost)} – wird während der Produktion bezahlt.</p><div class="mrow" style="flex-wrap:wrap">${[5000, 10000, 25000, 50000, 100000].map(n => `<button class="bd" style="flex:1" data-a="reorderGo" data-v="${m.id}" data-n="${n}">${num(n)}</button>`).join('')}</div><div class="btns"><button class="bd" data-a="closeModal">Abbrechen</button></div>`);
  },
  reorderGo(el) { const m = S.models.find(x => x.id === +el.dataset.v), n = +el.dataset.n; m.order += n; m.batch = n; modal(''); news(`${num(n)} weitere „${m.name}“ in Auftrag.`); render(); },
  reprice(el) { const m = S.models.find(x => x.id === +el.dataset.v); UI.priceModel = m.id; UI.keepDraft = S.draft; S.draft = {mode:'car', C:Object.assign(JSON.parse(JSON.stringify(m.C)), {price:m.price}), step:0, page:0}; UI.scr = 'price'; render(); },
  addTrim(el) {
    const fid = +el.dataset.v, list = S.models.filter(m => famOf(m) === fid), src = list.filter(m => m.status !== 'stopped').pop() || list.pop();
    const C = JSON.parse(JSON.stringify(src.C)); C.trimOf = fid; C.trim = ''; C.price = 0; C.name = src.base || src.name; C.ver = ''; C.badge = Math.max(0, src.C.badge || 0); C.badgeTxt = '';
    if (!S.engines.find(e => e.id === C.engine)) C.engine = null;
    startDraft(C);
    say(`Neue Ausstattungslinie für „${esc(C.name)}“: Karosserie und Design bleiben gleich, die Produktionsausstattung kostet nur ein Viertel. Ändern Sie Motor, Getriebe, Fahrwerk, Ausstattung und Zielgruppe – Kunden wählen später die Linie, die am besten zu ihnen passt.`);
  },
  newVersion(el) {
    const m = S.models.find(x => x.id === +el.dataset.v), C = JSON.parse(JSON.stringify(m.C));
    delete C.trimOf; C.trim = '';
    const [bn, bv] = m.C.ver ? [m.C.name, m.C.ver] : splitVer(m.base || m.name);
    C.year = S.y; C.price = 0; C.name = bn; C.ver = nextVer(bv); if (C.badge === -2) { C.badge = 0; C.badgeTxt = ''; }
    if (!S.engines.find(e => e.id === C.engine)) C.engine = null;
    if (BODIES.find(b => b.id === C.body).y > S.y) C.body = 'limo';
    startDraft(C);
  },
  stopAsk(el) { const m = S.models.find(x => x.id === +el.dataset.v); modal(`<h3>Verkauf einstellen?</h3><p>„${esc(m.name)}“ wird nicht mehr gebaut. ${m.stock >= 1 ? `Die letzten ${num(Math.round(m.stock))} Autos werden mit Rabatt verkauft.` : ''}</p><div class="btns"><button class="bd" data-a="closeModal">Abbrechen</button><button class="bp" data-a="stopModel" data-v="${m.id}">Einstellen</button></div>`); },
  stopModel(el) { modal(''); const m = S.models.find(x => x.id === +el.dataset.v); m.status = 'stopped'; m.order = m.made; m.auto = false; news(`„${m.name}“ wird eingestellt – Restbestand wird mit Rabatt verkauft.`); render(); },
  modelAuto(el) { const m = S.models.find(x => x.id === +el.dataset.v); m.auto = !m.auto; render(); },
  /* Menü */
  changelog() {
    if (TR.L) { modal(`<h3>Neuigkeiten</h3><div data-nt>${TR.L.news.map(c => `<p><b>${c.v}</b> – ${c.t}</p><ul>${c.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</div><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`); return; }
    const one = c => `<p><b>Version ${c.v}</b> · ${c.d} – ${c.t}</p><ul>${c.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
    modal(`<h3>Neuigkeiten</h3>${CHANGELOG.slice(0, 5).map(one).join('')}${CHANGELOG.length > 5 ? `<details class="old"><summary>Ältere Versionen (${CHANGELOG.length - 5})</summary>${CHANGELOG.slice(5).map(one).join('')}</details>` : ''}<div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`);
  },
  help() { modal(`<h3>Anleitung</h3><ol class="how"><li><b>Firma gründen</b>Name, Logo, Hauptsitz und Ziel wählen.</li><li><b>Auto bauen</b>Karosserie, Käufergruppe, eigener Motor, Fahrwerk und Aussehen.</li><li><b>Verkaufen</b>Regionen wählen, Preis festlegen, Produktion starten.</li><li><b>Wachsen</b>Im Büro läuft die Zeit. Verkäufe bringen Geld und Fans, Forschung bringt neue Technik.</li></ol><p><b>Tipp:</b> Im Abschluss zeigt „Zielgruppen“, wie gut Ihr Auto gegen die Konkurrenz ist. Achten Sie auf Abgasnormen – ein Katalysator wird später Pflicht.</p><div class="btns"><button class="bd" data-a="tutRestart">Tutorial ansehen</button><button class="bp" data-a="closeModal">Verstanden</button></div>`); },
  tutRestart() { tutRestart(); },
  /* Sprache */
  langs() { modal(`<h3>Sprache</h3><div class="langs" data-nt>${LANG_LIST.map(([c, n, f]) => `<button class="lang ${c === TR.code ? 'on' : ''}" data-a="langSet" data-v="${c}" lang="${c}" dir="${c === 'ar' ? 'rtl' : 'ltr'}">${flagSVG(f)}<span>${n}</span></button>`).join('')}</div><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`); },
  langSet(el) {
    const c = el.dataset.v; if (c === TR.code) { modal(''); return; }
    TR.set(c).then(r => { if (r !== c) { toast('Diese Sprache konnte nicht geladen werden.'); return; } TR.keep(c); T.ch = null; if (S && UI.scr === 'wiz' && UI.step === 0) S.firm.name = FIRM_NAMES[Math.floor(Math.random() * FIRM_NAMES.length)]; $('#toast').innerHTML = ''; $('#tut').innerHTML = ''; modal(''); render(); });
  },
  settings() {
    const tmp = S || freshState(); if (!S) S = tmp;
    modal(`<h3>Einstellungen</h3><div class="row"><span class="grow">Sprache</span><button class="bd langb" data-a="langs" data-nt>${flagSVG(langNow()[2])}<span>${langNow()[1]}</span></button></div><div class="row"><span class="grow">Ton</span><button class="${S.opt.mute ? 'bd' : 'bp'}" style="min-height:36px" data-a="mute">${S.opt.mute ? 'Aus' : 'An'}</button></div><div class="row"><span class="grow">Ton prüfen</span><button class="bs" style="min-height:36px" data-a="soundTest">Ton testen</button></div>
<div class="row"><span class="grow">Spielstand kopieren (Sicherung)</span><button class="bd" style="min-height:36px" data-a="exportSave">Kopieren</button></div>
<div class="row" style="flex-wrap:wrap"><span class="grow">Spielstand einfügen</span><textarea id="imp" rows="2" style="width:100%;background:#0b1430;color:#fff;border:1px solid #33456f" placeholder="Sicherung hier einfügen"></textarea><button class="bd" style="min-height:36px" data-a="importSave">Laden</button></div>
<div class="row"><span class="grow">Tutorial${tutDone() ? '<small>abgeschlossen</small>' : ''}</span><button class="bd" style="min-height:36px" data-a="tutRestart">Noch einmal ansehen</button></div>
<p style="color:var(--dim)">Version ${APP_VERSION}</p><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`);
  },
  soundTest() { actx(); blip(523, .18, .12); setTimeout(() => blip(784, .25, .12), 180); toast(SND.ctx ? 'Testton gespielt. Nichts gehört? Lautstärke und Lautlos-Schalter prüfen.' : 'Audio wird von diesem Browser nicht unterstützt'); },
  mute() { S.opt.mute = !S.opt.mute; save(); A.settings(); },
  exportSave() { const r = loadRaw(); if (!r) { toast('Noch kein Spielstand'); return; } navigator.clipboard.writeText(r).then(() => toast('In die Zwischenablage kopiert'), () => toast('Kopieren nicht erlaubt')); },
  importSave() { try { const s = JSON.parse($('#imp').value); if (!s.firm) throw 0; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); modal(''); A.continue(); } catch (e) { toast('Ungültige Sicherung'); } }
};
let confirmNew = false;

/* ---------- Ereignisse ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (f) { f(el); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'fname') { S.firm.name = el.value; return; }
  if (el.id === 'carName') { A.nameUpd(); return; }
  if (el.id === 'verName') { D().C.ver = el.value.trim(); A.nameUpd(); return; }
  if (el.id === 'engTxt') { const C = D().C; C.badgeTxt = el.value.trim(); C.badge = C.badgeTxt ? -2 : 0; A.nameUpd(); return; }
  if (el.id === 'trimName') { D().C.trim = el.value.trim(); A.nameUpd(); return; }
  if (el.id === 'engName') { D().E.name = el.value; return; }
  const p = el.dataset.r; if (!p) return;
  const v = +el.value, parts = p.split('.');
  let obj = parts[0] === 'logo' ? S.firm.logo : parts[0] === 'eng' ? D().E : parts[0] === 'd' ? D() : D().C;
  for (let i = 1; i < parts.length - 1; i++) obj = obj[parts[i]];
  obj[parts[parts.length - 1]] = v;
  if (el.min && el.max && !el.classList.contains('hue')) el.style.setProperty('--p', (v - el.min) / (el.max - el.min) * 100 + '%');
  if (parts[0] === 'logo') { $('#logoPrev').innerHTML = logoSVG(S.firm.logo); const dt = $(parts[1] === 'h1' ? '#dot1' : '#dot2'); if (dt) dt.style.background = `hsl(${v},70%,55%)`; document.querySelectorAll(`[data-k="${parts[1] === 'h1' ? 'sym' : 'shape'}"] path`).forEach(pa => pa.setAttribute('fill', `hsl(${v},70%,${parts[1] === 'h1' ? 58 : 50}%)`)); return; }
  if (UI.scr === 'price') { const cost = calcCar(D().C, S).cost; $('#pv').textContent = num(v); const pm = $('#pm'); pm.textContent = num(v - cost); pm.className = v - cost < 0 ? 'neg' : 'pos'; return; }
  if (UI.scr === 'prod') { const d = D(), R = calcCar(d.C, S), busy = S.models.filter(m => m.order > m.made).length; $('#sv_units').textContent = num(v); $('#mc').textContent = money(R.cost * v); $('#pd').textContent = num(Math.ceil(v / (capPerDay() / (busy + 1)))) + ' Tage'; return; }
  const k = parts[parts.length - 1], lab = document.getElementById('sv_' + k);
  const f = (stepNow().pages || []).flatMap(pg => pg.f || []).find(x => x.k === k);
  if (lab && f) lab.textContent = f.fmt ? f.fmt(v) : v + (f.u || '');
  if (parts[1] === 'morph') { const m = $('#sv_m' + k); if (m) m.textContent = (v > 0 ? '+' : '') + v; }
  if (parts[1] === 'q') { const q = $('#sv_q'); if (q) q.textContent = (v > 0 ? '+' : '') + v; }
  if (k === 'aero') $('#sv_aero').textContent = (100 - v) + '% / ' + v + '%';
  if (p === 'car.color.s') $('#sv_cs').textContent = v + '%';
  if (p === 'car.color.l') $('#sv_cl').textContent = v + '%';
  refreshParts();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'fname') A.wizNext(); if (e.key === 'Enter' && e.target.id === 'carName') A.nameOk(); });

/* ---------- Preisregler: eigene Zeigersteuerung, damit Griff und Leiste überall greifen ---------- */
(() => {
  let g = null, rep = 0;
  const put = v => { const r = $('#priceR'); if (!r) return; const o = r.value; r.value = v; if (r.value !== o) r.dispatchEvent(new Event('input', {bubbles:true})); };
  const stepBy = d => { const r = $('#priceR'); if (r) put(+r.value + d * Math.max(10, Math.pow(10, Math.floor(Math.log10(+r.max / 7)) - 1) / 2)); };
  const end = () => { clearTimeout(rep); if (g && g.k) g.k.style.setProperty('--dx', '0px'); g = null; };
  document.addEventListener('pointerdown', e => {
    if (UI.scr !== 'price' || !e.target.closest) return;
    const b = e.target.closest('[data-pstep]'), t = e.target.closest('#ptrack'), k = e.target.closest('#pknob'), r = $('#priceR'); if (!r || !(b || t || k)) return;
    e.preventDefault();
    if (b) { const d = +b.dataset.pstep; stepBy(d); let ms = 380; const go = () => { stepBy(d); ms = Math.max(35, ms * .8); rep = setTimeout(go, ms); }; rep = setTimeout(go, ms); g = {}; return; }
    const w = (t || $('#ptrack')).getBoundingClientRect(); g = {id:e.pointerId, x:e.clientX, v:+r.value, w, k, t};
    if (t) put(+r.min + (r.max - r.min) * clamp((e.clientX - w.left - 13) / (w.width - 26), 0, 1));
  });
  document.addEventListener('pointermove', e => {
    if (!g || g.id !== e.pointerId) return; const r = $('#priceR'); if (!r) return end();
    if (g.t) put(+r.min + (r.max - r.min) * clamp((e.clientX - g.w.left - 13) / (g.w.width - 26), 0, 1));
    else { const dx = e.clientX - g.x; put(g.v + dx / g.w.width * (r.max - r.min)); g.k.style.setProperty('--dx', clamp(dx, -70, 70) + 'px'); }
  });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, end));
})();
/* ---------- iOS: keine Text-Lupe bei Doppeltippen/Halten, schnelles Tippen bleibt möglich ---------- */
(() => {
  const free = t => t.closest('input,textarea,select'), hold = t => t.closest('#pedal,#pknob,#ptrack,[data-pstep],.v3d canvas');
  let last = null, cur = null;
  document.addEventListener('touchstart', e => {
    const t = e.target, p = e.touches[0]; if (!t.closest || !p) return;
    if (hold(t)) { e.preventDefault(); cur = null; return; }
    if (free(t) || e.touches.length > 1) { cur = null; return; }
    const dbl = last && Date.now() - last.t < 400 && Math.hypot(p.clientX - last.x, p.clientY - last.y) < 40;
    cur = {x:p.clientX, y:p.clientY, dbl, el:t, moved:false};
    if (dbl && e.cancelable) e.preventDefault();
  }, {passive:false, capture:true});
  document.addEventListener('touchmove', e => { const p = e.touches[0]; if (cur && p && Math.hypot(p.clientX - cur.x, p.clientY - cur.y) > 10) cur.moved = true; }, {passive:true, capture:true});
  document.addEventListener('touchend', () => {
    const c = cur; cur = null; if (!c || c.moved) { last = null; return; }
    last = {t:Date.now(), x:c.x, y:c.y};
    if (c.dbl) { const el = document.contains(c.el) ? c.el : document.elementFromPoint(c.x, c.y); if (el) el.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, clientX:c.x, clientY:c.y})); }
  }, {capture:true});
  document.addEventListener('touchcancel', () => { cur = last = null; });
  ['selectstart', 'contextmenu'].forEach(n => document.addEventListener(n, e => { const t = e.target.nodeType === 3 ? e.target.parentElement : e.target; if (t && t.closest && !free(t)) e.preventDefault(); }));
})();

/* ---------- Start ---------- */
(function boot() {
  const hot = window.claude && window.claude.hot;
  const start = data => {
    S = (data && data.s) ? Object.assign(freshState(), data.s) : (load() || freshState());
    if (data && data.ui) Object.assign(UI, data.ui); else UI.scr = 'menu';
    try { fixNames(); } catch (e) {}
    try { render(); } catch (e) { UI.scr = 'menu'; render(); }
  };
  const go1 = data => TR.set(TR.pick()).then(() => start(data));
  if (hot) { hot.snapshot(() => ({s:S, ui:{scr:UI.scr, step:UI.step, sel:UI.sel}})); hot.ready ? hot.ready(go1) : go1(hot.data); }
  else go1(null);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.includes('claude')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
