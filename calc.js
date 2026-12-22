/* Autowerk Tycoon – Berechnungen (Motor, Auto, Markt) */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const techEarly = (o, S) => o.r && S.tech && S.tech[o.r] && S.techEarly ? (S.techEarly[o.r] || 0) : 0;   // früh erforschte Technik schaltet zugehörige Teile ebenso früher frei
const avail = (o, S) => !!o && (!o.y || S.y >= o.y - techEarly(o, S)) && (!o.r || (S.tech && S.tech[o.r]));
/* Forschung vorziehen: je Jahr voraus ×1,4 Punkte, dazu Geld (×1,55 je Jahr), höchstens 15 Jahre */
const RES_MAX_AHEAD = 15;
function researchCost(t, S) {
  const yrs = Math.max(0, t.y - S.y);
  return {yrs, rp:Math.round(t.rp * Math.pow(1.4, yrs)), money:yrs ? Math.round(t.rp * 25000 * INF(S.y) * (Math.pow(1.55, yrs) - 1) / 1000) * 1000 : 0, tooFar:yrs > RES_MAX_AHEAD};
}
const lockText = (o, S) => {
  if (o.y && S.y < o.y - techEarly(o, S)) return 'Ab ' + (o.y - techEarly(o, S));
  if (o.r && !(S.tech && S.tech[o.r])) { const t = TECH.find(x => x.id === o.r); return 'Forschung: ' + (t ? t.n : o.r); }
  return '';
};
const plantList = S => (S.plants || []).map(id => PLANTS.find(p => p.id === id)).filter(Boolean);
const plantUnit = S => Math.min(0, ...plantList(S).map(p => p.unit));
const plantRel = S => Math.max(0, ...plantList(S).map(p => p.rel || 0));
function covered(S, rid) { const h = HQS.find(x => x.id === (S.firm && S.firm.hq)) || {}; return h.reg === rid || h.reg2 === rid || plantList(S).some(p => p.regs.includes(rid)); }
const hqE = S => (HQS.find(h => h.id === (S.firm && S.firm.hq)) || {e:{}}).e;

/* ---------- Motor ---------- */
function newEngine() {
  return {kind:'ice', layout:0, cyl:0, block:0, head:0, bore:70, stroke:60, piston:0, rod:0, crank:0, cam:0, valves:0,
    fuelsys:0, fueltype:0, intake:0, rpm:4000, mix:20, turbo:0, tconf:1, tpreset:1, exhaust:0, manifold:0, cat:0,
    evkw:60, evkwh:30, q:{}};
}
function cylCount(E) { const L = OPT.layout[E.layout]; return L.cyl[Math.min(E.cyl, L.cyl.length - 1)]; }

/* Drehmoment ohne Begrenzer bei Drehzahl r */
function torqueAt(E, r, base) {
  const {tpk, rpk, spanLo, spanHi, boost, spool} = base;
  const d = r < rpk ? (rpk - r) / (rpk * spanLo) : (r - rpk) / (rpk * spanHi);
  let t = tpk * Math.max(0.28, 1 - d * d);
  if (boost) {
    const s = clamp((r - spool * 0.45) / (spool * 0.55), 0, 1);
    t *= 1 + boost * s * s * (3 - 2 * s);
  }
  return t;
}

function calcEngine(E, S) {
  const year = S.y, e = hqE(S);
  if (E.kind === 'ev') return calcEV(E, S);
  const L = OPT.layout[E.layout], cyl = cylCount(E);
  const g = k => OPT[k][E[k]] || OPT[k][0];
  const cam = g('cam'), val = g('valves'), fs = g('fuelsys'), ft = g('fueltype'), it = g('intake'),
    ex = g('exhaust'), mf = g('manifold'), cat = g('cat'), tu = g('turbo'), tc = g('tconf'), tp = g('tpreset'),
    blk = g('block'), hd = g('head'), pi = g('piston'), ro = g('rod'), cr = g('crank');
  const q = E.q || {}, qv = k => clamp(q[k] || 0, -15, 15);
  const qsum = ['family', 'bottom', 'top', 'fuel', 'turbo', 'exhaust'].reduce((a, k) => a + (k === 'turbo' && !tu.b ? 0 : qv(k)), 0);
  const disp = Math.PI / 4 * E.bore * E.bore * E.stroke * cyl / 1e6;
  const m = E.mix;
  const mixT = 0.86 + 0.14 * (1 - Math.pow((m - 65) / 65, 2));
  const mixEco = 1.12 - m / 220;
  const spec = 88 * cam.tq * val.tq * fs.tq * ft.tq * it.tq * ex.tq * mf.tq * cat.tq * mixT * (1 + qv('top') * 0.003 + qv('exhaust') * 0.002);
  const boost = (tu.b ? tc.boost * tp.f * (tu.b === 2 ? 1.12 : 1) : 0) * (ft.diesel ? 1.45 : 1);
  const ratio = E.bore / E.stroke;
  const rpk = (cam.pk * Math.pow(ratio, 0.6) + val.rpm * 0.6 + (it.tq - 1) * 3000) * (ft.diesel ? 0.62 : 1);
  const base = {tpk: spec * disp, rpk, spanLo: 1.15 * (cam.wide || 1), spanHi: 0.88 * (cam.wide || 1), boost,
    spool: rpk * (0.55 + 0.35 * tc.lag) / (tu.b === 2 ? 1.25 : 1)};
  const bR = 510000 / E.stroke * (1 + qv('bottom') * 0.004), r50 = v => Math.round(v / 50) * 50;
  const limits = {piston: r50(bR * (1 + pi.rpm / 4000)), rod: r50(bR * 1.03 * (1 + ro.rpm / 4000)), crank: r50(bR * 1.05 * (1 + cr.rpm / 4000)), valve: r50(Math.min(ft.diesel ? 5200 : 1e9, (cam.rl + val.rpm) * (1 + qv('top') * 0.003)))};
  const safe = Math.min(limits.piston, limits.rod, limits.crank, limits.valve);
  const lim = E.rpm;
  let peakT = 0, peakTr = 0, peakP = 0, peakPr = 0;
  for (let r = 800; r <= lim; r += 25) {
    const t = torqueAt(E, r, base), p = t * r / 7121;
    if (t > peakT) { peakT = t; peakTr = r; }
    if (p > peakP) { peakP = p; peakPr = r; }
  }
  const over = Math.max(0, lim - safe) / safe;
  let rel = 84 - cyl * 1.0 + blk.rel * 100 + ft.rel * 100 + (pi.rel || 0) * 100 + hd.cool * 100 - tu.b * 6 + (tp.rel || 0) * 100
    - over * 160 - Math.max(0, 15 - m) * 0.6 - Math.max(0, lim - 6500) / 400 + (e.rel || 0) * 100 - Math.max(0, disp / cyl - 0.9) * 8
    + qv('bottom') * .35 + qv('top') * .2 + qv('fuel') * .15 + (tu.b ? qv('turbo') * .3 : 0) + qv('family') * .2;
  rel = clamp(rel, 5, 99);
  const eff = clamp(33 * fs.eco * mixEco / 1.03 * (cam.k === 'OHV' ? 1 : cam.k === 'SOHC' ? 1.03 : 1.06) * (val.v >= 4 ? 1.04 : 1)
    * (tu.b ? 1.04 : 1) * ft.run / (1 + Math.max(0, lim - 5500) / 25000) + qv('fuel') * .15 + qv('exhaust') * .08, 5, 75);
  const em = (ft.diesel ? 1.15 : 1) * fs.em * cat.em * (0.78 + m / 100 * 0.6) * (1 - qv('exhaust') * 0.006 - qv('fuel') * 0.004);
  const weight = (55 + disp * 50 + cyl * 6) * L.w * blk.w * (0.5 + 0.5 * hd.w) + tu.b * 18 + (ex.noise ? 6 : 0);
  const wq = weight * (1 - qv('family') * 0.004 - qv('bottom') * 0.003);
  let cost = (420 + disp * 200 + cyl * 70) * L.c + blk.c + hd.c + pi.c * cyl / 4 + ro.c * cyl / 4 + cr.c + cam.c + val.c * cyl / 4
    + fs.c + it.c + tu.c + ex.c + mf.c + cat.c + (ft.run - 1) * 200 + (ft.diesel ? 260 : 0);
  cost *= INF(year) * (1 + (e.eng || 0)) * Math.max(0.7, 1 + qsum * 0.012);
  const repair = (100 + cyl * 12 + tu.b * 60 + (cost / INF(year)) * 0.03) * INF(year);
  const noise = ((ft.diesel ? 0.15 : 0) + cyl * 0.04 + ex.noise + (it.noise || 0) + tu.b * 0.05);
  const LB = {I:{3:35, 4:45, 5:55, 6:72}, V:{6:56, 8:66, 10:70, 12:82}, B:{2:38, 4:55, 6:76}};
  const lauf = clamp((LB[L.k][cyl] || 50) + qv('bottom') * 1.2 + qv('family') * 0.4 - tu.b * 3 - Math.max(0, ratio - 1.3) * 10 - Math.max(0, lim - 7000) / 300, 5, 100);
  const name = disp.toFixed(1) + (tu.b === 2 ? 'BT' : tu.b ? 'T' : '') + (ft.diesel ? 'D' : fs.k) + ' ' + L.k + cyl;
  return {kind:'ice', disp, cyl, peakT, peakTr, peakP, peakPr, safe, lim, rel, eff, em, weight: wq, cost, repair, noise, name, base, lauf, limits, qsum,
    over: lim > safe, smooth: L.smooth, low: !!L.low};
}
function calcEV(E, S) {
  const kw = E.evkw, kwh = E.evkwh;
  const peakP = kw * 1.36, peakT = kw * 4.2;
  const weight = 60 + kw * 0.35 + kwh * 6.2;
  const cost = (2500 + kw * 18 + kwh * 260 * Math.max(0.25, 1 - (S.y - 2004) * 0.06)) * INF(S.y);
  return {kind:'ev', disp:0, cyl:0, peakT, peakTr:0, peakP, peakPr:6000, safe:16000, lim:16000, rel:92, eff:90, em:0, weight, cost,
    repair:80 * INF(S.y), noise:0, name:'E ' + kw + ' kW', kwh, over:false, smooth:1.3, lauf:95, qsum:0};
}
function engineCurve(E, S, eng) {
  const pts = [];
  if (E.kind === 'ev') {
    for (let r = 0; r <= 12000; r += 250) { const t = r < 4500 ? eng.peakT : eng.peakT * 4500 / r; pts.push({r, t, p: Math.min(t * r / 7121, eng.peakP)}); }
    return pts;
  }
  for (let r = 800; r <= Math.max(E.rpm, 3000) + 400; r += 100) {
    const t = r > E.rpm ? 0 : torqueAt(E, r, eng.base);
    pts.push({r, t, p: t * r / 7121});
  }
  return pts;
}

/* ---------- Auto ---------- */
function newCar(S) {
  return {body:'limo', gen:null, ww:0, morph:{}, cls:['haus', null], material:0, airbag:0, passive:0, engine:null,
    gearbox:0, gears:0, diff:0, drive:0, assist:0, susp:0, brakeR:0, brakeF:0, calR:0, calF:0, discR:190, discF:190,
    tireBrand:'vel', tiretype:0, rim:1, tireW:155, color:{h:210, s:8, l:72}, rimStyle:0, chrome:1,
    interior:0, imat:0, seats:-1, ifunc:0, ent:0, acoustic:0, icolor:{h:28, s:45, l:42}, aero:50, spoiler:0, q:{},
    name:'', year:S.y, regions:[], price:0};
}
function genIdxFor(body, y) { const L = BODY_GENS[body] || BODY_GENS.limo; let i = 0; L.forEach((g, k) => { if (g[0] <= y) i = k; }); return i; }
function genOf(C) {
  const L = BODY_GENS[C.body] || BODY_GENS.limo; let i = C.gen;
  if (i == null || i < 0 || i >= L.length) i = genIdxFor(C.body, C.year || START_YEAR);
  const g = L[i]; return {i, y:g[0], n:g[1], era:g[2], s:g[3] || {}, f:g[4] || {}, E:ERAS[g[2]]};
}
function applyGen(C, S) {
  const g = genOf(C), E = g.E;
  C.rimStyle = g.f.wire ? 1 : E.rimStyle;
  let ri = 0; const tgt = g.f.rim || E.rimSize; RIM_SIZES.forEach(([sz, yy], k) => { if (sz <= tgt && yy <= S.y) ri = k; }); C.rim = ri;
  C.chrome = E.bump === 'chrome' ? 1 : 0; C.ww = E.ww;
}
const bodyOf = C => BODIES.find(b => b.id === C.body) || BODIES[0];
function seatsOf(C) { const b = bodyOf(C); return C.seats < 0 || C.seats >= b.seats.length ? b.seats[Math.min(1, b.seats.length - 1)] : b.seats[C.seats]; }

function calcCar(C, S, engOverride) {
  const year = C.year || S.y, e = hqE(S), b = bodyOf(C);
  const g = (k, i) => OPT[k][i] || OPT[k][0];
  const mat = g('material', C.material), ab = g('airbag', C.airbag), pa = g('passive', C.passive);
  const E = engOverride || (C.engine != null ? (S.engines.find(x => x.id === C.engine) || null) : null);
  const eng = E ? calcEngine(E.d || E, Object.assign({}, S, {y: year})) : null;
  const gb = g('gearbox', C.gearbox), gears = gb.g[Math.min(C.gears, gb.g.length - 1)];
  const df = g('diff', C.diff), dr = g('drive', C.drive), as = g('assist', C.assist), su = g('susp', C.susp);
  const bR = g('brake', C.brakeR), bF = g('brake', C.brakeF), cR = g('caliper', C.calR), cF = g('caliper', C.calF);
  const tb = TIRE_BRANDS.find(t => t.id === C.tireBrand) || TIRE_BRANDS[0], tt = g('tiretype', C.tiretype);
  const rim = (RIM_SIZES[C.rim] || RIM_SIZES[1])[0];
  const it = g('interior', C.interior), im = g('imat', C.imat), ifn = g('ifunc', C.ifunc), en = g('ent', C.ent), ac = g('acoustic', C.acoustic);
  const sp = g('spoiler', C.spoiler);
  const seats = seatsOf(C);
  const gen = genOf(C), GE = gen.E, gAge = Math.max(0, year - gen.y);
  const mo = C.morph || {}, mv = k => clamp(mo[k] || 0, -10, 10);
  const cq = C.q || {}, qc = k => clamp(cq[k] || 0, -15, 15), cqsum = ['safety', 'gear', 'chassis', 'tires', 'inside'].reduce((a, k) => a + qc(k), 0);

  const kg = b.w * mat.w * GE.wmul * (1 + mv('len') * 0.006 + mv('hgt') * 0.004) + (eng ? eng.weight : 110) + 40 + gears * 6 + it.w + pa.w + ac.w + dr.w + rim * 2 + seats * 12
    + (C.airbag ? 8 + C.airbag * 6 : 0) + 45 + (C.engine == null ? 0 : 0);
  const ps = eng ? eng.peakP : 0;
  const df_ = (C.aero - 50) / 50;                       // −1 Auftrieb … +1 Abtrieb
  const cd = b.cd * GE.cd * (1 + mv('hgt') * 0.008 - mv('len') * 0.003 - mv('roof') * 0.004) + sp.cd + Math.max(0, df_) * 0.03 + (C.tireW - 155) / 4000;
  const cdA = cd * b.a;
  const grip = tb.grip * tt.grip * (1 + (C.tireW - 155) / 900);
  const gearF = {3:1.12, 4:1.04, 5:1, 6:.97, 7:.96, 8:.95}[gears] || 1;
  let acc = 99.9, vmax = 0;
  if (ps > 0) {
    const ev = eng.kind === 'ev';
    acc = 1.8 + 0.30 * Math.pow(kg / ps, 1.36) * (ev ? .86 : gearF / gb.perf) * (C.drive === 2 ? .94 : 1) / Math.pow(grip, 0.35);
    acc = clamp(acc, 2.0, 99.9);
    const P = ps * 735.5 * 0.85; let v = 30;
    for (let i = 0; i < 30; i++) v = Math.cbrt(Math.max(1, P - kg * 9.81 * 0.012 * v) / (0.6 * cdA));
    vmax = v * 3.6 * (1 - Math.max(0, df_) * 0.04);
  }
  const ev = eng && eng.kind === 'ev';
  const disp = eng ? eng.disp : 0;
  let fuel = 0, kwh100 = 0;
  if (eng && !ev) {
    fuel = (0.6 + disp * 1.6 + kg / 1000 * 2.0 + cdA * 1.2) * Math.pow(33 / eng.eff, 0.7) / gb.eco * ({3:1.08, 4:1.03, 5:1, 6:.97, 7:.96, 8:.94}[gears] || 1) / dr.eco;
    if (E && (E.d || E).hybrid) fuel *= 0.68;
  }
  if (ev) kwh100 = 9 + kg / 1000 * 6 + cdA * 3;
  const range = ev ? eng.kwh / kwh100 * 100 : 0;
  const emis = eng ? (ev ? 0 : fuel * 23.5 * eng.em) : 0;

  const brakeSc = ((bR.b * cR.b * C.discR / 190) + (bF.b * cF.b * C.discF / 190) * 1.4) / 2.4;
  let handling = 8 + su.h * 100 + (grip - 1) * 110 + tb.h * 100 + dr.h * 100 + df.h * 100 + as.h * 100 + (brakeSc - 1) * 22
    + (C.tireW - 155) / 9 + Math.max(0, df_) * 14 - Math.max(0, -df_) * 6 + (b.sp || 0) * 16 - Math.max(0, kg - 1000) / 70 + (rim - 14) * 1.2
    + (eng && eng.low ? 3 : 0) + (C.gearbox === 2 ? 3 : 0) - mv('hgt') * 0.6 - mv('clear') * 0.5 + (ifn.h || 0) * 100 + sp.df * 20 + qc('chassis') * .4 + qc('tires') * .25 + qc('gear') * .2;
  handling = clamp(handling, 1, 100);
  let offroad = b.cl * 22 + mv('clear') * 1.5 + dr.off * 100 + df.off * 100 + su.off * 100 + tt.off * 100 + tb.off * 60 + (e.off || 0) * 100 - Math.max(0, df_) * 5 - (rim > 18 ? 4 : 0);
  offroad = clamp(offroad, 1, 100);
  let comfort = 21 + it.comfort * 100 + im.comfort * 100 + ifn.comfort * 100 + en.comfort * 100 + ac.comfort * 100 + su.comfort * 100 + tt.comfort * 100
    + gb.comfort * 100 + (eng ? ((eng.lauf || 50) - 50) * 0.22 - (eng.noise || 0) * 30 : 0) + qc('chassis') * .3 + qc('inside') * .5 + (seats >= 5 ? 3 : 0) - (b.open ? 4 : 0) + (ev ? 6 : 0);
  comfort = clamp(comfort, 1, 100);
  let prestige = it.pres * 100 + im.pres * 100 + ifn.pres * 100 + en.pres * 100 + ac.pres * 100 + ps / 40 + (b.sp || 0) * 10
    + (eng && eng.cyl >= 8 ? 6 : 0) + (eng && eng.cyl >= 12 ? 8 : 0) + (C.material >= 3 ? 6 : 0) + (C.chrome && GE.bump === 'chrome' ? 1 : 0) + qc('inside') * .5 + (b.lux ? 12 : 0);
  prestige = clamp((prestige + (FINISHES[C.finish || 0] || FINISHES[0]).pres) * (1 + (e.pres || 0)), 0, 100);
  let safetyRaw = b.s + GE.saf + mat.s + ab.s + pa.s + as.s + clamp((kg - 800) / 5000, -0.03, 0.08) + (brakeSc - 1) * 0.05 + qc('safety') * 0.004;
  const safety = clamp(safetyRaw * 100, 0, 100);
  const stars = Math.round(safety / 20 * 10) / 10;
  let rel = eng ? eng.rel : 80;
  rel = clamp(rel + (mat.rel || 0) * 100 - (C.drive === 2 ? 2 : 0) - (C.gearbox === 1 ? 2 : 0) - (C.susp >= 4 ? 3 : 0) + (S.factory ? (S.factory.q - 68) / 4 : 0) + qc('gear') * .15 + qc('chassis') * .15 + qc('safety') * .05 + plantRel(S), 5, 99);
  const util = clamp(b.u * 70 + mv('len') * 0.8 + mv('hgt') * 0.8 - mv('roof') * 0.6 + seats * 4 + (dr.util || 0) * 100 - (b.open ? 5 : 0), 1, 100);
  const fin = FINISHES[C.finish || 0] || FINISHES[0];
  const att = clamp((106 - gAge * 3.2 + mv('roof') * 0.3 - Math.abs(mv('hgt')) * 0.2 + fin.att) * (1 + (e.att || 0)), 40, 120);

  /* Kosten pro Stück */
  const discC = d => (d - 170) * 0.6;
  let cost = 900 + b.w * 0.6 + mat.c + ab.c + pa.c
    + 150 + gears * 25 + gb.c + df.c + dr.c + as.c + su.c
    + bR.c + bF.c + cR.c + cF.c + (bR.b > 1 ? discC(C.discR) : 0) + (bF.b > 1 ? discC(C.discF) : 0)
    + tb.c * (40 + (C.tireW - 145) * 0.6 + (rim - 13) * 8 + tt.c)
    + it.c + im.c + ifn.c + en.c + ac.c + sp.c + seats * 20 + (C.chrome ? 25 : 0) + fin.c;
  cost *= INF(year) * Math.max(0.75, 1 + cqsum * 0.01);
  cost *= 1 + (e.unit || 0) + (b.big ? (e.big || 0) : 0) * 0.5 + plantUnit(S);
  if (eng) cost += eng.cost;
  if (E && (E.d || E).hybrid) cost += 2500 * INF(year);
  const repair = eng ? eng.repair + (C.drive === 2 ? 40 : 0) * INF(year) : 0;
  const tooling = b.tool * 1000 * INF(year) * (1 + (b.big ? (e.big || 0) : 0)) * Math.max(0.8, 1 + cqsum * 0.006) * clamp(1 - gAge * 0.015, 0.7, 1) * (C.trimOf ? 0.25 : 1);
  const fits = !eng || eng.disp <= b.cap;
  const drive = clamp(18 + comfort * 0.25 + handling * 0.2 + (C.gearbox ? 10 : 0) + C.assist * 4 + (eng ? (eng.lauf || 50) * 0.2 : 0) - (eng && eng.over ? 15 : 0), 1, 100);
  const tq = eng ? eng.peakT : 0;
  const nutz = clamp(b.u * 55 + tq / 6 + (b.bed ? 15 : 0) + (C.drive === 2 ? 8 : 0), 1, 100);
  return {drive, nutz, kg, ps, acc, vmax, fuel, kwh100, range, emis, handling, offroad, comfort, prestige, safety, stars, rel, util, att,
    cost, repair, tooling, fits, eng, gears, seats, cd, ev};
}

/* ---------- Bewertungen (0–100) ---------- */
function ratings(R) {
  return {
    perf: R.ps ? clamp(100 * Math.exp(-(R.acc - 4) / 18) + (R.vmax - 140) / 20, 1, 100) : 0,
    eco: R.ev ? clamp(100 - R.kwh100 * 2 + R.range / 40, 30, 100) : clamp(100 * Math.exp(-(R.fuel - 3) / 9), 1, 100),
    rel: R.rel, comfort: R.comfort, safety: R.safety, util: R.util, handling: R.handling, offroad: R.offroad, prestige: R.prestige
  };
}
function expect(k, y) { const x = EXPECT[k]; if (!Array.isArray(x)) return x; return Math.min(95, x[0] + x[1] * (y - START_YEAR)); }
/* Qualitätsindex eines Autos in einer Klasse (1.0 = Marktdurchschnitt) */
function classScore(R, clsId, y, taste) {
  const cls = CLASSES.find(c => c.id === clsId); if (!cls) return 0;
  const rt = ratings(R); let sum = 0, ws = 0;
  for (const k in cls.w) {
    if (k === 'price') continue;
    let w = cls.w[k] * ((taste && taste[k]) || 1);
    if (k === 'eco' && oilCrisis(y)) w *= 2;
    if (k === 'safety' && y >= 1990) w *= 1.3;
    sum += w * Math.min(1.8, Math.pow(rt[k] / expect(k, y), 1.2)); ws += w;
  }
  return ws ? sum / ws : 0;
}
const oilCrisis = y => (y >= 1973 && y <= 1975) || (y >= 1979 && y <= 1982) || (y >= 2008 && y <= 2009);
function expPrice(clsId, y) { const c = CLASSES.find(x => x.id === clsId); return c ? c.ep * INF(y) : 5000; }
function emLimit(reg, y) { let l = Infinity; for (const [yy, v] of reg.em) if (y >= yy) l = v; return l; }

/* ---------- Format ---------- */
function money(v) {
  const a = Math.abs(v), s = v < 0 ? '−' : '';
  if (a >= 1e9) return s + (a / 1e9).toFixed(a >= 1e10 ? 1 : 2).replace('.', ',') + ' Mrd.';
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',') + ' M';
  if (a >= 1e4) return s + Math.round(a / 1e3) + ' K';
  return s + Math.round(a).toLocaleString('de-DE');
}
const num = v => Math.round(v).toLocaleString('de-DE');
const dec = (v, d = 1) => v.toFixed(d).replace('.', ',');
