'use strict';
/* =====================================================================
   신수와 영체: 개마(말)·호랑이·봉황·용, 유물 형상(칠지도·향로·석탑·비석)
   ===================================================================== */
const GLOW = {
  red: ['#5a0a1c', '#a8182a', '#ee4a2c', '#ff9c4c', '#ffecb8'],
  jade: ['#0c3a5a', '#1c7a9a', '#48c8d0', '#a4f2e4', '#f4fffa'],
  gold: ['#6a3408', '#c07a18', '#ffc23c', '#ffe88a', '#fffdea'],
  blue: ['#141c5a', '#2c50b0', '#5a9cf0', '#a8dcff', '#f4fcff'],
  violet: ['#24104e', '#5a34a4', '#9a78ec', '#d0baff', '#fbf6ff'],
};
const wave = (x, y, n, len, ang, amp, ph, curl = 0) => {
  const p = [[x, y]]; for (let i = 1; i < n; i++) { const a = (ang + curl * i + Math.sin(ph - i * .8) * amp) * RAD; x += Math.cos(a) * len; y += Math.sin(a) * len; p.push([x, y]); } return p;
};
function hleg(P, x, y, a, fold, u, l, w, r, hoof) {
  const kx = x + Math.sin(a) * u, ky = y + Math.cos(a) * u, b = a - fold, fx = kx + Math.sin(b) * l, fy = ky + Math.cos(b) * l;
  P.part(.5).limb(x, y, kx, ky, w, w * .62, r).limb(kx, ky, fx, fy, w * .56, w * .4, r); if (hoof) P.limb(fx, fy, fx + 2.4, fy + 1.8, w * .5, w * .55, r, -.2); else P.limb(fx, fy, fx + 3.4, fy + .6, w * .6, w * .5, r, .1);
}
function drawHorse(P, ph, o) {
  const r = ramp(o.r), A = Math.sin, bob = A(ph * 2) * 2; P.F = frame(0, bob, A(ph) * 3);
  P.shift = -.2; hleg(P, 20, -42, A(ph + .7) * .95, Math.max(0, Math.cos(ph + .7)) * 1.4, 18, 21, 5, r, 1); hleg(P, -22, -44, A(ph + 3.7) * .9, .3 + Math.max(0, Math.cos(ph + 3.7)) * .9, 19, 21, 6.4, r, 1); P.shift = 0;
  P.part(.4); for (let i = 0; i < 4; i++) P.rope(wave(-29, -53 + i * 2, 7, 7.4, 190 - i * 10, 22, ph * 2 + i, -3), 3.4, .4, r, .1);
  hleg(P, 22, -42, A(ph) * .95, Math.max(0, Math.cos(ph)) * 1.4, 18, 21, 5.4, r, 1); hleg(P, -24, -44, A(ph + 3) * .9, .3 + Math.max(0, Math.cos(ph + 3)) * .9, 19, 21, 7, r, 1);
  P.part(.5).blob([-32, -50, -25, -59, -8, -57, 10, -57, 24, -61, 31, -51, 26, -39, 8, -34, -12, -36, -27, -36], r);
  P.part(.4); for (let i = 0; i < 6; i++) P.rope(wave(38 - i * 4, -84 + i * 5, 5, 6.4, 200 + i * 3, 20, ph * 2 - i * .5, -4), 3.2, .3, r, .22);
  P.part(.5).blob([14, -56, 27, -74, 35, -84, 41, -86, 47, -82, 59, -70, 57.5, -64, 50, -65, 42, -70, 36, -60, 30, -46], r);
  P.part(.5).poly([36, -84, 35, -92, 40, -86], r, .7); P.dot(45, -78, P.s > 1 ? 3 : 2, 2, '#ffffff');
  if (o.armor) {
    const q = ramp(o.armor);
    P.part(.6).sheet([[-33, -52], [-34, -42], [-31, -30]], [[-1, -58], [0, -44], [1, -29]], q, .5); P.decal(() => P.scales([[-33, -52], [-34, -42], [-31, -30]], [[-1, -58], [0, -44], [1, -29]], 6, 7, q));
    P.part(.6).sheet([[2, -58], [2, -44], [3, -30]], [[27, -62], [33, -48], [29, -32]], q, .5); P.decal(() => P.scales([[2, -58], [2, -44], [3, -30]], [[27, -62], [33, -48], [29, -32]], 6, 6, q));
    P.part(.6).sheet([[17, -58], [27, -73], [35, -83]], [[33, -52], [38, -62], [44, -71]], q, .5); P.decal(() => P.scales([[17, -58], [27, -73], [35, -83]], [[33, -52], [38, -62], [44, -71]], 5, 4, q));
    P.part(.6).poly([39, -87, 47, -83, 59, -71, 55, -67, 44, -74, 38, -80], q, .75); P.dot(45, -79, 2, 2, '#fff');
  }
  if (o.wing) { const F0 = P.F; wingOf(P, 10, -55, -118 + A(ph) * 20, .72, r, r, .16); P.F = F0; }
  if (o.rider) {
    const q = ramp(o.armor || o.r); P.part(.5).limb(-2, -62, 6, -40, 5.6, 3.6, r); P.part(.5).limb(-4, -64, 0, -82, 7.4, 8, q); P.decal(() => P.scales([[-12, -90], [-12, -76], [-11, -60]], [[8, -90], [8, -76], [6, -60]], 6, 5, q));
    P.part(.5).disc(3, -94, 6, r, .15); P.part(.5).blob([-4, -94, -2, -101, 3, -106, 8, -101, 10, -94, 3, -96], q); P.part(.4).rope(wave(3, -106, 5, 4, 205, 14, ph * 2, -9), 1.6, 1, r, .3);
    P.part(.5).limb(-40, -70, 84, -76, 1.2, 1.2, r, .1); P.part(.5).poly([82, -80, 102, -77, 82, -72], r, .92); P.part(.5).limb(0, -86, 14, -73, 4, 3, q);
    P.part(.4).sheet([[-38, -112], [-38, -100], [-38, -88]], [[-60, -110 + A(ph) * 3], [-62, -98 + A(ph + 1) * 3], [-60, -90 + A(ph + 2) * 3]], r, (u) => .4 + .3 * A(u * 6 + ph)).seg(-38, -114, -34, -60, r[3]);
  }
}
function drawTiger(P, ph, o) {
  const r = ramp(o.r), A = Math.sin, dk = r[0]; P.F = frame(0, A(ph * 2) * 2.5, A(ph) * 5);
  P.shift = -.2; hleg(P, 24, -28, A(ph + .8) * 1.15, Math.max(0, Math.cos(ph + .8)) * 1.1, 14, 13, 6, r); hleg(P, -26, -28, A(ph + 3.9) * 1.1, .2 + Math.max(0, Math.cos(ph + 3.9)), 14, 14, 7, r); P.shift = 0;
  P.part(.4).rope(wave(-34, -38, 8, 7, 196, 18, ph * 2, 9), 3.2, 2.4, r);
  hleg(P, 27, -28, A(ph) * 1.15, Math.max(0, Math.cos(ph)) * 1.1, 14, 13, 6.6, r); hleg(P, -28, -28, A(ph + 3.2) * 1.1, .2 + Math.max(0, Math.cos(ph + 3.2)), 14, 14, 7.6, r);
  P.part(.5).blob([-38, -36, -30, -46, -10, -44, 8, -45, 28, -50, 40, -42, 36, -28, 18, -23, -6, -27, -28, -24], r);
  P.decal(() => { for (let x = -32; x < 34; x += 8) { P.poly([x, -52, x + 4, -52, x + 3, -36, x + 1, -30], dk); if (x % 16) P.poly([x + 4, -20, x + 7, -20, x + 4, -33], dk); } });
  P.part(.5).blob([28, -46, 32, -56, 42, -60, 53, -55, 62, -48, 62, -43, 52, -41, 44, -34, 33, -35], r); P.part(.5).poly([44, -36, 53, -40, 58, -38, 54, -31, 46, -30], r, .5); P.part(0).poly([48, -41, 61, -43, 55, -36, 49, -37], '#3a0410'); P.poly([51, -42, 53, -42, 52, -38.5], '#ffffff').poly([57, -42.6, 59, -42.8, 58, -39.4], '#ffffff');
  P.part(.5).disc(33, -57, 3.6, r).disc(42, -61, 3.4, r); P.decal(() => { }); P.part(0).poly([45, -56, 47, -57, 49, -50, 47, -50], dk).poly([40, -57, 42, -57, 43, -50, 41, -50], dk).poly([35, -52, 41, -47, 34, -47], dk); P.dot(51, -51, 3, 2, '#ffffff');
}
/* 깃털 한 장 */
function plume(P, x, y, ang, len, w, r, v = .5) {
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), at = (l, q) => [x + c * l - s * q, y + s * l + c * q];
  P.part(.5).poly(spline([...at(0, -w * .3), ...at(len * .55, -w), ...at(len * .9, -w * .6), ...at(len, 0), ...at(len * .85, w * .7), ...at(len * .5, w * .8), ...at(0, w * .3)], 3), r, v);
  P.decal(() => P.seg(x, y, ...at(len * .9, 0), r[4]));
}
/* 날개: 팔뼈를 따라 큰깃·작은깃·덮깃을 겹친다 */
function wingOf(P, x, y, up, k, r, t, sh) {
  P.shift = sh; const a = up * RAD, ex = x + Math.cos(a) * 26 * k, ey = y + Math.sin(a) * 26 * k, b = (up - 26) * RAD, wx = ex + Math.cos(b) * 24 * k, wy = ey + Math.sin(b) * 24 * k;
  for (let i = 0; i < 6; i++) plume(P, lerp(x, ex, i / 5), lerp(y, ey, i / 5), up - 88 + i * 4, (32 + i * 2.4) * k, 5.4 * k, r, .38 + i % 2 * .14);
  for (let i = 0; i < 8; i++) plume(P, lerp(ex, wx, i / 7), lerp(ey, wy, i / 7), up - 66 + i * 10.5, (40 + Math.sin(i / 7 * 2.4) * 17) * k, 5.2 * k, i % 3 === 1 ? t : r, .5 + i % 2 * .16);
  for (let i = 0; i < 9; i++) { const u = i / 8, qx = u < .5 ? lerp(x, ex, u * 2) : lerp(ex, wx, u * 2 - 1), qy = u < .5 ? lerp(y, ey, u * 2) : lerp(ey, wy, u * 2 - 1); plume(P, qx, qy, up - 84 + u * 66, 19 * k, 4.4 * k, r, .82 + i % 2 * .16); }
  P.part(.45).rope([[x, y], [ex, ey], [wx, wy]], 4.6 * k, 2.4 * k, r, .22); P.shift = 0;
}
function drawPhoenix(P, ph, o) {
  const r = ramp(o.r), t = ramp(o.t || o.r), A = Math.sin, fl = A(ph); P.F = frame(0, -fl * 5, -10);
  P.part(.35); for (let i = 0; i < 5; i++) { const p = wave(-14, 4 + i, 9, 9.4, 192 - i * 13, 9, ph + i * .7, 3 - i * 1.1); P.part(.45).rope(p, 2.6, 1.5, i % 2 ? t : r, -.02); const e = p[8], q = p[6], an = Math.atan2(e[1] - q[1], e[0] - q[0]) / RAD; plume(P, ...p[7], an, 21, 6.4, r, .55); P.part(.4).disc(e[0], e[1], 3.4, t, .2); P.part(.4).disc(e[0], e[1], 1.6, r, -.3); for (let k = 2; k < 7; k += 2) { plume(P, ...p[k], an - 34, 9, 2, t, .6); plume(P, ...p[k], an + 34, 9, 2, r, .75); } }
  wingOf(P, 9, -6, -52 + fl * 24, .92, r, t, -.2);
  P.part(.5).blob([-20, 2, -10, -9, 6, -11, 18, -8, 20, 0, 8, 10, -8, 10], r); P.decal(() => { for (let y = -8; y < 10; y += 4) for (let x = -14; x < 20; x += 5) P.dot(x + (y & 4) * .6, y, 2, 1, r[4]); });
  P.part(.5).rope([[14, -3], [25, -11], [27, -23], [34, -31]], 6.6, 4, r); P.part(.5).disc(36, -33, 5.4, r, .1); P.part(.5).poly([40, -36, 51, -31, 46, -29, 40, -30], t, .8); P.dot(37, -35, 2, 2, '#1b1020');
  for (let i = 0; i < 3; i++) plume(P, 33, -37, 246 - i * 26 + A(ph + i) * 6, 19 - i * 2, 2.8, t, .7);
  wingOf(P, -3, -6, -104 + fl * 28, 1.05, r, t, .04);
}
function drawDragon(P, o) {
  const r = ramp(o.r), t = ramp(o.t), q = spline(o.path, 9, false), n = q.length / 2;
  P.part(.4); for (let i = 4; i < n - 2; i += 4) { const x = q[i * 2], y = q[i * 2 + 1], dx = q[i * 2 + 2] - x, dy = q[i * 2 + 3] - y, d = Math.hypot(dx, dy) || 1, w = 13 * Math.sin(Math.PI * Math.pow(i / n, .75) * .8 + .2) + 5; P.poly([x + dy / d * w * .6 - dx / d * 3, y - dx / d * w * .6 - dy / d * 3, x + dy / d * (w + 9) - dx / d * 8, y - dx / d * (w + 9) - dy / d * 8, x + dy / d * w * .6 + dx / d * 4, y - dx / d * w * .6 + dy / d * 4], t, .55); }
  P.part(.5); for (let i = 0; i < n - 1; i++) { const u = i / n, w = 13 * Math.sin(Math.PI * Math.pow(u, .75) * .8 + .2) + 1; P.limb(q[i * 2], q[i * 2 + 1], q[i * 2 + 2], q[i * 2 + 3], w, w, r); }
  P.decal(() => { for (let i = 2; i < n - 1; i += 1) { const x = q[i * 2], y = q[i * 2 + 1], dx = q[i * 2 + 2] - x, dy = q[i * 2 + 3] - y, d = Math.hypot(dx, dy) || 1, w = 13 * Math.sin(Math.PI * Math.pow(i / n, .75) * .8 + .2); for (let k = -1; k <= 1; k += .5) P.dot(x + dy / d * w * (k + (i & 1) * .25) * .8, y - dx / d * w * (k + (i & 1) * .25) * .8, 2, 1, r[k < 0 ? 3 : 1]); } });
  const hx = q[n * 2 - 2], hy = q[n * 2 - 1]; P.F = frame(hx, hy, o.a || 0);
  P.part(.4); for (let i = 0; i < 8; i++) P.rope(wave(-4 + i, -8 + i * 2.4, 6, 8, 206 - i * 9, 12, i, -4), 4, .4, t, .1);
  P.part(.5).rope([[2, -12], [-10, -24], [-24, -30], [-34, -28]], 2.6, .8, t, .3).rope([[-10, -24], [-14, -34], [-22, -40]], 1.8, .6, t, .3);
  P.part(.5).poly([0, 6, 18, 6, 34, 14, 30, 19, 14, 18, -4, 14], r, .4); P.part(0).poly([10, 4, 38, 4, 32, 13, 14, 10], '#231038'); for (const x of [18, 24, 30]) P.poly([x, 3, x + 3, 3, x + 1.5, 8], '#ffffff');
  P.part(.5).blob([-12, -8, 0, -15, 10, -14, 20, -8, 32, -10, 40, -4, 40, 3, 26, 5, 8, 6, -10, 12], r); P.part(0).poly([8, -9, 16, -7, 11, -4], '#fff2a0'); P.dot(12, -7, 2, 2, '#7a1020'); P.disc(36, -5, 1.6, r, -.4);
  P.part(.4).rope([[36, 0], [48, -8], [58, -2], [66, -10]], 1.2, .5, t, .3).rope([[34, 4], [46, 8], [52, 18]], 1.2, .5, t, .3);
}

/* ---------- 유물 형상 ---------- */
/* 칠지도: 곧은 몸체 좌우로 가지 여섯이 어긋나게 뻗은 백제의 칼 */
function drawSevenSword(P, r) {
  r = ramp(r); P.part(.5).poly([-2.6, 0, 2.6, 0, 2.4, -66, 0, -76, -2.4, -66], r, x => x < 0 ? .5 : .85);
  [[1, -14], [-1, -21], [1, -31], [-1, -38], [1, -48], [-1, -55]].forEach(([d, y]) => { P.part(.4).poly([d * 1.6, y, d * 8, y - 3, d * 11.4, y - 15, d * 8.4, y - 9, d * 5.4, y - 6, d * 1.6, y - 5], r, d > 0 ? .85 : .6); });
  P.part(.5).poly([-2, 0, 2, 0, 1.6, 14, -1.6, 14], r, .35); P.seg(0, -4, 0, -62, r[1]);
}
/* 백제금동대향로: 용 받침, 연꽃 몸체, 산봉우리 뚜껑, 꼭대기 봉황 */
function drawBurner(P, r) {
  r = ramp(r); P.part(.5).blob([-13, 0, -11, -4, 0, -6, 11, -4, 13, 0], r); P.part(.4); P.rope([[-9, -4], [-10, -11], [-2, -10], [2, -15], [0, -21]], 2, 1.7, r).rope([[9, -4], [8, -10], [3, -8]], 1.8, 1.2, r);
  P.part(.5).blob([-13, -34, -11, -25, -4, -20, 4, -20, 11, -25, 13, -34], r); P.decal(() => { for (let j = 0; j < 3; j++) for (let x = -14; x < 14; x += 5) P.poly([x + j * 2.5 % 5, -34 + j * 5, x + 5 + j * 2.5 % 5, -34 + j * 5, x + 2.5 + j * 2.5 % 5, -29 + j * 5], r, .85 - j * .15); });
  P.part(.5).blob([-13, -35, -11.6, -46, -5, -56, 0, -59, 5, -56, 11.6, -46, 13, -35], r); P.decal(() => { for (let j = 0; j < 4; j++) for (let i = -3; i < 4; i++) { const x = i * 6 + (j & 1) * 3, y = -36 - j * 5.4; P.poly([x - 3.4, y, x, y - 7, x + 3.4, y], r, .3 + ((i + j) & 1) * .16); P.poly([x - 3, y, x, y - 7, x - .4, y], r, .85); } });
  P.part(.5).seg(-13, -34.4, 13, -34.4, r[4]); P.part(.5).blob([-4, -62, 0, -66, 4, -65, 3, -60, -2, -59], r); P.part(.4).rope([[3, -64], [5, -69], [8, -70]], 1.4, 1, r); P.part(.4).rope([[-3, -63], [-9, -67], [-10, -74]], 1.8, .8, r).rope([[0, -65], [-3, -71], [-1, -76]], 1.8, .7, r);
}
/* 정림사지 오층석탑 */
function drawPagoda(P, r, s = 1) {
  r = ramp(r); let y = 0; const box = (w, h, v) => { P.part(.5).poly([-w, y, w, y, w, y - h, -w, y - h], r, x => x < w * .3 ? v + .12 : v - .14); y -= h; };
  box(21 * s, 4 * s, .55); box(17 * s, 6 * s, .5);
  for (let i = 0; i < 5; i++) {
    const w = (13 - i * 1.5) * s, h = (i ? 5 : 15) * s; box(w, h, .52); P.decal(() => { P.seg(-w, y, -w, y + h, r[3]); P.seg(w * .35, y, w * .35, y + h, r[1]); });
    const e = w + 6.4 * s; P.part(.5).poly([-e, y - 1.4 * s, -e + .6, y - 3.4 * s, -e + 3 * s, y - 2.6 * s, -w * .7, y - 6 * s, w * .7, y - 6 * s, e - 3 * s, y - 2.6 * s, e - .6, y - 3.4 * s, e, y - 1.4 * s, e - 3 * s, y, -e + 3 * s, y], r, (x, v) => v > y - 1.6 * s ? .3 : .74); y -= 6 * s;
  }
  box(3 * s, 4 * s, .5); P.part(.4).poly([-1.6, y, 1.6, y, 0, y - 8 * s], r, .7);
}
/* 첨성대: 병 모양으로 쌓은 27단 석조 천문대 */
function drawObservatory(P, r) {
  r = ramp(r); P.part(.5).poly([-25, 0, 25, 0, 25, -5, -25, -5], r, .5); P.part(.5).poly([-22, -5, 22, -5, 22, -10, -22, -10], r, .6);
  const R = t => 12 + 8.5 * Math.pow(1 - t, 1.7) + (t > .86 ? (t - .86) * 6 : 0); P.part(.5);
  for (let i = 0; i < 27; i++) { const y = -10 - i * 2.9, w = R(i / 26), off = hash(i, 3) * .3; for (let k = 0; k < 7; k++) { const a = -1 + 2 * (k + off * .5) / 7, b = Math.min(1, a + 2 / 7); P.poly([a * w, y, b * w, y, b * w, y - 2.9, a * w, y - 2.9], r, .34 + .42 * Math.sin((k / 7 * .8 + .1) * Math.PI) + hash(i, k) * .16 - (i & 1) * .07); } }
  P.part(.3).poly([-4, -45, 4, -45, 4, -54, -4, -54], '#161022'); P.part(.5).poly([-16, -88, 16, -88, 16, -92, -16, -92], r, .6); P.part(.5).poly([-14, -92, 14, -92, 14, -96, -14, -96], r, .75);
}
/* 광개토대왕릉비 */
function drawStele(P, r) {
  r = ramp(r); P.part(.5).poly([-24, 0, 25, 0, 21, -7, -20, -7], r, .4); P.part(.5).poly([-14, -6, 15, -6, 16.5, -52, 13, -96, 6, -101, -8, -99, -14, -92, -15.5, -48], r, x => x < 5 ? .62 : .36);
  P.decal(() => { for (let y = -92; y < -12; y += 5) for (let x = -11; x < 4; x += 4) if (hash(x, y) > .12) { P.dot(x, y, P.s > 1 ? 2 : 1, 1, r[4]); P.dot(x + 1, y + 2, 1, P.s > 1 ? 2 : 1, r[4]); } });
}

/* 움직이는 영체 프레임(8장)을 미리 그려 둔다 */
const BEASTS = {
  cavalry: [200, 170, 1.05, 88, 150, (P, f) => drawHorse(P, f, { r: GLOW.red, armor: ['#4a0c1c', '#8c1c28', '#c8402e', '#ff8a4a', '#ffd89a'], rider: 1 })],
  barded: [190, 130, 1.1, 90, 118, (P, f) => drawHorse(P, f, { r: GLOW.red, armor: ['#4a0c1c', '#8c1c28', '#c8402e', '#ff8a4a', '#ffd89a'] })],
  heavenly: [190, 176, 1, 90, 150, (P, f) => drawHorse(P, f, { r: GLOW.gold, wing: 1 })],
  tiger: [160, 100, 1.05, 74, 86, (P, f) => drawTiger(P, f, { r: GLOW.red })],
  phoenix: [330, 330, 1.3, 180, 180, (P, f) => drawPhoenix(P, f, { r: GLOW.jade, t: GLOW.gold })],
  phoenixS: [156, 150, .6, 84, 84, (P, f) => drawPhoenix(P, f, { r: GLOW.gold, t: GLOW.jade })],
  firebird: [250, 250, .92, 134, 130, (P, f) => drawPhoenix(P, f, { r: ['#5a1430', '#b0282e', '#f0602c', '#ffb048', '#fff0b4'], t: ['#7a2a10', '#d8741c', '#ffc440', '#ffe88a', '#fffbe0'] })],
};
function beast(name, t) { const [w, h, s, ox, oy, fn] = BEASTS[name], i = ((Math.floor(t * 14) % 8) + 8) % 8; return paintSprite(`b.${name}.${i}`, w, h, s, ox, oy, P => fn(P, i / 8 * TAU), C('#2a0a24')); }
