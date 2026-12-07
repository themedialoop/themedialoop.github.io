/* the squiggles under words, drawn as if by hand with a pen, like the medialoop wordmark. Each one is a single unbroken line made to the
   width of its words (no repeating tile, so no seams), uneven in its humps and its weight. Within one paragraph no two share a colour, a
   thickness or a rhythm of wave. */
(() => {
  const SEL = '.wv, .st-wv, .sq, .ct-sq, .ct-no, .rl-c';
  const ON_LIGHT = ['#e0773a', '#d8708e', '#e7aa4d'], ON_DARK = ['#e7aa4d', '#d8708e', '#e0773a'];   /* palette only; on a dark card, the colours that show */
  /* five rhythms of wave: P maps the way along the line (0..1) to the way through the waves, E scales each hump */
  const KINDS = [
    { w: 3.4, amp: 2.1, n: 2.4, P: u => u, E: () => 1 },                                                              /* even, gentle */
    { w: 4.4, amp: 1.9, n: 1.9, P: (u, n) => u + .045 * Math.sin(u * n * Math.PI) / n * 2, E: () => 1 },             /* long, short, long, short */
    { w: 3.8, amp: .6, n: 1, P: (u, n) => u + .1 * Math.sin(u * n * 4.4) / n, E: (ph, u) => .6 + .4 * Math.sin(u * 9.1 + 1) },   /* all but straight, drawn by hand: it barely wanders */
    { w: 2.8, amp: 2, n: 2.6, P: u => Math.pow(u, 1.35), E: () => 1 },                                               /* slow at first, quickening a little to the end */
    { w: 4, amp: 2.6, n: 1.8, P: u => u, E: (ph, u) => .35 + .65 * Math.sin(Math.PI * u) } ];                  /* a swell: small, big in the middle, small */
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, f = v => v.toFixed(1);
  /* a wavy line: one filled shape from end to end, the pen pressing harder in places and lifting to a point at each end */
  const wavy = (k, col, w, h, fs, sd) => { const n = Math.max(1, Math.round(w / (fs * 3 / k.n))), m = h / 2, N = n * 18, top = [], bot = [], u0 = h / 14;
    for (let i = 0; i <= N; i++) { const u = i / N, x = 1 + u * (w - 2), ph = k.P(u, n) * n * Math.PI * 2, a = k.amp * u0 * k.E(ph, u) * (.9 + .12 * Math.sin(u * n * 1.7 + sd)), y = m + Math.sin(ph) * a,
        end = Math.min(1, x / (h * .7), (w - x) / (h * .7)), th = k.w * u0 * (.5 + .55 * (.5 + .5 * Math.sin(u * (2.2 + n * .9) + sd * 2)) + .25 * (.5 + .5 * Math.sin(u * 11 + sd))) * (.3 + .7 * end);   /* the pen pressing and lifting: thick here, thin there, all along the line */
      top.push(f(x) + ' ' + f(y - th / 2)); bot.push(f(x) + ' ' + f(y + th / 2)); }
    return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${f(w)} ${f(h)}' preserveAspectRatio='none'><path fill='${col}' d='M${top.join('L')}L${bot.reverse().join('L')}Z'/></svg>`); };
  const lum = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return (.299 * m[0] + .587 * m[1] + .114 * m[2]) / 255; };
  let gi = 0;
  const paint = () => { document.querySelectorAll(SEL).forEach(el => { const rs = el.getClientRects(); let w = 0; for (const r of rs) w = Math.max(w, r.width); if (w < 8) return;
      if (!el._sq) { const par = el.closest('p') || el.parentElement, all = par ? [...par.querySelectorAll(SEL)] : [el], i = Math.max(0, all.indexOf(el)), base = par ? (par.textContent.length * 7) % 5 : 0;
        el._sq = { i, base, k: KINDS[(base + i) % KINDS.length], sd: 1 + i * 2.7 + base * 1.3 }; }
      const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, rgb = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), tc = rgb(cs.color), far = c => { const h2 = hex(c); return Math.hypot(h2[0] - tc[0], h2[1] - tc[1], h2[2] - tc[2]) > 90; },
        pal0 = lum(cs.color) > .6 ? ON_DARK : ON_LIGHT, pal = pal0.filter(far).length ? pal0.filter(far) : pal0, q = el._sq, col = el.dataset.sqc || pal[(q.base + q.i) % pal.length],   /* (data-sqc: a colour asked for by the page) */   /* never a line close in colour to the words standing on it */ key = Math.round(w) + '|' + Math.round(fs) + '|' + col;
      if (el._sqk === key) return; el._sqk = key;
      const h = fs * (.36 + q.k.w * .04);
      el.style.setProperty('background', `${wavy(q.k, col, w, h, fs, q.sd)} no-repeat 0 100% / ${f(w)}px ${f(h)}px`, 'important');   /* drawn at its true size: a phrase that wraps onto a second, shorter line shows the start of the same line there, never a squeezed copy */
      el.style.setProperty('padding-bottom', '.13em');   /* tucked up under the words: the line runs behind the feet of the letters, the text in front of it */ el.style.setProperty('-webkit-box-decoration-break', 'clone'); el.style.setProperty('box-decoration-break', 'clone'); }); };
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(paint, 80); };
  paint(); addEventListener('load', paint); addEventListener('resize', soon); if (document.fonts) document.fonts.ready.then(paint);
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
})();
