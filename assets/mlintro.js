/* medialoop's opening. The whole first screen is a field of cream dots on cobalt (the BSB floor plan), breathing, a few of them open
   circles with the logo's i-dot in the middle. Some of the dots lie along Chicago's Loop map: a squared-off loop round the middle and
   lines coming in to it from the edges; trains run along them as swells passing from dot to dot, quicker when you scroll. The dots inside the loop
   melt away and the wordmark appears there. Then the page turns cream, the dots go, and the tag line comes in.
   On a return visit in the same session, or with reduced motion, it starts settled. */
(() => {
  const stage = document.getElementById('home'); if (!stage || !window.mlBSB) return;
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false; try { seen = !!sessionStorage.getItem('ml-intro-seen'); } catch (e) {}
  const cv = document.createElement('canvas'); cv.className = 'mi-cv'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv); const g = cv.getContext('2d');
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const BLUE = [44, 84, 148], CREAM = [242, 238, 221];
  const T0 = performance.now() - (seen || still ? 20000 : 0);
  let W = 0, H = 0, D = [], TK = null, talks = [], nextTalk = 0, markShown = false, settled = false, done = false, vis = true, running = false, pos = 0, last = 0;
  root.classList.add('mi-on'); if (!(seen || still)) root.classList.add('mi-blue', 'mi-nomark');
  const kick = () => { if (!running && vis && !done) { running = true; requestAnimationFrame(frame); } };
  let lastY = scrollY, vel = 0;
  addEventListener('scroll', () => { vel = Math.min(1, vel + Math.abs(scrollY - lastY) / 160); lastY = scrollY; kick(); }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(stage);

  const plen = p => p.reduce((s, q, k) => k ? s + Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0, 0);
  const along = (p, d) => { for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return p[p.length - 1]; };
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); return Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy); };
  const near = (x, y, p, r) => { for (let k = 0; k < p.length - 1; k++) if (segD(x, y, p[k], p[k + 1]) < r) return true; return false; };

  /* the map: the Loop round the wordmark, and lines in from the edges, drawn the way transit maps are, square and at 45° */
  const build = () => { const mast = stage.querySelector('.mo-mast svg'); if (!mast) return false;
    const dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = Math.min(stage.clientHeight, Math.max(innerHeight, 400)); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sr = stage.getBoundingClientRect(), r = mast.getBoundingClientRect(), cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height * .55;
    const hw = Math.min(W * .45, r.width * .66), hh = Math.max(r.height * 1.05, 62), sp = W < 700 ? 15 : 19;
    let sq = 7; const rq = () => (sq = sq * 16807 % 2147483647) / 2147483647;
    const smooth = (P, k = 4) => { let q = P; for (let it = 0; it < k; it++) { const o = [q[0]]; for (let m = 0; m < q.length - 1; m++) { const a = q[m], b = q[m + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(q[q.length - 1]); q = o; } return q; };
    /* the loop: a soft, uneven ring round the wordmark, like a hand-drawn transit map */
    const lp = [], ph = [rq() * 6.283, rq() * 6.283]; for (let k = 0; k <= 72; k++) { const a = k / 72 * 6.283, m = 1 + .07 * Math.sin(2 * a + ph[0]) + .05 * Math.sin(3 * a + ph[1]); lp.push([cx + Math.cos(a) * hw * m, cy + Math.sin(a) * hh * m]); }
    const loop = lp, onLoop = a => { const m = 1 + .07 * Math.sin(2 * a + ph[0]) + .05 * Math.sin(3 * a + ph[1]); return [cx + Math.cos(a) * hw * m, cy + Math.sin(a) * hh * m]; };
    /* lines wander in from the edges to the loop, bending as they go */
    const route = (from, a) => { const to = onLoop(a), pts = [from], N = 4; for (let k = 1; k < N; k++) { const u = k / N, x = from[0] + (to[0] - from[0]) * u, y = from[1] + (to[1] - from[1]) * u, L = Math.hypot(to[0] - from[0], to[1] - from[1]), j = (rq() - .5) * L * .22;
        pts.push([x - (to[1] - from[1]) / L * j, y + (to[0] - from[0]) / L * j]); } pts.push(to); return smooth(pts); };
    const lines = [route([cx - hw * .7, -20], -2.0), route([cx + hw * .5, -20], -1.0), route([-20, cy - hh * .9], 3.4), route([-20, H * .9], 2.5), route([cx + hw * .05, H + 20], 1.6), route([W + 20, H * .82], .7)];
    const n = cy - hh, s = cy + hh, w = cx - hw, e = cx + hw;
    const tracks = [{ p: loop }, ...lines.map(p => ({ p }))];
    for (const t of tracks) { t.len = plen(t.p); t.n = Math.max(2, Math.round(t.len / sp)); }
    let sj = 3; const rj = () => (sj = sj * 16807 % 2147483647) / 2147483647;
    const TD = []; tracks.forEach((t, ti) => { const st = t.len / t.n; for (let i = 0; i < t.n; i++) { const q = along(t.p, i * st); TD.push({ x: q[0] + (rj() - .5) * 5, y: q[1] + (rj() - .5) * 5, s: i * st, ti, r: (W < 700 ? 2.3 : 2.9) * (.8 + rj() * .45), ph: rj() * 6.283, per: 2.8 + rj() * 3 }); } });   /* the map's dots sit still among the others, the size of the small field dots */
    const f = mlBSB({ W, H, u: W < 700 ? 64 : 96, seed: 5, gap: 6, edge: null }); let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const rmax = Math.max(...f.dots.map(d => d.r));
    D = f.dots.filter(d => !tracks.some(t => near(d.x, d.y, t.p, sp * .42))).map(d => ({ x: d.x, y: d.y, r: d.r, r0: d.r * (.6 + rnd() * .7), per: 2.8 + rnd() * 3.4, ph: rnd() * 6.283, pulse: 0,
      ring: d.r > rmax * .55 && rnd() < .3, hole: Math.floor(rnd() * 3),   /* some of the bigger dots are open circles with the logo's i-dot in them */
      inner: ((d.x - cx) / (hw * .9)) ** 2 + ((d.y - cy) / (hh * .88)) ** 2 < 1 }));   /* inside the loop: they melt away for the wordmark */
    for (const d of D) d.nb = D.map((q, i) => [Math.hypot(q.x - d.x, q.y - d.y), i]).filter(([q]) => q > 1 && q < 80).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i);
    TK = { tracks, TD, sp }; return true; };
  let tries = 0; const ensure = () => TK || (++tries < 400 && build());
  new ResizeObserver(() => { if (TK && Math.abs(stage.clientWidth - W) > 2) { TK = null; ensure(); kick(); } }).observe(stage);
  const HOLES = window.mlIHole ? [0, 1, 2].map(k => mlIHole(k)) : null;

  const frame = now => { running = false;
    if (!ensure()) { running = true; requestAnimationFrame(frame); return; }
    const t = (now - T0) / 1000, dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const wake = ease(t / 1.8), melt = ease((t - 3) / 1.6), settle = ease((t - 6.4) / 1.6), talkOn = t > 1.8 && t < 6.4 && !still;
    if (t > 4 && !markShown) { markShown = true; root.classList.remove('mi-nomark'); }
    if (t > 6.4 && !settled) { settled = true; root.classList.remove('mi-blue'); try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    vel *= .93; pos += dt * (still ? 0 : 70 + 900 * vel);   /* the trains: steady, quicker as you scroll */
    if (talkOn && t > nextTalk && D.length) { talks.push({ i: Math.floor(Math.random() * D.length), at: t, n: 0 }); nextTalk = t + .45 + Math.random() * .6; }
    for (const k of talks) if (k.n < 5 && t > k.at) { D[k.i].pulse = 1; const nb = D[k.i].nb; if (!nb.length) { k.n = 9; continue; } k.i = nb[Math.floor(Math.random() * nb.length)]; k.at = t + .2; k.n++; }
    talks = talks.filter(k => k.n < 5);
    g.fillStyle = `rgb(${mix(BLUE, CREAM, settle)})`; g.fillRect(0, 0, W, H);
    if (settle < 1) {   /* once the page turns cream, the dots are gone */
      g.fillStyle = '#f2eedd'; g.globalAlpha = 1 - settle; const amp = still ? 0 : .16 + .12 * vel;
      for (const d of D) { d.pulse *= .93; const k = d.inner ? 1 - melt : 1; if (k <= 0) continue;
        const r = (d.r0 + (d.r - d.r0) * wake) * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .45 * d.pulse) * (.35 + .65 * wake) * k;
        if (r < .3) continue;
        if (d.ring && HOLES) { const p = new Path2D(); p.arc(d.x, d.y, r, 0, 6.283); p.addPath(HOLES[d.hole], new DOMMatrix().translate(d.x, d.y).scale(r * 1.2)); g.fill(p, 'evenodd'); }
        else { g.beginPath(); g.arc(d.x, d.y, r, 0, 6.283); g.fill(); } }
      const wl = TK.sp * 1.6;   /* a train is a swell running along a line: the dots stay put and grow as it passes, the way the Loop map did at the foot of the page */
      for (const d of TK.TD) { const tr = TK.tracks[d.ti], L = tr.len, gap = Math.max(L / 2, 260); let sw = 0;
        for (let o = 0; o < L; o += gap) { let u = ((d.s - pos - o - d.ti * 97) % L + L) % L; u = Math.min(u, L - u) / wl; sw += Math.exp(-u * u); }
        const r = d.r * (.35 + .65 * wake) * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .9 * Math.min(1, sw));
        g.beginPath(); g.arc(d.x, d.y, r, 0, 6.283); g.fill(); }
      g.globalAlpha = 1; }
    if (settle >= 1) { done = true; cv.style.opacity = 0; return; }
    if (vis) { running = true; requestAnimationFrame(frame); } };
  kick();
})();
