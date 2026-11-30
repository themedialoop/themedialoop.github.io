/* one clock for every moving pattern on the site: it runs at its own pace, and runs faster while the page is being scrolled
   (up to about four times as fast), easing back to normal when the scrolling stops. mlTime() gives its seconds, mlBoost() its pace. */
(() => { let lastY = scrollY, lastT = performance.now(), boost = 1, clock = 0;
  const tick = now => { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; const dy = Math.abs(scrollY - lastY); lastY = scrollY;
    const target = 1 + Math.min(3, (dt ? dy / dt : 0) / 400); boost += (target - boost) * (target > boost ? .2 : .04); clock += dt * boost; requestAnimationFrame(tick); };
  requestAnimationFrame(tick); window.mlBoost = () => boost; window.mlTime = () => clock; })();
