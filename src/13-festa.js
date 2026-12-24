'use strict';
/* =====================================================================
   축제 의상: 3번 크리스마스, 4번 벚꽃
   다른 의상과 똑같이 여덟 부위로 나뉘어 있어 부위끼리 자유롭게 섞인다.
   역사 고증과 무관한 놀이용 의상이다.
   ===================================================================== */
const SNOW = ['#8292b8', '#b4c4e2', '#dde6f8', '#f3f8ff', '#ffffff'], XRED = ['#4a0814', '#8c1420', '#cc2430', '#f0585a', '#ffb8a8'], PINE = ['#0a2a20', '#14523a', '#1f7d50', '#52b070', '#b4e8a8'], ICE = ['#3a5c9c', '#6c9cd4', '#a4d0f2', '#dcf2ff', '#ffffff'];
const SAK = ['#a03c68', '#dc6c98', '#f8a4c0', '#ffd0e0', '#fff4f8'], BARK = ['#2a1418', '#4c2a28', '#764638', '#a4705a', '#d4a890'], CREAM = ['#a88c94', '#d8c0c4', '#f6e8ea', '#fff8f8', '#ffffff'], WALNUT = ['#2a140e', '#4c2818', '#7a4628', '#a8703c', '#dcae70'];
HAIR.snowy = ramp(['#5c6c98', '#94a8d0', '#cadcf4', '#eef6ff', '#ffffff']); HAIR.chest = ramp(['#200c10', '#3e1a18', '#642e22', '#8e4c30', '#c88454']); HAIR.pink = ramp(['#7c3058', '#b85a84', '#e894b0', '#ffc4d4', '#fff0f4']); HAIR.plum = ramp(['#180818', '#301028', '#4c1c3c', '#743458', '#b87498']);

/* ---------- 작은 장식 ---------- */
function bloom(P, x, y, r = 3, c = SAK, k = 0) { const q = ramp(c); P.part(.35); for (let i = 0; i < 5; i++) { const a = (i * 72 - 90 + k) * RAD; P.disc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .52, q[i % 2 ? 2 : 3]); } P.disc(x, y, r * .3, C('#c83868')); if (P.s * r > 4) for (let i = 0; i < 5; i++) { const a = (i * 72 - 54 + k) * RAD; P.dot(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, 1, 1, '#ffe07a'); } }
function flake(P, x, y, r, c = '#ffffff') { for (let i = 0; i < 3; i++) { const a = (i * 60 + 30) * RAD, u = Math.cos(a), v = Math.sin(a); P.seg(x - u * r, y - v * r, x + u * r, y + v * r, c); if (P.s * r > 5) for (const s of [-1, 1]) for (const d of [-1, 1]) P.seg(x + u * r * .55 * s, y + v * r * .55 * s, x + s * r * .85 * Math.cos(a + d * .42), y + s * r * .85 * Math.sin(a + d * .42), c); } }
function ribbonTie(P, x, y, k, c) { const r = ramp(c); P.part(.5).poly([x, y, x - 5 * k, y - 3.6 * k, x - 5.6 * k, y + 2.6 * k], r, .7).poly([x, y, x + 5 * k, y - 3.6 * k, x + 5.6 * k, y + 2.6 * k], r, .55); P.part(.4).poly([x - .6 * k, y, x - 4 * k, y + 7 * k, x - 1.4 * k, y + 6 * k], r, .45).poly([x + .6 * k, y, x + 4 * k, y + 7 * k, x + 1.4 * k, y + 6 * k], r, .6); P.part(.4).disc(x, y, 1.6 * k, r, .15); }
function holly(P, x, y, k = 1) { const g = ramp(PINE); for (const s of [-1, 1]) P.part(.45).poly([x, y, x + s * 2 * k, y - 3.4 * k, x + s * 4 * k, y - 2.4 * k, x + s * 5.4 * k, y - 4 * k, x + s * 8 * k, y - 1.6 * k, x + s * 5.6 * k, y - .2 * k, x + s * 5 * k, y + 1.8 * k, x + s * 2.4 * k, y + .8 * k], g, s > 0 ? .75 : .5); P.part(.4).disc(x - 1.4 * k, y - .4 * k, 1.7 * k, ramp(XRED)).disc(x + 1.6 * k, y - .2 * k, 1.7 * k, ramp(XRED)).disc(x, y - 2.4 * k, 1.7 * k, ramp(XRED)); }
function star5(P, x, y, r, c = GOLD, sh) { const p = []; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * RAD, q = i & 1 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } P.part(.45).poly(p, ramp(c), sh); }
/* 보송보송한 털 띠 */
function fluff(P, a, b, r, c = SNOW, n) { const q = ramp(c), L = Math.hypot(b[0] - a[0], b[1] - a[1]); n = n || Math.max(3, Math.round(L / (r * .95))); P.part(.5); for (let i = 0; i <= n; i++) { const u = i / n; P.disc(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (i & 1 ? .5 : -.4) * r * .3, r * (i & 1 ? .9 : 1.06), q, .08); } }
const jingle = (P, x, y, r, c = GOLD) => { const q = ramp(c); P.part(.5).disc(x, y, r, q); P.decal(() => { P.seg(x - r * .6, y + r * .3, x + r * .6, y + r * .3, q[0]); P.dot(x - r * .4, y - r * .5, 1, 1, '#fffdf0'); }); };
/* 줄무늬 사탕: 길을 따라 빨강과 흰색을 번갈아 칠한다 */
function candy(P, pts, w, c1 = XRED, c2 = SNOW, step = 3.6) { const q = spline(pts.flat(), 6, false), n = q.length / 2; let d = 0; P.part(.55); for (let i = 1; i < n; i++) { const a = [q[i * 2 - 2], q[i * 2 - 1]], b = [q[i * 2], q[i * 2 + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / 1.2)); for (let k = 0; k < m; k++) { const u = k / m, v = (k + 1) / m; P.limb(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[0], b[0], v), lerp(a[1], b[1], v), w, w, ramp(Math.floor((d + L * u) / step) & 1 ? c1 : c2)); } d += L; } }
/* 불 켜진 전구. 차례로 깜빡인다 */
const BULB = ['#ff5a4a', '#ffd84a', '#5ae08a', '#6ab8ff'];
const bulb = (P, R, x, y, i, r = 1.9) => { const on = Math.sin(R.t * 5 + i * 1.9) > -.2, c = BULB[i & 3]; P.part(.35).disc(x, y, r, ramp(c), on ? .3 : -.25); };
/* 이미 있는 파츠에 덧그리기. o: { 층: 그리기 } */
const plus = (item, o, chains) => { const L = { ...item.layers }; for (const k in o) { const f = L[k]; L[k] = (P, R) => { if (f) f(P, R); P.F = null; o[k](P, R); }; } return { ...item, chains: { ...item.chains, ...chains }, layers: L }; };
const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/* 치마나 망토의 두 가장자리 사슬 사이 한 점 */
const onCloth = (R, a, b, u, v) => { const A = down(R, a), B = down(R, b), i = v * (A.length - 1), k = Math.min(A.length - 2, i | 0); return mid(mid(A[k], A[k + 1], i - k), mid(B[k], B[k + 1], i - k), u); };

/* ---------- 머리 장식 ---------- */
const crownSanta = ({ c, fur = SNOW, bell }) => ({
  chains: { tp: { at: R => fpt(R.H, -4, -33), n: 6, len: 4.8, rest: 196, curl: -17, st: .2 } },
  layers: { crown(P, R) {
    const r = ramp(c), p = down(R, 'tp'), e = p[p.length - 1]; P.part(.5).rope([fpt(R.H, 4, -28), ...p], 6.4 * R.B.hs, 2.2, r); P.F = R.H; P.part(.45).blob([-11, -17, -10, -26, -3, -33, 4, -32.4, 10, -26, 12.4, -17, 0, -20], r); P.F = null; if (bell) jingle(P, ...e, 2.8); else { P.part(.5).disc(...e, 3.4, ramp(fur), .1); }
    P.F = R.H; fluff(P, [-11, -16.6], [1, -19.6], 2.8, fur, 5); fluff(P, [1, -19.6], [12.6, -16.6], 2.8, fur, 5);
  } },
});
/* 긴 뿔 머리띠: 순록 */
const crownAntler = ({ horn = WALNUT, band = XRED }) => ({
  layers: { crown(P, R) {
    P.F = R.H; const h = ramp(horn); for (const [x, s, b] of [[4.6, 1, -.12], [-3.4, -1, 0]]) { P.part(.5).rope([[x, -23], [x + s * 3, -31], [x + s * 9, -36], [x + s * 10, -44]], 2, .9, h, b); P.part(.4).rope([[x + s * 3, -31], [x + s * 1, -38], [x + s * 3, -42]], 1.4, .7, h, b).rope([[x + s * 8, -35], [x + s * 14, -38]], 1.2, .6, h, b); }
    P.part(.45).poly([-10, -17, 0, -20.4, 11.6, -17.8, 11.4, -14.8, 0, -17.4, -9.8, -13.8], ramp(band)); jingle(P, 5.6, -17.6, 2.3); holly(P, -5.6, -18.2, .8);
  } },
});
/* 눈꽃 관 */
const crownFlake = () => ({
  layers: { crown(P, R) {
    P.F = R.H; const q = ramp(ICE), s = ramp(SNOW); for (const [x, h, w] of [[-7, 9, 2], [-3, 13, 2.2], [8, 11, 2], [2, 19, 3]]) P.part(.45).poly([x - w, -20.4, x - w * .8, -20 - h * .6, x + x * .08, -21 - h, x + w, -20 - h * .55, x + w, -20.2], q, (a, b) => a > x ? .85 : .5);
    P.part(.45).poly([-10, -17.6, 1, -22, 11.4, -18, 11.4, -15.6, 1, -19, -9.8, -14.6], s); P.part(0).disc(2, -29, 2.4, q[1]); flake(P, 2, -29, 4.4); P.part(.4).seg(-9, -15, -9.6, -5, '#ffffff').disc(-9.6, -4, 1.4, q);
  } },
});
/* 뾰족한 요정 고깔 */
const crownElf = ({ c, trim }) => ({
  chains: { tp: { at: R => fpt(R.H, -5, -36), n: 5, len: 5, rest: 200, curl: -22, st: .13 } },
  layers: { crown(P, R) { const r = ramp(c), p = down(R, 'tp'); P.part(.5).rope([fpt(R.H, 1, -30), ...p], 5.4 * R.B.hs, 1, r); P.F = R.H; P.part(.45).blob([-10.6, -18, -9.4, -26, -5, -35, 1, -36, 7, -28, 12, -18, 1, -21], r); P.part(.5); for (let i = 0; i < 6; i++) { const x = -10.6 + i * 3.9, y = -18.6 - Math.sin(i / 5 * Math.PI) * 2.4; P.poly([x, y - 2.4, x + 4.2, y - 2.4, x + 2.1, y + 3.6], ramp(trim), .5 + (i & 1) * .2); } P.F = null; jingle(P, ...p[p.length - 1], 2.7); } },
});
/* 비껴 쓴 눈사람 탈 */
const crownSnowman = () => plus(crownMask(SNOW, XRED), { crown(P, R) { P.F = R.H; P.part(.5).disc(-6, -20, 6.6, ramp(SNOW), .06); P.part(0); for (const [x, y] of [[-8.2, -22], [-3.6, -22]]) P.disc(x, y, 1.1, C('#1c1830')); P.poly([-6.4, -20.6, -1, -18.6, -6.2, -18.4], '#f08a30').poly([-8.6, -17, -6, -15.6, -3.4, -17, -6, -14.4], '#1c1830'); P.part(.4).poly([-12, -25, -8, -28.4, -2.6, -28, 0, -24.6, -6, -26], ramp(PINE)).disc(-6, -29, 1.8, ramp(XRED)); } });
/* 벚꽃 머리띠, 화관, 가지 꽂은 관모 */
const crownBlossom = ({ band, n = 3, tail }) => ({
  chains: tail ? { bt: { at: R => fpt(R.H, -9, -16), n: 7, len: 4.8, rest: 140, curl: -3, st: .06, light: 1.4 } } : {},
  layers: { ...(tail ? { hairBack(P, R) { P.part(.4).rope(down(R, 'bt'), 1.1, 1.8, ramp(tail)); } } : {}), crown(P, R) { P.F = R.H; P.part(.4).poly([-9.8, -17, 0, -20, 11.4, -17.6, 11.2, -15.6, 0, -17.8, -9.6, -14.6], ramp(band)); const L = [[-6.4, -20, 4.2], [-1, -23.4, 3.4], [-9.6, -15, 3], [4.2, -22.4, 3.2], [9, -19.4, 3]]; for (let i = n - 1; i >= 0; i--) bloom(P, L[i][0], L[i][1], L[i][2], SAK, i * 25); } },
});
function branch(P, pts, w, fl) { P.part(.45).rope(pts, w, w * .4, ramp(BARK)); for (const [x, y, r, k] of fl) bloom(P, x, y, r, SAK, k || 0); }
const crownSprig = ({ cap }) => ({ layers: { crown(P, R) {
  P.F = R.H; branch(P, [[-4, -25], [-9, -33], [-8, -41], [-13, -47]], 1.6, [[-13, -47, 3], [-9, -34, 3.2, 30], [-6.6, -41, 3.6, 10]]); branch(P, [[-2, -26], [1, -34], [6, -38]], 1.3, [[6, -38.6, 3.4, 20], [0, -33, 2.8]]);
  P.part(.6).blob([-9.4, -19, -8.4, -26, -2, -30, 6, -28, 10, -20.5, 0, -22], ramp(cap)); P.part(.5).poly([-10, -20.6, 0, -23, 11, -21, 11.2, -17.8, 0, -20, -9.8, -17], ramp(CREAM)); bloom(P, 6, -20.6, 2.8);
} } });

/* ---------- 상의 ---------- */
const wristFur = (P, R, far, fur) => { const E = far ? R.eF : R.eN, H = far ? R.hF : R.hN, w = R.B.aw; P.part(.5).disc(...mid(E, H, .74), 4.5 * w, ramp(fur), .06).disc(...mid(E, H, .88), 4.3 * w, ramp(fur), .06); };
const topSanta = ({ main, fur = SNOW, belt = '#241a24', lace }) => ({
  layers: {
    armFar(P, R) { armPlain(P, R, 1, main, null, R.B.m ? 1.1 : .92); wristFur(P, R, 1, fur); }, armNear(P, R) { armPlain(P, R, 0, main, null, R.B.m ? 1.1 : .92); wristFur(P, R, 0, fur); },
    torso(P, R) { const t = R.B.tl; P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl); if (lace) { P.decal(() => { for (let y = -t + 6; y < -6; y += 5) { P.seg(-3, y, 6, y + 3, lace); P.seg(6, y, -3, y + 3, lace); } }); } else { fluff(P, [2, -t + 3], [2.4, 2], 2.5, fur); P.part(.4); for (const y of [-t + 9, -t + 15]) P.disc(5.8, y, 1.3, ramp(GOLD)); } fluff(P, [-6, -t + 1], [7, -t + .4], 3.2, fur); },
    belt(P, R) { P.F = R.T; const m = R.B.m ? 1 : .8; P.part(.6).poly([-9.6 * m, -5.4, 9.6 * m, -6.4, 9.8 * m, -.6, -9.8 * m, .4], ramp(belt), .45); P.part(.5).poly([-1.6, -7.2, 6, -7.6, 6, .6, -1.6, 1], ramp(GOLD)); P.decal(() => P.poly([.4, -5, 4, -5.2, 4, -1.6, .4, -1.4], ramp(belt), .3)); },
  },
});
const chestFlakes = item => plus(item, { torso(P, R) { P.F = R.T; P.part(0); for (const [x, y, r] of [[-4.6, -9, 2.4], [5, -19, 2]]) flake(P, x, y, r, '#5c94d4'); } });
const chestBloom = (item, L = [[-4.4, -20, 2.8], [5, -13, 2.4], [-2.4, -9.6, 2]]) => plus(item, { torso(P, R) { P.F = R.T; L.forEach(([x, y, r], i) => bloom(P, x, y, r, SAK, i * 30)); } });

/* ---------- 어깨 ---------- */
/* 줄무늬 목도리 */
const shoulderScarf = (a, b) => ({
  chains: { sc: { at: R => fpt(R.T, -5, -R.B.tl), n: 9, len: 4.6, rest: 140, curl: -2, st: .06, light: 1.3 } },
  layers: {
    back(P, R) { const p = down(R, 'sc'), n = p.length - 1; P.part(.45); for (let i = 0; i < n; i++) P.limb(...p[i], ...p[i + 1], 2.8, 2.9, ramp(i & 1 ? b : a)); P.part(.3); for (const d of [-2, 0, 2]) P.seg(p[n][0] + d, p[n][1], p[n][0] + d - 1, p[n][1] + 4, ramp(b)[3]); },
    neck(P, R) { P.F = R.T; const t = R.B.tl; P.part(.5); for (let i = 0; i < 6; i++) P.limb(-6.4 + i * 2.3, -t - 1 + Math.sin(i) * .3, -4.1 + i * 2.3, -t - 1.2, 3.7, 3.7, ramp(i & 1 ? b : a)); },
  },
});
/* 겹쳐 핀 꽃잎 어깨 장식 */
const shoulderPetal = (c = SAK) => {
  const f = (P, S, a, k) => { P.F = frame(S[0], S[1], a); const r = ramp(c); for (const [q, w] of [[62, .92], [-38, .92], [12, 1.08]]) { const u = q * RAD, x = Math.sin(u), y = Math.cos(u), L = 13 * k * w, W = 6 * k * w; P.part(.5).blob([0, -3, x * L * .5 + y * W, y * L * .5 - x * W - 2, x * L + y * W * .5, y * L - x * W * .5 - 2, x * L * .84, y * L * .84 - 2, x * L - y * W * .5, y * L + x * W * .5 - 2, x * L * .5 - y * W, y * L * .5 + x * W - 2], r, (X, Y) => .9 - Math.hypot(X, Y) / L * .5); } P.part(.4).disc(0, -2, 2.3 * k, ramp(GOLD)); };
  return { layers: { shoulderFar(P, R) { f(P, R.sF, (angOf(R.sF, R.eF) - 90) * .5, (R.B.m ? .9 : .7) * R.B.kx); }, shoulderNear(P, R) { f(P, R.sN, (angOf(R.sN, R.eN) - 90) * .5, (R.B.m ? 1 : .8) * R.B.kx); } } };
};

/* ---------- 하의와 신발 ---------- */
/* 자락 끝에 털을 두른다 */
const hemFur = (item, fur = SNOW, v = .96) => plus(item, { skirt(P, R) { let a = onCloth(R, 'kA', 'kB', 0, v); for (let i = 1; i <= 3; i++) { const b = onCloth(R, 'kA', 'kB', i / 3, v); fluff(P, a, b, 2.3, fur); a = b; } } });
const hemBits = (item, draw, L) => plus(item, { skirt(P, R) { L.forEach(([u, v, r], i) => draw(P, ...onCloth(R, 'kA', 'kB', u, v), r, i)); } });
const hemBloom = (item, L = [[.16, .8, 3], [.42, .92, 2.6], [.74, .7, 2.8], [.9, .9, 3], [.3, .5, 2.2]]) => hemBits(item, (P, x, y, r, i) => bloom(P, x, y, r, SAK, i * 27), L);
const hemFlake = item => hemBits(item, (P, x, y, r) => { P.part(0); flake(P, x, y, r); }, [[.14, .72, 3.4], [.44, .9, 3], [.8, .62, 3.4], [.9, .9, 2.6], [.62, .4, 2.4]]);
const shoeTop = (item, high, draw) => { const g = (P, R, far) => { const K = far ? R.kF : R.kN, A = far ? R.aF : R.aN; draw(P, R, mid(K, A, 1 - high), far); }; return plus(item, { shoeFar(P, R) { g(P, R, 1); }, shoeNear(P, R) { g(P, R, 0); } }); };
const shoeFur = (c, high = .55, fur = SNOW) => shoeTop(shoe(c, fur, high), high, (P, R, p) => { const w = 4.8 * R.B.lw * (R.B.m ? 1 : .84); fluff(P, [p[0] - w, p[1] - .4], [p[0] + w, p[1] + .2], 2.6, fur, 3); });
const shoeElf = (c, trim) => shoeTop(shoe(c, trim, .34), .34, (P, R, p, far) => { P.F = far ? R.fF : R.fN; P.part(.4).rope([[8, 1], [13, .6], [15.6, -3], [13, -6]], 2.6, .9, ramp(c)); jingle(P, 12.4, -6.4, 1.9); });
const shoeBloom = (c, trim, high = .3) => shoeTop(shoe(c, trim, high), high, (P, R, p, far) => { P.F = far ? R.fF : R.fN; bloom(P, 5.6, -1.4, 2.5); });

/* ---------- 등 장식 ---------- */
/* 선물 자루 */
const backSack = ({ c, tie, gifts }) => ({ layers: { back(P, R) {
  const F = frame(...fpt(R.T, -12, -15), R.p.ln * .7 - 14, 1.08), r = ramp(c); P.F = F;
  for (const [x, y, w, a, b] of gifts) { P.part(.5).poly([x - w, y - w, x + w, y - w, x + w, y + 8, x - w, y + 8], ramp(a)); P.part(.35).poly([x - 1.2, y - w, x + 1.2, y - w, x + 1.2, y + 8, x - 1.2, y + 8], ramp(b)); ribbonTie(P, x, y - w - .6, .62, b); }
  P.part(.6).blob([-5, -14, -13, -6, -17, 7, -13, 18, 0, 21, 11, 17, 13, 6, 9, -6, 5, -14, 0, -11], r, (x, y) => .62 - x * .012 - y * .012 + Math.sin(x * .7 + y * .25) * .07); P.part(.5).poly([-6.4, -12.6, 6.4, -12.6, 5.6, -9.4, -5.6, -9.4], ramp(tie)); P.F = null;
}, belt(P, R) { P.F = R.T; P.part(.45).poly([-8, -25, -5.4, -27, 6.4, -17, 4.6, -14.6], ramp(tie), .4); } } });
/* 화살통에 꽂힌 사탕이나 꽃가지 */
const backCanes = ({ main, trim, kind, ribbon }) => ({
  chains: ribbon ? { qr: { at: R => fpt(R.T, -6, -18), n: 9, len: 5.4, rest: 150, curl: -3, st: .04, light: 1.6 } } : {},
  layers: {
    back(P, R) { if (ribbon) P.part(.4).rope(down(R, 'qr'), 2.2, 3.2, ramp(ribbon)); P.F = frame(...fpt(R.T, -8, -14), R.p.ln - 28); for (let i = 0; i < 3; i++) { const x = -3.4 + i * 3.2, y = -19 - (i % 2) * 5; if (kind === 'bloom') { P.part(.4).rope([[x, -8], [x - 1.4, y], [x + (i - 1) * 3, y - 9]], 1.1, .6, ramp(BARK)); bloom(P, x + (i - 1) * 3, y - 9, 3.2, SAK, i * 20); bloom(P, x - 2.4, y, 2.8, SAK, i * 40); } else candy(P, [[x, -8], [x, y - 2], [x + 1.4, y - 6], [x + 4.6, y - 6], [x + 5.6, y - 3]], 1.4, XRED, SNOW, 2.6); } P.part(.6).poly([-5.4, -12, 5.4, -12, 4.2, 14, -4.2, 14], ramp(main)); if (kind === 'bloom') bloom(P, 0, 2, 3.4); else star5(P, 0, 1, 4); P.part(.5).poly([-6, -13.4, 6, -13.4, 5.6, -9.6, -5.6, -9.6], ramp(trim)); P.part(.5).poly([-4.6, 9, 4.8, 9, 4.4, 13, -4.4, 13], ramp(trim)); },
    belt(P, R) { P.F = R.T; P.part(.45).poly([-7.6, -24, -5.6, -26, 7, -7, 5.6, -5], ramp(trim), .35); },
  },
});
/* 전구 줄 */
const backLights = ({ cord }) => ({
  chains: Object.fromEntries([0, 1, 2].map(i => ['li' + i, { at: R => fpt(R.T, -5 + i * 2.4, -17 + i * 6), n: 8, len: 6.2, rest: 152 - i * 24, curl: -2, st: .06, light: 1.2 }])),
  layers: { back(P, R) { for (let i = 0; i < 3; i++) { const p = down(R, 'li' + i); P.part(.4).rope(p, 1, 1, ramp(cord)); for (let k = 1; k < p.length; k++) bulb(P, R, p[k][0], p[k][1] + 1, k + i, k === p.length - 1 ? 2.8 : 2.1); } } },
});
/* 꽃가지를 날개처럼 편 등 장식 */
const backBough = () => ({ layers: { back(P, R) { const s = Math.sin(R.t * 1.7) * 3; P.F = frame(...fpt(R.T, -4, -18), R.p.ln * .6 + s * .4); for (const [L, f] of [[[[0, 0], [-10, -9], [-20, -11], [-31, -22]], [[-31, -22, 4.4], [-24, -15, 4, 20], [-16, -14, 3.6, 40], [-9, -6, 3.4]]], [[[0, 2], [-13, 0], [-24, 3], [-36, -3]], [[-36, -3, 4.2, 10], [-28, 2, 4], [-20, -1, 3.8, 30], [-12, 3, 3.4]]], [[[0, 4], [-9, 11], [-20, 15], [-29, 24]], [[-29, 24, 4, 12], [-22, 17, 3.8], [-13, 12, 3.6, 30]]]]) branch(P, L, 1.9, f); P.F = null; } } });
/* 화공의 벚꽃 두루마리 */
const backScroll = () => ({
  chains: { pa: { at: R => fpt(R.T, -13, -15), n: 7, len: 5.6, rest: 112, st: .06, light: 1.1 }, pb: { at: R => fpt(R.T, 4, -9), n: 7, len: 5.6, rest: 100, st: .06, light: 1.1 } },
  layers: { back(P, R) { const w = ramp(WALNUT), g = ramp(GOLD), a = fpt(R.T, -17, -17), b = fpt(R.T, 8, -8), q = u => (i => onCloth(R, 'pa', 'pb', u, i)); P.part(.5).sheet(down(R, 'pa'), down(R, 'pb'), ramp(CREAM), (u, v) => .6 + Math.sin(v * 5) * .08, 8); P.decal(() => { P.rope([.95, .75, .55, .38].map((v, i) => q([.2, .42, .4, .72][i])(v)), 1.4, .7, ramp(BARK)); P.rope([q(.41)(.6), q(.2)(.42)], .9, .6, ramp(BARK)); }); for (const [u, v, r] of [[.72, .38, 3.4], [.2, .42, 3], [.46, .56, 2.8], [.6, .74, 2.6]]) bloom(P, ...q(u)(v), r, SAK, u * 90); const A = down(R, 'pa'), B = down(R, 'pb'); P.part(.5).limb(...A[6], ...B[6], 2, 2, w); P.part(.55).limb(...a, ...b, 3.4, 3.4, w); P.part(.5).disc(...a, 2.6, g).disc(...b, 2.6, g); } },
});
/* 대나무 끝에 매단 청사초롱 */
const backLantern = () => ({
  chains: { la: { at: R => fpt(R.T, -33, -23), n: 4, len: 3.4, rest: 90, st: .05 } },
  layers: { back(P, R) { const p = down(R, 'la'), [x, y] = p[3]; P.F = R.T; P.part(.45).rope([[6, -2], [-16, -20], [-33, -23]], 1.3, .8, ramp(WALNUT)); bloom(P, -18, -21, 3.4); bloom(P, -27, -23, 3, SAK, 30); P.F = null; P.part(.3).seg(...p[0], x, y, '#f0d8a0'); P.part(.5).blob([x - 6, y + 2, x, y - .6, x + 6, y + 2, x + 6.4, y + 9, x, y + 9.6, x - 6.4, y + 9], ramp(['#7a1420', '#b8243a', '#ee4a4a', '#ff9a78', '#ffe4b0']), .74 + Math.sin(R.t * 6) * .05); P.part(.3).blob([x - 6.4, y + 9, x, y + 9.4, x + 6.4, y + 9, x + 6, y + 15, x, y + 17, x - 6, y + 15], ramp(['#142a6a', '#2448a0', '#4478e0', '#8ab8ff', '#e0f0ff']), .72 + Math.sin(R.t * 6) * .05); P.part(.4).poly([x - 3.4, y - .4, x + 3.4, y - .4, x + 3, y + 2, x - 3, y + 2], ramp(GOLD)); P.part(.3).seg(x, y + 17, x, y + 23, '#ffd25c', 2); } },
});
const capeBloom = (item, L = [[.2, .5, 4], [.55, .72, 4.4], [.8, .5, 3.4], [.3, .88, 3.6], [.74, .92, 3.4], [.5, .32, 3]]) => plus(item, { back(P, R) { L.forEach(([u, v, r], i) => bloom(P, ...onCloth(R, 'cA', 'cB', u, v), r, SAK, i * 23)); } });

/* ---------- 무기 ---------- */
/* 사탕 지팡이 대검 */
const candySword = () => ({ layers: { weaponNear(P, R) { P.F = R.WN; candy(P, [[-14, 0], [10, 0], [34, 0], [54, 0], [63, -3], [67, -10], [63, -17], [56, -18], [52, -13]], 3.7, XRED, SNOW, 6); P.part(.55).limb(-6, 0, 4, 0, 4.2, 4.2, ramp(PINE)); P.decal(() => { for (let x = -5; x < 5; x += 3) P.seg(x, -4, x + 2, 4, ramp(GOLD)[3]); }); ribbonTie(P, 9, 0, 1.5, PINE); holly(P, 9, -3, .9); } } });
/* 꽃이 핀 분홍 칼날 */
const bloomSword = () => plus(sword({ blade: ['#a45078', '#d47c9c', '#f4aec4', '#ffdbe6', '#ffffff'], edge: ['#c03c70', '#ee74a0', '#ffb4cc', '#ffe4ee', '#ffffff'], grip: '#4c2a28', ring: GOLD, len: 63, wide: 3.4 }), { weaponNear(P, R) { P.F = R.WN; P.part(.4).rope([[8, 3], [20, -2], [32, 2], [44, -2]], 1.2, .5, ramp(BARK)); [[9, 0, 4.4], [20, -3.6, 3.2], [31, 2.6, 3], [43, -3, 2.7]].forEach(([x, y, r], i) => bloom(P, x, y, r, SAK, i * 31)); } });
const fanAt = (R, u, r) => { const a = (u - .5) * 142 * clamp(R.p.open, .12, 1) * RAD; return [Math.cos(a) * r, Math.sin(a) * r]; };
/* 서리 가시가 돋은 눈꽃 부채 */
const frostFan = () => { const f = fan({ leaf: ['#4a78bc', '#7cb0e4', '#b8def8', '#e8f8ff', '#ffffff'], rim: ICE, rib: '#6c9cd4', tassel: '#a4d0f2' }); return { ...f, layers: { weaponNear(P, R) { P.F = R.WN; for (let i = 0; i < 9; i++) { const a = fanAt(R, (i + .1) / 9, 19), b = fanAt(R, (i + .9) / 9, 19), c = fanAt(R, (i + .5) / 9, i & 1 ? 25 : 29); P.part(.45).poly([...a, ...c, ...b], ramp(ICE), i & 1 ? .6 : .9); } P.F = null; f.layers.weaponNear(P, R); P.F = R.WN; if (R.p.open > .5) { P.part(0); flake(P, ...fanAt(R, .5, 13), 4.4, '#3c74c0'); flake(P, ...fanAt(R, .16, 13), 3, '#3c74c0'); flake(P, ...fanAt(R, .84, 13), 3, '#3c74c0'); } } } }; };
/* 다섯 꽃잎이 그대로 부채가 된 꽃부채 */
const petalFan = () => ({
  chains: { tz: { at: R => [R.hN[0], R.hN[1] + 2], n: 6, len: 3.6, rest: 92, st: .05, light: 1.4 } },
  layers: { weaponNear(P, R) { const p = down(R, 'tz'); P.part(.4).rope(p, .8, 1.2, ramp('#c83868')); bloom(P, ...p[5], 2.8); P.F = R.WN; const r = ramp(SAK); for (const i of [0, 4, 1, 3, 2]) { const u = (i + .5) / 5, c = fanAt(R, u, 23), n = fanAt(R, u, 19.6), a = fanAt(R, u - .12, 17), b = fanAt(R, u + .12, 17), a2 = fanAt(R, u - .07, 23.6), b2 = fanAt(R, u + .07, 23.6); P.part(.5).blob([...fanAt(R, u, 2), ...a, ...a2, ...(R.p.open > .5 ? n : c), ...b2, ...b], r, (x, y) => .28 + Math.hypot(x, y) / 24 * .66); P.decal(() => { P.seg(...fanAt(R, u, 3), ...fanAt(R, u, 16), r[1]); }); } P.part(.4); for (let i = 0; i < 5; i++) { const q = fanAt(R, (i + .5) / 5, 8); P.seg(0, 0, ...q, '#d8487c').disc(...q, 1.1, ramp(GOLD)); } P.part(.5).disc(0, 0, 2.6, ramp(GOLD)); } },
});
const BOWP = d => [[2, -8, 0], [-1, -17, 1], [-8 - d * 3, -25 * (1 - d * .12), 2]].flatMap(([x, y, i]) => [[x, y, i], [x, -y, i + 3]]);
const lightBow = () => plus(bow({ limb: PINE, tip: XRED, str: '#ffe8b0', gem: '#ffd84a' }), { weaponFar(P, R) { P.shift = 0; P.F = R.WF; for (const [x, y, i] of BOWP(R.p.dr)) bulb(P, R, x + 2.6, y, i, 2.3); star5(P, ...[-9 - R.p.dr * 4, -36], 5); holly(P, 2.4, 0, .84); } });
const boughBow = () => plus(bow({ limb: BARK, tip: SAK, str: '#ffe4ee', gem: '#ffd0e0' }), { weaponFar(P, R) { P.shift = 0; P.F = R.WF; for (const [x, y, i] of BOWP(R.p.dr)) bloom(P, x + 1.6, y, i % 3 === 1 ? 4 : 3.2, SAK, i * 24); P.part(.4).rope([[-7, -30], [-1, -36], [5, -37]], 1, .6, ramp(BARK)); bloom(P, 5, -37, 3); } });
/* 성탄 화환과 꽃 화환: 고리 모양 무기 */
const wreathRing = kind => ({
  chains: { tz: { at: R => fpt(R.WN, 2, 3), n: 6, len: 4.2, rest: 98, st: .05, light: 1.4 }, ty: { at: R => fpt(R.WN, 1, 3), n: 5, len: 4, rest: 80, st: .05, light: 1.4 } },
  layers: { weaponNear(P, R) { const X = kind === 'xmas', rib = X ? XRED : SAK, r = 14, cx = r + 1, pt = (a, k) => [cx + Math.cos(a) * k, Math.sin(a) * k]; P.part(.4).rope(down(R, 'tz'), 1.2, 2, ramp(rib)).rope(down(R, 'ty'), 1.1, 1.8, ramp(rib)); P.F = R.WN;
    if (X) { const g = ramp(PINE); P.part(.5); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = [Math.cos(a + .9), Math.sin(a + .9)], [x, y] = pt(a, r + (i % 3 - 1) * 1.4); P.poly([x - d[1] * 2.8, y + d[0] * 2.8, x + d[0] * 6, y + d[1] * 6, x + d[1] * 2.8, y - d[0] * 2.8], g, .3 + i % 3 * .24); P.disc(x, y, 2.5, g, i & 1 ? .1 : -.1); } for (let i = 0; i < 7; i++) { const [x, y] = pt(i / 7 * TAU + .5, r + (i & 1 ? 1.6 : -1.6)); i % 3 ? P.part(.4).disc(x, y, 1.9, ramp(XRED), .05) : jingle(P, x, y, 2.3); } ribbonTie(P, 1.4, 0, 1.25, XRED); }
    else { const b = ramp(BARK); P.part(.5); for (let i = 0; i < 20; i++) P.limb(...pt(i / 20 * TAU, r + (i & 1)), ...pt((i + 1) / 20 * TAU, r + (i + 1 & 1)), 1.8, 1.8, b); for (let i = 0; i < 9; i++) bloom(P, ...pt(i / 9 * TAU + .3, r + (i & 1 ? 1.6 : -1)), i & 1 ? 3.2 : 4, SAK, i * 40); } P.part(.55).limb(-1, -3, -1, 3, 2.2, 2.2, ramp(X ? GOLD : BARK)); } },
});
/* 썰매 방울과 꽃방울 */
const festaBell = kind => ({
  chains: { ba: { at: R => fpt(R.WN, -8, 0), n: 7, len: 4.4, rest: 112, st: .05, light: 1.5 }, bb: { at: R => fpt(R.WN, -8, 0), n: 6, len: 4.2, rest: 84, st: .05, light: 1.5 } },
  layers: { weaponNear(P, R) { const X = kind === 'xmas', c = X ? PINE : SAK; P.part(.4).rope(down(R, 'ba'), 1.1, 1.9, ramp(X ? XRED : SAK)).rope(down(R, 'bb'), 1, 1.6, ramp(c)); P.F = R.WN; const L = [[17, -9, 3.8], [17, 9, 3.8], [27, -6, 4.2], [27, 6, 4.2], [33, 0, 4.8]];
    if (X) candy(P, [[-9, 0], [4, 0], [16, 0]], 2.2, XRED, SNOW, 3.4); else P.part(.55).rope([[-9, 0], [4, 1], [16, 0]], 1.9, 1.6, ramp(BARK)); for (const [x, y, s] of L) { P.part(.45).limb(14, 0, x, y, 1.1, 1, ramp(X ? WALNUT : BARK)); if (X) jingle(P, x, y, s); else { P.part(.5).blob([x - s, y + s * .7, x - s * .8, y - s * .6, x, y - s, x + s * .8, y - s * .6, x + s, y + s * .7, x, y + s * .4], ramp(GOLD)); bloom(P, x, y - .4, s * .82, SAK, x * 9); } }
    if (X) { holly(P, 15, -1, 1); ribbonTie(P, 13, 2, .9, XRED); } else bloom(P, 15, 0, 5, SAK, 10); } },
});

/* =====================================================================
   무장마다 다른 축제 차림
   ===================================================================== */
const SRED = '#c4222e', INKW = ['#5c546c', '#9890a8', '#d6d0de', '#f4f0f8', '#ffffff'], SLOT8 = SLOTS.map(q => q[0]);
const FESTA = {
  gangmu: [
    ['설원의 산타 장군', [named('눈 맞은 사자머리', plus(hairWild(HAIR.chest, SRED), { hairFront(P, R) { P.F = R.H; P.part(.3); for (const [x, y, r] of [[-7, -23, 2], [1, -26.4, 2.2], [7, -23.6, 1.7]]) P.disc(x, y, r, ramp(SNOW), .1); } })), named('순록 뿔 머리띠', crownAntler({})), named('붉은 산타 전포', topSanta({ main: XRED })), named('눈덩이 털 어깨', shoulderFur(SNOW)), named('붉은 털단 전투치마', hemFur(bottomCoat({ pants: '#3a1a22', main: XRED, trim: SNOW }), SNOW, .97)), named('털 두른 눈길 장화', shoeFur('#33283a', .62)), named('선물 가득한 자루', backSack({ c: '#8a5a38', tie: GOLD, gifts: [[-6, -20, 4.4, PINE, XRED], [4, -23, 4.8, XRED, GOLD]] })), named('사탕 지팡이 대검', candySword())]],
    ['벚나무 아래의 호걸', [named('꽃잎 앉은 자줏빛 머리', hairWild(HAIR.plum, '#f4a0bc')), named('벚꽃 이마띠', crownBlossom({ band: '#8c2848', n: 3 })), named('연분홍 찰갑', chestBloom(topLamellar({ plate: '#e2a0b4', cloth: '#fbeef0', lace: '#a83c64', cuff: '#c86c8c' }), [[-5, -21, 3.4], [6, -14, 2.8]])), named('꽃잎 견갑', shoulderPetal()), named('꽃 핀 갑옷치마', hemBloom(bottomTasset({ pants: '#6a2844', plate: '#e2a0b4', lace: '#a83c64', len: 6 }), [[.2, .55, 3.4], [.54, .8, 3.6], [.84, .5, 3.2]])), named('꽃길 전투화', shoeBloom('#7c3452', '#ffd0e0', .66)), named('꽃비 망토', capeBloom(backCape({ main: ['#8c3c60', '#c4688c', '#eca0b8', '#ffd0de', '#fff4f8'], trim: '#ffffff' }))), named('만개한 환두대도', bloomSword())]],
  ],
  seorin: [
    ['첫눈의 무희', [named('겨울밤빛 긴 머리', hairLong(HAIR.navy, '#dcf2ff', 1)), named('눈꽃 관', crownFlake()), named('눈꽃 예복', chestFlakes(topRobe({ main: SNOW, inner: '#4a78bc', trim: ICE, sash: '#2c4c94', wide: 1, sleeve: ['#6c9cd4', '#a4c8ec', '#d4eafc', '#f2faff', '#ffffff'] }))), named('흰 여우 털 어깨', shoulderFur(SNOW)), named('첫눈 주름치마', hemFlake(bottomSkirt({ main: ['#3c64a8', '#6090d0', '#90c0ee', '#c8e6ff', '#ffffff'], under: SNOW, trim: '#ffffff', leg: '#e8f0ff', slit: 1 }))), named('얼음 구슬 신', shoeFur('#7cb0e4', .24)), named('고드름 꼬리깃', backWings({ main: ICE, tip: SNOW })), named('눈꽃 부채', frostFan())]],
    ['꽃비의 선녀', [named('꽃그늘빛 긴 머리', hairLong(HAIR.plum, '#ff9cbc', 1)), named('벚꽃 화관', crownBlossom({ band: '#5c9c70', n: 5, tail: '#8cc89c' })), named('꽃비 예복', chestBloom(topRobe({ main: CREAM, inner: '#c83868', trim: SAK, sash: '#5c9c70', wide: 1, sleeve: ['#c46a90', '#ee9cb8', '#ffccd8', '#fff0f4', '#ffffff'] }), [[-4.4, -19, 2.8]])), named('꽃잎 비단 표', shoulderShawl('#ffb4cc', '#ffffff')), named('꽃물 든 치마', hemBloom(bottomSkirt({ main: ['#c4587c', '#ec88a8', '#ffb8cc', '#ffdce6', '#ffffff'], under: CREAM, trim: '#d85c88', leg: '#fff0ea', slit: 1 }))), named('꽃신', shoeBloom('#e87ca0', '#ffffff', .2)), named('꽃가지 날개', backBough()), named('다섯 꽃잎 부채', petalFan())]],
  ],
  yuha: [
    ['썰매 위의 전령', [named('밤톨빛 묶은 머리', hairTail(HAIR.chest, SRED)), named('요정 고깔', crownElf({ c: PINE, trim: XRED })), named('초록 요정 옷', topSanta({ main: PINE, belt: '#6a2a1c', lace: '#ffd25c' })), named('줄무늬 목도리', shoulderScarf(XRED, SNOW)), named('초록 요정 바지', hemFur(bottomCoat({ pants: XRED, main: PINE, trim: GOLD, len: 5.8 }), SNOW, .97)), named('방울 달린 요정 신', shoeElf(XRED, SNOW)), named('사탕 화살통', backCanes({ main: PINE, trim: XRED, ribbon: '#ffffff' })), named('꼬마전구 활', lightBow())]],
    ['봄바람 화랑', [named('연분홍 묶은 머리', hairTail(HAIR.pink, '#ffffff')), named('벚꽃 비녀', crownBlossom({ band: '#ffffff', n: 2, tail: SAK })), named('봄바람 화랑복', chestBloom(topRobe({ main: CREAM, inner: '#7cb884', trim: '#e87ca0', sash: '#7cb884', sleeve: SAK, cuff: '#ffffff' }), [[-4.2, -18, 2.8], [4.8, -12, 2.2]])), named('꽃잎 어깨 장식', shoulderPetal()), named('봄바람 자락', hemBloom(bottomCoat({ pants: '#7cb884', main: SAK, trim: '#ffffff', len: 6.6 }), [[.14, .82, 2.8], [.44, .9, 2.6], [.86, .8, 3]])), named('꽃 핀 가죽화', shoeBloom('#a4705a', '#ffd0e0', .6)), named('꽃가지 화살통', backCanes({ main: '#a4705a', trim: '#ffd0e0', kind: 'bloom', ribbon: '#ffb4cc' })), named('꽃가지 활', boughBow())]],
  ],
  sahyeon: [
    ['썰매를 고치는 기관사', [named('눈 쌓인 단발', hairChop({ r: HAIR.snowy, band: SRED })), named('산타 모자', crownSanta({ c: XRED })), named('산타 작업복', topSanta({ main: XRED })), named('흰 털깃', shoulderFur(SNOW)), named('털단 두른 작업 바지', hemFur(bottomBaggy({ pants: PINE, main: XRED, trim: SNOW, cuff: SNOW }), SNOW, .95)), named('검은 털 장화', shoeFur('#2a2434', .6)), named('기관사의 선물 보따리', backSack({ c: ['#144038', '#1f6a50', '#349870', '#74cc98', '#d8f8d0'], tie: XRED, gifts: [[-5, -20, 4.4, GOLD, XRED], [5, -21, 4, SNOW, PINE]] })), named('호랑가시 화환', wreathRing('xmas'))]],
    ['꽃길을 놓는 기관사', [named('꽃물 든 단발', hairChop({ r: HAIR.pink, band: '#d85c88' })), named('꽃가지 관모', crownSprig({ cap: '#3a2c48' })), named('먹빛 번진 작업복', chestBloom(topMural({ main: INKW, trim: '#3a2c48', inner: '#f8a4c0', cloud: '#a89cb8', cuff: '#4c3a5c' }), [[-3.6, -19, 2.8]])), named('분홍 꽃잎 어깨', shoulderPetal()), named('꽃비 내린 작업 바지', hemBloom(bottomBaggy({ pants: '#4c3a5c', main: INKW, trim: '#f8a4c0', cuff: '#f8a4c0' }), [[.18, .7, 2.8], [.5, .86, 2.8], [.84, .68, 2.8]])), named('꽃 핀 목화', shoeBloom('#3a2c48', '#f8a4c0', .6)), named('벚꽃 그린 설계도', backScroll()), named('벚꽃 화환', wreathRing('bloom'))]],
  ],
  bihyeong: [
    ['선물 도둑 도깨비', [named('눈 덮인 더벅머리', plus(hairMop(HAIR.navy, SRED), { hairFront(P, R) { P.F = R.H; P.part(.35); for (const [x, y, r] of [[-6, -27, 2.6], [0, -29.4, 3], [6, -28, 2.6], [-11, -20, 1.9]]) P.disc(x, y, r, ramp(SNOW), .1); } })), named('비껴 쓴 눈사람 탈', crownSnowman()), named('초록 털 저고리', topSanta({ main: PINE, belt: '#7a1420' })), named('빨간 줄무늬 목도리', shoulderScarf(XRED, GOLD)), named('빨간 솜바지', bottomBaggy({ pants: XRED, main: PINE, trim: SNOW, cuff: SNOW })), named('방울 달린 솜신', shoeElf(PINE, SNOW)), named('반짝이 전구 줄', backLights({ cord: PINE })), named('썰매 방울', festaBell('xmas'))]],
    ['밤벚꽃의 왕손', [named('벚꽃빛 더벅머리', hairMop(HAIR.pink, '#7c3452')), named('귓가의 벚꽃', crownBlossom({ band: INDIGO, n: 3, tail: SAK })), named('밤벚꽃 비단옷', chestBloom(topRobe({ main: ['#141038', '#241c58', '#382c7c', '#6450ac', '#b8a4ec'], inner: '#ffd0e0', trim: SAK, sash: '#d85c88', wide: 1, sleeve: '#2c2468' }))), named('꽃잎 비단 표', shoulderShawl('#f8a4c0', '#ffffff')), named('밤벚꽃 통바지', hemBloom(bottomBaggy({ pants: '#d85c88', main: ['#141038', '#241c58', '#382c7c', '#6450ac', '#b8a4ec'], trim: SAK }), [[.2, .7, 2.8], [.52, .85, 3], [.84, .66, 2.8]])), named('꽃 핀 검은 신', shoeBloom('#2c2050', '#ffd0e0', .16)), named('꽃놀이 청사초롱', backLantern()), named('벚꽃 방울', festaBell('bloom'))]],
  ],
};
const addFesta = c => FESTA[c].forEach(([name, items], k) => { items.forEach((it, i) => { PARTS[c][SLOT8[i]][3 + k] = it; }); SETS[c].push([name, Array(8).fill(3 + k)]); });
for (const c of ORDER) addFesta(c);
/* 상점에서 옷 위에 붙이는 축제 이름 */
const FEST_TAG = { 3: '크리스마스', 4: '벚꽃' };
