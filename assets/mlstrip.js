/* research and publication lists: each paper is a strip of hand-cut paper running from edge to edge of the screen, in its brand colour
   (blue, gold, orange, pink, purple, round again), cream words on it (blue on gold). Hovered, the strip turns cream with blue words.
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
html body .pubs li > a[href]:is(:hover,:focus-visible)::before,html body .r-list li > a[href]:is(:hover,:focus-visible)::before{background:#f2eedd !important}
html body .pubs li > a[href]:is(:hover,:focus-visible),html body .pubs li > a[href]:is(:hover,:focus-visible) *,
html body .r-list li > a[href]:is(:hover,:focus-visible),html body .r-list li > a[href]:is(:hover,:focus-visible) *{color:#2c5494 !important}
html body .r-list li > a::before{left:-24px !important}   /* (on the research page the years sit in the left column, so the strips start just before the words) */
html,body{overflow-x:clip}`;
  document.head.append(css);
  const P = ['#2c5494', '#e7aa4d', '#e0773a', '#d8708e', '#9b6aa6'];
  const cut = () => [...document.querySelectorAll('.pubs li > a, .r-list li > a')].forEach((a, i) => {
    if (!a.style.getPropertyValue('--hl')) { const c = P[i % P.length]; a.style.setProperty('--hl', c); if (c === '#e7aa4d') a.classList.add('hl-gold'); }
    if (a.dataset.cut) return; a.dataset.cut = 1;
    const n = 26, r = () => Math.random(), top = [], bot = [], t0 = r() * 3, t1 = r() * 3, b0 = r() * 3, b1 = r() * 3;   /* each edge leans a touch, and wavers as the scissors go */
    for (let k = 0; k <= n; k++) { const u = k / n; top.push(`${(u * 100).toFixed(2)}% ${(t0 + (t1 - t0) * u + r() * 1.6).toFixed(1)}px`); bot.push(`${((1 - u) * 100).toFixed(2)}% calc(100% - ${(b1 + (b0 - b1) * u + r() * 1.6).toFixed(1)}px)`); }
    a.style.setProperty('--cut', `polygon(${top.concat(bot).join(',')})`); });
  cut(); addEventListener('load', cut); new MutationObserver(cut).observe(document.body, { childList: true, subtree: true });
})();
