'use strict';
/* =====================================================================
   삼족오: 보스의 그림
   오른쪽을 보고 두 발로 선 자리가 (0, 0)이다. 자세(SAMP)와 페이즈 색(SAMC)을 섞어 한 장씩 그려 두고 다시 쓴다.
   삼족오는 고구려 무덤 벽화의 해 속에 그려진 세 발 까마귀다. 왕의 모습에 따라 색이 바뀌는 것은 게임의 창작이다.
   ===================================================================== */
const SAMC = {
  1: { body: ['#120810', '#26101a', '#431a1e', '#6e2a24', '#a04a30'], tip: ['#5a1014', '#a02418', '#dc4a20', '#ff8c3c', '#ffd08a'], gold: ['#5a3210', '#9a6420', '#d8a040', '#f6d078', '#fff4c0'], crest: ['#8c1a14', '#d83a1c', '#ff7428', '#ffb84a', '#fff0b0'], rib: ['#8c3410', '#d87020', '#ffa840', '#ffd890', '#fff6d8'], tails: 6, ribs: 3, sun: 1, pal: 'sam1' },
  2: { body: ['#080c16', '#121a28', '#1e2c3a', '#345058', '#5a8482'], tip: ['#06343c', '#0c6468', '#1c9c98', '#5cdccc', '#d0fff0'], gold: ['#5a3a14', '#9a7028', '#d4ac50', '#f0d890', '#fff8d4'], crest: ['#8c2a14', '#d85c1c', '#ff9c30', '#ffcf60', '#fff4c0'], rib: ['#08484c', '#128080', '#30b8ac', '#90ecdc', '#ecfff8'], tails: 7, ribs: 4, sun: 1.05, pal: 'sam2' },
  3: { body: ['#100810', '#22101a', '#381820', '#5c2c28', '#8c4c38'], tip: ['#4c0812', '#8c1018', '#c82428', '#f45c3c', '#ffb48c'], gold: ['#6a3a10', '#b07a24', '#ecb848', '#ffe088', '#fffad8'], crest: ['#8c0c14', '#d82018', '#ff5428', '#ffa040', '#ffe8a8'], rib: ['#5c0810', '#a01018', '#dc2c28', '#ff7c5c', '#ffd8c0'], tails: 8, ribs: 5, sun: 1.12, armor: 1, pal: 'sam3' },
  4: { body: ['#120820', '#241038', '#3c1a5c', '#5c3088', '#8c5cc0'], tip: ['#34107c', '#5c24b4', '#8c48e4', '#bc88ff', '#ecd8ff'], gold: ['#7a4a10', '#c08a28', '#f8c850', '#ffe898', '#fffce4'], crest: ['#b04a10', '#ec8c20', '#ffc440', '#ffe88c', '#fffce0'], rib: ['#3c1488', '#6830c0', '#9c60ec', '#d0a8ff', '#f8ecff'], tails: 9, ribs: 6, sun: 1.3, armor: 1, goldw: 1, pal: 'sam4' },
};
for (const c of Object.values(SAMC)) for (const k of ['body', 'tip', 'gold', 'crest', 'rib']) c[k] = ramp(c[k]);
Object.assign(PAL, { sam1: ['#fff6d0', '#ffb04a', '#ec5422', '#6e1a18'], sam2: ['#f0fffa', '#7ae8d8', '#1c9c98', '#0c3a48'], sam3: ['#fff0c8', '#ff9450', '#d82c28', '#5a0c18'], sam4: ['#fffce0', '#ffdc78', '#a060f0', '#3c1488'], quill: ['#ffe8c0', '#d86a34', '#5a2420', '#160a12'], sunny: ['#ffffff', '#fff4b0', '#ffc040', '#c05a14'] });

/* 자세. wn, wf: 가까운 날개와 먼 날개의 각도(-90이 위), kn, kf: 펼친 길이, by: 몸 높이, br: 몸 기울기, nk: 목 [앞으로, 위로], hd: 머리 각도, lg: 다리 [접힘, 벌림], tl: 꼬리 각도, ts: 꼬리 물결, op: 부리 벌림, eye */
const SAMP = {
  idle: (t, A = Math.sin) => ({ wn: -158 + A(t) * 5, wf: -28 - A(t) * 5, kn: .86, kf: .74, by: -50 + A(t) * 1.6, br: 0, nk: [18, 34 + A(t + .6)], hd: 0, lg: [0, 1], tl: 168, op: 0 }),
  fly: (t, A = Math.sin) => ({ wn: -122 + A(t) * 34, wf: -58 - A(t) * 34, kn: 1.1, kf: .98, by: -58 - A(t) * 6, br: -4, nk: [22, 32], hd: 2, lg: [.55, .8], tl: 160, op: 0 }),
  ready: (t, A = Math.sin) => ({ wn: -196 + A(t * 3) * 2, wf: -72 + A(t * 3) * 2, kn: 1.12, kf: .82, by: -46, br: -12, nk: [8, 38], hd: 8, lg: [0, 1.2], tl: 150, op: .3, eye: 1 }),
  up: (t, A = Math.sin) => ({ wn: -108 + A(t * 2) * 3, wf: -72 - A(t * 2) * 3, kn: 1.16, kf: 1.08, by: -56, br: -8, nk: [15, 40], hd: -14, lg: [.1, 1.1], tl: 150, op: .8, eye: 1 }),
  strike: (t, A = Math.sin) => ({ wn: -70 + A(t) * 4, wf: -10, kn: 1.2, kf: 1.1, by: -46, br: 14, nk: [32, 22], hd: 10, lg: [0, 1.4], tl: 186, op: 1, eye: 1 }),
  dive: t => ({ wn: -168, wf: -146, kn: 1.16, kf: .96, by: -46, br: 38, nk: [36, 10], hd: 18, lg: [.9, .5], tl: 196, op: .6, eye: 1 }),
  hurt: t => ({ wn: -138, wf: -8, kn: .96, kf: .84, by: -50, br: -16, nk: [4, 36], hd: -26, lg: [.2, 1.2], tl: 158, op: 1, shut: 1 }),
  groggy: (t, A = Math.sin) => ({ wn: 162 + A(t) * 2, wf: 24, kn: 1.02, kf: .86, by: -27 + A(t) * 1.5, br: 12, nk: [30, 6 + A(t) * 2], hd: 26 + A(t) * 4, lg: [.8, 1.3], tl: 176, op: .4, shut: 1, limp: 1 }),
  curl: t => ({ wn: -8, wf: -30, kn: .74, kf: .66, by: -36, br: 6, nk: [10, 12], hd: 34, lg: [.7, .8], tl: 178, op: 0, shut: 1 }),
  eat: (t, A = Math.sin) => ({ wn: -164, wf: -24, kn: .8, kf: .7, by: -44, br: 22, nk: [34, -8 + A(t * 2) * 8], hd: 34, lg: [.1, 1.2], tl: 160, op: A(t * 2) > 0 ? 1 : .2 }),
};
/* 깃 하나: 바탕, 끝 색, 깃대 */
function samQuill(P, x, y, ang, len, w, C1, v, tip, bend = 0) {
  const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), at = (l, q) => { const b = bend * (l / len) ** 2; return [x + c * l - s * (q + b), y + s * l + c * (q + b)]; };
  P.part(.55).poly(spline([...at(0, -w * .35), ...at(len * .4, -w * .85), ...at(len * .8, -w * .62), ...at(len, 0), ...at(len * .78, w * .78), ...at(len * .4, w * .72), ...at(0, w * .35)], 3), C1.body, v);
  P.decal(() => {
    if (tip) { P.poly([...at(len * .56, -w), ...at(len * .7, 0), ...at(len * .52, w), ...at(len * 1.1, w * 1.2), ...at(len * 1.1, -w * 1.2)], tip, v + .02); P.poly([...at(len * .5, -w), ...at(len * .64, 0), ...at(len * .46, w), ...at(len * .54, w), ...at(len * .71, 0), ...at(len * .58, -w)], C1.gold, .62); }
    P.seg(...at(len * .08, 0), ...at(len * .92, 0), ramp(C1.body)[4]);
  });
}
/* 날개. s: -1 왼쪽으로 펼친 가까운 날개, 1 오른쪽으로 펼친 먼 날개 */
function samWing(P, x, y, up, k, s, c, sh, limp) {
  P.shift = sh; const a = up * RAD, b = (up - s * -22) * RAD, ex = x + Math.cos(a) * 30 * k, ey = y + Math.sin(a) * 30 * k, wx = ex + Math.cos(b) * 32 * k, wy = ey + Math.sin(b) * 32 * k, G = c.gold, hang = limp ? 14 : 0;
  for (let i = 0; i < 6; i++) samQuill(P, lerp(x, ex, i / 5), lerp(y, ey, i / 5), up + s * (96 - i * 5 + hang), (40 + i * 3) * k, 5.6 * k, c, .3 + i % 2 * .16, i > 2 ? c.tip : null);
  for (let i = 0; i < 9; i++) { const u = i / 8; samQuill(P, lerp(ex, wx, u), lerp(ey, wy, u), up + s * (72 - i * 10.4 + hang), (52 + Math.sin(u * 2.5) * 24) * k, 5.6 * k, c, .36 + i % 2 * .18, c.goldw && i % 2 ? c.gold : c.tip, s * 5); }
  const B = u => u < .5 ? [lerp(x, ex, u * 2), lerp(y, ey, u * 2)] : [lerp(ex, wx, u * 2 - 1), lerp(ey, wy, u * 2 - 1)];
  for (let i = 0; i < 10; i++) { const u = i / 9, [qx, qy] = B(u); samQuill(P, qx, qy, up + s * (90 - u * 62 + hang), (27 - Math.abs(u - .5) * 6) * k, 5 * k, { ...c, body: c.goldw ? c.gold : c.body }, .5 + i % 2 * .2, i % 2 ? G : null); }
  /* 금빛 물결 띠 */
  for (let i = 0; i < 8; i++) { const u = i / 7, [qx, qy] = B(u), q = (up + s * (88 - u * 58 + hang)) * RAD, d = 12 * k; P.part(.5).poly([qx + Math.cos(q - .5) * d * .4, qy + Math.sin(q - .5) * d * .4, qx + Math.cos(q) * d * 1.35, qy + Math.sin(q) * d * 1.35, qx + Math.cos(q + .5) * d * .4, qy + Math.sin(q + .5) * d * .4], i % 2 ? G : c.tip, .66); }
  P.part(.5).rope([[x, y], [ex, ey], [wx, wy]], 5.6 * k, 2.6 * k, c.body, .24); P.part(.5).rope([[lerp(x, ex, .5), lerp(y, ey, .5) - 1], [ex, ey - 1], [wx, wy - 1]], 1.8 * k, 1.1 * k, G, .2); P.shift = 0;
}
/* 길게 흐르는 꼬리깃. 가운데가 넓고 끝이 뾰족하다. k: 끝 색이 시작되는 자리 */
function samStream(P, pts, w, r, tip, gold, k = .62) {
  const q = spline(pts.flat(), 4, false), n = q.length / 2, L = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = q[b * 2] - q[a * 2], dy = q[b * 2 + 1] - q[a * 2 + 1], d = Math.hypot(dx, dy) || 1, u = i / (n - 1), v = w * (.34 + .9 * Math.sin(Math.pow(u, 1.25) * Math.PI) + (u > .7 ? .25 * Math.sin((u - .7) / .3 * Math.PI) : 0)); L.push([q[i * 2], q[i * 2 + 1], -dy / d * v, dx / d * v]); }
  P.part(.5); for (let i = 0; i < n - 1; i++) { const A = L[i], B = L[i + 1], u = i / (n - 1), c = tip && u > k ? tip : gold && u > k - .07 ? gold : r, lit = A[3] < 0 ? .16 : -.16; P.poly([A[0] + A[2], A[1] + A[3], A[0], A[1], B[0], B[1], B[0] + B[2], B[1] + B[3]], c, .46 + lit); P.poly([A[0], A[1], A[0] - A[2], A[1] - A[3], B[0] - B[2], B[1] - B[3], B[0], B[1]], c, .46 - lit); }
  P.decal(() => { for (let i = 1; i < n * .9 | 0; i++) P.seg(L[i][0], L[i][1], L[i - 1][0], L[i - 1][1], r[4]); });
}
function samLeg(P, x, y, fx, fy, c, sh) {
  P.shift = sh; const g = c.gold, kx = (x + fx) / 2 - 5, ky = (y + fy) / 2 - 2; P.part(.5).limb(x, y - 4, kx, ky - 3, 6.4, 3.4, c.body); P.part(.5).limb(kx, ky - 4, fx, fy - 4, 2.4, 1.9, g); P.decal(() => { for (let i = 0; i < 4; i++) P.dot(lerp(kx, fx, .2 + i * .2), lerp(ky - 4, fy - 4, .2 + i * .2), 2, 1, ramp(g)[1]); });
  P.part(.5); for (const [dx, dy] of [[11, 0], [7, 2.4], [-7, .6]]) P.rope([[fx, fy - 4], [fx + dx * .55, fy - 4.4], [fx + dx, fy + dy * .4]], 1.9, .7, g); P.shift = 0;
}
function drawSam(P, ph, name, t) {
  const c = SAMC[ph], q = SAMP[name](t), A = Math.sin, cr = Math.cos(q.br * RAD), sr = Math.sin(q.br * RAD), W = (x, y) => [x * cr - y * sr, q.by + x * sr + y * cr], out = {};
  /* 꼬리깃과 리본 */
  const [tx, ty] = W(-20, 6), fall = q.limp ? 1 : 0;
  for (let i = 0; i < c.ribs; i++) { const p = wave(tx, ty, 11, 9.6 + i * .5, q.tl - 26 + i * 20, 17, t + i * 1.7, (i % 2 ? 6.4 : -5.4) * (fall ? .3 : 1)); if (fall) for (const v of p) v[1] = Math.min(v[1], 3); samStream(P, p, 2.6, c.rib); }
  for (let i = 0; i < c.tails; i++) {
    const u = c.tails > 1 ? i / (c.tails - 1) : 0, p = wave(tx + 2, ty - 3 + u * 6, 9, 11.4 - Math.abs(u - .45) * 3 + (ph - 1) * .4, q.tl + 34 - u * 74, 10, t + i * .8, fall ? 0 : 3 - u * 7.5); if (fall) for (const v of p) v[1] = Math.min(v[1], 2);
    samStream(P, p, 5.2, c.body, i % 2 && c.goldw ? c.gold : c.tip, c.gold);
  }
  /* 먼 날개, 다리 셋 */
  samWing(P, ...W(8, -12), q.wf + q.br * .5, q.kf, 1, c, -.12, q.limp);
  const fold = q.lg[0], sp = q.lg[1], foot = (x, y) => [lerp(x * sp, x * sp - 13, fold), lerp(y, q.by + 40, fold)];
  { const h = W(8, 12); samLeg(P, ...h, ...foot(23, -2), c, -.18); } { const h = W(-8, 12); samLeg(P, ...h, ...foot(-15, -1), c, -.1); }
  /* 목걸이처럼 겹친 가슴깃과 몸 */
  P.part(.5).blob([...W(-27, 4), ...W(-15, -14), ...W(4, -20), ...W(20, -16), ...W(25, -2), ...W(16, 13), ...W(0, 18), ...W(-17, 14)], c.body);
  P.decal(() => { for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const [x, y] = W(-26 + i * 6 + (j & 1) * 3, -14 + j * 6); P.dot(x, y, 3, 1, ramp(c.body)[(i + j) % 3 ? 3 : 4]); } });
  { const h = W(2, 13); samLeg(P, ...h, ...foot(4, 1), c, 0); }
  const nb = W(15, -10), hx = nb[0] + q.nk[0], hy = nb[1] - q.nk[1], mid = [(nb[0] + hx) / 2 + 5, (nb[1] + hy) / 2 + 3]; out.head = [hx, hy];
  P.part(.5).rope([[nb[0] - 4, nb[1] + 8], nb, mid, [hx, hy]], 11, 6, c.body, .02);
  P.decal(() => { for (let i = 0; i < 6; i++) { const u = i / 5, x = lerp(nb[0], hx, u), y = lerp(nb[1], hy, u); P.poly([x - 3, y - 2, x + 9 - u * 3, y - 3, x + 3, y + 3], c.tip, .5 + (i & 1) * .16); } });
  for (let i = 0; i < 7; i++) { const u = i / 6, [x, y] = W(-1 + u * 26, -12 - Math.sin(u * 3) * 3); P.part(.5).poly([x - 4, y - 3, x + 4, y - 3, x + 1 + u * 2, y + 11 + Math.sin(u * 3.1) * 7], i % 2 ? c.gold : c.tip, .5 + (i % 2) * .16); }
  if (c.armor) { P.part(.5).blob([...W(2, -14), ...W(13, -17), ...W(24, -8), ...W(20, 5), ...W(9, 9), ...W(1, 0)], c.gold); P.decal(() => { const [x, y] = W(13, -4); P.disc(x, y, 4.4, c.tip); P.disc(x - 1, y - 1, 1.8, ramp('#fff4c0')); for (let i = 0; i < 4; i++) P.seg(...W(3 + i * 6, -16), ...W(5 + i * 5, 8), ramp(c.gold)[1]); }); }
  /* 머리: 불꽃 볏, 금빛 얼굴 가리개, 굽은 부리 */
  const H = q.hd * RAD, hc = Math.cos(H), hs = Math.sin(H), h = (x, y) => [hx + x * hc - y * hs, hy + x * hs + y * hc], hl = L => L.flatMap(v => h(...v));
  for (let i = 0; i < 6 + (ph > 2 ? 2 : 0); i++) { const an = q.hd + 196 + i * 17, ln = 28 - Math.abs(i - 2) * 2.4 + A(t * 2 + i) * 1.6 - (q.limp ? 7 : 0); samQuill(P, ...h(-2, -3), an, ln, 3.6, { ...c, body: c.crest }, .5 + i % 2 * .2); }
  P.part(.5).blob(hl([[-8, 0], [-5, -8], [3, -9], [9, -5], [10, 1], [4, 6], [-4, 6]]), c.body);
  P.part(.5).poly(hl([[-6, -7], [2, -10.5], [10, -7], [12, -3], [5, -3.4], [0, 0], [-5, -1]]), c.gold, .66);
  const o = q.op * 4; P.part(.5).poly(hl([[6, 1 + o * .4], [18, 3 + o], [12, 6 + o * .6], [5, 6]]), c.gold, .3); P.part(.5).poly(hl([[7, -5], [15, -4.4], [23, 1], [24, 5], [18, 2.4], [7, 2]]), c.gold, .74);
  if (q.shut) P.seg(...h(3, -1.6), ...h(8, -1), '#1a0a10'); else { P.part(0).poly(hl([[2.4, -3.4], [8, -2.6], [7, .4], [3.4, -.4]]), q.eye ? '#fffce0' : '#ffb030'); if (!q.eye) P.dot(...h(5.4, -2.4), 2, 2, '#3a0808'); }
  samWing(P, ...W(-6, -11), q.wn + q.br * .5, q.kn, -1, c, .04, q.limp); return out;
}
const SAMF = { idle: 8, fly: 8, ready: 2, up: 4, strike: 2, dive: 1, hurt: 1, groggy: 6, curl: 1, eat: 6 }, SAMR = { idle: 7, fly: 14, ready: 14, up: 12, strike: 12, dive: 1, hurt: 1, groggy: 5, curl: 1, eat: 9 };
const SAMW = 380, SAMH = 330, SAMX = 190, SAMY = 240;
/* 한 장을 꺼낸다. 처음 부를 때 그린다 */
function samSprite(ph, name, t = 0) {
  const n = SAMF[name], i = (Math.floor(t * SAMR[name]) % n + n) % n;
  return sprite(`sam.${ph}.${name}.${i}`, () => { const p = new Paint(SAMW, SAMH, 1.06, SAMX, SAMY), o = drawSam(p, ph, name, i / n * TAU), c = p.toCanvas(C('#1a0810')); c.ox = SAMX; c.oy = SAMY; c.head = o.head; return c; });
}
const samFrames = ph => Object.keys(SAMF).flatMap(k => Array.from({ length: SAMF[k] }, (_, i) => [ph, k, (i + .5) / SAMR[k]]));
/* 머리 뒤의 해. 그로기 때는 빛이 꺼진다 */
function samSun(ph, on) {
  return paintSprite(`samsun.${ph}.${on}`, 120, 120, 1, 60, 60, P => {
    const k = SAMC[ph].sun, r = on ? ramp(['#c8681c', '#f09c30', '#ffc850', '#ffe898', '#fffce4']) : ramp(['#2a1a20', '#3c2a2c', '#54403c', '#6c5850', '#84706a']), R = 27 * k; P.part(.2);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, L = R * (i % 2 ? 1.36 : 1.62), b = .13, w = .28; P.poly([Math.cos(a - b) * R, Math.sin(a - b) * R, Math.cos(a + w) * L, Math.sin(a + w) * L, Math.cos(a + b) * R, Math.sin(a + b) * R], r, i % 2 ? .4 : .62); }
    P.part(.3).disc(0, 0, R, r, .1); P.part(.3).disc(0, 0, R * .8, on ? ramp(['#d87820', '#f0a034', '#ffcc5c', '#ffe490', '#fff6cc']) : r, -.06); P.decal(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.disc(Math.cos(a) * R * .56, Math.sin(a) * R * .56, R * .13, r, .3); P.seg(Math.cos(a + .26) * R * .3, Math.sin(a + .26) * R * .3, Math.cos(a + .26) * R * .74, Math.sin(a + .26) * R * .74, ramp(r)[1]); } });
  }, null);
}
/* 화면에 그리기: 해 → 몸. o: {face, sun, alpha, flash, rot} */
function putSam(g, ph, name, t, x, y, o = {}) {
  const s = samSprite(ph, name, t), f = o.face || 1, u = samSun(ph, o.sun === 0 ? 0 : 1), hx = (s.head[0] - 5) * 1.06, hy = (s.head[1] - 6) * 1.06, k = SAMC[ph].sun; g.save(); g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot * f); g.scale(f, 1); if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  if (o.sun !== 0) glow(g, hx, hy, 62 * k + Math.sin(t * 5) * 3, ph === 4 ? '#ffd860' : '#ffa030', .62 * (o.alpha ?? 1)); g.drawImage(u, Math.round(hx) - 60, Math.round(hy) - 60);
  g.drawImage(o.flash ? tinted(s, '#ffffff', .72) : o.tint ? tinted(s, o.tint, o.ta || .4) : s, -s.ox, -s.oy); g.restore(); return [x + hx * f, y + hy];
}
