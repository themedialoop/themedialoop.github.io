/* medialoop's opening, in four movements, drawn behind the logo on the first screen:
   1 the dots wake up (cream dots on cobalt, in the BSB floor plan, each breathing at its own pace);
   2 a little communication (a dot swells, a neighbour answers ~200 ms later, a few turns, here and there);
   3 the wordmark fades in, the dots making room for it;
   4 the page settles: the cobalt gives way to cream, the dots go faint, and they keep breathing.
   On a return visit in the same session, or with reduced motion, it starts settled. */
(() => {
  const stage = document.getElementById('home'); if (!stage || !window.mlBSB) return;
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false; try { seen = !!sessionStorage.getItem('ml-intro-seen'); } catch (e) {}
  const cv = document.createElement('canvas'); cv.className = 'mi-cv'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv); const g = cv.getContext('2d');
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const BLUE = [44, 84, 148], CREAM = [242, 238, 221];
  let W = 0, H = 0, D = [], talks = [], nextTalk = 0, T0 = performance.now() - (seen || still ? 20000 : 0), markShown = false, settled = false, vis = true;
  root.classList.add('mi-on'); if (!(seen || still)) root.classList.add('mi-blue', 'mi-nomark');
  const build = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const u = W < 700 ? 64 : 96, f = mlBSB({ W, H, u, seed: 5, gap: 6, edge: null }); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    D = f.dots.map(d => ({ x: d.x, y: d.y, r: d.r, r0: d.r * (.6 + rnd() * .7), per: 2.8 + rnd() * 3.4, ph: rnd() * 6.283, pulse: 0 }));
    for (const d of D) d.nb = D.map((e, i) => [Math.hypot(e.x - d.x, e.y - d.y), i]).filter(([q]) => q > 1 && q < u * .9).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i); };
  build(); new ResizeObserver(() => { if (Math.abs(stage.clientWidth - W) > 2 || Math.abs(stage.clientHeight - H) > 2) build(); }).observe(stage);
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(frame); }).observe(stage);
  const frame = now => {
    const t = (now - T0) / 1000, wake = ease(t / 2.2), settle = ease((t - 6) / 2.4), talkOn = t > 2.2 && t < 6.5 && !still;
    if (t > 4.2 && !markShown) { markShown = true; root.classList.remove('mi-nomark'); }
    if (t > 6 && !settled) { settled = true; root.classList.remove('mi-blue'); try { sessionStorage.setItem('ml-intro-seen', '1'); } catch (e) {} }
    if (talkOn && t > nextTalk && D.length) { talks.push({ i: Math.floor(Math.random() * D.length), at: t, n: 0 }); nextTalk = t + .35 + Math.random() * .5; }
    for (const k of talks) if (k.n < 5 && t > k.at) { D[k.i].pulse = 1; const nb = D[k.i].nb; if (!nb.length) { k.n = 9; continue; } k.i = nb[Math.floor(Math.random() * nb.length)]; k.at = t + .2; k.n++; }
    talks = talks.filter(k => k.n < 5);
    g.fillStyle = `rgb(${mix(BLUE, CREAM, settle)})`; g.fillRect(0, 0, W, H);
    { const ms = stage.querySelector('.mo-mast'), nt = stage.querySelector('.mo-note'); if (ms) { const waiting = !nt || nt.classList.contains('mo-wait');   /* while the card waits, the logo sits in the middle of the screen */
        if (waiting) { const top = ms.offsetTop + ms.offsetHeight / 2, mid = Math.min(H, innerHeight) / 2; ms.style.translate = `0 ${Math.max(0, mid - top).toFixed(0)}px`; } else ms.style.translate = ''; } }
    const mast = stage.querySelector('.mo-mast'), mr = mast ? mast.getBoundingClientRect() : null, sr = stage.getBoundingClientRect();
    const mx = mr ? mr.left - sr.left + mr.width / 2 : W / 2, my = mr ? mr.top - sr.top + mr.height * .5 : H / 2, mw = mr ? mr.width * .62 : 1, mh = mr ? mr.height * .95 : 1, room = ease((t - 3.6) / 1.2);
    const amp = still ? 0 : .16 * (1 - settle) + .05 * settle, dot = mix(CREAM, BLUE, settle);
    g.fillStyle = `rgb(${dot})`; g.globalAlpha = 1 - settle * .84;
    for (const d of D) { d.pulse *= .93;
      const clr = Math.min(1, Math.max(0, (Math.hypot((d.x - mx) / mw, (d.y - my) / mh) - .7) / .5));
      const r = (d.r0 + (d.r - d.r0) * wake) * (1 + amp * Math.sin(t / d.per * 6.283 + d.ph) + .45 * d.pulse * (1 - settle * .7)) * (.35 + .65 * wake) * (1 - (1 - clr) * room);
      if (r < .3) continue; g.beginPath(); g.arc(d.x, d.y, r, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    if (vis && !(still && settled)) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
})();
