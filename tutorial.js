/* Autowerk Tycoon – geführtes Tutorial (v0.13)
   Kapitel hängen am Bildschirm und erscheinen genau einmal. Ist alles gesehen (oder beendet), kommt es nie wieder –
   auch nicht bei einem neuen Spiel. Der Stand liegt getrennt vom Spielstand; neu starten nur über Einstellungen/Anleitung. */
const TUT_KEY = 'autowerk.tut';
const TUT_CORE = ['hub', 'body', 'cls', 'safety', 'engine', 'family', 'efinal', 'final', 'regions', 'price', 'prod', 'run'];
let TS = (() => { try { return Object.assign({seen:{}, done:false}, JSON.parse(localStorage.getItem(TUT_KEY) || '{}')); } catch (e) { return {seen:{}, done:false}; } })();
const T = {ch:null, i:0, L:[], el:null};
function tutSave() { try { localStorage.setItem(TUT_KEY, JSON.stringify(TS)); } catch (e) {} }
const tutDone = () => TS.done || !!(S && S.tutOk);
const tutOn = () => !!T.ch;

const TUT = {
  hub: () => { const has = S.models.length > 0, low = ['p'].includes(document.documentElement.dataset.lay); return [
    {t: has ? 'Willkommen zurück, Boss!' : 'Willkommen in Ihrer Firma!', d: has ? 'Das Büro ist neu aufgebaut. Ich zeige Ihnen kurz, wo jetzt alles ist.' : 'Ich bin Max Berger, Ihr Berater. Ich begleite Sie einmal durch das erste Auto – das dauert nur ein paar Minuten.', btn:'Los geht’s'},
    {el:'.stats', t:'Ihre Kennzahlen', d:'Budget, Fans, Marktanteil und Forschungspunkte. Antippen öffnet die passende Seite.'},
    {el:'.timec', t:'Die Zeit', d:'Pause, normal, schnell und sehr schnell. Solange Sie ein Auto konstruieren, steht die Zeit still.'},
    {el:'.mainnav', t:'Alle Bereiche', d:`${low ? 'Unten' : 'Links'} wechseln Sie direkt zwischen Büro, Modellen, Forschung und mehr. Eine gelbe Zahl heißt: Hier gibt es etwas zu tun.`},
    has || S.draft ? {el:'.nextc', t:'Nächster Schritt', d:'Hier schlage ich immer vor, was sich gerade lohnt.'} : {el:'.nextc .bp', t:'Ihr erstes Auto', d:'Dieser Vorschlag zeigt immer, was sich gerade lohnt. Jetzt ist es Ihr erstes Auto.', act:'Tippen Sie auf „Auto bauen“'}]; },
  body: () => [
    {el:'.tabs', t:'Schritt für Schritt', d:'So entsteht Ihr Auto. Fertige Schritte können Sie jederzeit wieder antippen und ändern.'},
    {el:'.v3d', t:'Ihr Auto in 3D', d:'Mit dem Finger oder der Maus drehen, mit zwei Fingern oder dem Mausrad zoomen.'},
    {el:'.bgal', t:'Karosserie aussuchen', d:'Wischen Sie durch die Auswahl. Mit den Jahren kommen neue Karosserien und Designs dazu.'},
    {el:'.abar', t:'Kosten und Weiter', d:'Links stehen immer die Kosten, rechts geht es zum nächsten Schritt. Suchen Sie sich jetzt in Ruhe etwas aus!', btn:'Verstanden'}],
  cls: () => [{el:'.clsc', t:'Für wen ist das Auto?', d:'Jede Käufergruppe achtet auf andere Dinge. Weitere Gruppen schalten Sie später durch Forschung frei.', btn:'Verstanden'}],
  safety: () => [
    {el:'.opt .pager', t:'Teile wechseln', d:'Mit den Pfeilen gehen Sie durch die Varianten. Ein Schloss zeigt, was noch kommt.'},
    {el:'.opts .info', t:'Was bewirkt das?', d:'Das i erklärt jede Einstellung. Genaue Vor- und Nachteile schalten Sie über die Forschung „Wissenswertes“ frei.'},
    {el:['.quick', '.specs'], t:'Wirkung sofort sehen', d:'Grün heißt besser, Rot heißt schlechter als zu Beginn dieses Schritts.', btn:'Verstanden'}],
  engine: () => S.engines.some(e => !e.hidden) ? [{el:'.elist', t:'Motor auswählen', d:'Tippen Sie einen Motor an und bauen Sie ihn ein. Oder Sie konstruieren oben einen neuen.', btn:'Verstanden'}] :
    [{el:'[data-a=newEngine]', t:'Ohne Motor fährt nichts', d:'Jetzt konstruieren Sie Ihren eigenen Motor.', act:'Tippen Sie auf „Motor erstellen“'}],
  family: () => [
    {el:'.qcard', t:'Qualität', d:'Nach rechts wird dieser Bereich besser, aber teurer. Nach links wird er billiger.'},
    {el:'.meters', t:'Passt er hinein?', d:'Der Hubraum darf nicht größer sein als der Platz in Ihrer Karosserie.'},
    {el:'.rcol .segs3', t:'Mehrere Seiten', d:'Manche Schritte haben mehrere Seiten. „Weiter“ führt Sie der Reihe nach durch alle.', btn:'Verstanden'}],
  efinal: () => [{el:'.bctl', t:'Probelauf', d:'Starten Sie den Motor und halten Sie das Gaspedal gedrückt. Je nach Bauart klingt er anders.', btn:'Ausprobieren'}],
  final: () => [
    {el:'.rcol .segs3', t:'Wie gut ist Ihr Auto?', d:'„Testwerte“ zeigt Stärken und Schwächen. „Zielgruppen“ zeigt, ob Sie besser sind als die Konkurrenz – ab 100 %.'},
    {el:'.ncard', t:'Der Name', d:'Modell, Versionscode, Motor und Linie: auswählen oder selbst eintragen.', btn:'Verstanden'}],
  regions: () => [{el:['.reglist', '.pin.on', '.mapin'], t:'Wo wird verkauft?', d:'Tippen Sie eine Region an, um Abgasnorm, Kosten und Marktgröße zu sehen. Ihr Heimatmarkt ist schon gewählt.', btn:'Verstanden'}],
  price: () => [{el:'.prow', t:'Der Preis', d:'Ziehen Sie den Regler. Teurer bringt mehr Verdienst je Auto, aber weniger Käufer.', btn:'Verstanden'}],
  prod: () => [
    {el:'.pside .card', t:'Stückzahl', d:'Mehr Autos brauchen mehr Zeit und Geld. Für den Anfang reichen 5.000.'},
    {el:'.swr', t:'Automatisch nachbauen', d:'Ist das an, startet eine neue Auflage von selbst, sobald das Lager leer wird.', btn:'Verstanden'}],
  run: () => [
    {el:'#prodBox', t:'Ihre Autos werden gebaut', d:'Hier sehen Sie den Fortschritt. Fertige Autos gehen sofort in den Verkauf.'},
    {el:'#salesBox .box', t:'Verkäufe', d:'Jeden Monat kommen neue Zahlen dazu. Darunter stehen Ihre Modelle und Ihr großes Ziel.'},
    {el:'.n-research', t:'Und jetzt: forschen', d:'Mit der Zeit sammeln Sie Forschungspunkte für neue Technik und neue Käufergruppen.', btn:'Verstanden'}]
};
/* Welches Kapitel gehört zum aktuellen Bildschirm? */
function tutKey() {
  if (!S || !S.firm || !S.firm.done || tutDone() || UI.priceModel) return null;
  if (UI.scr === 'hub') return !TS.seen.hub ? 'hub' : S.models.length && !TS.seen.run ? 'run' : null;
  const k = UI.scr === 'des' ? stepNow().id : ['regions', 'price', 'prod'].includes(UI.scr) ? UI.scr : null;
  return k && TUT[k] && !TS.seen[k] ? k : null;
}
function tutFind(sel) { for (const q of [].concat(sel)) for (const e of document.querySelectorAll('#app ' + q)) { const r = e.getBoundingClientRect(); if (r.width > 4 && r.height > 4) return e; } return null; }
/* nach jedem Neuzeichnen aufrufen */
function tutSync() {
  if ($('#modal').innerHTML) { $('#tut').innerHTML = ''; return; }
  if (T.end) { tutDraw(); return; }
  const k = tutKey();
  if (k !== T.ch) { T.ch = k; T.i = 0; T.L = k ? TUT[k]().filter(Boolean) : []; if (k) UI.msg = null; }
  while (T.ch && T.i < T.L.length && T.L[T.i].el && !tutFind(T.L[T.i].el)) T.i++;
  if (T.ch && T.i >= T.L.length) { tutFinish(); return; }
  const a = document.querySelector('#app .adv'); if (T.ch && a) a.remove();
  tutDraw();
}
function tutFinish() {
  TS.seen[T.ch] = 1; T.ch = null; T.i = 0;
  if (TUT_CORE.every(c => TS.seen[c])) { tutClose(); T.end = true; T.ch = 'end'; }
  tutSave(); tutSync();
}
function tutClose() { TS.done = true; if (S) S.tutOk = 1; tutSave(); save(); }
function tutDraw() {
  const box = $('#tut'); if (!T.ch) { box.innerHTML = ''; T.el = null; return; }
  const st = T.end ? {t:'Tutorial abgeschlossen', d:'Es kommt nicht noch einmal. In den Einstellungen können Sie es jederzeit wieder ansehen. Viel Erfolg, Boss!', btn:'Weiterspielen'} : T.L[T.i];
  const el = st.el ? tutFind(st.el) : null; T.el = el;
  if (el) { const r = el.getBoundingClientRect(), v = el.closest('.tabs,.mainnav,.stats') ? null : el; if (v && (r.top < 60 || r.bottom > innerHeight - 90)) v.scrollIntoView({block: r.height > innerHeight * .5 ? 'start' : 'center', inline:'nearest'}); }
  const av = advisorSVG().replace(/viewBox="[^"]*"/, 'viewBox="22 34 156 156"');
  const many = T.L.length > 1 && !T.end;
  box.innerHTML = `${el ? '<div class="tdim"></div><div class="tdim"></div><div class="tdim"></div><div class="tdim"></div><div class="thole"></div>' + (st.act ? '' : '<div class="tcatch"></div>') : '<div class="tdim" style="inset:0"></div>'}
<div class="tcard" role="dialog" aria-live="polite"><div class="tt"><span class="ava">${av}</span><div><b>${st.t}</b><p>${st.d}</p>${st.act ? `<span class="tw">${st.act}</span>` : ''}</div></div>
<div class="tb">${T.end ? '<span class="tp"></span>' : `<button class="ts" data-t="skip">Tutorial beenden</button><span class="tp">${many ? T.L.map((_, i) => `<i class="${i === T.i ? 'on' : ''}"></i>`).join('') : ''}</span>`}${st.act ? '' : `<button class="bp" data-t="next">${st.btn || 'Weiter'}</button>`}</div></div>`;
  TR.flush(); tutPlace();
}
function tutPlace() {
  const box = $('#tut'), card = box.querySelector('.tcard'); if (!card) return;
  const W = innerWidth, H = innerHeight, cs = getComputedStyle($('#app')), sT = parseFloat(cs.paddingTop) || 0, sL = parseFloat(cs.paddingLeft) || 0, sR = parseFloat(cs.paddingRight) || 0;
  const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
  if (!T.el || !document.contains(T.el)) { card.style.left = (W - cw) / 2 + 'px'; card.style.top = Math.max(12 + sT, (H - ch) / 2) + 'px'; return; }
  const b = T.el.getBoundingClientRect(), r = {l:Math.max(4, b.left - 6), t:Math.max(4, b.top - 6), r:Math.min(W - 4, b.right + 6), b:Math.min(H - 4, b.bottom + 6)};
  const put = (e, l, t, w, h) => { e.style.cssText = `left:${l}px;top:${t}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; };
  const d = box.querySelectorAll('.tdim'); put(d[0], 0, 0, W, r.t); put(d[1], 0, r.b, W, H - r.b); put(d[2], 0, r.t, r.l, r.b - r.t); put(d[3], r.r, r.t, W - r.r, r.b - r.t);
  put(box.querySelector('.thole'), r.l, r.t, r.r - r.l, r.b - r.t); const c = box.querySelector('.tcatch'); if (c) put(c, r.l, r.t, r.r - r.l, r.b - r.t);
  const cx = clamp((r.l + r.r) / 2 - cw / 2, 12 + sL, W - cw - 12 - sR), cy = clamp((r.t + r.b) / 2 - ch / 2, 12 + sT, H - ch - 20);
  let x = cx, y;
  if (H - r.b > ch + gap + 16) y = r.b + gap; else if (r.t - sT > ch + gap + 8) y = r.t - ch - gap;
  else if (W - sR - r.r > cw + gap + 12) { x = r.r + gap; y = cy; } else if (r.l - sL > cw + gap + 12) { x = r.l - cw - gap; y = cy; }
  else y = (r.t + r.b) / 2 > H / 2 ? 12 + sT : H - ch - 24;
  card.style.left = x + 'px'; card.style.top = y + 'px';
}
document.addEventListener('click', e => {
  if (!T.ch) return;
  const b = e.target.closest && e.target.closest('[data-t]');
  if (b) {
    e.stopPropagation();
    if (b.dataset.t === 'skip') { tutClose(); T.ch = null; $('#tut').innerHTML = ''; toast('Tutorial beendet. In den Einstellungen können Sie es wieder starten.'); return; }
    if (T.end) { T.end = false; T.ch = null; $('#tut').innerHTML = ''; return; }
    T.i++; if (T.i >= T.L.length) tutFinish(); else tutSync(); return;
  }
  const st = T.L[T.i];
  if (st && st.act && T.el && T.el.contains(e.target)) { TS.seen[T.ch] = 1; T.ch = null; tutSave(); $('#tut').innerHTML = ''; }
}, true);
addEventListener('resize', () => { if (T.ch) setTimeout(tutSync, 60); });
function tutRestart() { TS = {seen:{}, done:false}; T.ch = null; T.end = false; if (S) delete S.tutOk; tutSave(); modal(''); if (S && S.firm && S.firm.done) go('hub'); else toast('Das Tutorial startet, sobald Ihre Firma gegründet ist.'); }
