/* hand-drawn rules: the thin lines between publications are drawn with a pen, each one a little different (gently wavering, thicker and thinner, a soft start and end) */
(() => {
  const BOT = '.pubs li, .r-list li', TOP = '.pubs, .r-year', SEL = BOT + ', ' + TOP, NS = 'http://www.w3.org/2000/svg';
  const css = document.createElement('style');
  css.textContent = '.pubs li,.r-list li{border-bottom:0 !important;position:relative}.pubs,.r-year{border-top:0 !important;position:relative}.ml-rule{padding:0 !important;margin:0 !important;position:absolute;left:0;bottom:-4px;width:100%;height:8px;pointer-events:none;overflow:visible;display:block}.ml-rule.top{bottom:auto;top:-4px}';
  document.head.append(css);
  const draw = (li, k) => {
    let n = k * 7919 + 13; const R = () => (n = (n * 16807) % 2147483647) / 2147483647;
    const w = li.offsetWidth; if (!w) return; let s = li.querySelector(':scope > .ml-rule');
    if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', li.matches(TOP) ? 'ml-rule top' : 'ml-rule'); s.setAttribute('aria-hidden', 'true'); li.append(s); }
    if (s.dataset.w == w) return; s.dataset.w = w; s.setAttribute('viewBox', `0 -4 ${w} 8`); s.setAttribute('preserveAspectRatio', 'none');
    const m = Math.max(8, Math.round(w / 14)), p1 = R() * 6.3, p2 = R() * 6.3, f1 = 1 + R() * 1.5, f2 = 3 + R() * 3, sag = (R() - .5) * 1.4, top = [], bot = [];
    for (let i = 0; i <= m; i++) { const t = i / m, x = t * w, y = sag * Math.sin(Math.PI * t) + .45 * Math.sin(t * 6.283 * f1 + p1) + .15 * Math.sin(t * 6.283 * f2 + p2);   /* a steady hand: only a gentle waver */
      const th = (1.15 + .12 * Math.sin(t * 6.283 * (f1 + .7) + p2)) * Math.min(1, t / .015 + .7, (1 - t) / .02 + .65);   /* an even pen: only a touch of pressure change */   /* pressure: lighter at the ends */
      top.push([x, y - th / 2]); bot.push([x, y + th / 2]); }
    const pts = top.concat(bot.reverse());
    s.innerHTML = `<path fill="#2c5494" fill-opacity=".55" d="M${pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(2)).join('L')}Z"/>`; };
  const all = () => document.querySelectorAll(SEL).forEach(draw);
  const ro = new ResizeObserver(es => es.forEach(e => { const lis = [...document.querySelectorAll(SEL)]; draw(e.target, lis.indexOf(e.target)); }));
  const watch = () => document.querySelectorAll(SEL).forEach((li, k) => { if (!li.dataset.mlr) { li.dataset.mlr = 1; ro.observe(li); } draw(li, k); });
  watch(); addEventListener('load', watch); new MutationObserver(() => { clearTimeout(watch.t); watch.t = setTimeout(watch, 150); }).observe(document.body, { childList: true, subtree: true });
})();
