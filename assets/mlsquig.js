/* the squiggles under words, drawn as if by hand with a pen, like the medialoop wordmark: each one its own line, uneven in its humps and its
   weight. Within one paragraph no two squiggles share a colour, a thickness or a wave. */
(() => {
  const SEL = '.wv, .st-wv, .sq', COLS = ['#e0773a', '#2a8c8c', '#d8708e', '#9b6aa6', '#e0503c', '#e7aa4d'];
  const KINDS = [ { w: 3, amp: 3, n: 4, lean: .0 }, { w: 4, amp: 3.6, n: 3, lean: .35 }, { w: 2.8, amp: 2.4, n: 5, lean: -.25 }, { w: 3.2, amp: 3.2, n: 3, lean: .15 } ];
  let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  /* one tile of hand-drawn line: a run of humps, each a little different, the pen pressing harder in places (drawn as a filled shape) */
  const tile = (k, col) => { const W = 80, H = 14, m = H / 2, n = k.n, top = [], bot = [];
    for (let i = 0; i <= 64; i++) { const u = i / 64, x = u * W, ph = u * n * Math.PI * 2, a = k.amp * (.8 + .35 * Math.sin(u * Math.PI * 2 * 2 + seed % 5)) , y = m + Math.sin(ph + k.lean * Math.sin(ph)) * a,
        th = k.w * (.75 + .45 * Math.abs(Math.sin(u * Math.PI * 3 + 1)));   /* the pen pressing and lifting, seamless from tile to tile */ top.push([x, y - th / 2]); bot.push([x, y + th / 2]); }
    const d = 'M' + top.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'L' + bot.reverse().map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z';
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path fill='${col}' d='${d}'/></svg>`)}")`; };
  const done = new WeakSet();
  const paint = () => { document.querySelectorAll(SEL).forEach(el => { if (done.has(el)) return; const par = el.closest('p') || el.parentElement; if (!par) return;
      const all = [...par.querySelectorAll(SEL)], i = all.indexOf(el), base = (par.textContent.length * 7) % COLS.length;
      const col = COLS[(base + i * 2) % COLS.length], k = KINDS[(base + i) % KINDS.length]; seed = 11 + i * 97 + base * 13;
      el.style.setProperty('background', `${tile(k, col)} repeat-x 0 100% / ${(3 + i * .4).toFixed(2)}em ${(.36 + k.w * .035).toFixed(2)}em`, 'important');
      el.style.setProperty('padding-bottom', '.22em'); el.style.setProperty('-webkit-box-decoration-break', 'clone'); el.style.setProperty('box-decoration-break', 'clone'); done.add(el); }); };
  paint(); addEventListener('load', paint); let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(paint, 80); }).observe(document.body, { childList: true, subtree: true });
})();
