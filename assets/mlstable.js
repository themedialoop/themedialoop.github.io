/* keeps the page steady.
   On a phone the browser's bars slide in and out as you scroll and a pinch zooms the picture; both change the window's reported size, and every
   script that listens would re-lay its piece of the page out mid-scroll (the "ticks"). So on touch screens the page is given steady numbers
   (the width of the layout, the height of the screen with the bars showing) and is told about a resize only when the width really changes.
   When the width does change (a browser zoom, a window resize, a turned phone), the home page is laid out afresh. */
(() => { const de = document.documentElement, touch = matchMedia('(pointer: coarse)').matches && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  let w0 = de.clientWidth || innerWidth, sh = 0;
  if (touch) { try {
      const find = k => { for (let o = window; o; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d) return d; } return null; };   /* (wherever the browser keeps it: on the window itself or further up) */
      const dH = find('innerHeight'), dW = find('innerWidth'), oH = () => dH && dH.get ? dH.get.call(window) : 0, oW = () => dW && dW.get ? dW.get.call(window) : 0;
      const probe = () => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; (document.body || de).appendChild(d); const v = d.offsetHeight; d.remove(); if (v > 100) sh = v; };
      { probe(); document.addEventListener('DOMContentLoaded', probe);
        Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => sh || oH() || de.clientHeight }); Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => de.clientWidth || oW() });
        let wl = de.clientWidth; addEventListener('resize', e => { const w = de.clientWidth; if (Math.abs(w - wl) < 2) e.stopImmediatePropagation(); else { wl = w; probe(); } }, true); }   /* (first in line: a height-only resize goes no further) */
    } catch (e) {} }
  /* the height of the screen, the same number whether the browser's bars are showing or tucked away (on a phone the live height flips as they slide) */
  window.mlVH = () => touch && sh ? sh : Math.max(innerHeight, de.clientHeight);
  /* armed only once the page has settled at its real width (never during loading, and never twice in a row) */
  let t = 0, armed = false; const arm = () => setTimeout(() => { w0 = de.clientWidth; armed = true; }, 1200); if (document.readyState === 'complete') arm(); else addEventListener('load', arm);
  addEventListener('resize', () => { if (!armed) return; clearTimeout(t); t = setTimeout(() => { const w = de.clientWidth; if (Math.abs(w - w0) <= 40) return; w0 = w; if (!document.querySelector('#home .mo')) return;
      let last = 0; try { last = +sessionStorage.getItem('ml-relaid') || 0; } catch (e) {} if (Date.now() - last < 4000) return; try { sessionStorage.setItem('ml-relaid', Date.now()); } catch (e) {} location.reload(); }, 380); });
})();
/* is the page being scrolled right now? and a clock that stands still while it is, so a background that rests during a scroll carries on
   afterwards exactly where it was */
(() => { let on = false, t0 = 0, paused = 0, timer = 0;
  addEventListener('scroll', () => { if (!on) { on = true; t0 = performance.now(); } clearTimeout(timer); timer = setTimeout(() => { on = false; paused += performance.now() - t0; }, 160); }, { passive: true, capture: true });
  window.mlScrolling = () => on; window.mlVNow = now => now - paused - (on ? Math.max(0, now - t0) : 0); })();
