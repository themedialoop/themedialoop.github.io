/* every open circle on the site is a dot with a hole the exact shape of the i-dot in the medialoop logo, turned its own way */
window.mlIDotD = 'M1.095 0.071 L1.058 0.151 L1.018 0.221 L0.972 0.287 L0.928 0.345 L0.879 0.400 L0.829 0.447 L0.780 0.489 L0.730 0.528 L0.684 0.563 L0.637 0.596 L0.589 0.623 L0.542 0.651 L0.497 0.676 L0.450 0.696 L0.408 0.721 L0.363 0.745 L0.319 0.769 L0.275 0.790 L0.227 0.808 L0.178 0.823 L0.129 0.840 L0.077 0.854 L0.024 0.867 L-0.032 0.878 L-0.089 0.890 L-0.151 0.902 L-0.218 0.911 L-0.286 0.914 L-0.358 0.913 L-0.433 0.909 L-0.514 0.903 L-0.599 0.887 L-0.685 0.866 L-0.769 0.832 L-0.852 0.789 L-0.929 0.730 L-0.996 0.662 L-1.054 0.584 L-1.098 0.499 L-1.129 0.405 L-1.147 0.311 L-1.151 0.215 L-1.140 0.121 L-1.117 0.031 L-1.081 -0.053 L-1.043 -0.132 L-0.999 -0.200 L-0.952 -0.267 L-0.900 -0.322 L-0.849 -0.373 L-0.799 -0.419 L-0.752 -0.462 L-0.703 -0.499 L-0.657 -0.534 L-0.611 -0.566 L-0.564 -0.596 L-0.518 -0.619 L-0.474 -0.646 L-0.434 -0.674 L-0.389 -0.696 L-0.347 -0.721 L-0.304 -0.744 L-0.257 -0.762 L-0.213 -0.784 L-0.165 -0.804 L-0.115 -0.822 L-0.064 -0.839 L-0.010 -0.855 L0.046 -0.869 L0.104 -0.883 L0.168 -0.895 L0.234 -0.906 L0.304 -0.911 L0.379 -0.914 L0.456 -0.909 L0.539 -0.899 L0.620 -0.880 L0.703 -0.852 L0.783 -0.814 L0.861 -0.765 L0.935 -0.705 L0.999 -0.637 L1.053 -0.558 L1.099 -0.473 L1.130 -0.381 L1.147 -0.290 L1.151 -0.194 L1.143 -0.102 L1.125 -0.013 Z';   /* the dot over the i in the medialoop logo, area of a unit circle */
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
