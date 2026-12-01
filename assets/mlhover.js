/* cards that tip or lift on hover: once the pointer is on one, its hover reach grows a little past its edges, so the card moving
   under the pointer can never flick the hover off and on again (the glitch at the edges). At rest the reach is the card itself. */
(() => {
  const SEL = '.card, .ev, .apply, .mm-c, .fav-p, .al, a.more, #contact .mail, .p-topics li, .pubs li > a, .r-list li > a, .res, .p-links a, .cf button';
  const css = document.createElement('style');
  css.textContent = '.ml-reach{position:absolute;inset:0;pointer-events:none;z-index:-1;background:none !important;border:0 !important}'
    + ':hover > .ml-reach{inset:-18px;pointer-events:auto}'
    + '@media (hover:none){.ml-reach{display:none}}';
  document.head.append(css);
  const add = el => { if (el.querySelector(':scope > .ml-reach')) return; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const s = document.createElement('span'); s.className = 'ml-reach'; s.setAttribute('aria-hidden', 'true'); el.append(s); };
  const scan = () => document.querySelectorAll(SEL).forEach(add);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', scan); else scan();
  addEventListener('load', scan); setTimeout(scan, 2500);
})();
