/* the squiggles under words, drawn as if by hand with a pen, like the medialoop wordmark. Each one is a single unbroken line made to the
   width of its words (no repeating tile, so no seams), uneven in its humps and its weight. Within one paragraph no two share a colour, a
   thickness or a wave; about one in five is a run of little loops instead of a wave. */
(() => {
  const SEL = '.wv, .st-wv, .sq, .ct-sq, .ct-no, .rl-c';
  const ON_LIGHT = ['#e0773a', '#d8708e', '#9b6aa6', '#e0503c', '#e7aa4d'], ON_DARK = ['#e7aa4d', '#d8708e', '#e0773a'];   /* palette only; on a dark card, the colours that show */
  const KINDS = [{ w: 3, amp: 3, n: 4, lean: 0 }, { w: 4, amp: 3.6, n: 3, lean: .35 }, { w: 2.8, amp: 2.4, n: 5, lean: -.25 }, { w: 3.2, amp: 3.2, n: 3, lean: .15 }];
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, f = v => v.toFixed(1);
  /* a wavy line: one filled shape from end to end, the pen pressing harder in places and lifting to a point at each end */
  const wavy = (k, col, w, h, fs, sd) => { const n = Math.max(2, Math.round(w / (fs * 3 / k.n))), m = h / 2, N = n * 18, top = [], bot = [], u0 = h / 14;
    for (let i = 0; i <= N; i++) { const u = i / N, x = 1 + u * (w - 2), ph = u * n * Math.PI * 2, a = k.amp * u0 * (.8 + .3 * Math.sin(u * n * 1.7 + sd)), y = m + Math.sin(ph + k.lean * Math.sin(ph) + sd) * a,
        end = Math.min(1, x / (h * .7), (w - x) / (h * .7)), th = k.w * u0 * (.75 + .4 * Math.abs(Math.sin(u * n * 1.3 + sd * 2))) * (.3 + .7 * end);
      top.push(f(x) + ' ' + f(y - th / 2)); bot.push(f(x) + ' ' + f(y + th / 2)); }
    return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${f(w)} ${f(h)}' preserveAspectRatio='none'><path fill='${col}' d='M${top.join('L')}L${bot.reverse().join('L')}Z'/></svg>`); };
  /* a loopy line: one stroke, a row of little loops like a handwritten "eee" */
  const loopy = (col, w, h, fs, sd) => { const sw = Math.max(1.4, fs * .085), by = (h - sw) / 2 - .5, n = Math.max(2, Math.round(w / (h * 1.7))), mg = sw, a = (w - 2 * mg) / (2 * Math.PI * n), bx = a * 1.75, N = n * 26, pts = [];
    for (let i = 0; i <= N; i++) { const th = Math.PI + i / N * n * 2 * Math.PI, wob = 1 + .08 * Math.sin(i / N * n * 2.3 + sd); pts.push(f(mg + a * (th - Math.PI) - bx * Math.sin(th)) + ' ' + f(h / 2 - by * wob * Math.cos(th))); }
    return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${f(w)} ${f(h)}' preserveAspectRatio='none'><path fill='none' stroke='${col}' stroke-width='${f(sw)}' stroke-linecap='round' stroke-linejoin='round' d='M${pts.join('L')}'/></svg>`); };
  const lum = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return (.299 * m[0] + .587 * m[1] + .114 * m[2]) / 255; };
  let gi = 0;
  const paint = () => { document.querySelectorAll(SEL).forEach(el => { const rs = el.getClientRects(); let w = 0; for (const r of rs) w = Math.max(w, r.width); if (w < 8) return;
      if (!el._sq) { const par = el.closest('p') || el.parentElement, all = par ? [...par.querySelectorAll(SEL)] : [el], i = Math.max(0, all.indexOf(el)), base = par ? (par.textContent.length * 7) % 5 : 0;
        el._sq = { i, base, k: KINDS[(base + i) % KINDS.length], loop: (gi++ % 5) === 2, sd: 1 + i * 2.7 + base * 1.3 }; }
      const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, pal = lum(cs.color) > .6 ? ON_DARK : ON_LIGHT, q = el._sq, col = pal[(q.base + q.i * 2) % pal.length], key = Math.round(w) + '|' + Math.round(fs) + '|' + col;
      if (el._sqk === key) return; el._sqk = key;
      const h = q.loop ? fs * .6 : fs * (.36 + q.k.w * .035);
      el.style.setProperty('background', `${q.loop ? loopy(col, w, h, fs, q.sd) : wavy(q.k, col, w, h, fs, q.sd)} no-repeat 0 100% / ${f(w)}px ${f(h)}px`, 'important');   /* drawn at its true size: a phrase that wraps onto a second, shorter line shows the start of the same line there, never a squeezed copy */
      el.style.setProperty('padding-bottom', q.loop ? '.36em' : '.22em'); el.style.setProperty('-webkit-box-decoration-break', 'clone'); el.style.setProperty('box-decoration-break', 'clone'); }); };
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(paint, 80); };
  paint(); addEventListener('load', paint); addEventListener('resize', soon); if (document.fonts) document.fonts.ready.then(paint);
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
})();
