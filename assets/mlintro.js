/* medialoop's opening. A whole page of dots (the BSB floor plan) breathes on cobalt; trains of coloured dots run in along their
   lines from the edges of the screen, like the L into Chicago's Loop, and circle a loop round the middle; then the trains break up
   and their dots gather into the wordmark, which emerges in their place with its tagline. The page then settles to cream, and the
   dots keep breathing. Scrolling stirs the field: the dots drift at different depths, swell with the speed of the scroll and start
   little conversations. On a return visit in the same session, or with reduced motion, it starts settled. */
(() => {
  const stage = document.getElementById('home'); if (!stage || !window.mlBSB) return;
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false; try { seen = !!sessionStorage.getItem('ml-intro-seen'); } catch (e) {}
  const cv = document.createElement('canvas'); cv.className = 'mi-cv'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv); const g = cv.getContext('2d');
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const BLUE = [44, 84, 148], CREAM = [242, 238, 221];
  const LINES = ['#e0503c', '#e7aa4d', '#2a8c8c', '#d8708e', '#e0773a', '#9b6aa6', '#f2eedd'];   /* the L lines, in medialoop's colours */
  let W = 0, H = 0, D = [], talks = [], nextTalk = 0, T0 = performance.now() - (seen || still ? 20000 : 0), markShown = false, settled = false, vis = true, running = false;
  root.classList.add('mi-on'); if (!(seen || still)) root.classList.add('mi-blue', 'mi-nomark');
  const build = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const u = W < 700 ? 64 : 96, f = mlBSB({ W, H: H * 1.5, u, seed: 5, gap: 6, edge: null }); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    D = f.dots.map(d => ({ x: d.x, y: d.y, r: d.r, r0: d.r * (.6 + rnd() * .7), per: 2.8 + rnd() * 3.4, ph: rnd() * 6.283, pulse: 0, z: .15 + rnd() * .5 }));   /* z: how far it drifts as you scroll */
    for (const d of D) d.nb = D.map((e, i) => [Math.hypot(e.x - d.x, e.y - d.y), i]).filter(([q]) => q > 1 && q < u * .9).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i);
    kick(); };
  const kick = () => { if (!running && vis) { running = true; requestAnimationFrame(frame); } };
  /* scrolling stirs it */
  let lastY = scrollY, vel = 0;
  addEventListener('scroll', () => { const dy = scrollY - lastY; lastY = scrollY; vel = Math.min(1, vel + Math.abs(dy) / 220);
    if (!still && D.length && Math.abs(dy) > 2 && Math.random() < .5) talks.push({ i: Math.floor(Math.random() * D.length), at: (performance.now() - T0) / 1000, n: 0 }); kick(); }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; kick(); }).observe(stage);

  /* the track: a squared-off loop round the wordmark, and lines running in to it from the edges */
  const along = (pts, d) => { for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return pts[pts.length - 1]; };
  const plen = pts => pts.reduce((s, p, k) => k ? s + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0, 0);
  const track = mr => { const cx = mr.x + mr.w / 2, cy = mr.y + mr.h * .55, hw = Math.min(W * .46, mr.w * .62), hh = Math.max(mr.h * .95, 70), rc = Math.min(hw, hh) * .35, loop = [];
    for (let k = 0; k <= 64; k++) { const a = k / 64 * 6.283, c = Math.cos(a), s = Math.sin(a), ex = Math.sign(c) * Math.min(1, Math.abs(c) * 1.8), ey = Math.sign(s) * Math.min(1, Math.abs(s) * 1.8);
      loop.push([cx + ex * (hw - rc) + c * rc, cy + ey * (hh - rc) + s * rc]); }
    const P = plen(loop), at = (fx, fy) => { let best = 0, bd = 1e9, acc = 0; for (let k = 0; k < loop.length; k++) { if (k) acc += Math.hypot(loop[k][0] - loop[k - 1][0], loop[k][1] - loop[k - 1][1]); const q = Math.hypot(loop[k][0] - fx, loop[k][1] - fy); if (q < bd) { bd = q; best = acc; } } return best; };
    const L = [[[-20, cy - hh * .5], [cx - hw, cy - hh * .5]], [[cx - hw * .4, -20], [cx - hw * .4, cy - hh]], [[cx + hw * .5, -20], [cx + hw * .5, cy - hh]], [[W + 20, cy + hh * .4], [cx + hw, cy + hh * .4]],
      [[cx - hw * .2, H + 20], [cx - hw * .2, cy + hh]], [[-20, cy + hh * .6], [cx - hw * .6, cy + hh * .6], [cx - hw * .6, cy + hh]], [[cx + hw * .3, H + 20], [cx + hw * .3, cy + hh]]];
    return { loop, P, lines: L.map((p, i) => ({ p, len: plen(p), off: at(...p[p.length - 1]), col: LINES[i % LINES.length], go: .7 + i * .22 })) }; };
  /* points inside the wordmark's letters, for the train dots to gather into */
  const sample = (sv, n) => new Promise(res => { const r = sv.getBoundingClientRect(), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(r.width)); c.height = Math.max(1, Math.round(r.height));
    const im = new Image(), src = new XMLSerializer().serializeToString(sv).replace(/<svg/, `<svg width="${c.width}" height="${c.height}"`);
    im.onload = () => { const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const px = x.getImageData(0, 0, c.width, c.height).data, pts = [], st = Math.max(2, Math.round(c.width / 140));
      for (let y = 0; y < c.height; y += st) for (let xx = 0; xx < c.width; xx += st) if (px[(y * c.width + xx) * 4 + 3] > 140) pts.push([xx, y]);
      for (let k = pts.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pts[k], pts[j]] = [pts[j], pts[k]]; } res(pts.slice(0, n)); };
    im.onerror = () => res([]); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
  const CARS = 9, SPEED = 260;
  let TR = null, sampling = false;

  const frame = now => { running = false;
    const t = (now - T0) / 1000, wake = ease(t / 2), settle = ease((t - 7.2) / 2.4), talkOn = t > 2 && t < 7 && !still;
    vel *= .92;
    const mast = stage.querySelector('.mo-mast'), sr = stage.getBoundingClientRect(), r0 = mast ? mast.getBoundingClientRect() : null, mr = r0 ? { x: r0.left - sr.left, y: r0.top - sr.top, w: r0.width, h: r0.height } : { x: W * .3, y: H * .4, w: W * .4, h: 80 };
    if (!TR && mast && t < 4) { TR = track(mr); TR.cars = []; TR.lines.forEach((ln, i) => { for (let k = 0; k < CARS; k++) TR.cars.push({ ln: i, k, tg: null }); }); }
    if (TR && !sampling && t > 3.6 && t < 6) { const sv = mast.querySelector('svg'); if (sv) { sampling = true; const b = sv.getBoundingClientRect();
        sample(sv, TR.cars.length).then(pts => { if (!pts.length) return; TR.cars.forEach((c, i) => { const p = pts[i % pts.length]; c.tg = [b.left - sr.left + p[0], b.top - sr.top + p[1]]; }); }); } }
    if (t > 5.2 && !markShown) { markShown = true; root.classList.remove('mi-nomark'); }
    if (t > 7.2 && !settled) { settled = true; root.classList.remove('mi-blue'); try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    if (talkOn && t > nextTalk && D.length) { talks.push({ i: Math.floor(Math.random() * D.length), at: t, n: 0 }); nextTalk = t + .45 + Math.random() * .6; }
    for (const k of talks) if (k.n < 5 && t > k.at) { D[k.i].pulse = 1; const nb = D[k.i].nb; if (!nb.length) { k.n = 9; continue; } k.i = nb[Math.floor(Math.random() * nb.length)]; k.at = t + .2; k.n++; }
    talks = talks.filter(k => k.n < 5);
    g.fillStyle = `rgb(${mix(BLUE, CREAM, settle)})`; g.fillRect(0, 0, W, H);
    /* the field: drifting with the scroll at its own depth, stepping aside from the wordmark once it is there */
    const mx = mr.x + mr.w / 2, my = mr.y + mr.h * .5, room = ease((t - 4.4) / 1.2), sy = Math.max(0, scrollY);
    const amp = still ? 0 : .16 * (1 - settle) + .05 * settle + .2 * vel;
    g.fillStyle = `rgb(${mix(CREAM, BLUE, settle)})`; g.globalAlpha = 1 - settle * .84 * (1 - vel * .3);
    for (const d of D) { d.pulse *= .93; const y = d.y - sy * d.z; if (y < -20 || y > H + 20) continue;
      const clr = Math.min(1, Math.max(0, (Math.hypot((d.x - mx) / (mr.w * .62), (y - my) / (mr.h * .95)) - .7) / .5));
      const r = (d.r0 + (d.r - d.r0) * wake) * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .45 * d.pulse * (1 - settle * .5)) * (.35 + .65 * wake) * (1 - (1 - clr) * room);
      if (r < .3) continue; g.beginPath(); g.arc(d.x, y, r, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    /* the trains: in along their lines, round the loop, then their dots gather into the wordmark and fade as it appears */
    if (TR && t < 7) { const gather = ease((t - 4.2) / 1.3), fade = 1 - ease((t - 5.4) / 1.2), cr = W < 700 ? 4.2 : 5.6;
      for (const c of TR.cars) { const ln = TR.lines[c.ln], d = (t - ln.go) * SPEED - c.k * cr * 3.1; if (d < 0) continue;
        let p = d < ln.len ? along(ln.p, d) : along(TR.loop, ((ln.off + d - ln.len) % TR.P + TR.P) % TR.P);
        if (c.tg) p = [p[0] + (c.tg[0] - p[0]) * gather, p[1] + (c.tg[1] - p[1]) * gather];
        g.globalAlpha = fade; g.fillStyle = gather > .6 ? '#f2eedd' : ln.col; g.beginPath(); g.arc(p[0], p[1], cr * (1 - gather * .35), 0, 6.283); g.fill(); }
      g.globalAlpha = 1; }
    if (vis && !(still && settled && vel < .01)) { running = true; requestAnimationFrame(frame); } };
  build(); new ResizeObserver(() => { if (Math.abs(stage.clientWidth - W) > 2 || Math.abs(stage.clientHeight - H) > 2) build(); }).observe(stage);
})();
