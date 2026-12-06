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
  const GREATER = [
    { n: 'red', p: [[.92, -6.7], [.9, -5.2], [.66, -3.5], [.56, -2.3], [.56, -1.3], [.56, 1.3], [.56, 2.7], [.2, 4.3], [.2, 7.8]] },   /* (it crosses the Loop just above the wordmark, clear of the letters) */
    { n: 'purple', p: [[.6, -8.6], [.58, -6.7], [.57, -5.2], [.28, -3.6], [-.16, -2.9], [-.67, -2.4], [-.67, -1.3]] },
    { n: 'yellow', p: [[.5, -6.9], [-.6, -7.1], [-1.7, -7.5]] },
    { n: 'brown', p: [[-1, -1.3], [-1, -2.6], [-.62, -3.2], [-.08, -3.85], [-.08, -4.5], [-.9, -4.85], [-2.7, -4.9]] },
    { n: 'blue', p: [[-60, -8.4], [-12, -7.6], [-5.6, -6.6], [-3.5, -4.7], [-2.2, -3.1], [-1.4, -1.9], [-.34, -1.3], [-.34, 1.0], [-.7, 1.62], [-1.8, 1.76], [-5.6, 1.76], [-60, 1.76]] },
    { n: 'green w', p: [[-60, -1.3], [-5.6, -1.3], [-1, -1.3]] },
    { n: 'green s', p: [[1, 1.3], [1, 2.5], [.76, 4.1], [.76, 5.7], [2.0, 6.1]] },
    { n: 'green a', p: [[.76, 5.7], [-.9, 6.0]] },
    { n: 'pink', p: [[-60, 3.15], [-5.4, 3.15], [-2.95, 3.1], [-2.3, 2.5], [-2.25, -.6], [-1.9, -1.0], [-1, -1.0]] },
    { n: 'orange', p: [[-60, 7.4], [-10, 7.0], [-4.6, 6.4], [-2.6, 4.7], [-.9, 3.45], [.4, 2.7], [.67, 2.1], [.67, 1.3]] }
  ];
  const chaikin = (p, n) => { for (let k = 0; k < n; k++) { const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(p[p.length - 1]); p = o; } return p; };

  function makeMap(Wc, Hc, u, Lx, Ly, g, extra, opt) {
    const rot = opt && opt.rot, kI = opt && opt.warp ? opt.warp.kIn : u, kO = opt && opt.warp ? opt.warp.kOut : u, polys = [];
    /* the Loop is drawn at one scale and everything outside it at a smaller one, the way transit maps enlarge downtown: it is what lets the
       wordmark inside the Loop stay a readable size while the lines still reach the far ends of the system on the same screen */
    const wf = (v, lim) => Math.abs(v) <= lim ? v * kI : Math.sign(v) * (lim * kI + (Math.abs(v) - lim) * kO);
    const P = rot ? q => [Lx + wf(q[1], B), Ly - wf(q[0], A)] : q => [Lx + wf(q[0], A), Ly + wf(q[1], B)], hx = (rot ? B : A) * kI, hy = (rot ? A : B) * kI, TRpx = g * 1.42;   /* (the three rings sit close: only a thin line of blue between them) */   /* (turned so the lake is up and the long north-south lines run across) */
    for (const off of [0, TRpx / 2, TRpx]) { const ex = hx + off, ey = hy + off, r = Math.min(hx, hy) * .34 + off, pts = [], arc = (ox, oy, a0) => { for (let k = 0; k <= 8; k++) { const a = a0 + k / 8 * Math.PI / 2; pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]); } };
      arc(Lx + ex - r, Ly - ey + r, -Math.PI / 2); arc(Lx + ex - r, Ly + ey - r, 0); arc(Lx - ex + r, Ly + ey - r, Math.PI / 2); arc(Lx - ex + r, Ly - ey + r, Math.PI); pts.push(pts[0]); polys.push({ p: pts, ring: true, still: off === TRpx / 2 }); }   /* three rings of dots round the Loop, all the same size; trains run on the inner and outer, the middle one is still */
    for (const l of GREATER) polys.push({ p: chaikin(l.p.map(P), 2), sub: l.n === 'blue', red: l.n === 'red' });   /* (the Blue Line runs under the Loop unseen; the Red Line is drawn across it, over the wordmark) */
    for (const e of extra || []) polys.push({ p: chaikin(e, 2) });
    const ld = [], grid = new Map(), key = (x, y) => Math.floor(x / g) * 100003 + Math.floor(y / g);
    polys.forEach((pl, li) => { const p = pl.p, seg = []; let tot = 0; for (let i = 0; i < p.length - 1; i++) { const L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); seg.push(L); tot += L; } pl.len = tot;
      const n = Math.max(1, Math.round(tot / (g * 1.04))), sp = tot / n / 4, cnt = pl.ring ? n * 4 : n * 4 + 1; let si = 0, acc = 0;   /* evenly spaced from end to end (all the way round, for the Loop), with three more between each pair that only show close in */
      for (let ni = 0; ni < cnt; ni++) { const want = ni * sp; while (si < seg.length - 1 && acc + seg[si] < want) { acc += seg[si]; si++; } const f = (want - acc) / (seg[si] || 1), a = p[si], b2 = p[si + 1], x = a[0] + (b2[0] - a[0]) * f, y = a[1] + (b2[1] - a[1]) * f;
        const ins = Math.abs(x - Lx) < hx && Math.abs(y - Ly) < hy; let taken = false;
        for (let i2 = -1; i2 <= 1 && !taken; i2++) for (let j2 = -1; j2 <= 1 && !taken; j2++) { const c2 = grid.get(key(x + i2 * g, y + j2 * g)); if (c2) for (const d2 of c2) if (d2.li !== li && Math.hypot(d2.x - x, d2.y - y) < g * (pl.ring && polys[d2.li].ring ? .45 : pl.red && Math.abs(x - Lx) < hx + TRpx + g && Math.abs(y - Ly) < hy + TRpx + g ? .5 : .86)) { taken = true; break; } }
        if (!taken && !(pl.sub && ins) && x > -g * 2 && x < Wc + g * 2 && y > -g * 2 && y < Hc + g * 2) { const hh = hsh(li * 31.7 + ni * 2.31), rd = pl.red && ins, d = { rd: rd ? 1 : 0, x: x + (hsh(ni * 5.1 + li) - .5) * g * .09, y: y + (hsh(ni * 7.7 + li * 3) - .5) * g * .09, s: want, li, sub: 0, mn: pl.minor ? 1 : 0, hv: hsh(ni * 1.93 + li * 11), op: hh < (pl.minor ? .45 : .22) ? 1 : 0, lv: ni % 4 === 0 ? 0 : ni % 2 === 0 ? 1 : 2 }; ld.push(d); const k2 = key(x, y); (grid.get(k2) || grid.set(k2, []).get(k2)).push(d); } } });   /* only where two lines truly cross or merge is a dot left out; lines running side by side each keep their own row */
    /* the Red Line across the Loop, laid out on its own so it meets the ring cleanly: one row of dots the same size and spacing as the ring's,
       running from the ring on one side to the ring on the other, evenly spaced, its first and last dots one step in from the ring's own */
    { const ri = polys.findIndex(pl => pl.red); if (ri >= 0) { for (let i = ld.length - 1; i >= 0; i--) if (ld[i].rd) ld.splice(i, 1);
      const pr = polys[ri].p; let yR = null; for (let i = 0; i < pr.length - 1; i++) { const a = pr[i], b = pr[i + 1]; if ((a[0] - Lx) * (b[0] - Lx) <= 0 && a[0] !== b[0]) { yR = a[1] + (b[1] - a[1]) * (Lx - a[0]) / (b[0] - a[0]); break; } }
      if (yR != null) { const xL = Lx - hx, xR = Lx + hx, n = Math.max(2, Math.round((xR - xL) / (g * 1.04))), sp = (xR - xL) / n;
        for (let i = 1; i < n * 4; i++) { const x = xL + i * sp / 4; ld.push({ x, y: yR, s: x - xL, li: ri, sub: 0, mn: 0, rd: 1, hv: hsh(i * 1.93 + 7), op: hsh(i * 31.7 + 3) < .2 ? 1 : 0, lv: i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2 }); }   /* (with the same in-between dots as the ring, so close in it keeps the ring's spacing exactly) */
        for (let i = 1; i < n * 2 - 1; i++) for (const sd of [-1, 1]) { const x = xL + (i + .5) * sp / 2; ld.push({ x, y: yR + sd * g * .62, s: x - xL, li: ri, sub: 0, mn: 0, rd: 2, hv: hsh(i * 5.3 + sd), op: hsh(i * 3.3 + sd) < .3 ? 1 : 0, lv: 1 }); } } } }   /* and a row of small dots either side, each set in a gap of the line's, on the same even step */
    const near = (x, y, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = grid.get(key(x + i * g, y + j * g)); if (c) for (const d of c) if (Math.hypot(d.x - x, d.y - y) < r) return true; } return false; };
    const nearRing = (x, y, r) => { const k3 = Math.ceil(r / g); for (let i = -k3; i <= k3; i++) for (let j = -k3; j <= k3; j++) { const c = grid.get(key(x + i * g, y + j * g)); if (c) for (const d of c) if (polys[d.li].ring && Math.hypot(d.x - x, d.y - y) < r) return true; } return false; };   /* (near the Loop's own rings, round the wordmark) */
    /* The field is scattered, not ranked: every dot keeps its distance from the others but no two fall into a row, so the only rows on the
       page are the tracks. (Poisson-disc sampling. Places that must stay empty are still visited, unseen, so the scatter carries on past them.) */
    let seed = 20261206; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const scatter = (x0, y0, x1, y1, rm, ok) => { const cs = rm / Math.SQRT2, gw = Math.ceil((x1 - x0) / cs) + 1, gh = Math.ceil((y1 - y0) / cs) + 1, cells = new Int32Array(gw * gh).fill(-1), pts = [], act = [], out = [];
      const put = (x, y) => { const i = pts.length; pts.push([x, y]); act.push(i); cells[Math.floor((y - y0) / cs) * gw + Math.floor((x - x0) / cs)] = i; if (ok(x, y)) out.push([x, y]); };
      const free = (x, y) => { const cx2 = Math.floor((x - x0) / cs), cy2 = Math.floor((y - y0) / cs); for (let j = Math.max(0, cy2 - 2); j <= Math.min(gh - 1, cy2 + 2); j++) for (let i = Math.max(0, cx2 - 2); i <= Math.min(gw - 1, cx2 + 2); i++) { const q = cells[j * gw + i]; if (q >= 0 && Math.hypot(pts[q][0] - x, pts[q][1] - y) < rm) return false; } return true; };
      put(x0 + (x1 - x0) * .5, y0 + (y1 - y0) * .5);
      while (act.length) { const ai = Math.floor(rnd() * act.length), p0 = pts[act[ai]]; let found = false; for (let k = 0; k < 14; k++) { const a = rnd() * 6.2832, r = rm * (1 + rnd() * .55), x = p0[0] + Math.cos(a) * r, y = p0[1] + Math.sin(a) * r; if (x < x0 || x >= x1 || y < y0 || y >= y1 || !free(x, y)) continue; put(x, y); found = true; break; } if (!found) { act[ai] = act[act.length - 1]; act.pop(); } }
      return out; };
    const inLoop = (x, y, m) => Math.abs(x - Lx) < hx + TRpx + m && Math.abs(y - Ly) < hy + TRpx + m;
    const fd = scatter(-g, -g, Wc + g, Hc + g, g * .98, (x, y) => !inLoop(x, y, g * .1) && !near(x, y, g * .7)).map(q => ({ x: q[0], y: q[1], h: rnd(), h2: rnd() }));
    /* a few ordinary dots dropped into the open patches of blue: only where nothing else is near, so the field stays as it is everywhere else */
    { const hg = new Map(), hk = (x, y) => Math.floor(x / g) * 100003 + Math.floor(y / g), add2 = d => { const k = hk(d.x, d.y); (hg.get(k) || hg.set(k, []).get(k)).push(d); }; for (const d of fd) add2(d);
      const open = (x, y, r) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const c = hg.get(hk(x + i * g, y + j * g)); if (c) for (const d of c) if (Math.hypot(d.x - x, d.y - y) < r) return false; } return true; };
      for (const q of scatter(-g, -g, Wc + g, Hc + g, g * .5, (x, y) => !inLoop(x, y, g * .1) && !near(x, y, g * .62) && open(x, y, g * .8))) { if (!open(q[0], q[1], g * .8)) continue; const d = { x: q[0], y: q[1], h: rnd(), h2: rnd() }; fd.push(d); add2(d); } }
    /* nestled in beside the tracks: small dots and small cut-outs tucked into the space between a track and the field, so a track sits in the
       field instead of in a cleared lane of its own */
    { const bg = new Map(), bkey = (x, y) => Math.floor(x / g) * 100003 + Math.floor(y / g); for (const d of fd) { const k = bkey(d.x, d.y); (bg.get(k) || bg.set(k, []).get(k)).push(d); }
      const hitB = (x, y, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = bg.get(bkey(x + i * g, y + j * g)); if (c) for (const d of c) if (Math.hypot(d.x - x, d.y - y) < r) return true; } return false; };
      for (const q of scatter(-g, -g, Wc + g, Hc + g, g * .4, (x, y) => nearRing(x, y, g * 1.9) && !near(x, y, g * .46) && !hitB(x, y, g * .44) && !inLoop(x, y, -TRpx + g * .45))) { fd.push({ x: q[0], y: q[1], h: rnd(), h2: rnd(), N: 1 }); const k = bkey(q[0], q[1]); (bg.get(k) || bg.set(k, []).get(k)).push(fd[fd.length - 1]); }
      for (const q of scatter(-g, -g, Wc + g, Hc + g, g * .46, (x, y) => near(x, y, g * 1.22) && !near(x, y, g * .55) && !hitB(x, y, g * .54) && !inLoop(x, y, -TRpx + g * .5))) fd.push({ x: q[0], y: q[1], h: rnd(), h2: rnd(), N: 1 }); }
    /* closer in, more dots come into view between these, so the field is as full up close as it is far out. They are made just for the stretch of map the close views show. */
    for (let i = fd.length - 1; i >= 0; i--) if (fd[i].N) fd.splice(i, 1);   /* (the far view has no tucked-in dots: take them out before the close-in ones are placed, so these fill the space instead) */
    for (const fz of (opt && opt.fine) || []) { const L = fz.k, zv = L === 1 ? 1.85 : 3.5, ZQ = Math.pow(zv, .12) / zv * 1.2, fg = new Map(), fkey = (x, y) => Math.floor(x / g) * 100003 + Math.floor(y / g);   /* (how close two dots may sit, judged at the zoom where the newer one first shows) */
      for (const d of fd) { const k = fkey(d.x, d.y); (fg.get(k) || fg.set(k, []).get(k)).push(d); }
      const hit = (x, y) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = fg.get(fkey(x + i * g, y + j * g)); if (c) for (const d of c) if (Math.hypot(d.x - x, d.y - y) < g * .62 * ZQ) return true; } return false; };
      const add = scatter(fz.x0, fz.y0, fz.x1, fz.y1, g * .98 / Math.pow(2, L), (x, y) => !inLoop(x, y, g * .1 / Math.pow(2, L)) && !near(x, y, g * .636 * ZQ + 1) && !hit(x, y)); for (const q of add) fd.push({ x: q[0], y: q[1], h: rnd(), h2: rnd(), L });
      if (L === 1) { for (const d of add) { const k = fkey(d[0], d[1]); (fg.get(k) || fg.set(k, []).get(k)).push({ x: d[0], y: d[1] }); }
        /* close in, more small dots and small cut-outs crowd round the tracks, smaller than the tracks' own dots, so the lines sit in the field */
        for (const q of scatter(fz.x0, fz.y0, fz.x1, fz.y1, g * .2, (x, y) => near(x, y, g * 1.8) && !near(x, y, g * .33) && !inLoop(x, y, -TRpx + g * .22) && !(() => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = fg.get(fkey(x + i * g, y + j * g)); if (c) for (const d of c) if (Math.hypot(d.x - x, d.y - y) < g * .3) return true; } return false; })())) fd.push({ x: q[0], y: q[1], h: rnd(), h2: rnd(), L: 1, N: 1 }); } }   /* (these fill in as the view closes in on the wordmark) */
    for (let i = fd.length - 1; i >= 0; i--) if (fd[i].N && !fd[i].L) fd.splice(i, 1);   /* close in, small dots and cut-outs fill the blue beside every track, leaving only a thin border of blue; they fade away as the view pulls back. (None at the far view.) */
    for (let i = fd.length - 1; i >= 0; i--) if (fd[i].N) fd.splice(i, 1);   /* no small dots anywhere: only the field's ordinary dots and cut-outs */
    return { ld, fd, polys, g, Lx, Ly, u, P, hx, hy, TRpx };
  }

  /* Every dot is cut by hand. Each kind (a dot, an open circle, a square, a hexagon, an octagon, a Netsch star) is cut out several times over,
     each one a little differently: never quite round, a flat here, a corner a shade off, the hole of an open circle not quite in the middle.
     They are cut once, at the start, and stamped where they are needed. */
  const SP = (() => { let sd = 77123; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, S = 144, R0 = 52, C = S / 2;
    const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const blob = (x, R, wob, n) => { const pts = []; const a0 = rn() * 6.2832; for (let k = 0; k < n; k++) { const a = a0 + (k + (rn() - .5) * .5) / n * 6.2832, r = R * (1 + (rn() - .5) * wob); pts.push([C + Math.cos(a) * r, C + Math.sin(a) * r]); }
      if (rn() < .35) { const k = Math.floor(rn() * n); pts[k][0] = C + (pts[k][0] - C) * .95; pts[k][1] = C + (pts[k][1] - C) * .95; }   /* a flat, where the scissors went straight */
      x.beginPath(); for (let k = 0; k < n; k++) { const p0 = pts[k], p1 = pts[(k + 1) % n], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; k ? x.quadraticCurveTo(p0[0], p0[1], mx, my) : x.moveTo(mx, my); } const p0 = pts[0], p1 = pts[1]; x.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); x.closePath(); };
    const ngon = (x, R, n, rot) => { x.beginPath(); for (let k = 0; k < n; k++) { const a = rot + (k + (rn() - .5) * .08) / n * 6.2832, r = R * (1 + (rn() - .5) * .07); k ? x.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r) : x.moveTo(C + Math.cos(a) * r, C + Math.sin(a) * r); } x.closePath(); };
    const make = (col, fn, cnt) => Array.from({ length: cnt }, () => { const c = cv(), x = c.getContext('2d'); x.fillStyle = col; fn(x); const mips = [c]; let src = c; for (let k = 1; k < 4; k++) { const m = document.createElement('canvas'); m.width = m.height = S >> k; const mx = m.getContext('2d'); mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high'; mx.drawImage(src, 0, 0, m.width, m.height); mips.push(m); src = m; } return mips; });   /* each cut-out is kept at four sizes, each half the last: a dot is stamped from the size just above the one it needs, so it is never squeezed down hard and its edge stays clean */
    const dot = x => { blob(x, R0, .075, 10); x.fill(); }, open = x => { blob(x, R0, .065, 10); x.fill(); x.globalCompositeOperation = 'destination-out'; if (window.mlIHole) { x.translate(C + (rn() - .5) * R0 * .1, C + (rn() - .5) * R0 * .1); x.scale(R0 * 1.15, R0 * 1.15); x.fill(mlIHole(Math.floor(rn() * 3))); } else { blob(x, R0 * .5, .2, 8); x.fill(); } };   /* an open circle is a hand-cut dot with the hole every open circle on the site has: the dot over the i in the medialoop logo, turned its own way */
    const set = col => ({ dot: make(col, dot, 14), open: make(col, open, 10), sq: make(col, x => { ngon(x, R0 * 1.1, 4, rn() * 6); x.fill(); }, 5), hex: make(col, x => { ngon(x, R0 * 1.06, 6, rn() * 6); x.fill(); }, 4), oct: make(col, x => { ngon(x, R0 * 1.04, 8, rn() * 6); x.fill(); }, 4), star: make(col, x => { const r = rn() * 6; ngon(x, R0 * 1.06, 4, r); x.fill(); ngon(x, R0 * 1.06, 4, r + .7854); x.fill(); }, 4) });
    return { S, R0, cream: set(CREAM), gold: set(GOLD), red: set('#e0503c') }; })();
  const stamp = (ctx, mips, X, Y, r) => { const w = r / SP.R0 * SP.S, need = r * DPR, k = need >= SP.R0 * .5 ? 0 : need >= SP.R0 * .25 ? 1 : need >= SP.R0 * .125 ? 2 : 3; ctx.drawImage(mips[k], X - w / 2, Y - w / 2, w, w); };

  function draw(ctx, M, cam, t, o) {
    const { z, cx, cy } = cam, g = M.g, Wv = o.Wv, Hv = o.Hv;
    const clr = (X, Y) => { let k = 1; for (const c of o.clear || []) { if (c.k <= 0) continue; const dx = Math.max(c.x0 - X, 0, X - c.x1), dy = Math.max(c.y0 - Y, 0, Y - c.y1), f = Math.min(1, Math.hypot(dx, dy) / (c.soft || 18)); k = Math.min(k, 1 - c.k * (1 - f)); } return k; };
    /* every dot is a little alive: it breathes and drifts a touch, each in its own time. And the dots arrive: they come up softly in a ring that widens from the
       Loop, the lines running out just ahead of the field. */
    const live = !still && o.live, arr = o.arr == null || still ? 9 : o.arr, back = a => a <= 0 ? 0 : a >= 1 ? 1 : 1 - Math.pow(1 - a, 3);   /* (eases in to its size and stops: no bounce) */
    const come = (X, Y, h, lead) => arr > 4 ? 1 : back((arr - Math.hypot(X - cx, Y - cy) / (lead ? 900 : 700) - h * .22) / .8);
    const zr = Math.pow(z, .12);   /* dots keep very nearly the same size on the screen at every zoom: closing in spreads them apart and brings more of them into view between, it does not blow them up */
    const Y0 = o.y0 || 0, Y1 = o.y1 == null ? Hv : o.y1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, Wv, Hv);   /* only the band of the scene that is on the screen is drawn */
    if (o.field) for (const d of M.fd) { let lvf = 1; if (d.L) { lvf = ease((z - (d.L === 1 ? 1.3 : 3.2)) / (d.L === 1 ? .7 : .8)); if (lvf < .04) continue; } let X = cx + (d.x - M.Lx) * z, Y = cy + (d.y - M.Ly) * z; if (X < -40 || X > Wv + 40 || Y < Y0 - 40 || Y > Y1 + 40) continue; const k = clr(X, Y) * come(X, Y, d.h2, 0); if (k < .06) continue;
      let r = g * .31 * zr * lvf * k * (d.N ? .44 + .3 * d.h2 : .78 + .44 * d.h2); if (live) { const ph = d.h * 40 + d.h2 * 17; r *= 1 + .14 * Math.sin(t * (.9 + d.h2 * .7) + ph); X += Math.sin(t * .55 + ph) * g * .11; Y += Math.cos(t * .47 + ph * 1.3) * g * .11; }   /* (each dot breathes and wanders enough to be seen) */
      const set = d.h2 > .975 && !d.N ? SP.gold : SP.cream, v = Math.floor(d.h2 * 997), a = d.N ? .5 : .45, b = d.N ? .66 : .7;   /* the field: a little under half dots, a quarter open circles, the rest cut-outs; the ones nestled by the tracks are smaller */
      const kind = d.h < a ? set.dot : d.h < b ? set.open : [set.sq, set.hex, set.oct, set.star][Math.floor((d.h - b) / (1 - b) * 4) % 4]; stamp(ctx, kind[v % kind.length], X, Y, r); }
    const f1 = ease((z - 1.3) / .7), f2 = ease((z - 3.0) / .9); if (o.lines) for (const d of M.ld) { const lf = (d.lv === 0 ? 1 : d.lv === 1 ? f1 : f2) * (d.rd ? (o.rdk || 0) * (d.rd === 2 ? .52 : 1) : 1) * (M.polys[d.li].still ? ease((z - 1.15) / .45) : 1);   /* (the Loop's middle ring shows only close in, and fades away as the view pulls back) */ if (lf < .05) continue;   /* the Red Line over the wordmark shows only up close, and is gone with the first bit of zooming out */ const X = cx + (d.x - M.Lx) * z, Y = cy + (d.y - M.Ly) * z; if (X < -40 || X > Wv + 40 || Y < Y0 - 40 || Y > Y1 + 40) continue; const kc = clr(X, Y) * come(X, Y, 0, 1) * (live ? 1 + .04 * Math.sin(t * 1.4 + d.s * .05) : 1); if (kc < .06) continue;
      const pl = M.polys[d.li], car = g * 16, per = Math.max(pl.len / 2, car * 1.4), x = md(d.s - t * 44 - d.li * 97, per), k = still || pl.still ? 0 : x < car ? Math.sin(Math.PI * x / car) ** .6 : 0;
      const r = Math.min(g * .326 * zr * (d.mn ? .7 : .93 + .14 * d.hv) * (1 + (.4 + .7 * ease((z - 1.05) / .6)) * k), g * 1.04 * z / (1 + f1 + 2 * f2) * (.42 + .085 * ease((z - 1.05) / .6) * k * k * k * k))   /* (zoomed all the way out a train swells by about two fifths, enough to see it pass, while the tracks at rest stay a twentieth bigger than the field; close in it swells boldly) */ * kc * lf;   /* two long, slow trains on each line, one following the other: a swell that passes along it. A track's dots are about a twentieth bigger than the field's (the Loop's second track smaller), each a shade different, and they never touch. Close in, a dot appears between each pair so a track still reads as a track. */
      const SET = SP.cream, kind = d.op ? SET.open : SET.dot; stamp(ctx, kind[Math.floor(d.hv * 991) % kind.length], X, Y, r); }   /* about a fifth of a track's dots are open circles; a line is never gold */
  }

  let run = 0, stage = null;
  const setup = () => { const note = pg.querySelector('.mo-note'), mast = home.querySelector('.mo-mast'); if (!note || !mast) { setTimeout(setup, 80); return; }
    const my = ++run, W = R.clientWidth, H = window.mlVH ? mlVH() : innerHeight, wide = W >= 900, G = W < 700 ? 12.5 : 14.5;
    const loopW = wide ? Math.min(W * .27, 370) : W * .5, kIn = loopW / (2 * B), hx = B * kIn, hy = A * kIn, Ly = Math.round(H * (wide ? .36 : .3)), Lx = W / 2, kOut = wide ? Math.min((W / 2 - hx) / (8.8 - B), (H - Ly - hy - 20) / (5.7 - A)) : (W / 2 - hx - 4) / (5.2 - B);
    const ww0 = parseFloat(mast.style.width) || mast.offsetWidth || Math.min(W * .8, 640), h0 = ww0 * 1185 / 4278, z0 = Math.max(1.05, ww0 * 1.24 / (2 * hx)), C0 = [W / 2, H * .47];
    const cy1 = Math.round(Ly + hy + G + 30), PIN = still ? 0 : Math.round(H * 1.1), rise = Math.round(H * .97 - cy1), top = PIN + rise + cy1;
    note.style.top = top + 'px'; const HC = Math.max(H + 200, cy1 + Math.max(note.offsetHeight, 560) + 260); let Hs = Math.max(H, cy1 + note.offsetHeight + 96), tall = PIN + rise + Hs;
    home.style.minHeight = tall + 'px'; home.style.background = '#2c5494';
    const cutEdge = tl => { const pts = ['0 0', '100% 0']; for (let i = 20; i >= 0; i--) pts.push(`${i * 5}% ${Math.round(tl - 4 - hsh(i * 7.3) * 11)}px`); home.style.clipPath = `polygon(${pts.join(',')})`; }; cutEdge(tall);   /* the blue ends in a hand-cut edge */
    if (stage) { stage.remove(); } stage = document.createElement('div'); stage.className = 'lp-stage'; stage.style.cssText = `position:sticky;top:0;height:${Hs}px;overflow:hidden;z-index:0;pointer-events:none`;
    const cv = document.createElement('canvas'); cv.width = Math.round(W * DPR); cv.height = Math.round(HC * DPR); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${HC}px;display:block`;
    mast.style.left = (C0[0] - ww0 / 2) + 'px'; mast.style.top = (C0[1] - h0 / 2) + 'px'; mast.style.transformOrigin = '50% 50%'; mast.style.zIndex = '2'; mast.style.willChange = 'transform';
    stage.append(cv, mast); home.prepend(stage);
    const fine = [1].map(k => { const zmin = 1.4; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i <= 40; i++) { const e = i / 40, z = Math.pow(z0, 1 - e); if (z < zmin) continue; const cx = lerp(C0[0], Lx, ease(e)), cy = lerp(C0[1], Ly, ease(e)); x0 = Math.min(x0, Lx - cx / z - 30); x1 = Math.max(x1, Lx + (W - cx) / z + 30); y0 = Math.min(y0, Ly - cy / z - 30); y1 = Math.max(y1, Ly + (H - cy) / z + 30); } return { k, x0, y0, x1, y1 }; }).filter(f => f.x1 > f.x0);
    const M = makeMap(W, HC, kOut, Lx, Ly, G, null, { rot: true, fine, warp: { kIn, kOut } }), ctx = cv.getContext('2d'), tag = mast.querySelector('.mo-tag');
    let ps = null, lastTop = 0, t0 = performance.now(), last = 0, blue = null, drawn = false, calm = false, nh = note.offsetHeight;
    const frame = now => { if (my !== run) return; requestAnimationFrame(frame); if (document.hidden) return; const t = (now - t0) / 1000, hb0 = home.getBoundingClientRect(), pt0 = PIN ? Math.min(1, Math.max(0, -hb0.top / PIN)) : 1, moving = t < 4.6 || ps == null || Math.abs(pt0 - ps) > .0004 || Math.abs(hb0.top - lastTop) > .5;
      if (!moving && now - last < 30) return; const dt = Math.min(.05, (now - last) / 1000); last = now; lastTop = hb0.top;   /* drawn on every frame the screen shows while anything is moving (the scroll, the arrival), so the zoom is as smooth as the scroll itself; at rest, every other frame is enough for the trains */
      const hb = home.getBoundingClientRect(), bl = hb.bottom > 90; if (bl !== blue) { blue = bl; R.classList.toggle('mi-blue', bl); }   /* the header wears cream while the blue is behind it */
      if (!calm && t > 2.6) { calm = true; window.mlIntroCalm && mlIntroCalm(); }   /* the dots have arrived: the rest of the page may set itself up */
      if (hb.bottom < -40) return;   /* scrolled past: nothing to draw */
      const sy = -hb.top, pt = PIN ? Math.min(1, Math.max(0, sy / PIN)) : 1; ps = ps == null ? pt : ps + (pt - ps) * (1 - Math.exp(-dt * 16)); const e = Math.abs(pt - ps) < .0004 ? pt : ps;   /* (the camera follows the scroll closely but never snaps: it eases toward it by the clock, so it moves the same on any screen) */
      const z = Math.pow(z0, 1 - e), cx = lerp(C0[0], Lx, ease(e)), cy = lerp(C0[1], Ly, ease(e)), ww = 2 * hx * z / 1.24, sc = ww / ww0;   /* the wordmark is always the Loop's width, at the Loop's centre */
      mast.style.transform = `translate(${cx - C0[0]}px,${cy - C0[1]}px) scale(${sc})`; if (tag) { const to = Math.round(Math.max(0, 1 - e / .09) * 100) / 100; if (tag._o !== to) { tag._o = to; tag.style.opacity = to; tag.style.visibility = to ? '' : 'hidden'; } }   /* the tag line is there on arrival and gone, completely, with the first push of the scroll */
      const v0 = Math.max(0, sy - (PIN + rise)); draw(ctx, M, { z, cx, cy }, t, { rdk: Math.max(0, 1 - e / .05), field: true, lines: true, Wv: W, Hv: HC, y0: v0 - 30, y1: v0 + Math.max(H, innerHeight, (screen && screen.height) || 0) + 160, live: true, arr: t - .2 });
      if (!drawn) { drawn = true; R.classList.add('mi-drawn'); }
      if (Math.abs(note.offsetHeight - nh) > 4) { nh = note.offsetHeight; Hs = Math.max(H, cy1 + nh + 96); tall = PIN + rise + Hs; stage.style.height = Hs + 'px'; home.style.minHeight = tall + 'px'; cutEdge(tall); } };   /* (the card changed height, as when its type arrives: only the section's height follows it; nothing is rebuilt, so nothing flickers) */
    requestAnimationFrame(frame); };
  { let go = false; const once = () => { if (!go) { go = true; setup(); } }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(once); setTimeout(once, 1200); }
  let rw = R.clientWidth, rt = 0; addEventListener('resize', () => { if (Math.abs(R.clientWidth - rw) > 40) { rw = R.clientWidth; clearTimeout(rt); rt = setTimeout(setup, 520); } });   /* a new width: the opening is built again (after the card has been) */
})();
