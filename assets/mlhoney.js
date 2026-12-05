/* The BSB honeycomb, cut from paper: hexagon halls divided the way Netsch divided them (an off-centre cross, one parallel
   wall, sometimes a corner room). The band's top and bottom edges stay honeycomb: only whole halls, nothing cut off.
   The halls blow in on a breeze from the left as the band arrives and blow out to the right as it leaves.
   mode 'reveal': halls start blue and turn yellow, orange, pink or purple as you scroll (one colour per hall, neighbours differ).
   mode 'shuffle': halls start in yellow, orange, pink and purple, and a few change colour at random as you scroll. */
let NEST = 0;
const blobO = R => { const q = [R() * 6.3, R() * 6.3, R() * 6.3], o = []; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, m = 1 + .01125 * Math.sin(2 * a + q[0]) + .0075 * Math.sin(3 * a + q[1]) + .00375 * Math.sin(5 * a + q[2]); o.push([Math.cos(a) * m, Math.sin(a) * m]); } return o; };   /* the site's organic dot, unit size */
const openDot = (pts, x, y, r, R) => {   /* the site's dot, filled in (the wordmark-counter hole is switched off) */
  let d = 'M' + pts.map(([u, v]) => (x + u).toFixed(1) + ' ' + (y + v).toFixed(1)).join('L') + 'Z';
  return d; };
const cutO = (pts, x, y, R, jit, out) => {   /* the o cut by hand the way scissors follow a curve: one smooth line, its edge drifting a little in and out (slow, uneven swells), never a corner */
  const ph = [R() * 6.283, R() * 6.283, R() * 6.283], am = [.55, .3, .15].map(v => v * (.7 + R() * .6));
  const p = pts.map(([u, v]) => { const r = Math.hypot(u, v) || 1, t = Math.atan2(v, u), w = am[0] * Math.sin(2 * t + ph[0]) + am[1] * Math.sin(3 * t + ph[1]) + am[2] * Math.sin(5 * t + ph[2]), j = out ? (w + 1) * .5 * jit : w * jit; return [x + u + u / r * j, y + v + v / r * j]; });
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = p.length; let q = m(p[n - 1], p[0]), d = 'M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  for (let k = 0; k < n; k++) { const c = p[k], e = m(c, p[(k + 1) % n]); d += 'Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1); }   /* drawn through the midpoints: no corners anywhere */
  return d + 'Z'; };
const wobO = (pts, R, amp) => { const p1 = R() * 6.3, p2 = R() * 6.3, p3 = R() * 6.3; return pts.map(([u, v]) => { const t = Math.atan2(v, u), k = 1 + amp * (.55 * Math.sin(2 * t + p1) + .3 * Math.sin(3 * t + p2) + .15 * Math.sin(5 * t + p3)); return [u * k, v * k]; }); };   /* the o cut by hand: its edge bows a little, like the other cuts */
const IDOT = [[0.916,0.051],[0.896,0.12],[0.873,0.182],[0.845,0.243],[0.817,0.297],[0.783,0.351],[0.748,0.398],[0.712,0.442],[0.674,0.483],[0.637,0.521],[0.598,0.556],[0.558,0.588],[0.516,0.619],[0.475,0.646],[0.432,0.67],[0.391,0.695],[0.347,0.718],[0.304,0.739],[0.26,0.758],[0.213,0.774],[0.165,0.787],[0.117,0.799],[0.067,0.808],[0.016,0.815],[-0.037,0.82],[-0.09,0.823],[-0.146,0.824],[-0.205,0.822],[-0.264,0.815],[-0.325,0.804],[-0.387,0.789],[-0.45,0.771],[-0.516,0.746],[-0.58,0.717],[-0.642,0.68],[-0.703,0.637],[-0.759,0.584],[-0.809,0.526],[-0.852,0.461],[-0.887,0.393],[-0.914,0.318],[-0.932,0.243],[-0.941,0.167],[-0.941,0.091],[-0.933,0.018],[-0.916,-0.053],[-0.896,-0.121],[-0.872,-0.182],[-0.843,-0.243],[-0.811,-0.297],[-0.777,-0.347],[-0.742,-0.395],[-0.706,-0.439],[-0.669,-0.479],[-0.632,-0.517],[-0.593,-0.552],[-0.552,-0.586],[-0.512,-0.613],[-0.471,-0.642],[-0.432,-0.669],[-0.389,-0.693],[-0.347,-0.716],[-0.304,-0.737],[-0.258,-0.754],[-0.214,-0.772],[-0.167,-0.787],[-0.118,-0.8],[-0.068,-0.81],[-0.016,-0.819],[0.036,-0.825],[0.09,-0.829],[0.147,-0.83],[0.205,-0.828],[0.265,-0.822],[0.327,-0.813],[0.39,-0.798],[0.455,-0.778],[0.518,-0.752],[0.581,-0.72],[0.641,-0.681],[0.7,-0.635],[0.755,-0.582],[0.803,-0.524],[0.845,-0.459],[0.881,-0.39],[0.907,-0.316],[0.925,-0.243],[0.934,-0.167],[0.935,-0.092],[0.93,-0.019]];   /* the dot over the i in the medialoop wordmark */
const iDotAt = an => { const c = Math.cos(an), sn = Math.sin(an), m = Math.max(...IDOT.map(([u, v]) => Math.hypot(u, v))); return IDOT.map(([u, v]) => [(u * c - v * sn) / m, (u * sn + v * c) / m]); };   /* the i-dot at unit reach, turned */
/* pop in: as you scroll, each piece pops into place when it comes up the screen: from nothing to a little too big, then a small spring back */
window.mlPop = (svg, slow = 0) => {   /* slow: extra milliseconds, for a field that should arrive more gently */
  if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...svg.querySelectorAll('path')].filter(p => !p.closest('clipPath,mask')).map(p => { const b = p.getBBox(); return { p, y: b.y + b.height / 2, done: false }; });   /* measure everything first, then style: no measuring between changes */
  for (const it of items) { it.p.style.transformBox = 'fill-box'; it.p.style.transformOrigin = 'center'; it.p.style.opacity = '0'; }
  let raf = 0, live = true; const KF = [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: .55 }, { transform: 'scale(.95)', offset: .78 }, { transform: 'scale(1)', opacity: 1 }];
  const check = () => { raf = 0; if (!live || !svg.isConnected) { live = false; return; } const rr = svg.parentNode.getBoundingClientRect(), top = svg.getBoundingClientRect().top, lim = innerHeight * .92; if (rr.top > innerHeight * .8 || rr.bottom < 0) return; let left = 0, n = 0;   /* once the reader is into the section, the whole pattern pops in together */
    const vis = items.map(it => top + it.y).filter(v => v > 0 && v < innerHeight), mid = vis.length ? vis.reduce((a, b) => a + b, 0) / vis.length : innerHeight / 2;
    for (const it of items) { if (it.done) continue; const vy = top + it.y; { it.done = true; const d = Math.min(630 + slow, Math.abs(vy - mid) * .72 * (1 + slow / 630)) + Math.random() * 110;   /* the whole field arrives over a touch under a second */
        it.p.animate(KF, { duration: 640 + slow, delay: d, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).finished.then(() => { it.p.style.opacity = ''; }, () => {}); it.p.style.opacity = ''; } }
    live = false; removeEventListener('scroll', on); };
  const on = () => { if (!raf) raf = requestAnimationFrame(check); }; addEventListener('scroll', on, { passive: true }); check(); };
(() => {
  const BLUE = '#2c5494', GOLD = '#e7aa4d', ORANGE = '#e0773a', PINK = '#d8708e', PURPLE = '#9b6aa6', WARM = [GOLD, ORANGE, PINK, PURPLE];
  const NS = 'http://www.w3.org/2000/svg', PAIRS_ALL = [['#e7aa4d', '#e0773a'], ['#d8708e', '#9b6aa6']];
  const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const area = p => { let a = 0; for (let k = 0; k < p.length; k++) { const q = p[k], o = p[(k + p.length - 1) % p.length]; a += q[0] * o[1] - o[0] * q[1]; } return Math.abs(a) / 2; };
  const clip = (poly, nx, ny, c) => { const out = []; for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], fp = nx * p[0] + ny * p[1] - c, fq = nx * q[0] + ny * q[1] - c; if (fp <= 0) out.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } } return out; };
  const split = (p, nx, ny, c, g) => [clip(p, nx, ny, c - g / 2), clip(p, -nx, -ny, -(c + g / 2))].filter(q => q.length >= 3);
  const inset = (pts, g) => { const n = pts.length, L = []; for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; L.push([x0 - dy / l * g, y0 + dx / l * g, dx, dy]); }
    return L.map((b, i) => { const a = L[(i + n - 1) % n], den = a[2] * b[3] - a[3] * b[2]; if (Math.abs(den) < 1e-9) return [b[0], b[1]]; const t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / den; return [a[0] + a[2] * t, a[1] + a[3] * t]; }); };
  const rooms = (poly, R, g) => {   /* the BSB cut, refined */
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
    const pick = a => a[Math.floor(R() * a.length)];
    const vx = x0 + W * pick([.42, .45, .55, .58]), hy = y0 + H * pick([.43, .46, .54, .57]); const q = {};
    for (const sx of [0, 1]) for (const sy of [0, 1]) { let p = clip(poly, sx ? -1 : 1, 0, sx ? -(vx + g / 2) : vx - g / 2); p = clip(p, 0, sy ? -1 : 1, sy ? -(hy + g / 2) : hy - g / 2); if (p.length >= 3) q[sx + '' + sy] = [p]; }
    const keys = Object.keys(q), big = keys.reduce((a, b) => area(q[a][0]) > area(q[b][0]) ? a : b); let p = q[big][0]; let bx = p.map(t => t[0]), by = p.map(t => t[1]);
    q[big] = R() < .5 ? split(p, 1, 0, (Math.min(...bx) + Math.max(...bx)) / 2, g) : split(p, 0, 1, (Math.min(...by) + Math.max(...by)) / 2, g);
    const ok = (1 - big[0]) + '' + (1 - big[1]), e = W / (2 + Math.SQRT2);
    if (q[ok] && R() < .75) { p = q[ok][0]; bx = p.map(t => t[0]); by = p.map(t => t[1]);
      if (R() < .5 && Math.max(...bx) - Math.min(...bx) > 2.4 * e) q[ok] = split(p, 1, 0, ok[0] === '0' ? x0 + e : x1 - e, g);
      else if (Math.max(...by) - Math.min(...by) > 2.4 * e) q[ok] = split(p, 0, 1, ok[1] === '0' ? y0 + e : y1 - e, g); }
    return Object.values(q).flat().filter(p => p.length >= 3 && area(p) > g * g * 3);
  };
  const blunt = (pts, d) => { const n = pts.length, out = [];   /* a sharp tip is snipped off, so no thin flecks or spikes are left where cuts meet */
    for (let i = 0; i < n; i++) { const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], ux = a[0] - p[0], uy = a[1] - p[1], vx = b[0] - p[0], vy = b[1] - p[1], lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
      if (lu < 1e-6 || lv < 1e-6) continue; const ang = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv))));
      if (ang < 1.15) { const k = Math.min(d / Math.sin(ang / 2) * .6, lu * .4, lv * .4); out.push([p[0] + ux / lu * k, p[1] + uy / lu * k], [p[0] + vx / lv * k, p[1] + vy / lv * k]); } else out.push(p); }
    return out.length >= 3 ? out : pts; };
  const scissor = (pts0, R, wob, jit) => {   /* a hand-cut edge: corners a touch off, each side slightly bowed */
    const pts = blunt(pts0.filter((q, i) => { const o = pts0[(i + 1) % pts0.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > .5; }), jit * 4.5);
    const p = pts.map(([x, y]) => [x + (R() * 2 - 1) * jit, y + (R() * 2 - 1) * jit]); let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, o = (R() * 2.4 - 1) * wob * L;
      d += `Q${((a[0] + b[0]) / 2 + nx * o).toFixed(1)} ${((a[1] + b[1]) / 2 + ny * o).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
    return d + 'Z';
  };
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

  window.mlHoney = (band, opt = {}) => {
    const mode = opt.mode || 'reveal', seed = opt.seed || 7, still = opt.still || mode === 'mix' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let flowW = 0, halls = [], svg = null, lw = 0, lh = 0, lastY = scrollY, budget = 0;
    const build = () => {
      const W0 = band.clientWidth, H0 = band.clientHeight; if (!W0 || !H0) return;
      const fixed = mode === 'mix';   /* the still honeycomb is built once, tall and a little wide, so opening a card (the band grows) never rebuilds or flickers it; only a change of width does */
      if (fixed ? Math.abs(W0 - lw) < 2 && lh && (opt.keep ? Math.abs(H0 - (lh - 160)) < 140 : H0 + 160 < lh) : Math.abs(W0 - lw) < 2 && Math.abs(H0 - lh) < 2) return;   /* (a kept cluster is rebuilt only for a real change of size: a phone's toolbar sliding in and out leaves it be) */ const PAD = fixed ? 80 : 0, W = W0 + PAD * 2, H = fixed ? (opt.keep ? H0 + PAD * 2 : Math.max(H0 + PAD * 2 + (opt.grow || 600), opt.minH || 2600)) : H0; lw = W0; lh = fixed ? H : H0;   /* (rebuilt only if the band ever outgrows it) */
      const R0 = opt.size ? opt.size(W0) : Math.max(84, Math.min(165, W / 8.5)), DX = Math.sqrt(3) * R0, DY = 1.5 * R0, line = Math.max(2.5, R0 * .075), rr = rand(seed);
      const rows = Math.ceil((H + 2 * R0) / DY) + 1, top = -R0 * .6, eT = line * .6, eB = H - line * .6;   /* rows run past the band; a clean cut across the top and bottom ends them */
      halls = []; let html = '';
      const cells = [];
      if (fixed) {   /* octagons and squares, as in Netsch's BSB field: octagon halls with small square rooms where four meet */
        const Ro = R0 * 1.08, A = 2 * Ro * Math.cos(Math.PI / 8), sq = Ro * Math.sin(Math.PI / 8) * Math.SQRT2;
        const nC = Math.ceil((W + A) / A) + 1; flowW = nC * A;   /* one strip of whole columns; a second copy follows it, so the river can flow on forever */
        for (let j = -1; j * A < H + A; j++) for (let i = 0; i < nC; i++) {
          const x = i * A, y = j * A; cells.push({ i, j, x, y, sq: false, poly: [0, 1, 2, 3, 4, 5, 6, 7].map(k => [x + Ro * Math.cos(Math.PI / 8 + k * Math.PI / 4), y + Ro * Math.sin(Math.PI / 8 + k * Math.PI / 4)]) });
          cells.push({ i, j: j + 1000, x: x + A / 2, y: y + A / 2, sq: true, poly: [0, 1, 2, 3].map(k => [x + A / 2 + sq * Math.cos(k * Math.PI / 2), y + A / 2 + sq * Math.sin(k * Math.PI / 2)]) }); }
        halls.DX = A * .95;
      } else for (let j = 0; j < rows; j++) for (let i = -1; i * DX < W + DX; i++) { const x = i * DX + (j % 2 ? DX / 2 : 0), y = top + j * DY;
        cells.push({ i, j, x, y, sq: false, poly: [0, 1, 2, 3, 4, 5].map(s => [x + R0 * Math.cos(Math.PI / 6 + s * Math.PI / 3), y + R0 * Math.sin(Math.PI / 6 + s * Math.PI / 3)]) }); }
      for (const cell of cells) { const { i, j, x, y } = cell;
        const R = rand(seed * 977 + j * 131 + i * 17 + 5000), hex = cell.poly;
        let paths = '', np = 0;
        const sqCut = p => { const u = R(), S2 = Math.SQRT1_2, half = Math.max(...p.map(q => q[0])) - x, A0 = area(p);   /* the small square rooms are cut Netsch's way: walls run parallel to the square's own sides, off centre; never into slivers */
          if (u < .06) return [p]; const two = u > .55, d1 = (R() < .5 ? -1 : 1) * (two ? .04 + R() * .08 : .14 + R() * .1) * half, d2 = (R() < .5 ? -1 : 1) * (two ? .04 + R() * .08 : .14 + R() * .1) * half, f = R() < .5;   /* only a few left whole; nearly half cut twice, the cuts crossing */
          const n1 = f ? [S2, S2] : [S2, -S2], n2 = f ? [S2, -S2] : [S2, S2], c0 = (nx, ny) => nx * x + ny * y;
          let out = split(p, n1[0], n1[1], c0(...n1) + d1, line); if (two) out = out.flatMap(q => split(q, n2[0], n2[1], c0(...n2) + d2, line));
          return out.every(q => area(q) > A0 * (two ? .07 : .14)) ? out : [p]; };
        if (fixed && !cell.sq && ((cell.i * 3 + cell.j * 5) % 4 + 4) % 4 === 0) {   /* one hall in four, spread evenly, nests Netsch's figures: octagon, square, hexagon, and at the heart medialoop's o; cream gaps between */
          const o = inset(hex, line / 2), a = R0 * 1.08 * Math.cos(Math.PI / 8) - line / 2, S2 = Math.SQRT1_2, pcs = [];   /* cut like the other halls, the walls running edge to edge: a square turned on its point touches the octagon's sides, a hexagon touches the square's, the o sits in the hexagon */
          let inner = o;
          let a2 = a * .84, PRE = null;   /* the square on its point stops short of the octagon's sides, so the octagon keeps its full outline */
          const NEST1 = opt.nest === 'sq', NEST2 = (opt.nest || 'dia') === 'dia';   /* the figure: octagon, a square on its point drawn in until it graces medialoop's o, and the o ('old' for the earlier four-layer figure) */
          if (NEST2) { const ang = Math.PI / 4 + Math.floor(R() * 4) * Math.PI / 2, U = iDotAt(ang), g = Math.max(...[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => Math.max(...U.map(([u, v]) => (p * u + q * v) * S2)))), rD0 = (a2 * S2 - line) * 1.02 * .98;
            a2 = (g * .92 * rD0 + line * .35) / S2; PRE = { ang, U, rD0 }; }   /* option 2: the circle keeps its size and the square on its point is drawn in until it graces it */   /* (preview options: 'sq' octagon > square > o; 'dia' octagon > square on its point > o) */
          if (!NEST1) for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {   /* each corner of the octagon is one piece, split from its neighbours by a short straight cut: no sharp tips to snip */
            const c = (sx * x + sy * y + a2) * S2, q = clip(clip(clip(o, -sx, 0, -(sx * x + line / 2)), 0, -sy, -(sy * y + line / 2)), -sx * S2, -sy * S2, -(c + line / 2));
            if (q.length >= 3) pcs.push(q); inner = clip(inner, sx * S2, sy * S2, c - line / 2); }
          const dO = NEST1 ? a * .6 : NEST2 ? (a2 * S2 - line * .5) : (a2 - line * .5) * S2 * .8;   /* cut far enough in that the square's points become real pieces, not flecks */   /* an octagon inside the square, touching its four sides; the square's points cut off */
          const U0 = PRE ? PRE.U : iDotAt(Math.floor(R() * 4) * Math.PI / 2),
            r4 = (dO - line * .5) * (NEST1 ? .97 : .94), rD = PRE ? PRE.rD0 : r4 * .98, tr0 = R() * Math.PI * 2, ct = Math.cos(tr0), st = Math.sin(tr0), rot = U0.map(([u, v]) => [u * rD * .92, v * rD * .92]);   /* the logo's i-dot, its long axis square to the square */
          const reach = (nx, ny) => Math.max(...rot.map(([u, v]) => nx * u + ny * v));   /* how far the ring reaches toward each side */
          const RCH = Math.max(...[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([nx, ny]) => reach(nx, ny)));   /* the square stays square: its sides kiss the i-dot's two tips */
          if (!NEST2) for (const [nx, ny] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const [inn, out] = split(inner, nx, ny, nx * x + ny * y + Math.min(dO, RCH + line * .1), line); if (out) pcs.push(out); inner = inn; }   /* the square drawn in until its edges kiss the ring, overlapping it a little so the hand-cut wobble never leaves colour between them */
          const sc = p => scissor(p, R, .052, line * .27);   /* cut a touch more freely, like Matisse */
          for (const p of pcs) if (p.length >= 3 && area(p) > line * line * 6) {   /* any sliver too small to read as a piece is left out, so no stray flecks */ paths += `<path d="${sc(p)}"/>`; np++; }
          const dotP = r => 'M' + rot.map(([u, v]) => (x + u * r).toFixed(1) + ' ' + (y + v * r).toFixed(1)).join('L') + 'Z', w = 1 - line * 1.05 / (rD * .92), N = rot.length;
          const ix = f => rot.reduce((b, p, k) => f(p) > f(rot[b]) ? k : b, 0), cR = ix(p => p[0]), cD = ix(p => p[1]), cL = ix(p => -p[0]), cU = ix(p => -p[1]);   /* where the ring kisses each side */
          const arc = (a, b, step) => { const o = []; for (let k = a; ; k = (k + step + N) % N) { o.push(rot[k]); if (k === b) break; } return o; };
          const keep = (p, c, s0) => { let q = p; for (let k = 0; k < c.length; k++) { const A = c[k], B = c[(k + 1) % c.length]; let nx = B[1] - A[1], ny = A[0] - B[0]; if (nx * (A[0] - x) + ny * (A[1] - y) < 0) { nx = -nx; ny = -ny; } q = clip(q, nx, ny, nx * A[0] + ny * A[1]); if (q.length < 3) return q; } return q; };
          let nub = '';
          if (!NEST2) for (const [a0, b0, sx, sy] of [[cR, cD, 1, 1], [cD, cL, -1, 1], [cL, cU, -1, -1], [cU, cR, 1, -1]]) {   /* a square corner that the ring leaves only a sliver of is cut away whole, so no flecks of colour */
            const f1 = arc(a0, b0, 1), f2 = arc(a0, b0, -1), mid = q => { const m = q[q.length >> 1]; return m[0] * sx + m[1] * sy; }, A = mid(f1) > mid(f2) ? f1 : f2;
            const poly = A.map(([u, v]) => [x + u, y + v]).concat([[x + sx * dO * 3, y + sy * dO * 3]]), cp = keep(poly, inner);
            if (cp.length < 3 || area(cp) < line * line * 1.5) nub += `<path fill="#000" d="M${poly.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z"/>`; }
          const sqD = sc(inner), cid = 'mlq' + (++NEST) + Math.random().toString(36).slice(2, 6), mb = [x - dO * 1.6, y - dO * 1.6, dO * 3.2, dO * 3.2].map(v => v.toFixed(1)), mr = `x="${mb[0]}" y="${mb[1]}" width="${mb[2]}" height="${mb[3]}"`;
          paths += `<mask id="${cid}" maskUnits="userSpaceOnUse" ${mr}><rect ${mr} fill="#fff"/><path fill="#000" d="${cutO(rot, x, y, R, line * (NEST2 ? .5 : .35), true)}"/>${nub}</mask><path mask="url(#${cid})" d="${sqD}"/>` + (opt.hollow ? '' : `<path d="${cutO(rot.map(([u, v]) => [u * w, v * w]), x, y, R, line * (NEST2 ? .45 : .3), false)}"/>`); np += 2;   /* the ring is cut out with a mask, so there is only one soft edge and no hairline of colour */
          const q0 = i - (j - (j & 1)) / 2, k0 = ((q0 - j) % 3 + 3) % 3; halls.push({ x, y, k: k0, d: 0, dist: 0, dy: 0, rot: 0, t: 0, warm: GOLD, on: null }); html += `<g>${paths}</g>`; continue; }
        const oSq = fixed && cell.sq && ((cell.i * 7 + cell.j * 13) % 40 + 40) % 40 < 3;   /* about one square in thirteen carries medialoop's o */
        const ocSq = fixed && cell.sq && !oSq && ((cell.i * 11 + cell.j * 5) % 7 + 7) % 7 === 0;   /* about one in seven has a square turned 45 degrees cut into it */
        const pcs = oSq || ocSq ? [] : (cell.sq ? sqCut(inset(hex, line / 2)) : rooms(inset(hex, line / 2), R, line)).map(p => clip(clip(p, 0, -1, -eT), 0, 1, eB)).filter(p => p.length >= 3 && area(p) > line * line * 4);
        if (ocSq) { const sp = clip(clip(inset(hex, line / 2), 0, -1, -eT), 0, 1, eB);
          if (sp.length >= 3 && area(sp) > line * line * 12) { let ap = 1e9; for (let k = 0; k < sp.length; k++) { const A = sp[k], B = sp[(k + 1) % sp.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; ap = Math.min(ap, Math.abs((B[0] - A[0]) * (A[1] - y) - (A[0] - x) * (B[1] - A[1])) / L); }
            const ro = ap + line * .3, ox = x, oy = y, oc = []; for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; oc.push([ox + Math.cos(a) * ro, oy + Math.sin(a) * ro]); }   /* a square turned 45 degrees inside the square: its corners touch the middle of each side, no side lies along the square's */
            const ri = Math.max(0, 1 - line * 1.05 / (ro * Math.cos(Math.PI / 4))), ic = oc.map(([u, v]) => [ox + (u - ox) * ri, oy + (v - oy) * ri]);   /* the inner square stays, cut free by one cream line */
            const cid = 'mlq' + (++NEST) + Math.random().toString(36).slice(2, 6), m = ap * 2.4, mr = `x="${(x - m).toFixed(1)}" y="${(y - m).toFixed(1)}" width="${(m * 2).toFixed(1)}" height="${(m * 2).toFixed(1)}"`, P = q => 'M' + q.map(([u, v]) => u.toFixed(1) + ' ' + v.toFixed(1)).join('L') + 'Z';
            paths += `<mask id="${cid}" maskUnits="userSpaceOnUse" ${mr}><rect ${mr} fill="#fff"/><path fill="#000" d="${scissor(oc, R, .05, line * .3)}"/></mask><path mask="url(#${cid})" d="${scissor(sp, R, .045, line * .23)}"/>` + (ri > .3 ? `<path d="${scissor(ic, R, .05, line * .3)}"/>` : ''); np += 2; } }   /* cut with a mask, so where the line runs off the square's edge nothing is left behind */
        else if (oSq) {
          const sp = clip(clip(inset(hex, line / 2), 0, -1, -eT), 0, 1, eB);
          if (sp.length >= 3 && area(sp) > line * line * 12) {
            const tr = R() * Math.PI * 2, ct = Math.cos(tr), st = Math.sin(tr), u0 = iDotAt(Math.PI / 4 + Math.floor(R() * 4) * Math.PI / 2);   /* the logo's i-dot, its long axis square to the square's sides */
            const scs = []; for (let k = 0; k < sp.length; k++) { const A = sp[k], B = sp[(k + 1) % sp.length]; let nx = B[1] - A[1], ny = A[0] - B[0]; const L = Math.hypot(nx, ny); nx /= L; ny /= L; let d = nx * (A[0] - x) + ny * (A[1] - y); if (d < 0) { nx = -nx; ny = -ny; d = -d; } const rc = Math.max(...u0.map(([u, v]) => nx * u + ny * v)); scs.push([(d + line * .25) / rc, (d + line * .7) / rc]); }
            scs.sort((a, b) => a[0] - b[0]); const sc0 = Math.min(scs[1][0], scs[0][1]);   /* big enough to kiss at least two sides, never so big the dot runs into the cut */
            const hole = u0.map(([u, v]) => [u * sc0, v * sc0]), w = 1 - line * 1.05 / sc0, inn = hole.map(([u, v]) => [u * w, v * w]), P = q => 'M' + q.map(([u, v]) => (x + u).toFixed(1) + ' ' + (y + v).toFixed(1)).join('L') + 'Z';
            const inH = (px, py) => { let c = false; for (let k = 0, q = hole.length - 1; k < hole.length; q = k++) { const [ui, vi] = hole[k], [uj, vj] = hole[q]; if ((vi > py - y) !== (vj > py - y) && px - x < (uj - ui) * (py - y - vi) / (vj - vi) + ui) c = !c; } return c; };
            let nub = '';   /* a point of the square the o leaves only a sliver of is cut away, so no flecks */
            for (let k = 0; k < sp.length; k++) { const [vx, vy] = sp[k], P0 = sp[(k + sp.length - 1) % sp.length], P1 = sp[(k + 1) % sp.length], a0 = Math.atan2(P0[1] - vy, P0[0] - vx), a1 = Math.atan2(P1[1] - vy, P1[0] - vx); let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
              let t = 0; for (let r = 1; r < 10; r++) { const an = a0 + da * r / 10, dx = Math.cos(an), dy = Math.sin(an); let tt = 0; while (tt < line * 3 && !inH(vx + dx * tt, vy + dy * tt)) tt += .5; t = Math.max(t, tt); }   /* how deep the corner reaches before the o */
              if (t < line * 1.1) nub += `<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="${(t + line * .4).toFixed(1)}" fill="#000"/>`; }
            const cid = 'mlq' + (++NEST) + Math.random().toString(36).slice(2, 6), m = sc0 * 1.8, mr = `x="${(x - m).toFixed(1)}" y="${(y - m).toFixed(1)}" width="${(m * 2).toFixed(1)}" height="${(m * 2).toFixed(1)}"`;
            paths += `<mask id="${cid}" maskUnits="userSpaceOnUse" ${mr}><rect ${mr} fill="#fff"/><path fill="#000" d="${cutO(hole, x, y, R, line * .35, true)}"/>${nub}</mask><path mask="url(#${cid})" d="${scissor(sp, R, .045, line * .23)}"/>` + (w > .25 ? `<path d="${cutO(inn, x, y, R, line * .3, false)}"/>` : ''); np += 2; } }
        else if (!pcs.length) continue;
        pcs.sort((a, b) => { const c = q => Math.atan2(q.reduce((s, t) => s + t[1], 0) / q.length - y, q.reduce((s, t) => s + t[0], 0) / q.length - x); return c(a) - c(b); });   /* round the hall, so neighbouring slices sit next to each other */
        for (const p of pcs) { np++; const cx = p.reduce((a, t) => a + t[0], 0) / p.length, cy = p.reduce((a, t) => a + t[1], 0) / p.length, an = (R() * 3.2 - 1.6) * Math.PI / 180, s = .978 + R() * .022;
          paths += `<path d="${scissor(p.map(([a, b]) => [cx + ((a - cx) * Math.cos(an) - (b - cy) * Math.sin(an)) * s, cy + ((a - cx) * Math.sin(an) + (b - cy) * Math.cos(an)) * s]), R, .045, line * .23)}"/>`; }
        const q = i - (j - (j & 1)) / 2, k = ((q - j) % 3 + 3) % 3;
        const h = { x, y, k, d: Math.min(1, Math.max(0, x / W)) * .7 + R() * .3, dist: 220 + R() * 260, dy: (R() - .5) * 140, rot: (R() - .5) * 80,
          t: .1 + Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2) * 1.05 + R() * .3,   /* slow: some halls are still blue when the scroll ends */ warm: R() < .06 ? BLUE : [GOLD, ORANGE, R() < .5 ? PINK : PURPLE][k], on: null };
        h.sq = cell.sq; halls.push(h); html += `<g>${paths}</g>`;
      }
      band.innerHTML = `<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:${-PAD}px;top:${-PAD}px;width:${W}px;height:${H}px;max-width:none;display:block;overflow:visible;will-change:transform">${html}</svg>`;
      if (fixed) band.style.overflow = 'hidden';
      svg = band.firstChild; [...svg.children].forEach((g, n) => { const h = halls[n]; h.g = g; g.style.transition = 'fill 1.6s cubic-bezier(.3,.7,.2,1)'; h.ps = [...g.children]; h.fl = h.ps.map(p => { p.style.transition = 'fill 1.6s cubic-bezier(.3,.7,.2,1)'; p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 50%'; const r = Math.random;   /* every slice rides the breeze on its own */
          return { d: Math.min(.98, Math.max(0, h.d + (r() - .5) * .35)), dist: 200 + r() * 320, dy: (r() - .5) * 180, rot: (r() - .5) * 110 }; }); });
      const NB = fixed ? (2 * R0 * 1.08 * Math.cos(Math.PI / 8)) * 1.05 : DX * 1.1; halls.forEach(h => h.nb = halls.filter(o => o !== h && Math.hypot(o.x - h.x, o.y - h.y) < NB));
      const mixed = !!opt.slices;
      const PAIRS = [[GOLD, ORANGE], [PINK, PURPLE]];   /* calmer: each hall in two neighbouring colours, alternating round its slices; touching halls take the other pair */
      const paintSlices = h => { const ban = h.nb.map(o => o.pair); h.pair = ban.filter(p => p === 0).length > ban.filter(p => p === 1).length ? 1 : ban.filter(p => p === 1).length > ban.filter(p => p === 0).length ? 0 : (Math.random() < .5 ? 0 : 1); const P = PAIRS[h.pair], f = Math.random() < .5 ? 0 : 1; h.pc = h.ps.map((_, k) => P[(k + f) % 2]); h.ps.forEach((p, k) => p.style.fill = h.pc[k]); };
      if (mode === 'mix') { const MIX = opt.weights ? Object.keys(opt.weights) : [GOLD, PINK, ORANGE, PURPLE], mr = rand(seed * 31 + 3);   /* each hexagon one colour: yellow, pink or orange, intermixed; touching hexagons never match; it stays put */
        halls.forEach(h => { const WT = opt.weights || { [GOLD]: .54, [ORANGE]: .3, [PINK]: .12, [PURPLE]: .04 }, pick = () => { let u = mr(); return MIX.find(c => (u -= WT[c]) < 0) || MIX[0]; }, same = c => h.nb.filter(n => n.c === c).length;   /* mostly yellow, then orange, then pink, a little purple; a colour already on two neighbours is drawn again */
          h.c = pick(); for (let t = 0; t < 3 && same(h.c) >= 2; t++) h.c = pick(); h.g.style.fill = h.c; h.ps.forEach(el => el.style.fill = h.c); }); 
        if (opt.keep) halls.forEach(h => { if (!opt.keep(h.x - PAD, h.y - PAD, W0, H0, h.sq)) h.g.remove(); });   /* only a cluster of halls, the rest left out (whole halls, nothing cut) */
        const sv = band.firstChild, inner = sv.innerHTML; if (!opt.keep) sv.innerHTML = `<g>${inner}</g><g transform="translate(${flowW.toFixed(1)} 0)">${inner}</g>`; else { flowW = 0; band.style.overflow = 'visible'; }
        if (opt.ragged && !opt.keep) { band.style.overflow = 'visible'; band.style.clipPath = 'inset(-400px 0)'; const ys = halls.map(h => h.y - PAD), sqs = halls.map(h => h.sq), cps = [...sv.children].map(c => [...c.children]);
          band._edge = () => { const Hb = band.clientHeight, m = R0 * .12; ys.forEach((y, i) => { const mm = sqs[i] ? -R0 * .9 : m,   /* the pattern fills the band; whole halls stand out past its edges */ v = y > mm && y < Hb - mm ? '1' : '0';   /* the little squares may sit out past the octagons' line */ cps.forEach(c => { const e = c[i]; if (e && e.style.opacity !== v) { e.style.transition = v === '1' ? 'none' : 'opacity .3s ease'; e.style.opacity = v; } });   /* appear at once as the band grows; fade only when it shrinks */ }); };
          band._edge(); }   /* halls fade in and out at the edge as the band grows and shrinks */   /* whole halls only along the top and bottom: a few stick out past the edge, none are cut */
        if (window.mlPop && !opt.nopop) mlPop(sv); }   /* (nopop: the pattern is simply there, still) */
      else if (mode === 'orange') halls.forEach(h => { h.g.style.fill = ORANGE; h.sl = h.ps.map((el, n) => { el.style.fill = ORANGE; const r = Math.random(); return { c: r < .3 ? GOLD : r < .52 ? PINK : null, t: .08 + Math.random() * .95, on: false }; });   /* about half the slices turn yellow or pink, at their own moment; some never do before the scroll ends */
        h.sl.forEach((q, n) => { const prev = h.sl[(n + h.sl.length - 1) % h.sl.length]; if (q.c && prev.c === q.c) q.c = q.c === GOLD ? PINK : GOLD; }); });
      else if (mode === 'shuffle' && mixed) { halls.forEach(paintSlices); }
      else if (mode === 'shuffle') halls.forEach(h => { const ban = h.nb.map(o => o.c); const opts = WARM.filter(c => !ban.includes(c)); h.c = (opts.length ? opts : WARM)[Math.floor(Math.random() * (opts.length || 4))]; h.g.style.fill = h.c; });
      else halls.forEach(h => h.g.style.fill = BLUE);
      update(true);
    };
    if (mode === 'mix' && !opt.keep && !opt.stay && opt.grab !== false) { band.style.pointerEvents = 'auto'; band.style.cursor = 'grab'; band.style.touchAction = 'pan-y'; const G = band._g = { held: false, x: 0 };
      band.addEventListener('pointerdown', e => { if (e.button) return; G.held = true; G.x = e.clientX; band._v = 0; band.style.cursor = 'grabbing'; try { band.setPointerCapture(e.pointerId); } catch (er) {} });
      band.addEventListener('pointermove', e => { if (!G.held) return; const d = e.clientX - G.x; G.x = e.clientX; band._dx = (band._dx || 0) + d; band._v = d * .6; });
      const up = () => { G.held = false; band.style.cursor = 'grab'; }; band.addEventListener('pointerup', up); band.addEventListener('pointercancel', up); }   /* grab the river and pull it sideways to see more of it */
    const drift = { p: .5, on: false, raf: 0, tick: now => { drift.raf = 0; const sv = band.firstElementChild; if (!sv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const t = window.mlTime ? mlTime() : now / 1000; if (!band._g || !band._g.held) { band._dx = (band._dx || 0) + (band._v || 0); band._v = (band._v || 0) * .94; } const x = flowW ? -((((t * 16 - (band._dx || 0)) % flowW) + flowW) % flowW) : 0;   /* (grab it and pull it along: it carries on from where you leave it) */   /* a river: the whole field flows slowly sideways, on and on, rising and falling a little like water */
        sv.style.transform = `translate(${x.toFixed(1)}px,${(Math.sin(t * .21) * 9 + Math.sin(t * .53 + 1) * 4).toFixed(1)}px)`;
        if (drift.on) drift.raf = requestAnimationFrame(drift.tick); } };
    const update = force => {
      if (!halls.length) return; const r = band.getBoundingClientRect(), vh = innerHeight;
      if (mode === 'mix' && opt.stay) { lastY = scrollY; return; }   /* stay: the field stands still */
      if (mode === 'mix') { drift.p = Math.min(1.4, Math.max(-.4, (vh - r.top) / (vh + Math.min(r.height, vh)))); drift.on = band.isConnected && r.bottom > -100 && r.top < vh + 100 && r.right > 0 && r.left < innerWidth; if (drift.on && !drift.raf) drift.raf = requestAnimationFrame(drift.tick); lastY = scrollY; return; }
      if (!force && (r.bottom < -200 || r.top > vh + 200)) { lastY = scrollY; return; }
      const enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * .7))), exit = Math.min(1, Math.max(0, (vh * .55 - r.bottom) / (vh * .55)));
      for (const h of halls) h.ps.forEach((p, n) => { const q = h.fl[n];
        const e = still ? 1 : ease((enter * 1.5 - q.d) / .5), f = still ? 0 : ease((exit * 1.5 - q.d) / .5), a = 1 - e;   /* blown in from the left, blown out to the right, slice by slice */
        p.style.transform = a || f ? `translate(${((f - a) * q.dist).toFixed(1)}px,${((a + f) * q.dy).toFixed(1)}px) rotate(${((a - f) * q.rot).toFixed(1)}deg)` : '';
        p.style.opacity = (e * (1 - f)).toFixed(3); });
      if (mode === 'orange') { const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .75)));
        for (const h of halls) h.ps.forEach((el, n) => { const q = h.sl[n]; if (!q.c) return; const on = p > q.t; if (on !== q.on) { q.on = on; el.style.fill = on ? q.c : ORANGE; } }); }
      else if (mode === 'reveal') { const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .75)));
        for (const h of halls) { const on = p > h.t; if (on !== h.on) { h.on = on; h.g.style.fill = on ? h.warm : BLUE; } } }
      else if (mode === 'mix') {}
      else { budget += Math.abs(scrollY - lastY); while (budget > 110) { budget -= 110;   /* every little bit of scrolling, a couple of halls change colour */
          if (opt.slices) { const h = halls[Math.floor(Math.random() * halls.length)]; h.pc = h.pc.map(c => c === PAIRS_ALL[h.pair][0] ? PAIRS_ALL[h.pair][1] : PAIRS_ALL[h.pair][0]); h.ps.forEach((p, k) => p.style.fill = h.pc[k]); budget -= 110; continue; }   /* now and then a hall swaps its two colours */
          for (let n = 0; n < 1; n++) { const h = halls[Math.floor(Math.random() * halls.length)], ban = [h.c, ...h.nb.map(o => o.c)], opts = WARM.filter(c => !ban.includes(c)); if (!opts.length) continue; h.c = opts[Math.floor(Math.random() * opts.length)]; h.g.style.fill = h.c; } } }
      lastY = scrollY;
    };
    let raf = 0; const onScroll = () => { if ((mode === 'mix' && opt.stay) || !band.isConnected || band.offsetLeft < -2000 || (band.offsetParent && band.offsetParent.offsetLeft < -2000)) return; if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
    addEventListener('scroll', onScroll, { passive: true }); let rt = 0; let et = 0; let built = false; new ResizeObserver(() => { if (!built) return; band._edge && band._edge(); clearTimeout(rt);   /* (the edge is redone once the band has finished growing or shrinking: no flicker on the way) */ rt = setTimeout(build, 140); }).observe(band);
    const first = () => { if (built) return; built = true; build(); };   /* built only as it nears the screen, so the page opens quickly */
    if (band.getBoundingClientRect().top < innerHeight * 2.2) first(); else { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); first(); } }, { rootMargin: '160% 0px' }); io.observe(band); }
    return { build: () => { built = true; build(); }, update };
  };
})();
