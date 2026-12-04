/* the cut is applied as a mask, not a clip-path: a mask shapes what you see but not where the pointer counts as over the piece,
   so a card that tips on hover can never slide its cut edge out from under the pointer and start shaking */
const cutMask = (el, pts) => { const w = Math.max(1, el.offsetWidth), h = Math.max(1, el.offsetHeight);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><polygon fill='black' points='${pts.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ')}'/></svg>`;
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`; el.style.clipPath = '';
  el.style.webkitMaskImage = url; el.style.maskImage = url; el.style.webkitMaskSize = el.style.maskSize = `${w}px ${h}px`; el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat'; el.style.webkitMaskPosition = el.style.maskPosition = '0 0'; };
/* Cards and pills cut from paper: each keeps its shape, but its edge is cut by hand, in short straight scissor strokes
   that wander a couple of pixels inward. Done with a clip-path, refreshed whenever the piece changes size. */
(() => {
  const SEL = '#home .st-lede,.ab-pill,.card,a.more,.fav-p,.ev,.res,a.mail,.apply,.ph-in,.mm-c,.al,.cf button,body:has(.cf) main.wrap';
  /* a card with a border: the cut would trim its border away, so the border is drawn again along the cut edge */
  const NS = 'http://www.w3.org/2000/svg';
  const edge = el => { const poly = el._mlPoly; if (!poly) return; const cs = getComputedStyle(el); let bw = cs.borderTopStyle === 'none' ? 0 : parseFloat(cs.borderTopWidth) || 0, col = cs.borderTopColor, off = bw;
    if (!bw || col === 'rgba(0, 0, 0, 0)') { const m = /^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset/.exec(cs.boxShadow || ''); bw = m ? parseFloat(m[2]) : 0; col = m ? m[1] : col; off = 0; }   /* (or a border drawn as an inset shadow) */
    const byVar = el.matches('.people .card'); if (byVar) { bw = 4; off = 0; col = 'var(--ml-edge, transparent)'; }   /* the people cards' hover border: drawn only along the cut edge, switched on by CSS the instant you hover */
    let sv = el.querySelector(':scope > svg.ml-edge');
    if (!bw) { if (sv) sv.style.display = 'none'; return; }
    if (!sv) { sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'ml-edge'); sv.setAttribute('aria-hidden', 'true'); el.append(sv); if (cs.position === 'static') el.style.position = 'relative'; }
    const w = el.offsetWidth, h = el.offsetHeight; sv.style.cssText = `position:absolute;left:${-off}px;top:${-off}px;width:${w}px;height:${h}px;pointer-events:none;overflow:visible;z-index:5;display:block`;
    sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.innerHTML = `<path fill="none" stroke="${col}" stroke-width="${bw * 2}" stroke-linejoin="round" d="M${poly.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}Z"/>`; };
  const resync = e => { const el = e.target.closest && e.target.closest(SEL); if (el && el._mlPoly) { edge(el); setTimeout(() => edge(el), 60); setTimeout(() => edge(el), 400); } };
  ['pointerover', 'pointerout', 'focusin', 'focusout'].forEach(t => document.addEventListener(t, resync, true));
  const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const done = new WeakMap(); let n = 0;
  const cutOne = el => {
    const w = el.offsetWidth, h = el.offsetHeight; if (w < 8 || h < 8) return;
    const key = w + 'x' + h; let st = done.get(el); if (!st) { st = { seed: 101 + n++ * 7919 }; done.set(el, st); } if (st.key === key) return; st.key = key;
    const R = rand(st.seed), cs = getComputedStyle(el); let r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
    if (el.matches('.fav-p')) {   /* a slip snipped by hand: four cuts, each a touch off true, some with a small kink where the scissors went in again; corners unevenly rounded */
      const J = Math.min(3.6, h / 12.5), j = () => R() * J, C = [[j(), j()], [w - j(), j()], [w - j(), h - j()], [j(), h - j()]], pts = [];
      for (let i = 0; i < 4; i++) { const a = C[(i + 3) % 4], b = C[i], c = C[(i + 1) % 4], rr = Math.min(R() < .2 ? 2.5 + R() * 2.5 : 5.5 + R() * 7, h / 2.8);
        const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), p0 = [b[0] + u[0] / lu * rr, b[1] + u[1] / lu * rr], p2 = [b[0] + v[0] / lv * rr, b[1] + v[1] / lv * rr];
        for (let k = 0; k <= 6; k++) { const t = k / 6, s = 1 - t; pts.push([s * s * p0[0] + 2 * s * t * b[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * b[1] + t * t * p2[1]]); }
        }   /* (no kinks: they read as blips) */
      el.style.rotate = ''; el.style.borderRadius = '0'; cutMask(el, pts); return; }
    r = Math.max(r, Math.min(10, w / 4, h / 4));   /* every corner gets a proper snip: a square corner let the two cut edges cross and leave a spike */
    const pill = false, A = Math.min(3.68, 1.38 + Math.min(w, h) / 60.9);   /* how far a cut may wander inward */
    /* walk the rounded rectangle */
    const P = [], push = (x, y, nx, ny) => P.push([x, y, nx, ny]);
    const edge = (x0, y0, x1, y1, nx, ny) => { const L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.round(L / 6)); for (let i = 0; i < m; i++) push(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, nx, ny); };
    const arc = (cx, cy, a0) => { let mode = window.mlCorner || 'flat'; if (mode === 'mixed') mode = R() < .5 ? 'bevel' : 'curve';
      const P2 = (a, rr) => push(cx + rr * Math.cos(a), cy + rr * Math.sin(a), -Math.cos(a), -Math.sin(a));
      if (mode === 'bevel') { P2(a0, r); return; }   /* one diagonal snip */
      if (mode === 'two' || mode === 'three') { const m = mode === 'two' ? 2 : 3; for (let i = 0; i < m; i++) P2(a0 + Math.PI / 2 * (i + (R() - .5) * .25) / m, r); return; }
      if (mode === 'curve') { const pw = .6 + R() * .9, b = .1 + R() * .12; for (let i = 0; i < 9; i++) { const t = i / 9; P2(a0 + Math.PI / 2 * t, r * (1 - b * Math.sin(Math.PI * t ** pw))); } return; }   /* one sweep of the scissors, a little lopsided */
      if (mode === 'flat') { const s0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], s1 = [cx + r * Math.cos(a0 + Math.PI / 2), cy + r * Math.sin(a0 + Math.PI / 2)], f = .45 + R() * .2;   /* a snip with its ends eased: flatter than a curve, softer than a bevel */
        for (let i = 0; i < 9; i++) { const t = i / 9, a = a0 + Math.PI / 2 * t, ax = cx + r * Math.cos(a), ay = cy + r * Math.sin(a), lx = s0[0] + (s1[0] - s0[0]) * t, ly = s0[1] + (s1[1] - s0[1]) * t; push(lx + (ax - lx) * f, ly + (ay - ly) * f, -Math.cos(a), -Math.sin(a)); } return; } };
    edge(r, 0, w - r, 0, 0, 1); if (r) arc(w - r, r, -Math.PI / 2); edge(w, r, w, h - r, -1, 0); if (r) arc(w - r, h - r, 0);
    edge(w - r, h, r, h, 0, -1); if (r) arc(r, h - r, Math.PI / 2); edge(0, h - r, 0, r, 1, 0); if (r) arc(r, r, Math.PI);
    /* scissor strokes: inward depth set at knots every 30-80px, straight between them */
    const N = P.length, depth = new Array(N); let k0 = 0, d0 = R() * A; const first = d0;
    while (k0 < N) { const step = Math.max(3, Math.round(((pill ? 18 : 30) + R() * (pill ? 40 : 50)) / 6)), k1 = Math.min(N, k0 + step), d1 = k1 >= N ? first : R() * A;
      for (let k = k0; k < k1; k++) depth[k] = d0 + (d1 - d0) * (k - k0) / (k1 - k0); k0 = k1; d0 = d1; }
    const poly = P.map(([x, y, nx, ny], k) => [x + nx * depth[k], y + ny * depth[k]]);
    cutMask(el, poly);
    el._mlPoly = poly; edge(el);
  };
  const ro = new ResizeObserver(es => es.forEach(e => cutOne(e.target)));
  const watched = new WeakSet();
  const scan = () => { for (const el of document.querySelectorAll(SEL)) { if (watched.has(el)) continue; watched.add(el); ro.observe(el); } };   /* the observer hands back every new piece in one batch, so the page is not measured piece by piece */
  let t = 0, late = false; new MutationObserver(() => { if (!late) return; clearTimeout(t); t = setTimeout(scan, 120); }).observe(document.body, { childList: true, subtree: true });   /* (new pieces are picked up once the opening has played) */
  /* what is on the first screen is cut at once; the rest waits until the opening's breeze has played */
  { const vis = () => { for (const el of document.querySelectorAll(SEL)) { if (watched.has(el)) continue; const r = el.getBoundingClientRect(); if (r.height > 0 && r.bottom > 0 && r.top < innerHeight * 1.2) { watched.add(el); ro.observe(el); } } };
    vis(); (window.mlLater || (f => f()))(() => { late = true; const rest = [...document.querySelectorAll(SEL)].filter(el => !watched.has(el)), idle = window.requestIdleCallback || (f => setTimeout(f, 30));
      const step = () => { rest.splice(0, 6).forEach(el => { if (watched.has(el)) return; watched.add(el); ro.observe(el); }); if (rest.length) idle(step, { timeout: 300 }); else addEventListener('load', scan); }; step(); }); }   /* a few at a time, in quiet moments */
})();
