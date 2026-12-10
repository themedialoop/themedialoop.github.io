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
    for (let j = 0; j < rows; j++) { const oi = (seed + j * 3) % cols; for (let i = 0; i < cols; i++) o += i === oi ? at(S.ring[(i + j) % 3], x0 + i * dx + (j % 2) * dx / 2, y0 + j * dy, (r0 + r1) / 2 * 1.15, fill, rr() * 360, true) : at(S.dots[(i + j * cols + seed) % S.dots.length], x0 + i * dx + (j % 2) * dx / 2 + (rr() - .5) * dx * .25, y0 + j * dy + (rr() - .5) * dy * .25, r0 + rr() * (r1 - r0), fill, rr() * 360); } return o; };   /* (every row has one open circle in it) */

  /* each card's own shapes, placed in its margins; w, h the sheet's inner size, s a scale for small screens */
  /* details lifted from the three prints (Bays, Corridors, Oceania), cut by hand: every edge in short scissor snips */
  const cutP = (pts, seed) => { let q = seed; const R = () => (q = q * 16807 % 2147483647) / 2147483647, out = [];
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, n = Math.max(2, Math.round(L / 9)), bow = (R() - .5) * L * .06; let dr = 0;
      for (let k = 0; k < n; k++) { const t = k ? k / n : Math.min(.06, 2 / L); dr = dr * .5 + (R() - .5) * Math.min(1.6, L * .03); const o = bow * 4 * t * (1 - t) + dr; out.push([a[0] + ux * L * t - uy * o, a[1] + uy * L * t + ux * o]); } });
    return 'M' + out.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; };
  const ngon = (cx, cy, r, n, rot) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(rot + i * 2 * Math.PI / n), cy + r * Math.sin(rot + i * 2 * Math.PI / n)]);
  let dsd = 501; const sh = (pts, c) => `<path d="${cutP(pts, dsd += 977)}" fill="${c}"/>`;
  const dia = (x, y, r, c, tw = 0) => sh(ngon(x, y, r, 4, tw), c);                          /* Bays: a square turned 45° */
  const oct = (x, y, r, c) => sh(ngon(x, y, r, 8, Math.PI / 8), c);
  const hex = (x, y, r, c, rot = .3) => sh(ngon(x, y, r, 6, rot), c);
  const star = (x, y, r, c, tw = .1) => sh(ngon(x, y, r, 4, tw), c) + sh(ngon(x, y, r, 4, tw + Math.PI / 4), c);   /* Oceania: the Netsch star, two squares */
  let bsd = 77; const bR = () => (bsd = bsd * 16807 % 2147483647) / 2147483647;
  const bandP = (x0, y0, x1, y1, wd, c) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, n = Math.max(4, Math.round(L / 14)), top = [], bot = []; let wob = 0, wv = 0;   /* a cut strip that never pinches: it wanders as a whole, its width only breathing a little */
    for (let k = 0; k <= n; k++) { const t = k / n; wob = wob * .7 + (bR() - .5) * wd * .14; wv = wv * .6 + (bR() - .5) * .1; const hw = wd / 2 * (1 + wv), cx = x0 + ux * L * t + nx * wob, cy = y0 + uy * L * t + ny * wob;
      top.push([cx + nx * hw, cy + ny * hw]); bot.push([cx - nx * hw, cy - ny * hw]); }
    return `<path d="M${top.concat(bot.reverse()).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${c}"/>`; };
  const RECIPE = [
    /* interests (blue band): Bays in the top corner, Oceania along the foot */
    (w, h, s) => dia(w - 10 * s, 40 * s, 120 * s, C.orange, .05) + dia(w - 168 * s, -28 * s, 82 * s, C.gold, -.04) + dia(w - 86 * s, 168 * s, 48 * s, C.pink) + oct(w - 86 * s, 168 * s, 18 * s, C.blue)
      + at(S.dots[4], w - 250 * s, 74 * s, 8 * s, C.red)
      + scatter(70 * s, h - 46 * s, 7, 2, 34 * s, 24 * s, 4 * s, 7.5 * s, C.pink, 3)
      + star(18 * s, h - 10 * s, 70 * s, C.gold) + hex(w - 150 * s, h - 46 * s, 40 * s, C.purple) + oct(w - 46 * s, h - 30 * s, 50 * s, C.orange),
    /* style (orange band): Corridors across the top corner, a Bays pair at the foot */
    (w, h, s) => bandP(w - 340 * s, -30 * s, w + 30 * s, 330 * s, 20 * s, C.blue) + bandP(w - 230 * s, -30 * s, w + 30 * s, 220 * s, 14 * s, C.purple)
      + bandP(w - 380 * s, 92 * s, w + 20 * s, 88 * s, 22 * s, C.gold) + oct(w - 216 * s, 90 * s, 30 * s, C.pink) + oct(w - 104 * s, 89 * s, 24 * s, C.blue)
      + at(S.dots[7], 34 * s, 40 * s, 9 * s, C.red)
      + dia(30 * s, h + 46 * s, 110 * s, C.blue, .04) + dia(170 * s, h + 18 * s, 48 * s, C.pink, -.05) + oct(170 * s, h + 18 * s, 16 * s, C.gold)
      + scatter(w - 250 * s, h - 66 * s, 6, 3, 34 * s, 22 * s, 4 * s, 7 * s, C.blue, 9),
    /* invitation (purple band): Oceania in the top corner, Corridors and Bays at the foot */
    (w, h, s) => star(w - 90 * s, 86 * s, 62 * s, C.pink, .2) + hex(w - 210 * s, 40 * s, 30 * s, C.gold) + oct(w - 40 * s, 210 * s, 28 * s, C.orange)
      + scatter(w - 420 * s, 18 * s, 5, 2, 30 * s, 24 * s, 3.5 * s, 6 * s, C.blue, 5)
      + bandP(-30 * s, h - 190 * s, 210 * s, h + 30 * s, 18 * s, C.blue) + bandP(-30 * s, h - 64 * s, 190 * s, h - 68 * s, 20 * s, C.gold) + oct(92 * s, h - 66 * s, 28 * s, C.purple)
      + dia(w - 10 * s, h + 4 * s, 120 * s, C.gold, -.05) + dia(w - 150 * s, h + 4 * s, 58 * s, C.orange, .04)
      + scatter(230 * s, h - 40 * s, 5, 1, 30 * s, 0, 4 * s, 6.5 * s, C.purple, 13),
  ];

  /* the sheet and frame: eight points, the corners softly rounded, each card cut on its own slant */
  const soft = (P, rc) => { let d = ''; for (let k = 0; k < P.length; k++) { const p = P[k]; if (k % 2 === 0) { const a = P[(k + P.length - 1) % P.length], b = P[(k + 1) % P.length], ua = Math.hypot(a[0] - p[0], a[1] - p[1]), ub = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const p1 = [p[0] + (a[0] - p[0]) * rc / ua, p[1] + (a[1] - p[1]) * rc / ua], p2 = [p[0] + (b[0] - p[0]) * rc / ub, p[1] + (b[1] - p[1]) * rc / ub];
      d += (k ? 'L' : 'M') + p1.map(v => v.toFixed(1)).join(' ') + 'Q' + p.map(v => v.toFixed(1)).join(' ') + ' ' + p2.map(v => v.toFixed(1)).join(' '); } else d += 'L' + p.map(v => v.toFixed(1)).join(' '); } return d + 'Z'; };
  const FRAME = [   /* each card's frame and sheet, cut on their own slants */
    (w, h) => [[-4, 6], [w * .5, 0], [w + 4, -6], [w + 8, h * .5], [w + 2, h + 3], [w * .45, h - 2], [-5, h + 5], [1, h * .5]],
    (w, h) => [[3, -5], [w * .52, 4], [w - 3, 2], [w + 5, h * .46], [w + 6, h + 6], [w * .5, h + 1], [-2, h - 2], [-6, h * .55]],
    (w, h) => [[-6, -2], [w * .45, 3], [w + 5, 4], [w + 3, h * .52], [w - 2, h + 7], [w * .55, h - 1], [4, h + 2], [-3, h * .48]]];
  /* the band: the card's colour across the whole width, its top and bottom edges cut by hand (straight cuts, a few small steps) */
  const band = (w, h, n) => { let q = 41 + n * 97; const r = () => (q = q * 16807 % 2147483647) / 2147483647, edge = (y0, dir) => { const pts = []; let x = -12, y = y0;
      while (x < w + 12) { pts.push([x, y]); x += w * (.16 + r() * .18); y = y0 + dir * r() * 8; } pts.push([w + 12, y0 + dir * r() * 6]); return pts; };   /* straight cuts at small angles, meeting at soft bends: no steps, no sharp points */
    const T = edge(4, 1), B = edge(h - 4, -1).reverse(); return 'M' + T.concat(B).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; };
  /* the cream sheet cut like the resource cards: a rounded rectangle whose sides wander inward a few pixels in straight scissor strokes */
  const cutRect = (x0, y0, w, h, seed, grow = 0) => { let q = seed; const R = () => (q = q * 16807 % 2147483647) / 2147483647, r = 14 + grow, A = 4.2, P = [];
    x0 -= grow; y0 -= grow; w += 2 * grow; h += 2 * grow;
    const push = (x, y, nx, ny) => P.push([x, y, nx, ny]), edge = (ax, ay, bx, by, nx, ny) => { const L = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.round(L / 6)); for (let i = 0; i < m; i++) push(ax + (bx - ax) * i / m, ay + (by - ay) * i / m, nx, ny); };
    const arc = (cx, cy, a0) => { const s0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], s1 = [cx + r * Math.cos(a0 + Math.PI / 2), cy + r * Math.sin(a0 + Math.PI / 2)], f = .45 + R() * .2;
      for (let i = 0; i < 9; i++) { const t = i / 9, a = a0 + Math.PI / 2 * t, ax = cx + r * Math.cos(a), ay = cy + r * Math.sin(a), lx = s0[0] + (s1[0] - s0[0]) * t, ly = s0[1] + (s1[1] - s0[1]) * t; push(lx + (ax - lx) * f, ly + (ay - ly) * f, -Math.cos(a), -Math.sin(a)); } };
    edge(x0 + r, y0, x0 + w - r, y0, 0, 1); arc(x0 + w - r, y0 + r, -Math.PI / 2); edge(x0 + w, y0 + r, x0 + w, y0 + h - r, -1, 0); arc(x0 + w - r, y0 + h - r, 0);
    edge(x0 + w - r, y0 + h, x0 + r, y0 + h, 0, -1); arc(x0 + r, y0 + h - r, Math.PI / 2); edge(x0, y0 + h - r, x0, y0 + r, 1, 0); arc(x0 + r, y0 + r, Math.PI);
    const N = P.length, depth = new Array(N); let k0 = 0, d0 = R() * A; const first = d0;
    while (k0 < N) { const step = Math.max(3, Math.round((30 + R() * 50) / 6)), k1 = Math.min(N, k0 + step), d1 = k1 >= N ? first : R() * A; for (let k = k0; k < k1; k++) depth[k] = d0 + (d1 - d0) * (k - k0) / (k1 - k0); k0 = k1; d0 = d1; }
    return 'M' + P.map(([x, y, nx, ny], k) => (x + nx * depth[k]).toFixed(1) + ' ' + (y + ny * depth[k]).toFixed(1)).join('L') + 'Z'; };
  const draw = c => { const n = cards.indexOf(c), w = c.offsetWidth, h = c.offsetHeight, cs = getComputedStyle(c.parentElement.parentElement), sw = Math.min(w - 28, w < 700 ? w - 28 : Math.min(920, w * .9)), bb = w < 700 ? 18 : Math.min(46, Math.max(26, w * .034)), fr = FRAME[n % 3];
    const x0 = (w - sw) / 2, y0 = bb, sh = h - 2 * bb, s = Math.max(.52, Math.min(1, sw / 760));
    const Q = fr(sw, sh).map(([x, y]) => [x0 + x, y0 + y]), cx = x0 + sw / 2, cy = y0 + sh / 2, Qx = Q.map(([x, y]) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1; return [x + dx / L * 8, y + dy / L * 8]; });
    const pd = band(w, h, n), qd = cutRect(x0, y0, sw, sh, 977 + n * 131);
    const [pf, pc] = c.querySelectorAll('.oc-frame path'); pf.setAttribute('d', pd); pc.setAttribute('d', qd);
    dsd = 501 + n * 7919;     const dv = c.querySelector('.oc-deco'), id = 'occlip' + n; dv.setAttribute('viewBox', `0 0 ${w} ${h}`);
    dv.innerHTML = `<defs><clipPath id="${id}"><path d="${cutRect(x0, y0, sw, sh, 977 + n * 131, 8)}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)})">${RECIPE[n % 3](sw, sh, s)}</g></g><path d="${pd} ${qd}" fill-rule="evenodd" style="fill:var(--fr)"/>`;   /* the band laid over the shapes' edges, so no cream hairline shows */
    /* nothing drawn on a card may touch its words: a shape that would come within a small margin of any line of text is left out */
    { const cr = c.getBoundingClientRect(), pad = 12, rs = []; c.querySelectorAll('h3, p').forEach(el => { const rg = document.createRange(); rg.selectNodeContents(el);
        for (const q of rg.getClientRects()) if (q.width > 1) rs.push([q.left - cr.left - pad, q.top - cr.top - pad, q.right - cr.left + pad, q.bottom - cr.top + pad]); });
        c.querySelectorAll('.oc-more').forEach(b => { if (!b.offsetParent) return; const q = b.getBoundingClientRect(); rs.push([q.left - cr.left - pad, q.top - cr.top - pad, q.right - cr.left + pad, q.bottom - cr.top + pad]); });   /* (the buttons count as words: no shape may touch them either) */
      const gIn = dv.querySelector('g[clip-path] > g'), hit = b => rs.some(([l, t, r, btm]) => b.x < r && b.x + b.width > l && b.y < btm && b.y + b.height > t); let cut = false;
      const inR = (x, y) => rs.some(([l, t, r, btm]) => x > l && x < r && y > t && y < btm);
      const touches = e => { const q = e.getBoundingClientRect(); if (!hit({ x: q.left - cr.left, y: q.top - cr.top, width: q.width, height: q.height })) return false;   /* (its outline, traced point by point, not just its box: a diagonal line's box covers text the line itself never reaches) */
        for (const el of e.matches('path,polygon,polyline,rect,circle,ellipse') ? [e] : e.querySelectorAll('path,polygon,polyline,rect,circle,ellipse')) { if (el.closest('mask,clipPath,defs')) continue; let L; try { L = el.getTotalLength(); } catch (er) { continue; } const m = el.getScreenCTM(); if (!m) continue;
          const n = Math.min(400, Math.max(8, Math.ceil(L / 4))); for (let i = 0; i <= n; i++) { const pt = new DOMPoint(...(p => [p.x, p.y])(el.getPointAtLength(L * i / n))).matrixTransform(m); if (inR(pt.x - cr.left, pt.y - cr.top)) return true; } } return false; };
      /* on a phone, nothing at the top of a card: the shapes there read as a mistake beside the title */
      if (gIn && innerWidth <= 600) { const hb = c.querySelector('h3').getBoundingClientRect().bottom; [...gIn.children].forEach(e => { const q = e.getBoundingClientRect(); if (q.top < hb) e.remove(); }); }
      /* a shape that would touch is drawn smaller, tucked back into its corner of the card, until it clears the words; only if it cannot does it go */
      if (gIn) [...gIn.children].forEach(e => { if (!touches(e)) return; const q = e.getBoundingClientRect(), mx = (q.left + q.right) / 2 - cr.left - x0, my = (q.top + q.bottom) / 2 - cr.top - y0, kx = mx > sw / 2 ? sw : 0, ky = my > sh / 2 ? sh : 0;
        const wr = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.replaceWith(wr); wr.append(e);
        for (let k = .86; k > .3; k *= .86) { wr.setAttribute('transform', `translate(${kx} ${ky}) scale(${k.toFixed(3)}) translate(${-kx} ${-ky})`); if (!touches(wr)) return; } wr.remove(); });
      if (cut && rs.length) { const mid = id + 'm'; dv.querySelector('defs').insertAdjacentHTML('beforeend', `<mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/>${rs.map(([l, t, r, btm]) => `<rect x="${l.toFixed(1)}" y="${t.toFixed(1)}" width="${(r - l).toFixed(1)}" height="${(btm - t).toFixed(1)}" rx="10" fill="#000"/>`).join('')}</mask>`); gIn.parentNode.setAttribute('mask', `url(#${mid})`); } }
    dv.classList.add('on'); };
  /* on a phone the cards stack: each sticks once its foot is on screen, and the next slides up over it; all the same height */
  const SMALL = matchMedia('(max-width:700px)');
  /* every screen: the cards stack, all the same height, and each fits whole on the screen below the header: if they would be too tall,
     their type and spacing are scaled down together until they fit */
  let sk = '';
  /* closed, the cards are all the same height; an open card is as tall as its words */
  /* the cards stack as you scroll: each sticks just below the title of the one before, so when all three are up every title shows at once.
     If the three titles would not fit on the screen together, the cards' spacing is eased in (--k) until they do. The stack then holds a moment and leaves together. */
  const stack = () => { const T = 86, VH = window.mlVH ? mlVH() : innerHeight;
    let hold = track.querySelector('.oc-hold'); if (!hold) { hold = document.createElement('div'); hold.className = 'oc-hold'; hold.setAttribute('aria-hidden', 'true'); track.append(hold); } hold.style.height = Math.round(VH * .45) + 'px';
    const shut = cards.filter(c => !c.classList.contains('open')), flat = shut.length < cards.length || innerWidth > 700;   /* the cards stack only on a phone, and only while all are closed: on bigger screens, or once any card is opened, they simply sit one under another */
    track.classList.toggle('oc-flat', flat); if (flat) hold.style.height = '0px';
    cards.forEach(c => { c.style.removeProperty('padding-top'); c.style.removeProperty('--ocem'); }); const base = cards.map(c => [parseFloat(getComputedStyle(c).paddingTop), parseFloat(getComputedStyle(c.querySelector('h3 em') || c).fontSize)]);
    const lay = k => { cards.forEach((c, i) => { c.style.minHeight = ''; c.style.top = ''; c.style.removeProperty('margin-top'); c.style.removeProperty('margin-bottom'); c.style.setProperty('--k', 1);
        if (k < 1) { c.style.setProperty('padding-top', Math.max(30, base[i][0] * k) + 'px', 'important'); c.style.setProperty('--ocem', (base[i][1] * Math.max(.62, .4 + .6 * k)) + 'px'); } else { c.style.removeProperty('padding-top'); c.style.removeProperty('--ocem'); } const q = c.querySelector('p'); if (q) q.style.minHeight = ''; });
      if (shut.length) { const ps = shut.map(c => c.querySelector('p')).filter(Boolean), PH = Math.max(...ps.map(q => q.offsetHeight)); ps.forEach(q => { q.style.minHeight = PH + 'px'; });   /* (the opening lines take the same room in every closed card, so Learn More sits in the same place on each) */
        const H = Math.max(...shut.map(c => c.offsetHeight)); shut.forEach(c => { c.style.minHeight = H + 'px'; }); }
      const head = c => { const em = c.querySelector('h3 em'); return em ? Math.ceil(em.getBoundingClientRect().bottom - c.getBoundingClientRect().top) + 14 : 14; };
      let y = T; const tops = cards.map(c => { const t = y; y += head(c); return t; }); return [tops, T + (tops[tops.length - 1] - T) + head(cards[cards.length - 1])]; };
    let k = 1, [tops, need] = lay(1); if (flat) { cards.forEach(c => { c.style.top = ''; }); return; }
    if (need > VH - 8) { let lo = .2, hi = 1; for (let it = 0; it < 7; it++) { const m = (lo + hi) / 2; if (lay(m)[1] > VH - 8) hi = m; else lo = m; } k = lo; [tops] = lay(k); }
    const last = tops[tops.length - 1];
    cards.forEach((c, i) => { if (c.classList.contains('open')) return; c.style.top = tops[i] + 'px';
      const d = last - tops[i]; if (d > 0 && i < cards.length - 1) { c.style.setProperty('margin-bottom', d + 'px', 'important'); cards[i + 1].style.setProperty('margin-top', -d + 'px', 'important'); } });   /* (each card's foot is reckoned level with the last one's, so the stack leaves together instead of the last card sliding over the titles) */
  };
  cards.forEach(c => { const b = c.querySelector('.oc-more:not(.oc-less)'), l = c.querySelector('.oc-less');
    if (b) b.addEventListener('click', () => { c.classList.add('open'); b.setAttribute('aria-expanded', 'true'); requestAnimationFrame(drawAll); if (l) l.focus({ preventScroll: true }); });
    if (l) l.addEventListener('click', () => { c.classList.remove('open'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus({ preventScroll: true }); } drawAll(); const r = c.getBoundingClientRect(); if (r.top < 0) scrollBy(0, r.top - 90); }); });   /* Show Less closes it again; if the card's head is off the top, the page comes back to it */
  /* Learn More in the same place on every closed card (after the frames are drawn, since they set each card's padding) */
  const align = () => { const bs = cards.filter(c => !c.classList.contains('open')).map(c => c.querySelector('.oc-more:not(.oc-less)')).filter(Boolean); bs.forEach(b => { b.style.marginTop = ''; });
    const at = b => b.getBoundingClientRect().top - b.closest('.oc').getBoundingClientRect().top, BT = Math.max(...bs.map(at)); bs.forEach(b => { const d = BT - at(b); if (d > .5) b.style.marginTop = (parseFloat(getComputedStyle(b).marginTop) + d) + 'px'; }); };
  const drawAll = () => { stack(); align(); cards.forEach(draw); };   /* (the buttons are placed before the shapes, so the shapes keep clear of where they really are) */
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) requestAnimationFrame(align); }).observe(track);   /* (measured again once the cards are on screen: before that the page may not have laid them out) */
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
  let rw = 0, rh = 0; new ResizeObserver(() => { const w = track.offsetWidth; const h = track.offsetHeight; if (Math.abs(w - rw) > 1 || Math.abs(h - rh) > 1) { rw = w; rh = h; requestAnimationFrame(drawAll); } }).observe(track);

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
