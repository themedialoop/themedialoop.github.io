/* research and publication lists: each paper is a strip of hand-cut paper running from edge to edge of the screen, in its brand colour
   (blue, gold, orange, pink, purple, round again), cream words on it (blue on gold). Hovered, the strip of paper tips a little.
   The top and bottom of each strip are snipped by hand: a little uneven, never straight. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
html body .pubs,html body .r-year{border-top:0 !important}
html body .ml-rule{display:none !important}
html body .pubs li,html body .r-list li{border-bottom:0 !important;margin-bottom:10px}
html body .pubs li > a,html body .r-list li > a{position:relative;isolation:isolate}
html body .pubs li > a::before,html body .r-list li > a::before{content:"" !important;display:block !important;position:absolute !important;top:0 !important;bottom:0 !important;left:-100vw !important;right:-100vw !important;z-index:-1 !important;
  opacity:1 !important;background:var(--hl,#2c5494) !important;background-image:none !important;clip-path:var(--cut,none);transition:background-color .3s !important}
html body .pubs li > a,html body .pubs li > a *,html body .r-list li > a,html body .r-list li > a *{color:#f2eedd !important}
html body .pubs li > a.hl-gold,html body .pubs li > a.hl-gold *,html body .r-list li > a.hl-gold,html body .r-list li > a.hl-gold *{color:#2c5494 !important}
html body .pubs li > a .ttl-main,html body .r-list li > a .r-tm{background-size:0 0 !important}
html body .pubs li > a::before,html body .r-list li > a::before{rotate:var(--rest,0deg);transform-origin:50% 50%}   /* each strip laid down a touch askew */
html body .pubs li > a,html body .r-list li > a{transition:rotate .5s cubic-bezier(.3,1.5,.5,1),padding .35s ease !important;transform-origin:50% 50%}
html body .pubs li > a[href]:is(:hover,:focus-visible),html body .r-list li > a[href]:is(:hover,:focus-visible){rotate:var(--tilt,-.7deg)}   /* hovered, the strip tips a little, its words with it */
@media (prefers-reduced-motion:reduce){html body .pubs li > a,html body .r-list li > a{rotate:none !important}}
html body .r-list li > a::before{left:-24px !important}   /* (on the research page the years sit in the left column, so the strips start just before the words) */
html,body{overflow-x:clip}`;
  document.head.append(css);
  const P = ['#2c5494', '#e7aa4d', '#e0773a', '#d8708e', '#9b6aa6'];
  const cut = () => [...document.querySelectorAll('.pubs li > a, .r-list li > a')].forEach((a, i) => {
    if (!a.style.getPropertyValue('--hl')) { const c = P[i % P.length]; a.style.setProperty('--hl', c); if (c === '#e7aa4d') a.classList.add('hl-gold'); }
    if (a.dataset.cut) return; a.dataset.cut = 1;
    const r = () => Math.random(), W = a.closest('.pubs') ? 1.45 : 1, edge = (y0, y1) => {   /* (the home page's list cut a little more freely) */   /* one edge, cut by hand like Matisse: long scissor strokes, each a little off line, so it is never quite straight; no nicks */
      const o = []; let u = 0, d = 0; while (u < 1) { d = d * .55 + (r() - .5) * 5.75 * W;   /* (15% more wobble) */ o.push([u, Math.max(0, y0 + (y1 - y0) * u + d)]); u += (.07 + r() * .12) / W; }
      o.push([1, Math.max(0, y1 + d * .5)]); return o; };
    const top = edge(2 + r() * 5.75, 2 + r() * 5.75).map(([u, y]) => `${(u * 100).toFixed(2)}% ${y.toFixed(1)}px`), bot = edge(2 + r() * 5.75, 2 + r() * 5.75).reverse().map(([u, y]) => `${(u * 100).toFixed(2)}% calc(100% - ${y.toFixed(1)}px)`);
    const sg = r() < .5 ? -1 : 1; a.style.setProperty('--rest', (sg * (.15 + r() * .3)).toFixed(2) + 'deg'); a.style.setProperty('--tilt', (sg * (.45 + r() * .5)).toFixed(2) + 'deg');   /* it tips further the way it already leans */
    if (a.closest('.r-list')) {   /* on the research page the strip's left end shows too: cut by hand like the rest, its corners snipped off */
      for (const E of [top, bot]) for (let k = E.length - 1; k >= 0; k--) { const u = parseFloat(E[k]); if (u > 0 && u < 1.2) E.splice(k, 1); }   /* no snip right at the corner */
      const yT = parseFloat(top[0].split(' ')[1]), yB = parseFloat(bot.at(-1).split('- ')[1]), c1 = 4 + r() * 6, c2 = 4 + r() * 6, l1 = r() * 4, l2 = r() * 4, side = [];
      top[0] = `${(l1 + c1).toFixed(1)}px ${yT.toFixed(1)}px`; top.unshift(`${l1.toFixed(1)}px ${(yT + c1).toFixed(1)}px`);
      bot[bot.length - 1] = `${(l2 + c2).toFixed(1)}px calc(100% - ${yB.toFixed(1)}px)`; bot.push(`${l2.toFixed(1)}px calc(100% - ${(yB + c2).toFixed(1)}px)`);
      for (let k = 2; k >= 1; k--) side.push(`${(l1 + (l2 - l1) * k / 3 + (r() - .5) * 3).toFixed(1)}px ${(k / 3 * 100).toFixed(1)}%`);
      bot.push(...side); }
    a.style.setProperty('--cut', `polygon(${top.concat(bot).join(',')})`); });
  cut(); addEventListener('load', cut); new MutationObserver(cut).observe(document.body, { childList: true, subtree: true });
})();
