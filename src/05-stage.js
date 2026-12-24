'use strict';
/* =====================================================================
   경기장 배경
   하늘 → 산 → 건축 → 바닥을 층으로 나눠 그리고 카메라에 따라 다른 속도로 움직인다.
   전투 공간(FLOOR)의 크기는 모든 경기장이 똑같고, 장애물만 다르다(16-obstacle.js). ob: 장애물 설명
   ===================================================================== */
const VW = 640, VH = 360, WORLD = 880, CAMX = WORLD - VW;
const FLOOR = { x0: 34, x1: WORLD - 34, y0: 232, y1: 318, top: 208 };

const bg = (w, h = VH) => new Paint(w, h, 1, 0, 0);
const setpx = (p, x, y, c) => { if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = c; };
function dither(r, v, x, y) { const q = clamp(v, 0, .999) * (r.length - 1), i = Math.floor(q); return r[q - i > bayer(x, y) ? i + 1 : i]; }
function steps(stops, n = 14) { return Array.from({ length: n }, (_, i) => gradAt(stops, i / (n - 1))); }
function paintSky(p, stops, h, sun) {
  const r = steps(stops); for (let y = 0; y < h; y++) for (let x = 0; x < p.w; x++) {
    let v = y / h; if (sun) { const d = Math.hypot(x - sun.x, (y - sun.y) * 1.15); v += Math.max(0, 1 - d / sun.g) * .55 * (1 - v * .5); }
    setpx(p, x, y, dither(r, v, x, y));
  }
  if (sun) { const s = ramp(sun.r); for (let y = -sun.s; y <= sun.s; y++) for (let x = -sun.s; x <= sun.s; x++) { const d = Math.hypot(x, y) / sun.s; if (d <= 1) setpx(p, sun.x + x, sun.y + y, dither(s, 1.05 - d * .55, x + 64, y + 64)); } }
}
function paintCloud(p, cx, y, w, r, seed, lx = -.4, ly = -.9) {
  const R = rng(seed); r = ramp(r); p.lx = lx; p.ly = ly; const n = 7 + (w / 12 | 0), a = [];
  for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, k = Math.sqrt(1 - u * u * .9); a.push([cx + u * w / 2, y - R() * w * .13 * k, (w * .07 + R() * w * .09) * (k + .15)]); }
  a.sort((m, q) => m[1] - q[1]); p.part(0); const yb = y + w * .05, fd = w * .075; p.put = function (i, c) { const v = i / this.w | 0, f = (yb - v) / fd; if (f > bayer(i % this.w, v)) this.d[i] = c; };
  for (const [x, v, q] of a) p.disc(x, v, q, r, -.02); delete p.put; p.lx = .5; p.ly = -.86;
}
function paintHills(p, base, amp, freq, seed, stops, haze, sx = 1) {
  const r = steps(stops, 7), hz = C(haze), rd = x => { let h = 0, a = 1, f = freq; for (let o = 0; o < 5; o++) { h += (1 - Math.abs(vnoise(x * f, o * 7, seed) * 2 - 1)) * a; a *= .5; f *= 2.1; } return h / 1.95; };
  let prev = rd(-1); for (let x = 0; x < p.w; x++) {
    const h = rd(x), top = Math.round(base - h * amp), sl = clamp((prev - h) * 46 * sx, -1, 1); prev = lerp(prev, h, .35);
    for (let y = top; y < p.h; y++) { const d = (y - top) / amp, n = vnoise((x + (y - top) * .55) * .09, (y - top) * .03, seed + 9), m = vnoise((x - (y - top) * .4) * .2, y * .09, seed + 5); let v = .5 - sl * .3 + (n - .5) * .75 + (m - .5) * .3 - d * .1; if (y === top) v += .25; let c = dither(r, v, x, y); const f = clamp((y - base + amp * .5) / (amp * .7)); if (f > bayer(x, y) * .98) c = mixc(c, hz, .55); setpx(p, x, y, c); }
  }
}
/* 기와지붕: 처마 끝이 부드럽게 들린 팔작지붕 */
function roof(p, cx, y, W, h, o) {
  W = Math.round(W); y = Math.round(y); const r = ramp(o.tile), rw = Math.round(W * (o.ridge || .52)), lift = o.lift ?? h * .34, g = ramp(o.trim || '#c9a25a');
  for (let x = -W; x <= W; x++) {
    const a = Math.abs(x), xn = a / W, ey = y - lift * Math.pow(xn, 3.2), t = a <= rw ? 0 : Math.pow((a - rw) / (W - rw), 1 / 1.75), sag = a < rw ? h * .1 * (1 - (a / rw) ** 2) : 0, ty = lerp(y - h + sag, ey, t);
    for (let v = Math.round(ty); v <= Math.round(ey); v++) {
      const q = clamp((v - (y - h)) / (ey - (y - h) || 1)), hw = rw + (W - rw) * Math.pow(q, 1.75), u = (x / hw + 1) / 2 * Math.max(8, Math.round(W / 2.6)), f = u - Math.floor(u);
      let s = (f < .34 ? .24 : f < .6 ? .62 : .44) - q * .12 - x / W * .1 * (o.sun || 1); if ((v & 3) === 0) s -= .1; if (v >= Math.round(ey) - 1) s = f < .5 ? .9 : .5; setpx(p, Math.round(cx) + x, v, dither(r, s, x + 900, v));
    }
    const e = Math.round(ey); setpx(p, Math.round(cx) + x, e + 1, r[0]); const dc = [C('#2e6a5c'), C('#a8322c'), C('#2e6a5c'), C('#d8a84a')][(x + 400 >> 1) & 3]; if (a < W * .93) { setpx(p, Math.round(cx) + x, e + 2, dc); setpx(p, Math.round(cx) + x, e + 3, mixc(dc, '#120c1e', .5)); setpx(p, Math.round(cx) + x, e + 4, C('#1c1226')); }
  }
  for (let x = -rw; x <= rw; x++) { const sag = h * .1 * (1 - (x / rw) ** 2), v = Math.round(y - h + sag); for (let k = 0; k < 3; k++) setpx(p, Math.round(cx + x), v - k, k === 2 ? g[3] : r[k ? 3 : 1]); }
  for (const d of [-1, 1]) { p.part(0).poly([cx + d * rw, y - h + 1, cx + d * (rw + 2), y - h - 5, cx + d * (rw - 1), y - h - 9, cx + d * (rw - 4), y - h - 7, cx + d * (rw - 5), y - h], g, .5); }   // 치미
}
function hall(p, cx, base, w, tiers, o) {
  const wall = ramp(o.wall || '#6b3a3a'), col = ramp(o.col || '#a83a30'); let y = base, W = w;
  if (o.base) { const s = ramp(o.stone || '#8a88a4'); stone(p, cx - w * .62, cx + w * .62, y - o.base, y, s, 5, 3); if (o.stairs) for (let i = 0; i < o.base; i++) { const q = w * (.13 + i * .004); for (let x = -q; x <= q; x++) setpx(p, Math.round(cx + x), y - o.base + i, s[i % 3 === 0 ? 4 : i % 3 === 1 ? 2 : 1]); } y -= o.base; }
  for (let i = 0; i < tiers; i++) {
    const bh = Math.round((o.bh || 20) * (i ? .72 : 1)), rh = Math.round((o.rh || 20) * (i === tiers - 1 ? 1.15 : .8)), hw = W / 2, n = Math.max(3, Math.round(W / (o.bay || 15)) | 1), x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    for (let v = y - bh; v < y; v++) for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0) * n, f = u - Math.floor(u), k = Math.floor(u), q = (v - y + bh) / bh; let c;
      if (f < .13 || f > .93) c = col[f < .06 ? 1 : f < .11 ? 3 : 2]; else if (q < .16) c = C((x >> 1) & 1 ? '#2e6a5c' : '#c8963c'); else {
        const lit = o.lit && (hash(k, i, o.seed || 1) < o.lit); if (q > .3 && q < .9 && f > .24 && f < .84) { const lat = ((x & 1) && (v & 1)) || (v % 4 === 0); c = lit ? mixc(o.glow || '#ffb84a', '#7a3414', lat ? .55 : (1 - q) * .3) : lat ? wall[0] : wall[1]; } else c = wall[2];
      }
      if (q < .3) c = mixc(c, '#140c20', .38 * (1 - q / .3)); setpx(p, x, v, c);
    }
    y -= bh; roof(p, cx, y, hw + (o.eave || 13), rh, o); y -= Math.round(rh * .62); W *= o.taper || .72;
  }
  return y;
}
function stone(p, x0, x1, y0, y1, r, ch = 7, seed = 1, o = {}) {
  r = ramp(r); x0 = Math.round(x0); x1 = Math.round(x1); y0 = Math.round(y0); y1 = Math.round(y1);
  for (let y = y0; y < y1; y++) { const j = Math.floor((y1 - 1 - y) / ch), fy = (y1 - 1 - y) % ch, bw = ch * 1.7 + hash(j, seed) * ch, off = hash(j, seed + 1) * bw; for (let x = x0; x < x1; x++) { const u = (x + off) / bw, k = Math.floor(u), f = (u - k) * bw; let v = .42 + (hash(k, j, seed) - .5) * .34 - (y - y0) / (y1 - y0) * .16 + (fbm(x * .05, y * .05, seed) - .5) * .4; if (fy === 0 || f < 1) v = .08; else if (fy === ch - 1) v += .2; else if (f < 2) v += .1; if (o.moss && fbm(x * .06, y * .1, seed + 4) > .62) { setpx(p, x, y, mixc(dither(r, v, x, y), o.moss, .5)); continue; } setpx(p, x, y, dither(r, v, x, y)); } }
}
function rampart(p, x0, x1, top, base, r, seed, o) { stone(p, x0, x1, top, base, r, 7, seed, o); for (let x = Math.round(x0); x < x1 - 4; x += 19) { stone(p, x, Math.min(x1, x + 14), top - 10, top, r, 5, seed + x, o); for (let i = 0; i < 14; i++) if (x + i < x1) setpx(p, x + i, top - 11, ramp(r)[4]); } for (let x = Math.round(x0); x < x1; x++) { setpx(p, x, top, ramp(r)[4]); setpx(p, x, top + 1, ramp(r)[1]); } }
function archway(p, cx, base, w, h) { p.part(0).poly(spline([cx - w - 4, base, cx - w - 4, base - h * .6, cx - w * .6, base - h * .95 - 3, cx, base - h - 5, cx + w * .6, base - h * .95 - 3, cx + w + 4, base - h * .6, cx + w + 4, base], 4, false), ramp('#a8a2b8'), .5); p.part(0).poly(spline([cx - w, base, cx - w, base - h * .6, cx - w * .56, base - h * .92, cx, base - h, cx + w * .56, base - h * .92, cx + w, base - h * .6, cx + w, base], 4, false), '#1a1020'); for (let y = base - h * .72 | 0; y < base; y++) for (let x = -w + 2; x < w - 1; x++) if (x !== 0) setpx(p, cx + x | 0, y, C(((x + 40) % 5 === 0) ? '#2a1410' : (y % 9 === 0) ? '#8a6a34' : (x + 40) % 5 === 1 ? '#6a3422' : '#4e2418')); }
function tree(p, x, y, s, leaf, seed, trunk = '#5a3a3a') { const R = rng(seed), t = ramp(trunk), l = ramp(leaf); p.part(0).rope([[x, y], [x + s * .06, y - s * .3], [x - s * .05, y - s * .6]], s * .055, s * .03, t).limb(x, y - s * .38, x + s * .26, y - s * .62, s * .03, s * .015, t).limb(x, y - s * .44, x - s * .26, y - s * .7, s * .03, s * .015, t); const a = []; for (let i = 0; i < 26; i++) { const q = R() * TAU, d = Math.sqrt(R()); a.push([x + Math.cos(q) * d * s * .42, y - s * .74 + Math.sin(q) * d * s * .26, s * (.07 + R() * .06)]); } a.sort((m, n) => n[1] - m[1]); p.lx = -.4; for (const [u, v, r] of a) { p.disc(u, v, r, l, (y - s * .74 - v) / s * .7); for (let k = 0; k < r * 1.6; k++) setpx(p, u + (R() - .5) * r * 2.1 | 0, v + (R() - .7) * r * 1.6 | 0, l[3 + (R() > .6)]); } p.lx = .5; }
function pine(p, x, y, s, leaf, seed) { const t = ramp('#54343a'), l = ramp(leaf); p.part(0).rope([[x, y], [x + s * .08, y - s * .35], [x - s * .04, y - s * .7], [x + s * .06, y - s]], s * .05, s * .02, t); for (const [dx, dy, w] of [[.1, .45, .3], [-.18, .6, .34], [.16, .76, .3], [-.02, .98, .26]]) { for (let i = 0; i < 7; i++) p.disc(x + (dx + (i / 6 - .5) * w * 1.5) * s, y - (dy + Math.sin(i / 6 * Math.PI) * .07) * s, s * .065, l, .05); } }

function floorPlane(p, y0, r, o) {
  r = ramp(r); const vy = y0 - 74, cx = p.w / 2, K = 200, ts = o.ts || 62, tz = o.tz || 1.25; const at = (x, y) => [(x + .5 - cx) / (y - vy) * K, 1000 / (y - vy)];
  const mz = 1000 / (274 - vy);
  for (let y = y0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const [u, z] = at(x, y), j = Math.floor(z / tz), off = o.brick ? (j & 1) * .5 : 0, i = Math.floor(u / ts + off);
    const [u1] = at(x - 1, y), [u2, z2] = at(x, y - 1), jl = Math.floor(z2 / tz), il = Math.floor(u1 / ts + off);
    let v = .5 + (hash(i, j, 7) - .5) * .22 + (fbm(x * .035, y * .09, 3) - .5) * .3 + (y - y0) / (p.h - y0) * .06; if (il !== i || jl !== j) v = .1; else { const [, z3] = at(x, y - 2); if (Math.floor(z3 / tz) !== j) v += .16; if (hash(x, y, 5) > .988) v -= .25; }
    const du = u, dz = (z - mz) * 86, q = Math.hypot(du, dz); let c = dither(r, v, x, y);
    if (o.seal && q < 142) { const s = o.seal(q / 142, Math.atan2(dz, du), du / 142, dz / 142); if (s) c = mixc(c, s[0], s[1] * (v < .15 ? .4 : 1)); }
    const sh = 1 - clamp((y - y0) / 12); if (sh > bayer(x, y)) c = mixc(c, '#1a1030', .4); setpx(p, x, y, c);
  }
}
const ringy = (q, a, b) => q > a && q < b;
const SEALS = {   // 바닥 문양
  sun: (q, t) => ringy(q, .93, .99) || ringy(q, .8, .83) ? ['#5a1420', .5] : q < .8 && q > .5 && Math.cos(t * 12) > .55 - q * .2 ? ['#a83a34', .34] : ringy(q, .45, .49) ? ['#5a1420', .5] : q < .45 && Math.cos(t * 3 + 1.57) > .2 + q ? ['#7a1c28', .42] : null,
  lotus: (q, t) => ringy(q, .93, .99) ? ['#3f8f94', .6] : q < .86 && q > .28 && q < .5 + .36 * Math.abs(Math.cos(t * 4)) ? (q > .42 + .36 * Math.abs(Math.cos(t * 4)) ? ['#3f8f94', .55] : ['#ffffff', .22]) : q < .24 ? (q > .19 || (Math.cos(t * 6) > .6 && q > .1) ? ['#3f8f94', .55] : ['#ffffff', .3]) : null,
  star: (q, t, x, y) => { if (ringy(q, .94, .99) || ringy(q, .7, .72)) return ['#24346e', .55]; if (q > .72 && q < .94 && Math.cos(t * 28) > .75) return ['#24346e', .45]; if (q < .34 && q < .16 + .18 * Math.abs(Math.cos(t * 4))) return ['#ffe08a', .5]; for (const [a, b] of [[-.5, -.2], [-.36, -.32], [-.2, -.36], [-.42, .28], [.4, .3], [.52, .06], [.46, -.3]]) if (Math.hypot(x - a, y - b) < .045) return ['#24346e', .8]; return null; },
};

/* ---------- 깃발·횃불 등 움직이는 장식 ---------- */
function bannerSprite(c, e, w, h) {
  return paintSprite(`ban.${c}.${e}.${w}`, w, h + 8, 1, 0, 0, P => {
    P.part(0).poly([0, 0, w, 0, w, h, w * .75, h - 4, w * .5, h + 6, w * .25, h - 4, 0, h], ramp(c), .5); const g = ramp(e === 'lotus' ? '#e8fff4' : '#f0c050');
    P.decal(() => { P.seg(1, 0, 1, h, g[2]).seg(w - 2, 0, w - 2, h, g[2]).seg(0, 2, w, 2, g[3]); const x = w / 2, y = h * .42, q = w * .27; if (e === 'crow') { P.disc(x, y, q, g); P.disc(x, y, q - 1.6, ramp('#7a1420')); P.poly([x - q * .7, y - 1, x, y - 3, x + q * .8, y - 2, x + 1, y + 1, x + 2, y + 4, x, y + 1.4, x - 2, y + 4, x - 1, y], g, .8); } else if (e === 'lotus') { for (let i = 0; i < 8; i++) P.disc(x + Math.cos(i * TAU / 8) * q * .7, y + Math.sin(i * TAU / 8) * q * .7, q * .36, g); P.disc(x, y, q * .4, ramp('#e0a43a')); } else { for (let i = 0; i < 8; i++) P.seg(x, y, x + Math.cos(i * TAU / 8) * q * 1.2, y + Math.sin(i * TAU / 8) * q * 1.2, g[3]); P.disc(x, y, q * .62, g); } });
  }, null);
}
function drawBanner(g, x, y, s, t, k = 1) {
  g.fillStyle = '#1c1220'; g.fillRect(x - 2, y - 6, 3, 96 * k); g.fillStyle = '#7a5430'; g.fillRect(x - 1, y - 6, 1, 96 * k); g.fillStyle = '#e0aa44'; g.fillRect(x - 3, y - 9, 5, 4); g.fillStyle = '#5a3a28'; g.fillRect(x - 2, y - 1, s.width + 5, 2);
  for (let r = 0; r < s.height; r += 2) { const o = Math.round(Math.sin(t * 2.6 - r * .11 + x) * r * .045 + Math.sin(t * 1.1 + x) * r * .03); g.drawImage(s, 0, r, s.width, 2, x + 2 + o, y + r, s.width, 2); }
}
function drawFlame(g, x, y, t, k = 1, c = ['#7a1c1c', '#e0481c', '#ffa030', '#fff0a0']) {
  for (let l = 0; l < 4; l++) { g.fillStyle = c[l]; const h = (15 - l * 3.6) * k; for (let i = 0; i < h; i++) { const u = i / h, w = (6.4 - l * 1.5) * k * Math.sin(Math.min(1, u * 1.7 + .3) * Math.PI * .92) * (1 - u * .5), o = Math.sin(t * 11 + i * .5 + x) * u * 2.4; if (w > .3) g.fillRect(Math.round(x - w + o), Math.round(y - i), Math.max(1, Math.round(w * 2)), 1); } }
}
function drawBrazier(g, x, y, t) { g.fillStyle = '#1a1220'; g.fillRect(x - 1, y - 20, 3, 20); g.fillRect(x - 5, y - 2, 11, 2); g.fillStyle = '#54424e'; g.fillRect(x - 7, y - 25, 15, 3); g.fillStyle = '#33262f'; g.fillRect(x - 5, y - 22, 11, 3); drawFlame(g, x, y - 25, t, .9); glow(g, x, y - 30, 44 + Math.sin(t * 9 + x) * 3, '#ff8a3a', .5); }
function glowSprite(c) { return sprite('glow' + c, () => { const v = document.createElement('canvas'); v.width = v.height = 64; const q = v.getContext('2d'), G = q.createRadialGradient(32, 32, 0, 32, 32, 32), h = C(c), s = a => `rgba(${h & 255},${h >>> 8 & 255},${h >>> 16 & 255},${a})`; G.addColorStop(0, s(1)); G.addColorStop(.35, s(.42)); G.addColorStop(1, s(0)); q.fillStyle = G; q.fillRect(0, 0, 64, 64); return v; }); }
function glow(g, x, y, r, c, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glowSprite(c), x - r, y - r, r * 2, r * 2); g.restore(); }

/* ---------- 경기장 정의 ---------- */
const STAGES = [
  {
    id: 'goguryeo', nation: '고구려', name: '국내성 무예장', desc: '돌로 쌓은 성벽과 북방의 산맥. 무사들이 힘을 겨루던 자리다.', motif: '고구려 산성, 무용총 수렵도', ob: '목책. 길과 화살을 막고, 여러 번 치면 부서진다.', leaf: ['#c8322c', '#ff7a3c', '#8c1c28'], tint: '#d8442e',
    layers() {
      const a = bg(VW + 30), b = bg(VW + 90), c = bg(WORLD);
      paintSky(a, [[0, '#2a2f66'], [.45, '#5a62a8'], [.75, '#a48cc0'], [1, '#f0b8a0']], 210); for (const [x, y, w, s] of [[90, 74, 190, 3], [360, 52, 240, 5], [570, 92, 210, 8], [230, 122, 230, 11], [480, 138, 260, 14]]) paintCloud(a, x, y, w, ['#6a6aa8', '#8c86bc', '#b8a4cc', '#e4c4d0', '#fff0e0'], s);
      paintHills(b, 176, 130, .008, 21, [[0, '#34386a'], [.6, '#6268a0'], [1, '#b0a8cc']], '#9a92be'); paintHills(b, 206, 88, .012, 33, [[0, '#1f2648'], [.6, '#3f4a78'], [1, '#7a80aa']], '#5c6090');
      hall(c, 440, 132, 150, 2, { tile: '#4c5578', trim: '#c9a25a', wall: '#6b3a3a', lit: .5, bh: 22, rh: 25, eave: 18, bay: 14 });
      for (const x of [118, 762]) { hall(c, x, 110, 74, 2, { tile: '#4c5578', lit: .6, bh: 18, rh: 18, seed: x, eave: 12, bay: 13 }); }
      rampart(c, 0, WORLD, 134, 212, '#77789a', 5, { moss: '#3f5a4a' }); for (const x of [118, 762]) rampart(c, x - 58, x + 58, 114, 212, '#8586a6', x, { moss: '#3f5a4a' }); rampart(c, 350, 530, 122, 212, '#8a8aaa', 9); archway(c, 440, 212, 26, 58);
      for (const [x, s, q] of [[262, 62, 1], [30, 74, 2], [606, 66, 3], [850, 76, 4]]) tree(c, x, 214, s, '#b8302e', q); for (const [x, s] of [[222, 60], [656, 64]]) pine(c, x, 214, s, '#2f5a50', x);
      floorPlane(c, 208, '#8d8ba6', { seal: SEALS.sun }); return [[a, .05], [b, .3], [c, 1]];
    },
    front(g, t) { const s = bannerSprite('#b3202c', 'crow', 22, 52); for (const x of [176, 318, 540, 682]) drawBanner(g, x, 122, s, t); for (const x of [372, 508]) drawBrazier(g, x, 214, t); },
  },
  {
    id: 'baekje', nation: '백제', name: '사비 연무장', desc: '연못에 궁궐이 비치는 정원. 오층석탑 곁에서 기예를 겨룬다.', motif: '부여 정림사지 오층석탑, 백제금동대향로', ob: '연못. 들어가면 걸음이 느려진다. 뛰어넘을 수 있다.', leaf: ['#ffc4d8', '#ffffff', '#ff94b8'], tint: '#3fb8a6',
    layers() {
      const a = bg(VW + 30), b = bg(VW + 90), m = bg(VW + 150), c = bg(WORLD);
      paintSky(a, [[0, '#3f7cc8'], [.5, '#7cb8ea'], [.85, '#c4e6f4'], [1, '#fdf2e4']], 200); for (const [x, y, w, s] of [[70, 80, 220, 2], [330, 54, 200, 4], [560, 84, 240, 7], [200, 124, 230, 9], [450, 132, 260, 12]]) paintCloud(a, x, y, w, ['#8cb4dc', '#b4d2ee', '#dcecfa', '#f6faff', '#ffffff'], s);
      paintHills(b, 172, 96, .007, 51, [[0, '#4a7aa0'], [.6, '#7cb0c4'], [1, '#c0e0dc']], '#b4dce0'); paintHills(b, 196, 62, .011, 63, [[0, '#2f6470'], [.6, '#5a9a8c'], [1, '#a4ccac']], '#8cc4b8');
      hall(m, 395, 186, 190, 2, { tile: '#3f5a78', trim: '#e0c47a', wall: '#efe2cc', col: '#b04a3c', bh: 25, rh: 30, eave: 24, bay: 15, base: 12, stone: '#c8ccd8', stairs: 1 }); for (const x of [212, 578]) hall(m, x, 186, 92, 1, { tile: '#3f5a78', trim: '#e0c47a', wall: '#efe2cc', col: '#b04a3c', bh: 22, rh: 25, eave: 16, base: 8, stone: '#c8ccd8' });
      for (const [x, s, q] of [[130, 62, 1], [300, 40, 2], [490, 44, 3], [672, 66, 4], [40, 70, 5], [770, 74, 6]]) tree(m, x, 190, s, q % 2 ? '#4a8f6a' : '#e88cac', q);
      // 연못과 반영
      for (let y = 186; y < 210; y++) for (let x = 0; x < WORLD; x++) { const v = (y - 186) / 24, sh = Math.sin(y * 1.9 + Math.sin(x * .05 + y) * 1.5) > .72 && hash(x >> 3, y, 2) > .4; setpx(c, x, y, sh ? C('#dcf6f6') : dither(steps([[0, '#8cc8d0'], [.5, '#4c96b4'], [1, '#2c6490']], 7), v + (vnoise(x * .03, y * .3, 4) - .5) * .5, x, y)); }
      const R = rng(9); for (let i = 0; i < 74; i++) { const x = R() * WORLD, y = 191 + R() * 16, w = 4 + R() * 5; c.part(0).blob([x - w, y, x, y - 1.6, x + w, y, x, y + 1.8], ramp('#3a8a68')); if (R() > .52) { c.part(0).disc(x, y - 3, 2.4, ramp('#f48cb4')).disc(x - 3, y - 2, 1.7, ramp('#f8b4cc')).disc(x + 3, y - 2, 1.7, ramp('#f8b4cc')).disc(x, y - 4.4, 1.5, ramp('#ffe0ec')); } }
      for (const x of [104, 776]) { c.F = frame(x, 210); drawPagoda(c, '#b8bccc', 1.12); c.F = null; } stone(c, 0, WORLD, 205, 212, '#c4c8d6', 6, 3); for (const [x, s, q] of [[22, 96, 7], [858, 100, 8]]) tree(c, x, 214, s, '#f09cb8', q);
      floorPlane(c, 208, '#c6cad8', { seal: SEALS.lotus, ts: 54 }); return [[a, .05], [b, .3], [m, .62], [c, 1]];
    },
    front(g, t) { const s = bannerSprite('#2f9a94', 'lotus', 20, 50), w = bannerSprite('#dfeaf4', 'sun', 20, 50); [[208, s], [250, w], [610, w], [652, s]].forEach(([x, b]) => drawBanner(g, x, 122, b, t)); g.fillStyle = 'rgba(235,255,255,.6)'; for (let i = 0; i < 26; i++) { const x = (i * 97 + Math.sin(t * .5 + i) * 6) % WORLD, y = 189 + i * 7 % 15; if (Math.sin(t * 2 + i * 1.7) > .2) g.fillRect(x | 0, y, 5 + i % 6, 1); } },
  },
  {
    id: 'silla', nation: '신라', name: '화랑 무예장', desc: '황금빛 노을과 첨성대가 지켜보는 훈련장. 화랑들이 무예를 닦는다.', motif: '첨성대, 황룡사 구층목탑, 천마총', ob: '화로. 닿으면 데고, 치면 불길이 치솟는다.', leaf: ['#ffd25c', '#fff0a8', '#e89a34'], tint: '#e0a43a',
    layers() {
      const a = bg(VW + 30), b = bg(VW + 90), m = bg(VW + 150), c = bg(WORLD);
      paintSky(a, [[0, '#7a5a94'], [.35, '#d08a80'], [.68, '#f8c070'], [1, '#fff0b8']], 204, { x: 214, y: 92, s: 30, g: 260, r: ['#ffb03c', '#ffd060', '#ffe894', '#fff6cc', '#ffffff'] }); for (const [x, y, w, s] of [[110, 126, 210, 3], [400, 58, 220, 6], [580, 104, 230, 8], [330, 134, 260, 13], [30, 64, 170, 15]]) paintCloud(a, x, y, w, ['#b46a78', '#d88c74', '#f4b478', '#ffdc9c', '#fff8dc'], s, -.2);
      paintHills(b, 180, 84, .007, 71, [[0, '#8a5a78'], [.6, '#c88c7c'], [1, '#f8cc94']], '#f0bc88'); paintHills(b, 202, 60, .012, 83, [[0, '#54385c'], [.6, '#8c5e62'], [1, '#d09a70']], '#b4806c');
      const G = { tile: '#a8702c', trim: '#ffe48a', wall: '#8a3c30', col: '#c04a34', glow: '#ffe08a', lit: .7 };
      hall(m, 395, 196, 176, 3, { ...G, bh: 23, rh: 25, eave: 22, base: 12, stone: '#c0a48c', stairs: 1, taper: .68 }); hall(m, 148, 196, 62, 7, { ...G, bh: 13, rh: 11, eave: 12, taper: .885, bay: 12, base: 5, stone: '#c0a48c' }); hall(m, 640, 196, 90, 2, { ...G, bh: 20, rh: 19, eave: 15, base: 7, stone: '#c0a48c' }); for (const [x, s, q] of [[250, 50, 1], [545, 52, 2], [60, 60, 3], [730, 64, 4]]) tree(m, x, 200, s, '#d8902c', q);
      stone(c, 0, WORLD, 186, 212, '#b49a88', 7, 13); for (let x = 0; x < WORLD; x++) { setpx(c, x, 185, C('#ffe8bc')); setpx(c, x, 186, C('#e4c49c')); } for (let x = 14; x < WORLD; x += 44) { stone(c, x, x + 8, 172, 188, '#c4aa94', 6, x); c.part(0).disc(x + 4, 171, 3.6, ramp('#d8bc9c')); }
      for (let i = 0; i < 26; i++) for (let x = 398 - i * .6; x < 482 + i * .6; x++) setpx(c, x | 0, 186 + i, ramp('#c4aa94')[i % 5 === 0 ? 4 : i % 5 === 4 ? 1 : 2]);
      c.F = frame(716, 210); drawObservatory(c, '#a08c80'); c.F = null; for (const [x, s] of [[36, 92], [846, 96]]) pine(c, x, 214, s, '#5f7a3c', x);
      floorPlane(c, 208, '#c4a680', { seal: SEALS.star, brick: 1 }); return [[a, .05], [b, .3], [m, .62], [c, 1]];
    },
    front(g, t) { const s = bannerSprite('#26407c', 'sun', 22, 54), w = bannerSprite('#d8902c', 'crow', 22, 54); [[134, s], [262, w], [340, s], [520, s], [598, w]].forEach(([x, b]) => drawBanner(g, x, 120, b, t)); for (const x of [384, 496]) drawBrazier(g, x, 214, t); },
  },
];
/* 배경 PNG 교체: STAGE_IMAGES['goguryeo'] = 이미지(880×360) */
const STAGE_IMAGES = {};
function setStageImage(id, src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => { STAGE_IMAGES[id] = i; ok(); }; i.onerror = no; i.src = src; }); }
function stageLayers(i) { return sprite('stage.' + (i.id || i), () => stageOf(i).layers().map(([p, f]) => [p.toCanvas(null), f])); }
/* 보스전처럼 목록에 없는 경기장은 번호 대신 경기장 자체를 넘긴다 */
const stageOf = i => typeof i === 'object' ? i : STAGES[i];
function drawStage(g, i, cam, t) {
  const S = stageOf(i), im = STAGE_IMAGES[S.id]; if (im) g.drawImage(im, -Math.round(cam), 0, WORLD, VH); else for (const [c, f] of stageLayers(i)) g.drawImage(c, -Math.round(f === 1 ? cam : f === .62 ? cam * .62 : f === .3 ? cam * .3 : cam * .1), 0);
  g.save(); g.translate(-Math.round(cam), 0); if (!im) S.front(g, t); g.restore();
}

/* ---------- 타이틀 배경 ---------- */
const TITLE = {
  back: () => sprite('title.back', () => {
    const p = bg(VW); paintSky(p, [[0, '#241a4e'], [.3, '#54407c'], [.55, '#a8607c'], [.78, '#f0986c'], [1, '#ffdc98']], 262, { x: 318, y: 78, s: 58, g: 230, r: ['#f08a4c', '#ffb45c', '#ffd884', '#ffeeb8', '#fffbe4'] });
    for (const [x, y, w, s] of [[70, 150, 250, 3], [560, 150, 270, 5], [250, 178, 260, 8], [420, 186, 260, 12], [20, 206, 240, 17], [620, 200, 220, 19]]) paintCloud(p, x, y, w, ['#4c3a70', '#7a5486', '#b8748c', '#f0a884', '#ffe4b0'], s, x < 318 ? .7 : -.7, -.5); return p.toCanvas(null);
  }),
  mid: () => sprite('title.mid', () => {
    const p = bg(VW); paintHills(p, 236, 60, .011, 91, [[0, '#2c2450'], [.6, '#5a4478'], [1, '#b0708c']], '#8c5c84'); const D = { tile: '#3a3a64', trim: '#e0a45a', wall: '#54304a', col: '#8c3440', lit: .65, glow: '#ffc060' };
    hall(p, 318, 268, 200, 3, { ...D, bh: 25, rh: 26, eave: 24, base: 8, stone: '#5c5482', taper: .66 }); hall(p, 560, 262, 104, 3, { ...D, tile: '#7a5434', bh: 20, rh: 18, eave: 16, trim: '#ffd87a' }); for (const x of [180, 456]) hall(p, x, 268, 70, 1, { ...D, bh: 18, rh: 18 }); hall(p, 70, 222, 78, 2, { ...D, bh: 18, rh: 18, eave: 13 });
    rampart(p, 0, 160, 226, 330, '#4c4870', 3); rampart(p, 160, 640, 262, 330, '#55507a', 4); archway(p, 318, 330, 20, 50); return p.toCanvas(null);
  }),
  fore: () => sprite('title.fore', () => {
    const p = bg(VW), r = ramp(['#0c0818', '#17102a', '#241a3c', '#3a2a56', '#6a4a78']); const top = x => 322 - 14 * Math.exp(-(((x - 320) / 190) ** 2)) + (vnoise(x * .06, 1, 5) - .5) * 9 - (x < 60 ? (60 - x) * .5 : 0) - (x > 580 ? (x - 580) * .5 : 0);
    for (let x = 0; x < VW; x++) { const t = Math.round(top(x)); for (let y = t; y < VH; y++) { let v = .3 + (fbm(x * .07, y * .12, 7) - .5) * .9 - (y - t) / 90; if (y - t < 2) v = .85; else if (y - t < 4) v = .6; setpx(p, x, y, dither(r, v, x, y)); } if (hash(x, 3) > .55) for (let k = 1; k < 3 + hash(x, 4) * 6; k++) setpx(p, x + (k > 3 ? 1 : 0), t - k, r[k > 3 ? 3 : 1]); } return p.toCanvas(null);
  }),
  dragon: () => paintSprite('title.dragon', 190, 130, .62, 4, 44, P => drawDragon(P, { r: ['#2c3a7c', '#4a6ab8', '#84aae4', '#c0dcf8', '#ffffff'], t: ['#3a4a90', '#6a8cd0', '#a4c8f4', '#dcf0ff', '#ffffff'], a: 12, path: [-10, 88, 24, 96, 60, 78, 74, 40, 104, 14, 140, 24, 158, 54, 184, 62, 206, 40] }), C('#241c50')),
};
