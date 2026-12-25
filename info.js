/* Autowerk Tycoon – Info-Fenster: Was ist das? Was bewirkt es? (gut ▲ / schlecht ▼, live berechnet) */

const DESC = {
  /* Auto */
  material:'Woraus die Karosserie besteht. Bestimmt Gewicht, Steifigkeit beim Unfall und wie gut das Auto gegen Rost geschützt ist.',
  airbag:'Luftsäcke, die sich bei einem Aufprall aufblasen und die Insassen auffangen.',
  passive:'Bauliche Schutzmaßnahmen: Knautschzonen fangen Aufprallenergie auf, die Sicherheitszelle hält den Innenraum stabil.',
  gearbox:'Art des Getriebes. Manuell ist günstig und direkt, Automatik bequem, Doppelkupplung schnell und sparsam.',
  gears:'Anzahl der Gänge. Mehr Gänge halten den Motor besser im idealen Drehzahlbereich.',
  diff:'Das Differenzial verteilt die Kraft auf die Räder einer Achse. Ein Sperrdifferenzial verhindert, dass ein Rad durchdreht.',
  drive:'Welche Räder angetrieben werden: vorne (platzsparend, sicher), hinten (sportlich) oder alle vier (Traktion, Gelände).',
  assist:'Elektronische Helfer wie ABS oder Traktionskontrolle, die das Auto in schwierigen Lagen stabil halten.',
  susp:'Aufhängung und Federung: verbindet Räder und Karosserie. Entscheidet zwischen Komfort und sportlichem Fahrverhalten.',
  brakeF:'Bremsenbauart an der Vorderachse – sie leistet den Großteil der Bremsarbeit.', brakeR:'Bremsenbauart an der Hinterachse.',
  calF:'Der Bremssattel drückt die Beläge auf die Scheibe. Mehr Kolben = gleichmäßigere, stärkere Bremskraft.', calR:'Bremssattel hinten.',
  discF:'Größere Bremsscheiben bremsen stärker und überhitzen später, sind aber schwerer und teurer.', discR:'Größe der hinteren Bremsscheiben.',
  tiretype:'Reifenmischung und -bauart: von langlebig und sparsam bis griffig und sportlich oder geländetauglich.',
  rim:'Felgendurchmesser in Zoll. Große Felgen sehen gut aus und verbessern das Lenkgefühl, schaden aber dem Komfort.',
  tireW:'Breitere Reifen haben mehr Haftung, aber auch mehr Roll- und Luftwiderstand.',
  rimStyle:'Das Aussehen der Felgen – beeinflusst vor allem die Attraktivität.', spoiler:'Heckspoiler oder Flügel: drücken das Heck bei hohem Tempo auf die Straße.',
  interior:'Grundausstattung des Innenraums – von einfach bis luxuriös.', imat:'Materialien im Innenraum: Kunststoff, Stoff, Leder, Holz …',
  seats:'Mehr Sitze erhöhen die Praktikabilität, machen das Auto aber schwerer.', ifunc:'Komfortfunktionen wie elektrische Fensterheber, Klimaanlage oder Sitzheizung.',
  ent:'Radio, Kassette, CD, Navigation, Bildschirm – wichtig für Komfort und Prestige.', acoustic:'Dämmung gegen Wind-, Reifen- und Motorgeräusche.',
  finish:'Lackart: Metallic und Perleffekt glänzen edler, Matt fällt auf. Wirkt auf Attraktivität und Prestige, kostet aber pro Auto mehr.',
  /* Motor */
  layout:'Anordnung der Zylinder: in einer Reihe, in V-Form (kompakt bei vielen Zylindern) oder flach gegenüber (Boxer, tiefer Schwerpunkt).',
  cyl:'Anzahl der Zylinder. Mehr Zylinder laufen ruhiger und vertragen mehr Hubraum, sind aber schwerer und teurer.',
  block:'Material des Motorblocks: Gusseisen ist robust und billig, Aluminium deutlich leichter.',
  head:'Material des Zylinderkopfs: Aluminium leitet Wärme besser ab und spart Gewicht.',
  bore:'Durchmesser der Zylinder. Größer = mehr Hubraum und Platz für große Ventile (hohe Drehzahlen).',
  stroke:'Weg, den der Kolben zurücklegt. Länger = mehr Hubraum und Drehmoment unten, aber geringere sichere Drehzahl.',
  piston:'Die Kolben. Leichte oder geschmiedete Kolben halten höhere Drehzahlen aus.',
  rod:'Pleuelstangen verbinden Kolben und Kurbelwelle. Stärkere Pleuel erlauben höhere Drehzahlen.',
  crank:'Die Kurbelwelle wandelt die Kolbenbewegung in Drehung um. Geschmiedet hält sie mehr aus.',
  cam:'Die Nockenwelle öffnet die Ventile. Obenliegende Nockenwellen (SOHC/DOHC) erlauben höhere Drehzahlen und mehr Leistung.',
  valves:'Ventile pro Zylinder. Mehr Ventile lassen mehr Luft rein und raus – besonders bei hoher Drehzahl.',
  rpm:'Höchste Drehzahl, die der Motor erreichen darf. Höher = mehr Leistung möglich, über der sicheren Drehzahl leidet die Zuverlässigkeit stark.',
  fuelsys:'Wie der Kraftstoff in den Motor kommt. Vergaser sind billig, Einspritzungen sparsamer, sauberer und stärker.',
  fueltype:'Welcher Kraftstoff getankt wird. Super verträgt mehr Leistung, Diesel ist sehr sparsam und drehmomentstark, aber dreht nicht hoch.',
  intake:'Wie die Luft angesaugt wird. Kalte Luft enthält mehr Sauerstoff = mehr Leistung, aber lauter.',
  mix:'Verhältnis von Kraftstoff zu Luft. Fett = mehr Leistung, mehr Verbrauch und Abgase. Mager = sparsam, aber weniger Kraft.',
  turbo:'Ein Turbolader presst mit der Abgasenergie zusätzliche Luft in den Motor – viel mehr Leistung, aber mehr Hitze und Belastung.',
  tconf:'Größe des Turbos: klein spricht schnell an, groß bringt mehr Spitzenleistung, aber mit „Turboloch“.',
  tpreset:'Wie viel Ladedruck gefahren wird: sanft und haltbar oder scharf und leistungsstark.',
  exhaust:'Die Auspuffanlage. Doppel- und Sportauspuff lassen Abgase freier ausströmen – mehr Leistung, aber lauter.',
  manifold:'Der Krümmer sammelt die Abgase der Zylinder. Gleich lange Rohre (Fächerkrümmer) verbessern die Leistung.',
  cat:'Der Katalysator wandelt giftige Abgase um. Ohne ihn dürfen Autos in vielen Regionen später nicht verkauft werden.',
  evkw:'Leistung des Elektromotors.', evkwh:'Größe der Batterie: mehr Reichweite, aber schwer und teuer.',
  q:'Der Qualitätsregler legt fest, wie sorgfältig und mit welchen Toleranzen dieser Bereich gebaut wird – wie in Automation.',
  limits:'Jedes Bauteil im Kurbeltrieb hält nur bis zu einer bestimmten Drehzahl. Die niedrigste Grenze ist die sichere Drehzahl. Stärkere Kolben, Pleuel, Kurbelwelle oder ein besserer Ventiltrieb heben sie an.',
  morph:'Karosserie formen: Länge, Höhe, Dachlinie, Haube und Bodenfreiheit verändern, ohne eine neue Karosserie zu bauen.'
};
const SPEC_DESC = {
  'Leistung':'Höchste Leistung des Motors in PS. Bestimmt Beschleunigung und Höchstgeschwindigkeit.',
  'Drehmoment':'Die Kraft, mit der der Motor dreht. Viel Drehmoment bei niedriger Drehzahl macht das Auto im Alltag kräftig und gut zum Ziehen.',
  'Motorvolumen':'Hubraum: das Volumen aller Zylinder zusammen. Mehr Hubraum = mehr Kraft, aber mehr Verbrauch und Gewicht. Die Karosserie bestimmt, wie viel hineinpasst.',
  'Wirtschaftlichkeit':'Wie effizient der Motor Kraftstoff in Leistung umwandelt. Höher = sparsamer.',
  'Verbrauch':'Liter (bzw. kWh) auf 100 km. Wichtig für Haushalts- und Mittelklasse-Käufer und während Ölkrisen.',
  'Zuverlässigkeit':'Wie selten das Auto kaputtgeht. Niedrige Werte kosten Garantie und Fans.',
  'Laufruhe':'Wie ruhig und vibrationsarm der Motor läuft. Wichtig für Komfort und Prestige.',
  'Emissionen':'Abgasausstoß in g/km. Liegt er über der Norm einer Region, darf das Auto dort nicht verkauft werden.',
  'Reparaturkosten':'Kosten einer Reparatur. Fließen in die Garantiekosten und die Kundenzufriedenheit ein.',
  'Gewicht':'Leichter ist fast immer besser: schneller, sparsamer, agiler.',
  'Max. Drehzahl':'Die eingestellte Drehzahlbegrenzung.', 'Sichere Drehzahl':'Bis zu dieser Drehzahl halten Kolben, Pleuel, Kurbelwelle und Ventiltrieb dauerhaft. Darüber sinkt die Zuverlässigkeit.',
  '0-100':'Beschleunigung von 0 auf 100 km/h in Sekunden. Niedriger = schneller.', 'Höchstgeschw.':'Höchstgeschwindigkeit.',
  'Sicherheit':'Ergebnis im Crashtest (0–5 Sterne) bzw. Sicherheitswert. Verbessert durch Karosseriematerial, Airbags, passive Sicherheit, Bremsen und Assistenzsysteme.',
  'Fahrbarkeit':'Wie angenehm und einfach sich das Auto im Alltag fahren lässt. Verbessert durch Komfort, Getriebe, Assistenzsysteme und einen ruhig laufenden Motor.',
  'Sportlichkeit':'Mischung aus Fahrleistung und Fahrverhalten. Wichtig für Sport- und Rennkäufer. Verbessert durch Leistung, wenig Gewicht, Sportfahrwerk und griffige Reifen.',
  'Komfort':'Wie bequem und leise das Auto ist. Verbessert durch weiche Federung, gute Innenausstattung, Akustik und kleinere Felgen.',
  'Prestige':'Wie edel das Auto wirkt. Verbessert durch Luxus-Innenraum, Unterhaltung, viele Zylinder, Lackart und Chrom.',
  'Praktikabilität':'Wie alltagstauglich: Platz, Sitze, Kofferraum, Übersicht.',
  'Nutzwert':'Ladefähigkeit und Zugkraft. Verbessert durch große Karosserien, Ladefläche, Drehmoment und Allrad.',
  'Gelände':'Fähigkeit abseits der Straße. Verbessert durch Bodenfreiheit, Allrad, Sperrdifferenzial und Geländereifen.',
  'Sparsamkeit':'Wie wenig Kraftstoff das Auto braucht. Verbessert durch effiziente Motoren, wenig Gewicht und guten Luftwiderstand.',
  'Attraktivität':'Wie gut das Design ankommt. Neue Design-Generationen, Lackart und Felgen erhöhen sie; mit jedem Jahr auf dem Markt sinkt sie.', 'Batterie':'Batteriekapazität des Elektroautos.'
};

const ENG_MET = [['peakP', 'Leistung', ' PS', 1, 0], ['peakT', 'Drehmoment', ' Nm', 1, 0], ['eff', 'Wirtschaftlichkeit', ' %', 1, 1], ['rel', 'Zuverlässigkeit', ' %', 1, 1],
  ['lauf', 'Laufruhe', ' %', 1, 0], ['emis', 'Emissionen', ' g/km', -1, 0], ['weight', 'Gewicht', ' kg', -1, 0], ['safe', 'Sichere Drehzahl', ' U/min', 1, 0], ['cost', 'Kosten', '$', -1, 0], ['repair', 'Reparaturkosten', '$', -1, 0]];
const CAR_MET = [['ps', 'Leistung', ' PS', 1, 0], ['acc', '0-100', ' s', -1, 1], ['vmax', 'Höchstgeschw.', ' km/h', 1, 0], ['fuel', 'Verbrauch', ' l/100 km', -1, 1], ['emis', 'Emissionen', ' g/km', -1, 0],
  ['handling', 'Fahrverhalten', '', 1, 0], ['drive', 'Fahrbarkeit', '', 1, 0], ['comfort', 'Komfort', '', 1, 0], ['prestige', 'Prestige', '', 1, 0], ['stars', 'Sicherheit', ' ★', 1, 1],
  ['util', 'Praktikabilität', '', 1, 0], ['nutz', 'Nutzwert', '', 1, 0], ['offroad', 'Gelände', '', 1, 0], ['rel', 'Zuverlässigkeit', ' %', 1, 0], ['att', 'Attraktivität', '', 1, 0],
  ['kg', 'Gewicht', ' kg', -1, 0], ['cost', 'Stückkosten', '$', -1, 0], ['tooling', 'Werkzeugkosten', '$', -1, 0], ['repair', 'Reparaturkosten', '$', -1, 0]];

function infoClone(x) { return JSON.parse(JSON.stringify(x)); }
function infoMetrics(o, obj) {
  if (o === 'eng') {
    const e = calcEngine(obj, S), R = calcCar(Object.assign(newCar(S), {body:'limo'}), S, {d:obj});
    return {peakP:e.peakP, peakT:e.peakT, eff:e.eff, rel:e.rel, lauf:e.lauf || 0, emis:R.emis, weight:e.weight, safe:e.kind === 'ev' ? 0 : e.safe, cost:e.cost, repair:e.repair};
  }
  const R = calcCar(obj, S), m = {};
  CAR_MET.forEach(x => m[x[0]] = R[x[0]] || 0);
  (obj.cls || []).filter(Boolean).forEach(cid => { m['cls_' + cid] = classScore(R, cid, S.y) * 100; });
  return m;
}
function infoMetList(o, obj) {
  if (o === 'eng') return ENG_MET;
  if (!S.tech.w_market) return CAR_MET;
  return CAR_MET.concat((obj.cls || []).filter(Boolean).map(cid => ['cls_' + cid, 'Marktbewertung ' + CLASSES.find(c => c.id === cid).n, ' %', 1, 0]));
}
/* Unterschied zweier Zustände → {good:[…], bad:[…]} */
function infoDiff(o, a, b, list) {
  const good = [], bad = [];
  for (const [k, n, u, dir, dc] of list) {
    const x = a[k], y = b[k]; if (x == null || y == null) continue;
    const dv = y - x, rel = Math.abs(dv) / Math.max(Math.abs(x), 1e-6);
    if (rel < 0.006 || Math.abs(dv) < (dc ? 0.05 : 0.5)) continue;
    const txt = n + ' ' + (dv > 0 ? '+' : '−') + (u === '$' ? money(Math.abs(dv)) : (dc ? dec(Math.abs(dv), dc) : num(Math.round(Math.abs(dv)))) + u);
    ((dv * dir > 0) ? good : bad).push({txt, w:rel});
  }
  good.sort((p, q) => q.w - p.w); bad.sort((p, q) => q.w - p.w);
  return {good:good.map(x => x.txt), bad:bad.map(x => x.txt)};
}
function infoChips(d, max = 99) {
  const g = d.good.slice(0, max).map(t => `<span class="pos">▲ ${esc(t)}</span>`), b = d.bad.slice(0, max).map(t => `<span class="neg">▼ ${esc(t)}</span>`);
  return g.length || b.length ? `<div class="pc">${g.join('')}${b.join('')}</div>` : '<div class="pc"><span style="color:var(--dim)">kaum spürbarer Unterschied</span></div>';
}
function infoField(k) {
  for (const st of steps()) for (const p of (st.pages || [])) for (const f of (p.f || [])) if (f.k === k) return f;
  return null;
}
function infoSetVal(obj, k, i) { if (k === 'seats') obj.seats = i; else obj[k] = i; if (k === 'layout') obj.cyl = 0; if (k === 'gearbox') obj.gears = 0; }

function infoModal(el) {
  const k = el.dataset.k, d = D();
  /* Werte in der linken Liste */
  if (el.dataset.spec) {
    const n = el.dataset.spec;
    modal(`<h3>${esc(n)}</h3><p>${esc(SPEC_DESC[n] || 'Ein Kennwert Ihres Fahrzeugs.')}</p><div class="btns"><button class="bp" data-a="closeModal">Verstanden</button></div>`);
    return;
  }
  const f = infoField(k) || {k, o:el.dataset.o || (d && d.mode === 'eng' ? 'eng' : 'car')}, o = f.o || el.dataset.o || 'car', obj = objOf(o);
  const title = {q:'Qualität', finish:'Lackart', morph:'Karosserie formen'}[k] || f.l || el.dataset.l || ((el.closest('.card') || document.body).querySelector('.l,.slrow span') || {firstChild:{textContent:k}}).firstChild.textContent, list = infoMetList(o, obj), base = infoMetrics(o, obj);
  let body = `<p class="idesc">${esc(DESC[k] || INFO[k] || 'Wirkt sich auf die Werte Ihres Fahrzeugs aus.')}</p>`;
  const kw = knowOf(k), known = !kw || S.tech[kw.id];
  if (!known) {
    const kt = TECH.find(t => t.id === kw.id), c = researchCost(kt, S);
    body += `<div class="iknow">${li('lock')}<b>Genaue Auswirkungen noch unbekannt</b><br><span data-rich>Erforschen Sie <b>„Wissen: ${esc(kw.n)}“</b> unter <i>Forschung → Wissenswertes</i>, um zu sehen, was jede Variante verbessert ▲ oder verschlechtert ▼.</span><br><small>${c.yrs ? `Regulär ab ${kt.y} – vorziehbar für ${li('flask')}${num(c.rp)} + ${money(c.money)}` : `Kosten: ${li('flask')}${kt.rp}`}</small></div>`;
    if (!f.s && !['q', 'morph', 'limits'].includes(k)) {
      const L = k === 'finish' ? FINISHES : listOf(f), cur = k === 'seats' ? (obj.seats < 0 ? Math.min(1, L.length - 1) : obj.seats) : (obj[k] || 0);
      body += `<h4>Varianten</h4><div class="ilist">${L.map((x, i) => i === cur ? `<div class="iopt cur"><b>✓ ${esc(x.n)}</b></div>` : (k === 'finish' ? x.y <= S.y : ok(x)) ? `<button class="iopt" data-a="infoPick" data-o="${o}" data-k="${k}" data-v="${i}"><b>${esc(x.n)}</b></button>` : `<div class="iopt lock"><b>${li('lock')}${esc(x.n)}</b></div>`).join('')}</div>`;
    }
    modal(`<h3>${esc(title)}</h3><div class="ibody">${body}</div><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`);
    return;
  }
  if (k === 'q') {
    const key = el.dataset.q, v = (obj.q || {})[key] || 0;
    const up = infoClone(obj); up.q = Object.assign({}, up.q, {[key]:Math.min(15, v + 5)});
    const dn = infoClone(obj); dn.q = Object.assign({}, dn.q, {[key]:Math.max(-15, v - 5)});
    body += `<h4>Qualität +5</h4>${infoChips(infoDiff(o, base, infoMetrics(o, up), list))}<h4>Qualität −5</h4>${infoChips(infoDiff(o, base, infoMetrics(o, dn), list))}`;
  } else if (k === 'morph') {
    const M = [['len', 'Länger'], ['hgt', 'Höher'], ['roof', 'Fließender (Dach)'], ['hood', 'Längere Haube'], ['clear', 'Mehr Bodenfreiheit']];
    body += M.map(([mk, n]) => { const x = infoClone(obj); x.morph = Object.assign({}, x.morph, {[mk]:Math.min(10, ((obj.morph || {})[mk] || 0) + 5)}); return `<h4>${n} (+5)</h4>${infoChips(infoDiff(o, base, infoMetrics(o, x), list), 4)}`; }).join('');
  } else if (f.s) {
    const v = obj[k], st = Math.max(f.st, Math.round((f.max - f.min) * 0.1 / f.st) * f.st);
    const up = infoClone(obj); up[k] = Math.min(f.max, v + st); const dn = infoClone(obj); dn[k] = Math.max(f.min, v - st);
    body += `<div class="icur">Aktuell: <b>${f.fmt ? f.fmt(v) : v + (f.u || '')}</b></div>`;
    if (up[k] !== v) body += `<h4>Erhöhen auf ${up[k]}${f.u || ''}</h4>${infoChips(infoDiff(o, base, infoMetrics(o, up), list))}`;
    if (dn[k] !== v) body += `<h4>Verringern auf ${dn[k]}${f.u || ''}</h4>${infoChips(infoDiff(o, base, infoMetrics(o, dn), list))}`;
  } else {
    const L = k === 'finish' ? FINISHES.map(x => Object.assign({}, x, {y:x.y})) : listOf(f);
    const cur = k === 'seats' ? (obj.seats < 0 ? Math.min(1, L.length - 1) : obj.seats) : (obj[k] || 0);
    const first = infoClone(obj); infoSetVal(first, k, 0);
    const vsBase = cur ? infoDiff(o, infoMetrics(o, first), base, list) : null;
    body += `<div class="icur">Ihre Wahl: <b>${esc((L[cur] || L[0]).n)}</b></div>`;
    if (vsBase) body += `<h4>Im Vergleich zu „${esc(L[0].n)}“</h4>${infoChips(vsBase)}`;
    else body += `<div class="hint" style="margin:4px 0 8px">Das ist die einfachste Variante – günstig, aber ohne Vorteile.</div>`;
    body += `<h4>Alle Varianten <small>(gegenüber Ihrer Wahl)</small></h4><div class="ilist">${L.map((x, i) => {
      if (i === cur) return `<div class="iopt cur"><b>✓ ${esc(x.n)}</b><small>aktuell gewählt</small></div>`;
      const okk = k === 'finish' ? x.y <= S.y : ok(x);
      if (!okk) return `<div class="iopt lock"><b>${li('lock')}${esc(x.n)}</b><small>${esc(k === 'finish' ? 'ab ' + x.y : (x.need ? 'braucht bessere Nockenwelle' : lockText(x, S)))}</small></div>`;
      const t = infoClone(obj); infoSetVal(t, k, i);
      return `<button class="iopt" data-a="infoPick" data-o="${o}" data-k="${k}" data-v="${i}"><b>${esc(x.n)}</b>${infoChips(infoDiff(o, base, infoMetrics(o, t), list), 3)}</button>`;
    }).join('')}</div>`;
  }
  modal(`<h3>${esc(title)}</h3><div class="ibody">${body}</div><div class="btns"><button class="bp" data-a="closeModal">Schließen</button></div>`);
}
