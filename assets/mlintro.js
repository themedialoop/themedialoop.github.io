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
  const TR = +((location.search.match(/[?&]train=(\d+)/) || [])[1] || 0);   /* preview: ten ways the routes can move (?train=1 to 10) */
  const SHM = [0, 1.1, 1.05, 1, 1, .95];
  const LINES = (location.search.match(/[?&]lines=([a-d])/) || [])[1] || 'c';   /* the routes as open circles */   /* preview options for how the routes show */
  const BLUEMIX = !/[?&]dots=gold/.test(location.search);   /* blue the main colour of the field (?dots=gold for the gold one) */
  let T0 = performance.now(); const seenStart = still;   /* every visit to home opens up close on the wordmark (only reduced motion starts zoomed out) */ const T0x = () => { T0 = Math.min(T0, performance.now() - 1500); };   /* scrolling skips straight to the page */
  let TB = [0, 0, 0, 0], LC = [0, 0, 1, 1], W = 0, H = 0, D = [], TK = null, talks = [], nextTalk = 0, markShown = false, settled = false, done = false, vis = true, running = false, pos = 0, last = 0;
  root.classList.add('mi-on'); if (!still) root.classList.add('mi-blue');
  const kick = () => { if (!running && vis && !done) { running = true; requestAnimationFrame(frame); } };
  let lastY = scrollY, vel = 0;
  /* The opening does not scroll the page. While it plays the page stays at the top and each swipe (or turn of the wheel, or arrow key) moves
     the opening along instead: zooming out over the map, then bringing the description card in. Once the card has settled the page scrolls
     as usual. A swipe's glide therefore cannot carry anyone past the card: there is nothing to glide through until it is there.
     (Nothing is held back if the page opens already scrolled down, or is moved some other way: the opening is then simply complete.) */
  const VIRT = !still, VPf = () => (window.mlVH ? mlVH() : innerHeight) * 1.6, VE = () => VPf() * 1.2;   /* the zoom out, and a little more swiping after it that brings the card */ let AUTOY = null, V = 0, LOCK = false, VIN = 0, CARDAT = 0, VV = 0, TOUCH = false, GCAP = 1e9, TLAST = 0;
  const lock = on => { if (LOCK === on) return; LOCK = on; const R = document.documentElement, B = document.body; for (const e of [R, B]) if (e) { e.style.touchAction = on ? 'none' : ''; e.style.overscrollBehavior = on ? 'none' : ''; } if (!on) { V = VPf(); try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} } };
  if (VIRT) { let G0 = 0; const adv = d => { const n = performance.now(); if (n - VIN > 220) G0 = V; VIN = n; GCAP = G0 + VPf() * .5; V = Math.max(0, Math.min(VE(), GCAP, V + d));   /* one swipe or one spin of the wheel zooms out by half the way at most, however hard: two good swipes take the map all the way out, each a big move, and the next one brings the card */ vel = Math.min(1.4, vel + Math.abs(d) / 90); kick(); };
    addEventListener('wheel', e => { if (!LOCK) return; e.preventDefault(); adv(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)); }, { passive: false, capture: true });
    let ty = null; addEventListener('touchend', () => { TOUCH = false; kick(); }, { passive: true, capture: true }); addEventListener('touchcancel', () => { TOUCH = false; }, { passive: true, capture: true });
    addEventListener('touchstart', e => { ty = e.touches[0].clientY; G0 = V; VIN = TLAST = performance.now(); VV = 0; TOUCH = true; }, { passive: true, capture: true });
    addEventListener('touchmove', e => { if (!LOCK) return; if (e.target && e.target.closest && e.target.closest('#site-nav, nav, .menu, dialog')) return; if (e.cancelable) e.preventDefault(); const y = e.touches[0].clientY; if (ty != null) { const d = (ty - y) * 1.5, n = performance.now(), ms = Math.max(4, n - TLAST); TLAST = n; VV = VV * .6 + (d / ms * 1000) * .4; adv(d); } ty = y;   /* (the finger's speed is kept, so the zoom glides on a little after it lifts, as a scroll would) */ }, { passive: false, capture: true });
    addEventListener('keydown', e => { if (!LOCK || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) return; const k = e.key, d = k === 'ArrowDown' ? 140 : k === 'ArrowUp' ? -140 : k === 'PageDown' || k === ' ' || k === 'Spacebar' ? innerHeight * .7 : k === 'PageUp' ? -innerHeight * .7 : k === 'End' ? 1e6 : 0; if (d) { e.preventDefault(); adv(d); } }, true);
    let HOMEAT = 0; document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href="#home"], a[href="#top"], [data-go="home"]'); if (a) HOMEAT = performance.now(); }, true);
    const away = () => { if (scrollY > 6) { if (LOCK && AUTOY != null && scrollY <= AUTOY + 4) return;   /* (the page's own glide as the card comes in) */ if (LOCK) lock(false); else V = VPf(); } else if (scrollY <= 2 && !LOCK && HOMEAT && performance.now() - HOMEAT < 6000) { HOMEAT = 0; V = 0; AUTOY = null; window.mlCardIn = 0; window.mlCardReset && mlCardReset(); lock(true); kick(); } };   /* going Home starts the opening again, up close on the wordmark */ addEventListener('scroll', away, { passive: true }); addEventListener('pageshow', away); addEventListener('load', away);
    if (scrollY <= 6) lock(true); else V = 1e6; }
  window.mlVirt = VIRT; window.mlCardGo = () => !VIRT || V >= VPf() * 1.08;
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
  let DPR = 1, SJ = [], VH = 0, GEST = 0, GLAST = 0, PINA = -1, SPR = null, SHP = null, RB = [0, 0, 0, 0, 0], ZT0 = null, G0 = null, CF0 = 0, CALM = 0, HC = 0, FULL = true, ZS = null, HOLD = null, HOLDM = null, HOLDI = null; const W0 = () => stage.clientWidth;
  /* Safari scrolls the page on its own thread; anything a script moves to keep up arrives a frame late and shakes. So nothing is moved by script:
     the canvas and the wordmark each sit in a holder taller than themselves by the length of the hold, and stick (position: sticky) to the top of
     the screen for exactly that long. After it they scroll away with the page like anything else. */
  /* scrolls, counted one per gesture: a burst of wheel turns, a swipe, a key press */
  { const g1 = () => { const n = performance.now(); if (n - GLAST > 220) GEST++; GLAST = n; }; addEventListener('wheel', g1, { passive: true }); addEventListener('touchmove', g1, { passive: true }); addEventListener('keydown', e => { if (/^(Arrow(Down|Up)|Page(Down|Up)| |Spacebar)$/.test(e.key)) g1(); }); addEventListener('touchend', () => { GLAST = 0; }, { passive: true }); }
  const mount = () => { if (HOLD) return; const ms = stage.querySelector('.mo-mast'); if (!ms) return;
    HOLD = document.createElement('div'); HOLD.className = 'mi-hold'; HOLD.setAttribute('aria-hidden', 'true'); HOLD.style.cssText = 'position:absolute;top:0;left:0;width:100%;z-index:0;pointer-events:none';
    stage.prepend(HOLD); HOLD.append(cv); cv.style.cssText = 'position:sticky;top:0;left:auto;right:auto;bottom:auto;display:block;width:100%;pointer-events:none;z-index:0';
    const hI = Math.ceil(ms.offsetTop + ms.offsetHeight + 240);
    HOLDM = document.createElement('div'); HOLDM.style.cssText = 'position:absolute;top:0;left:0;width:100%;z-index:2;pointer-events:none';
    HOLDI = document.createElement('div'); HOLDI.style.cssText = `position:sticky;top:0;height:${hI}px;width:100%`; HOLDI._h = hI; HOLDM.append(HOLDI); stage.append(HOLDM); HOLDI.append(ms); };
  const build = () => { const mast = stage.querySelector('.mo-mast svg'); if (!mast) return false; mount();
    const msEl = stage.querySelector('.mo-mast'), msTf = msEl.style.transform; msEl.style.transform = '';   /* measured at rest, not zoomed */
    const dpr = DPR = Math.min(2, devicePixelRatio || 1);   /* full sharpness: moving dots drawn at the screen's own pixels never look blocky */ W = stage.clientWidth; H = Math.max(400, Math.min(stage.clientHeight, innerHeight * 2.6));   /* the field runs the full height of the opening, so there is no edge as you scroll */ cv.width = Math.round(W * dpr); HC = 0; FULL = true;   /* (its height is set in the frame, to reach half way down the description card) */ g.setTransform(dpr, 0, 0, dpr, 0, 0);   /* the canvas is only a screen tall: it rides along and draws the part of the field under it */
    const sr = (HOLDI || stage).getBoundingClientRect(), r = mast.getBoundingClientRect(),   /* measured against the wordmark's own holder, so it is right even mid-scroll */ cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height * .55;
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
    { const tg = stage.querySelector('.mo-tag'), rs = [r, tg ? tg.getBoundingClientRect() : r], pd = Dd * 1.4; TB = [Math.min(...rs.map(q => q.left)) - sr.left - pd, Math.min(...rs.map(q => q.top)) - sr.top - pd, Math.max(...rs.map(q => q.right)) - sr.left + pd, Math.max(...rs.map(q => q.bottom)) - sr.top + pd]; }   /* the wordmark and tag line always keep clear of dots */
    /* the clearing round the wordmark is the elevated Loop itself: a rounded rectangle (Lake, Wabash, Van Buren, Wells), and the ring of dots runs round it just outside its edge, clockwise from the top left */
    const loopRing = () => { const ax = Math.min(hx * 1.06, W * .47), ay = hy * 1.32, F0 = Dd * 1.32 * 1.12 * 1.026, off = F0 * .78;
      const x0 = Math.min(cx - ax, TB[0]), x1 = Math.max(cx + ax, TB[2]), y0 = Math.min(cy - ay, TB[1]), y1 = Math.max(cy + ay, TB[3]), rc = Math.min(x1 - x0, y1 - y0) * .2; RB = [x0, y0, x1, y1, rc];
      const X0 = x0 - off, X1 = x1 + off, Y0 = y0 - off, Y1 = y1 + off, r2 = rc + off, pts = [], line = (a, b) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (F0 * .8))); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); },
        arc = (ox, oy, a0) => { for (let k = 0; k < 8; k++) { const a = a0 + k / 8 * Math.PI / 2; pts.push([ox + Math.cos(a) * r2, oy + Math.sin(a) * r2]); } };
      line([X0 + r2, Y0], [X1 - r2, Y0]); arc(X1 - r2, Y0 + r2, -Math.PI / 2); line([X1, Y0 + r2], [X1, Y1 - r2]); arc(X1 - r2, Y1 - r2, 0); line([X1 - r2, Y1], [X0 + r2, Y1]); arc(X0 + r2, Y1 - r2, Math.PI / 2); line([X0, Y1 - r2], [X0, Y0 + r2]); arc(X0 + r2, Y0 + r2, Math.PI);
      pts.push(pts[0]); return pts; };
    const tracks = [{ p: loopRing() }, ...lines.map(p => ({ p }))];   /* one ring of dots for the Loop, no stronger than the lines */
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
    { const cs2 = F * 1.6, G2 = new Map(), k2 = (x, y) => Math.floor(x / cs2) * 65536 + Math.floor(y / cs2); for (const d of D) { const q = k2(d.x, d.y); (G2.get(q) || G2.set(q, []).get(q)).push(d); }
      for (const d of D) { let m = 1e9; const gx = Math.floor(d.x / cs2), gy = Math.floor(d.y / cs2); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G2.get((gx + a) * 65536 + gy + b); if (L) for (const q of L) if (q !== d) m = Math.min(m, Math.hypot(q.x - d.x, q.y - d.y)); } d.room = Math.max(1.5, m / 2 - Dd * .1); d.solid = hsh(d.ph * 29.3) < .8; } }   /* one in ten of the line dots left solid */   /* how big a dot may swell before it would touch its nearest neighbour */
    /* the trains keep to their real paths. Each Loop line comes in on its own line, goes round the ring and leaves the way it came: Brown
       anticlockwise; Purple, Pink and Orange clockwise. Green runs through: in from the west along Lake, down Wabash, out to the south.
       Red (State St subway) and Blue (Dearborn subway) go underground: they run straight on beneath the wordmark and come up the other side. */
    const RT = (() => { const ring = tracks[0], Lr = ring.len, j = {}, mdd = (a, b) => ((a % b) + b) % b; for (const i of [1, 2, 5, 6, 7, 8]) j[i] = proj(tracks[i].p[0][0], tracks[i].p[0][1], ring.p)[1];
      const D = mdd(j[7] - j[5], Lr), Lg = tracks[5].len + D + tracks[7].len, CIRC = [1, 2, 6, 8], around = (c, s2) => c === 1 ? mdd(j[c] - s2, Lr) : mdd(s2 - j[c], Lr);
      return d => { if (d.rt) return d.rt; const i = d.ti, L = tracks[i].len; let o;
        if (i === 0) { o = CIRC.map(c => [tracks[c].len + around(c, d.s), 2 * tracks[c].len + Lr, c * 97]); const g = mdd(d.s - j[5], Lr); if (g <= D) o.push([tracks[5].len + g, Lg, 485]); }
        else if (i === 5) o = [[L - d.s, Lg, 485]]; else if (i === 7) o = [[tracks[5].len + D + d.s, Lg, 485]];
        else if (CIRC.includes(i)) o = [[L - d.s, 2 * L + Lr, i * 97], [L + Lr + d.s, 2 * L + Lr, i * 97]]; else o = [[d.s, L, i * 97]];
        return d.rt = o; }; })();
    LC = [cx, cy, hx, hy]; TK = { tracks, TD, sp, F, Dd, RT }; msEl.style.transform = msTf;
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
    const P0 = seenStart ? 0 : (window.mlPinH || 0), PIN = P0 ? Math.max(P0 * .5, P0 + (window.mlPinX || 0)) : 0,   /* (the hold is lengthened or shortened once the card has come, so it always lasts a scroll longer) */ sp = Math.max(0, scrollY), pin = Math.min(sp, PIN), WE = windEnd();
    if (VIRT && LOCK && !TOUCH && Math.abs(VV) > 12) { V = Math.max(0, Math.min(VE(), GCAP, V + VV * dt)); VV *= Math.exp(-dt * 3.4); VIN = now; }   /* the glide after a swipe */
    if (VIRT && LOCK && window.mlCardIn) { V = Math.min(VE(), V + dt * VPf() * .3);   /* once the card is in, the last of the zoom plays itself out */
      if (now - window.mlCardIn > 1150 && now - VIN > 170 && V >= VE() - 1 && (AUTOY == null || Math.abs(scrollY - AUTOY) < 3 || now - window.mlCardIn > 2600)) lock(false); }   /* the card has settled and the swipe that brought it is over: the page scrolls from here */
    const Zt = VIRT ? Math.min(1, V / VPf()) : 1; ZS = ZS == null ? Zt : ZS + (Zt - ZS) * Math.min(1, dt * 12);   /* one long, even zoom out: it runs the whole time the field is held on the screen (before the card comes, while it comes in, and after) and a little beyond, until the whole field of dots is showing. The camera eases after the scroll, so a coarse scroll (a wheel, a flick) still zooms smoothly */
    const Z = Math.abs(Zt - ZS) < .0005 ? Zt : ZS, S = Math.pow(2.05, 1 - Z), LV = Z;   /* 2× in on the Loop at the top, the whole map at the end; zoomed by proportion, so each swipe is as big a move as the last */
    if (ZT0 == null && (!P0 || sp >= P0 * .47)) { ZT0 = now; GEST = 0; }   /* the whole map is showing */
    window.mlRouteDone = () => true;   /* the card comes a little more scrolling later (a swipe or two brings it in), or after four seconds, whichever is first */
    const P = 0, wind = 0;
    { const ms = stage.querySelector('.mo-mast'), mz = 1 + (W < 700 ? .08 : .42) * (1 - Z), mf = mz > 1.001 ? `scale(${mz.toFixed(4)})` : '';
      if (ms) { if (ms.style.transform !== mf) ms.style.transform = mf; if (!ms._o) { ms._o = 1; ms.style.transformOrigin = '50% 55%'; } } }   /* the wordmark only zooms: its holder keeps it in place */
    if (sp > P0 * .9 && !settled) { settled = true; try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    vel *= .94; pos += dt * (still ? 0 : 75 + 700 * vel);   /* the trains: a swell running along each route; quicker as you scroll */
    const trainAt = d => { if (d.ti == null) return 0; const tr = TK.tracks[d.ti], L = tr.len, gap = Math.max(L / 4, 200), car = TK.F * 7.5; let v = 0;   /* a train: a few dots in a row along the route, swelling together */
      for (let o = 0; o < L; o += gap) { const u = ((d.s - pos - o - d.ti * 97) % L + L) % L; if (u < car) v = Math.max(v, Math.sin(Math.PI * u / car) ** .5); } return v; };
    const lineFx = (d, trn) => { const tr = TK.tracks[d.ti], L = tr.len, F = TK.F, u = d.s, br = .16 * Math.sin(t / d.per * 6.283 + d.ph), md = (a, b) => ((a % b) + b) % b;
      switch (TR) {
        case 1: return [0, 0];                                                                                         /* still: the routes simply stand, solid, while the field breathes */
        case 2: return [.5 * Math.max(0, Math.sin(u / (F * 1.3) - t * 5.5)) ** 3, 0];                                  /* marching lights: each dot swells just after its neighbour */
        case 3: { const car = F * 16, x = md(u - pos * .7 - d.ti * 97, L); return [x < car ? .8 * Math.sin(Math.PI * x / car) ** .6 : 0, 0]; }   /* one long, slow train on each route */
        case 4: return [.3 * trn, trn > .25 ? 1 : 0];                                                                  /* the train is gold as it passes */
        case 5: return [.5 * Math.max(0, Math.sin(t * 2.3 + d.ti * 1.3)) ** 6, 0];                                     /* a heartbeat: the whole route swells at once, each in its own time */
        case 6: { const p = md(t / 6 + d.ti * .17, 1), k = p < .6 ? (u < p / .6 * L ? 0 : -.62) : p < .9 ? 0 : -.62 * (p - .9) / .1; return [k, 0]; }   /* drawn on from one end, held, then drawn again */
        case 7: return [.14 * Math.sin(t * 1.5 + d.ti), 0];                                                           /* a quiet field (smaller, still): only the routes breathe */
        case 8: { const len = F * 14, x = md(pos + d.ti * 97 - u, Math.max(L / 2, len * 1.5)); return [x < len ? 1.1 * (1 - x / len) ** 2 : 0, 0]; }   /* a comet: a big head and a tail that dwindles behind it */
        case 9: { const car = F * 7.5, g2 = Math.max(L / 3, 200), a = md(u - pos - d.ti * 97, g2), b = md(-u - pos - d.ti * 53, g2); return [Math.max(a < car ? Math.sin(Math.PI * a / car) ** .5 : 0, b < car ? Math.sin(Math.PI * b / car) ** .5 : 0) * 1.05, 0]; }   /* trains both ways */
        case 10: { const st = Math.round(u / F) % 7 === 0; return [st ? .4 + .45 * Math.sin(t * 2.2 + u * .01) : 0, 0]; }   /* stations: every seventh dot is a stop, and the stops pulse */
        case 11: return [br * (1 - trn) + .18 * ripple(d) + 1.15 * trn, 0];                                          /* (as it was: short trains swelling along a rippling line) */
        default: { const car = F * 16; let k = 0; for (const [v, Lv, ph] of TK.RT(d)) { const x = md(v - pos * .7 - ph, Math.max(Lv / 2, car * 1.4)); if (x < car) k = Math.max(k, .8 * Math.sin(Math.PI * x / car) ** .6); } return [k, 0]; } } };   /* two long, slow trains on each route, one following the other */                                     /* (as it is now: short trains swelling along a rippling line) */
    const ripple = d => d.ti == null ? 0 : .5 + .5 * Math.sin(d.s / (TK.F * 2.6) - t * 3.2);   /* the whole line ripples softly in the direction of travel */
    const clr = d => { if (d.cl == null) { const [x0, y0, x1, y1, rc] = RB, dx = Math.max(x0 + rc - d.x, 0, d.x - (x1 - rc)), dy = Math.max(y0 + rc - d.y, 0, d.y - (y1 - rc)); d.cl = d.x > x0 && d.x < x1 && d.y > y0 && d.y < y1 && Math.hypot(dx, dy) < rc ? 1 : 0; } return d.cl; };   /* the clearing: the Loop's rounded rectangle, holding the wordmark and tag line */
    const RT = TK.F * 1.18;
    const blow = d => { if (!wind) return [d.x, d.y, 1]; const k = ease(wind) * (.75 + d.md * .5), ox = d.x - LC[0], oy = d.y - LC[1], oL = Math.hypot(ox, oy) || 1, f = k * k * (W * .55 + oL * .6); return [d.x + ox / oL * f + k * k * W * .12, d.y + oy / oL * f - k * 30 + Math.sin(d.ph + k * 6) * 12 * k, 1 - ease((wind - .2 - d.md * .35) / .45)]; };   /* blown out and away from the wordmark, a little to the east: never across the words */
    const ring = (x, y, r, hole, rot = 0) => { const p = new Path2D(); p.arc(x, y, r, 0, 6.283); p.addPath(HOLES[hole], new DOMMatrix().translate(x, y).rotate(rot).scale(r * HS)); g.fill(p, 'evenodd'); };
    /* the first visit: the dots blow in off the lake (the top of the page) on a soft gust, each in its own time, swaying as they settle */
    /* the breeze waits for the page to settle (a few smooth frames in a row), so it never plays through the stutter of everything else loading */
    if (G0 == null) { if (!CF0) CF0 = now; CALM = (dt > 0 && dt < .024) ? CALM + 1 : 0; if (CALM >= 4 || now - CF0 > 1400 || seen || still) G0 = now; }
    const gt = G0 == null ? -1 : (now - G0) / 1000;
    if (gt > 1.7 && window.mlIntroCalm) { window.mlIntroCalm(); window.mlIntroCalm = null; }
    const ease3 = x => 1 - (1 - x) ** 3, smooth = x => x * x * (3 - 2 * x);
    const gust = d => { if (seen || still) return [0, 0, 1, 1];   /* the first visit: a breeze from the west lifts the dots in, a soft wave crossing the page.
        Each one drifts a short way on the air, swaying a little, swelling gently to its size and fading up as it lands. */
      if (gt < 0) return [0, 0, 0, 0];
      const u = (gt - (d.x / W) * .55 - d.md * .22) / .95; if (u >= 1) return [0, 0, 1, 1]; if (u <= 0) return [0, 0, 0, 0];
      const e = ease3(u), k = 1 - e, sw = Math.sin(u * Math.PI * 1.5 + d.ph) * k;   /* the sway dies away as it lands */
      return [-k * (38 + d.md * 26) + sw * 4, -k * (12 + d.md * 8) + sw * 3, .6 + .4 * e, smooth(Math.min(1, u * 1.7))]; };
    const gd = (now - T0) / 1000;
    if (!SHP) { SHP = [null]; for (let k = 1; k <= 5; k++) SHP.push([0, 1, 2, 3].map(v => [6, 9, 13, 19, 28, 40, 56].map(R0 => { const c = document.createElement('canvas'); c.width = c.height = R0 * 2 + 4; const x = c.getContext('2d'), m = R0 + 2, a0 = v * .41 + k, P2 = new Path2D();
        const pg = (n, rot) => { for (let q = 0; q < n; q++) { const A = rot + q * 6.283 / n; q ? P2.lineTo(m + Math.cos(A) * R0, m + Math.sin(A) * R0) : P2.moveTo(m + Math.cos(A) * R0, m + Math.sin(A) * R0); } P2.closePath(); };
        if (k === 1) pg(4, a0); else if (k === 2) { pg(4, a0); pg(4, a0 + Math.PI / 4); } else if (k === 3) pg(6, a0); else if (k === 4) pg(8, a0); else pg(4, Math.PI / 4 + (v - 1.5) * .12);
        x.fillStyle = '#f2eedd'; x.fill(P2); c.R0 = R0; return c; }))); }   /* the print shapes (square, Netsch star, hexagon, octagon, diamond), each at four turns and several sizes */
    /* ring sprites (an open circle with the i-dot hole), drawn once per colour and hole, then stamped: far quicker than building each path */
    if (!SPR && HOLES) { SPR = {}; for (const col of ['#f2eedd', '#e7aa4d']) SPR[col] = [0, 1, 2].map(h => [6, 9, 13, 19, 28, 40, 56].map(R0 => { const c = document.createElement('canvas'); c.width = c.height = R0 * 2 + 4; const x = c.getContext('2d'), p = new Path2D(); p.arc(R0 + 2, R0 + 2, R0, 0, 6.283); p.addPath(HOLES[h], new DOMMatrix().translate(R0 + 2, R0 + 2).scale(R0 * HS)); x.fillStyle = col; x.fill(p, 'evenodd'); c.R0 = R0; return c; })); }   /* ring sprites at several sizes: each ring is stamped from the one nearest its size on screen, so it stays crisp and never shimmers */
    /* the canvas is the field itself, top to the end of the blue (half way down the description card): its own coordinates, no scrolling inside it */
    const nt = stage.querySelector('.mo-note'), ih = (window.mlVH ? mlVH() : Math.max(innerHeight, document.documentElement.clientHeight));
    const nb = nt && nt._hold ? nt._hold.offsetTop + nt._hold.offsetHeight : nt ? nt.offsetTop + nt.offsetHeight : 0, ENDY = nt ? nb + (W < 700 ? 44 : 72) - PIN : ih + 160;   /* the whole description card sits on the blue; the hand-cut edge comes a little below it, the page's cream after */
    { const want = Math.ceil(Math.max(ENDY + 40, ih + 120)); if (want > HC + 2 || want < HC - 240) { HC = want; cv.height = Math.round(HC * DPR); cv.style.height = HC + 'px'; PINA = -1; FULL = true; } if (PIN !== PINA) { PINA = PIN; HOLD.style.height = (HC + PIN) + 'px'; HOLDM.style.height = (HOLDI._h + PIN) + 'px'; } }
    if (cv._bk !== Math.round(ENDY)) { cv._bk = Math.round(ENDY); cv.style.background = `linear-gradient(#2c5494,#2c5494) no-repeat 0 0 / 100% ${Math.max(0, Math.round(ENDY - 34))}px`; }   /* blue behind the dots all the way down to the cut edge: if a stretch has not been painted yet it shows blue, never the page's cream */
    const cr = cv.getBoundingClientRect(), vTop = -cr.top;
    if (VIRT && LOCK && window.mlCardIn && AUTOY == null) { const ms2 = stage.querySelector('.mo-mast'), room = ms2 ? ms2.getBoundingClientRect().top + scrollY - 74 : 0;   /* as the card comes in the page glides up, still held, until the whole card and the foot of the blue field are on the screen (the wordmark stays in sight above it); the next swipe scrolls on */
      AUTOY = Math.max(0, Math.round(Math.min(room, cr.top + scrollY + ENDY - ih))); if (AUTOY > 8) scrollTo({ top: AUTOY, behavior: 'smooth' }); }
    const blueNow = cr.top + ENDY > 90; if (blueNow !== root.classList.contains('mi-blue')) root.classList.toggle('mi-blue', blueNow);   /* blue while the blue page is under the header */
    if (!root.classList.contains('mi-drawn')) root.classList.add('mi-drawn');   /* the canvas paints the blue, so the page under it can be cream */
    if (cr.bottom < -60 && !FULL) { if (vis) { running = true; requestAnimationFrame(frame); } return; }   /* scrolled away: rest */
    /* only the part on screen (and a good margin round it) is redrawn each frame; the rest keeps its last picture, so a fast flick never shows a blank */
    const y0 = FULL ? 0 : Math.max(0, vTop - ih * .5), y1 = FULL ? HC : Math.min(HC, vTop + ih * 1.5); FULL = false;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, y0, W, y1 - y0);
    g.save(); g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0); g.lineTo(W, Math.min(y1, ENDY + 20));
    if (y1 > ENDY - 20) { for (let k = 0, n = Math.ceil(W / 46); k <= n; k++) g.lineTo(W - k * W / n, ENDY + SJ[k % 64] * 9 + SJ[(k + 7) % 64] * 4); } else g.lineTo(0, y1);
    g.closePath(); g.clip();
    g.fillStyle = '#2c5494'; g.fillRect(0, y0, W, y1 - y0);
    const yA = y0 - 40, yB = Math.min(y1, ENDY + 20) + 40, ox = LC[0] * (1 - S), oy = LC[1] * (1 - S);   /* only what is on screen gets drawn */
    const LV5 = 6, creamL = Array.from({ length: LV5 }, () => new Path2D()), goldL = Array.from({ length: LV5 }, () => new Path2D()), rings = [];   /* paths by how far faded in, so the whole field is still filled in a few strokes */
    const polyP = (P2, x, y, n, rad, rot) => { P2.moveTo(x + Math.cos(rot) * rad, y + Math.sin(rot) * rad); for (let q = 1; q < n; q++) P2.lineTo(x + Math.cos(rot + q * 6.283 / n) * rad, y + Math.sin(rot + q * 6.283 / n) * rad); P2.closePath(); };
    for (const d of D) { if (clr(d)) continue;
      const [gx, gy, gs, ga] = gust(d); if (ga <= .01) continue; const lv = Math.min(LV5 - 1, Math.round(ga * (LV5 - 1))), cream = creamL[lv], gold = goldL[lv]; const x = d.x + gx, y = d.y + gy, sy = oy + y * S; if (sy < yA || sy > yB) continue; const sx = ox + x * S; if (sx < -40 || sx > W + 40) continue;
      const on = d.ti != null, trn = trainAt(d);
      if (d.op == null) { const fld = !on && !d.ring && hsh(d.ph * 13.3) >= .05, u = hsh(d.ph * 91.37); d.bz = fld && u < .34 ? 1 + Math.floor(u / .068) : 0; d.op = fld && !d.bz && hsh(d.ph * 47.1) < .28 ? 1 : 0; }   /* the field: a little under half solid dots, a quarter open dots, the rest shapes from the Oceania and Bays prints (squares, turned squares, hexagons, octagons, stars) */
      const fx = on ? lineFx(d, trn) : null;   /* how the routes move */
      let r = d.r * (on ? 1.1 : (d.op ? 1.12 : 1)) * (1 - .1 * LV) * (TR === 7 && !on ? .85 : 1) * (1 + (fx ? fx[0] : (TR === 7 ? 0 : .16 * Math.sin(t / d.per * 6.283 + d.ph))));   /* a route's dots: a tenth bigger than the field's */ r = Math.min(r, on ? d.room * 1.04 : d.room / (d.yr || d.ring || d.op ? 1.15 : 1));
      if (r < .3) continue; const R = r * S * gs;
      if (d.yg == null) { d.yg = !on && hsh(d.ph * 13.3) < .05 ? 1 : 0; d.yr = d.yg && hsh(d.ph * 3.7) < .45 ? 1 : 0; }   /* a few gold dots on the blue, some of them open */
            if (d.bz && SHP) { const k = d.bz, rr = Math.min(r * 1.55, d.room * 1.2) * S * gs * SHM[k]; rings.push([sx, sy, rr, 0, null, 0, ga, SHP[k][Math.floor(d.md * 4) % 4]]); continue; }   /* a shape from the prints, stamped from a ready-made picture (thousands of them drawn as outlines every frame was slow) */
      if (((LINES === 'c' && on && !d.solid) || d.yr || d.ring || d.op) && SPR) { rings.push([sx, sy, R, d.hole, d.op ? null : ((d.ph * 57 + t * 30) % 360) * Math.PI / 180, d.yg, ga]); continue; }   /* (the field's open dots are stamped straight, which is far quicker than turning each one) */
      const P2 = d.yg || (fx && fx[1]) ? gold : cream; P2.moveTo(sx + R, sy); P2.arc(sx, sy, R, 0, 6.283); }
    for (let l = 0; l < LV5; l++) { g.globalAlpha = l / (LV5 - 1); if (!g.globalAlpha) continue; g.fillStyle = '#f2eedd'; g.fill(creamL[l]); g.fillStyle = '#e7aa4d'; g.fill(goldL[l]); }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    rings.sort((p, q) => (p[4] == null ? 0 : 1) - (q[4] == null ? 0 : 1)); let flat = false;
    for (const [x, y, R, h, a, yg, ga, shp] of rings) { const set = shp || SPR[yg ? '#e7aa4d' : '#f2eedd'][h], need = R * DPR; let sp2 = set[set.length - 1]; for (const c2 of set) if (c2.R0 >= need) { sp2 = c2; break; }
      const k = R / sp2.R0; if (g.globalAlpha !== ga) g.globalAlpha = ga;
      if (a == null) { const w = sp2.width * k * DPR; if (!flat) { g.setTransform(1, 0, 0, 1, 0, 0); flat = true; } g.drawImage(sp2, x * DPR - w / 2, y * DPR - w / 2, w, w); continue; } flat = false;
      const c = Math.cos(a) * k * DPR, s2 = Math.sin(a) * k * DPR; g.setTransform(c, s2, -s2, c, x * DPR, y * DPR); g.drawImage(sp2, -sp2.R0 - 2, -sp2.R0 - 2); }
    g.globalAlpha = 1;
    g.restore();
    if (vis) { running = true; requestAnimationFrame(frame); } };
  kick();
})();
