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
  const BLUEMIX = !/[?&]dots=gold/.test(location.search);   /* blue the main colour of the field (?dots=gold for the gold one) */
  const T0 = performance.now() - (seen || still ? 20000 : 0);
  let LC = [0, 0, 1, 1], W = 0, H = 0, D = [], TK = null, talks = [], nextTalk = 0, markShown = false, settled = false, done = false, vis = true, running = false, pos = 0, last = 0;
  root.classList.add('mi-on'); if (!(seen || still)) root.classList.add('mi-blue', 'mi-nomark');
  const kick = () => { if (!running && vis && !done) { running = true; requestAnimationFrame(frame); } };
  let lastY = scrollY, vel = 0;
  addEventListener('scroll', () => { vel = Math.min(1.4, vel + Math.abs(scrollY - lastY) / 90); lastY = scrollY; kick(); }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(stage);

  const plen = p => p.reduce((s, q, k) => k ? s + Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0, 0);
  const along = (p, d) => { for (let k = 0; k < p.length - 1; k++) { const a = p[k], b = p[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return p[p.length - 1]; };
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); return Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy); };
  const near = (x, y, p, r) => { for (let k = 0; k < p.length - 1; k++) if (segD(x, y, p[k], p[k + 1]) < r) return true; return false; };

  /* the map: the Loop round the wordmark, and lines in from the edges, drawn the way transit maps are, square and at 45° */
  const chaikin = (P, k = 3) => { let q = P; for (let it = 0; it < k; it++) { const o = [q[0]]; for (let m = 0; m < q.length - 1; m++) { const a = q[m], b = q[m + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(q[q.length - 1]); q = o; } return q; };
  /* the dot pattern is the L map: the Loop round the wordmark (two tracks, as it runs), and the lines leaving it the way they really go,
     north up and the lake to the east, from the centre of the Loop in miles; between them, slightly smaller dots and open circles */
  const build = () => { const mast = stage.querySelector('.mo-mast svg'); if (!mast) return false;
    const dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = Math.min(stage.clientHeight, Math.max(innerHeight, 400)); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sr = stage.getBoundingClientRect(), r = mast.getBoundingClientRect(), cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height * .55;
    const Dd = W < 700 ? 10 : 13, sp = Dd * 1.28, G = Dd * 1.5, hx = Math.min(W * .47, r.width * .6), hy = Math.max(r.height * 1.0, Dd * 6), mi = Math.max(W, H) / 16;
    const Mm = (e, n) => [cx + e * mi, cy - n * mi];
    const rring = (ax, ay) => { const rc = Math.min(ax, ay) * .55, pts = [], arc = (x0, y0, a0) => { for (let k = 0; k <= 10; k++) { const a = a0 + k / 10 * Math.PI / 2; pts.push([x0 + Math.cos(a) * rc, y0 + Math.sin(a) * rc]); } };
      arc(cx + ax - rc, cy - ay + rc, -Math.PI / 2); arc(cx + ax - rc, cy + ay - rc, 0); arc(cx - ax + rc, cy + ay - rc, Math.PI / 2); arc(cx - ax + rc, cy - ay + rc, Math.PI); pts.push(pts[0]); return pts; };
    /* the map is turned so the lake (east) lies toward the top of the page and north to the left: the routes are laid out with north up
       round a Loop of the turned shape, then the whole map is turned a quarter round */
    /* the L as the CTA map draws it, turned so the lake (east) is toward the top of the page and north to the left. The Loop is the
       elevated ring (Lake, Wabash, Van Buren, Wells): Brown, Purple, Pink, Orange and Green run on it; Red (under State) and Blue (under
       Dearborn, then west along Congress) cut straight through it. Points are in miles from the Loop's edges, laid out north up, then turned. */
    const lines = ((hx, hy) => { const top = cy - hy, bot = cy + hy, wst = cx - hx, est = cx + hx;
      const A = (x, y) => { const q = [x, y]; q.a = 1; return q; }, cl = v => Math.max(-1, Math.min(1, v));
      const P = (e, n) => [cx + e * mi + cl(e * 2) * hx, cy - n * mi - cl(n * 2) * hy];   /* pushed out past the Loop, so the geography is measured from its sides */
      const inBox = q => Math.abs(q[0] - cx) < hx + G * 1.2 && Math.abs(q[1] - cy) < hy + G * 1.2;
      const R = (pts, k = 3) => chaikin(pts.filter(q => q.a || !inBox(q)), k);
      const L = [
        R([A(wst, top), A(wst, top - G * 2), P(-.3, .9), P(-1.1, 2.2), P(-1.7, 3.2), P(-2.7, 4.1), P(-3.7, 4.6), P(-6, 5.4)]),                         /* Brown: from Lake/Wells, north then north-west to Kimball */
        R([A(wst + G, top), A(wst + G, top - G * 2.5), P(.1, 1.4), P(.5, 3), P(.9, 5), P(.6, 7.6), P(.1, 10)]),                                      /* Purple: north to Howard and Evanston */
        R([P(-.3, 11), P(-.2, 6), P(-.4, 3), P(.05, 1.2), A(cx + hx * .38, top - G * 1.5), A(cx + hx * .38, bot + G * 1.5), P(.1, -1.2), P(-.3, -3), P(-.3, -6), P(-.35, -10)]),   /* Red: under State St, straight through the Loop, Howard to 95th */
        R([P(-10, 6.5), P(-6.5, 5), P(-3.6, 3.4), P(-1.4, 1.3), A(cx - hx * .12, top - G * 1.5), A(cx - hx * .12, bot + G * .6), A(wst - G * 2, bot + G * 1.4), P(-2.5, -.5), P(-6, -.6), P(-12, -.6)]),   /* Blue: under Dearborn through the Loop, then west along Congress */
        R([A(wst, top), A(wst - G * 3, top), P(-3, .95), P(-8, .95), P(-14, .95)]),                                                                  /* Green: west along Lake St */
        R([A(wst, top + G * 1.6), A(wst - G * 2.5, top + G * 1.6), P(-1.8, .5), P(-2.5, -.3), P(-4.5, -.8), P(-6.6, -.9), P(-12, -1)]),            /* Pink: west on Lake, then south-west */
        R([A(est, bot), A(est, bot + G * 2), P(.6, -1), P(.6, -3.5), P(.5, -5.5), P(1.8, -5.8), P(3, -5.9)]),                                        /* Green: south from Wabash to Garfield */
        R([A(est - G, bot), A(est - G, bot + G * 2.5), P(.2, -1.2), P(-1.4, -2.3), P(-3.1, -4.1), P(-4, -6)])];                                      /* Orange: south, then south-west to Midway */
      const rot = q => [cx + (q[1] - cy), cy - (q[0] - cx)];   /* east to the top, north to the left */
      return L.map(P => P.map(rot)); })(hy, hx);   /* the Loop's sides swapped, since the map is turned */
    const tracks = [{ p: rring(hx, hy) }, ...lines.map(p => ({ p }))];   /* one ring of dots for the Loop, no stronger than the lines */
    for (const t of tracks) { t.len = plen(t.p); t.n = Math.max(2, Math.round(t.len / sp)); }
    let sj = 3; const rj = () => (sj = sj * 16807 % 2147483647) / 2147483647;
    const cs = Dd * 2, HG = new Map(), hk = (x, y) => Math.floor(x / cs) * 65536 + Math.floor(y / cs);
    const hit = (x, y, rr) => { const gx = Math.floor(x / cs), gy = Math.floor(y / cs); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = HG.get((gx + a) * 65536 + gy + b); if (L) for (const q of L) if ((q.x - x) ** 2 + (q.y - y) ** 2 < (rr + q.r + Dd * .35) ** 2) return true; } return false; };
    const add = q => { const k = hk(q.x, q.y); (HG.get(k) || HG.set(k, []).get(k)).push(q); };
    const TD = []; tracks.forEach((t, ti) => { const st = t.len / t.n; for (let i = 0; i < t.n; i++) { const q = along(t.p, i * st); if (q[0] < -Dd || q[0] > W + Dd || q[1] < -Dd || q[1] > H + Dd) continue;
      const d = { x: q[0], y: q[1], s: i * st, ti, r: Dd * .41 * (.95 + rj() * .1), ph: rj() * 6.283, per: 2.8 + rj() * 3 }; if (hit(d.x, d.y, d.r * .6)) continue; TD.push(d); add(d); } });
    /* the rest of the page: slightly smaller dots, and open circles with the logo's i-dot in them */
    const inner = (x, y) => { const ax = hx - G * 1.5, ay = hy - G * 1.5, rc = Math.min(ax, ay) * .55, dx = Math.max(0, Math.abs(x - cx) - (ax - rc)), dy = Math.max(0, Math.abs(y - cy) - (ay - rc)); return Math.hypot(dx, dy) < rc; };
    D = []; const F = Dd * 1.32; let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let y = F * .4, row = 0; y < H + F; y += F * .87, row++) for (let x = (row % 2) * F * .5 - F * .3; x < W + F; x += F) {
      const px = x + (rnd() - .5) * F * .3, py = y + (rnd() - .5) * F * .3, ring = rnd() < .08, rr = Dd * (ring ? .5 : .37) * (.85 + rnd() * .2);
      if (hit(px, py, rr)) continue; const d = { x: px, y: py, r: rr, r0: rr * (.6 + rnd() * .6), per: 2.8 + rnd() * 3.4, ph: rnd() * 6.283, pulse: 0, ring, hole: Math.floor(rnd() * 3), inner: inner(px, py), md: rnd() }; D.push(d); add(d); }
    for (const d of D) d.nb = D.map((q, i) => [Math.hypot(q.x - d.x, q.y - d.y), i]).filter(([q]) => q > 1 && q < F * 1.6).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i);
    LC = [cx, cy, hx, hy]; TK = { tracks, TD, sp, F, Dd }; LD = null; letters(mast, Dd); return true; };
  /* the wordmark, as points: its letters sampled on a fine grid, each point taken by the nearest dot of the field, which travels there */
  let LD = null;
  const letters = (sv, Dd) => { const r = sv.getBoundingClientRect(), sr = stage.getBoundingClientRect(), c = document.createElement('canvas'), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h) return; c.width = w; c.height = h;
    const im = new Image(), src = new XMLSerializer().serializeToString(sv).replace(/<svg/, `<svg width="${w}" height="${h}"`);
    im.onload = () => { const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); const px = x.getImageData(0, 0, w, h).data, st = Dd * .78, out = [];
      for (let y = st / 2, row = 0; y < h; y += st * .87, row++) for (let xx = (row % 2) * st / 2; xx < w; xx += st) { const i = (Math.round(y) * w + Math.round(xx)) * 4; if (px[i + 3] > 150) out.push({ x: r.left - sr.left + xx, y: r.top - sr.top + y, gold: px[i] > 200 && px[i + 2] < 140 }); }
      const pool = D.filter(d => !d.ring).map(d => d); out.forEach(q => { let bi = -1, bd = 1e9; for (let k = 0; k < pool.length; k++) { const d = pool[k]; if (d.taken) continue; const e = (d.x - q.x) ** 2 + (d.y - q.y) ** 2; if (e < bd) { bd = e; bi = k; } }
        if (bi >= 0) { const d = pool[bi]; d.taken = 1; q.sx = d.x; q.sy = d.y; q.r0 = d.r; } else { q.sx = q.x; q.sy = q.y; q.r0 = Dd * .4; } q.dl = Math.random() * .7; });
      LD = out; };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); };
  let tries = 0; const ensure = () => TK || (++tries < 400 && build());
  new ResizeObserver(() => { if (TK && Math.abs(stage.clientWidth - W) > 2) { TK = null; ensure(); kick(); } }).observe(stage);
  const HS = 1.15;   /* the i-dot hole, the same size in every open circle as in the site's other open dots */
  const HOLES = window.mlIHole ? [0, 1, 2].map(k => mlIHole(k)) : null;

  /* the colours of the L, in medialoop's palette; the Loop itself in the colours of the lines that run round it */
  const LINE = [null, '#e7aa4d', '#9b6aa6', '#e0503c', '#2c5494', '#2a8c8c', '#d8708e', '#2a8c8c', '#e0773a'], LOOPC = ['#e7aa4d', '#e0773a', '#d8708e', '#9b6aa6', '#2a8c8c'];
  const back = x => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };   /* a little overshoot: things pop */
  const frame = now => { running = false;
    if (!ensure()) { running = true; requestAnimationFrame(frame); return; }
    const t = (now - T0) / 1000, dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    /* quick and bouncy: 0–.9 s the dots pop awake; .9–1.9 s some of them hop into the letters of the wordmark; 2 s the wordmark lands;
       2.5 s every dot pops open into cream, from the wordmark outward; then the L map pops up in colour, line by line, and its trains run on */
    const wake = back(t / .9), talkOn = t > .9 && t < 2.6 && !still, WIPE = 2.5, CREAM = WIPE + 1.3;
    if (t > 2 && !markShown) { markShown = true; root.classList.remove('mi-nomark'); }
    if (t > WIPE + .15 && !settled) { settled = true; root.classList.remove('mi-blue'); try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    vel *= .94; pos += dt * (still ? 0 : 90 + 1700 * vel);   /* the trains: lively, quicker as you scroll */
    if (talkOn && t > nextTalk && D.length) { talks.push({ i: Math.floor(Math.random() * D.length), at: t, n: 0 }); nextTalk = t + .15 + Math.random() * .2; }
    for (const k of talks) if (k.n < 5 && t > k.at) { D[k.i].pulse = 1; const nb = D[k.i].nb; if (!nb.length) { k.n = 9; continue; } k.i = nb[Math.floor(Math.random() * nb.length)]; k.at = t + .12; k.n++; }
    talks = talks.filter(k => k.n < 5);
    const far = Math.hypot(W, H) * .6, RT = TK.F * 1.18, grow = (x, y) => back((t - WIPE - Math.hypot(x - LC[0], y - LC[1]) / far * .8) / .4);
    const amp = still ? 0 : .16 + .12 * vel, wl = TK.sp * 1.6;
    const swell = d => { const tr = TK.tracks[d.ti], L = tr.len, gap = Math.max(L / 2, 260); let sw = 0; for (let o = 0; o < L; o += gap) { let u = ((d.s - pos - o - d.ti * 97) % L + L) % L; u = Math.min(u, L - u) / wl; sw += Math.exp(-u * u); } return Math.min(1, sw); };
    const clr = d => { if (d.cl == null) { const e = Math.hypot((d.x - LC[0]) / (LC[2] * 1.05), (d.y - LC[1]) / (LC[3] * 1.35)); d.cl = 1 - ease((e - .7) / .45); d.dl = .5 * e + (d.md != null ? d.md : d.ph / 7) * .5; } return d.cl; };
    if (t < CREAM) {
      g.fillStyle = '#2c5494'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2eedd';
      const gather = t > .9 && LD;
      for (const d of D) { d.pulse *= .9; clr(d); const gw = t > WIPE ? grow(d.x, d.y) : 0;
        const k = (d.taken && gather) ? 0 : 1 - d.cl * ease((t - 1.1 - d.dl * .6) / .6);
        let r = Math.max(0, (d.r0 + (d.r - d.r0) * Math.min(1, wake)) * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .55 * d.pulse) * wake * k);
        r = r + (RT - r) * gw; if (r < .3) continue;
        if (d.ring && HOLES && gw < .3) { const p = new Path2D(); p.arc(d.x, d.y, r, 0, 6.283); p.addPath(HOLES[d.hole], new DOMMatrix().translate(d.x, d.y).scale(r * HS)); g.fill(p, 'evenodd'); }
        else { g.beginPath(); g.arc(d.x, d.y, r, 0, 6.283); g.fill(); } }
      for (const d of TK.TD) { clr(d); let r = Math.max(0, d.r * wake * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .6 * swell(d)) * (1 - d.cl * ease((t - 1.1 - d.dl * .6) / .6)));
        const gw = t > WIPE ? grow(d.x, d.y) : 0; r = r + (RT - r) * gw; if (r < .3) continue; g.beginPath(); g.arc(d.x, d.y, r, 0, 6.283); g.fill(); }
      if (gather) for (const q of LD) { const u = back((t - .9 - q.dl * .5) / .8), x = q.sx + (q.x - q.sx) * u, y = q.sy + (q.y - q.sy) * u, fade = 1 - ease((t - 2.2) / .4);
        if (fade <= 0) continue; const r = (q.r0 + (TK.Dd * .5 - q.r0) * Math.min(1, u)) * fade; if (r < .3) continue;
        g.fillStyle = q.gold && u > .6 ? '#e7aa4d' : '#f2eedd'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } g.fillStyle = '#f2eedd'; }
    else {   /* the main page: cream, filled with gold dots and open circles; the L map is only a faint trace in them, its trains a gentle swell */
      g.fillStyle = '#f2eedd'; g.fillRect(0, 0, W, H); g.fillStyle = '#e7aa4d';
      const at = d => { const ox = d.x - LC[0], oy = d.y - LC[1], oL = Math.hypot(ox, oy) || 1, push = still ? 0 : vel * (12 + oL * .04) * (.6 + .4 * Math.sin(d.ph * 3)); return [d.x + ox / oL * push, d.y + oy / oL * push, oL]; };
      for (const d of D) { clr(d); if (d.cl > .55) continue; if (!d.fc) { const u = (Math.sin(d.ph * 4271) + 1) / 2; d.fc = BLUEMIX ? (u < .7 ? '#2c5494' : u < .82 ? '#e7aa4d' : u < .88 ? '#e0773a' : u < .93 ? '#d8708e' : u < .97 ? '#2a8c8c' : u < .99 ? '#9b6aa6' : '#e0503c') : (u < .7 ? '#e7aa4d' : u < .8 ? '#e0773a' : u < .88 ? '#d8708e' : u < .94 ? '#9b6aa6' : u < .985 ? '#2a8c8c' : '#e0503c'); } g.fillStyle = d.fc;   /* mostly gold, the other colours scattered through */
        const [x, y, oL] = at(d), pop = back((t - CREAM - oL / far * .7 - d.md * .25) / .35); if (pop <= 0) continue;
        const r = d.r * pop * (1 - d.cl) * (1 + .12 * Math.sin(t / d.per * 6.283 + d.ph) + .5 * vel); if (r < .3) continue;
        if (d.ring && HOLES) { const p = new Path2D(); p.arc(x, y, r, 0, 6.283); p.addPath(HOLES[d.hole], new DOMMatrix().translate(x, y).scale(r * HS)); g.fill(p, 'evenodd'); }
        else { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } }
      g.fillStyle = BLUEMIX ? '#2c5494' : '#2c5494';   /* the L in blue dots, open circles among them */
      for (const d of TK.TD) { clr(d); if (d.cl > .55) continue;
        const tr = TK.tracks[d.ti], q = along(tr.p, ((d.s + pos * .55) % tr.len + tr.len) % tr.len), mv = { x: q[0], y: q[1], ph: d.ph };   /* the dots on the lines slide along them: the trains running */
        const [x, y, oL] = at(mv), pop = back((t - CREAM - oL / far * .7 - (d.ph / 6.283) * .25) / .35); if (pop <= 0) continue;
        if (d.rg == null) { d.rg = Math.sin(d.ph * 977) > .82 ? 1 : 0; d.hl = Math.floor(d.ph * 3) % 3; }   /* some of the map's dots are open circles too */
        const r = d.r * (d.rg ? 1.25 : 1) * pop * (1 - d.cl) * (1 + .08 * Math.sin(t / d.per * 6.283 + d.ph) + .35 * swell(d) + .5 * vel); if (r < .3) continue;
        if (d.rg && HOLES) { const p = new Path2D(); p.arc(x, y, r, 0, 6.283); p.addPath(HOLES[d.hl], new DOMMatrix().translate(x, y).scale(r * HS)); g.fill(p, 'evenodd'); }
        else { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } } }
    if (vis) { running = true; requestAnimationFrame(frame); } };
  kick();
})();
