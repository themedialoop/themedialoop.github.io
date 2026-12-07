/* Behind the people cards and the resource cards: the Loop pattern in confetti colours (assets/loop-confetti.json, the dots of one 800-unit
   tile that repeats seamlessly), drawn as vector shapes so it is sharp on any screen, drifting slowly sideways.
   Only whole dots are drawn: a dot that would cross the top or bottom edge of a band is left out, so nothing is ever cut in half.
   The band is drawn once, a full tile wider than the screen, and the drift is the browser moving that one picture (no redrawing). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BANDS = [['.pp-band', 2.4, 0], ['.res-band', 1.45, 333], ['.ph-d', 3.6, 171, true], ['.al-band', 2.4, 517]];   /* (how close the pattern is seen: the resource cards' dots are smaller, the profile page's the biggest) */
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');   /* (works from any page: the data sits next to this script) */
  const SPEED = 12;   /* px a second */
  let data = null;
  /* the shapes, cut by hand at unit size: several of each, never two quite alike */
  let sd = 9127; const rn = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, f = v => v.toFixed(3);
  const blob = (R, wob, n) => { const pts = []; const a0 = rn() * 6.2832; for (let k = 0; k < n; k++) { const a = a0 + (k + (rn() - .5) * .5) / n * 6.2832, r = R * (1 + (rn() - .5) * wob); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    let d = ''; for (let k = 0; k <= n; k++) { const p0 = pts[k % n], p1 = pts[(k + 1) % n], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; d += k ? `Q${f(p0[0])} ${f(p0[1])} ${f(mx)} ${f(my)}` : `M${f(mx)} ${f(my)}`; } return d + 'Z'; };
  /* cut by hand, as in the opening: no two corners alike, each side a little bowed, the corners just softened */
  const ngon = (R, n, rot) => { const P = []; for (let k = 0; k < n; k++) { const a = rot + (k + (rn() - .5) * .26) / n * 6.2832, r = R * (1 + (rn() - .5) * .17); P.push([Math.cos(a) * r, Math.sin(a) * r]); } let d = '';
    for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n], c = P[(k + 2) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = (rn() - .5) * L * .09, t = .1 + rn() * .06, mx = (a[0] + b[0]) / 2 + nx * w, my = (a[1] + b[1]) / 2 + ny * w;
      const s0 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s1 = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t], n0 = [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t];
      d += (k ? 'L' : 'M') + f(s0[0]) + ' ' + f(s0[1]) + 'Q' + f(mx) + ' ' + f(my) + ' ' + f(s1[0]) + ' ' + f(s1[1]) + 'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(n0[0]) + ' ' + f(n0[1]); } return d + 'Z'; };
  const hole = k => { const D = window.mlIDotD; if (!D) return blob(.5, .2, 8); const an = k * 2.39996, c = Math.cos(an), s = Math.sin(an), sc = .53, dx = (rn() - .5) * .08, dy = (rn() - .5) * .08;   /* the i-dot of the medialoop logo, as in every open circle on the site */
    return D.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (m, x, y) => { x = +x * sc; y = +y * sc; return f(x * c - y * s + dx) + ' ' + f(x * s + y * c + dy); }); };
  const SHAPES = [() => blob(1, .075, 10), () => blob(1, .065, 10) + hole(Math.floor(rn() * 3)), () => ngon(1.1, 4, rn() * 6), () => ngon(1.06, 6, rn() * 6), () => ngon(1.04, 8, rn() * 6), () => { const r = rn() * 6; return ngon(1.07, 4, r) + ngon(1.07, 4, r + .7854 + (rn() - .5) * .2); }];
  const DEFS = SHAPES.map((mk, k) => Array.from({ length: 6 }, () => mk()));

  const build = (band, K, seedOff) => { const W = band.clientWidth, H = band.clientHeight; if (!W || !H) return; const T = data.T, P = Math.round(T * K), SW = W + P + 40, SH = 720;
    band.querySelectorAll('.cf-drift').forEach(e => e.remove());
    let html = ''; DEFS.forEach((vs, k) => vs.forEach((d, v) => { html += `<path id="cf${seedOff}-${k}-${v}" d="${d}"${k === 1 ? ' fill-rule="evenodd"' : ''}/>`; }));
    const oy = -seedOff, out = []; let n = 0;
    for (let i = -1; i * T * K < SW + T * K; i++) for (let j = -1; j * T * K < H + T * K; j++) for (const [x, y, r, ci, ki] of data.d) { n++;
      const X = (x + i * T) * K - (seedOff % T) * K * .3, Y = (y + j * T) * K + oy, R = r * K, m = R * 1.25 + 2;
      if (X < -m || X > SW + m || Y - m < 0 || Y + m > H) continue;   /* whole dots only: none cut by the band's top or bottom edge */
      out.push([Y, `<use href="#cf${seedOff}-${ki}-${(n * 7 + ki) % 6}" fill="${data.cols[ci]}" transform="translate(${X.toFixed(1)} ${(Y % SH).toFixed(1)}) scale(${R.toFixed(2)})"/>`]); }
    /* drawn in strips no taller than about a screen, each its own moving picture, so a phone never has to hold one enormous image */
    for (let s0 = 0, k = 0; s0 < H; s0 += SH, k++) { const h = Math.min(SH, H - s0), wrap = document.createElement('div'); wrap.className = 'cf-drift'; wrap.style.top = s0 + 'px'; wrap.style.setProperty('--p', P + 'px'); wrap.style.setProperty('--dur', (P / SPEED).toFixed(1) + 's');
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', SW); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${SW} ${h}`); svg.setAttribute('aria-hidden', 'true'); svg.style.overflow = 'visible';
      svg.innerHTML = (k === 0 ? `<defs>${html}</defs>` : '') + out.filter(o => o[0] >= s0 && o[0] < s0 + SH).map(o => o[1]).join(''); wrap.append(svg); band.append(wrap); }
    band._cf = [W, H]; };

  const go = () => { for (const [sel, K, so, own] of BANDS) { let band = document.querySelector(sel); if (!band) continue;
      if (own) { const h = document.createElement('div'); h.className = 'cf-host'; h.setAttribute('aria-hidden', 'true'); const hd = document.querySelector('header.top, .top'), clear = hd ? Math.round(hd.getBoundingClientRect().bottom + 18) : 0;   /* the pattern starts below the header, so no dot touches the menu or the logo */
        h.style.cssText = `position:absolute;left:0;right:0;bottom:0;top:${clear}px;overflow:hidden;pointer-events:none;z-index:0`; band.prepend(h); band = h; }   /* (a layer of its own, behind everything else in the section) */
      build(band, K, so);
      let t = 0; new ResizeObserver(() => { const w = band.clientWidth, h = band.clientHeight, o = band._cf || [0, 0]; if (Math.abs(w - o[0]) < 40 && Math.abs(h - o[1]) < 3) return; clearTimeout(t); t = setTimeout(() => build(band, K, so), 200); }).observe(band); } };
  fetch(BASE + 'loop-confetti.json?v=2').then(r => r.json()).then(d => { data = d; (window.mlLater || (fn => fn()))(go); }).catch(() => {});
})();
