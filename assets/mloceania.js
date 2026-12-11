/* Oceania, the Sky: cream cut-outs (squares, diamonds, hexagons, octagons, dots and Netsch stars: two squares, one turned on the other) on a
   ground of one colour, running edge to edge left to right and whole along the top and bottom. As the band scrolls into view each cut-out
   pops out of the ground, quickly, with a little spring, and then stays.
   Drawn on one canvas: it is painted only while cut-outs are popping, and is a still picture the rest of the time (no hundreds of animated
   elements for the browser to keep track of while the page scrolls). */
window.mlOceania = (host, opt) => { opt = opt || {};
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'oc-cv'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0'; host.prepend(cv);
  const g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = .42, FILL = opt.fill || '#f2eedd', KINDS = 'DSHCOSDOHCSO';
  let q = 1, W = 0, H = 0, dpr = 1, S = [], next = 0, raf = 0, built = false;
  const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  const ngon = (r, n, rot) => Array.from({ length: n }, (_, i) => [r * Math.cos(rot + i * 2 * Math.PI / n), r * Math.sin(rot + i * 2 * Math.PI / n)]);
  const cut = (P, pts) => { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, n = Math.max(2, Math.round(L / 9)), bow = (R() - .5) * L * .07; let dr = 0;
      for (let k = 0; k < n; k++) { const t = k ? k / n : Math.min(.06, 2 / L); dr = dr * .5 + (R() - .5) * Math.min(1.6, L * .03); const o = bow * 4 * t * (1 - t) + dr; out.push([a[0] + ux * L * t - uy * o, a[1] + uy * L * t + ux * o]); } });
    out.forEach((p, i) => i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); P.closePath(); };
  const build = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const was = built; W = w; H = h; built = true;
    dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(8e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const cell = opt.cell || [96, 150], sx = W < 700 ? cell[0] : cell[1], sy = sx * .85, r0 = sx * .22, jit = sx * .07; q = opt.seed || 7; S = [];
    const hr = host.getBoundingClientRect(), AV = opt.avoid ? [...host.querySelectorAll(opt.avoid)].flatMap(e => [...e.children].length ? [...e.children] : [e]).map(e => { const r = e.getBoundingClientRect();   /* (each line of words on its own, so the cut-outs come right up beside a short line) */ return [r.left - hr.left - 10, r.top - hr.top - 10, r.right - hr.left + 10, r.bottom - hr.top + 10]; }) : [], hit = (x, y, r) => AV.some(([l, t, rr, b]) => x + r > l && x - r < rr && y + r > t && y - r < b);   /* (opt.avoid: words the cut-outs keep clear of) */
    const m0 = r0 * 1.6 + 8, rows = Math.max(1, Math.round((H - 2 * m0) / sy) + 1), stp = rows > 1 ? (H - 2 * m0) / (rows - 1) : 0;   /* rows spread evenly from top to bottom: no empty strip at either edge */
    for (let j = 0; j < rows; j++) { const y = rows > 1 ? m0 + j * stp : H / 2;
      for (let i = 0, x = (j % 2 ? sx / 2 : 0) - sx * .3; x < W + sx; i++, x += sx) { const cx = x + (R() - .5) * jit, r = r0 * (.9 + R() * .2), cy = Math.max(r * 1.35 + 8, Math.min(H - r * 1.35 - 8, y + (R() - .5) * jit)), t = KINDS[(i * 5 + j * 7) % KINDS.length], P = new Path2D();
        if (t === 'S' && (i + j) % 2 === 0) { const a = (R() - .5) * .3; cut(P, ngon(r * 1.3, 4, a)); cut(P, ngon(r * 1.3, 4, a + Math.PI / 4)); }
        else cut(P, t === 'D' ? ngon(r * 1.15, 4, (R() - .5) * .2) : t === 'S' ? ngon(r, 4, Math.PI / 4 + (R() - .5) * .4) : t === 'H' ? ngon(r, 6, R()) : t === 'C' ? ngon(r * .5, 14, 0) : ngon(r * 1.02, 8, Math.PI / 8 + (R() - .5) * .2));
        if (!hit(cx, cy, r * 1.4)) S.push({ x: cx, y: cy, P, d: R() * .18, t0: null });
        for (const [ox, oy] of [[.5, .02], [.25, .5]]) if (R() < .75) { const dx = cx + sx * ox + (R() - .5) * sx * .18, dy = cy + sy * oy + (R() - .5) * sy * .18, rr = r0 * (.14 + R() * .14); if (dy - rr < 8 || dy + rr > H - 8) continue;   /* small dots in the gaps */
          const D = new Path2D(); cut(D, ngon(rr, 10, R())); if (!hit(dx, dy, rr)) S.push({ x: dx, y: dy, P: D, d: R() * .25, t0: null }); } } }
    S.sort((a, b) => a.y - b.y); next = 0;
    if (was || still) { const top = host.getBoundingClientRect().top, line = innerHeight * .95; while (next < S.length && (still || top + S[next].y < line)) S[next++].t0 = -1e9; }   /* a rebuild never pops again what was already out */
    paint(performance.now()); tick(); };
  const paint = now => { raf = 0; let busy = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = FILL;
    for (let i = 0; i < next; i++) { const s = S[i], p = (now / 1000 - s.t0 - s.d) / DUR; if (p <= 0) { busy = true; continue; }
      if (p >= 1) { g.setTransform(dpr, 0, 0, dpr, s.x * dpr, s.y * dpr); g.fill(s.P); continue; } busy = true;
      const e = p - 1, k = Math.max(.02, 1 + 2.9 * e * e * e + 1.9 * e * e), a = -.44 * (1 - p), c = Math.cos(a) * k * dpr, sn = Math.sin(a) * k * dpr;   /* a quick spring: a little past its size, then back */
      g.globalAlpha = Math.min(1, p * 4); g.setTransform(c, sn, -sn, c, s.x * dpr, s.y * dpr); g.fill(s.P); g.globalAlpha = 1; }
    if (busy) raf = requestAnimationFrame(paint); };
  const tick = () => { if (!built || next >= S.length) return; const top = host.getBoundingClientRect().top, now = performance.now() / 1000, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4, line = end ? 1e9 : innerHeight * .95; let any = false;   /* (at the very foot of the page nothing more can scroll into view, so everything still waiting pops out: the bottom of the band is never left bare) */
    while (next < S.length && top + S[next].y < line) { S[next++].t0 = now; any = true; } if (any && !raf) raf = requestAnimationFrame(paint); };
  addEventListener('scroll', tick, { passive: true }); addEventListener('pageshow', tick); addEventListener('load', tick); [300, 1200, 3000].forEach(t => setTimeout(tick, t));   /* a page opened already scrolled down (a refresh) pops what is on screen without waiting for a scroll */
  let rw = 0, rh = 0; new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; if (Math.abs(w - rw) > 30 || Math.abs(h - rh) > 30) { rw = w; rh = h; build(); } }).observe(host);
  return { build }; };
