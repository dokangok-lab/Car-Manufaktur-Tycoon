/* Autowerk Tycoon – Sprachen (ab v0.14)
   Das Spiel rechnet und speichert weiter mit den deutschen Texten. Diese Schicht zeigt sie in der gewählten Sprache an.
   Wörterbücher: lang/<code>.js (erst bei Bedarf geladen), Aufbau siehe README.
   Schlüssel: fester Text · „# Autos“ (# = Zahl) · „{0} von {1}“ (Teile werden wieder übersetzt)
   Werte: # der Reihe nach, {#2} = zweite Zahl, ‹einzahl/mehrzahl› nach der letzten Zahl davor. */
const LANG_LIST = [
  ['de', 'Deutsch', 'de'], ['en', 'English', 'gb'], ['tr', 'Türkçe', 'tr'], ['fr', 'Français', 'fr'], ['es', 'Español', 'es'],
  ['it', 'Italiano', 'it'], ['pt', 'Português', 'br'], ['ru', 'Русский', 'ru'], ['ja', '日本語', 'jp'], ['ar', 'العربية', 'ae']
];
const LANG_KEY = 'autowerk.lang';
const LANGS = {};
const TR = (() => {
  let L = null, code = 'de', exact = null, norm = null, pats = [], cache = new Map(), done = new WeakMap(), obs = null, plur = null;
  const miss = new Set();
  const NUM = /\d+(?:\.\d{3})+(?:,\d+)?|\d+,\d+|\d+/g, NUM1 = '\\d+(?:\\.\\d{3})+(?:,\\d+)?|\\d+,\\d+|\\d+';
  const RX = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fmt = n => n.replace(/[.,]/g, c => c === '.' ? L.tho : L.dec);
  const CAT = {ru:{one:0, few:1, many:2, other:2}, ar:{zero:3, one:0, two:1, few:2, many:3, other:3}};
  function plural(n, forms) {
    const v = parseFloat(String(n).replace(/\./g, '').replace(',', '.')), c = plur.select(Number.isFinite(v) ? v : 0), m = CAT[code] || {one:0};
    const i = m[c] == null ? forms.length - 1 : m[c]; return forms[Math.min(i, forms.length - 1)];
  }
  /* Zahlen und Teile in den fertigen Satz setzen */
  function fill(t, nums, args) {
    let i = 0, last = nums[0];
    return t.replace(/\{#(\d)\}|\{(\d+)\}|#|‹([^›]*)›/g, (m, ni, ai, forms) => {
      if (ni) { last = nums[ni - 1]; return fmt(last || ''); }
      if (ai != null) { const a = args[ai]; if (/^\D?\d/.test(a || '')) last = a.replace(/^\D/, ''); return a == null ? '' : tr(a); }
      if (forms != null) return plural(last || '0', forms.split('/'));
      last = nums[i++]; return last == null ? '#' : fmt(last);
    });
  }
  function build(l) {
    L = l; exact = new Map(); norm = new Map(); pats = []; cache = new Map(); done = new WeakMap(); plur = new Intl.PluralRules(code);
    for (const k0 in l.d) { const k = k0.replace(/\s+/g, ' ');
      if (/\{\d\}/.test(k)) {
        const order = []; let src = '';
        k.split(/(\{\d\}|#)/).forEach(p => { if (p === '#') { order.push('#'); src += '(' + NUM1 + ')'; } else if (/^\{\d\}$/.test(p)) { order.push(p[1]); src += '([^]+?)'; } else src += RX(p); });
        pats.push({re:new RegExp('^' + src + '$'), order, v:l.d[k0], n:k.replace(/\{\d\}/g, '').length, k});
      } else { exact.set(k, l.d[k0]); if (k.includes('#')) norm.set(k, l.d[k0]); }
    }
    pats.sort((a, b) => b.n - a.n);
  }
  /* eigene Namen (Firma, Autos, Motoren) bleiben immer, wie sie sind */
  const own = s => { const g = typeof S !== 'undefined' && S; if (!g || !g.firm) return false; return g.firm.name === s || (g.engines || []).some(e => e.name === s) || (g.models || []).some(m => m.name === s || m.base === s) || !!(g.draft && g.draft.C && g.draft.C.name === s); };
  const MON = /^(Jan\.|Feb\.|März|Apr\.|Mai|Juni|Juli|Aug\.|Sep\.|Okt\.|Nov\.|Dez\.)(?: (\d{4}))?$/, MI = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
  const SEPS = [' · ', ' @ ', ' – ', ': ', ', ', ' + ', ' und '];
  function core(s) {
    if (exact.has(s)) return exact.get(s);
    let m = s.match(MON);
    if (m) { const i = MI.indexOf(m[1]); return m[2] ? L.my.replace('{m}', L.months[i]).replace('{y}', m[2]) : L.months[i]; }
    const nums = []; const nk = s.replace(NUM, x => { nums.push(x); return '#'; });
    if (nums.length && norm.has(nk)) return fill(norm.get(nk), nums, []);
    for (const p of pats) {
      m = s.match(p.re); if (!m) continue;
      const ns = [], as = []; p.order.forEach((o, i) => { if (o === '#') ns.push(m[i + 1]); else as[+o] = m[i + 1]; });
      return fill(p.v, ns, as);
    }
    /* Zahl + Einheit */
    m = s.match(/^([\d.,]+) ?([^\d\s][^]*)$/);
    if (m && exact.has(m[2])) { const u = m[2]; if (L.big && /^(K|M|Mrd\.)$/.test(u)) return big(m[1], u); return fmt(m[1]) + (u[0] === '/' ? '' : ' ') + exact.get(u); }
    m = s.match(/^([^]+) (\(\+\d+\))$/); if (m) { const x = core(m[1]); if (x != null) return x + ' ' + m[2]; }
    m = s.match(/^([✓▲▼•·＋+−–✕→▶(] ?)([^]+)$/); if (m && !(/^[+−–]/.test(m[1]) && /^\d/.test(m[2]))) { const x = core(m[2]); if (x != null) return m[1] + x; }
    m = s.match(/^([^]+?) ([+−])(\d[\d.,]*)( ?[^]*)$/); if (m) { const a = core(m[1]), b = core(m[3] + m[4]); if (a != null) return a + ' ' + m[2] + (b == null ? fmt(m[3]) + m[4] : b); }
    m = s.match(/^([+−])(\d[^]*)$/); if (m) { const x = core(m[2]); if (x != null) return m[1] + x; }
    for (const q of SEPS) if (s.includes(q)) {
      const ps = s.split(q); let hit = false; const r = ps.map(p => { const x = own(p) ? null : core(p); if (x != null) { hit = true; return x; } return fmtAll(p); });
      if (hit) return r.join(q === ' und ' ? L.and : q === ' @ ' ? L.at || q : q === ': ' ? L.colon || q : q === ', ' ? L.comma || q : q);
    }
    m = s.match(/^([^]+?)(:| …|…|\.)$/); if (m) { const x = core(m[1]); if (x != null) return x + (m[2] === ':' ? (L.colon || ': ').trimEnd() : m[2]); }
    return null;
  }
  /* 45,0 M → 4,500万 / 9,00 Mrd. → 90億 (Japanisch zählt in Zehntausendern) */
  function big(n, u) {
    const v = parseFloat(n.replace(/\./g, '').replace(',', '.')) * {K:1e3, M:1e6, 'Mrd.':1e9}[u], [d, x] = v >= 1e8 ? [1e8, L.big[1]] : [1e4, L.big[0]], q = v / d;
    return q.toLocaleString('en-US', {maximumFractionDigits: q >= 100 ? 0 : 1}) + x;
  }
  const fmtAll = s => s.replace(NUM, fmt);
  function tr(s) {
    if (!L || !s) return s;
    if (cache.has(s)) return cache.get(s);
    const m = s.match(/^(\s*)([^]*?)(\s*)$/); let b = m[2], r;
    if (!b) return s;
    const k = b.replace(/\s+/g, ' ');
    if (own(k)) return s;
    r = core(k);
    if (r == null) { r = fmtAll(k); if (/[A-Za-zÄÖÜäöüß]{2}/.test(k)) miss.add(k); }
    if (code === 'ar') r = r.replace(/(^|[^\d])([+−]\d)/g, '$1\u200E$2');
    r = m[1] + r + m[3]; if (cache.size > 6000) cache.clear(); cache.set(s, r); return r;
  }
  const ATTR = ['title', 'aria-label', 'placeholder', 'alt'], SKIP = {SCRIPT:1, STYLE:1};
  function node(n) { if (done.get(n) === n.data) return; const r = tr(n.data); if (r !== n.data) n.data = r; done.set(n, n.data); }
  function attrs(e) { for (const a of ATTR) { const v = e.getAttribute(a); if (!v) continue; const o = done.get(e) || {}; if (o[a] === v) continue; const r = tr(v); if (r !== v) e.setAttribute(a, r); o[a] = r; done.set(e, o); } }
  /* Sätze mit fettgedruckten Teilen werden am Stück übersetzt, damit die Wortstellung stimmt */
  function rich(e) { if (done.get(e) === 1) return; const r = tr(e.innerHTML.trim().replace(/&amp;/g, '&')); e.innerHTML = r; done.set(e, 1); seal(e); }
  function seal(e) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) done.set(w.currentNode, w.currentNode.data); }
  function walk(root) {
    if (!L) return;
    if (root.nodeType === 3) { const p = root.parentElement; if (p && !SKIP[p.tagName] && !p.closest('[data-nt]')) node(root); return; }
    if (root.nodeType !== 1 || root.closest('[data-nt]')) return;
    if (root.dataset && 'rich' in root.dataset) rich(root);
    root.querySelectorAll('[data-rich]').forEach(rich);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {acceptNode:n => n.nodeType === 1 && (SKIP[n.tagName] || n.hasAttribute('data-nt')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    attrs(root); while (w.nextNode()) { const n = w.currentNode; if (n.nodeType !== 3) attrs(n); else if (n.parentNode.tagName !== 'TEXTAREA') node(n); }
  }
  function onMut(rs) { if (!L) return; for (const r of rs) { if (r.type === 'characterData') { if (document.contains(r.target)) walk(r.target); } else r.addedNodes.forEach(n => { if (document.contains(n)) walk(n); }); } }
  const flush = () => { if (obs) onMut(obs.takeRecords()); };
  function load(c) {
    if (c === 'de' || LANGS[c]) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lang/' + c + '.js'; s.onload = () => LANGS[c] ? ok() : no(); s.onerror = no; document.head.appendChild(s); });
  }
  const BASE = {};                                          // deutsche Namenslisten merken
  function names() {
    const put = (k, arr, v) => { if (!BASE[k]) BASE[k] = arr.slice(); arr.splice(0, arr.length, ...(v || BASE[k])); };
    put('firms', FIRM_NAMES, L && L.firms); put('cars', CAR_NAMES, L && L.cars); put('trims', TRIM_NAMES, L && L.trims);
  }
  async function set(c) {
    if (!LANG_LIST.some(x => x[0] === c)) c = 'de';
    try { await load(c); } catch (e) { if (obs) return code; c = 'de'; }   // nicht ladbar: bisherige Sprache behalten
    code = c; if (c === 'de') { L = null; done = new WeakMap(); } else build(LANGS[c]);
    names(); const r = document.documentElement; r.lang = c; r.dir = c === 'ar' ? 'rtl' : 'ltr';
    if (!obs) { obs = new MutationObserver(onMut); obs.observe(document.body, {subtree:true, childList:true, characterData:true}); }
    return c;
  }
  /* gespeicherte Wahl → sonst Gerätesprache; vorhandene Spielstände ohne Wahl bleiben deutsch */
  function pick() {
    try { const v = localStorage.getItem(LANG_KEY); if (v) return v; if (localStorage.getItem('autowerk.v1')) return 'de'; } catch (e) {}
    for (const n of navigator.languages || [navigator.language || 'de']) { const c = n.slice(0, 2).toLowerCase(); if (LANG_LIST.some(x => x[0] === c)) return c; }
    return 'en';
  }
  const keep = c => { try { localStorage.setItem(LANG_KEY, c); } catch (e) {} };
  return {set, pick, keep, flush, tr, miss, get code() { return code; }, get L() { return L; }, get rtl() { return code === 'ar'; }};
})();
/* einzelner Text sofort in der gewählten Sprache (für Namen, die gespeichert werden) */
const tx = s => TR.tr(s);
const langNow = () => LANG_LIST.find(x => x[0] === TR.code) || LANG_LIST[0];
