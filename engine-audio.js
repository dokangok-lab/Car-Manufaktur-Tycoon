/* Autowerk Tycoon – prozeduraler Motorklang
   Idee wie bei physikalischen Motorsimulatoren: Jeder Zylinder zündet einzeln in seiner Zündfolge.
   Der Abgasstoß läuft durch seinen Krümmerkanal (eigene Laufzeit), trifft im Sammler auf die anderen,
   schwingt im Auspuffrohr (Wellenleiter mit Reflexion am offenen Ende) und wird vom Schalldämpfer gefiltert.
   Dazu Ansauggeräusch, Ventiltrieb, Diesel-Nageln, Turbo-Pfeifen, Schubabschaltung, Fehlzündungen, Anlasser.
   Läuft als AudioWorklet; ohne Worklet nutzt ui.js dieselbe Klasse mit einem ScriptProcessor. */

class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0; }
  set(type, f, q, sr, gainDb = 0) {
    f = Math.min(f, sr * 0.45); const w = 2 * Math.PI * f / sr, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q), A = Math.pow(10, gainDb / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; } // peak
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    return this;
  }
  run(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}

/* Auspuffstrang: Sammler-Resonanz + Rohr als Wellenleiter + Schalldämpfer */
class Pipe {
  constructor(sr, o) {
    this.sr = sr;
    const c = 470;                                                 // Schallgeschwindigkeit im heißen Abgas (m/s)
    this.d1 = Math.max(4, Math.round(2 * o.runner / c * sr));      // Hin und zurück im Sammler
    this.d2 = Math.max(16, Math.round(2 * o.pipe / c * sr));       // Hin und zurück im Rohr
    this.d3 = Math.max(8, Math.round(2 * o.box / c * sr));         // Kammer im Schalldämpfer
    this.b1 = new Float32Array(this.d1); this.b2 = new Float32Array(this.d2); this.b3 = new Float32Array(this.d3);
    this.i1 = this.i2 = this.i3 = 0; this.lpS = 0; this.lp2 = 0;
    this.g1 = o.g1; this.g2 = o.g2; this.g3 = o.g3; this.endLp = o.endLp;
    this.muf = new Biquad().set('lp', o.muffler, 0.6, sr);
    this.muf2 = new Biquad().set('lp', o.muffler * 1.6, 0.5, sr);
    this.body = new Biquad().set('pk', o.bodyF, 1.1, sr, o.bodyDb);
    this.hp = new Biquad().set('hp', 28, 0.7, sr);
  }
  run(x) {
    let y1 = x + this.g1 * this.b1[this.i1]; this.b1[this.i1] = y1; this.i1 = (this.i1 + 1) % this.d1;
    const fb = this.b2[this.i2]; this.lpS += (fb - this.lpS) * this.endLp;       // offenes Rohrende: Reflexion mit Tiefpass
    const y2 = y1 + this.g2 * this.lpS; this.b2[this.i2] = y2; this.i2 = (this.i2 + 1) % this.d2;
    const y3 = y2 + this.g3 * this.b3[this.i3]; this.b3[this.i3] = y3; this.i3 = (this.i3 + 1) % this.d3;
    return this.hp.run(this.body.run(this.muf2.run(this.muf.run(y3))));
  }
}

class EngineDSP {
  constructor(sr) {
    this.sr = sr; this.on = false; this.cfg = null;
    this.rpm = 0; this.tRpm = 0; this.thr = 0; this.tThr = 0; this.cut = false;
    this.theta = 0; this.boost = 0; this.bov = 0; this.start = 0; this.vol = 0; this.master = 0.5;
    this.noiseLp = 0; this.seed = 22222;
    this.pops = []; this.clat = 0; this.tick = 0; this.bovF = new Biquad(); this.wh = 0; this.ph = [0, 0, 0, 0];
    this.inBp = new Biquad(); this.clatBp = new Biquad().set('bp', 3200, 2.2, sr); this.tickHp = new Biquad().set('hp', 4500, 0.7, sr);
    this.whBp = new Biquad(); this.stBp = new Biquad().set('bp', 380, 1.4, sr); this.evHp = new Biquad().set('hp', 120, 0.7, sr);
    this.ctr = 0;
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15; }

  setConfig(c) {
    this.cfg = c; const sr = this.sr;
    if (c.kind === 'ev') { this.pipes = []; return; }
    const n = c.cyl, step = 720 / n;
    /* Zündwinkel und Bank je Zylinder */
    let bank = new Array(n).fill(0);
    if (c.layout === 'V' || c.layout === 'B') {
      if (c.layout === 'V' && n === 8 && !c.flat) bank = [0, 1, 0, 0, 1, 1, 1, 0];   // Cross-Plane: 1-8-4-3-6-5-7-2 → ungleichmäßig je Bank („Blubbern“)
      else bank = bank.map((_, i) => i % 2);
    }
    /* Krümmer: Gusseisen kurz und ungleich, Rohrkrümmer, Fächerkrümmer gleich lang */
    const base = [0.32, 0.55, 0.78][c.manifold] || 0.32, spread = c.layout === 'B' && c.manifold < 2 ? 0.75 : [0.35, 0.15, 0.04][c.manifold] || 0.3;
    this.cyls = [];
    for (let i = 0; i < n; i++) {
      const rel = n > 1 ? (i / (n - 1) - 0.5) : 0;
      let len = base * (1 + spread * (c.layout === 'B' ? (i % 4 < 2 ? -0.5 : 0.5) : rel * (i % 2 ? -1 : 1)));
      this.cyls.push({ang: i * step, bank: bank[i], delay: Math.round(len / 470 * sr), t: 1e9, amp: 0, pend: -1, pAmp: 0});
    }
    /* Rohre: Doppel/Sport mit zwei Strängen bei V/Boxer, sonst einer */
    this.dual = c.exhaust >= 1;
    const muffler = ([1050, 1500, 2900][c.exhaust] || 1050) * (c.cat === 2 ? 0.82 : c.cat === 1 ? 0.9 : 1) * (c.turbo ? 0.62 : 1) * (c.diesel ? 0.75 : 1);
    const po = k => ({runner: base * (k ? 1.07 : 1), pipe: (c.exhaust >= 1 ? 2.6 : 3.2) * (k ? 1.05 : 1), box: c.exhaust === 2 ? 0.28 : 0.45,
      g1: -0.32, g2: c.exhaust === 2 ? -0.6 : -0.5, g3: c.exhaust === 2 ? 0.15 : 0.32, endLp: c.exhaust === 2 ? 0.55 : 0.35,
      muffler, bodyF: 95 + 60 / Math.max(.6, c.disp), bodyDb: c.exhaust === 2 ? 6 : 4});
    this.pipes = [new Pipe(sr, po(0)), new Pipe(sr, po(1))];
    /* Pulsform-Lautstärke nach Hubraum je Zylinder */
    this.pv = Math.sqrt(Math.max(0.15, c.disp / n) / 0.5);
    this.lastTheta = 0; this.spoolRpm = c.spool || 3000;
    this.whBp.set('bp', 4000, 6, sr);
  }

  set(p) {
    if (p.rpm != null) this.tRpm = p.rpm;
    if (p.thr != null) this.tThr = p.thr;
    if (p.cut != null) this.cut = p.cut;
    if (p.on != null) { if (p.on && !this.on && this.cfg && this.cfg.kind !== 'ev') this.start = 1e-6; this.on = p.on; }
    if (p.vol != null) this.master = p.vol;
  }

  fire(cy, rpmNow) {
    const c = this.cfg;
    const idle = rpmNow < 1100 ? 1 : 0;
    let a = (0.22 + 0.78 * this.thr) * this.pv;
    const overrun = this.thr < 0.06 && rpmNow > 1600;
    if (this.cut || overrun) {                                       // keine Verbrennung: nur Pumpstoß
      a = 0.08 * this.pv;
      if ((c.exhaust === 2 || c.carb) && this.rnd() < (this.cut ? 0.05 : 0.025) * (c.exhaust === 2 ? 2 : 1) * (c.cat === 2 ? 0.3 : 1))
        this.pops.push({t: -Math.round((2 + this.rnd() * 8) / 1000 * this.sr), a: (0.6 + this.rnd()) * this.pv * 1.8, bank: cy.bank});
    } else {
      a *= 1 + this.gauss() * (idle ? (c.carb ? 0.16 : 0.08) : 0.04);                   // Streuung von Zyklus zu Zyklus
      if (c.diesel) { a *= 0.75; this.clat = Math.max(this.clat, (1 - 0.55 * this.thr) * 0.55 * this.pv); }
    }
    cy.pend = cy.delay; cy.pAmp = a;
    this.tick = Math.max(this.tick, c.cam === 0 ? 0.05 : 0.025);
  }

  process(L, R, n) {
    const sr = this.sr, c = this.cfg;
    for (let s = 0; s < n; s++) { L[s] = 0; R[s] = 0; }
    if (!c) return;
    const target = this.on ? 1 : 0;
    if (!this.on && this.vol < 1e-4) { this.vol = 0; return; }
    if (c.kind === 'ev') return this.processEV(L, R, n, target);
    for (let s = 0; s < n; s++) {
      this.vol += (target - this.vol) * (target ? 0.0006 : 0.00012);
      /* Anlasser */
      let rpmEff, starter = 0;
      if (this.start > 0) {
        this.start += 1 / sr;
        if (this.start < 0.75) { rpmEff = 210 + 30 * Math.sin(this.start * 9); starter = 1; }
        else { rpmEff = Math.min(this.tRpm, 300 + (this.start - 0.75) * 2600); if (rpmEff >= this.tRpm - 5) this.start = 0; }
        this.rpm = rpmEff;
      } else {
        this.rpm += (this.tRpm - this.rpm) * 0.0009;
        rpmEff = this.rpm;
      }
      this.thr += (this.tThr - this.thr) * 0.0012;
      const firing = !(starter);
      /* Kurbelwinkel */
      const dTh = rpmEff / 60 * 360 / sr, th0 = this.theta, th1 = th0 + dTh;
      for (const cy of this.cyls) {
        let a = cy.ang; while (a < th0) a += 720;
        if (a >= th0 && a < th1) { if (firing) this.fire(cy, rpmEff); else { cy.pend = cy.delay; cy.pAmp = 0.05 * this.pv; } }
      }
      this.theta = th1 % 720;
      /* Abgaspulse */
      const dur = 230 / (6 * Math.max(150, rpmEff)), tauD = dur * (0.22 + 0.12 * this.thr) * sr, tauR = 0.00018 * sr;
      this.noiseLp += ((this.rnd() * 2 - 1) - this.noiseLp) * 0.35;
      let b0 = 0, b1 = 0;
      for (const cy of this.cyls) {
        if (cy.pend >= 0) { if (cy.pend === 0) { cy.t = 0; cy.amp = cy.pAmp; } cy.pend--; }
        if (cy.t < tauD * 8) {
          const t = cy.t, e = cy.amp * (1 - Math.exp(-t / tauR)) * Math.exp(-t / tauD);
          const v = e * (1 + this.noiseLp * (0.18 + 0.22 * this.thr));
          if (cy.bank) b1 += v; else b0 += v;
          cy.t++;
        }
      }
      /* Fehlzündungen (Knallen im Schub) */
      for (let i = this.pops.length - 1; i >= 0; i--) {
        const p = this.pops[i]; p.t++;
        if (p.t >= 0) { const e = p.a * Math.exp(-p.t / (0.004 * sr)) * (this.rnd() * 2 - 1 + (p.t < 30 ? 2 : 0)); if (p.bank) b1 += e; else b0 += e; if (p.t > 0.03 * sr) this.pops.splice(i, 1); }
      }
      /* Auspuffstränge */
      let oL, oR;
      if (this.dual && (c.layout === 'V' || c.layout === 'B')) { const p0 = this.pipes[0].run(b0), p1 = this.pipes[1].run(b1); oL = p0 * 0.85 + p1 * 0.25; oR = p1 * 0.85 + p0 * 0.25; }
      else if (this.dual) { const x = b0 + b1, p0 = this.pipes[0].run(x), p1 = this.pipes[1].run(x * 0.97); oL = p0 * 0.8 + p1 * 0.3; oR = p1 * 0.8 + p0 * 0.3; }
      else { const p0 = this.pipes[0].run(b0 + b1); oL = p0 * 0.9; oR = p0 * 0.8; }
      let ex = c.turbo ? 0.62 : 1;
      oL *= ex; oR *= ex;
      /* Ansaugen: Rauschen im Takt der Ansaughübe */
      const fFire = rpmEff / 120 * c.cyl;
      if ((this.ctr & 63) === 0) this.inBp.set('bp', 250 + rpmEff * 0.12 + (c.carb ? 300 : 0), c.carb ? 1.6 : 1.0, sr);
      const pulse = 0.5 + 0.5 * Math.sin(this.theta / 720 * 2 * Math.PI * c.cyl);
      const inN = this.inBp.run(this.rnd() * 2 - 1) * (0.02 + 0.14 * this.thr * Math.min(1, rpmEff / 5000)) * (1 + c.intake * 0.6) * (0.6 + 0.4 * pulse) * (c.turbo ? 0.5 : 1);
      /* Turbo */
      let tb = 0;
      if (c.turbo) {
        const bt = this.cut ? this.boost : Math.max(0, Math.min(1, (rpmEff - this.spoolRpm * 0.6) / (this.spoolRpm * 0.8))) * this.thr;
        const prev = this.boost; this.boost += (bt - this.boost) * (bt > this.boost ? 0.00012 * (c.turbo === 2 ? 1.3 : 1) : 0.0004);
        if (this.tThr < 0.1 && prev > 0.35 && this.bov <= 0) this.bov = prev;
        const f = 2200 + this.boost * 6500 * (c.turbo === 2 ? 1.1 : 1) + rpmEff * 0.2;
        this.wh += 2 * Math.PI * f / sr; if (this.wh > 6.283) this.wh -= 6.283;
        if ((this.ctr & 127) === 0) this.whBp.set('bp', f, 8, sr);
        tb = (Math.sin(this.wh) * 0.022 + this.whBp.run(this.rnd() * 2 - 1) * 0.05) * this.boost * this.boost;
        if (this.bov > 0) {                                         // Schubumluftventil „Pschh“
          if ((this.ctr & 63) === 0) this.bovF.set('bp', 900 + this.bov * 2200, 0.9, sr);
          tb += this.bovF.run(this.rnd() * 2 - 1) * this.bov * 0.35; this.bov *= 0.99985; if (this.bov < 0.02) this.bov = 0;
        }
      }
      /* Diesel-Nageln, Ventiltrieb */
      let mech = 0;
      if (this.clat > 0.001) { mech += this.clatBp.run((this.rnd() * 2 - 1) * this.clat); this.clat *= Math.exp(-1 / (0.0013 * sr)); }
      if (this.tick > 0.0005) { mech += this.tickHp.run((this.rnd() * 2 - 1) * this.tick); this.tick *= Math.exp(-1 / (0.0006 * sr)); }
      mech += this.tickHp.run((this.rnd() * 2 - 1) * 0.0015 * Math.min(1, rpmEff / 4000));
      /* Anlassermotor */
      let st = 0;
      if (starter) {
        this.ph[0] += 2 * Math.PI * 58 / sr; this.ph[1] += 2 * Math.PI * 1180 / sr;
        const comp = 0.55 + 0.45 * Math.sin(this.theta / 720 * 2 * Math.PI * c.cyl);
        st = (this.stBp.run((this.rnd() * 2 - 1)) * 0.5 + Math.sin(this.ph[1]) * 0.03 + ((this.ph[0] % 6.283) / 6.283 - 0.5) * 0.08) * comp;
      }
      const v = this.vol * this.master;
      let l = (oL * 1.6 + inN + tb + mech + st) * v, r = (oR * 1.6 + inN * 0.9 + tb + mech * 0.9 + st) * v;
      L[s] = Math.tanh(l * 1.4) / 1.4; R[s] = Math.tanh(r * 1.4) / 1.4;
      this.ctr++;
    }
  }

  processEV(L, R, n, target) {
    const sr = this.sr;
    for (let s = 0; s < n; s++) {
      this.vol += (target - this.vol) * (target ? 0.0006 : 0.00012);
      this.rpm += (this.tRpm - this.rpm) * 0.0012; this.thr += (this.tThr - this.thr) * 0.0015;
      const f1 = 40 + this.rpm / 60 * 6, f2 = this.rpm / 60 * 23 * 0.5, f3 = 9000 + Math.sin(this.ctr / sr * 0.7) * 300;
      this.ph[0] += 2 * Math.PI * f1 / sr; this.ph[1] += 2 * Math.PI * f2 / sr; this.ph[2] += 2 * Math.PI * f3 / sr;
      for (let k = 0; k < 3; k++) if (this.ph[k] > 6.283) this.ph[k] -= 6.283;
      const load = 0.3 + 0.7 * this.thr;
      const x = (Math.sin(this.ph[0]) * 0.05 + Math.sin(this.ph[0] * 3) * 0.012) * load + Math.sin(this.ph[1]) * 0.02 * Math.min(1, this.rpm / 3000) + Math.sin(this.ph[2]) * 0.004 * load
        + this.evHp.run(this.rnd() * 2 - 1) * 0.01 * Math.min(1, this.rpm / 8000);
      const v = this.vol * this.master; L[s] = x * v; R[s] = x * v; this.ctr++;
    }
  }
}

if (typeof registerProcessor === 'function') {
  registerProcessor('autowerk-engine', class extends AudioWorkletProcessor {
    constructor() { super(); this.dsp = new EngineDSP(sampleRate); this.port.onmessage = e => { const m = e.data; if (m.cfg) this.dsp.setConfig(m.cfg); if (m.set) this.dsp.set(m.set); }; }
    process(inputs, outputs) { const o = outputs[0]; this.dsp.process(o[0], o[1] || o[0], o[0].length); return true; }
  });
}
