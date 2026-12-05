/* medialoop's opening screen. Three objects — the dot, Netsch's sliced octagon and the BSB floor plan — fly out from the logo forever,
   with the description floating on a blue sheet beneath it. mlOpen(el, { land, hooks }) builds it inside el; with land, it first plays
   the blue landing: the round gold dot swoops up over the logo into the i, the blue breaks into dots, and the page bursts out. */
window.mlOpen = async (pg, opts = {}) => { const LAND = !!opts.land, hooks = opts.hooks || {};
/* ============================================================================================
   Ten opening screens for medialoop. Three objects only — the dot, Netsch's sliced octagon,
   and the BSB floor plan — combined ten ways. ?v=1..10, add &clean to hide the switcher.
   ============================================================================================ */
const V = 2;

const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), NS = 'http://www.w3.org/2000/svg'; art.setAttribute('aria-hidden', 'true'); art.setAttribute('class', 'mo-art'); pg.append(art);
const W = pg.clientWidth, H = pg.clientHeight, S = Math.min(W, H), M = W < 700;
art.setAttribute('viewBox', `0 0 ${W} ${H}`);
const C = { blue: '#2c5494', gold: '#e7aa4d', orange: '#e0773a', pink: '#d8708e', purple: '#9b6aa6', teal: '#2a8c8c', cream: '#f2eedd', navy: '#2c5494', red: '#e0503c' };
let sd = 1000 + V * 77; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, J = a => (R() - .5) * 2 * a, pick = a => a[Math.floor(R() * a.length)];
const TAU = Math.PI * 2;

/* ---------- geometry ---------- */
const clip = (p, nx, ny, c) => { const o = []; for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], a = nx * A[0] + ny * A[1] - c, b = nx * B[0] + ny * B[1] - c; if (a <= 0) o.push(A); if ((a < 0) !== (b < 0) && a !== b) { const t = a / (a - b); o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } } return o; };
const split = (p, nx, ny, c, g) => [clip(p, nx, ny, c - g / 2), clip(p, -nx, -ny, -(c + g / 2))];
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };
const cent = p => { let x = 0, y = 0, s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; } return s ? [x / (3 * s), y / (3 * s)] : p[0]; };
const xf = (p, x, y, s = 1, r = 0) => { const c = Math.cos(r), n = Math.sin(r); return p.map(([u, v]) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s]); };
const octPoly = (R0) => [...Array(8)].map((_, k) => [Math.cos(Math.PI / 8 + k * Math.PI / 4) * R0, Math.sin(Math.PI / 8 + k * Math.PI / 4) * R0]);

/* ---------- drawing ---------- */
const el = (tag, at, parent = art) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); parent.append(e); return e; };
/* a path cut by hand: corners a touch off, long edges bowing very slightly */
const cutD = (p, j = 1.2) => { let d = ''; const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; d += (i ? 'L' : 'M') + (a[0] + J(j)).toFixed(1) + ' ' + (a[1] + J(j)).toFixed(1);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 70) { const t = .4 + R() * .2, w = J(j * 1.1); d += 'L' + (a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * w).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * w).toFixed(1); } } return d + 'Z'; };
const shape = (p, fill, j, extra = {}) => p.length >= 3 ? el('path', { d: cutD(p, j == null ? Math.min(1.4, Math.sqrt(area(p)) * .02) : j), fill, ...extra }) : null;
const blobD = (x, y, r, rot = R() * TAU, wob = .025) => { const q = [R() * TAU, R() * TAU, R() * TAU]; let d = ''; for (let k = 0; k < 64; k++) { const a = k / 64 * TAU, m = 1 + wob * Math.sin(2 * a + q[0]) + wob * .6 * Math.sin(3 * a + q[1]) + wob * .3 * Math.sin(5 * a + q[2]); d += (k ? 'L' : 'M') + (x + Math.cos(a + rot) * r * m).toFixed(1) + ' ' + (y + Math.sin(a + rot) * r * m).toFixed(1); } return d + 'Z'; };
const dot = (x, y, r, fill, extra = {}) => el('path', { d: blobD(x, y, r), fill, ...extra });
const ringDot = (x, y, r, fill) => el('path', { d: blobD(x, y, r) + (window.mlHoleSVG ? ' ' + mlHoleSVG(Math.floor(R() * 3), r, x, y) : ''), fill, 'fill-rule': 'evenodd' });
const line = (pts, stroke, w = 1, op = 1, extra = {}) => el('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), fill: 'none', stroke, 'stroke-width': w, opacity: op, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });
const handLine = (a, b, n = 6, j = .8) => [...Array(n + 1)].map((_, k) => [a[0] + (b[0] - a[0]) * k / n + (k % n ? J(j) : 0), a[1] + (b[1] - a[1]) * k / n + (k % n ? J(j) : 0)]);

/* ---------- the sliced octagon, Netsch's way and three others; pieces centred on 0,0 ---------- */
function octSlices(R0, style = 'netsch', g = Math.max(2.4, R0 * .055)) {
  if (style !== 'whole') style = 'netsch';   /* only Netsch's own cut: the wedge, cross and band slicings don't belong */
  const o = octPoly(R0), a = R0 * Math.cos(Math.PI / 8), S2 = Math.SQRT1_2, out = [];
  if (style === 'netsch') { let inner = o; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const [inn, cor] = split(inner, sx * S2, sy * S2, a * S2, g); out.push({ p: cor, role: 'corner' }); inner = inn; }
    const h = a * .5; for (const [nx, ny] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const [inn, tri] = split(inner, nx, ny, h, g); out.push({ p: tri, role: 'tri' }); inner = inn; }
    out.push({ p: inner, role: 'square', dot: h - g * 1.3 }); return out; }
  if (style === 'star') { let ps = [o]; for (const t of [0, .25, .5, .75]) { const nx = Math.cos(t * Math.PI), ny = Math.sin(t * Math.PI); ps = ps.flatMap(p => split(p, nx, ny, 0, g)); } return ps.filter(p => p.length > 2).map(p => ({ p, role: 'wedge' })); }
  if (style === 'x') { let ps = [o]; for (const t of [.25, .75]) { const nx = Math.cos(t * Math.PI), ny = Math.sin(t * Math.PI); ps = ps.flatMap(p => split(p, nx, ny, 0, g)); } return ps.filter(p => p.length > 2).map(p => ({ p, role: 'quarter' })); }
  if (style === 'bands') { let ps = [o]; const th = Math.PI / 4; for (const c of [-.5, 0, .5]) ps = ps.flatMap(p => split(p, Math.cos(th), Math.sin(th), c * a, g)); return ps.filter(p => p.length > 2).map(p => ({ p, role: 'band' })); }
  return [{ p: o, role: 'whole' }];
}
function drawOct(x, y, R0, rot, style, colors, opt = {}) {
  const ps = octSlices(R0, style, opt.g); ps.forEach((s, i) => { const col = typeof colors === 'function' ? colors(s, i) : colors[i % colors.length]; if (!col) return;
    const P = xf(s.p, x, y, 1, rot); if (s.dot && opt.dot !== false) { const pth = shape(P, col); const dc = opt.dotColor || col; if (pth) { const hole = blobD(x, y, s.dot); pth.setAttribute('d', pth.getAttribute('d') + ' ' + hole); pth.setAttribute('fill-rule', 'evenodd'); } dot(x, y, s.dot - (opt.g || Math.max(2.4, R0 * .055)) * 1.1, dc); }
    else shape(P, col); }); return ps; }

/* ---------- the BSB floor plan (the same plan the site uses) ---------- */
let F = null, IDOT_PTS = null;
function planTiles(s, ox, oy, each) {   /* lay the plan, scaled by s, from ox,oy, over the whole screen; each(poly, centroid, i) */
  const TW = F.w * s, TH = F.h * s; let i = 0;
  for (let ty = Math.floor((-oy) / TH) - 1; ty * TH + oy < H + TH; ty++) for (let tx = Math.floor((-ox) / TW) - 1; tx * TW + ox < W + TW; tx++)
    for (const p0 of F.s) { const p = p0.map(([x, y]) => [x * s + tx * TW + ox, y * s + ty * TH + oy]), c = cent(p); if (c[0] < -80 || c[0] > W + 80 || c[1] < -80 || c[1] > H + 80) { i++; continue; } each(p, c, i++); } }
let PL = [];   /* a small library of whole plan pieces, centred and sized 1 */
const hull = P => { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
const planLib = () => { const ps = F.s.map(p => ({ p, a: area(p) })).filter(({ p, a }) => p.length <= 12 && a / area(hull(p)) > .86).sort((a, b) => b.a - a.a).slice(0, 60); PL = ps.map(({ p, a }) => { const c = cent(p), k = 1 / Math.sqrt(a); return p.map(([x, y]) => [(x - c[0]) * k, (y - c[1]) * k]); }); };
const inrad = p => Math.sqrt(area(p)) * .42;

/* ---------- the masthead ---------- */
const LW = M ? Math.min(W * .8, 420) : Math.min(W * .4, 600), MH = LW * 1185 / 4278;
let LX = (W - LW) / 2, LY = H / 2 - MH * .62, TAGF = 12;
const WORDS = [['cozy', C.orange], ['dandy', C.pink], ['homey', C.gold], ['zippy', C.purple], ['tangy', C.orange], ['nifty', C.teal]];   /* (gezellig left out: too long, it pushed the line about) */
async function masthead(ink = C.blue, dotc = C.gold, words = WORDS, y = LY) {
  LY = y; const svg = (await (await fetch('assets/medialoop-wordmark.svg?v=3')).text()).replace('#2c5494', ink).replace('#e7aa4d', dotc);
  const m = document.createElement('div'); m.className = 'mo-mast'; m.style.cssText = `left:${LX}px;top:${LY}px;width:${LW}px`; m.innerHTML = svg; pg.append(m);
  const t = document.createElement('div'); t.className = 'mo-tag'; t.style.color = ink; t.innerHTML = 'a <span class="w">homey</span> communication' + (innerWidth < 700 ? '<br>' : ' ') + 'research collective'; if (innerWidth < 700) t.style.lineHeight = '1.18';   /* on a phone, two lines, so the words can be twice the size */ m.append(t); const w0 = t.querySelector('.w');
  const fitW = () => { if (!LAND || w0.dataset.done) { w0.style.width = 'auto'; return; } const ms = w0.cloneNode(false); ms.style.cssText = 'position:absolute;visibility:hidden;width:auto;margin:0'; t.append(ms); let mxw = 0; for (const [wd] of words) { ms.textContent = wd; mxw = Math.max(mxw, ms.getBoundingClientRect().width); } ms.remove(); w0.style.width = Math.ceil(mxw + 1) + 'px'; w0.style.textAlign = 'center'; };   /* measured on a hidden copy, so the word itself is never touched */   /* the word sits in a box as wide as the widest word, so the line never shifts */
  fitW();
  const span = LW * (innerWidth < 700 ? .6 : .765); let lo = 6, hi = 40;   /* (on a phone it runs on to just before the p, so it stays readable) */ for (let i = 0; i < 16; i++) { const md = (lo + hi) / 2; t.style.fontSize = md + 'px'; if (t.offsetWidth > span) hi = md; else lo = md; }   /* the tag line runs from the m to the first o of loop */
  TAGF = lo; t.style.fontSize = lo + 'px'; fitW(); document.fonts && document.fonts.ready.then(fitW); t.style.left = (LW * .012) + 'px'; t.style.top = (MH * .86) + 'px';
  const w = t.querySelector('.w'); let k = 0; const set = () => { w.textContent = words[k][0]; w.style.color = words[k][1]; }; set();
  w.textContent = 'cozy'; w.style.color = 'inherit'; w.style.width = 'auto'; w.style.fontWeight = 'inherit'; w0.dataset.done = 1;   /* a cozy communication research collective: plain, no changing word */   /* on the page it simply says cozy; the words turn only on the blue landing */
}
/* the logo's quiet zone: a rounded box round the wordmark and tag line */
let CARD = null, NOTE = null;   /* room kept for the description card that will sit under the logo */
const cardSpace = () => { const cw = M ? W - 36 : Math.min(720, W * .54), ch = M ? 470 : 360, gap = M ? 28 : 34, tl = (M && innerWidth < 700) ? MH * .3 : 0; LY = H / 2 - (MH * 1.08 + tl) / 2; CARD = { x: (W - cw) / 2, y: Math.max(LY + MH * 1.08 + tl + gap, H * .6) + (window.mlPinH = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.round(H * 1.6)), w: cw, h: ch }; };   /* the logo and tag line in the middle of the first screen; the card waits just below it and comes up as you scroll */   /* (room for the tag line's second line on a phone) */
const inCard = (x, y, r, pad = 20) => CARD && Math.hypot(Math.max(CARD.x - pad - x, 0, x - CARD.x - CARD.w - pad), Math.max(CARD.y - pad - y, 0, y - CARD.y - CARD.h - pad)) < r + 8;
const zone = (x, y, r = 0, pad = 22) => { if (inCard(x, y, r)) return true; const x0 = LX - pad, x1 = LX + LW + pad, y0 = LY - pad, y1 = LY + MH * .86 + TAGF * 1.25 + pad, dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1); return Math.hypot(dx, dy) < r + 10; };
const occ = [], free = (x, y, r, g = 4) => !zone(x, y, r) && !occ.some(([a, b, c]) => Math.hypot(x - a, y - b) < r + c + g), take = (x, y, r) => occ.push([x, y, r]);
const LC = () => [LX + LW / 2, LY + MH * .55];   /* the optical centre of the masthead */
const IDOTPOS = () => [LX + LW * .497, LY + MH * .3];
const MIX = () => { const u = R(); return u < .6 ? C.blue : u < .82 ? C.gold : pick([C.pink, C.orange, C.teal, C.purple]); };   /* mostly blue, then gold, a sprinkle of the rest */
const bg = c => { pg.style.setProperty('--bg', c); };

const twinkle = (share = .4) => [...art.querySelectorAll('path')].forEach(p => { if (R() > share) return; const b = p.getBBox(); if (b.width > S * .09) return; p.classList.add('tw'); p.style.setProperty('--d', (2.4 + R() * 3.2).toFixed(2) + 's'); p.style.setProperty('--l', (-R() * 6).toFixed(2) + 's'); });
/* ---------- the blue landing: tag line, a gold dot with an arrow; the dot flies up into the i of medialoop, the blue gathers into
   it, and on landing the page bursts out round the logo ---------- */
let BANG = null, SHAPES = null;
async function landing() {
  /* blue screen: the cream logo without its i-dot, the tag line under it, the gold dot with an arrow at the foot. The dot flies up and
     becomes the i-dot; then the blue leaves in one of five ways (&land=1..5) and the page bursts out round the logo. */
  const MODE = 2, mast = pg.querySelector('.mo-mast'), wm = mast.querySelector('svg'), tag = mast.querySelector('.mo-tag'), note = pg.querySelector('.mo-note'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const idot = [...wm.querySelectorAll('path')].find(p => p.getAttribute('fill') === C.gold) || wm.querySelectorAll('path')[1], pr0 = pg.getBoundingClientRect(), ir0 = idot.getBoundingClientRect(), ir = { left: ir0.left - pr0.left, top: ir0.top - pr0.top, width: ir0.width, height: ir0.height }, bb = idot.getBBox(), tx = ir.left + ir.width / 2, ty = ir.top + ir.height / 2;
  const letters = [...wm.querySelectorAll('path')].filter(p => p !== idot);
  /* the blue, drawn on its own canvas so it can leave in any shape */
  const ov = document.createElement('canvas'); ov.style.cssText = `position:absolute;inset:0;width:100%;height:${H}px;z-index:5;pointer-events:none`; pg.append(ov); const dp = Math.min(2, devicePixelRatio || 1); ov.width = W * dp; ov.height = H * dp; const o = ov.getContext('2d'); o.setTransform(dp, 0, 0, dp, 0, 0);
  const solid = () => { o.clearRect(0, 0, W, H); o.fillStyle = C.blue; o.fillRect(0, 0, W, H); }; solid();
  mast.style.zIndex = 6; idot.style.opacity = 0; letters.forEach(p => { p.style.transition = 'none'; p.style.fill = C.cream; }); tag.style.transition = 'none'; tag.style.color = C.cream;   /* cream at once: the logo is simply there */
  requestAnimationFrame(() => requestAnimationFrame(() => { letters.forEach(p => p.style.transition = 'fill .55s ease'); tag.style.transition = 'color .55s ease'; }));   /* (and turns blue smoothly later, when the page arrives) */
  const wd = tag.querySelector('.w'), onBlue = { [C.orange]: C.gold, [C.purple]: '#9b6aa6', [C.teal]: '#2a8c8c', [C.pink]: '#d8708e', [C.gold]: C.gold };
  let blueNow = true; const keep = new MutationObserver(() => { if (blueNow) { const c = rgb2hex(wd.style.color); if (onBlue[c] && onBlue[c] !== c) wd.style.color = onBlue[c]; } }); /* on the blue, the word sits on a little cream paper cut-out that turns over to show the next word */
  const stopTurning = () => {};   /* (the word no longer changes: it simply says cozy) */
  if (note) { note.style.opacity = 0; note.style.transition = 'opacity .9s ease, translate .9s cubic-bezier(.2,.8,.2,1)'; note.style.translate = '0 26px'; }
  /* the cue */
  const cs = M ? 84 : 104, cx = W / 2, cy = H - (M ? 92 : 108), cueK = cs / (2 * Math.sqrt(Math.abs(ir.width * ir.height) / Math.PI)), place = (x, y, k, r = 0) => `translate(${x - tx}px,${y - ty}px) rotate(${r}deg) scale(${k / cueK})`;   /* (the dot is drawn at its big size and scaled down, so it stays crisp) */
  const fly = document.createElementNS(NS, 'svg'); fly.setAttribute('viewBox', `${bb.x} ${bb.y} ${bb.width} ${bb.height}`); fly.style.cssText = `position:absolute;z-index:7;left:${tx - ir.width * cueK / 2}px;top:${ty - ir.height * cueK / 2}px;width:${ir.width * cueK}px;height:${ir.height * cueK}px;overflow:visible;cursor:pointer;transform-origin:50% 50%`;
  const IP = (idot.getAttribute('d').match(/-?\d+\.?\d*/g) || []).map(Number), IQ = []; for (let k = 0; k + 1 < IP.length; k += 2) IQ.push([IP[k], IP[k + 1]]);
  const icx = IQ.reduce((a, p) => a + p[0], 0) / IQ.length, icy = IQ.reduce((a, p) => a + p[1], 0) / IQ.length, iA = Math.abs(IQ.reduce((a, p, k) => { const q = IQ[(k + 1) % IQ.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), iR = Math.sqrt(iA / Math.PI), ph = R() * TAU;
  const CQ = IQ.map(([x, y]) => { const a = Math.atan2(y - icy, x - icx), m = 1 + .02 * Math.sin(3 * a + ph) + .012 * Math.sin(5 * a + ph * 2); return [icx + Math.cos(a) * iR * m, icy + Math.sin(a) * iR * m]; });   /* a round dot with the same outline points as the i-dot */
  const shapeAt = m => 'M' + IQ.map(([x, y], k) => (CQ[k][0] + (x - CQ[k][0]) * m).toFixed(2) + ' ' + (CQ[k][1] + (y - CQ[k][1]) * m).toFixed(2)).join('L') + 'Z';
  fly.innerHTML = `<path d="${shapeAt(0)}" fill="${C.gold}"/>`; pg.append(fly); const flyP = fly.querySelector('path'); fly.style.transform = place(cx, cy, cueK, 0);
  const arrow = document.createElement('div'); arrow.style.cssText = `position:absolute;z-index:8;left:${cx - 17}px;top:${cy - 17}px;width:34px;height:34px;pointer-events:none`;
  arrow.innerHTML = `<i style="display:block;width:100%;height:100%;background:${C.blue};-webkit-mask:url(assets/tri-r.svg) center/contain no-repeat;mask:url(assets/tri-r.svg) center/contain no-repeat;rotate:-90deg"></i>`;   /* the same arrow as the resource row's buttons, pointing up */ pg.append(arrow);
  /* the logo is there from the start; the tag line, then the dot, drift in on a soft breeze */
  if (!still) [[tag, 0], [fly, 190], [arrow, 190]].forEach(([el, d]) => el.animate([{ opacity: 0, translate: '-24px 7px' }, { opacity: 1, translate: '0 0' }],
    { duration: 500, delay: d + 200, easing: 'cubic-bezier(.22,.7,.2,1)', fill: 'backwards' }));   /* (no blur: it smudged the words and clipped the dot) */
  const breathe = still ? null : fly.animate([{ transform: place(cx, cy, cueK, 0) }, { transform: place(cx, cy - 6, cueK * 1.06, 0) }, { transform: place(cx, cy, cueK, 0) }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out' });
  const arrB = still ? null : arrow.animate([{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out' });
  /* the five ways the blue leaves */
  const eo = t => 1 - (1 - t) ** 3, ei = t => t * t * t, eio = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, far = Math.hypot(Math.max(tx, W - tx), Math.max(ty, H - ty));
  let sp = M ? 22 : 30, DOTS = []; if (MODE === 2) for (let y = -sp, r = 0; y < H + sp; y += sp * .866, r++) for (let x = -sp + (r % 2) * sp / 2; x < W + sp; x += sp) DOTS.push([x, y, Math.hypot(x - tx, y - ty) / far, null, R() * TAU, J(2.5)]);
  let PCS = []; if (MODE === 5) planTiles(M ? .3 : .42, tx, ty, (p, c) => PCS.push({ p, c, d: Math.hypot(c[0] - tx, c[1] - ty) / far, r: J(.9) }));
  const exit = {
    1: t => { o.clearRect(0, 0, W, H); o.fillStyle = C.blue; o.beginPath(); o.rect(0, 0, W, H); o.arc(tx, ty, eo(t) * far * 1.02, 0, TAU); o.fill('evenodd'); },   /* iris: a cream window opens from the i-dot */
    2: t => { o.clearRect(0, 0, W, H); o.fillStyle = C.blue; for (const D of DOTS) { const [x, y, d] = D, k = Math.min(1, Math.max(0, (t * 1.5 - d * .55) / .6)); const rr = sp * .62 * (1 - eo(k)); if (rr < .3) continue; const m = 1 + eo(k) * .25, px = tx + (x - tx) * m, py = ty + (y - ty) * m;
        if (k <= 0 || !SHAPES) { o.beginPath(); o.arc(px, py, rr, 0, TAU); o.fill(); continue; }
        if (!D[3]) { const u = R(), pool = u < .3 ? SHAPES.ring : u < .55 ? SHAPES.dot : u < .72 ? SHAPES.hex : u < .86 ? (SHAPES.octO.length ? SHAPES.octO : SHAPES.oct) : u < .93 ? SHAPES.sqO : SHAPES.plan; D[3] = (pool && pool.length ? pool : SHAPES.dot)[Math.floor(R() * (pool && pool.length ? pool.length : SHAPES.dot.length))]; }
        const q = D[3], sc = rr * 1.25 / q.R; o.save(); o.translate(px, py); o.rotate(D[4] + D[5] * eo(k)); o.scale(sc, sc); o.translate(-q.cx, -q.cy); o.fill(q.p, q.rule); o.restore(); } },   /* the blue breaks up into the constellation itself: dots, open circles, hexagon rooms, octagons and squares, each turning as it shrinks away */   /* the blue breaks into dots that shrink away in a wave */
    3: t => { o.clearRect(0, 0, W, H); o.save(); o.fillStyle = C.blue; o.translate(W / 2, H / 2 + ei(t) * H * 1.25); o.rotate(ei(t) * .07); o.fillRect(-W / 2 - 80, -H / 2 - 80, W + 160, H + 160); o.restore(); },   /* the sheet drops away like paper let go */
    4: t => { o.clearRect(0, 0, W, H); o.fillStyle = C.blue; const e = eio(t), g = e * (ty + 40); o.fillRect(0, -g, W, ty); o.fillRect(0, ty + e * (H - ty + 40), W, H - ty + 2); },   /* two doors slide apart along the logo's line */
    5: t => { o.clearRect(0, 0, W, H); o.fillStyle = C.blue; for (const q of PCS) { const k = Math.min(1, Math.max(0, (t * 1.4 - q.d * .4) / .7)), e = eo(k), m = 1 + e * (.6 + q.d), sc = 1 - e; if (sc < .02) continue;
        o.save(); const cx2 = tx + (q.c[0] - tx) * m, cy2 = ty + (q.c[1] - ty) * m; o.translate(cx2, cy2); o.rotate(q.r * e); o.scale(sc, sc); o.translate(-q.c[0], -q.c[1]); o.beginPath(); q.p.forEach(([x, y], i) => i ? o.lineTo(x, y) : o.moveTo(x, y)); o.closePath(); o.fill(); o.restore(); } },   /* the blue was cut from the floor plan all along: its rooms fly apart */
  };
  const DUR = { 1: 720, 2: 880, 3: 720, 4: 680, 5: 960 }[MODE];   /* a quarter quicker */
  let go = false; const start = async () => { if (go) return; go = true; hooks.start && hooks.start(); removeEventListener('wheel', start); removeEventListener('keydown', start); removeEventListener('touchmove', start);
    breathe && breathe.cancel(); arrB && arrB.cancel(); arrow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    /* flung up: it shoots up past the logo, swings round one quick, big loop above it, and drops neatly into the i */
    const D = still ? 1 : 700, dir = tx < W / 2 ? 1 : -1, LR = M ? 54 : 84, ax = tx + dir * LR * .6, ay = Math.max(LR + 24, LY - LR * 1.1);   /* the loop sits above the logo, just to one side of the i */
    const P0 = [cx, cy], P1 = [cx + dir * (M ? 30 : 60), cy - H * .55], P2 = [ax + dir * LR, ay + LR * .2], P3 = [ax, ay + LR];   /* the fling, ending at the bottom of the loop */
    const bz = (t, i) => (1 - t) ** 3 * P0[i] + 3 * (1 - t) ** 2 * t * P1[i] + 3 * (1 - t) * t * t * P2[i] + t ** 3 * P3[i];
    const pos = u => { if (u < .42) { const t = 1 - (1 - u / .42) ** 2; return [bz(t, 0), bz(t, 1)]; }   /* fast off the mark, easing into the loop */
      if (u < .74) { const q = (u - .42) / .32, th = q * TAU; return [ax + dir * Math.sin(th) * LR, ay + Math.cos(th) * LR]; }   /* one full loop at a steady swing */
      const q = (u - .74) / .26, e = q * q * (3 - 2 * q), sx = ax, sy = ay + LR; return [sx + (tx - sx) * e, sy + (ty - sy) * e - Math.sin(q * Math.PI) * LR * .35]; };   /* a short hop down into the i */
    const fl = { finished: new Promise(res => { const t0 = performance.now(); const tick = now => { const u = Math.min(1, (now - t0) / D), [x, y] = pos(u);
      const k = cueK + (1 - cueK) * Math.min(1, u / .7) ** 1.3, morph = Math.min(1, Math.max(0, (u - .5) / .4));
      flyP.setAttribute('d', shapeAt(morph * morph * (3 - 2 * morph)));
      fly.style.transform = `translate(${x - tx}px,${y - ty}px) rotate(${(u < .74 ? u / .74 : 1) * dir * 360}deg) scale(${(k / cueK).toFixed(4)})`;
      if (u < 1) requestAnimationFrame(tick); else { fly.style.transform = `scale(${1 / cueK})`; res(); } }; fly.getAnimations().forEach(a => a.cancel()); requestAnimationFrame(tick); }) };
    await fl.finished; idot.style.opacity = 1; fly.remove();
    if (!still) { idot.style.transformBox = 'fill-box'; idot.style.transformOrigin = '50% 50%'; idot.animate([{ transform: 'scale(1.12,.9)' }, { transform: 'scale(.96,1.05)', offset: .5 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); }
    /* the blue leaves; the logo and tag line turn blue as the cream reaches them; the page bursts out */
    await new Promise(r => setTimeout(r, still ? 0 : 140));
    blueNow = false; keep.disconnect(); letters.forEach(p => p.style.fill = C.blue); tag.style.color = C.blue; stopTurning(); wd.style.color = C.blue;   /* on the page: a cozy, all in the same blue, plain */
    BANG = performance.now(); const t0 = performance.now();
    const step = now => { const t = still ? 1 : Math.min(1, (now - t0) / DUR); exit[MODE](t); if (t < 1) requestAnimationFrame(step); else { ov.remove(); hooks.done && hooks.done(); } }; requestAnimationFrame(step);
    if (note) setTimeout(() => { note.style.opacity = 1; note.style.translate = '0 0'; }, still ? 0 : 600); };
  fly.addEventListener('click', start); addEventListener('wheel', start, { passive: true }); addEventListener('keydown', start); addEventListener('touchmove', start, { passive: true });
  if (still) start(); else setTimeout(start, 6500); hooks.ready && hooks.ready(start); }
const rgb2hex = c => { const m = String(c).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : c; };
const run = async () => { bg(C.cream); cardSpace(); await masthead();
  /* beside the card, on wide screens: a blue paper cut-out on either side, each its own hand-cut shape */
  const sides = (n, w, h) => { n.querySelectorAll('.mo-side').forEach(e => e.remove()); return;   /* (no cut-outs beside the card: it sits on the full blue of the opening) */ const room = (W - w) / 2; if (M || room < 110) return;
    [[-1, 7], [1, 19]].forEach(([dir, seed]) => { let q = seed * 7919; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
      const gap = 28 + r() * 22, sw = room - gap + 60, sh = h * (.95 + r() * .07), j = () => (r() - .5) * 22;   /* about the card's own height */   /* square-ish, cut by hand, running off the edge of the page */
      const inner = dir < 0 ? sw : 0, outer = dir < 0 ? 0 : sw, pts = [[outer, j() + 6], [inner + j() * .6, 4 + r() * 18], [inner + j() * .5, sh * (.45 + r() * .1)], [inner + j() * .6, sh - 4 - r() * 18], [outer, sh + j() - 6]];
      if (r() < .6) pts.splice(2, 0, [inner + dir * (6 + r() * 10), sh * (.2 + r() * .15)]);   /* the odd extra cut on the inner side */
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z', e = document.createElement('div'); e.className = 'mo-side'; e.setAttribute('aria-hidden', 'true');
      const top = (h - sh) / 2 + (r() - .5) * 16;
      e.style.cssText = `position:absolute;top:${top.toFixed(0)}px;${dir < 0 ? 'right' : 'left'}:calc(100% + ${gap.toFixed(0)}px);width:${sw.toFixed(0)}px;height:${sh.toFixed(0)}px;rotate:${(dir * (1 + r() * 2.5)).toFixed(1)}deg;pointer-events:none`;
      e.innerHTML = `<svg viewBox="0 0 ${sw.toFixed(0)} ${sh.toFixed(0)}" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path fill="#2c5494" d="${d}"/></svg>`; n.append(e); }); };
  /* the note: a cream sheet in a blue frame, both cut a little off true; the page's own shapes tucked in at its edges, cut off by the sheet */
  { const n = document.createElement('div'); n.className = 'mo-note'; NOTE = n;
    /* the card blows in on the wind as you scroll: the blue sheets beside it, the frame, the shapes, each paragraph and its marked words, each piece
       from off to the west, tumbling, settling into place one after another */
    { const still2 = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf2 = 0;
      /* the card floats up once, on its own time, as it comes into view: a soft rise and fade, nothing tied to every pixel of the scroll */
      /* the card flies in: it waits well below, turned a little, and as its place comes into view it sweeps up into it with a small spring and straightens */
      let shown = false;
      const blowIn = () => { raf2 = 0; if (shown) return; const top = n.getBoundingClientRect().top - (n.dataset.wait && !shown ? innerHeight * 1.05 : 0);   /* where it will rest */
        const held = n._hold && n._hold.getBoundingClientRect().top > n._T - n._HL + 2, early = window.mlRouteDone && !mlRouteDone() && (held || !n._hold && top > -n.offsetHeight * .4); if (early) setTimeout(tick, 120);   /* the whole map and its trains first: the card comes two scrolls later or after four seconds (at once if you have already scrolled on past the held part) */
        const stuck = n._hold && n._hold.getBoundingClientRect().top <= n._T + 2;   /* held in its place on the screen */
        if (!still2 && ((!stuck && top >= innerHeight * .5) || early)) { if (!n.dataset.wait) { n.dataset.wait = 1; n.style.transition = 'none'; n.style.transform = `translateY(${Math.round(innerHeight * 1.05)}px) rotate(-11deg)`; n.style.opacity = '1'; } return; }
        shown = true;
        if (n._hold && held && !matchMedia('(pointer: coarse)').matches) { /* with a mouse or trackpad the scroll is caught while the card flies in: whatever is left of the wheel spin that brought you here is swallowed, so it cannot carry you past the card. It takes a fresh scroll to move on. */
          const t0 = performance.now(); let lastIn = t0;
          const stop = e => { lastIn = performance.now(); if (e.cancelable) e.preventDefault(); }, keys = e => { if (/^(Arrow(Down|Up)|Page(Down|Up)| |Spacebar|End|Home)$/.test(e.key)) stop(e); }, o = { passive: false, capture: true };
          addEventListener('wheel', stop, o); addEventListener('keydown', keys, true);
          const chk = () => { const now = performance.now(); if (now - t0 > 2600 || (now - t0 > 1300 && now - lastIn > 140)) { removeEventListener('wheel', stop, o); removeEventListener('keydown', keys, true); } else setTimeout(chk, 50); }; chk(); }
        void n.offsetWidth; n.style.transition = 'transform 1.35s cubic-bezier(.16,1.22,.3,1)'; n.style.transform = 'none';   /* (transform, so the gentle float animation on translate and rotate keeps running underneath) */ };
      const tick = () => { if (!raf2) raf2 = requestAnimationFrame(blowIn); }; addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); n._blow = tick; setTimeout(tick, 60); } const FR = M ? 12 : 18;
    n.style.cssText = `left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;padding:${M ? '100px 30px 104px 32px' : '96px 150px 100px 108px'};box-sizing:border-box`;
    n.innerHTML = '<svg aria-hidden="true" class="mo-frame"><path fill="#2c5494"/><path fill="#f2eedd"/></svg><svg aria-hidden="true" class="mo-deco"></svg>'
      + '<p>We fancy ourselves a <em>cozy research boutique</em> of scholars specializing in the entanglements of <mark>media, communication technology, and human behavior.</mark></p>'
      + '<p>Our orientation says the most worthwhile research strives for <b class="sq">validity and precision</b> without sacrificing <em>warmth, personality,</em> and <span class="vv">va-va-voom!</span></p>';
    pg.append(n);
    /* the card is held on the screen, under the wordmark, for the last stretch of the opening's pinned scroll: it flies in while the page is
       still held, so a quick scroll does not carry you past it before you have seen it arrive. Held by the browser itself (sticky), like the wordmark. */
    { const st0 = pg.closest('.stage'), PINH = window.mlPinH || 0, HL = Math.round(PINH * .5);   /* in place from the moment the whole map shows (half way through the pinned scroll), so it can fly in there whenever its time comes */ if (st0 && PINH) { const nh = document.createElement('div'); nh.className = 'mo-nhold';
        const sTop = st0.getBoundingClientRect().top + scrollY; nh.style.cssText = `position:absolute;left:0;width:100%;top:${CARD.y - HL}px;z-index:3;pointer-events:none`; st0.append(nh); nh.append(n);
        n.style.position = 'sticky'; n.style.left = ''; n.style.marginLeft = CARD.x + 'px'; n.style.top = Math.round(CARD.y + sTop - PINH) + 'px'; n._hold = nh; n._HL = HL; n._T = Math.round(CARD.y + sTop - PINH);
        if (matchMedia('(pointer: coarse)').matches && window.CSS && CSS.supports('scroll-snap-stop', 'always')) {   /* on a touch screen a swipe's glide cannot be stopped by script (trying made the page shake). The browser can stop it itself: one stopping point it will not glide past, set where the card has come in and is held. Once the page has come to rest there, the point is taken away and scrolling is free again. */
          const sn = document.createElement('div'), R = document.documentElement, SY = Math.round(sTop + PINH * .76); sn.setAttribute('aria-hidden', 'true'); sn.style.cssText = `position:absolute;left:0;top:${SY}px;width:1px;height:1px;pointer-events:none;scroll-snap-align:start;scroll-snap-stop:always`; st0.append(sn); R.style.scrollSnapType = 'y proximity';
          let rt = 0; const off = () => { removeEventListener('scroll', onS); sn.remove(); R.style.scrollSnapType = ''; }, onS = () => { clearTimeout(rt); if (scrollY > sTop + PINH + 40) return off();   /* already past: nothing to hold */ rt = setTimeout(() => { if (Math.abs(scrollY - SY) < 4) off(); }, 260); };
          addEventListener('scroll', onS, { passive: true }); } } }
    const soft = (P, rc) => { let d = ''; const C8 = [0, 2, 4, 6];
      for (let k = 0; k < P.length; k++) { const p = P[k]; if (C8.includes(k)) { const a = P[(k + P.length - 1) % P.length], b = P[(k + 1) % P.length], ua = Math.hypot(a[0] - p[0], a[1] - p[1]), ub = Math.hypot(b[0] - p[0], b[1] - p[1]);
          const p1 = [p[0] + (a[0] - p[0]) * rc / ua, p[1] + (a[1] - p[1]) * rc / ua], p2 = [p[0] + (b[0] - p[0]) * rc / ub, p[1] + (b[1] - p[1]) * rc / ub]; d += (k ? 'L' : 'M') + p1.map(v => v.toFixed(1)).join(' ') + 'Q' + p.map(v => v.toFixed(1)).join(' ') + ' ' + p2.map(v => v.toFixed(1)).join(' '); } else d += 'L' + p.map(v => v.toFixed(1)).join(' '); }
      return d + 'Z'; };
    const cut = () => { const w = n.offsetWidth, h = n.offsetHeight; CARD.h = h; if (n._hold) n._hold.style.height = (h + n._HL) + 'px';
      const P = [[-6, 10], [w * .55, 2], [w + 4, -8], [w + 10, h * .5], [w + 2, h + 2], [w * .45, h - 3], [-4, h + 6], [2, h * .5]];   /* top edge rising, right side bowing out, bottom tipping */
      const Q = [[FR - 3, FR + 7], [w * .48, FR + 1], [w - FR + 3, FR - 2], [w - FR + 7, h * .52], [w - FR + 1, h - FR + 1], [w * .5, h - FR - 4], [FR - 2, h - FR + 3], [FR + 3, h * .47]];   /* the sheet inside, cut on its own slant */
      const [pb, pc] = n.querySelectorAll('.mo-frame path'); pb.setAttribute('d', soft(P, 10)); pc.setAttribute('d', soft(Q, 14)); n.dataset.w = w; n.dataset.h = h; sides(n, w, h); n._blow && n._blow(); { const st = pg.closest('.stage'), need = CARD.y + h + 36; if (st) st.style.height = need > H ? need + 'px' : ''; }   /* a card taller than the screen: the opening grows to hold it, never cutting it off */ n.dataset.q = soft(Q, 14); n.dataset.p = soft(P, 10); n.dataset.m = soft(P.map((p, k) => [(p[0] + Q[k][0]) / 2, (p[1] + Q[k][1]) / 2]), 12); if (n.mlDeco) n.mlDeco(); };
    cut(); await document.fonts.ready; cut(); }
  if (LAND) landing();   /* the blue screen starts now, with the logo; the field is built behind it */
  await DATA;
  /* An endless zoom: every shape flies straight out from the logo, growing as it comes, in every direction. The field is built
     self-similar (one ring of shapes, repeated at every power of Z), so scaling it by Z brings it back to itself: the flight loops
     forever, and because everything scales together, shapes that never touched never will. */
  const cv = document.createElement('canvas'); cv.style.cssText = `position:absolute;inset:0;width:100%;height:${H}px;z-index:1`; cv.className = 'mo-sky'; pg.insertBefore(cv, art); art.style.display = 'none';
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d');
  /* the shapes, each a Path2D with its centre and radius */
  const T = { dot: [], ring: [], hex: [], plan: [], oct: [], octO: [], sqO: [] }, tpl = (d, rule = 'nonzero', cx = 0, cy = 0, Rr = 100) => ({ p: new Path2D(d), rule, cx, cy, R: Rr });
  for (let k = 0; k < 14; k++) { T.dot.push(tpl(blobD(0, 0, 100))); T.ring.push(tpl(blobD(0, 0, 100) + ' ' + mlHoleSVG(k % 3, 100, 0, 0), 'evenodd')); }
  const ID0 = IDOT_PTS, ic = cent(ID0), isz = Math.max(...ID0.map(([x, y]) => Math.hypot(x - ic[0], y - ic[1]))), ID = ID0.map(([x, y]) => [(x - ic[0]) / isz, (y - ic[1]) / isz]);
  const per = p => { let s = 0; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); } return s; };
  for (const p0 of F.s) { const A = area(p0), hr = A / area(hull(p0)), iso = 4 * Math.PI * A / per(p0) ** 2; if (hr < .95) continue; const c = cent(p0), Rr = Math.max(...p0.map(([x, y]) => Math.hypot(x - c[0], y - c[1]))), p = p0.map(([x, y]) => [(x - c[0]) * 100 / Rr, (y - c[1]) * 100 / Rr]);
    if (iso > .85) { const hr2 = inrad(p) * .62, rot = R() * TAU; T.hex.push(tpl(cutD(p, .6) + ' M' + ID.map(([u, v]) => ((u * Math.cos(rot) - v * Math.sin(rot)) * hr2).toFixed(1) + ' ' + ((u * Math.sin(rot) + v * Math.cos(rot)) * hr2).toFixed(1)).join('L') + 'Z', 'evenodd')); }
    else if (iso > .62) T.plan.push(tpl(cutD(p, .6))); }
  /* the octagons, taken straight from the page's own octagon pattern so their cuts are the same */
  await new Promise(res => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-4000px;top:0;width:1300px;height:900px'; document.body.append(d); mlHoney(d, { mode: 'mix', seed: 41, size: () => 120, keep: () => true });
    setTimeout(() => { const circ = c => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'), r = +c.getAttribute('r'); return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; };
      d.querySelectorAll('svg g').forEach(gr => { if (gr.querySelector('g')) return; const masked = !!gr.querySelector('mask'); if (gr.querySelector('clipPath')) return;
        const ps = [...gr.querySelectorAll('path')].filter(p => p.getAttribute('fill') !== '#000' && !p.closest('mask,clipPath,defs')); if (!ps.length) return; const bs = ps.map(p => p.getBBox()), x0 = Math.min(...bs.map(q => q.x)), y0 = Math.min(...bs.map(q => q.y)), x1 = Math.max(...bs.map(q => q.x + q.width)), y1 = Math.max(...bs.map(q => q.y + q.height)), b = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };   /* measured from what shows, not the mask */
        if (Math.abs(b.width - b.height) > b.width * .1) return; const big = ps.length >= 4; if (big ? false : !masked) return;   /* whole octagons, and the small squares that hold an o */
        const D = ps.map(p => { let dd = p.getAttribute('d'); const m = p.getAttribute('mask'); if (m) { const mk = gr.querySelector(m.slice(4, -1).replace(/^#?/, '#')); if (mk) { const h = mk.querySelector('path[fill="#000"]'); if (h) dd += ' ' + h.getAttribute('d'); }   /* only the round hole: the little corner snips overlapped it and, cut the even-odd way, filled bits of it back in */ } return dd; }).join(' ');   /* the o is cut out with its mask: here the hole joins the path */
        const tp = tpl(D, 'evenodd', b.x + b.width / 2, b.y + b.height / 2, b.width / 2); if (masked) { const cl = gr.cloneNode(true); cl.removeAttribute('style'); cl.querySelectorAll('[style]').forEach(e => e.removeAttribute('style')); tp.svg = cl.innerHTML; tp.bb = b; }
        (masked ? (big ? T.octO : T.sqO) : T.oct).push(tp); });   /* the octagons with the o keep their exact markup, mask and all, so they are drawn just as on the page below */ d.remove(); res(); }, 500); });
  /* colours: mostly blue, then gold, a sprinkle of the rest; the plan's rooms keep their colours */
  const BG = () => { const u = R(); return u < .68 ? C.blue : u < .9 ? C.gold : pick([C.pink, C.teal, C.orange, C.purple]); }   , PLAN = () => pick([C.pink, C.orange, C.teal, C.purple, C.gold, C.blue]);
  /* one ring of the field, from radius r0 to r0·Z; every item is a circle of radius b = σ·ρ·r0 for spacing */
  const Z = 2, r0 = M ? 34 : 44, [ox, oy] = LC(), items = [], GAP = 1.47;   /* a little more air: about 15% fewer things in flight */
  const NG = new Map(), NC = 36, nk = (i, j) => i * 4096 + j;   /* a grid of every piece and its copies one ring in and out, so the spacing check stays quick */
  const near = (x, y, b) => { const gi = Math.floor(x / NC), gj = Math.floor(y / NC); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const L = NG.get(nk(gi + a, gj + c)); if (L) for (let i = 0; i < L.length; i += 3) { const dx = x - L[i], dy = y - L[i + 1], m = (b + L[i + 2]) * GAP; if (dx * dx + dy * dy < m * m) return true; } } return false; };
  const addNear = it => { for (const k of [-1, 0, 1]) { const f = Z ** k, px = it.x * f, py = it.y * f, q = nk(Math.floor(px / NC), Math.floor(py / NC)); (NG.get(q) || NG.set(q, []).get(q)).push(px, py, it.b * f); } };
  /* by count: half dots (solid and open), a quarter hexagon rooms with the i-dot, a quarter the rest (octagons, coloured rooms) */
  const SZ = { hex: [.06, .085], oct: [.058, .078], plan: [.045, .062], ring: [.026, .05], dot: [.01, .04] }, cnt = { dots: 0, hex: 0, other: 0 }, tgt = { dots: .34, hex: .33, other: .33 };   /* aimed past 50/25/25, since the big shapes find room less often */
  for (let n = 0; n < 30000; n++) { const tot = cnt.dots + cnt.hex + cnt.other + 1e-9, wts = Object.keys(tgt).map(k => [k, Math.max(.03, tgt[k] - cnt[k] / tot)]), sw = wts.reduce((a, [, w]) => a + w, 0); let u = R() * sw, grp = 'dots'; for (const [k, w] of wts) { if ((u -= w) < 0) { grp = k; break; } }   /* shares by area covered, chosen at random toward whichever is behind */
    const kind = grp === 'dots' ? (R() < .45 ? 'ring' : 'dot') : grp === 'hex' ? 'hex' : (R() < .5 ? 'oct' : 'plan'), [s0, s1] = SZ[kind];
    const rho = Z ** R(), th = R() * TAU, x = Math.cos(th) * rho * r0, y = Math.sin(th) * rho * r0, b = (s0 + R() * (s1 - s0)) * rho * r0;
    if (near(x, y, b)) continue; cnt[grp] += b * b; const t = kind === 'oct' ? (() => { const u = R(); return pick(u < .62 && T.octO.length ? T.octO : u < .85 && T.sqO.length ? T.sqO : T.oct.length ? T.oct : T.octO); })() : pick(T[kind]);
    addNear({ x, y, b }); const small = (kind === 'dot' || kind === 'ring') && b / (rho * r0) < .03; items.push({ x, y, b, t, kind, red: small && R() < .07, rot: R() * TAU, spin: (R() < .5 ? -1 : 1) * TAU / (35 + R() ** 1.5 * 260), col: kind === 'plan' ? PLAN() : BG(), tw: [2.8 + R() * 4.5, R() * TAU] }); { const it = items[items.length - 1]; if (it.red) it.col = '#e0503c'; }   /* a few splashes of red, only ever on the small dots; every piece set at its own angle, turning a full circle at its own slow pace, and breathing to its own beat */ }
  for (const it of items) { const an = Math.atan2(it.y, it.x); if (an > Math.PI * .28 && an < Math.PI * .72 && (it.kind === 'hex' || it.kind === 'plan') && R() < .45 && T.octO.length) { it.kind = 'oct'; it.t = pick(R() < .8 ? T.octO : T.sqO.length ? T.sqO : T.octO); it.rot = R() * TAU; it.col = BG(); } }   /* the shapes heading down under the card: more octagons with the circle */
  /* the logo's clear space; shapes fade in as they come out from behind it */
  const ex = LX + LW / 2, ey = LY + (MH * .86 + TAGF * 1.25) / 2, ax = LW * .62, ay = (MH * .86 + TAGF * 1.25) * .82;   /* an oval round the logo, not a box */
  const zd = (x, y) => { const r = Math.hypot((x - ex) / ax, (y - ey) / ay), oval = (r - 1) * Math.min(ax, ay) * 1.15, pc = 22, card = Math.hypot(Math.max(CARD.x - pc - x, 0, x - CARD.x - CARD.w - pc), Math.max(CARD.y - pc - y, 0, y - CARD.y - CARD.h - pc)); bx0 = Math.min(CARD.x, LX) - pc, bx1 = Math.max(CARD.x + CARD.w, LX + LW) - pc * 0 + pc, by0 = ey, by1 = CARD.y + pc, bridge = Math.hypot(Math.max(bx0 - x, 0, x - bx1), Math.max(by0 - y, 0, y - by1));   /* and nothing in the space between the logo and the card */ menu = MENU ? Math.hypot(Math.max(MENU[0] - x, 0, x - MENU[2]), Math.max(MENU[1] - y, 0, y - MENU[3])) : 1e9;   /* the menu button stays clear */ return Math.min(oval, card, bridge, menu); };
  const MENU = (() => { const m = document.querySelector('.menu-btn'); if (!m) return null; const r = m.getBoundingClientRect(), p = pg.getBoundingClientRect(), pd = 18; return [r.left - p.left - pd, r.top - p.top - pd, r.right - p.left + pd, r.bottom - p.top + pd]; })();
  const Rmax = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 200, kHi = Math.ceil(Math.log(Rmax / r0) / Math.log(Z)) + 1, PERIOD = 16, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art_img = (q, col) => { q.ims = q.ims || {}; let e = q.ims[col]; if (e) return e; e = q.ims[col] = { ok: false, c: document.createElement('canvas') }; const S0 = 256; e.c.width = e.c.height = S0;
    const b = q.bb, im = new Image(); im.onload = () => { e.c.getContext('2d').drawImage(im, 0, 0, S0, S0); e.ok = true; };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x - 2} ${b.y - 2} ${b.width + 4} ${b.height + 4}" width="${S0}" height="${S0}"><g fill="${col}">${q.svg}</g></svg>`); return e; };   /* each one drawn once per colour from its own SVG, then reused */
  window.mlShapes = { T, art: art_img };   /* the same pieces, lent to the Loop map at the foot of the page */
  const warm = () => { if (document.documentElement.classList.contains('mi-on')) return;   /* (the old flying field is hidden: no need for its pictures) */ for (const t of [...T.octO, ...T.sqO]) for (const c of [C.blue, C.gold, C.pink, C.teal, C.orange, C.purple]) art_img(t, c); }; LAND ? setTimeout(warm, 2600) : warm();
  /* the note's shapes: the same dots, open dots, octagon with the o, floor-plan room and i-dot as the field around it */
  if (NOTE) { const n = NOTE, sv = n.querySelector('.mo-deco'), ID0 = IDOT_PTS, icx = cent(ID0), isz = Math.max(...ID0.map(([x, y]) => Math.hypot(x - icx[0], y - icx[1]))), IDN = ID0.map(([x, y]) => [(x - icx[0]) / isz, (y - icx[1]) / isz]);
    const oct = T.octO[0], room = (() => { const c = F.s.filter(p => { const A = area(p), hr = A / area(hull(p)); return hr >= .95 && p.length >= 5; }).sort((a, b) => area(b) - area(a)); return c[Math.min(3, c.length - 1)]; })();
    const shapes = {};   /* drawn once, placed again whenever the card changes size */
    { let sd2 = 7; const r2 = () => (sd2 = sd2 * 16807 % 2147483647) / 2147483647, keep = sd;
      sd = 4242; shapes.ring = blobD(0, 0, 100) + ' ' + (window.mlHoleSVG ? mlHoleSVG(1, 100, 0, 0) : ''); shapes.dots = [...Array(16)].map(() => blobD(0, 0, 100));
      if (room) { const c = cent(room), Rr = Math.max(...room.map(([x, y]) => Math.hypot(x - c[0], y - c[1]))); shapes.room = cutD(room.map(([x, y]) => [(x - c[0]) * 100 / Rr, (y - c[1]) * 100 / Rr]), .6); }
      shapes.idot = 'M' + IDN.map(([u, v]) => (u * 100).toFixed(1) + ' ' + (v * 100).toFixed(1)).join('L') + 'Z'; sd = keep; shapes.r2 = r2; }
    const at = (d, x, y, r, fill, rot = 0, rule) => `<path d="${d}" fill="${fill}"${rule ? ' fill-rule="evenodd"' : ''} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${(r / 100).toFixed(4)})"/>`;
    const octAt = (x, y, r, fill, rot) => { if (!oct) return ''; const b = oct.bb, k = r / (b.width / 2), id = 'mlnq' + Math.random().toString(36).slice(2, 7), svg = oct.svg.replace(/mlq[0-9a-z]+/g, m => id + m.slice(3));
      return `<g fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k.toFixed(4)}) translate(${-(b.x + b.width / 2)} ${-(b.y + b.height / 2)})">${svg}</g>`; };
    n.mlDeco = () => { const w = +n.dataset.w, h = +n.dataset.h, f = M ? 12 : 18, iw = w - 2 * f, ih = h - 2 * f, X = u => f + u, Y = v => f + v; let g = '';
      const dotsAt = (x0, y0, spanX, spanY, rmin, rmax, fill, cnt, seed) => { let s = seed; const rr = () => (s = s * 16807 % 2147483647) / 2147483647; let o = ''; for (let k = 0; k < cnt; k++) o += at(shapes.dots[k % shapes.dots.length], x0 + (k % 5) * spanX / 4 + (rr() - .5) * spanX * .12 + (Math.floor(k / 5) % 2) * spanX / 8, y0 + Math.floor(k / 5) * spanY + (rr() - .5) * spanY * .3, rmin + rr() * (rmax - rmin), fill, rr() * 360); return o; };
      { let q4 = 3301; const R4 = () => (q4 = q4 * 16807 % 2147483647) / 2147483647;   /* the same hand-cut details as the Our cards: Bays, Corridors, Oceania */
        const cutP = pts => { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nn = Math.max(2, Math.round(L / 9)), bow = (R4() - .5) * L * .06; let dr = 0;
          for (let k = 0; k < nn; k++) { const t = k ? k / nn : Math.min(.06, 2 / L); dr = dr * .5 + (R4() - .5) * Math.min(1.6, L * .03); const o = bow * 4 * t * (1 - t) + dr; out.push([a[0] + ux * L * t - uy * o, a[1] + uy * L * t + ux * o]); } });
          return 'M' + out.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; };
        const ngon = (cx, cy, r, k, rot) => Array.from({ length: k }, (_, i) => [cx + r * Math.cos(rot + i * 2 * Math.PI / k), cy + r * Math.sin(rot + i * 2 * Math.PI / k)]);
        const sh = (pts, c) => `<path d="${cutP(pts)}" fill="${c}"/>`, dia = (x, y, r, c, tw = 0) => sh(ngon(x, y, r, 4, tw), c), oc8 = (x, y, r, c) => sh(ngon(x, y, r, 8, Math.PI / 8), c), hx6 = (x, y, r, c) => sh(ngon(x, y, r, 6, .3), c);
        const star = (x, y, r, c, tw = .1) => sh(ngon(x, y, r, 4, tw), c) + sh(ngon(x, y, r, 4, tw + Math.PI / 4), c);
        const band = (x0, y0, x1, y1, wd, c) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, n = Math.max(4, Math.round(L / 14)), top = [], bot = []; let wob = 0, wv = 0;   /* a cut strip that never pinches: it wanders as a whole, its width only breathing a little */
    for (let k = 0; k <= n; k++) { const t = k / n; wob = wob * .7 + (R4() - .5) * wd * .14; wv = wv * .6 + (R4() - .5) * .1; const hw = wd / 2 * (1 + wv), cx = x0 + ux * L * t + nx * wob, cy = y0 + uy * L * t + ny * wob;
      top.push([cx + nx * hw, cy + ny * hw]); bot.push([cx - nx * hw, cy - ny * hw]); }
    return `<path d="M${top.concat(bot.reverse()).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${c}"/>`; };
        const k = M ? .62 : 1;
        g += star(X(30 * k), Y(34 * k), 46 * k, C.gold, .15) + hx6(X(110 * k), Y(14 * k), 20 * k, C.pink);                                   /* Oceania, top left */
        g += dotsAt(X(iw - (M ? 150 : 210)), Y(10), M ? 104 : 150, M ? 24 : 28, M ? 3.5 : 5.5, M ? 6 : 9, C.blue, 10, 11);
        if (!M) g += band(X(iw - 150 * k), Y(ih * .36), X(iw + 30), Y(ih * .36 + 160 * k), 16 * k, C.blue) + band(X(iw - 120 * k), Y(ih * .52), X(iw + 20), Y(ih * .52 - 4), 18 * k, C.gold) + oc8(X(iw - 52 * k), Y(ih * .52 - 2), 22 * k, C.pink);
        else g += band(X(iw - 70), Y(-10), X(iw + 20), Y(60), 9, C.blue) + oc8(X(iw - 18), Y(34), 13, C.pink);   /* on a phone the text runs edge to edge: Corridors stays in the corner */   /* Corridors, right side */
        g += dia(X(10 * k), Y(ih + 10), 92 * k, C.purple, .05) + dia(X(120 * k), Y(ih + 4), 44 * k, C.orange, -.05) + oc8(X(120 * k), Y(ih + 4), 15 * k, C.gold);   /* Bays, bottom left */
        g += dotsAt(X(M ? iw * .38 : 190), Y(ih - 40), M ? 100 : 130, M ? 16 : 18, M ? 3 : 4, M ? 6 : 7, C.pink, 9, 5);
        g += dia(X(iw + 6), Y(ih + 8), 84 * k, C.orange, -.05) + star(X(iw - 110 * k), Y(ih - 18 * k), 24 * k, C.blue, .3);   /* Bays and Oceania, bottom right */
        g += at(shapes.dots[3], X(M ? iw * .3 : 44), Y(M ? 64 : ih * .55), 6, C.red); }
      sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.innerHTML = `<defs><clipPath id="mlnoteclip"><path d="${n.dataset.m}"/></clipPath></defs><g clip-path="url(#mlnoteclip)">${g}</g><path d="${n.dataset.p} ${n.dataset.q}" fill-rule="evenodd" fill="#2c5494"/>`;   /* the frame laid over the shapes: no cream hairline where they meet */ sv.classList.add('on'); };
    n.mlDeco(); }   /* (on the blue, the octagon pictures are made after the entrance, so it stays smooth) */
  const CALM = +(new URLSearchParams(location.search).get('calm') || 5)   /* 5: the field turns slowly round the logo, every piece breathing and turning on its own (the default) */, PTR = { x: 0, y: 0, tx: 0, ty: 0 };
  if (CALM === 3) { addEventListener('pointermove', e => { PTR.tx = (e.clientX / innerWidth - .5) * 2; PTR.ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true }); const ease = () => { PTR.x += (PTR.tx - PTR.x) * .04; PTR.y += (PTR.ty - PTR.y) * .04; requestAnimationFrame(ease); }; ease(); }
  /* grab the field and turn it round the logo, in the way it already turns, to see more of it; let go and it eases back to its own slow pace */
  const SPIN = { a: 0, v: 0, held: false, last: 0 }; cv.style.cursor = 'grab'; cv.style.touchAction = 'pan-y';
  const ang = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - oy, e.clientX - r.left - ox); };
  cv.addEventListener('pointerdown', e => { if (e.button || (LAND && BANG == null)) return; SPIN.held = true; SPIN.last = ang(e); SPIN.v = 0; cv.style.cursor = 'grabbing'; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
  cv.addEventListener('pointermove', e => { if (!SPIN.held) return; const a = ang(e); let d = a - SPIN.last; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; SPIN.last = a; SPIN.a += d; SPIN.v = d; });
  const letGo = () => { SPIN.held = false; cv.style.cursor = 'grab'; }; cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo);
  const coast = () => { if (!SPIN.held) { SPIN.a += SPIN.v; SPIN.v *= .95; } if (!document.documentElement.classList.contains('mi-on')) requestAnimationFrame(coast); }; coast();
  let ST = null; const STL = now => { if (LAND || still) return 1; if (ST == null) ST = now; const u = Math.min(1, (now - ST) / 2000); return 1 - (1 - u) ** 3; };   /* without the blue screen, the field settles into place: drifting in a little, turning the way it orbits, growing to size */
  const frame = now => { if (document.documentElement.classList.contains('mi-on')) { cv.width = cv.height = 0; return; }   /* the new opening draws the field: this one is hidden, so it stops */
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (LAND && BANG == null) { requestAnimationFrame(frame); return; }   /* still on the blue: nothing yet */
    const xb = BANG == null ? 1e3 : (now - BANG) / 1000, burst = still ? 0 : 5 * (1 - Math.exp(-xb / .55)), gs = still ? 1 : 1 - .75 * Math.exp(-xb / .3), fade = Math.min(1, xb / .12) * STL(now);   /* the bang: everything starts at the centre, rushes out, then settles to the slow drift */
    const pr = pg.getBoundingClientRect(); if (pr.bottom < 0 || pr.top > innerHeight) { requestAnimationFrame(frame); return; }   /* off screen: rest */
    const sk = STL(now), sp = still ? 0 : Math.min(1, Math.max(0, -pr.top / (H * .8))), spread = (1 + 1.5 * sp ** 2.2) * (1 + .25 * (1 - sk)), whirl = 3.4 * sp ** 1.6;   /* scrolling past: the orbit spins faster and faster and the pieces whoosh out along it, off the page */   /* scrolling past: everything scatters away from the logo */
    /* calmer ways to move (?calm=1..4): 1 the same flight, four times slower; 2 nothing flies, the shapes only breathe; 3 still, leaning gently
       away from the pointer; 4 the whole field turns very slowly round the logo, like a galaxy */
    const t = still ? 0 : (window.mlTime ? mlTime() : now / 1000), s = CALM === 1 ? ((t / 4 + burst) / PERIOD) % 1 : CALM >= 2 ? ((burst + 6) / PERIOD) % 1 : ((t + burst) / PERIOD) % 1;
    const swirl = still || BANG == null ? 0 : .9 * (1 - Math.exp(-xb / .55)) - .9;   /* the burst swirls the same way the field orbits, easing into the slow turn */
    const rot = (CALM === 4 || CALM === 5 ? t * .012 : 0) + SPIN.a + swirl - .35 * (1 - sk) + whirl, cr = Math.cos(rot), sr = Math.sin(rot), PX = CALM === 3 ? PTR.x : 0, PY = CALM === 3 ? PTR.y : 0;
    for (let k = -2; k <= kHi; k++) { const f = Z ** (k + s) * gs; for (const it of items) { const ux = it.x * cr - it.y * sr, uy = it.x * sr + it.y * cr, dep = Math.min(1, it.b * f / 40), x = ox + ux * f * spread - PX * dep * 18, y = oy + uy * f * spread - PY * dep * 18; let b = it.b * f * (.6 + .4 * sk); if (b < .8 || x < -b || x > W + b || y < -b) continue;
      const room = H - 8 - y; if (room < b) { if (room < b * .06) continue; b = room; }   /* nearing the foot of the screen it shrinks away, so nothing is ever cut off at the bottom */
      { const z = zd(x, y) - 4; if (z < b) { if (z < b * .08) continue; b = z; } }   /* near the logo or the card a shape shrinks to fit, so it is always whole, never cut by the card */ const a = fade * (1 - sp * .5); let sc = 1; if (it.tw && CALM !== 1 && CALM !== 4) { const w = .5 + .5 * Math.sin(t * TAU / it.tw[0] + it.tw[1]); sc = 1 - .2 * w; }
      g.globalAlpha = a; g.fillStyle = it.col; g.save(); g.translate(x, y); g.rotate(it.rot + it.spin * t * (CALM === 5 || CALM === 0 ? 1 : 0) + rot + swirl); const q = it.t, m = b * sc / q.R * (it.kind === 'dot' || it.kind === 'ring' ? 1 : .98); g.scale(m, m); g.translate(-q.cx, -q.cy); const im = q.svg && art_img(q, it.col); if (im && im.ok) g.drawImage(im.c, q.bb.x - 2, q.bb.y - 2, q.bb.width + 4, q.bb.height + 4); else g.fill(q.p, q.rule); g.restore(); } }
    g.globalAlpha = 1; if (!still) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  SHAPES = T; };
const twinkleNoop = 0;
const DATA = Promise.all([fetch('assets/mlfield.js?v=39').then(r => r.text()), fetch('assets/mlhoney.js?v=91').then(r => r.text())]).then(([a, b]) => { F = JSON.parse(a.match(/const F = (\{.*?\});/s)[1]); planLib(); IDOT_PTS = JSON.parse(b.match(/const IDOT = (\[\[.*?\]\]);/s)[1]); });   /* fetched alongside the logo: the blue screen does not wait for them */
await run(); return { replay: () => {} };
};
