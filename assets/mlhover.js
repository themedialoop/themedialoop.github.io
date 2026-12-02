/* Steady hovers for cards that tip or lift.
   A card that moves on hover can slide its edge out from under a resting pointer: the hover drops, the card falls back under
   the pointer, the hover returns, and it shakes. Here every card hover style is also given to a class, .ml-hov, which is held
   while the pointer stays within a small margin round the card (wherever the card has moved to), and only let go once the
   pointer is clearly away. So the browser's own hover may flicker at the edge, but what you see never does. */
(() => {
  const SEL = '.card, .ev, .apply, .mm-c, .fav-p, .al, a.more, a.mail, .p-topics li, .pubs li > a, .r-list li > a, .res, .p-links a, .cf button, .ab-pill summary';
  const PAD = 16, done = new WeakSet();
  const split = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
  const copy = list => { for (let i = 0; i < list.cssRules.length; i++) { const r = list.cssRules[i]; if (done.has(r)) continue; done.add(r);
      if (r.cssRules && !r.selectorText) { copy(r); continue; } const s = r.selectorText; if (!s || !s.includes(':hover') || !r.style) continue;
      const parts = split(s).filter(p => p.includes(':hover')).map(p => p.replace(/:hover/g, '.ml-hov')); if (!parts.length) continue;
      try { list.insertRule(`${parts.join(',')}{${r.style.cssText}}`, i + 1); done.add(list.cssRules[i + 1]); i++; } catch (e) {} } };
  const copyAll = () => { for (const sh of document.styleSheets) { try { copy(sh); } catch (e) {} } };
  if (document.readyState === 'complete') copyAll(); else addEventListener('load', copyAll); setTimeout(copyAll, 3000);   /* (after the no-flash pass has trimmed the card rules) */
  if (!matchMedia('(hover: hover)').matches) return;
  const held = new Set(); let px = -1e4, py = -1e4, raf = 0;
  const check = () => { raf = 0; for (const el of held) { const r = el.getBoundingClientRect(); if (!el.isConnected || px < r.left - PAD || px > r.right + PAD || py < r.top - PAD || py > r.bottom + PAD) { el.classList.remove('ml-hov'); held.delete(el); } } };
  const soon = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('pointerover', e => { if (e.pointerType && e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest(SEL); if (el && !held.has(el)) { el.classList.add('ml-hov'); held.add(el); } soon(); }, { passive: true });
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (held.size) soon(); }, { passive: true });
  addEventListener('scroll', soon, { passive: true, capture: true });
  document.documentElement.addEventListener('pointerleave', () => { px = py = -1e4; soon(); });
})();
