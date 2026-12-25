/* Autowerk Tycoon – Zeichnungen (alles eigenes SVG) */
const hsl = (c, dl = 0) => `hsl(${c.h},${c.s}%,${clamp(c.l + dl, 0, 100)}%)`;

/* ---------- Berater & Ingenieur ---------- */
function advisorSVG() {
  return `<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="suit" x1="0" x2="1"><stop offset="0" stop-color="#1d3f86"/><stop offset="1" stop-color="#2d5bb8"/></linearGradient></defs>
<path d="M30 320 C28 250 40 205 70 190 L130 190 C160 205 172 250 170 320Z" fill="url(#suit)" stroke="#0c1b3d" stroke-width="3"/>
<path d="M82 190 L100 262 L118 190Z" fill="#dfe8f5"/><path d="M95 196 L105 196 L108 250 L100 262 L92 250Z" fill="#7d8796" stroke="#3b4350" stroke-width="1.5"/>
<path d="M70 190 L100 262 L84 290 L60 205Z M130 190 L100 262 L116 290 L140 205Z" fill="#244c9e" stroke="#0c1b3d" stroke-width="2.5"/>
<rect x="124" y="232" width="56" height="74" rx="4" transform="rotate(12 150 270)" fill="#4a4f59" stroke="#22252b" stroke-width="3"/>
<path d="M118 268 q16 -8 30 6 q-6 10 -26 6Z" fill="#e8b996" stroke="#9a6b4e" stroke-width="2"/>
<rect x="86" y="158" width="28" height="36" fill="#e8b996"/>
<ellipse cx="100" cy="112" rx="40" ry="50" fill="#efc3a0" stroke="#9a6b4e" stroke-width="3"/>
<path d="M62 118 C60 160 80 172 100 172 C120 172 140 160 138 118 C132 140 120 146 100 146 C80 146 68 140 62 118Z" fill="#3a2a22"/>
<path d="M84 140 q16 -9 32 0 q-16 6 -32 0Z" fill="#3a2a22"/><path d="M89 147 q11 5 22 0" stroke="#7a3a30" stroke-width="3" fill="none"/>
<path d="M58 104 C52 60 80 48 104 50 C134 52 148 74 140 104 C136 86 126 76 118 72 C104 84 82 80 70 76 C64 84 62 92 58 104Z" fill="#3b2b23" stroke="#1f1510" stroke-width="2.5"/>
<ellipse cx="84" cy="110" rx="6" ry="4.5" fill="#fff"/><ellipse cx="116" cy="110" rx="6" ry="4.5" fill="#fff"/>
<circle cx="85" cy="110" r="3" fill="#3f8f4a"/><circle cx="117" cy="110" r="3" fill="#3f8f4a"/>
<path d="M75 99 q9 -6 18 0 M107 99 q9 -6 18 0" stroke="#2a1d17" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M100 112 q-4 14 2 18" stroke="#9a6b4e" stroke-width="2" fill="none"/></svg>`;
}
function engineerSVG() {
  return `<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg">
<path d="M26 320 C26 250 42 206 72 194 L128 194 C158 206 174 250 174 320Z" fill="#f3f5f8" stroke="#8b96a6" stroke-width="3"/>
<path d="M86 194 L100 240 L114 194Z" fill="#9fc0e8"/><path d="M97 198 h6 l3 40 -6 8 -6 -8Z" fill="#4a5a70"/>
<g transform="rotate(-18 120 270)"><rect x="70" y="250" width="110" height="34" rx="16" fill="#3c74c8" stroke="#1d3f7a" stroke-width="3"/>
<path d="M85 254 v26 M105 254 v26 M125 254 v26 M145 254 v26" stroke="#8fb5ec" stroke-width="2"/></g>
<rect x="86" y="160" width="28" height="36" fill="#efc3a0"/>
<ellipse cx="100" cy="118" rx="38" ry="46" fill="#efc3a0" stroke="#9a6b4e" stroke-width="3"/>
<path d="M78 150 q22 22 44 0 q-4 18 -22 20 q-18 -2 -22 -20Z" fill="#c9c9c9"/><path d="M86 146 q14 -6 28 0" stroke="#bdbdbd" stroke-width="5" fill="none"/>
<ellipse cx="85" cy="116" rx="5.5" ry="4" fill="#fff"/><ellipse cx="115" cy="116" rx="5.5" ry="4" fill="#fff"/>
<circle cx="85" cy="116" r="2.8" fill="#3a6fb0"/><circle cx="115" cy="116" r="2.8" fill="#3a6fb0"/>
<path d="M56 98 C56 54 144 54 144 98 L152 104 L48 104Z" fill="#f5c518" stroke="#a37d00" stroke-width="3"/><rect x="94" y="60" width="12" height="40" rx="5" fill="#ffd94a"/></svg>`;
}

/* ---------- Firmenlogo ---------- */
const LOGO_SYM = [
  'M50 14 L50 76 M50 18 L80 70 L50 70Z M48 26 L22 70 L48 70Z M14 78 Q50 92 86 78 L80 86 Q50 96 20 86Z',
  'M50 12 L60 40 L90 40 L66 58 L75 88 L50 70 L25 88 L34 58 L10 40 L40 40Z',
  'M58 10 L26 54 L48 54 L40 90 L76 42 L54 42Z',
  'M8 80 L36 36 L50 56 L64 28 L92 80Z',
  'M14 74 L18 30 L36 52 L50 22 L64 52 L82 30 L86 74Z M16 80 h68 v8 h-68Z',
  'M50 22 a28 28 0 1 0 0.1 0Z M50 38 a12 12 0 1 1 -0.1 0Z M46 10 h8 v14 h-8Z M46 76 h8 v14 h-8Z M10 46 h14 v8 h-14Z M76 46 h14 v8 h-14Z',
  'M8 56 Q22 36 36 56 T64 56 T92 56 L92 70 Q78 50 64 70 T36 70 T8 70Z',
  'M50 10 C80 30 84 70 50 90 C16 70 20 30 50 10Z M50 22 L50 84',
  'M10 50 L50 14 L90 50 L70 50 L70 86 L30 86 L30 50Z',
  'M50 10 L86 42 L50 90 L14 42Z M14 42 h72 M50 10 L36 42 L50 90 L64 42Z',
  'M50 92 C22 82 22 52 40 34 C40 50 50 52 50 40 C50 26 58 18 62 10 C64 30 82 40 80 62 C78 80 66 90 50 92Z',
  'M6 40 L50 64 L94 40 L84 56 L50 80 L16 56Z M30 30 L50 44 L70 30 L64 40 L50 50 L36 40Z',
  'M20 80 L20 20 L50 56 L80 20 L80 80 L68 80 L68 46 L50 68 L32 46 L32 80Z',
  'M50 10 a40 40 0 1 0 0.1 0Z M50 22 a28 28 0 1 1 -0.1 0Z M34 64 L50 30 L66 64Z'
];
const LOGO_SHAPE = [
  'M50 4 a46 46 0 1 0 0.1 0Z',
  'M31 4 h38 l27 27 v38 l-27 27 h-38 l-27 -27 v-38Z',
  'M50 4 L92 16 V48 C92 74 72 90 50 98 C28 90 8 74 8 48 V16Z',
  'M50 4 L90 27 V73 L50 96 L10 73 V27Z',
  'M50 2 L98 50 L50 98 L2 50Z',
  'M20 6 h60 a14 14 0 0 1 14 14 v60 a14 14 0 0 1 -14 14 h-60 a14 14 0 0 1 -14 -14 v-60 a14 14 0 0 1 14 -14Z',
  'M50 12 C90 12 98 34 98 50 C98 66 90 88 50 88 C10 88 2 66 2 50 C2 34 10 12 50 12Z',
  'M50 6 L96 92 H4Z',
  'M50 10 C70 10 80 20 98 16 C92 40 86 52 86 62 C86 82 70 96 50 96 C30 96 14 82 14 62 C14 52 8 40 2 16 C20 20 30 10 50 10Z',
  'M14 8 h72 l10 42 -10 42 h-72 l-10 -42Z',
  'M50 4 C76 4 96 22 96 50 C96 78 76 96 50 96 C24 96 4 78 4 50 C4 22 24 4 50 4Z M50 14 C30 14 14 28 14 50 C14 72 30 86 50 86 C70 86 86 72 86 50 C86 28 70 14 50 14Z',
  'M50 2 L62 14 L80 10 L84 28 L98 40 L88 54 L94 72 L76 78 L68 94 L50 86 L32 94 L24 78 L6 72 L12 54 L2 40 L16 28 L20 10 L38 14Z',
  'M8 30 L50 4 L92 30 L92 70 L50 96 L8 70Z',
  'M50 4 L60 36 L96 36 L68 58 L78 94 L50 72 L22 94 L32 58 L4 36 L40 36Z',
  'M10 20 Q50 0 90 20 L84 74 Q50 100 16 74Z',
  'M4 50 Q20 20 50 14 Q80 20 96 50 Q80 80 50 86 Q20 80 4 50Z'
];
function logoSVG(L, id = 'lg') {
  const c1 = `hsl(${L.h1},70%,55%)`, c1d = `hsl(${L.h1},70%,32%)`, c2 = `hsl(${L.h2},72%,58%)`, c2d = `hsl(${L.h2},70%,35%)`;
  return `<svg viewBox="-6 -6 112 112" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c2d}"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c1d}"/></linearGradient></defs>
<path d="${LOGO_SHAPE[L.shape % LOGO_SHAPE.length]}" fill="url(#${id}a)" fill-rule="evenodd" stroke="#0006" stroke-width="3"/>
<path d="${LOGO_SHAPE[L.shape % LOGO_SHAPE.length]}" fill="none" stroke="#fff6" stroke-width="2" transform="translate(9 9) scale(.82)"/>
<g transform="translate(16 16) scale(.68)"><path d="${LOGO_SYM[L.sym % LOGO_SYM.length]}" fill="url(#${id}b)" fill-rule="evenodd" stroke="${c1d}" stroke-width="2.5" stroke-linejoin="round"/></g></svg>`;
}

/* ---------- Symbole ---------- */
const GOLD = `<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset=".6" stop-color="#e59a1f"/><stop offset="1" stop-color="#a8600c"/></linearGradient></defs>`;
const ICONS = {
  globe:`<circle cx="50" cy="42" r="30" fill="url(#gold)"/><path d="M30 30 q10 -6 16 4 q-4 10 4 14 q-8 8 -2 16 M58 18 q8 10 -2 16 q10 6 14 -2" stroke="#a8600c" stroke-width="3" fill="none"/><path d="M50 72 v10 M30 90 h40 l-6 -8 h-28Z" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/>`,
  scroll:`<path d="M30 14 h40 a8 8 0 0 1 0 16 h-4 v52 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 0 -16 h4 v-52 a8 8 0 0 1 4 -8Z" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><path d="M40 36 h18 M40 46 h18 M40 56 h14" stroke="#a8600c" stroke-width="3"/>`,
  bag:`<path d="M38 26 q12 -14 24 0 l-6 6 q14 6 18 30 q2 26 -24 28 q-26 -2 -24 -28 q4 -24 18 -30Z" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><text x="50" y="72" text-anchor="middle" font-size="28" font-weight="700" fill="#a8600c">$</text>`,
  wheel:`<circle cx="50" cy="46" r="32" fill="none" stroke="url(#gold)" stroke-width="10"/><circle cx="50" cy="46" r="10" fill="url(#gold)"/><path d="M22 40 L42 44 M78 40 L58 44 M50 56 V78" stroke="url(#gold)" stroke-width="9"/>`,
  horn:`<path d="M18 40 h14 l40 -22 v56 l-40 -22 h-14Z" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><path d="M30 52 l6 24 h10 l-4 -24" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><ellipse cx="72" cy="46" rx="8" ry="28" fill="#e59a1f" stroke="#a8600c" stroke-width="2"/>`,
  phone:`<rect x="30" y="8" width="40" height="80" rx="7" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><rect x="35" y="16" width="30" height="58" rx="2" fill="#ffcd61"/><circle cx="50" cy="81" r="3" fill="#a8600c"/>`,
  case:`<rect x="14" y="30" width="72" height="54" rx="6" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><path d="M38 30 v-10 h24 v10" fill="none" stroke="#a8600c" stroke-width="5"/><rect x="44" y="50" width="12" height="10" fill="#a8600c"/><path d="M14 54 h72" stroke="#a8600c" stroke-width="2"/>`,
  bulb:`<path d="M50 10 a26 26 0 0 1 16 46 q-4 4 -4 12 h-24 q0 -8 -4 -12 a26 26 0 0 1 16 -46Z" fill="url(#gold)" stroke="#a8600c" stroke-width="2"/><path d="M38 72 h24 M40 80 h20 M44 88 h12" stroke="#a8600c" stroke-width="4"/>`,
  tri:`<path d="M50 18 L86 80 H14Z" fill="#fff"/>`,
  tri2:`<path d="M50 10 L80 46 H20Z M50 40 L84 86 H16Z" fill="#fff"/>`,
  dia:`<path d="M50 12 L86 50 L50 88 L14 50Z" fill="#fff"/>`,
  star:`<path d="M50 10 L60 38 L90 38 L66 56 L75 86 L50 68 L25 86 L34 56 L10 38 L40 38Z" fill="#fff"/>`,
  laurel:`<path d="M50 24 L56 40 L74 40 L60 50 L65 66 L50 56 L35 66 L40 50 L26 40 L44 40Z" fill="#fff"/><path d="M22 30 q-10 30 18 50 M78 30 q10 30 -18 50" stroke="#fff" stroke-width="7" fill="none" stroke-dasharray="8 4"/>`,
  bolt:`<path d="M30 20 L56 20 L46 46 L70 46 L36 90 L44 58 L24 58Z" fill="#fff"/>`,
  flag:`<path d="M20 20 h60 v60 h-60Z" fill="#fff"/><path d="M20 20 h15 v15 h-15Z M50 20 h15 v15 h-15Z M35 35 h15 v15 h-15Z M65 35 h15 v15 h-15Z M20 50 h15 v15 h-15Z M50 50 h15 v15 h-15Z M35 65 h15 v15 h-15Z M65 65 h15 v15 h-15Z" fill="#7a8bb5"/>`
};
const icon = (k, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 100 100">${GOLD}${ICONS[k] || ''}</svg>`;

/* ---------- Auto (Seitenansicht, parametrisch) ---------- */
function roundPath(pts, rad) {
  let d = '';
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const r = p1[2] != null ? p1[2] : rad;
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2);
    const k1 = Math.min(r, l1 / 2) / l1, k2 = Math.min(r, l2 / 2) / l2;
    const a = [p1[0] + v1[0] * k1, p1[1] + v1[1] * k1], b = [p1[0] + v2[0] * k2, p1[1] + v2[1] * k2];
    d += (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
  }
  return d + 'Z';
}
function carGeom(C) {
  const b = bodyOf(C), g = genOf(C), E = g.E, f = g.f, sh = Object.assign({}, b.shape, g.s);
  { const room = 0.84 - sh.trunk - sh.hood, pr = sh.rr + sh.rf; if (pr > room) { const k = Math.max(0.2, room) / pr; sh.rr *= k; sh.rf *= k; } }
  const mo = C.morph || {}, mv = k => clamp(mo[k] || 0, -10, 10);
  if (f.dim) sh.L = f.dim[0] / 6;
  sh.L *= 1 + mv('len') * 0.008; sh.hood *= 1 + mv('hood') * 0.012; sh.rr = Math.max(0, sh.rr + mv('roof') * 0.007); sh.cl *= 1 + mv('clear') * 0.05;
  const rim = (RIM_SIZES[C.rim] || RIM_SIZES[1])[0];
  const len = 540 * sh.L, x0 = 300 - len / 2, x1 = 300 + len / 2;
  const R = 29 + (rim - 14) * 1.5 + (b.cl > .6 ? 6 : 0);
  const G = 212, yb = G - R * 0.62 - sh.cl * 110;
  const H = (f.dim ? Math.max(40, f.dim[1] * 90 - R * 0.62 - sh.cl * 110) : 200 * sh.H) * (1 + mv('hgt') * 0.01), roof = yb - H;
  const ob = b.open ? 1.42 : 1;
  const bR = yb - H * Math.min(.8, ob * (sh.beltR != null ? sh.beltR : sh.belt)), bF = yb - H * Math.min(.8, ob * (sh.beltF != null ? sh.beltF : sh.belt));
  const beltAt = x => bR + (bF - bR) * (x - x0) / len;
  const nose = yb - H * Math.min(.78, sh.nose * ob), tail = yb - H * Math.min(.8, sh.tail * ob);
  const xws = x1 - len * sh.hood, xrf = xws - len * sh.rf, xtb = x0 + len * sh.trunk, xrr = xtb + len * sh.rr;
  const rad = f.rad != null ? f.rad : E.rad, arc = f.arc != null ? f.arc : E.arc;
  let wr = x0 + len * .2, wf = x1 - len * .19;
  if (b.id === 'transporter' || b.id === 'van') { wr = x0 + len * .17; wf = x1 - len * .14; }
  if (b.id === 'pickup') wf = x1 - len * .17;
  if (b.id === 'sport') { wr = x0 + len * .18; wf = x1 - len * .16; }
  if (b.id === 'gelaende' && g.i === 0) { wr = x0 + len * .19; wf = x1 - len * .2; }
  return {b, g, E, f, sh, len, x0, x1, R, G, yb, H, roof, bR, bF, beltAt, nose, tail, xws, xrf, xtb, xrr, rad, arc, wr, wf, rim};
}
function wheelSVG(cx, cy, R, style, chrome, ww) {
  const rr = R * 0.6; let spokes = '', disc = `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#rimg)"/>`;
  const p = (ang, r) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
  if (style === 0) spokes = `<circle cx="${cx}" cy="${cy}" r="${rr * .75}" fill="none" stroke="#8d939c" stroke-width="2"/>` + [0, 1, 2, 3, 4].map(i => `<circle cx="${(cx + Math.cos(i * 1.2566) * rr * .45).toFixed(1)}" cy="${(cy + Math.sin(i * 1.2566) * rr * .45).toFixed(1)}" r="2.4" fill="#5d636c"/>`).join('');
  else if (style === 6) { disc = `<circle cx="${cx}" cy="${cy}" r="${rr * 1.05}" fill="url(#chr)" stroke="#8a929c" stroke-width="1.5"/>`; spokes = `<circle cx="${cx}" cy="${cy}" r="${rr * .7}" fill="none" stroke="#9aa3ad" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${rr * .35}" fill="url(#chr)" stroke="#7b838d"/><circle cx="${cx - rr * .12}" cy="${cy - rr * .14}" r="${rr * .1}" fill="#fff" opacity=".8"/>`; }
  else if (style === 7) { disc = `<circle cx="${cx}" cy="${cy}" r="${rr * 1.02}" fill="#3a3f47"/>`; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; spokes += `<path d="M${p(a, rr * .3)}A${rr * .7} ${rr * .7} 0 0 1 ${p(a + .7, rr * .9)}" stroke="#8c949e" stroke-width="3" fill="none"/>`; } spokes += `<circle cx="${cx}" cy="${cy}" r="${rr * .22}" fill="#9aa2ac"/>`; }
  else { const n = [0, 18, 5, 10, 8, 12][style] || 5; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, w = style === 4 ? 0.28 : style === 1 ? 0.035 : 0.16;
      spokes += `<path d="M${p(a - w, rr * .25)}L${p(a - w * .5, rr * .95)}L${p(a + w * .5, rr * .95)}L${p(a + w, rr * .25)}Z" fill="#5f6670" opacity="${style === 1 ? .9 : .75}"/>`; } }
  const wwr = ww ? `<circle cx="${cx}" cy="${cy}" r="${R * .78}" fill="none" stroke="#f1f1ec" stroke-width="${R * .16}"/>` : '';
  return `<g><circle cx="${cx}" cy="${cy}" r="${R}" fill="#18191c"/><circle cx="${cx}" cy="${cy}" r="${R * .9}" fill="none" stroke="#2c2e33" stroke-width="2"/>${wwr}
${disc}${spokes}<circle cx="${cx}" cy="${cy}" r="${rr * .2}" fill="${chrome ? '#e8ecf1' : '#9aa1ab'}" stroke="#555" stroke-width="1"/></g>`;
}
function standSVG(x, y) { return `<path d="M${x - 16} ${y + 46} L${x - 6} ${y} H${x + 6} L${x + 16} ${y + 46}Z" fill="#f08a1c" stroke="#9c4f05" stroke-width="2"/><rect x="${x - 3}" y="${y - 8}" width="6" height="14" fill="#7d838c"/><path d="M${x - 9} ${y + 24} h18" stroke="#9c4f05" stroke-width="3"/>`; }

function carSVG(C, o = {}) {
  const K = carGeom(C), {b, g, E, f, len, x0, x1, R, G, yb, roof, bR, bF, beltAt, nose, tail, xws, xrf, xtb, xrr, rad, arc, wr, wf} = K;
  const col = o.raw ? {h:215, s:6, l:74} : C.color;
  const chrome = E.bump === 'chrome' && C.chrome !== 0;
  const id = 'c' + Math.random().toString(36).slice(2, 7);
  const open = b.open;
  /* Umriss */
  const pts = [[x0 + 10, yb], [x0, tail + 8]];
  if (f.fin) pts.push([x0 + 2, tail - f.fin, 3], [x0 + len * .2, Math.min(tail, beltAt(x0 + len * .2)) - 1, 30]);
  else pts.push([x0 + 3, tail, 6]);
  if (b.bed) pts.push([xtb - 4, bR], [xtb, bR - 2, 2], [xrr, roof], [xrf, roof], [xws, bF]);
  else if (open) pts.push([xws - 30, bF + 2], [xws, bF]);
  else {
    pts.push([xtb, Math.min(beltAt(xtb), tail) - 2]);
    const rl = Math.max(0, xrf - xrr), ra = rl > 40 ? Math.min(arc, rl * 0.07) : 0, rc = arc >= 3 ? Math.max(rad * 1.4, 70) : rad * 1.6;
    if (ra > 1) pts.push([xrr, roof, rc], [(xrr + xrf) / 2, roof - ra, 9999], [xrf, roof, rc]);
    else pts.push([xrr, roof, rc], [xrf, roof, rc]);
    pts.push([xws, bF]);
  }
  pts.push([x1 - 2, nose, 8], [x1, nose + 10], [x1 - 6, yb, 6]);
  const body = roundPath(pts, rad);
  /* Fenster */
  let win = '';
  const glass = `url(#${id}g)`;
  if (!open) {
    const rlen = Math.max(0, xrf - xrr), rT = roof + 7 + (rlen < 70 ? 9 : 0);
    const back = b.bed ? xtb + 4 : xtb + 6;
    const lx = (xa, ya, xb2, yb2, yy) => xa + (xb2 - xa) * (yy - ya) / (yb2 - ya);
    const rearTop = lx(back, beltAt(back), xrr, roof, rT) + 4, frontTop = lx(xws - 6, bF, xrf, roof, rT) - 3;
    const big = ['kombi', 'van', 'suv', 'cross', 'gelaende'].includes(b.id);
    let n = f.win || (f.six ? 3 : big ? 3 : (['coupe', 'sport', 'roadster', 'pickup'].includes(b.id) || seatsOf(C) <= 2) ? 1 : 2);
    if (b.id === 'klein' && n > 1 && g.i === 0) n = 1;
    const bl = back + 4, brt = xws - 8;
    const divs = Array.from({length:n - 1}, (_, k) => rearTop + (frontTop - rearTop) * (k + 1) / n);
    const pil = f.nopillar ? 1 : (E === ERAS.h00 || E === ERAS.s10 || E === ERAS.e20 ? 5 : 4);
    for (let i = 0; i < n; i++) {
      const L = i === 0 ? [bl, rearTop] : [divs[i - 1] + pil, divs[i - 1] + pil], Rr = i === n - 1 ? [brt, frontTop] : [divs[i] - pil, divs[i] - pil];
      win += `<path d="${roundPath([[L[0], beltAt(L[0]) - 3], [L[1], rT], [Rr[1], rT], [Rr[0], beltAt(Rr[0]) - 3]], E.glass)}" fill="${glass}"/>`;
    }
    win = `<g clip-path="url(#${id}w)">${win}</g>`;
    if (rlen > 70) win += `<path d="M${(rearTop + frontTop) / 2 - 18} ${rT + 3} L${(rearTop + frontTop) / 2 + 8} ${rT + 3} L${(rearTop + frontTop) / 2 - 12} ${beltAt((rearTop + frontTop) / 2) - 6}Z" fill="#ffffff16"/>`;
  } else {
    win = `<path d="M${xws - 2} ${bF} L${xws - 30} ${bF - 40}" stroke="${chrome ? '#d9dee5' : '#2b3442'}" stroke-width="5" stroke-linecap="round"/><path d="M${xws - 7} ${bF - 2} L${xws - 28} ${bF - 34}" stroke="#9fb4d0" stroke-width="3" opacity=".55"/>`;
    const sc = o.raw ? '#3a3f48' : '#2a2c31', sx = (xrr + xws) / 2;
    win += `<path d="M${sx - 10} ${bF + 2} l-4 -24 q1 -5 7 -4 l5 28Z" fill="${sc}"/>` + (seatsOf(C) > 2 ? `<path d="M${sx - 52} ${bR + 2} l-4 -20 q1 -5 7 -4 l5 24Z" fill="${sc}"/>` : '') + `<circle cx="${xws - 26}" cy="${bF - 12}" r="7" fill="none" stroke="#2a2c31" stroke-width="3"/>`;
    if (f.top) win += `<path d="M${xtb + 4} ${bR - 1} q4 -16 ${len * .06} -17 h${len * .07} q8 2 6 17Z" fill="#2c2a2a" stroke="#141313" stroke-width="2"/>`;
  }
  /* Dach in Zweitfarbe / Vinyl / Plane */
  let roofC = '';
  const topY = roof - arc - 6, beltTop = Math.min(bF, bR) - 2;
  if (!open && f.tone2) roofC = `<rect x="${x0}" y="${topY}" width="${len}" height="${beltTop - topY}" fill="${o.raw ? '#d9dde3' : hsl({h:(col.h + 20) % 360, s:Math.min(30, col.s), l:88})}" clip-path="url(#${id}k)"/>`;
  if (!open && f.vinyl) roofC = `<rect x="${x0}" y="${topY}" width="${len}" height="${roof - topY + 12}" fill="#25252a" clip-path="url(#${id}k)"/>`;
  if (!open && f.canvas) roofC = `<rect x="${x0}" y="${topY}" width="${len}" height="${beltTop - topY}" fill="#7a7552" clip-path="url(#${id}k)"/>`;
  /* Linien und Zierrat */
  const midY = x => beltAt(x) + (yb - beltAt(x)) * .45;
  let deco = '';
  if (E.strip === 'chrome') deco += `<path d="M${x0 + 12} ${midY(x0 + 12)} L${x1 - 14} ${midY(x1 - 14)}" stroke="${o.raw ? '#eef1f5' : '#e9edf2'}" stroke-width="2.2" opacity=".9"/>`;
  if (E.strip === 'rubber') deco += `<path d="M${x0 + 6} ${midY(x0) + 4} L${x1 - 6} ${midY(x1) + 4}" stroke="#202227" stroke-width="6"/>`;
  if (E.strip === 'cline') deco += `<path d="M${x1 - len * .12} ${beltAt(x1) + 10} L${x0 + len * .08} ${beltAt(x0) + 4}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="M${x1 - len * .1} ${beltAt(x1) + 12} L${x0 + len * .1} ${beltAt(x0) + 6}" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
  const two = !['coupe', 'sport', 'roadster', 'pickup', 'cabrio'].includes(b.id) && seatsOf(C) > 2;
  const dF = xws - 4, d1 = (xrr + xrf) / 2 + 2, dR = Math.max(xtb + 8, xrr - 10);
  deco += `<path d="M${dF} ${bF - 2} L${dF + 2} ${yb - 8} M${d1} ${beltAt(d1) - 2} L${d1} ${yb - 8}${two ? ` M${dR} ${beltAt(dR) - 2} L${dR + 6} ${yb - 8}` : ''}" stroke="#0005" stroke-width="1.6" fill="none"/>`;
  const hc = E === ERAS.e20 ? '' : (chrome ? '#e2e6ec' : hsl(col, -18));
  if (hc) { deco += `<rect x="${d1 + 14}" y="${beltAt(d1) + 9}" width="16" height="3.5" rx="1.5" fill="${hc}"/>`; if (two) deco += `<rect x="${dR + 16}" y="${beltAt(dR) + 9}" width="16" height="3.5" rx="1.5" fill="${hc}"/>`; }
  if (!open && ['r90', 'h00', 's10', 'e20'].includes(g.era)) deco += `<path d="M${xws - 6} ${bF - 2} l-10 -8 h-8 v7Z" fill="${hsl(col, -10)}" stroke="#0006"/>`;
  /* Scheinwerfer */
  const lt = f.popup ? 'popup' : E.lights;
  let head = '';
  if (lt === 'round') head = `<circle cx="${x1 - 6}" cy="${nose + 15}" r="8.5" fill="#fff8d0" stroke="${chrome ? '#e8ecf1' : '#666'}" stroke-width="3"/>`;
  if (lt === 'dual') head = `<circle cx="${x1 - 6}" cy="${nose + 13}" r="7" fill="#fff8d0" stroke="#e8ecf1" stroke-width="2.5"/><path d="M${x1 - 16} ${nose + 6} q10 -6 16 2" stroke="${hsl(col, -15)}" stroke-width="4" fill="none"/>`;
  if (lt === 'rect') head = `<rect x="${x1 - 13}" y="${nose + 5}" width="12" height="13" rx="2" fill="#f4f1dc" stroke="${chrome ? '#e8ecf1' : '#555'}" stroke-width="2"/>`;
  if (lt === 'wide') head = `<rect x="${x1 - 26}" y="${nose + 4}" width="25" height="10" rx="1" fill="#eaf2ff" stroke="#222" stroke-width="2"/><rect x="${x1 - 10}" y="${nose + 16}" width="9" height="5" fill="#f0a020"/>`;
  if (lt === 'oval') head = `<path d="M${x1 - 34} ${nose + 4} Q${x1 - 10} ${nose + 1} ${x1 - 2} ${nose + 8} Q${x1 - 8} ${nose + 16} ${x1 - 32} ${nose + 12}Z" fill="#eaf2ff" stroke="#3c4452" stroke-width="1.5"/>`;
  if (lt === 'swept') head = `<path d="M${x1 - 52} ${nose + 1} Q${x1 - 20} ${nose - 1} ${x1 - 2} ${nose + 7} L${x1 - 4} ${nose + 13} Q${x1 - 26} ${nose + 12} ${x1 - 50} ${nose + 6}Z" fill="#eaf2ff" stroke="#3c4452" stroke-width="1.5"/><circle cx="${x1 - 14}" cy="${nose + 7}" r="3" fill="#fff"/>`;
  if (lt === 'led') head = `<path d="M${x1 - 48} ${nose + 3} Q${x1 - 20} ${nose + 1} ${x1 - 2} ${nose + 7} L${x1 - 3} ${nose + 11} Q${x1 - 24} ${nose + 9} ${x1 - 46} ${nose + 7}Z" fill="#1d2430"/><path d="M${x1 - 44} ${nose + 4} Q${x1 - 20} ${nose + 2} ${x1 - 4} ${nose + 7}" stroke="#dff1ff" stroke-width="2.2" fill="none"/>`;
  if (lt === 'bar') head = `<path d="M${x1 - 40} ${nose + 3} Q${x1 - 14} ${nose + 2} ${x1 - 1} ${nose + 6}" stroke="#e6f5ff" stroke-width="2.6" fill="none"/>`;
  if (lt === 'popup') head = `<rect x="${x1 - 40}" y="${nose - 3}" width="28" height="3" rx="1" fill="${hsl(col, -25)}"/><rect x="${x1 - 6}" y="${nose + 8}" width="5" height="4" fill="#f0a020"/>`;
  /* Rückleuchten */
  let taillt = '';
  if (g.era === 'p50') taillt = `<rect x="${x0}" y="${tail + 6}" width="5" height="10" rx="2.5" fill="#d62020" stroke="#e8ecf1" stroke-width="1.5"/>`;
  else if (f.fin) taillt = `<path d="M${x0 + 2} ${tail - f.fin + 4} l6 2 l-1 10 l-6 -1Z" fill="#d62020"/>`;
  else if (g.era === 'b70') taillt = `<rect x="${x0 - 1}" y="${tail + 6}" width="6" height="14" fill="#d62020" stroke="${chrome ? '#e8ecf1' : '#333'}" stroke-width="1.5"/>`;
  else if (g.era === 'w80') taillt = `<rect x="${x0 - 1}" y="${tail + 3}" width="8" height="13" fill="#c81e1e"/><rect x="${x0 - 1}" y="${tail + 9}" width="8" height="2" fill="#222"/>`;
  else if (g.era === 'e20') taillt = `<path d="M${x0 + 1} ${tail + 4} L${x0 + 34} ${tail + 5}" stroke="#ff2a2a" stroke-width="3"/>`;
  else if (g.era === 's10') taillt = `<path d="M${x0 + 2} ${tail + 4} Q${x0 + 16} ${tail + 2} ${x0 + 30} ${tail + 6}" stroke="#ff3030" stroke-width="3" fill="none"/>`;
  else taillt = `<path d="M${x0} ${tail + 3} Q${x0 + 14} ${tail + 2} ${x0 + 20} ${tail + 8} L${x0 + 2} ${tail + 15}Z" fill="#d62020"/>`;
  /* Stoßstangen */
  let bump = '';
  if (E.bump === 'chrome') bump = `<rect x="${x0 - 7}" y="${yb - 17}" width="${g.era === 'f60' ? 30 : 24}" height="9" rx="4" fill="${chrome ? 'url(#chr)' : hsl(col, -12)}"/><rect x="${x1 - (g.era === 'f60' ? 24 : 18)}" y="${yb - 17}" width="${g.era === 'f60' ? 30 : 24}" height="9" rx="4" fill="${chrome ? 'url(#chr)' : hsl(col, -12)}"/>`;
  else if (E.bump === 'black') bump = `<rect x="${x0 - 8}" y="${yb - 19}" width="30" height="12" rx="2" fill="#1d1f24"/><rect x="${x1 - 22}" y="${yb - 19}" width="30" height="12" rx="2" fill="#1d1f24"/><path d="M${x0 - 8} ${yb - 18} h30 M${x1 - 22} ${yb - 18} h30" stroke="#444a54" stroke-width="1.5"/>`;
  else bump = `<path d="M${x1 - 40} ${yb - 3} H${x1 - 6}" stroke="#14161a" stroke-width="4"/><path d="M${x0 + 6} ${yb - 3} H${x0 + 40}" stroke="#14161a" stroke-width="4"/>`;
  const sill = E.bump === 'chrome' ? `<path d="M${wr + R + 6} ${yb - 3} L${wf - R - 6} ${yb - 3}" stroke="#dfe3e8" stroke-width="3"/>` : `<path d="M${wr + R + 6} ${yb - 3} L${wf - R - 6} ${yb - 3}" stroke="#0004" stroke-width="3"/>`;
  const arch = x => `<circle cx="${x}" cy="${G - R}" r="${R + 6}" fill="#0b0c10"/>`;
  let extra = '';
  if (C.spoiler === 2 || C.spoiler === 3 || f.wing) extra += `<path d="M${x0 + 6} ${tail - 2} l2 -14 h${len * .12} l2 14" stroke="#20242c" stroke-width="5" fill="none"/>`;
  else if (C.spoiler === 1) extra += `<path d="M${x0 + 2} ${tail} q12 -8 30 -3" stroke="${hsl(col, -10)}" stroke-width="5" fill="none"/>`;
  if (f.spare) extra += `<circle cx="${x0 - 7}" cy="${(yb + bR) / 2 - 4}" r="${R * .72}" fill="#18191c"/><circle cx="${x0 - 7}" cy="${(yb + bR) / 2 - 4}" r="${R * .45}" fill="${hsl(col, -15)}"/>`;
  if (b.bed) extra += `<path d="M${x0 + 8} ${bR + 4} H${xtb - 8}" stroke="#0006" stroke-width="5"/>`;
  const clad = f.clad ? `<g clip-path="url(#${id}k)"><rect x="${x0}" y="${yb - 12}" width="${len}" height="14" fill="#1b1e23"/></g>` + [wr, wf].map(x => `<path d="M${x - R - 7} ${yb - 1} A${R + 7} ${R + 7} 0 0 1 ${x + R + 7} ${yb - 1}" stroke="#1b1e23" stroke-width="5" fill="none"/>`).join('') : '';
  const flare = f.flare ? [wr, wf].map(x => `<path d="M${x - R - 9} ${yb + 1} A${R + 9} ${R + 9} 0 0 1 ${x + R + 9} ${yb + 1}" stroke="#23262c" stroke-width="7" fill="none"/>`).join('') : '';
  let interior = '';
  if (o.interior) {
    const ic = C.icolor || {h:28, s:45, l:42}, seat = (x, s = 1) => `<path d="M${x} ${yb - 30} l${-6 * s} -50 q2 -6 8 -2 l${6 * s} 46 h34 q8 0 6 10 l-4 4 h-40Z" fill="${hsl(ic)}" stroke="${hsl(ic, -15)}" stroke-width="2"/>`;
    interior = seat(d1 + 8) + (two ? seat(xrr + 6) : '');
  }
  let eng = '';
  if (o.engine) eng = `<g opacity=".9" transform="translate(${x1 - len * .22} ${yb - 52}) scale(.42)">${engineArt(o.engine.E, 6, true)}</g>`;
  const ww = C.ww && ERAS[g.era].ww !== undefined ? C.ww : 0;
  const wheels = o.wheels ? wheelSVG(wr, G - R, R, C.rimStyle || 0, chrome, ww) + wheelSVG(wf, G - R, R, C.rimStyle || 0, chrome, ww) : standSVG(wr, yb - 4) + standSVG(wf, yb - 4);
  const skirt = f.skirt && o.wheels ? `<rect x="${wr - R - 8}" y="${G - 2 * R - 10}" width="${2 * R + 16}" height="${R + 6}" fill="url(#${id}p)" clip-path="url(#${id}k)"/><path d="M${wr - R - 4} ${G - R + 2} H${wr + R + 4}" stroke="${chrome ? '#e8ecf1' : '#0005'}" stroke-width="2.5"/>` : '';
  const op = o.ghost ? 0.38 : 1;
  return `<svg viewBox="0 0 600 240" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hsl(col, 22)}"/><stop offset=".45" stop-color="${hsl(col)}"/><stop offset="1" stop-color="${hsl(col, -22)}"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.era === 'p50' || g.era === 'f60' ? '#3c5372' : '#2b3a4f'}"/><stop offset="1" stop-color="#1a2230"/></linearGradient>
<radialGradient id="rimg"><stop offset="0" stop-color="#e9edf2"/><stop offset="1" stop-color="#8c939d"/></radialGradient>
<linearGradient id="chr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#aab1bb"/><stop offset="1" stop-color="#eef1f5"/></linearGradient>
<clipPath id="${id}k"><path d="${body}"/></clipPath><clipPath id="${id}w"><path d="${body}" transform="translate(0 6)"/></clipPath></defs>
<ellipse cx="300" cy="${G + 2}" rx="${len * .52}" ry="9" fill="#000" opacity=".45"/>
${o.wheels ? '' : wheels}
<g opacity="${op}">${f.spare ? extra.match(/<circle[^>]*>\s*<circle[^>]*>/)?.[0] || '' : ''}<path d="${body}" fill="url(#${id}p)" stroke="${hsl(col, -35)}" stroke-width="2"/>${roofC}
<g clip-path="url(#${id}k)">${arch(wr)}${arch(wf)}<path d="M${x0} ${beltAt(x0) + 4} L${x1} ${beltAt(x1) + 4}" stroke="#fff" stroke-opacity=".22" stroke-width="2"/></g>
${win}${deco}${clad}${flare}${sill}${bump}${head}${taillt}${f.spare ? extra.replace(/<circle[^>]*>\s*<circle[^>]*>/, '') : extra}</g>${interior}${eng}
${o.wheels ? wheels + skirt : ''}</svg>`;
}

/* ---------- Motor ---------- */
function engineArt(E, stage = 9, bare = false) {
  if (E.kind === 'ev') {
    const s = `<rect x="40" y="40" width="160" height="110" rx="50" fill="#9aa3ae" stroke="#4a515b" stroke-width="4"/><rect x="200" y="78" width="40" height="34" fill="#6e7681"/><path d="M110 60 L96 98 H118 L104 132" stroke="#f5c518" stroke-width="8" fill="none"/><rect x="20" y="160" width="220" height="30" rx="6" fill="#2b6fd6"/>`;
    return bare ? s : `<svg viewBox="0 0 260 210">${s}</svg>`;
  }
  const L = OPT.layout[E.layout], cyl = cylCount(E);
  const vee = L.k === 'V', box = L.k === 'B';
  const per = vee ? cyl / 2 : box ? cyl / 2 : cyl;
  const w = 150 + per * 18, x = 130 - w / 2;
  let s = `<defs><linearGradient id="eb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced6"/><stop offset="1" stop-color="#7e858f"/></linearGradient>
<linearGradient id="ebA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e6ea"/><stop offset="1" stop-color="#a5acb5"/></linearGradient></defs>`;
  const blk = E.block ? 'url(#ebA)' : 'url(#eb)';
  s += `<rect x="${x}" y="86" width="${w}" height="74" rx="6" fill="${blk}" stroke="#3b4048" stroke-width="3"/>`;
  s += `<path d="M${x + 14} 160 h${w - 28} l-10 30 h${-(w - 48)}Z" fill="#6a717b" stroke="#3b4048" stroke-width="3"/>`;
  for (let i = 0; i < per; i++) s += `<circle cx="${x + 26 + i * (w - 52) / Math.max(1, per - 1)}" cy="122" r="7" fill="#5b616b" stroke="#2c3036" stroke-width="2"/>`;
  s += `<rect x="${x - 22}" y="104" width="26" height="48" rx="10" fill="#555b64" stroke="#2c3036" stroke-width="3"/><circle cx="${x - 10}" cy="128" r="12" fill="#3a3f46"/>`;
  if (stage >= 1) {
    if (vee) s += `<path d="M${x + 4} 86 L${x - 8} 52 H${x + w / 2 - 6} L${x + w / 2 - 6} 86Z M${x + w - 4} 86 L${x + w + 8} 52 H${x + w / 2 + 6} L${x + w / 2 + 6} 86Z" fill="#8e959f" stroke="#3b4048" stroke-width="3"/>`;
    else s += `<rect x="${x + 4}" y="60" width="${w - 8}" height="28" rx="4" fill="#8e959f" stroke="#3b4048" stroke-width="3"/>`;
    if (stage < 3) for (let i = 0; i < per; i++) s += `<circle cx="${x + 26 + i * (w - 52) / Math.max(1, per - 1)}" cy="${vee ? 70 : 74}" r="9" fill="#2d3238" stroke="#15181b" stroke-width="2"/>`;
  }
  if (stage >= 3) {
    s += `<rect x="${x + 10}" y="${vee ? 36 : 44}" width="${w - 20}" height="20" rx="8" fill="#4b5059" stroke="#22262b" stroke-width="3"/>`;
    s += `<rect x="${x + w / 2 - 34}" y="${vee ? 22 : 30}" width="68" height="16" rx="3" fill="#b89a56" stroke="#6f5a2b" stroke-width="2"/>`;
  }
  if (stage >= 4 && E.turbo) s += `<circle cx="${x + w + 18}" cy="110" r="22" fill="#9aa1ab" stroke="#3b4048" stroke-width="3"/><circle cx="${x + w + 18}" cy="110" r="9" fill="#5b616b"/><path d="M${x + w + 18} 88 Q${x + w + 18} 52 ${x + w - 20} 52" stroke="#9aa1ab" stroke-width="12" fill="none"/>`;
  if (stage >= 5) s += `<path d="M${x + 20} 128 Q${x + w / 2} 150 ${x + w - 10} 128 L${x + w + (E.turbo ? 0 : 20)} 132" stroke="#8b6f5c" stroke-width="9" fill="none" opacity=".95"/>`;
  return bare ? s : `<svg viewBox="0 0 260 210" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* ---------- Drehzahlmesser ---------- */
function gaugeSVG(rpm, lim, boost) {
  const max = Math.max(8000, Math.ceil((lim + 1000) / 1000) * 1000);
  const ang = v => -225 + 270 * v / max;
  const pt = (a, r) => [130 + r * Math.cos(a * Math.PI / 180), 130 + r * Math.sin(a * Math.PI / 180)];
  let ticks = '';
  for (let v = 0; v <= max; v += 1000) { const [a1, b1] = pt(ang(v), 92), [a2, b2] = pt(ang(v), 108), [tx, ty] = pt(ang(v), 76); ticks += `<line x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" stroke="#cfd8ea" stroke-width="3"/><text x="${tx}" y="${ty + 5}" fill="#cfd8ea" font-size="14" text-anchor="middle">${v / 1000}</text>`; }
  const [rx1, ry1] = pt(ang(lim), 104), [rx2, ry2] = pt(ang(max), 104);
  const red = `<path d="M${rx1} ${ry1} A104 104 0 ${ang(max) - ang(lim) > 180 ? 1 : 0} 1 ${rx2} ${ry2}" stroke="#ff3b2f" stroke-width="10" fill="none"/>`;
  const [nx, ny] = pt(ang(rpm), 96);
  const bA = -200 + 220 * clamp(boost, 0, 1), [bx, by] = [62 + 40 * Math.cos(bA * Math.PI / 180), 0];
  return `<svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="122" fill="#0c1834" stroke="#3a5285" stroke-width="3"/><circle cx="130" cy="130" r="114" fill="none" stroke="#1c2c55" stroke-width="2"/>${red}${ticks}
<line x1="130" y1="130" x2="${nx}" y2="${ny}" stroke="#f2f5fa" stroke-width="5" stroke-linecap="round"/><circle cx="130" cy="130" r="10" fill="#f2f5fa"/>
<text x="130" y="186" fill="#cfd8ea" font-size="13" text-anchor="middle">U/Min</text><text x="130" y="210" fill="#fff" font-size="22" font-weight="600" text-anchor="middle">${Math.round(rpm)}</text></svg>`;
}

/* ---------- Weltkarte ---------- */
const CONTINENTS = [
  [[5,10],[14,6],[28,5],[36,8],[33,13],[30,17],[27,22],[25,27],[23,31],[20,34],[17,31],[14,25],[9,20],[5,15]],
  [[34,3],[42,2],[41,8],[36,9]],
  [[24,35],[30,35],[35,40],[34,46],[30,52],[27,58],[25,53],[24,45],[22,39]],
  [[45,13],[49,9],[56,9],[59,13],[57,18],[53,20],[49,21],[45,20],[44,16]],
  [[44,25],[52,23],[57,26],[60,33],[57,41],[53,48],[50,49],[48,41],[45,34],[42,29]],
  [[57,9],[70,5],[85,6],[94,11],[91,17],[85,22],[80,28],[76,32],[71,30],[66,27],[61,25],[58,20],[60,14]],
  [[56,24],[62,25],[64,30],[60,33],[56,28]],
  [[66,27],[72,28],[70,36],[67,31]],
  [[78,34],[86,34],[91,37],[82,38]],
  [[78,43],[86,40],[92,43],[91,51],[85,53],[79,50]],
  [[89,17],[92,15],[93,21],[90,22]]
];
function worldSVG() {
  return `<svg class="w" viewBox="0 0 100 60" preserveAspectRatio="none">${CONTINENTS.map(c => `<path d="${roundPath(c, 1.5)}" fill="#ffffff" fill-opacity=".16" stroke="#ffffff" stroke-opacity=".12" stroke-width=".2"/>`).join('')}
${Array.from({length: 9}, (_, i) => `<path d="M0 ${i * 7.5} H100" stroke="#fff" stroke-opacity=".04" stroke-width=".15"/>`).join('')}</svg>`;
}
function regionPic(r) {
  const [a, c] = r.sky;
  let deco = '';
  if (r.id === 'eu') deco = '<path d="M250 98 h18 v-14 l9 -9 9 9 v14 h10 v-30 l6 -14 6 14 v30 h16 v-12 h22 v12Z" fill="#c8603c"/><path d="M276 70 l9 -10 9 10" fill="#8a3a22"/>';
  if (r.id === 'na' || r.id === 'as') deco = '<path d="M240 100 v-50 h16 v50 M262 100 v-70 h18 v70 M286 100 v-40 h14 v40 M306 100 v-58 h16 v58" fill="#33475e"/>';
  if (r.id === 'me' || r.id === 'af') deco = '<path d="M0 110 Q80 80 160 110 T340 106 V150 H0Z" fill="#e0b26a"/>';
  if (r.id === 'vu') deco = '<path d="M250 100 v-26 h40 v26 M262 74 q8 -22 16 0" fill="#7a8ca0"/><circle cx="270" cy="50" r="6" fill="#d9b24a"/>';
  if (r.id === 'au') deco = '<path d="M250 104 q20 -40 60 -8 q20 -16 30 8Z" fill="#a94e24"/>';
  if (r.id === 'lat') deco = '<path d="M220 110 l30 -40 30 40Z M260 110 l22 -28 22 28Z" fill="#3e7a3a"/>';
  return `<svg viewBox="0 0 340 150" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk${r.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
<rect width="340" height="150" fill="url(#sk${r.id})"/><circle cx="70" cy="40" r="18" fill="#fff4c4" opacity=".9"/>
<path d="M0 100 Q60 70 120 96 T240 92 T340 98 V150 H0Z" fill="${r.land}"/>${deco}
<path d="M140 150 Q170 112 200 100 L208 100 Q186 116 176 150Z" fill="#cbb79a"/><path d="M0 120 Q90 104 170 124 T340 118 V150 H0Z" fill="${r.land}" opacity=".8"/></svg>`;
}
/* ---------- Echte Landesflaggen (vereinfacht, maßstabsgetreu) ---------- */
function starPts(cx, cy, R, n = 5, ir = 0.4) {
  let p = '';
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? R * ir : R, a = -Math.PI / 2 + i * Math.PI / n; p += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2); }
  return p + 'Z';
}
function unionJack(w, h) {
  return `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 60 30" preserveAspectRatio="none"><clipPath id="ujc"><rect width="60" height="30"/></clipPath><g clip-path="url(#ujc)"><rect width="60" height="30" fill="#012169"/>
<path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/>
<path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#C8102E" stroke-width="6"/></g></svg>`;
}
const FLAGS = {
  de:{vb:'0 0 50 30', b:'<rect width="50" height="10" fill="#000"/><rect y="10" width="50" height="10" fill="#DD0000"/><rect y="20" width="50" height="10" fill="#FFCE00"/>'},
  it:{vb:'0 0 45 30', b:'<rect width="15" height="30" fill="#009246"/><rect x="15" width="15" height="30" fill="#fff"/><rect x="30" width="15" height="30" fill="#CE2B37"/>'},
  mx:{vb:'0 0 56 32', b:'<rect width="18.67" height="32" fill="#006847"/><rect x="18.67" width="18.66" height="32" fill="#fff"/><rect x="37.33" width="18.67" height="32" fill="#CE1126"/>'
    + '<path d="M22.5 20.5 Q28 26.5 33.5 20.5" stroke="#3b7d3a" stroke-width="1.3" fill="none"/><path d="M24 22.2 h8" stroke="#2a6fb0" stroke-width="1"/>'
    + '<path d="M25 20 q-1.5 -4 1 -7 q1.8 -1.6 3.6 -.4 q2.6 1.8 1.4 5.6 l-1 2.2Z" fill="#7a4a1f" stroke="#4d2c0f" stroke-width=".4"/><path d="M26 14 l-1.8 -2.2 2.4 .4Z" fill="#7a4a1f"/><circle cx="26.6" cy="12.6" r="1.3" fill="#6b4220"/><path d="M27 12.4 l1.4 .3 -1.2 .6Z" fill="#e0a020"/><path d="M29 17 q3 -1 4 -4" stroke="#2f7d3a" stroke-width=".9" fill="none"/><path d="M26 20.4 h5" stroke="#5a8a3a" stroke-width="1"/>'},
  br:{vb:'0 0 70 49', b:'<rect width="70" height="49" fill="#009C3B"/><path d="M35 4.25 L65.75 24.5 L35 44.75 L4.25 24.5Z" fill="#FFDF00"/><circle cx="35" cy="24.5" r="10.5" fill="#002776"/>'
    + '<path d="M24.7 22.6 Q35 19.4 45.3 26.3 L45 28.2 Q35 21.6 24.6 24.6Z" fill="#fff"/>' + [[30,28],[33,30.5],[37,29.5],[40,31],[35,32.5],[31,31.5],[38,27],[29,25.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`).join('')},
  us:{vb:'0 0 76 40', b:Array.from({length:13}, (_, i) => `<rect y="${(i * 40 / 13).toFixed(3)}" width="76" height="${(40 / 13).toFixed(3)}" fill="${i % 2 ? '#fff' : '#B22234'}"/>`).join('') + '<rect width="30.4" height="21.54" fill="#3C3B6E"/>'
    + (() => { let st = ''; for (let r = 0; r < 9; r++) { const n = r % 2 ? 5 : 6; for (let c = 0; c < n; c++) { const x = 30.4 / 12 * (r % 2 ? 2 + c * 2 : 1 + c * 2), y = 21.54 / 10 * (r + 1); st += `<path d="${starPts(x, y, 0.95)}" fill="#fff"/>`; } } return st; })()},
  jp:{vb:'0 0 45 30', b:'<rect width="45" height="30" fill="#fff"/><circle cx="22.5" cy="15" r="9" fill="#BC002D"/>'},
  ru:{vb:'0 0 45 30', b:'<rect width="45" height="10" fill="#fff"/><rect y="10" width="45" height="10" fill="#0039A6"/><rect y="20" width="45" height="10" fill="#D52B1E"/>'},
  ae:{vb:'0 0 60 30', b:'<rect width="60" height="10" fill="#00732F"/><rect y="10" width="60" height="10" fill="#fff"/><rect y="20" width="60" height="10" fill="#000"/><rect width="15" height="30" fill="#FF0000"/>'},
  za:{vb:'0 0 60 40', b:'<rect width="60" height="20" fill="#E03C31"/><rect y="20" width="60" height="20" fill="#001489"/>'
    + '<path d="M-1 -1 L24 20 L-1 41 M24 20 H61" stroke="#fff" stroke-width="13.3" fill="none" stroke-linejoin="miter"/><path d="M-1 -1 L24 20 L-1 41 M24 20 H61" stroke="#007749" stroke-width="8" fill="none"/>'
    + '<path d="M0 5 L17.6 20 L0 35Z" fill="#FFB81C"/><path d="M0 8.4 L13.6 20 L0 31.6Z" fill="#000"/>'},
  tr:{vb:'0 0 60 40', b:'<rect width="60" height="40" fill="#E30A17"/><circle cx="22.5" cy="20" r="10" fill="#fff"/><circle cx="25" cy="20" r="8" fill="#E30A17"/>' + `<path d="${starPts(35.2, 20, 5, 5, .38)}" fill="#fff" transform="rotate(-90 35.2 20)"/>`},
  gb:{vb:'0 0 60 30', b:unionJack(60, 30)},
  fr:{vb:'0 0 45 30', b:'<rect width="15" height="30" fill="#000091"/><rect x="15" width="15" height="30" fill="#fff"/><rect x="30" width="15" height="30" fill="#E1000F"/>'},
  es:{vb:'0 0 45 30', b:'<rect width="45" height="30" fill="#AA151B"/><rect y="7.5" width="45" height="15" fill="#F1BF00"/>'},
  cn:{vb:'0 0 30 20', b:'<rect width="30" height="20" fill="#EE1C25"/>' + `<path d="${starPts(5, 5, 3)}" fill="#FFFF00"/>` + [[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => `<path d="${starPts(x, y, 1)}" fill="#FFFF00"/>`).join('')},
  au:{vb:'0 0 60 30', b:'<rect width="60" height="30" fill="#012169"/>' + unionJack(30, 15) + `<path d="${starPts(15, 22.5, 4.2, 7, .45)}" fill="#fff"/>`
    + [[45, 25.2, 2.1], [37.5, 13.6, 2.1], [45, 5.4, 2.1], [51.5, 11.6, 2.1]].map(([x, y, r]) => `<path d="${starPts(x, y, r, 7, .45)}" fill="#fff"/>`).join('') + `<path d="${starPts(47.6, 15.6, 1.1, 5, .45)}" fill="#fff"/>`}
};
function flagSVG(code, cls = '') {
  const f = FLAGS[code] || FLAGS.de;
  return `<svg class="flag ${cls}" viewBox="${f.vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${f.b}</svg>`;
}
function cityPic(h) { return `<div class="flagbox">${flagSVG(h.fl)}</div>`; }

/* ---------- Büro (isometrisch) ---------- */
function officeSVG(working) {
  return `<svg viewBox="0 0 520 380" xmlns="http://www.w3.org/2000/svg">
<path d="M260 40 L470 150 L470 300 L260 190Z" fill="#2c2c34"/><path d="M260 40 L50 150 L50 300 L260 190Z" fill="#3a3a44"/>
<path d="M260 190 L470 300 L260 380 L50 300Z" fill="#7a5a3a"/>
${Array.from({length: 8}, (_, i) => `<path d="M${50 + i * 26} ${300 - i * 13.5} L${260 + i * 26} ${380 - i * 13.5 - 0}" stroke="#5f4329" stroke-width="1.5" opacity=".6"/>`).join('')}
<path d="M330 120 L440 177 L440 240 L330 183Z" fill="#9fb8d8" opacity=".75"/><path d="M330 120 L440 177 L440 190 L330 133Z" fill="#555c66"/>
<path d="M90 160 L170 118 L170 170 L90 212Z" fill="#d9d2bf"/><path d="M100 168 l20 -10 v14 l-20 10Z M128 152 l24 -12 v20 l-24 12Z" fill="#a33"/>
<path d="M190 100 L240 74 L240 200 L190 226Z" fill="#5a3a22"/><path d="M190 130 L240 104 M190 160 L240 134 M190 190 L240 164" stroke="#3a2412" stroke-width="4"/>
<circle cx="205" cy="118" r="7" fill="#e5b33a"/><rect x="214" y="138" width="16" height="12" fill="#ddd"/><circle cx="222" cy="176" r="8" fill="#3d7f4d"/>
<path d="M200 280 L300 230 L370 266 L270 316Z" fill="#4a2c18"/><path d="M200 280 L270 316 L270 336 L200 300Z M270 316 L370 266 L370 286 L270 336Z" fill="#33200f"/>
<rect x="286" y="244" width="28" height="16" fill="#f1f1f1" transform="skewY(-26) translate(0 140)"/>
<path d="M230 226 q14 -18 30 -2 l4 40 -38 0Z" fill="#1b1b1f"/><circle cx="246" cy="218" r="12" fill="#c98f6a"/><path d="M234 214 q12 -14 24 0" fill="#2a1c14"/>
<path d="M236 232 h22 l8 26 h-36Z" fill="#e8eef6"/><path d="M246 232 l3 20 3 -20" fill="#b33"/>
<path d="M258 246 l28 4" stroke="#c98f6a" stroke-width="6" stroke-linecap="round"><animate attributeName="d" values="M258 246 l28 4;M258 246 l26 0;M258 246 l28 4" dur="${working ? 1.2 : 3}s" repeatCount="indefinite"/></path>
<path d="M110 300 q-10 -40 10 -60 q10 30 -4 60Z M122 300 q4 -40 30 -50 q-6 34 -24 52Z" fill="#3d7f4d"/><path d="M104 300 h30 l-4 20 h-22Z" fill="#8a5a3a"/>
<ellipse cx="400" cy="222" rx="18" ry="22" fill="#e9e5d6" stroke="#777" stroke-width="3"/><path d="M400 222 l0 -12 M400 222 l8 4" stroke="#333" stroke-width="2"/>
<path d="M80 240 l26 -13 v40 l-26 13Z" fill="#7aa7d6" opacity=".7"/><rect x="78" y="280" width="30" height="10" fill="#444"/></svg>`;
}
function heroSVG() {
  const C = Object.assign(newCar({y: 1995}), {body: 'limo', year: 1995, color: {h: 210, s: 6, l: 70}, chrome: 0});
  return `<svg viewBox="0 0 600 300"><g transform="translate(0 50)">${carSVG(C, {raw: 1}).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
<path d="M410 0 v120" stroke="#3a4050" stroke-width="10"/><path d="M420 0 v120" stroke="#2b3040" stroke-width="5"/>
<path d="M398 120 h36 l-6 24 h-24Z" fill="#f2c230" stroke="#8a6a00" stroke-width="2"/><path d="M400 124 l10 18 M412 124 l10 18 M424 124 l6 10" stroke="#222" stroke-width="5"/>
<g transform="translate(372 140) scale(.42)">${engineArt(newEngine(), 1, true)}</g></svg>`;
}

/* ---------- Bediensymbole (v0.13): eigenes Strich-Set auf 24er-Raster ---------- */
const LI = {
  home:'M4 11 12 4l8 7M6 9.6V20h12V9.6M10 20v-5.5h4V20', plus:'M12 5v14M5 12h14', minus:'M5 12h14', check:'M5 12.6 9.6 17 19 7.4', x:'M6 6l12 12M18 6 6 18',
  left:'M14.5 5.5 8 12l6.5 6.5', right:'M9.5 5.5 16 12l-6.5 6.5', down:'M5.5 9.5 12 16l6.5-6.5',
  car:'M4.8 16.4H3.4v-3.6c0-.6.4-1.1 1-1.2l1.5-.4 2-3.6c.2-.4.6-.6 1-.6h5.6c.5 0 1 .2 1.3.6l2.6 3.6 1.4.4c.5.2.8.6.8 1.1v3.7h-1.4M9.4 16.4h5.2M6 11.2h12.2M12 7v4.2M7.1 18.3a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8ZM16.9 18.3a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8Z',
  flask:'M9 4h6M10.4 4v5.6L5.5 18a1.5 1.5 0 0 0 1.3 2.2h10.4a1.5 1.5 0 0 0 1.3-2.2l-4.9-8.4V4M7.9 15h8.2', horn:'M4 10v4h3.2l8.3 4V6L7.2 10zM18 9.6a3.6 3.6 0 0 1 0 4.8M7.6 14.4 9 19h2.2',
  factory:'M4 20V9.4l5 3.2V9.4l5 3.2V5h4.2L19.5 20zM8 16.4h1.2M12 16.4h1.2M16 16.4h.8', flag:'M6 21V4M6 5h12l-2.6 4 2.6 4H6', coins:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM14.6 9.4c-.5-.8-1.4-1.3-2.5-1.3-1.5 0-2.6.7-2.6 1.9 0 2.7 5.3 1.3 5.3 4.1 0 1.2-1.2 1.9-2.7 1.9-1.2 0-2.2-.5-2.7-1.4M12.1 6.6v1.5M12.1 16v1.5',
  news:'M5 5h11v14H6.2A1.2 1.2 0 0 1 5 17.8zM16 9h3v8.8a1.2 1.2 0 0 1-1.2 1.2H16M8 9h5M8 12h5M8 15h3', target:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h.01', menu:'M5 7h14M5 12h14M5 17h14', dots:'M6 12h.01M12 12h.01M18 12h.01',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM12 6V3.6M12 20.4V18M6 12H3.6M20.4 12H18M7.8 7.8 6 6M18 18l-1.8-1.8M16.2 7.8 18 6M6 18l1.8-1.8',
  pause:'M9 6v12M15 6v12', play:'M8.5 5.5v13l10-6.5z', ff:'M4.5 6v12l7.5-6zM12.5 6v12l7.5-6z', fff:'M2.8 7v10l6-5zM9 7v10l6-5zM15.2 7v10l6-5z',
  users:'M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12ZM3.4 19c.4-3 2.6-4.8 5.6-4.8s5.2 1.8 5.6 4.8M15.6 6a3 3 0 0 1 0 5.6M17.2 14.5c1.9.6 3.1 2.2 3.4 4.5', pie:'M11 5a8 8 0 1 0 8 8h-8zM15 4.4A8 8 0 0 1 19.6 9H15z',
  bolt:'M13.2 3 6 13.4h5L10.6 21 18 10.6h-5z', torque:'M19 12a7 7 0 1 1-2.1-5M17.4 3.4v3.8h-3.8', piston:'M7 4h10v8H7zM7 7.2h10M12 12v4.4M12 20.4a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', drop:'M12 4s6 6.2 6 10.2a6 6 0 0 1-12 0C6 10.2 12 4 12 4Z',
  wrench:'M20 7.6a4.5 4.5 0 0 1-6 4.2L7 19a2.1 2.1 0 0 1-3-3l7.2-7A4.5 4.5 0 0 1 16.4 4L14 6.5l.8 2.7 2.7.8z', wave:'M3 12c2-5.4 4-5.4 6 0s4 5.4 6 0 4-5.4 6 0', cloud:'M7 18a4 4 0 0 1-.5-8A5.6 5.6 0 0 1 17 9a4.5 4.5 0 0 1 .4 9z',
  hammer:'M5 19l7.2-7.2M13 4.5l6.5 6.5-2.8 2.8L10.2 7.3z', weight:'M8 8.4h8l2.6 11H5.4zM12 8.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z', gauge:'M4.6 17.5a8.6 8.6 0 1 1 14.8 0M12 14l3.6-4.6M12 14.6h.01', timer:'M12 20.4a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4ZM12 9.6v3.6l2.4 1.6M9.6 3.4h4.8',
  road:'M8.4 4 5 20M15.6 4 19 20M12 4.6v3M12 10.6v3M12 16.6v3', shield:'M12 3.6 19 6v6c0 4.4-3 7.2-7 8.4-4-1.2-7-4-7-8.4V6z', battery:'M4 8h14v8H4zM20.4 11v2M7.4 11v2M10.6 11v2', lock:'M6.5 11h11v9h-11zM9 11V8a3 3 0 0 1 6 0v3',
  star:'M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 19l1-5.4-4-3.8 5.4-.8z', sofa:'M5.4 10.6V8a2 2 0 0 1 2-2h9.2a2 2 0 0 1 2 2v2.6M3.4 12.4a1.7 1.7 0 0 1 3.4 0v1.8h10.4v-1.8a1.7 1.7 0 0 1 3.4 0v5.2H3.4zM6 17.6v1.8M18 17.6v1.8', gem:'M7 5h10l4 5-9 10L3 10zM3 10h18M9 10l3 10 3-10',
  hill:'M3 19 9.4 7l4 7 2.2-3L21 19z', wheel:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 14v6M10.1 11.4 4.4 9.9M13.9 11.4l5.7-1.5', box:'M12 3.8 19.5 8v8L12 20.2 4.5 16V8zM4.5 8l7.5 4.2L19.5 8M12 12.2v8',
  dice:'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01', power:'M12 4v8M7.2 7a7 7 0 1 0 9.6 0', truck:'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM17 18.6a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z', leaf:'M5 19c0-9 5-14 14-14 0 9-4 14-11 14M5 19l7-7',
  globe:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM4 12h16M12 4c2.4 2.2 3.6 4.9 3.6 8s-1.2 5.8-3.6 8c-2.4-2.2-3.6-4.9-3.6-8S9.6 6.2 12 4Z', tag:'M4 12V5h7l9 9-7 7zM8 9h.01', pencil:'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', trash:'M5 7h14M9.5 7V5h5v2M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5',
  loop:'M5 12a7 7 0 0 1 12-4.9L19 9M19 5v4h-4M19 12a7 7 0 0 1-12 4.9L5 15M5 19v-4h4', trophy:'M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H5c0 2.8 1 4.2 3.3 4.5M16 5.5h3c0 2.8-1 4.2-3.3 4.5M12 13v4M8.5 20h7M10 17h4v3h-4z', layers:'M12 4 4 8.5l8 4.5 8-4.5zM4 13l8 4.5 8-4.5', book:'M5 5h5.5A1.5 1.5 0 0 1 12 6.5V20a2 2 0 0 0-2-1.5H5zM19 5h-5.5A1.5 1.5 0 0 0 12 6.5V20a2 2 0 0 1 2-1.5h5z',
  sound:'M5 10v4h3l4.5 3.5v-11L8 10zM16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10', key:'M8 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h8.5M17 12v3M20 12v2', eye:'M3 12c2.4-4 5.4-6 9-6s6.6 2 9 6c-2.4 4-5.4 6-9 6s-6.6-2-9-6ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', copy:'M8 8h11v11H8zM5 16V5h11'
};
const LI_FILL = {play:1, ff:1, fff:1};
const li = (n, c = '') => `<svg class="li i-${n} ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="${LI_FILL[n] ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${n === 'dots' ? 3 : LI_FILL[n] ? 1 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${LI[n] || LI.dots}"/></svg>`;
