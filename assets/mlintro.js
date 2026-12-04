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
  const LINES = (location.search.match(/[?&]lines=([a-d])/) || [])[1] || 'c';   /* the routes as open circles */   /* preview options for how the routes show */
  const BLUEMIX = !/[?&]dots=gold/.test(location.search);   /* blue the main colour of the field (?dots=gold for the gold one) */
  let T0 = performance.now(); const seenStart = seen || still; const T0x = () => { T0 = Math.min(T0, performance.now() - 1500); };   /* scrolling skips straight to the page */
  let TB = [0, 0, 0, 0], LC = [0, 0, 1, 1], W = 0, H = 0, D = [], TK = null, talks = [], nextTalk = 0, markShown = false, settled = false, done = false, vis = true, running = false, pos = 0, last = 0;
  root.classList.add('mi-on'); if (!(seen || still)) root.classList.add('mi-blue');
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
  let DPR = 1, SJ = [];
  const build = () => { const mast = stage.querySelector('.mo-mast svg'); if (!mast) return false;
    const msEl = stage.querySelector('.mo-mast'), msTf = msEl.style.transform; msEl.style.transform = '';   /* measured at rest, not zoomed */
    const dpr = DPR = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = Math.max(400, Math.min(stage.clientHeight, innerHeight * 2.6));   /* the field runs the full height of the opening, so there is no edge as you scroll */ cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    const TD = [];   /* (the lines have no dots of their own: the field's dots that lie on a route carry its trains) */
    /* the rest of the page: slightly smaller dots, and open circles with the logo's i-dot in them */
    const inner = (x, y) => { const ax = hx - G * 1.5, ay = hy - G * 1.5, rc = Math.min(ax, ay) * .55, dx = Math.max(0, Math.abs(x - cx) - (ax - rc)), dy = Math.max(0, Math.abs(y - cy) - (ay - rc)); return Math.hypot(dx, dy) < rc; };
    D = []; const F = Dd * 1.32 * 1.12 * 1.026;   /* a little fewer again */   /* about 8% fewer dots: room to breathe */ let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let y = F * .4, row = 0; y < H + F; y += F * .87, row++) for (let x = (row % 2) * F * .5 - F * .3; x < W + F; x += F) {
      const px = x + (rnd() - .5) * F * .3, py = y + (rnd() - .5) * F * .3, ring = rnd() < .07, rr = Dd * (ring ? .5 : .37) * (.85 + rnd() * .2);
      if (hit(px, py, rr)) continue; const d = { x: px, y: py, r: rr, r0: rr * (.6 + rnd() * .6), per: 2.8 + rnd() * 3.4, ph: rnd() * 6.283, pulse: 0, ring, hole: Math.floor(rnd() * 3), inner: inner(px, py), md: rnd() }; D.push(d); add(d); }
    const proj = (x, y, P) => { let best = 1e9, at = 0, acc = 0, nx = x, ny = y; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), q = Math.hypot(x - a[0] - u * dx, y - a[1] - u * dy); if (q < best) { best = q; at = acc + u * L; nx = a[0] + u * dx; ny = a[1] + u * dy; } acc += L; } return [best, at, nx, ny]; };
    for (const d of D) { let mq = 1e9, mx = 0, my = 0; for (let ti = 0; ti < tracks.length; ti++) { const [q, at, px, py] = proj(d.x, d.y, tracks[ti].p); if (q < mq) { mq = q; mx = px; my = py; } if (q < F * .62 && (d.ti == null || q < d.tq)) { d.ti = ti; d.s = at; d.tq = q; } } }   /* the dots that happen to lie along a route */
    for (const d of D) { if (d.ti != null) continue; let mq = 1e9, mx = 0, my = 0; for (const tr of tracks) { const [q, , px, py] = proj(d.x, d.y, tr.p); if (q < mq) { mq = q; mx = px; my = py; } } if (mq < F * 1.05 && mq > 0) { const k = (F * 1.05 - mq) * .55 + F * .05; d.x += (d.x - mx) / mq * k; d.y += (d.y - my) / mq * k; } }   /* the lines get a little more room than the field round them */
    for (const d of D) d.nb = D.map((q, i) => [Math.hypot(q.x - d.x, q.y - d.y), i]).filter(([q]) => q > 1 && q < F * 1.6).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i);
    { const cs2 = F * 1.6, G2 = new Map(), k2 = (x, y) => Math.floor(x / cs2) * 65536 + Math.floor(y / cs2); for (const d of D) { const q = k2(d.x, d.y); (G2.get(q) || G2.set(q, []).get(q)).push(d); }
      for (const d of D) { let m = 1e9; const gx = Math.floor(d.x / cs2), gy = Math.floor(d.y / cs2); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G2.get((gx + a) * 65536 + gy + b); if (L) for (const q of L) if (q !== d) m = Math.min(m, Math.hypot(q.x - d.x, q.y - d.y)); } d.room = Math.max(1.5, m / 2 - Dd * .1); d.solid = hsh(d.ph * 29.3) < .1; } }   /* one in ten of the line dots left solid */   /* how big a dot may swell before it would touch its nearest neighbour */
    { const tg = stage.querySelector('.mo-tag'), rs = [r, tg ? tg.getBoundingClientRect() : r], pd = Dd * 1.4; TB = [Math.min(...rs.map(q => q.left)) - sr.left - pd, Math.min(...rs.map(q => q.top)) - sr.top - pd, Math.max(...rs.map(q => q.right)) - sr.left + pd, Math.max(...rs.map(q => q.bottom)) - sr.top + pd]; }   /* the wordmark and tag line always keep clear of dots */
    LC = [cx, cy, hx, hy]; TK = { tracks, TD, sp, F, Dd }; msEl.style.transform = msTf;
    { let q = 5; const rr = () => (q = q * 16807 % 2147483647) / 2147483647; SJ = Array.from({ length: 64 }, () => rr() - .5); }   /* the cream card's scissor wobble */
    return true; };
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
  new ResizeObserver(() => { if (TK && (Math.abs(stage.clientWidth - W) > 2 || Math.abs(Math.max(400, Math.min(stage.clientHeight, innerHeight * 2.6)) - H) > 40)) { TK = null; ensure(); kick(); } }).observe(stage);
  const hsh = v => { const x = Math.sin(v) * 43758.5453; return x - Math.floor(x); };   /* an even spread from a dot's own number */
  const LOOPSHAPE = [[-0.67, 0.966], [-0.78, 0.899], [-0.824, 0.758], [-0.824, 0.084], [-0.934, -0.011], [-0.978, -0.14], [-1.0, -0.899], [-0.934, -1.0], [-0.648, -1.0], [-0.516, -0.871], [-0.407, -0.798], [0.538, -0.798], [0.802, -0.59], [1.0, -0.449], [1.0, 0.871], [0.407, 0.871], [0.297, 0.955], [0.143, 1.0], [-0.516, 1.0]];   /* the Loop's outline from the street map, east up, fitted to -1..1 */
  const IDP = window.mlIDotPath ? new Path2D(window.mlIDotPath) : null;
  const odd = (x, y, r, kind, rot, hole) => { const M = new DOMMatrix().translate(x, y).rotate(rot), p = new Path2D();   /* the site's little shapes, now and then among the dots */
    if (kind === 1 && IDP) { p.addPath(IDP, M.scale(r * 1.25)); g.fill(p); return; }   /* the logo's i-dot */
    if (kind === 2) { const s2 = r * 1.35; p.addPath(new Path2D(`M${-s2} ${-s2}L${s2} ${-s2 * .92}L${s2 * .95} ${s2}L${-s2} ${s2 * .96}Z`), M); if (HOLES) p.addPath(HOLES[hole], M.scale(s2 * HS * .7)); g.fill(p, 'evenodd'); return; }   /* a square with the i-dot cut in it */
    const h6 = r * 1.5; let d = ''; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; d += (k ? 'L' : 'M') + (Math.cos(a) * h6 * (k % 2 ? .94 : 1)).toFixed(1) + ' ' + (Math.sin(a) * h6).toFixed(1); } p.addPath(new Path2D(d + 'Z'), M); g.fill(p); };   /* a BSB hexagon */
  const HS = 1.15;   /* the i-dot hole, the same size in every open circle as in the site's other open dots */
  const HOLES = window.mlIHole ? [0, 1, 2].map(k => mlIHole(k)) : null;

  /* the colours of the L, in medialoop's palette; the Loop itself in the colours of the lines that run round it */
  const LINE = [null, '#e7aa4d', '#9b6aa6', '#e0503c', '#2c5494', '#2a8c8c', '#d8708e', '#2a8c8c', '#e0773a'], LOOPC = ['#e7aa4d', '#e0773a', '#d8708e', '#9b6aa6', '#2a8c8c'];
  const back = x => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };   /* a little overshoot: things pop */
  const windEnd = () => { const n = stage.querySelector('.mo-note'); if (!n) return H * .5; const top = n.getBoundingClientRect().top + scrollY; return Math.max(60, top + n.offsetHeight * .45 - innerHeight); };
  const frame = now => { running = false;
    if (!ensure()) { running = true; requestAnimationFrame(frame); return; }
    const t = (now - T0) / 1000, dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    /* simple: the blue page with its dots and the wordmark is there at once; at 1.4 s the cream comes forward out of the dots (a quick pop),
       and the colourful dots pop up on it. Scrolling down blows them away, like wind off the lake. */
    /* scroll drives it: the first stretch of scrolling turns the blue page to cream (each cream dot swells, from the wordmark outward, until
       they join; the coloured dots come up through them); the next stretch blows the dots away before the description arrives.
       Left alone, it turns by itself after a few seconds. Scrolling back up turns it back. */
    /* the blue page holds still for the first few scrolls (about a screen and a bit), the train lines coming up more and more clearly;
       then it turns to cream, and after that the dots blow away as the page moves on */
    /* scroll drives it. While the blue page holds still (about a screen and a bit): the view zooms out from the wordmark, the Loop and
       the lines coming in to it showing more and more of the map, and the rest of the dots coming in at the edges. Then the wordmark's own
       box opens out into a cream card, the wordmark turning blue on it, until the card is the whole page: the description arrives on it. */
    const PIN = seenStart ? 0 : (window.mlPinH || 0), sp = Math.max(0, scrollY), pin = Math.min(sp, PIN), WE = windEnd();
    const Z = PIN ? ease(sp / (PIN * .7)) : 1, S = 2.05 - 1.05 * Z, LV = Z;   /* the camera: 2× in on the Loop at the top, the whole map at the end */
    const P = 0;   /* the page stays blue: no cream page, no coloured dots. The map comes up as you scroll, and the description card rises out of the blue */
    const B = PIN ? PIN : WE * .42, wind = still ? 0 : Math.min(1, Math.max(0, (sp - B) / Math.max(60, WE - B)));
    { const tf = pin ? `translateY(${pin.toFixed(1)}px)` : ''; if (cv.style.transform !== tf) cv.style.transform = tf;
      const ms = stage.querySelector('.mo-mast'), mz = 1 + (W < 700 ? .08 : .42) * (1 - Z), mf = (pin ? `translateY(${pin.toFixed(1)}px) ` : '') + (mz > 1.001 ? `scale(${mz.toFixed(4)})` : '');
      if (ms && ms.style.transform !== mf) { ms.style.transform = mf; ms.style.transformOrigin = `50% 55%`; }
      if (ms) ms.style.opacity = ''; }   /* the wordmark zooms out with the map, sits on the cream card, and gives way to the description as the wind takes the dots */
    if (sp > PIN * .9 && !settled) { settled = true; try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    vel *= .94; pos += dt * (still ? 0 : 75 + 700 * vel);   /* the trains: a swell running along each route; quicker as you scroll */
    const trainAt = d => { if (d.ti == null) return 0; const tr = TK.tracks[d.ti], L = tr.len, gap = Math.max(L / 4, 200), car = TK.F * 7.5; let v = 0;   /* a train: a few dots in a row along the route, swelling together */
      for (let o = 0; o < L; o += gap) { const u = ((d.s - pos - o - d.ti * 97) % L + L) % L; if (u < car) v = Math.max(v, Math.sin(Math.PI * u / car) ** .5); } return v; };
    const ripple = d => d.ti == null ? 0 : .5 + .5 * Math.sin(d.s / (TK.F * 2.6) - t * 3.2);   /* the whole line ripples softly in the direction of travel */
    const clr = d => { if (d.cl == null) { const ax = Math.min(LC[2] * 1.06, W * .47), ay = LC[3] * 1.32, x = (d.x - LC[0]) / ax, y = (d.y - LC[1]) / ay; let inside = false; for (let a = 0, b = LOOPSHAPE.length - 1; a < LOOPSHAPE.length; b = a++) { const [xa, ya] = LOOPSHAPE[a], [xb, yb] = LOOPSHAPE[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) inside = !inside; } d.cl = inside || (d.x > TB[0] && d.x < TB[2] && d.y > TB[1] && d.y < TB[3]) ? 1 : 0; } return d.cl; };   /* the clearing is the Loop itself, its real outline, turned so the lake is up */
    const RT = TK.F * 1.18;
    const blow = d => { if (!wind) return [d.x, d.y, 1]; const k = ease(wind) * (.75 + d.md * .5), ox = d.x - LC[0], oy = d.y - LC[1], oL = Math.hypot(ox, oy) || 1, f = k * k * (W * .55 + oL * .6); return [d.x + ox / oL * f + k * k * W * .12, d.y + oy / oL * f - k * 30 + Math.sin(d.ph + k * 6) * 12 * k, 1 - ease((wind - .2 - d.md * .35) / .45)]; };   /* blown out and away from the wordmark, a little to the east: never across the words */
    const ring = (x, y, r, hole, rot = 0) => { const p = new Path2D(); p.arc(x, y, r, 0, 6.283); p.addPath(HOLES[hole], new DOMMatrix().translate(x, y).rotate(rot).scale(r * HS)); g.fill(p, 'evenodd'); };
    /* the first visit: the dots blow in off the lake (the top of the page) on a soft gust, each in its own time, swaying as they settle */
    const gust = d => { if (seenStart || still) return [0, 0, 1]; const u = ease((t - .15 - d.md * .9 - (d.y / H) * .5) / 1.5); if (u >= 1) return [0, 0, 1]; const k = 1 - u;
      return [k * (W * .22 + d.md * 60) + Math.sin(d.ph + t * 2.2) * 14 * k, -k * (H * .45 + d.md * 120), u]; };
    const gd = (now - T0) / 1000;
    const cam = () => g.setTransform(DPR * S, 0, 0, DPR * S, DPR * LC[0] * (1 - S), DPR * LC[1] * (1 - S));   /* zoomed about the centre of the Loop */
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    /* the blue page ends at the foot of the description card: a hand-cut edge, the page's cream below it */
    const nt = stage.querySelector('.mo-note'), ENDY = nt ? nt.getBoundingClientRect().bottom - cv.getBoundingClientRect().top - (W < 700 ? 6 : 10) : H;
    const blueNow = (nt ? nt.getBoundingClientRect().bottom : cv.getBoundingClientRect().bottom) > 90;   /* blue for as long as the blue page is under the header */
    if (blueNow !== root.classList.contains('mi-blue')) root.classList.toggle('mi-blue', blueNow);
    if (!root.classList.contains('mi-drawn')) root.classList.add('mi-drawn');   /* the canvas paints the blue now, so the page under it can be cream */
    g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0);
    for (let k = 0, n = Math.ceil(W / 46); k <= n; k++) g.lineTo(W - k * W / n, ENDY + SJ[k % 64] * 9 + SJ[(k + 7) % 64] * 4); g.closePath(); g.clip();
    if (P < 1) {
      g.fillStyle = '#2c5494'; g.fillRect(0, 0, W, H); cam();
      const fieldIn = ease((Z - .25) / .6);   /* the dots away from the lines come in as the view widens */
      for (const d of D) { const cl = clr(d); if (cl) continue;
        const on = d.ti != null, trn = trainAt(d), [gx, gy, ga] = gust(d); if (ga <= 0) continue;
        let r = d.r * (on ? 1 + .06 * LV : 1 - .1 * LV) * (1 + .16 * Math.sin(t / d.per * 6.283 + d.ph) * (1 - trn) + .18 * ripple(d) + 1.15 * trn); r = Math.min(r, d.room / (on || d.yr || d.ring ? 1.15 : 1));
        if (r < .3) continue;
        if (d.yg == null) { d.yg = !on && hsh(d.ph * 13.3) < .05 ? 1 : 0; d.yr = d.yg && hsh(d.ph * 3.7) < .45 ? 1 : 0; }   /* a few gold dots on the blue, some of them open */
        const fa = 1;   /* always solid cream: no fading */   /* the field is there from the start (blown in), and comes up fully as the view widens */
        g.fillStyle = d.yg ? '#e7aa4d' : '#f2eedd'; g.globalAlpha = 1; const x = d.x + gx, y = d.y + gy;
        if (d.bz == null) { const u = hsh(d.ph * 91.37); d.bz = !on && !d.ring && !d.yr && u < .025 ? 1 + Math.floor(u / .005) : 0; }   /* about one dot in forty: a shape from the Oceania and Bays prints */
        if (d.bz) { const k = d.bz, rr = Math.min(r * 1.55, d.room * 1.2), a0 = (d.ph + t * (.15 + d.md * .25) * (d.md < .5 ? 1 : -1)), poly = (n, rad, rot) => { g.moveTo(x + Math.cos(rot) * rad, y + Math.sin(rot) * rad); for (let q = 1; q < n; q++) g.lineTo(x + Math.cos(rot + q * 6.283 / n) * rad, y + Math.sin(rot + q * 6.283 / n) * rad); g.closePath(); };
          g.beginPath(); if (k === 1) poly(4, rr * 1.1, a0 * .2);                       /* Bays: a square turned 45° */
          else if (k === 2) { poly(4, rr * 1.05, a0); poly(4, rr * 1.05, a0 + Math.PI / 4); }   /* Oceania: the Netsch star, two squares */
          else if (k === 3) poly(6, rr, a0);                                           /* a hexagon */
          else if (k === 4) poly(8, rr, a0 + Math.PI / 8);                             /* an octagon */
          else poly(4, rr * .95, a0 + Math.PI / 4);                                    /* a square */
          g.fill('nonzero'); continue; }
        if (((LINES === 'c' && on && !d.solid) || d.yr || d.ring) && HOLES) ring(x, y, r, d.hole, (d.ph * 57 + t * 30) % 360); else { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } }
      g.globalAlpha = 1; g.restore(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (P > 0) {   /* the wordmark's box opens out into the cream card: a hand-cut sheet growing from the words to past the edges */
        g.setTransform(DPR, 0, 0, DPR, 0, 0); const e = P * P * (3 - 2 * P), mx = (TB[0] + TB[2]) / 2, my = (TB[1] + TB[3]) / 2, hw0 = (TB[2] - TB[0]) / 2 * .9, hh0 = (TB[3] - TB[1]) / 2 * .8;
        const hw = hw0 + (W * .75 - hw0) * e, hh = hh0 + (innerHeight * .75 - hh0) * e, rc = Math.min(18, hh * .3), jit = 3 + 4 * (1 - e), pts = [];
        const cy0 = my;
        for (let k = 0; k < 64; k++) { const a = k / 64 * 6.283, cx_ = Math.cos(a), sy = Math.sin(a), m = Math.max(Math.abs(cx_) / hw, Math.abs(sy) / hh) || 1; pts.push([mx + cx_ / m + SJ[k] * jit, cy0 + sy / m + SJ[(k + 21) % 64] * jit]); }
        g.fillStyle = '#f2eedd'; g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }
    }
    else { g.fillStyle = '#f2eedd'; g.fillRect(0, 0, W, H); }
    {   /* the cream page's dots: each comes up through the cream once its patch has turned */
   /* the main page: cream, mostly blue dots with the other colours among them; the routes only felt in their running swell */
      let left = 0;
      for (const d of D) { clr(d); if (d.cl > .55) continue;
        if (!d.fc) { const u = hsh(d.ph * 42.71); d.fc = (d.ti != null ? u < .82 : u < .66) ? '#2c5494' : u < .82 ? '#e7aa4d' : u < .88 ? '#e0773a' : u < .93 ? '#d8708e' : u < .97 ? '#2a8c8c' : u < .99 ? '#9b6aa6' : '#e0503c'; }
        const pop = ease((P - .86 - d.md * .1) / .1); if (pop <= 0) { left++; continue; }
        let [x, y, a] = blow(d); if (a <= 0) continue; left++; if (!still) { const ow = t / (d.per * 1.3) * 6.283 * (d.md < .5 ? 1 : -1); x += Math.cos(ow + d.ph) * 1.8; y += Math.sin(ow + d.ph) * 1.8; }   /* every dot alive: drifting round a little circle */
        const tr = trainAt(d), r = Math.min(d.r * pop * (1 - d.cl) * (1 + .16 * Math.sin(t / d.per * 6.283 + d.ph) * (1 - tr) + .18 * ripple(d) + 1.15 * tr), d.room / (d.oc ? 1.85 : d.ti != null || d.ring ? 1.15 : 1)); if (r < .3) continue;
        if (d.oc == null) d.oc = !d.ring && d.ti == null && hsh(d.ph * 61.51) < .022 ? 1 : 0;   /* about one dot in twenty: Netsch's octagon with the i-dot in it */
        const spin = still ? 0 : (d.ph * 57 + t * (18 + d.md * 40) * (d.md < .5 ? 1 : -1)) % 360;   /* turning, each at its own pace, all the way round */
        const on2 = d.ti != null; g.globalAlpha = a * (LINES === 'b' && !on2 ? .75 : 1); g.fillStyle = LINES === 'a' && on2 ? '#2c5494' : LINES === 'd' ? (tr > .15 ? '#e0773a' : d.fc) : tr > .15 ? '#2c5494' : d.fc;   /* a passing train turns its dots blue */
        if (d.ok == null) { const u = hsh(d.ph * 77.7); d.ok = d.ti == null && !d.oc && !d.ring && u < .018 ? 1 + Math.floor(u / .006) : 0; }   /* very rarely: an i-dot, a square or a hexagon */
        if (d.ok) odd(x, y, r, d.ok, spin, d.hole); else
        if (d.oc && HOLES) { const R8 = r * 1.85, p = new Path2D(), a0 = Math.PI / 8 + spin * Math.PI / 180; for (let k = 0; k < 8; k++) { const an = a0 + k * Math.PI / 4; k ? p.lineTo(x + Math.cos(an) * R8, y + Math.sin(an) * R8) : p.moveTo(x + Math.cos(an) * R8, y + Math.sin(an) * R8); } p.closePath(); p.addPath(HOLES[d.hole], new DOMMatrix().translate(x, y).rotate(spin).scale(R8 * HS * .62)); g.fill(p, 'evenodd'); }
        else if (HOLES && (d.ring || (LINES === 'c' && on2 && !d.solid))) ring(x, y, r * (LINES === 'c' && on2 ? 1.15 : 1), d.hole, spin); else { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); } }
      g.globalAlpha = 1; }
    if (vis) { running = true; requestAnimationFrame(frame); } };
  kick();
})();
