/* cards keep their colours on hover: only the tilt moves. Every hover rule for a card (people, events, apply, resources) has its colour, background,
   border and shadow changes taken out, so a card that slips in and out of hover at its edge can never flash */
(() => { const CARD = /\.(card|ev|apply|res|st-lede|mm-c)(?![\w-])/, HOV = /:(hover|focus-visible|active)/,
    STRIP = ['background', 'background-color', 'background-image', 'color', 'box-shadow', 'border-color', 'outline-color', 'opacity', '--ml-edge', '--dl', '--ring', '-webkit-text-fill-color', 'fill'];
  const walk = rules => { for (const r of rules) { if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; } const s = r.selectorText; if (!s || !r.style) continue;
      const top = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { top.push(cur); cur = ''; } else cur += ch; } top.push(cur);   /* split only at top-level commas */
      if (!top.every(p => HOV.test(p) && CARD.test(p.split(/:(?:is\()?:?(?:hover|focus-visible|active)/)[0]))) continue;   /* (a rule shared with non-card links is left alone; .res-intro or .ev-when are not cards) */
      for (const p of STRIP) r.style.removeProperty(p); } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) {} } })();
