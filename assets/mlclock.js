/* one clock for every moving pattern on the site. It runs at one steady pace (it used to run faster while the page was scrolled, which
   showed as patterns lurching). mlTime() gives its seconds, mlBoost() its pace (always 1). */
(() => { let lastT = performance.now(), clock = 0, on = !document.hidden;
  const tick = now => { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; clock += dt; if (on) requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { const v = !document.hidden; if (v && !on) { on = true; lastT = performance.now(); requestAnimationFrame(tick); } else on = v; });
  requestAnimationFrame(tick); window.mlBoost = () => 1; window.mlTime = () => clock; })();
