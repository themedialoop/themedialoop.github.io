/* every open circle on the site is a dot with a hole the exact shape of the i-dot in the medialoop logo, turned its own way */
window.mlIDotD = 'M1.046 0.059 L1.024 0.137 L0.997 0.208 L0.965 0.277 L0.933 0.339 L0.895 0.400 L0.854 0.455 L0.813 0.504 L0.770 0.552 L0.727 0.595 L0.683 0.635 L0.637 0.671 L0.589 0.706 L0.542 0.738 L0.494 0.765 L0.447 0.793 L0.397 0.820 L0.347 0.844 L0.297 0.865 L0.243 0.884 L0.189 0.898 L0.134 0.912 L0.076 0.923 L0.018 0.931 L-0.042 0.936 L-0.103 0.940 L-0.167 0.941 L-0.235 0.938 L-0.302 0.930 L-0.371 0.918 L-0.441 0.901 L-0.514 0.881 L-0.589 0.852 L-0.663 0.819 L-0.734 0.777 L-0.802 0.728 L-0.867 0.667 L-0.924 0.600 L-0.973 0.527 L-1.013 0.448 L-1.044 0.363 L-1.064 0.278 L-1.075 0.190 L-1.075 0.104 L-1.065 0.020 L-1.046 -0.060 L-1.024 -0.138 L-0.996 -0.208 L-0.963 -0.278 L-0.926 -0.339 L-0.887 -0.397 L-0.847 -0.451 L-0.807 -0.501 L-0.764 -0.547 L-0.721 -0.590 L-0.677 -0.631 L-0.631 -0.669 L-0.585 -0.700 L-0.538 -0.733 L-0.493 -0.764 L-0.444 -0.791 L-0.396 -0.818 L-0.347 -0.842 L-0.295 -0.861 L-0.245 -0.881 L-0.190 -0.899 L-0.134 -0.913 L-0.078 -0.925 L-0.019 -0.935 L0.041 -0.942 L0.102 -0.946 L0.168 -0.947 L0.234 -0.946 L0.302 -0.939 L0.373 -0.928 L0.445 -0.911 L0.520 -0.888 L0.591 -0.859 L0.664 -0.822 L0.733 -0.778 L0.799 -0.725 L0.862 -0.664 L0.917 -0.598 L0.965 -0.524 L1.006 -0.445 L1.036 -0.361 L1.056 -0.278 L1.067 -0.190 L1.068 -0.105 L1.062 -0.022 Z';   /* the dot over the i in the medialoop logo, area of a unit circle */
window.mlHole = (() => {
  const IH = .46, U = new Path2D(window.mlIDotD), H = [U, U, U];   /* every hole on the site is the logo's i-dot, each at its own turn */
  const R = new WeakMap(), C = new WeakMap(), q = document.createElement('canvas').getContext('2d'); let n = 0;
  const rad = p => { let r = R.get(p); if (r) return r; let t = 0;   /* how far the dot's own shape reaches from its centre */
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let lo = 0, hi = 1; while (q.isPointInPath(p, dx * hi, dy * hi) && hi < 1e6) { lo = hi; hi *= 2; }
      for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (q.isPointInPath(p, dx * m, dy * m)) lo = m; else hi = m; } t += lo; }
    r = t / 4 || 1; R.set(p, r); return r; };
  /* the hole turns ever so slightly back and forth inside its dot (about 7 degrees either way), each at its own pace */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, STEPS = 32, SW = .12;
  return (g, p, k) => { let c = C.get(p); if (!c) { c = { r: rad(p), h: H[(k ?? n++) % 3], b: Math.random() * 6.283, ph: Math.random() * 6.283, sp: .35 + Math.random() * .3, v: [] }; C.set(p, c); }
    const a = still ? 0 : SW * Math.sin(performance.now() / 1000 * c.sp + c.ph), i = Math.round((a / SW + 1) / 2 * (STEPS - 1));
    let q = c.v[i]; if (!q) { const ang = ((i / (STEPS - 1)) * 2 - 1) * SW, m = new DOMMatrix().rotate((ang + c.b) * 180 / Math.PI).scale(c.r * 1.15 * IH); q = c.v[i] = new Path2D(); q.addPath(p); q.addPath(c.h, m); }
    g.fill(q, 'evenodd'); };   /* fill the dot with its hole: a true hole, whatever sits behind */   /* fill the dot with its hole: a true hole, whatever sits behind */
})();
window.mlHoleTurn = (ph = 0) => matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .12 * Math.sin(performance.now() / 1000 * .45 + ph);   /* the same slight turn, for holes drawn by hand */
window.mlHoleSVG = (k, size, x, y) => {   /* the same, as an SVG path for a dot drawn in SVG: the i-dot hole at a random turn */
  const an = Math.random() * 6.283, c = Math.cos(an), sn = Math.sin(an), m = size * 1.15 * .46, P = [...window.mlIDotD.matchAll(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g)];
  return 'M' + P.map(([, u, v]) => ((x || 0) + (u * c - v * sn) * m).toFixed(2) + ' ' + ((y || 0) + (u * sn + v * c) * m).toFixed(2)).join(' L') + ' Z'; };
window.mlIHole = k => { const an = k * 2.39996, M = new DOMMatrix().rotate(an * 180 / Math.PI).scale(.46), p = new Path2D(); p.addPath(new Path2D(window.mlIDotD), M); return p; };   /* a unit-size i-dot hole, for holes drawn by hand */

/* mlBlow(k, a, b, W, H): a dot caught by the breeze and blown off the page, right to left and downhill. k runs 0 (at rest) to 1 (gone);
   a and b (0-1) are the dot's own randomness. Returns [dx, dy, spin, scale]: it accelerates away, loops and flutters, tumbles and shrinks */
window.mlBlow = (k, a, b, W, H) => { if (k <= 0) return [0, 0, 0, 1]; k = Math.min(1, k);   /* subtle: a short drift on the breeze, a little loop, and the dot shrinks away */
  const g = Math.pow(k, 1.5), arc = k * (1 - k) * 4, ph = k * Math.PI * 2 * (1 + b) + a * 6.3, R = H * (.02 + .035 * b) * arc;
  return [-g * W * (.14 + .12 * a) + (Math.cos(ph) - Math.cos(a * 6.3)) * R, g * H * (.05 + .08 * b) + Math.sin(ph) * R,
          k * (a > .5 ? 1 : -1) * (1 + 2 * b), 1 - .92 * Math.pow(k, 1.15)]; };

/* the breeze that brings every dot field in and takes it away again. mlBreezeAt(host, x, y, W, H): as the host scrolls up into view from the
   bottom, its dots are blown in from the right, looping down into place; as it leaves off the top, they're blown away to the left and downhill.
   Returns null when at rest, else [dx, dy, spin, scale]. mlBreezeOn(canvas, host) applies it to every dot a canvas draws */
(() => { const K = new WeakMap(), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const prog = host => { const now = performance.now(), c = K.get(host); if (c && now - c.t < 12) return c.k;
    const r = host.getBoundingClientRect(), vh = innerHeight, k = [cl((r.top - vh * .62) / (vh * .38)), cl((vh * .38 - r.bottom) / (vh * .38))]; K.set(host, { t: now, k }); return k; };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OPT = new WeakMap(); window.mlBreezeAt = (host, x, y, W, H) => { if (still()) return null; const o = OPT.get(host) || {}, dir = o.dir || 1, amt = o.amt == null ? 1 : o.amt; const [ki, ko] = prog(host); if (!ki && !ko) return null;
    const a = .5 + .5 * Math.sin(x * .0137 + y * .0213 + 1.3), b = .5 + .5 * Math.sin(x * .0171 - y * .0119 + 4.1), u = cl(x / Math.max(1, W));
    const sc = B => [B[0] * dir * amt, B[1] * amt, B[2] * amt, 1 - (1 - B[3]) * Math.min(1, amt * 1.5)];
    if (ko > 0) return sc(mlBlow(cl(ko * 1.6 - (1 - u) * .5 - a * .1), a, b, W, H));
    const B = sc(mlBlow(cl(ki * 1.6 - u * .5 - a * .1), a, b, W, H)); return [-B[0], -B[1], -B[2], B[3]]; };
  window.mlBreezeOn = (canvas, host, opt) => { if (opt) OPT.set(host, opt); const g = canvas.getContext('2d'); if (g._breeze) return; g._breeze = 1; const f0 = g.fill.bind(g);
    g.fill = function (p, rule) { if (!(p instanceof Path2D)) return rule ? f0(p, rule) : p ? f0(p) : f0();
      const m = g.getTransform(); if ((m.e === 0 && m.f === 0) || Math.hypot(m.a, m.b) > 400) return rule ? f0(p, rule) : f0(p);
      const dpr = canvas.width / Math.max(1, canvas.clientWidth), B = mlBreezeAt(host, m.e / dpr, m.f / dpr, canvas.clientWidth, canvas.clientHeight); if (!B) return rule ? f0(p, rule) : f0(p);
      if (B[3] < .03) return; const c = Math.cos(B[2]) * B[3], s = Math.sin(B[2]) * B[3];
      g.setTransform(c * m.a - s * m.b, s * m.a + c * m.b, c * m.c - s * m.d, s * m.c + c * m.d, m.e + B[0] * dpr, m.f + B[1] * dpr); rule ? f0(p, rule) : f0(p); g.setTransform(m); };
    const t0 = g.fillText.bind(g); g.fillText = function (tx, x, y, mw) { const m = g.getTransform(); if (m.e === 0 && m.f === 0) return t0(tx, x, y, mw);   /* words ride with their bubbles */
      const dpr = canvas.width / Math.max(1, canvas.clientWidth), B = mlBreezeAt(host, m.e / dpr, m.f / dpr, canvas.clientWidth, canvas.clientHeight); if (!B) return t0(tx, x, y, mw); if (B[3] < .03) return;
      const c = Math.cos(B[2]) * B[3], s = Math.sin(B[2]) * B[3]; g.setTransform(c * m.a - s * m.b, s * m.a + c * m.b, c * m.c - s * m.d, s * m.c + c * m.d, m.e + B[0] * dpr, m.f + B[1] * dpr); t0(tx, x, y, mw); g.setTransform(m); }; };
  /* card dots don't leave: they just sway a little in the wind, each a touch out of step with its neighbours */
  window.mlSwayOn = (canvas, amp = 1.6) => { const g = canvas.getContext('2d'); if (g._sway) return; g._sway = 1; const f0 = g.fill.bind(g);
    g.fill = function (p, rule) { if (!(p instanceof Path2D) || still()) return rule ? f0(p, rule) : p ? f0(p) : f0();
      const m = g.getTransform(); if ((m.e === 0 && m.f === 0) || Math.hypot(m.a, m.b) > 400) return rule ? f0(p, rule) : f0(p);
      const dpr = canvas.width / Math.max(1, canvas.clientWidth), t = performance.now() / 1000, x = m.e / dpr, y = m.f / dpr, w = Math.sin(t * 1.1 + x * .021 + y * .013), A = amp * dpr;
      const sp = .12 * Math.sin(t * .9 + x * .017 - y * .02), c = Math.cos(sp), s = Math.sin(sp);
      g.setTransform(c * m.a - s * m.b, s * m.a + c * m.b, c * m.c - s * m.d, s * m.c + c * m.d, m.e - A * (.6 + .4 * w), m.f + A * .45 * Math.sin(t * .8 + x * .017)); rule ? f0(p, rule) : f0(p); g.setTransform(m); }; };
})();
