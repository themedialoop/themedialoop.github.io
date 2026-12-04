/* the Our cards: each a cream sheet cut a little off true inside a coloured frame, with the site's own shapes tucked in at its edges
   (dots, open dots with the i-dot hole, Netsch's octagon with the o, the BSB floor-plan rooms, the logo's i-dot), cut off by the sheet.
   Swiped left and right; on a computer the arrows, the dots, a drag or the keyboard move them too. */
(() => {
  const wrap = document.querySelector('.oc-wrap'); if (!wrap) return;
  const track = wrap.querySelector('.oc-track'), cards = [...track.querySelectorAll('.oc')];
  const C = { blue: '#2c5494', gold: '#e7aa4d', orange: '#e0773a', pink: '#d8708e', purple: '#9b6aa6', teal: '#2a8c8c', cream: '#f2eedd', red: '#e0503c' };
  let sd = 2027; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, TAU = Math.PI * 2;
  const blob = (r = 100, wob = .025) => { const q = [R() * TAU, R() * TAU, R() * TAU], rot = R() * TAU; let d = '';
    for (let k = 0; k < 64; k++) { const a = k / 64 * TAU, m = 1 + wob * Math.sin(2 * a + q[0]) + wob * .6 * Math.sin(3 * a + q[1]) + wob * .3 * Math.sin(5 * a + q[2]);
      d += (k ? 'L' : 'M') + (Math.cos(a + rot) * r * m).toFixed(1) + ' ' + (Math.sin(a + rot) * r * m).toFixed(1); } return d + 'Z'; };
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
  const cent = p => { let x = 0, y = 0, s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [x / (3 * s), y / (3 * s)]; };
  const hand = (p, j = .7) => 'M' + p.map(([x, y]) => (x + (R() - .5) * j).toFixed(1) + ' ' + (y + (R() - .5) * j).toFixed(1)).join('L') + 'Z';
  const idot = (window.mlIDotPath || '').replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, u, v) => (u * 100).toFixed(1) + ' ' + (v * 100).toFixed(1));   /* the logo's i-dot, unit area scaled to about radius 100 */
  const S = { dots: [...Array(20)].map(() => blob()), ring: [0, 1, 2].map(k => blob() + ' ' + (window.mlHoleSVG ? mlHoleSVG(k, 100, 0, 0) : '')), rooms: [], octO: [], sqO: [] };

  /* a shape at x,y with radius r */
  const at = (d, x, y, r, fill, rot = 0, eo) => d ? `<path d="${d}" fill="${fill}"${eo ? ' fill-rule="evenodd"' : ''} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${(r / 100).toFixed(4)})"/>` : '';
  let uid = 0;
  const marked = (t, x, y, r, fill, rot = 0) => { if (!t) return ''; const b = t.bb, k = r / (b.width / 2), id = 'oc' + (++uid) + 'q', svg = t.svg.replace(/mlq[0-9a-z]+/g, m => id + m.slice(3));
    return `<g fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k.toFixed(4)}) translate(${-(b.x + b.width / 2)} ${-(b.y + b.height / 2)})">${svg}</g>`; };
  const room = (k, x, y, r, fill, rot = 0) => { const q = S.rooms[k % Math.max(1, S.rooms.length)]; return q ? at(q.d, x, y, r, fill, rot, true) : at(S.ring[k % 3], x, y, r * .8, fill, rot, true); };
  const scatter = (x0, y0, cols, rows, dx, dy, r0, r1, fill, seed) => { let s = seed; const rr = () => (s = s * 16807 % 2147483647) / 2147483647; let o = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) o += at(S.dots[(i + j * cols + seed) % S.dots.length], x0 + i * dx + (j % 2) * dx / 2 + (rr() - .5) * dx * .25, y0 + j * dy + (rr() - .5) * dy * .25, r0 + rr() * (r1 - r0), fill, rr() * 360); return o; };

  /* each card's own shapes, placed in its margins; w, h the sheet's inner size, s a scale for small screens */
  const RECIPE = [
    (w, h, s) => marked(S.octO[0], w + 14 * s, 26 * s, 104 * s, C.blue, 10)
      + at(S.ring[1], w - 178 * s, 46 * s, 30 * s, C.gold, -20, true)
      + at(S.dots[4], w - 120 * s, 104 * s, 7 * s, C.red)
      + scatter(70 * s, h - 46 * s, 7, 2, 34 * s, 24 * s, 4 * s, 7.5 * s, C.pink, 3)
      + at(idot, -18 * s, h + 6 * s, 74 * s, C.gold, 24)
      + marked(S.sqO[0], w - 66 * s, h - 54 * s, 42 * s, C.purple, -8),
    (w, h, s) => room(0, w - 46 * s, 44 * s, 70 * s, C.pink, 12)
      + room(1, w - 150 * s, 14 * s, 44 * s, C.purple, -30)
      + room(2, w - 24 * s, 150 * s, 40 * s, C.teal, 50)
      + at(S.dots[7], 34 * s, 40 * s, 9 * s, C.red)
      + at(idot, 92 * s, h + 26 * s, 104 * s, C.blue, -14)
      + scatter(w - 250 * s, h - 66 * s, 6, 3, 34 * s, 22 * s, 4 * s, 7 * s, C.blue, 9)
      + at(S.ring[2], -6 * s, h * .52, 26 * s, C.gold, 0, true),
    (w, h, s) => at(S.ring[0], w - 62 * s, 64 * s, 50 * s, C.pink, 15, true)
      + at(idot, w - 150 * s, 30 * s, 20 * s, C.teal, -30)
      + scatter(w - 330 * s, 14 * s, 5, 2, 30 * s, 24 * s, 3.5 * s, 6 * s, C.blue, 5)
      + marked(S.octO[1] || S.octO[0], w + 22 * s, h + 12 * s, 112 * s, C.gold, -6)
      + room(3, 40 * s, h - 34 * s, 62 * s, C.orange, 20)
      + scatter(140 * s, h - 40 * s, 5, 1, 30 * s, 0, 4 * s, 6.5 * s, C.purple, 13)
      + at(S.dots[11], w - 18 * s, h * .45, 8 * s, C.red),
  ];

  /* the sheet and frame: eight points, the corners softly rounded, each card cut on its own slant */
  const soft = (P, rc) => { let d = ''; for (let k = 0; k < P.length; k++) { const p = P[k]; if (k % 2 === 0) { const a = P[(k + P.length - 1) % P.length], b = P[(k + 1) % P.length], ua = Math.hypot(a[0] - p[0], a[1] - p[1]), ub = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const p1 = [p[0] + (a[0] - p[0]) * rc / ua, p[1] + (a[1] - p[1]) * rc / ua], p2 = [p[0] + (b[0] - p[0]) * rc / ub, p[1] + (b[1] - p[1]) * rc / ub];
      d += (k ? 'L' : 'M') + p1.map(v => v.toFixed(1)).join(' ') + 'Q' + p.map(v => v.toFixed(1)).join(' ') + ' ' + p2.map(v => v.toFixed(1)).join(' '); } else d += 'L' + p.map(v => v.toFixed(1)).join(' '); } return d + 'Z'; };
  const FRAME = [   /* each card's frame and sheet, cut on their own slants */
    (w, h) => [[-4, 6], [w * .5, 0], [w + 4, -6], [w + 8, h * .5], [w + 2, h + 3], [w * .45, h - 2], [-5, h + 5], [1, h * .5]],
    (w, h) => [[3, -5], [w * .52, 4], [w - 3, 2], [w + 5, h * .46], [w + 6, h + 6], [w * .5, h + 1], [-2, h - 2], [-6, h * .55]],
    (w, h) => [[-6, -2], [w * .45, 3], [w + 5, 4], [w + 3, h * .52], [w - 2, h + 7], [w * .55, h - 1], [4, h + 2], [-3, h * .48]]];
  const draw = c => { const n = cards.indexOf(c), w = c.offsetWidth, h = c.offsetHeight, s = Math.max(.52, Math.min(1, w / 760)), F = w < 500 ? 11 : 17, fr = FRAME[n % 3];
    const P = fr(w, h), Q = fr(w - 2 * F, h - 2 * F).map(([x, y], k) => [x * .6 + F + (k === 2 || k === 3 || k === 4 ? (w - 2 * F) * .4 : k === 1 || k === 5 ? (w - 2 * F) * .2 : 0) - (k % 3) + 1, y * .6 + F + (k >= 4 && k <= 6 ? (h - 2 * F) * .4 : k === 3 || k === 7 ? (h - 2 * F) * .2 : 0) + (k % 2) - 1]);
    const [pf, pc] = c.querySelectorAll('.oc-frame path'), qd = soft(Q, 14); pf.setAttribute('d', soft(P, 11)); pc.setAttribute('d', qd);
    const dv = c.querySelector('.oc-deco'), id = 'occlip' + n; dv.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const md = soft(P.map((p, k) => [(p[0] + Q[k][0]) / 2, (p[1] + Q[k][1]) / 2]), 12);   /* the shapes run in under the frame, and the frame is laid over them, so no hairline of cream shows where they meet */
    dv.innerHTML = `<defs><clipPath id="${id}"><path d="${md}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(${F} ${F})">${RECIPE[n % 3](w - 2 * F, h - 2 * F, s)}</g></g><path d="${soft(P, 11)} ${qd}" fill-rule="evenodd" style="fill:var(--fr)"/>`; dv.classList.add('on'); };
  /* on a phone the cards stack: each sticks once its foot is on screen, and the next slides up over it; all the same height */
  const SMALL = matchMedia('(max-width:700px)');
  const stack = () => { cards.forEach(c => { c.style.minHeight = ''; c.style.top = ''; }); if (!SMALL.matches) return;
    const H = Math.max(...cards.map(c => c.offsetHeight)); cards.forEach((c, i) => { c.style.minHeight = H + 'px'; c.style.top = Math.min(86, innerHeight - H + 84) + i * 14 + 'px';   /* below the header; at most the shapes along the foot run off the screen, never the words */ }); };
  const drawAll = () => { stack(); cards.forEach(draw); };
  SMALL.addEventListener('change', () => requestAnimationFrame(drawAll)); addEventListener('resize', () => requestAnimationFrame(drawAll));

  /* the shapes that come from the page's own patterns: the octagons and squares with the o from the octagon field, the rooms from the BSB plan */
  const ready = [];
  if (window.mlHoney) ready.push(new Promise(res => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-4000px;top:0;width:1300px;height:900px'; document.body.append(d);
    try { mlHoney(d, { mode: 'mix', seed: 23, size: () => 120, keep: () => true }); } catch (e) { d.remove(); return res(); }
    setTimeout(() => { d.querySelectorAll('svg g').forEach(gr => { if (gr.querySelector('g') || gr.querySelector('clipPath') || !gr.querySelector('mask')) return;
        const ps = [...gr.querySelectorAll('path')].filter(p => p.getAttribute('fill') !== '#000' && !p.closest('mask')); if (!ps.length) return;
        const bs = ps.map(p => p.getBBox()), x0 = Math.min(...bs.map(q => q.x)), y0 = Math.min(...bs.map(q => q.y)), x1 = Math.max(...bs.map(q => q.x + q.width)), y1 = Math.max(...bs.map(q => q.y + q.height)), b = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
        if (Math.abs(b.width - b.height) > b.width * .1) return; const cl = gr.cloneNode(true); cl.removeAttribute('style'); cl.querySelectorAll('[style]').forEach(e => e.removeAttribute('style'));
        (ps.length >= 4 ? S.octO : S.sqO).push({ svg: cl.innerHTML, bb: b }); }); d.remove(); res(); }, 400); }));
  ready.push(fetch('assets/mlfield.js?v=39').then(r => r.text()).then(t => { const m = t.match(/const F = (\{.*?\});/s); if (!m) return; const F = JSON.parse(m[1]);
    const per = p => { let s = 0; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); } return s; };
    const H = window.mlIDotPath ? [...mlIDotPath.matchAll(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g)].map(([, u, v]) => [+u, +v]) : null;
    F.s.filter(p => { const A = area(p), iso = 4 * Math.PI * A / per(p) ** 2; return iso > .85 && p.length >= 5; }).sort((a, b) => area(b) - area(a)).slice(0, 8).forEach((p0, i) => {   /* the plan's rounder rooms, each with the i-dot hole like the field's */
      const c = cent(p0), Rr = Math.max(...p0.map(([x, y]) => Math.hypot(x - c[0], y - c[1]))), p = p0.map(([x, y]) => [(x - c[0]) * 100 / Rr, (y - c[1]) * 100 / Rr]);
      const an = i * 2.4, cs = Math.cos(an), sn = Math.sin(an), hr = 46; S.rooms.push({ d: hand(p) + (H ? ' M' + H.map(([u, v]) => ((u * cs - v * sn) * hr).toFixed(1) + ' ' + ((u * sn + v * cs) * hr).toFixed(1)).join('L') + 'Z' : '') }); }); }).catch(() => {}));
  drawAll(); Promise.all(ready).then(drawAll);
  if (document.fonts) document.fonts.ready.then(drawAll);
  let rw = 0; new ResizeObserver(() => { const w = track.offsetWidth; if (Math.abs(w - rw) > 1 || true) { rw = w; requestAnimationFrame(drawAll); } }).observe(track);

  /* moving between cards */
  const prev = wrap.querySelector('.oc-prev'), next = wrap.querySelector('.oc-next'), dots = [...wrap.querySelectorAll('.oc-dots b')];
  const cur = () => { const mid = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = 1e9; cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); return best; };
  const go = i => { const c = cards[Math.max(0, Math.min(cards.length - 1, i))]; track.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2 }); };
  const sync = () => { const i = cur(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };   /* both arrows always there; at the ends they go round to the other end */
  const N = cards.length; prev.addEventListener('click', () => go((cur() - 1 + N) % N)); next.addEventListener('click', () => go((cur() + 1) % N));
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true }); sync();
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); } });
  /* a mouse can drag them too */
  let dn = null;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('a,button')) return; dn = { x: e.clientX, l: track.scrollLeft, moved: false, i: cur() }; });
  addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - dn.x; if (!dn.moved && Math.abs(dx) > 4) { dn.moved = true; track.classList.add('drag'); } if (dn.moved) { track.scrollLeft = dn.l - dx; e.preventDefault(); } });
  addEventListener('pointerup', e => { if (!dn) return; const d = dn; dn = null; if (!d.moved) return; track.classList.remove('drag'); const dx = e.clientX - d.x; go(Math.abs(dx) > 60 ? d.i + (dx < 0 ? 1 : -1) : d.i);
    const stop = ev => { ev.preventDefault(); ev.stopPropagation(); }; track.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => track.removeEventListener('click', stop, true), 50); });
})();
