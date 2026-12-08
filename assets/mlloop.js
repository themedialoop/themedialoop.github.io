/* The opening of the home page.

   It opens close on the medialoop wordmark, which sits in the middle of Chicago's Loop: a rounded ring of dots on a blue field. Scrolling plays
   the scene, one to one, forwards and backwards: the view pulls back, the Loop and the wordmark in it growing smaller together (the wordmark is
   always the Loop's width, at the Loop's centre), while the 'L' lines run out from the Loop to the ends of the system. Then the description card,
   which is ordinary page content, slides up beneath the Loop at the speed of the scroll, and everything moves on together.

   Nothing holds the scroll and nothing waits on a timer: the scene is pinned by the browser itself (position: sticky) and only what is drawn
   inside it follows the scroll. The map is a diagram, turned so the lake is up; the Loop is drawn large and the rest smaller round it, as transit
   maps do, so the wordmark stays a readable size. Every dot is cut by hand; open circles carry the logo's i-dot as their hole. */
(() => {
  const home = document.getElementById('home'), pg = document.getElementById('mo'); if (!home || !pg) return;
  const R = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches; R.classList.add('mi-on');
  window.mlVirt = true; window.mlCardGo = () => true;   /* (the card is simply there, in its place on the page: it is the page that brings it into view) */
  const DPR = Math.min(3, devicePixelRatio || 1), CREAM = '#f2eedd', GOLD = '#e7aa4d', A = 1, B = 1.3;
  const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, md = (a, b) => ((a % b) + b) % b, lerp = (a, b, t) => a + (b - a) * t, ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  /* the whole system, out to the ends of the lines (a diagram, not a survey: the Loop is drawn large, as transit maps do) */
  /* the 'L' as it really runs, in miles from State and Madison ([east, south]; the Loop about .6 of a mile across), then drawn as a diagram: the Loop
     large, and the lines beyond it drawn true for the first few miles and drawn in closer toward their far ends, so the whole system fits */
  const GM = [
    { n: 'red', p: [[-1.6, -9.5], [-1.45, -7], [-1.15, -5.75], [-1.1, -4], [-1.05, -3], [-.85, -2], [-.2, -1.4], [0, -.6], [0, -.3]] },
    { n: 'red s', p: [[0, .3], [0, 1.5], [-.25, 2.75], [-.25, 4], [-.25, 7], [-.15, 11.9]] },
    { n: 'purple', p: [[-1.4, -12.5], [-1.75, -9.6], [-1.6, -7], [-1.3, -5.75], [-1.25, -4.1], [-1.15, -2.5], [-.65, -1.6], [-.45, -.8], [-.3, -.3]] },
    { n: 'yellow', p: [[-1.75, -9.6], [-2.6, -10.3], [-3.4, -11.8]] },
    { n: 'brown', p: [[-.3, -.3], [-.5, -.7], [-.6, -1.1], [-.85, -1.9], [-1, -2.5], [-1.05, -4], [-1.7, -4.4], [-2.1, -4.3], [-2.3, -5.5], [-3, -5.9], [-4.25, -5.9]] },
    { n: 'blue o', p: [[-.3, -.15], [-.9, -.6], [-1.9, -1.5], [-2.4, -2.1], [-3.4, -2.9], [-3.9, -3.25], [-5.1, -4.9], [-6.7, -6], [-8.8, -7.2], [-10.5, -7.4], [-14, -7.6]] },
    { n: 'blue f', p: [[-.3, .3], [-.6, .6], [-1, .6], [-4, .6], [-6, .6], [-9.5, .6]] },
    { n: 'green w', p: [[-.3, -.25], [-.6, -.25], [-2.1, -.25], [-4, -.2], [-6, -.2], [-9, -.2]] },
    { n: 'pink', p: [[-.3, -.1], [-.6, -.1], [-1.95, -.1], [-2.1, .1], [-2.1, .5], [-2.15, 1.8], [-2.5, 2.75], [-4, 2.75], [-5, 2.75], [-6.75, 2.75]] },
    { n: 'orange', p: [[.1, .3], [.1, 1.5], [-.5, 1.9], [-1, 2.3], [-2.1, 2.9], [-2.75, 4.4], [-3, 4.6], [-4, 5.2], [-5, 6], [-6, 7.4]] },
    { n: 'green s', p: [[.3, .3], [.25, 1.5], [.25, 2.75], [.1, 4.4], [.1, 6.9], [.6, 7.85], [1, 7.9]] },
    { n: 'green a', p: [[.1, 6.9], [-.3, 7.85], [-1.9, 7.9]] }
  ];
  const cvm = (v, lim) => Math.abs(v) <= .3 ? v / .3 * lim : Math.sign(v) * (lim + Math.abs(v) - .3), GREATER = GM.map(l => ({ n: l.n, p: l.p.map(([e, so]) => [cvm(e, A), cvm(so, B)]) }));
  const SQ = a => a <= 3 ? a : 3 + (a - 3) * .45;   /* (miles past the Loop: the first three as they are, the rest drawn in to a little under half) */
  const chaikin = (p, n) => { for (let k = 0; k < n; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(p[p.length - 1]); p = o; } return p; };

  function makeMap(Wc, Hc, u, Lx, Ly, g, extra, opt) {
    const rot = opt && opt.rot, kI = opt && opt.warp ? opt.warp.kIn : u, kO = opt && opt.warp ? opt.warp.kOut : u, polys = [];
    /* the Loop is drawn at one scale and everything outside it at a smaller one, the way transit maps enlarge downtown: it is what lets the
       wordmark inside the Loop stay a readable size while the lines still reach the far ends of the system on the same screen */
    const wf = (v, lim) => Math.abs(v) <= lim ? v * kI : Math.sign(v) * (lim * kI + (Math.abs(v) - lim) * kO);
    const kX = opt && opt.warp ? opt.warp.kX : kO, kY = opt && opt.warp ? opt.warp.kY : kO, ax = (v, lim, k) => { const a = Math.abs(v) - lim; return a <= 0 ? v * kI : Math.sign(v) * (lim * kI + SQ(a) * k); }, wx = v => ax(v, B, kX);   /* (on a phone the far ends of the lines, O'Hare and Midway and the north, are drawn in closer, so every line that runs west is on the screen) */
    const P = rot ? q => [Lx + wx(q[1]), Ly - ax(q[0], A, kY)] : q => [Lx + wf(q[0], A), Ly + wf(q[1], B)], hx = (rot ? B : A) * kI, hy = (rot ? A : B) * kI, TRpx = g * .96;   /* (three rings, fitted tight: the space between two is barely more than a swollen dot) */
    let seed = 20261206; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const dense = (p, st) => { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / st)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
    /* home-sewn: every line wanders a little off true, the way a hand-stitched line does; the rings too, a little less */
    const sew = (p, amp, closed, fix) => { let tot = 0; const S = [0]; for (let i = 1; i < p.length; i++) { tot += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); S.push(tot); }
      let c1 = closed ? Math.max(1, Math.round(tot / (g * 14))) : tot / (g * 14), c2 = closed ? Math.max(2, Math.round(tot / (g * 3.1))) : tot / (g * 3.1), f1 = rnd() * 6.283, f2 = rnd() * 6.283; if (fix) { if (fix.c1) ({ c1, c2, f1, f2 } = fix); else Object.assign(fix, { c1, c2, f1, f2 }); }   /* (fix: the same wobble for every ring, so the three run side by side) */
      return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = S[i] / (tot || 1) * 6.283, w = amp * (.62 * Math.sin(c1 * s + f1) + .38 * Math.sin(c2 * s + f2)) * (closed ? 1 : Math.min(1, S[i] / (g * 3)));
        return [q[0] - dy / l * w, q[1] + dx / l * w]; }); };
    const rfix = {}; for (const off of [0, TRpx, TRpx * 2]) { const ex = hx + off, ey = hy + off, r = Math.min(hx, hy) * .8 + off, pts = [], arc = (ox, oy, a0) => { for (let k = 0; k <= 8; k++) { const a = a0 + k / 8 * Math.PI / 2; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } };
      arc(Lx + ex - r, Ly - ey + r, -Math.PI / 2); arc(Lx + ex - r, Ly + ey - r, 0); arc(Lx - ex + r, Ly + ey - r, Math.PI / 2); arc(Lx - ex + r, Ly - ey + r, Math.PI); pts.push(pts[0]);
      const sw = sew(sew(dense(pts, g * .4), g * .9, true, rfix), g * .06, true);   /* (one big shared wobble, so the rings bend together like a hand-drawn loop, and a small one of each ring's own) */ sw[sw.length - 1] = sw[0]; polys.push({ p: sw, ring: true, ri: Math.round(off / TRpx), r2: off > TRpx, spd: off > TRpx ? .58 : 1 }); }   /* the Loop: three rings of track, round the wordmark; the outer one's trains run slower */
    for (const l of GREATER) polys.push({ p: sew(dense(chaikin(l.p.map(P), 2), g * .4), g * .32, false) });   /* (the Red Line is drawn across the Loop, over the wordmark) */
    for (const e of extra || []) polys.push({ p: chaikin(e, 2) });
    const clear = (x, y) => { const rr = Math.min(hx, hy) * .8, qx = Math.abs(x - Lx) - (hx - rr), qy = Math.abs(y - Ly) - (hy - rr); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr < -g * .45; };   /* (inside the inner ring, following its rounded corners, so the ring keeps every dot) */   /* inside the Loop's inner ring: the wordmark's */
    const key = (x, y) => Math.floor(x / g) * 100003 + Math.floor(y / g);
    const rc = Math.min(hx, hy) * .8, band = (x, y) => { const qx = Math.max(Math.abs(x - Lx) - (hx - rc), 0), qy = Math.max(Math.abs(y - Ly) - (hy - rc), 0); return Math.hypot(qx, qy) - rc < TRpx; };   /* inside the Loop's second ring: no field dots in there */
    /* the tracks first: a dot every step along each line, each cut a different size (some a good deal bigger, some smaller, as in the Loop map
       that sat at the foot of the page), set a touch off the line by hand, about one in six an open circle. No two touch. */
    const ld = [], lgrid = new Map(), addL = d => { ld.push(d); const k = key(d.x, d.y); (lgrid.get(k) || lgrid.set(k, []).get(k)).push(d); };
    const room = (x, y, R, lv, sc = 1, ign = 0) => { let m = 1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = lgrid.get(key(x + i * g, y + j * g)); if (c) for (const d of c) if (d.lv <= lv && !(ign && d.r2)) m = Math.min(m, Math.hypot(d.x - x, d.y - y) - d.R * sc); } return m; };   /* (sc: the dots' size in the map at the zoom where they are seen; close in they take up less of it) */
    [...polys.keys()].sort((a, b) => (polys[b].ring ? 1 : 0) - (polys[a].ring ? 1 : 0))   /* (all three of the Loop's rings first, whole and evenly set; the lines give way where they meet them) */.forEach(li => { const pl = polys[li], p = pl.p, seg = [];   /* (the Loop's outer ring last: it gives way to the lines, which must run on without a gap once it fades) */
 let tot = 0; for (let i = 0; i < p.length - 1; i++) { const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); seg.push(L); tot += L; } pl.len = tot;
      const n = Math.max(1, Math.round(tot / (g * 1.05))), sp = tot / n / 2, cnt = pl.ring ? n * 2 : n * 2 + 1; let si = 0, acc = 0;
      for (const pass of [0, 1]) { si = 0; acc = 0; for (let ni = pass; ni < cnt; ni += 2) { const want = ni * sp + (pl.ring ? (pl.ri % 2) * sp * .999 : 0);   /* (neighbouring rings set half a step apart, like bricks) */ while (si < seg.length - 1 && acc + seg[si] < want) { acc += seg[si]; si++; } const f = (want - acc) / (seg[si] || 1), a = p[si], b2 = p[si + 1], x = a[0] + (b2[0] - a[0]) * f, y = a[1] + (b2[1] - a[1]) * f;
        if (x < -g * 2 || x > Wc + g * 2 || y < -g * 2 || y > Hc + g * 2) continue;
        if (clear(x, y)) continue;   /* (under the wordmark: the Red Line's own row is laid out below) */
        const lv = pass, X = x + (rnd() - .5) * g * .08, Y = y + (rnd() - .5) * g * .08, u0 = rnd(), sz = (.307 * 1.15 / .326) * (.94 + .12 * u0);   /* (a track's dots average 15% bigger than the field's, each a shade different) */
        let R = g * .326 * sz; const sc = lv ? .55 : 1, m = (room(X, Y, R, lv, sc) - g * (lv ? .05 : .12)) / sc; if (m < g * .19) continue; if (R > m) R = m;
        addL({ x: X, y: Y, s: want, li, rd: 0, r2: pl.r2 ? 1 : 0, hv: rnd(), op: rnd() < (pl.ring ? .2 : .17) ? 1 : 0, lv, R, sz: R / (g * .326) * (pl.ring ? .88 + rnd() * .2 : 1) }); } } });
    /* the Red Line across the Loop, laid out on its own so it meets the ring cleanly: one row of dots the same size and spacing as the ring's,
       running from the ring on one side to the ring on the other, evenly spaced, its first and last dots one step in from the ring's own */
    { const ri = polys.findIndex(pl => pl.red); if (ri >= 0) { for (let i = ld.length - 1; i >= 0; i--) if (ld[i].li === ri && clear(ld[i].x, ld[i].y)) ld.splice(i, 1);
      const pr = polys[ri].p; let yR = null; for (let i = 0; i < pr.length - 1; i++) { const a = pr[i], b = pr[i + 1]; if ((a[0] - Lx) * (b[0] - Lx) <= 0 && a[0] !== b[0]) { yR = a[1] + (b[1] - a[1]) * (Lx - a[0]) / (b[0] - a[0]); break; } }
      if (yR != null && false) { const xL = Lx - hx, xR = Lx + hx, n = Math.max(2, Math.round((xR - xL) / (g * 1.04))), sp = (xR - xL) / n;
        for (let i = 1; i < n * 4; i++) { const x = xL + i * sp / 4; ld.push({ x, y: yR, s: x - xL, li: ri, rd: 1, hv: hsh(i * 1.93 + 7), op: hsh(i * 31.7 + 3) < .2 ? 1 : 0, lv: i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2, R: g * .326, sz: 1 }); }   /* (with the same in-between dots as the ring, so close in it keeps the ring's spacing exactly) */
        if (0) for (let i = 1; i < n * 2 - 1; i++) for (const sd of [-1, 1]) { const x = xL + (i + .5) * sp / 2; ld.push({ x, y: yR + sd * g * .62, s: x - xL, li: ri, rd: 2, hv: hsh(i * 5.3 + sd), op: hsh(i * 3.3 + sd) < .3 ? 1 : 0, lv: 1, R: g * .326, sz: 1 }); } } } }   /* and a row of small dots either side, each set in a gap of the line's */
    /* then the field, round the tracks, with only a thin line of blue left between a track and its neighbours: first a scatter of the bigger
       cut-outs (octagons, squares, hexagons, stars), then an even, slightly shaken grid of dots between everything. */
    const fd = [], fgrid = new Map(), addF = d => { fd.push(d); const k = key(d.x, d.y); (fgrid.get(k) || fgrid.set(k, []).get(k)).push(d); };
    const roomF = (x, y, L, sc = 1) => { let m = 1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = fgrid.get(key(x + i * g, y + j * g)); if (c) for (const d of c) if ((d.L || 0) <= L) m = Math.min(m, Math.hypot(d.x - x, d.y - y) - d.R * sc); } return m; };
    /* just outside the Loop the field falls into line: three rows of plain dots that follow the rings' shape (and their wobble), then, all at
       once, the open scatter. Not a slow swirl into the Loop: a clear edge where the field starts to keep the Loop's shape. */
    { const gaps = [], jit = [];   /* (no extra row: the rings alone, so the Loop reads clean) */   /* (one row only: more read as extra rings) */ let o = TRpx * 2;
      gaps.forEach((gp, j) => { o += g * gp; const ex = hx + o, ey = hy + o, r = rc + o, pts = [], arc = (ox, oy, a0) => { for (let k = 0; k <= 8; k++) { const a = a0 + k / 8 * Math.PI / 2; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } };
        arc(Lx + ex - r, Ly - ey + r, -Math.PI / 2); arc(Lx + ex - r, Ly + ey - r, 0); arc(Lx - ex + r, Ly + ey - r, Math.PI / 2); arc(Lx - ex + r, Ly - ey + r, Math.PI); pts.push(pts[0]);
        const p = sew(sew(dense(pts, g * .4), g * .24, true, rfix), g * .06, true); let tot = 0; const S = [0]; for (let i = 1; i < p.length; i++) { tot += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); S.push(tot); }
        const n = Math.round(tot / (g * (1.02 + .04 * j))), st = tot / n; let si = 0;
        for (let i = 0; i < n; i++) { const want = (i + (j % 2 ? .5 : 0)) * st; while (si < S.length - 2 && S[si + 1] < want) si++; const f = (want - S[si]) / ((S[si + 1] - S[si]) || 1), x = p[si][0] + (p[si + 1][0] - p[si][0]) * f + (rnd() - .5) * g * jit[j] * 2, y = p[si][1] + (p[si + 1][1] - p[si][1]) * f + (rnd() - .5) * g * jit[j] * 2;
          if (x < -g || x > Wc + g || y < -g || y > Hc + g) continue; const h2 = rnd(), sz = .9 + .2 * h2, Rr = g * .31 * sz; if (room(x, y, Rr, 0) < Rr + g * .12 || roomF(x, y, 0) < Rr + g * .1) continue;
          addF({ x, y, h: rnd() * .86, h2: h2 * .97, R: Rr, sz, L: 0, ec: 1 }); } }); }
    /* here and there along the lines, a few more dots and cut-outs gathered close beside the track, as if sewn on for decoration */
    polys.forEach((pl, li) => { if (pl.ring || pl.red) return; const p = pl.p, ph = rnd() * 9; let acc = 0, side = 1;
      for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += L; if (acc < g * .9) continue; acc = 0;
        const s0 = i * g * .4, on = Math.sin(s0 / (g * 9) + ph) + .5 * Math.sin(s0 / (g * 3.7) + ph * 2); if (on < .55) continue;
        side = rnd() < .7 ? -side : side; const nx = -(b[1] - a[1]) / (L || 1), ny = (b[0] - a[0]) / (L || 1), off = g * (.86 + rnd() * .3), x = b[0] + nx * off * side, y = b[1] + ny * off * side;
        if (x < -g || x > Wc + g || y < -g || y > Hc + g || band(x, y)) continue; const u1 = rnd(), sz = u1 < .3 ? .95 + rnd() * .25 : .84 + rnd() * .26, R = g * .31 * sz;
        if (room(x, y, R, 0) < R + g * .12 || roomF(x, y, 0) < R + g * .14) continue; addF({ x, y, h: rnd() * .88, h2: rnd() * .97, R, sz, L: 0, pc: u1 < .38 ? 1 + Math.floor(rnd() * 4) : 0 }); } });
    { const fs = g * 5.6; for (let y = -fs * .5, row = 0; y < Hc + fs; y += fs * .87, row++) for (let x = -fs * .5 + (row % 2) * fs * .5; x < Wc + fs; x += fs) { if (rnd() > .3) continue;
      const px = x + (rnd() - .5) * fs * .6, py = y + (rnd() - .5) * fs * .6, sz = 1.7 + rnd() * .7, R = g * .31 * sz; if (clear(px, py) || Math.abs(px - Lx) < hx + TRpx + R && Math.abs(py - Ly) < hy + TRpx + R) continue;
      if (room(px, py, R, 0) < R + g * .2) continue; addF({ x: px, y: py, h: rnd(), h2: rnd(), R, sz, pc: 1 + Math.floor(rnd() * 4) }); } }
    const field = (st, L, x0, y0, x1, y1) => { for (let y = y0, row = 0; y < y1; y += st * .87, row++) for (let x = x0 + (row % 2) * st * .5; x < x1; x += st) {
      const px = x + (rnd() - .5) * st * .42, py = y + (rnd() - .5) * st * .42, h2 = rnd(), sz = .84 + .3 * h2, R = g * .31 * sz; if (band(px, py)) continue;
      const sc = L ? .55 : 1; if (room(px, py, R, L ? 9 : 0, sc, 0) < R * sc + g * (L ? .08 : .16)) continue; if (roomF(px, py, L, sc) < R * sc + st * (L ? .3 : .2)) continue;
      addF({ x: px, y: py, h: rnd(), h2, R, sz, L }); } };
    field(g * 1.3, 0, -g, -g, Wc + g, Hc + g);
    /* then round the Loop, where its rings lean in and out and the even grid leaves holes, every hole is filled: dots, and now and then a cut-out, wherever one fits */
    { const near = (x, y) => { const qx = Math.abs(x - Lx) - (hx - rc), qy = Math.abs(y - Ly) - (hy - rc), m = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc; return m > 0 && m < TRpx * 2 + g * 7; };
      for (let k = 0; k < 9000; k++) { const x = Lx + (rnd() - .5) * (hx + TRpx * 2 + g * 8) * 2, y = Ly + (rnd() - .5) * (hy + TRpx * 2 + g * 8) * 2; if (!near(x, y) || clear(x, y)) continue;
        const h2 = rnd(), sz = .84 + .3 * h2, R = g * .31 * sz; if (room(x, y, R, 0, 1, 0) < R + g * .16) continue; if (roomF(x, y, 0) < R + g * 1.3 * .2) continue;
        const u = rnd(); addF({ x, y, h: u < .14 ? .94 + rnd() * .06 : rnd() * .9, h2, R, sz, L: 0 }); }
      for (let k = 0; k < 16000; k++) { const x = Lx + (rnd() - .5) * (hx + TRpx * 2 + g * 8) * 2, y = Ly + (rnd() - .5) * (hy + TRpx * 2 + g * 8) * 2; if (!near(x, y) || clear(x, y)) continue;   /* (and the closer-in dots too, so up close it is just as full) */
        const h2 = rnd(), sz = .84 + .3 * h2, R = g * .31 * sz; if (room(x, y, R, 9, .55, 0) < R * .55 + g * .08) continue; if (roomF(x, y, 1, .55) < R * .55 + g * .65 * .3) continue;
        addF({ x, y, h: rnd() * .9, h2, R, sz, L: 1 }); } }   /* (spaced a little more openly: the whole map, zoomed out, should breathe) */
    for (const fz of (opt && opt.fine) || []) field(g * .65, 1, fz.x0, fz.y0, fz.x1, fz.y1);   /* closer in, more dots come into view between these, so the field is as full up close as it is far out */
    /* close in, the Loop has not quite formed: its rings and the rows round them are loose, the dots a little astray and about a third of them
       not there yet; as the view pulls back they drift into place and the missing ones arrive, so the Loop takes shape as you scroll */
    const Mx = opt && opt.zmax || 2.6;
    for (const d of [...ld, ...fd]) { if (!d.ec || d.rd) continue;   /* (the rings themselves stay true: no dots astray or missing) */ const a = rnd() * 6.283, m = g * (.1 + rnd() * .16); d.fx = Math.cos(a) * m; d.fy = Math.sin(a) * m; if (rnd() < .16) d.hz = 1.25 + rnd() * (Mx - 1.25) * .85; }
    /* the Loop's rings keep the same tight spacing on the screen at every zoom: everything round the Loop is measured by how far it is from the
       inner ring, and that distance is drawn unzoomed for the rings and eased back into the map beyond them (so nothing opens a gap) */
    const sdf = (x, y) => { const qx = Math.abs(x - Lx) - (hx - rc), qy = Math.abs(y - Ly) - (hy - rc); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc; }, Mb = TRpx * 2 + g * 3.6, Mt = g * 22;
    for (const d of ld) d.ld = 1;
    for (const d of [...ld, ...fd]) { const m = sdf(d.x, d.y); if (m <= 0 || m > Mb + Mt || d.rd) continue; const e = .5, gx = sdf(d.x + e, d.y) - sdf(d.x - e, d.y), gy = sdf(d.x, d.y + e) - sdf(d.x, d.y - e), l = Math.hypot(gx, gy) || 1; d.m = m; d.nx = gx / l; d.ny = gy / l;
      if (0 && m - d.R < TRpx * 2 + g * .5 && !band(d.x, d.y)) d.n2 = 1; }   /* (field dots where the outer ring runs: they show once it has gone) */
    /* last, a check at several zooms on the way in, with every dot where it will really be drawn: wherever two would touch, the less important
       one goes (the Loop's rings first, then the lines, the outer ring, the close-in dots, the cut-outs, the field) */
    { const vis = (d, z) => d.hz && z > d.hz ? 0 : d.ld ? ( d.lv === 1 && z < 1.75 + .2 * d.hv ? 0 : d.lv === 2 ? 0 : 1) : (d.L === 1 && z < 1.75 + .2 * d.h ? 0 : d.n2 && z > 1.27 + .4 * d.h ? 0 : 1);
      const pri = d => d.ld ? (d.rd ? 9 : polys[d.li].ring && !d.lv ? 0 : !d.lv ? 1 : 3) : d.pc && d.sz > 1.5 ? 4 : d.L ? 6 : 5;
      const all = [...ld, ...fd].filter(d => !d.rd).sort((a, b) => pri(a) - pri(b));
      for (let zi = 0; zi <= 8; zi++) { const z = 1 + (Mx - 1) * zi / 8, Sz = 1 + .06 * (z - 1), zr = Math.pow(z, .12), cs = g * 1.2 * z, G2 = new Map();
        for (const d of all) { if (d.dead || !vis(d, z)) continue; let X = (d.x - Lx) * z, Y = (d.y - Ly) * z; if (d.m != null) { const m = d.m, w = m <= Mb ? m * (Sz - z) : Mb * (Sz - z) * (1 - ease((m - Mb) / Mt)); X += d.nx * w; Y += d.ny * w; }
          if (d.fx) { const F = ease((z - 1.15) / (Mx - 1.15)); X += d.fx * F; Y += d.fy * F; }
          if (z > 1 && (Math.abs(X) > Wc * 1.2 || Math.abs(Y) > Hc * 1.2)) continue; const r = d.R * zr, gx = Math.floor(X / cs), gy = Math.floor(Y / cs); let hit = false;
          for (let i = -1; i <= 1 && !hit; i++) for (let j = -1; j <= 1 && !hit; j++) { const c = G2.get((gx + i) * 100003 + gy + j); if (c) for (const q of c) if (Math.hypot(q[0] - X, q[1] - Y) < q[2] + r + g * (q[3] && d.ld && d.li != null && polys[d.li].ring ? .06 : .24)) { hit = true; break; }   /* (ring beside ring needs only a hair of room: the rings are set tight on purpose, and none of their dots is lost) */   /* (room enough that breathing and wandering never bring two together) */ }
          if (hit) { d.dead = 1; continue; } const k = gx * 100003 + gy; (G2.get(k) || G2.set(k, []).get(k)).push([X, Y, r, d.ld && d.li != null && polys[d.li].ring ? 1 : 0]); } }
      for (const A of [ld, fd]) for (let i = A.length - 1; i >= 0; i--) if (A[i].dead) A.splice(i, 1); }
    /* no broken lines: where two lines run too close to both keep their dots, one shows and the other's scraps go (any run of fewer than four dots), so what is left reads as whole track, not a dotted line with holes */
    { const by = new Map(); for (const d of ld) if (!d.rd && !d.lv && !polys[d.li].ring) (by.get(d.li) || by.set(d.li, []).get(d.li)).push(d);
      const drop = new Set(); for (const [li, a] of by) { a.sort((u, v) => u.s - v.s); let st = 0; for (let i = 1; i <= a.length; i++) if (i === a.length || a[i].s - a[i - 1].s > g * 1.7) { if (i - st < 4) for (let k = st; k < i; k++) drop.add(a[k]); st = i; } }
      for (let i = ld.length - 1; i >= 0; i--) if (drop.has(ld[i])) ld.splice(i, 1); }
    /* ten little dots, by hand, in the ten breaks round the Loop that were marked on a phone (given as places on the opening screen, measured from the Loop's centre; close in only) */
    { const Z = opt && opt.zmax || 2, Sz0 = 1 + .06 * (Z - 1), MB = TRpx * 2 + g * 3.6, MT = g * 22, sdf0 = (x, y) => { const qx = Math.abs(x - Lx) - (hx - rc), qy = Math.abs(y - Ly) - (hy - rc); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rc; };
      const scr = (x, y) => { let X = (x - Lx) * Z, Y = (y - Ly) * Z; const m = sdf0(x, y); if (m > 0 && m <= MB + MT) { const e = .5, gx = sdf0(x + e, y) - sdf0(x - e, y), gy = sdf0(x, y + e) - sdf0(x, y - e), l = Math.hypot(gx, gy) || 1, w = m <= MB ? m * (Sz0 - Z) : MB * (Sz0 - Z) * (1 - ease((m - MB) / MT)); X += gx / l * w; Y += gy / l * w; } return [X, Y]; };
      const all2 = [...ld, ...fd].map(d => [d, scr(d.x, d.y)]), k = W0 => W0 / 390;
      for (const [sx0, sy0] of [[-86, -128], [121, -122], [-156, -74], [-187, -15], [166, -71], [184, 15], [161, 117], [-91, 148], [-1, 143]]) {
        const sx = sx0 * k(Wc), sy = sy0 * k(Wc); let best = null, bd = 1e9;
        for (let a = 0; a < 400; a++) { const ang = rnd() * 6.283, rr = Math.sqrt(rnd()) * g * 2.2 * Z, tx = sx + Math.cos(ang) * rr, ty = sy + Math.sin(ang) * rr;
          let x = Lx + tx / Z, y = Ly + ty / Z; for (let it = 0; it < 6; it++) { const q = scr(x, y); x += (tx - q[0]) / Z; y += (ty - q[1]) / Z; }
          const q = scr(x, y), R = g * .31 * .74, rs = R * Math.pow(Z, .12); if (clear(x, y)) continue;
          if (all2.some(([d, p]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d.R * Math.pow(Z, .12) + rs + g * .35)) continue;
          const dd = Math.hypot(q[0] - sx, q[1] - sy); if (dd < bd) { bd = dd; best = [x, y, q]; } }
        if (best) { const d = { x: best[0], y: best[1], h: rnd() * .7, h2: rnd(), R: g * .31 * .74, sz: .74, L: 1 }; { const m = sdf0(d.x, d.y); if (m > 0 && m <= MB + MT) { const e = .5, gx = sdf0(d.x + e, d.y) - sdf0(d.x - e, d.y), gy = sdf0(d.x, d.y + e) - sdf0(d.x, d.y - e), l = Math.hypot(gx, gy) || 1; d.m = m; d.nx = gx / l; d.ny = gy / l; } } fd.push(d); all2.push([d, best[2]]); } }
      /* two more, by hand, in the dip just inside the top of the Loop marked on a phone (inside the ring, but well clear of the wordmark) */
      for (const [sx0, sy0, tight] of [[-94, -141, 1], [-77, -141, 1], [-106, 145, 0], [-70, 148, 0]]) { const sx = sx0 * k(Wc), sy = sy0 * k(Wc); let best = null, bd = 1e9, bs = .74;
        for (const szT of tight ? [.74, .56] : [.74]) { for (let a = 0; a < 600; a++) { const ang = rnd() * 6.283, rr = Math.sqrt(rnd()) * g * (tight ? .9 : 1.6) * Z, tx = sx + Math.cos(ang) * rr, ty = sy + Math.sin(ang) * rr;
          let x = Lx + tx / Z, y = Ly + ty / Z; for (let it = 0; it < 6; it++) { const q = scr(x, y); x += (tx - q[0]) / Z; y += (ty - q[1]) / Z; }
          const q = scr(x, y), R = g * .31 * szT, rs = R * Math.pow(Z, .12); if (sdf0(x, y) < -g * 1.6) continue;
          if (all2.some(([d, p]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d.R * Math.pow(Z, .12) + rs + g * (tight ? .14 : .35))) continue;
          const dd = Math.hypot(q[0] - sx, q[1] - sy); if (dd < bd) { bd = dd; best = [x, y, q]; bs = szT; } } if (best && bd < g * .5 * Z) break; }   /* (as close to the mark as a dot fits; a smaller one if that is what fits) */
        if (best) { const d = { x: best[0], y: best[1], h: rnd() * .7, h2: rnd(), R: g * .31 * bs, sz: bs, L: 1, keep: 1 }; fd.push(d); all2.push([d, best[2]]); } }
      /* and ten more, nestled into the cracks and bumps of the rings: the ten roomiest gaps along them, each given a small dot */
      const band = (x, y) => { const m = sdf0(x, y); return m > -g * .2 && m < TRpx * 2 + g * .4; }, picks = [];
      for (let a = 0; a < 6000; a++) { const x = Lx + (rnd() - .5) * (hx + TRpx * 2 + g) * 2, y = Ly + (rnd() - .5) * (hy + TRpx * 2 + g) * 2; if (!band(x, y) || clear(x, y)) continue;
        const q = scr(x, y); if (Math.abs(q[0]) > Wc * .55 || Math.abs(q[1]) > Hc * .5) continue; let cl = 1e9; for (const [d, p] of all2) { const v = Math.hypot(p[0] - q[0], p[1] - q[1]) - d.R * Math.pow(Z, .12); if (v < cl) cl = v; }
        picks.push([cl, x, y, q]); }
      picks.sort((u, v) => v[0] - u[0]); let n10 = 0; const R2 = g * .31 * .74 * Math.pow(Z, .12);
      for (const [cl, x, y, q] of picks) { if (n10 >= 10) break; if (cl < R2 + g * .3) break; if (all2.some(([d, p]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d.R * Math.pow(Z, .12) + R2 + g * .3)) continue;
        const d = { x, y, h: rnd() * .7, h2: rnd(), R: g * .31 * .74, sz: .74, L: 1 }; { const m = sdf0(x, y); if (m > 0 && m <= MB + MT) { const e = .5, gx = sdf0(x + e, y) - sdf0(x - e, y), gy = sdf0(x, y + e) - sdf0(x, y - e), l = Math.hypot(gx, gy) || 1; d.m = m; d.nx = gx / l; d.ny = gy / l; } }
        fd.push(d); all2.push([d, q]); n10++; } }
    return { ld, fd, polys, g, Lx, Ly, u, P, hx, hy, TRpx, Mb, Mt, Mx };
  }

  /* Every dot is cut by hand. Each kind (a dot, an open circle, a square, a hexagon, an octagon, a Netsch star) is cut out several times over,
     each one a little differently: never quite round, a flat here, a corner a shade off, the hole of an open circle not quite in the middle.
     They are cut once, at the start, and stamped where they are needed. */
  const SP = (() => { let sd = 77123; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, S = 144, R0 = 52, C = S / 2;
    const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const blob = (x, R, wob, n) => { const pts = []; const a0 = rn() * 6.2832; for (let k = 0; k < n; k++) { const a = a0 + (k + (rn() - .5) * .5) / n * 6.2832, r = R * (1 + (rn() - .5) * wob); pts.push([C + Math.cos(a) * r, C + Math.sin(a) * r]); }
      if (rn() < .35) { const k = Math.floor(rn() * n); pts[k][0] = C + (pts[k][0] - C) * .95; pts[k][1] = C + (pts[k][1] - C) * .95; }   /* a flat, where the scissors went straight */
      x.beginPath(); for (let k = 0; k < n; k++) { const p0 = pts[k], p1 = pts[(k + 1) % n], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; k ? x.quadraticCurveTo(p0[0], p0[1], mx, my) : x.moveTo(mx, my); } const p0 = pts[0], p1 = pts[1]; x.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); x.closePath(); };
    const ngon = (x, R, n, rot) => { const P = []; for (let k = 0; k < n; k++) { const a = rot + (k + (rn() - .5) * .26) / n * 6.2832, r = R * (1 + (rn() - .5) * .17); P.push([C + Math.cos(a) * r, C + Math.sin(a) * r]); }
      /* cut by hand: no two corners alike, each side a little bowed or bent where the scissors wandered, the corners just softened */
      x.beginPath(); for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], c = P[(k + 2) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = (rn() - .5) * L * .09, t = .1 + rn() * .06;
        const s0 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s1 = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t], n0 = [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t];
        k ? x.lineTo(s0[0], s0[1]) : x.moveTo(s0[0], s0[1]); x.quadraticCurveTo(m[0] + nx * w, m[1] + ny * w, s1[0], s1[1]); x.quadraticCurveTo(b[0], b[1], n0[0], n0[1]); } x.closePath(); };
    const make = (col, fn, cnt) => Array.from({ length: cnt }, () => { const c = cv(), x = c.getContext('2d'); x.fillStyle = col; fn(x); const mips = [c]; let src = c; for (let k = 1; k < 4; k++) { const m = document.createElement('canvas'); m.width = m.height = S >> k; const mx = m.getContext('2d'); mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high'; mx.drawImage(src, 0, 0, m.width, m.height); mips.push(m); src = m; } return mips; });   /* each cut-out is kept at four sizes, each half the last: a dot is stamped from the size just above the one it needs, so it is never squeezed down hard and its edge stays clean */
    const dot = x => { blob(x, R0, .075, 10); x.fill(); }, open = x => { blob(x, R0, .065, 10); x.fill(); x.globalCompositeOperation = 'destination-out'; if (window.mlIHole) { x.translate(C + (rn() - .5) * R0 * .1, C + (rn() - .5) * R0 * .1); x.scale(R0 * 1.15, R0 * 1.15); x.fill(mlIHole(Math.floor(rn() * 3))); } else { blob(x, R0 * .5, .2, 8); x.fill(); } };   /* an open circle is a hand-cut dot with the hole every open circle on the site has: the dot over the i in the medialoop logo, turned its own way */
    const set = col => ({ dot: make(col, dot, 14), open: make(col, open, 10), sq: make(col, x => { ngon(x, R0 * 1.12, 4, rn() * 6); x.fill(); }, 8), hex: make(col, x => { ngon(x, R0 * 1.07, 6, rn() * 6); x.fill(); }, 7), oct: make(col, x => { ngon(x, R0 * 1.05, 8, rn() * 6); x.fill(); }, 7), star: make(col, x => { const r = rn() * 6; ngon(x, R0 * 1.07, 4, r); x.fill(); ngon(x, R0 * 1.07, 4, r + .7854 + (rn() - .5) * .2); x.fill(); }, 7) });
    return { S, R0, cream: set(CREAM), gold: set(GOLD), red: set('#e0503c') }; })();
  const stamp = (ctx, mips, X, Y, r) => { const w = r / SP.R0 * SP.S, need = r * DPR, k = need >= SP.R0 * .5 ? 0 : need >= SP.R0 * .25 ? 1 : need >= SP.R0 * .125 ? 2 : 3; ctx.drawImage(mips[k], X - w / 2, Y - w / 2, w, w); };

  /* the trains' clock: they run at a steady pace, and faster while you scroll (the harder the scroll, the faster), easing back after */
  let TS = 0, TL = null, BO = 0, LSY = 0, LST = 0; addEventListener('scroll', () => { const n = performance.now(), v = Math.abs(scrollY - LSY) / Math.max(16, n - LST); LSY = scrollY; LST = n; BO = Math.min(5, Math.max(BO, v * 2.5)); }, { passive: true });
  const at = (pl, sd) => { if (!pl.S) { pl.S = [0]; for (let i = 1; i < pl.p.length; i++) pl.S.push(pl.S[i - 1] + Math.hypot(pl.p[i][0] - pl.p[i - 1][0], pl.p[i][1] - pl.p[i - 1][1])); } const S = pl.S, L = S[S.length - 1]; if (pl.ring) sd = ((sd % L) + L) % L; else sd = Math.max(0, Math.min(L, sd));
    let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < sd) lo = m; else hi = m; } const f = (sd - S[lo]) / ((S[hi] - S[lo]) || 1), A = pl.p[lo], B = pl.p[hi]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; };   /* a point a given way along a line */
  function draw(ctx, M, cam, t, o) {
    { const dt = TL == null ? 0 : Math.min(.1, Math.max(0, t - TL)); TL = t; BO *= Math.pow(.2, dt); TS += dt * 5 * (1 + BO * 2); }
    const { z, cx, cy } = cam, g = M.g, Wv = o.Wv, Hv = o.Hv;
    const clr = (X, Y) => { let k = 1; for (const c of o.clear || []) { if (c.k <= 0) continue; const dx = Math.max(c.x0 - X, 0, X - c.x1), dy = Math.max(c.y0 - Y, 0, Y - c.y1), f = Math.min(1, Math.hypot(dx, dy) / (c.soft || 18)); k = Math.min(k, 1 - c.k * (1 - f)); } return k; };
    /* every dot is a little alive: it breathes and drifts a touch, each in its own time. And the dots arrive: they come up softly in a ring that widens from the
       Loop, the lines running out just ahead of the field. */
    const live = !still && o.live, arr = o.arr == null || still ? 9 : o.arr, back = a => a <= 0 ? 0 : a >= 1 ? 1 : 1 - Math.pow(1 - a, 3);   /* (eases in to its size and stops: no bounce) */
    const blow = (X, h, lead) => { if (arr > 4.4) return 1; const a = (arr - X / Wv * 1.15 - h * .7 + (lead ? .25 : 0)) / 1.7; return a <= 0 ? 0 : a >= 1 ? 1 : 1 - Math.pow(1 - a, 4); };   /* the dots arrive on the breeze: blown in from the left in gusts, each on its own wavering path, slowing as they settle into place */
    const gust = (pb, h) => { const q = (1 - pb) * (1 - pb); return [-q * Wv * .3, q * Math.sin(h * 31 + arr * 1.3) * g * 1.6]; };   /* (a slow, even drift that settles: no snap, no flash) */
    const pz = ease((z - 1) / (M.Mx - 1)), Fm = ease((z - 1.15) / (M.Mx - 1.15)), zr = Math.pow(z, .12), a2 = ease((z - 1.2) / .5), Sz = 1 + .06 * (z - 1), wd = m => m <= M.Mb ? m * (Sz - z) : M.Mb * (Sz - z) * (1 - ease((m - M.Mb) / M.Mt));   /* (a2: the Loop's outer ring, close in only. wd: how far a dot near the Loop is drawn in from where the zoom alone would put it, so the rings stay tight) */   /* dots keep very nearly the same size on the screen at every zoom: closing in spreads them apart and brings more of them into view between, it does not blow them up */
    const Y0 = o.y0 || 0, Y1 = o.y1 == null ? Hv : o.y1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, Wv, Hv);   /* only the band of the scene that is on the screen is drawn */
    const rip = (d, pl) => { if (pl.out == null) { const p0 = pl.p[0], p1 = pl.p[pl.p.length - 1]; pl.out = Math.hypot(p0[0] - M.Lx, p0[1] - M.Ly) <= Math.hypot(p1[0] - M.Lx, p1[1] - M.Ly) ? 1 : -1; } const so = pl.ring || pl.out > 0 ? d.s : pl.len - d.s, per = 5.5 + (d.li * 1.37 % 2.5), ph = t / per + d.li * .37 - so / (g * 26), v = Math.sin(ph * 6.2832); return 1 + .28 * (v > 0 ? v * v * v : 0); };   /* each line swells on its own: a slow swell rolls out along it from the Loop, each in its own time and at its own pace, every dot settling back as it passes */   /* the tracks breathe together: a clear, unhurried breath every three and a half seconds */
    const LL = [], FL = [], TG = new Map(), PS = new Map(), RS = new Map(), TB = g * 1.05 * .86, TN = 15, TSP = TB * (TN - 1);   /* the long gliding train: ten dots, a little closer set than the track's own, glide along each line as one */
    const f1 = ease((z - 1.75) / .25), f2 = ease((z - 3.0) / .9); if (o.lines) for (const d of M.ld) { const lf = 1 * (d.lv === 0 ? 1 : d.lv === 1 ? ease((z - 1.75 - .2 * d.hv) / .07) : f2) * (d.rd ? (o.rdk || 0) * (d.rd === 2 ? .52 : 1) : 1) ; if (lf < .05) continue;   /* the Red Line over the wordmark shows only up close, and is gone with the first bit of zooming out */ let X = cx + (d.x - M.Lx) * z, Y = cy + (d.y - M.Ly) * z; if (d.m != null) { const w = wd(d.m); X += d.nx * w; Y += d.ny * w; } if (d.fx) { if (d.hz && z > d.hz) continue; X += d.fx * Fm; Y += d.fy * Fm; } if (X < -40 || X > Wv + 40 || Y < Y0 - 40 || Y > Y1 + 40) continue; const pb = blow(X, d.hv * .5, 1); if (pb < 1) { const [gx, gy] = gust(pb, d.hv); X += gx; Y += gy; } const pa = pb, kc = clr(X, Y) * (.55 + .45 * pb) * (live ? 1 + .04 * Math.sin(t * 1.4 + d.s * .05) : 1); if (kc < .06) continue;
      const pl = M.polys[d.li], car = g * 16, per = pl.ring ? pl.len / 3 : pl.len + TSP * 1.5   /* (trains all the way along every line: one every so often, so wherever a line is on the screen, a train is coming down it) */, x = md(TS * (pl.ring ? 2.2 * (pl.spd || 1) : 1) + (pl.ring ? d.li * 97 : 0) - d.s, per), xt = x > per - g * 1.6 ? x - per : x, sp2 = pl.ring ? TB * (Math.min(TN, Math.floor(pl.len * .12 / TB)) - 1) : TSP, kt = 1 || still || pl.ring ? 1 : xt > -g * .8 && xt < sp2 + g * .8 ? 0 : Math.min(1, Math.min(Math.abs(xt + g * .8), Math.abs(xt - sp2 - g * .8)) / (g * .7)), k = 0;   /* (under the train, the track's own dots step aside: they shrink away as it glides over them) */   /* the comet: a train's head swells gently to about a third bigger than a dot (growing into it, never popping), its tail easing back to normal behind it */   /* the breathing line: a slow, gentle wave of size runs along every line and round the Loop, all the time */   /* (the outer ring's train runs close in only; zoomed out it is a still row) */   /* only the front of each train swells: one dot, with a dot either side just growing into it */
      const zo = ease((z - 1) / .6), sw = .3, r = Math.min(g * .326 * zr * d.sz * (.9 + .1 * zo) * (1 + sw * k),   /* (zoomed out, a track's dots are only a hair bigger than the field's, and breathe more gently) */ g * 1.04 * z / (1 + f1) * (.38 + .17 * k * k * k))   /* (zoomed out, a train swells only gently, to about a third bigger; close in, as boldly as before) */   /* (a train swells boldly at every zoom, its middle dot just touching its neighbours: the lines sit quietly in the field, and it is the trains passing along them that show where they run) */ * kc * (d.rd === 2 ? .52 : 1) * (d.lv && !d.rd ? .6 + .4 * Math.min(1, lf) : 1); if (!still && !d.lv && !d.rd && !pl.ring) { const a = PS.get(d.li) || PS.set(d.li, []).get(d.li); a.push([d.s, X, Y, r / Math.max(.3, kc)]); } const av = pa * Math.min(1, lf / (d.rd === 2 ? .52 : 1)) * (kt < .4 ? 0 : kt); if (av < .12) continue;   /* two long, slow trains on each line, one following the other: a swell that passes along it. A track's dots are about a twentieth bigger than the field's (the Loop's second track smaller), each a shade different, and they never touch. Close in, a dot appears between each pair so a track still reads as a track. */
      const SET = SP.cream, kind = d.op ? SET.open : SET.dot; if (0) { const a = RS.get(d.li) || RS.set(d.li, []).get(d.li); a.push([d.s, X, Y, r * av, kind[Math.floor(d.hv * 991) % kind.length]]); } else LL.push([kind[Math.floor(d.hv * 991) % kind.length], X, Y, r * av * (still ? 1 : rip(d, pl))]); if (0) { const q = Math.floor(X / (g * 3)) * 9973 + Math.floor(Y / (g * 3)); (TG.get(q) || TG.set(q, []).get(q)).push([X, Y]); } }
    /* (the track's dots are worked out first and drawn last, over the field) */
    /* the trains themselves, placed between the track dots they glide over (so they follow every bend, and the Loop's tight rings, exactly) and drawn first */
    /* round the Loop, no trains cutting in and out: each ring's own dots glide slowly round it together, every dot keeping its size and its place among the others, the rings turning in step */
    /* and along every line, the same: the line is a rope, all its dots always moving, drawn slowly out of the Loop and off the edge of the screen; new dots come out of the Loop, growing in as they leave it */
    if (!still) for (const [li, a] of [...RS].sort((u, v) => (M.polys[v[0]].ring ? 1 : 0) - (M.polys[u[0]].ring ? 1 : 0))) { const pl = M.polys[li], L = pl.len;   /* (the Loop's rings first: where a line meets them, the ring keeps its dots) */ a.sort((u, v) => u[0] - v[0]); const n = a.length; if (n < 3) continue;
      if (!pl.ring) { if (pl.out == null) { const p0 = pl.p[0], p1 = pl.p[pl.p.length - 1]; pl.out = Math.hypot(p0[0] - M.Lx, p0[1] - M.Ly) < Math.hypot(p1[0] - M.Lx, p1[1] - M.Ly) ? 1 : -1; }
        const s0 = pl.out > 0 ? 0 : L, sh = TS * 1.2 * pl.out;
        const P = a[n - 1][0] - a[0][0] + (a[n - 1][0] - a[0][0]) / (n - 1);   /* (one continuous rope: the gap where it wraps is exactly one dot's step, so there is no end anywhere) */
        for (const q of a) { let t = a[0][0] + md(q[0] - a[0][0] + sh, P); let lo = 0, hi = n - 1; if (t < a[0][0] || t > a[hi][0]) continue; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m][0] < t) lo = m; else hi = m; } const A = a[lo], B = a[hi]; if (B[0] - A[0] > g * 4.5) continue;
          const f = (t - A[0]) / ((B[0] - A[0]) || 1); LL.push([q[4], A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, q[3]]); } continue; }
      const sh = md(TS * 2.2 * L / M.polys[0].len, L), ex = a.concat(a.map(q => [q[0] + L, q[1], q[2], q[3], q[4]]));
      for (const q of a) { const sd = q[0] + sh; let lo = 0, hi = ex.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ex[m][0] < sd) lo = m; else hi = m; } const A = ex[lo], B = ex[hi];   /* (bridging any gap, where a dot is not shown yet or a line crosses: the ring is whole as it turns) */
        const f = (sd - A[0]) / ((B[0] - A[0]) || 1); LL.push([q[4], A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, q[3]]); } }
    if (0) { const TL2 = []; for (const [li, a] of PS) { const pl = M.polys[li]; if (pl.ring) continue; const cr = g * 16, per = pl.ring ? pl.len / 3 : pl.len + TSP * 1.5; a.sort((u, v) => u[0] - v[0]); if (a.length < 3) continue;
        const h0 = TS * (pl.ring ? 2.2 * (pl.spd || 1) : 1) + (pl.ring ? li * 97 : 0);   /* (every line's train sets off from the Loop at the same moment and runs out to the end of its line; round the Loop, three trains a ring, a little quicker, so the Loop is always moving) */ for (let n = Math.floor((h0 - pl.len - TSP) / per); n <= Math.ceil(h0 / per); n++) { const hs = h0 - n * per;
          const tn = pl.ring ? Math.min(TN, Math.floor(pl.len * .12 / TB)) : TN; for (let i = 0; i < tn; i++) { let sd = hs - i * TB; if (pl.ring) sd = ((sd % pl.len) + pl.len) % pl.len;   /* (one really long train per line, and per ring, running slowly: far less going on at once) */ let lo = 0, hi = a.length - 1; if (sd < a[0][0] || sd > a[hi][0]) continue; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m][0] < sd) lo = m; else hi = m; }
            const A = a[lo], B = a[hi]; if (B[0] - A[0] > g * 1.6) continue; const f = (sd - A[0]) / ((B[0] - A[0]) || 1), X = A[1] + (B[1] - A[1]) * f, Y = A[2] + (B[2] - A[2]) * f, k = clr(X, Y); if (k < .3) continue;
            TL2.push([SP.cream.dot[(i * 7 + li) % SP.cream.dot.length], X, Y, (A[3] + (B[3] - A[3]) * f) * k * (i ? 1 : 1.18)]); } } } LL.unshift(...TL2); }   /* (the front dot a touch bigger) */
    if (o.field) for (const d of M.fd) { let lvf = 1; if (d.L) { lvf = ease((z - (d.L === 1 ? 1.75 + .2 * d.h : 3.2)) / .07); if (lvf < .04) continue; } let X = cx + (d.x - M.Lx) * z, Y = cy + (d.y - M.Ly) * z; if (d.m != null) { const w = wd(d.m); X += d.nx * w; Y += d.ny * w; } if (d.fx) { if (d.hz && z > d.hz) continue; X += d.fx * Fm; Y += d.fy * Fm; } if (X < -40 || X > Wv + 40 || Y < Y0 - 40 || Y > Y1 + 40) continue; const pb = blow(X, d.h2, 0); if (pb < 1) { const [gx, gy] = gust(pb, d.h); X += gx; Y += gy; } const k = clr(X, Y) * (.55 + .45 * pb), pa = pb; if (k < .06) continue; let cw = 0; if (0 && TG.size) { const gx = Math.floor(X / (g * 3)), gy = Math.floor(Y / (g * 3)), CR = g * 3.3; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = TG.get((gx + i) * 9973 + gy + j); if (c) for (const q of c) { const w = 1 - Math.hypot(q[0] - X, q[1] - Y) / CR; if (w > cw) cw = w; } } if (cw > .5) continue; }   /* the clear path: as a train passes, the field beside it shrinks out of its way, so a band of blue travels with it */
      let r = g * .31 * zr * k * (d.pc && d.sz > 1.5 ? .96 + (d.sz - .96) * pz : d.sz) * (.6 + .4 * lvf);   /* (the big cut-outs shrink, as the view pulls back, to the size of a track's dots) */ const av = pa * lvf * (d.n2 ? 1 - ease((z - 1.2 - .4 * d.h) / .07) : 1) * (1 - cw * 1.6); if (av < .12) continue; r *= av;   /* (every dot is drawn solid, in the site's own colours: coming or going, it grows or shrinks, never turns see-through) */ if (live) { const ph = d.h * 40 + d.h2 * 17; r *= 1 + .165 * Math.sin(t * (.75 + d.h2 * .35) + ph); if (d.h2 < .06) { const v = Math.sin(t * .8 + d.h * 97); if (v > .8) { r *= 1 - ease((v - .8) / .15); if (r < g * .04) continue; } }   /* the field breathes very slowly, each dot in its own time; now and then one of a very few dots slowly fades away to nothing and, a while later, grows back */ X += Math.sin(t * .55 + ph) * g * .05; Y += Math.cos(t * .47 + ph * 1.3) * g * .05; }   /* (each dot breathes and wanders enough to be seen) */
      const set = d.h2 > .975 ? SP.gold : SP.cream, v = Math.floor(d.h * 997), cut = [set.sq, set.hex, set.oct, set.star];   /* the field: mostly dots, about one in six open, the odd small cut-out; and, scattered through it, the bigger cut-outs */
      const kind = d.pc ? cut[d.pc - 1] : d.h < .76 ? set.dot : d.h < .94 ? set.open : cut[Math.floor((d.h - .94) / .06 * 4) % 4]; FL.push([kind[v % kind.length], X, Y, r]); }
    ctx.globalAlpha = 1;
    /* last, a check on what is about to be drawn: where two dots would touch (a squeezed train, a breath, a dot drifting in), the later one is drawn just small enough to keep clear, and left out if that would make it a speck */
    { const cs = g * 1.4, GR = new Map(), gap = 1, fit = q => { const gx = Math.floor(q[1] / cs), gy = Math.floor(q[2] / cs); let r = q[3];
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = GR.get((gx + i) * 99991 + gy + j); if (c) for (const n of c) { const m = Math.hypot(n[1] - q[1], n[2] - q[2]) - n[3] - gap; if (m < r) r = m; } }
        if (r < q[3] * .55) return false; q[3] = r; const k = gx * 99991 + gy; (GR.get(k) || GR.set(k, []).get(k)).push(q); return true; };
      for (const q of LL) if (fit(q)) stamp(ctx, q[0], q[1], q[2], q[3]); for (const q of FL) if (fit(q)) stamp(ctx, q[0], q[1], q[2], q[3]); }   /* about a fifth of a track's dots are open circles; a line is never gold */
  }

  let run = 0, stage = null;
  const setup = () => { const note = pg.querySelector('.mo-note'), mast = home.querySelector('.mo-mast'); if (!note || !mast) { setTimeout(setup, 80); return; }
    const my = ++run, W = R.clientWidth, H = window.mlVH ? mlVH() : innerHeight, wide = W >= 900, G = W < 700 ? 12.5 : 14.5;
    const loopW = wide ? Math.min(W * .27, 370) : W * .4, kIn = loopW / (2 * B), hx = B * kIn, hy = A * kIn, Ly = Math.round(H * (wide ? .36 : .3)), Lx = W / 2, kX = wide ? Math.min(W, H) * .12 : W * .15, kY = kX, kOut = kX;   /* (the same scale both ways, and big enough that the lines run out past the screen's edges: the Loop is still drawn larger, but no longer a giant among tiny lines) */
    const ww0 = parseFloat(mast.style.width) || mast.offsetWidth || Math.min(W * .8, 640), h0 = ww0 * 1185 / 4278, z0 = Math.max(1.05, ww0 * 1.24 / (2 * hx)), C0 = [W / 2, H * .47];
    const cy1 = Math.max(12, Math.round(still ? C0[1] - h0 / 2 - 40 : Ly - hy - 14))   /* the card comes to rest right over the logo, covering it */, PIN = still ? 0 : Math.round(H * 2.3), rise = Math.round(H * .97 - cy1), top = PIN + rise + cy1;
    note.style.top = top + 'px'; const HC = Math.max(H + 200, cy1 + Math.max(note.offsetHeight, 560) + 260); let Hs = Math.max(H, cy1 + note.offsetHeight + 96), tall = PIN + rise + Hs;
    home.style.minHeight = tall + 'px'; home.style.background = '#2c5494';
    const cutEdge = tl => { const pts = ['0 0', '100% 0']; for (let i = 20; i >= 0; i--) pts.push(`${i * 5}% ${Math.round(tl - 4 - hsh(i * 7.3) * 11)}px`); home.style.clipPath = `polygon(${pts.join(',')})`; }; cutEdge(tall);   /* the blue ends in a hand-cut edge */
    if (stage) { stage.remove(); } stage = document.createElement('div'); stage.className = 'lp-stage'; stage.style.cssText = `position:sticky;top:0;height:${Hs}px;overflow:hidden;z-index:0;pointer-events:none`;
    const cv = document.createElement('canvas'); cv.width = Math.round(W * DPR); cv.height = Math.round(HC * DPR); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${HC}px;display:block`;
    mast.style.left = (C0[0] - ww0 / 2) + 'px'; mast.style.top = (C0[1] - h0 / 2) + 'px'; mast.style.transformOrigin = '50% 50%'; mast.style.zIndex = '2'; mast.style.willChange = 'transform';
    stage.append(cv, mast); home.prepend(stage);
    const fine = [1].map(k => { const zmin = 1.4; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i <= 40; i++) { const e = i / 40, z = Math.pow(z0, 1 - e); if (z < zmin) continue; const cx = lerp(C0[0], Lx, ease(e)), cy = lerp(C0[1], Ly, ease(e)); x0 = Math.min(x0, Lx - cx / z - 30); x1 = Math.max(x1, Lx + (W - cx) / z + 30); y0 = Math.min(y0, Ly - cy / z - 30); y1 = Math.max(y1, Ly + (H - cy) / z + 30); } return { k, x0, y0, x1, y1 }; }).filter(f => f.x1 > f.x0);
    const M = makeMap(W, HC, kOut, Lx, Ly, G, null, { rot: true, fine, zmax: z0, squeeze: !wide, warp: { kIn, kOut, kX, kY } }), ctx = cv.getContext('2d'), tag = mast.querySelector('.mo-tag');
    let ps = null, lastTop = 0, t0 = performance.now(), last = 0, blue = null, drawn = false, calm = false, nh = note.offsetHeight;
    const frame = now => { if (my !== run) return; requestAnimationFrame(frame); if (document.hidden) return; const t = (now - t0) / 1000, hb0 = home.getBoundingClientRect(), pt0 = PIN ? Math.min(1, Math.max(0, -hb0.top / PIN)) : 0, moving = t < 4.6 || ps == null || Math.abs(pt0 - ps) > .0004 || Math.abs(hb0.top - lastTop) > .5;
      if (!moving && now - last < 30) return; const dt = Math.min(.05, (now - last) / 1000); last = now; lastTop = hb0.top;   /* drawn on every frame the screen shows while anything is moving (the scroll, the arrival), so the zoom is as smooth as the scroll itself; at rest, every other frame is enough for the trains */
      const hb = home.getBoundingClientRect(), bl = hb.bottom > 90; if (bl !== blue) { blue = bl; R.classList.toggle('mi-blue', bl); }   /* the header wears cream while the blue is behind it */
      if (!calm && t > 2.6) { calm = true; window.mlIntroCalm && mlIntroCalm(); }   /* the dots have arrived: the rest of the page may set itself up */
      if (hb.bottom < -40) return;   /* scrolled past: nothing to draw */
      const sy = -hb.top, pt = PIN ? Math.min(1, Math.max(0, sy / PIN)) : 0; ps = ps == null ? pt : ps + (pt - ps) * (1 - Math.exp(-dt * 16)); const e = Math.abs(pt - ps) < .0004 ? pt : ps;   /* (the camera follows the scroll closely but never snaps: it eases toward it by the clock, so it moves the same on any screen) */
      const z = Math.pow(z0, 1 - e), cx = lerp(C0[0], Lx, ease(e)), cy = lerp(C0[1], Ly, ease(e)), ww = 2 * hx * z / 1.24, sc = ww / ww0;   /* the wordmark is always the Loop's width, at the Loop's centre */
      mast.style.transform = `translate(${cx - C0[0]}px,${cy - C0[1]}px) scale(${sc})`; if (tag) { const to = Math.round(Math.max(0, 1 - e / .09) * 100) / 100; if (tag._o !== to) { tag._o = to; tag.style.opacity = to; tag.style.visibility = to ? '' : 'hidden'; } }   /* the tag line is there on arrival and gone, completely, with the first push of the scroll */
      const v0 = Math.max(0, sy - (PIN + rise)); draw(ctx, M, { z, cx, cy }, t, { rdk: Math.max(0, 1 - e / .05), field: true, lines: true, Wv: W, Hv: HC, y0: v0 - 30, y1: v0 + Math.max(H, innerHeight, (screen && screen.height) || 0) + 160, live: true, arr: t - .2 });
      if (!drawn) { drawn = true; R.classList.add('mi-drawn'); }
      if (Math.abs(note.offsetHeight - nh) > 4) { nh = note.offsetHeight; Hs = Math.max(H, cy1 + nh + 96); tall = PIN + rise + Hs; stage.style.height = Hs + 'px'; home.style.minHeight = tall + 'px'; cutEdge(tall); } };   /* (the card changed height, as when its type arrives: only the section's height follows it; nothing is rebuilt, so nothing flickers) */
    requestAnimationFrame(frame); };
  { let go = false; const once = () => { if (!go) { go = true; setup(); } }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(once); setTimeout(once, 1200); }
  let rw = R.clientWidth, rt = 0; addEventListener('resize', () => { if (Math.abs(R.clientWidth - rw) > 40) { rw = R.clientWidth; clearTimeout(rt); rt = setTimeout(setup, 520); } });   /* a new width: the opening is built again (after the card has been) */
})();
