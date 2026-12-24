'use strict';
/* =====================================================================
   진묘수 (백제, 무령왕릉의 꼬마 수호수)
   1971년 공주 무령왕릉에서 나온 돌짐승(국보)을 바탕으로 한 네발 짐승 무장.
   막고 되갚는 전투 방식과 기술은 게임의 창작이다.
   ===================================================================== */

/* ---------- 공통 스킬 대미지(SD) ----------
   A, D, F의 기본 피해는 모두 이 값 하나를 읽는다. 여기만 바꾸면 전부 바뀐다. */
const RULE = { SD: 62 };
const JM = { quake: { r: 104, dy: 32, k: .65, up: 370, hop: 50, v: 390 }, ult: 3.2, cap: 130, once: 130, take: .3, ultTake: .6, store: .55, reflect: .2, reflectMax: 14, hold: 4, min: .35, keep: 8, drain: 18 };

/* ---------- 네발 뼈대 ----------
   사람 무장과 같은 포즈 값을 다르게 읽는다. n·f=가까운/먼 앞발, a·b=가까운/먼 뒷발, dr=몸을 마는 정도(1이면 공) */
const bodyAt = (k, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [lerp(22, 19, k) * c, lerp(s < 0 ? 17 : 15, 19, k) * s]; };
function solveBeast(D, p) {
  const B = D.B, k = clamp(p.dr), hx = p.hx - 2, hy = -26 + p.hy, R = D.R = { B, p, k, ch: D.chains, t: D.t, eye: D.eye, expr: D.eye === 'open' ? (EXPR[D.costume.face] || EXPR[0]).id : '', fx: D.fx || {} };
  R.hip = [hx, hy]; R.T = frame(hx, hy, p.ln); const c = fpt(R.T, lerp(15, 1, k), lerp(3, 14, k)); R.H = frame(c[0], c[1], p.ln * .4 + p.hd, B.hs * lerp(1, .94, k)); R.chest = fpt(R.T, 13, 4);
  const leg = (sx, sy, fx, fy, tx, ty, b) => { const s = fpt(R.T, sx, sy), u = fpt(R.T, tx, ty), f = [lerp(fx, u[0], k), lerp(fy, u[1], k)]; return [s, [(s[0] + f[0]) / 2 + b, (s[1] + f[1]) / 2], f]; };
  [R.sN, R.eN, R.hN] = leg(9, 7, 10 + p.nx - 2, -4 + p.ny - 28, 11, 13, 1.4); [R.sF, R.eF, R.hF] = leg(14, 5, 17 + p.fx - 12, -4.6 + p.fy - 26, 15, 9, 1.4);
  [R.lN, R.kN, R.aN] = leg(-14, 6, -16 + p.ax + 8, -4 + p.ay, -8, 16, -1.6); [R.lF, R.kF, R.aF] = leg(-9, 5, -9 + p.bx - 8, -4.6 + p.by, -14, 12, -1.6);
  const ang = (s, f) => Math.atan2(f[1] - s[1], f[0] - s[0]) / RAD - 90; R.WN = frame(...R.hN, clamp(ang(R.sN, R.hN), -100, 60) * (1 - k)); R.WF = frame(...R.hF, clamp(ang(R.sF, R.hF), -100, 60) * (1 - k)); R.fN = frame(...R.aN, p.ay < -1 ? 24 : 0); R.fF = frame(...R.aF, p.by < -1 ? 24 : 0);
  const w = Math.sin(R.t * 4.2) * 3, b = fpt(R.T, -21, -5); R.tail = [b, [b[0] - 6, b[1] - 2 + w * .3], [b[0] - 10 + w * .3, b[1] - 9], [b[0] - 6 + w, b[1] - 15]];
  const a = p.rot * RAD; R.G = Math.abs(p.rot) > .5 ? { px: hx, py: hy, x: hx, y: hy, c: Math.cos(a), s: Math.sin(a) } : null; return R;
}
const legDraw = (P, R, s, m, f, F, fat = 1) => { const r = ramp(R.B.skin); P.F = null; P.part(.5).limb(...s, ...m, 7 * fat, 6 * fat, r).limb(...m, ...f, 6 * fat, 5 * fat, r); P.F = F; P.part(.4).blob([-5, -2.6, -1, -5.2, 4.6, -4.4, 7.6, -.4, 6.4, 3.7, -4.6, 3.8], r, (x, y) => .74 - y * .06); P.decal(() => { for (const x of [2.6, 5]) P.seg(x, .6, x + .6, 3.4, r[1]); }); P.F = null; };
const BASE_BEAST = {
  back(P, R) { if (R.k > .55) return; P.part(.5).rope(R.tail, 3, 4.6, ramp(R.B.skin)); P.part(.35).disc(...R.tail[3], 3, ramp(R.B.skin), .2); },
  armFar(P, R) { legDraw(P, R, R.sF, R.eF, R.hF, R.WF, .94); }, legFar(P, R) { legDraw(P, R, R.lF, R.kF, R.aF, R.fF, .94); }, legNear(P, R) { legDraw(P, R, R.lN, R.kN, R.aN, R.fN); }, armNear(P, R) { legDraw(P, R, R.sN, R.eN, R.hN, R.WN); },
  torso(P, R) { P.F = R.T; const p = []; for (let a = 0; a < 360; a += 30) p.push(...bodyAt(R.k, a)); P.part(.6).blob(p, ramp(R.B.skin), (x, y) => y > 9 ? .34 : .7 - y * .012 - Math.abs(x + 2) * .008); P.decal(() => { const c = ramp(R.B.skin)[1]; for (const [x, y] of [[-17, -7], [-19, -1], [2, 10], [-6, 11]]) P.seg(x, y, x + 2.4, y - .6, c); }); },
  head(P, R) {
    P.F = R.H; const r = ramp(R.B.skin), t = ramp(JADE); P.part(.45).disc(9.6, -21.6, 3.2, r, -.18); P.part(.45).disc(-6.6, -19.8, 4.2, r); P.decal(() => P.disc(-6.4, -19.4, 2.2, C('#e8a890')));
    P.part(.5).blob([-10.6, -10, -9.4, -18, -3, -23, 5, -23.2, 11.4, -19, 13.8, -11.6, 12.8, -4.4, 6.4, -.2, -3, 0, -9, -4], r, (x, y) => .82 + (x - 2) * .008 + (y + 12) * -.018); P.part(.22).blob([2.2, -6.4, 5.6, -8.8, 11, -8.4, 13.8, -5.2, 11.4, -1.6, 5.4, -.9, 2.4, -3], r, .95);
    P.decal(() => { P.poly([6.7, -8.8, 10.5, -8.9, 9.8, -7, 8.6, -6.2, 7.4, -6.9], '#4a2e3a'); P.dot(7.4, -8.4, 1, 1, '#c8a0a0'); }); beastFace(P, R);
    /* 이마의 소용돌이 무늬 */
    P.part(0).rope([[-3.4, -17], [-5.6, -18.4], [-4.6, -20.6], [-2, -20.2]], .8, .5, t[2]).rope([[8.6, -18], [10.8, -18.6], [10.4, -20.4]], .7, .5, t[2]);
  },
};
function beastFace(P, R) {
  const e = R.eye, x = R.expr, dk = C('#241626'), red = C('#c03a40'), L = [[1.6, 2.5], [9.8, 2.1]], Y = -11.6; P.part(0);
  P.disc(-3.4, -6.2, 2.1, C('#f2b09a')); P.disc(13, -7.4, 1.1, C('#f2b09a'));
  const arc = (X, r, up) => P.rope(up > 0 ? [[X - r, Y + 1], [X, Y - 1.6], [X + r, Y + 1]] : [[X - r, Y - .4], [X, Y + 1.5], [X + r, Y - .4]], .7, .7, dk), eye = (X, r, c = dk) => { P.poly([X - r * .5, Y - r * 1.25, X + r * .5, Y - r * 1.25, X + r, Y - r * .55, X + r, Y + r * .7, X + r * .5, Y + r * 1.3, X - r * .5, Y + r * 1.3, X - r, Y + r * .7, X - r, Y - r * .55], c); P.dot(X - r * .5, Y - r * .7, P.s > 1.6 ? 2 : 1, P.s > 1.6 ? 2 : 1, '#ffffff'); if (P.s > 1.2) P.dot(X + r * .3, Y + r * .5, 1, 1, C('#6ac8b8')); };
  const smile = (o = 0) => { P.seg(8.6, -6, 8.6, -4.8, dk); if (P.s * R.B.hs < 2) { P.dot(8.6, -4.4, 1, 1, red, -1, 0); P.dot(8.6, -4.4, 1, 1, red, 1, 0); return; } P.rope([[5.6, -5.2 + o], [6.4, -4], [7.8, -3.8], [8.6, -4.8]], .45, .45, red); P.rope([[8.6, -4.8], [9.4, -3.9], [10.8, -4], [11.6, -5.2 + o]], .45, .45, red); }, open = k => { P.poly([5.8, -5, 11.4, -5.2, 10.8, -5 + 3.6 * k, 8.8, -4.2 + 3.8 * k, 6.6, -5 + 3.6 * k], C('#7a1c2c')); P.poly([7, -3.8 + k * 2, 10.4, -3.8 + k * 2, 8.8, -4 + 3.6 * k], C('#f08088')); P.dot(6.6, -5, 1, 1, '#fffdf0'); P.dot(10.2, -5.2, 1, 1, '#fffdf0'); };
  const brow = (a, b) => { P.rope([[-1, Y - 4 + a], [1.8, Y - 5], [4, Y - 4 + b]], .8, .8, ramp(JADE)[1]); P.rope([[7.8, Y - 4 + b], [10, Y - 4.8], [12, Y - 4 + a]], .7, .7, ramp(JADE)[1]); };
  if (e === 'shut') { for (const [X, r] of L) arc(X, r, -1); return P.rope([[6.6, -3.6], [8.6, -4.6], [10.6, -3.7]], .55, .55, red); }
  if (e === 'yell') { for (const [X, r] of L) eye(X, r); brow(-1.4, 1.4); return open(1); }
  if (!x) { for (const [X, r] of L) eye(X, r); return smile(); }
  if (x === 'smile') { for (const [X, r] of L) arc(X, r, 1); open(.7); } else if (x === 'wink') { eye(...L[0]); arc(...L[1], 1); smile(-.6); } else if (x === 'angry') { for (const [X, r] of L) eye(X, r); brow(-1.8, 1.8); P.rope([[6, -3.4], [8.6, -4.6], [11.2, -3.5]], .7, .7, red); }
  else if (x === 'sleepy') { for (const [X, r] of L) { eye(X, r); P.poly([X - r - .4, Y - r * 1.4, X + r + .4, Y - r * 1.4, X + r + .4, Y + .2, X - r - .4, Y + .2], ramp(R.B.skin)[2]); P.seg(X - r, Y + .3, X + r, Y + .3, dk); } P.disc(8.6, -3.9, 1, C('#7a1c2c')); } else if (x === 'cry') { for (const [X, r] of L) { eye(X, r); const v = (R.t * .8 + X) % 1; P.disc(X, Y + 3 + v * 6, 1.1, C('#8ad0ff')); } brow(1.4, -1.2); P.rope([[6.4, -3.2], [8.6, -4.4], [10.8, -3.3]], .6, .6, red); }
  else if (x === 'star') { for (const [X, r] of L) { P.disc(X, Y, r * 1.3, dk); P.poly([X, Y - r * 1.2, X + r * .35, Y - r * .3, X + r * 1.1, Y, X + r * .35, Y + r * .3, X, Y + r * 1.2, X - r * .35, Y + r * .3, X - r * 1.1, Y, X - r * .35, Y - r * .3], C('#ffe07a')); P.dot(X, Y, 1, 1, '#ffffff'); } open(.7); } else { for (const [X, r] of L) P.poly([X, Y + r * 1.4, X - r * 1.25, Y - r * .1, X - r * 1.1, Y - r, X - r * .5, Y - r * 1.2, X, Y - r * .6, X + r * .5, Y - r * 1.2, X + r * 1.1, Y - r, X + r * 1.25, Y - r * .1], C('#ee3a62')); smile(-.6); }
}
Object.assign(BODY, { jinmyosu: { beast: 1, base: BASE_BEAST, solve: solveBeast, m: 0, flat: 1, sw: 8, tl: 20, hipw: 4, kx: 1, ky: 1, ua: 9, fa: 9, aw: 1, hd: 1.2, th: 8.6, sn: 9, lw: 1, lk: .4, ch: 23, hs: 1.38, fs: 1, nk: 0, nf: 15, nw: 1, sl: 1, hw: 17, mid: 32, face: 'beast', iris: '#2f8a7c', skin: ['#6e5a5a', '#b09c8a', '#e4d6ba', '#f8eed4', '#fffdf2'] } });

/* ---------- 의상 여덟 부위 ---------- */
/* 등갈기 */
const beastMane = ({ c, kind = 'round', tuft }) => ({ layers: {
  hairBack(P, R) { P.F = R.T; const r = ramp(c), n = 6; for (let i = 0; i < n; i++) { const a = -52 - i * 23, [x, y] = bodyAt(R.k, a), u = [Math.cos(a * RAD), Math.sin(a * RAD)], L = (kind === 'flame' ? 10 : 6.5) * (1 - Math.abs(i - 2) * .1), s = Math.sin(R.t * 3 + i) * .8; P.part(.45); if (kind === 'round') P.disc(x + u[0] * 1.6, y + u[1] * 1.6, 4.4 - Math.abs(i - 2) * .35, r, .05); else P.poly([x - u[1] * 5, y + u[0] * 5, x + u[0] * L + u[1] * (kind === 'flame' ? 5 : 1) - s, y + u[1] * L, x + u[1] * 5, y - u[0] * 5, x - u[0] * 4, y - u[1] * 4], r, i & 1 ? .5 : .75); } },
  hairFront(P, R) { P.F = R.H; const r = ramp(tuft || c); P.part(.4); if (kind === 'round') P.disc(-1.4, -23, 2.8, r).disc(2.4, -24.2, 3.1, r, .1).disc(6, -22.8, 2.6, r); else P.poly([-4, -21, -6, -27, -1, -24.4, 1.4, -29, 4, -24.6, 8.4, -27, 8, -21, 2, -22.4], r, .68); },
} });
/* 정수리의 쇠뿔: 유물의 머리에는 나뭇가지처럼 생긴 쇠뿔이 꽂혀 있다 */
const beastHorn = ({ c, gem, big }) => ({ layers: { crown(P, R) { P.F = R.H; const r = ramp(c), k = big ? 1.18 : 1, q = L => L.map(([x, y]) => [2.4 + x * k, -22 + y * k]); P.part(.5).rope(q([[0, 0], [-.6, -7], [1.4, -14]]), 2.1, 1, r); for (const L of [[[-.4, -4], [-5, -7], [-6.4, -12]], [[-.2, -6], [4.8, -8.4], [6.2, -14]], [[.6, -10], [-2.6, -13.6], [-2.4, -17]]]) P.part(.4).rope(q(L), 1.5, .7, r); P.part(.45).disc(2.4, -22, 2.7, ramp(gem)); P.decal(() => P.dot(1.8, -23, 1, 1, '#ffffff')); } } });
/* 등에 덮은 비단. 가운데에 연꽃 */
const beastCloth = ({ main, trim, lotus = GOLD, petal }) => ({ layers: { torso(P, R) {
  P.F = R.T; const k = R.k, up = [-128, -110, -92, -74, -56].map(a => { const [x, y] = bodyAt(k, a); return [x * 1.03, y * 1.05]; }), low = [[-16, 3], [-9.4, 7.6], [-3, 8.8], [3.4, 6.8], [8, 1.6]], mk = o => [...up.map(([x, y]) => [x, y]), ...low.map(([x, y]) => [x * (1 - o * .13) - o * .4, y - o * 2.5]).reverse()].flat();
  P.part(.55).poly(mk(0), ramp(trim), (x, y) => .74 - y * .015); P.decal(() => { P.poly(mk(1), ramp(main), (x, y) => .66 - y * .018 + x * .006); for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * RAD; P.disc(-3.4 + Math.cos(a) * 2.7, -3.4 + Math.sin(a) * 2.6, 1.75, ramp(petal || lotus), i < 3 ? -.1 : .15); } P.disc(-3.4, -3.4, 1.5, ramp(lotus)[4]); }); P.part(.4); for (const [x, y] of low) jingleBead(P, x, y + 1.6, ramp(trim));
} } });
const jingleBead = (P, x, y, r) => P.disc(x, y, 1.5, r, .1);
/* 목걸이와 방울 */
const beastCollar = ({ c, bell, kind = 'bell' }) => ({ chains: { co: { at: R => fpt(R.H, -8, -1), n: 5, len: 3.8, rest: 118, st: .06, light: 1.3 } }, layers: { neck(P, R) {
  P.part(.4).rope(down(R, 'co'), 1.6, 2.2, ramp(c)); P.F = R.H; P.part(.5).blob([-11.6, -6, -10, 1, -3, 4.4, 5, 4.6, 11.4, 1.4, 13.6, -4, 8, -2, 0, -1], ramp(c)); const g = ramp(bell); if (kind === 'bell') { P.part(.55).disc(3, 5.6, 3.6, g); P.decal(() => { P.seg(.4, 6.4, 5.6, 6.4, g[0]); P.seg(3, 6.6, 3, 8.6, g[0]); P.dot(1.6, 3.6, 1, 1, '#fffdf0'); }); } else for (let i = 0; i < 5; i++) P.part(.45).disc(-6.6 + i * 4.4, 3.2 + Math.sin(i / 4 * Math.PI) * 2.4, 2, i & 1 ? ramp(JADE) : g);
} } });
/* 몸에 새긴 날개 무늬: 어깨와 엉덩이의 소용돌이에서 깃이 뻗는다 */
const beastWing = (c, tip) => { const w = (P, k) => { const r = ramp(c), t = ramp(tip); P.part(.3); for (let i = 0; i < 3; i++) P.rope([[-1, -1 + i * 2.6], [-6 * k, -3.6 + i * 3], [-10.5 * k + i * 1.8, -7 + i * 4]], 1.7, .8, i & 1 ? r : t, .1); P.part(.35).disc(0, 0, 3.5, r); P.decal(() => P.rope([[1.6, .6], [0, 1.8], [-1.8, 0], [0, -1.6], [1, -.2]], .6, .5, t[3])); }; return { layers: { belt(P, R) { if (R.k > .8) return; P.F = frame(...fpt(R.T, -14, 3), R.T.a); w(P, .8); }, armNear(P, R) { P.F = frame(...R.sN, R.T.a + 6); w(P, .92); } } }; };
/* 발목 고리 */
const beastAnklet = (c, bead, two) => { const b = (P, m, f, k) => { P.F = null; P.part(.5).band(m, f, .3, .62, 6.1 * k, ramp(c)); if (two) P.part(.4).band(m, f, .02, .2, 6.4 * k, ramp(bead)); P.part(.4).disc(lerp(m[0], f[0], .46) + 3.4, lerp(m[1], f[1], .46), 1.7, ramp(bead)); }; return { layers: { shoulderFar(P, R) { b(P, R.eF, R.hF, .94); }, shoeFar(P, R) { b(P, R.kF, R.aF, .94); }, shoeNear(P, R) { b(P, R.kN, R.aN, 1); }, shoulderNear(P, R) { b(P, R.eN, R.hN, 1); } } }; };
/* 꼬리 장식 */
const beastTail = ({ c, bead, kind = 'ribbon' }) => ({ chains: { ta: { at: R => R.tail[1], n: 7, len: 4.4, rest: 160, curl: -5, st: .06, light: 1.4 }, tb: { at: R => R.tail[1], n: 6, len: 4.2, rest: 132, st: .06, light: 1.4 } }, layers: { back(P, R) {
  if (R.k > .55) return; P.part(.4).rope(down(R, 'ta'), 1.7, 2.6, ramp(c)).rope(down(R, 'tb'), 1.5, 2.2, ramp(c), -.1); const [x, y] = R.tail[1]; ribbonTie(P, x, y, .95, c); jingleBead(P, x, y, ramp(bead)); const [u, v] = R.tail[3]; if (kind === 'lotus') { P.part(.4); for (const a of [-60, 60, -28, 28, 0]) { const s = Math.sin(a * RAD), q = Math.cos(a * RAD); P.poly([u - q * 2.4, v - s * 2.4 + 2, u + s * 8.4, v - q * 8.4, u + q * 2.4, v + s * 2.4 + 2], ramp(bead), Math.abs(a) > 40 ? .4 : .75); } } else if (kind === 'flame') P.part(.4).blob([u - 4, v + 2, u - 4.6, v - 4, u - 1, v - 11, u + 1, v - 6, u + 4, v - 8, u + 4.6, v, u, v + 4], ramp(bead));
} } });
/* 앞발에 끼우는 발톱 */
const beastClaw = ({ c, claw, n = 3, long = 1 }) => { const f = (P, F) => { P.F = F; P.part(.5).poly([-5.4, -5.6, 5, -6, 6.4, -2.6, -5.4, -2], ramp(c)); for (let i = 0; i < n; i++) { const x = .8 + i * (6 / n); P.part(.4).poly([x, 0, x + 3.2, -.6, x + 5.4 * long, 4.6 * long, x + 1.2, 3.6], ramp(claw), .8); } P.F = null; }; return { layers: { weaponFar(P, R) { f(P, R.WF); }, weaponNear(P, R) { f(P, R.WN); } } }; };
/* 솜장갑과 꽃 */
const beastMitt = (c, fur, bits) => { const f = (P, F, a, b) => { P.F = F; P.part(.5).blob([-5.4, -3, -1, -6, 5.4, -5.2, 8.6, -.4, 7.2, 4, -5, 4], ramp(c)); if (bits) bits(P); P.F = null; const m = mid(a, b, .5); fluff(P, [m[0] - 5, m[1]], [m[0] + 5, m[1]], 2.5, fur, 3); }; return { layers: { weaponFar(P, R) { f(P, R.WF, R.eF, R.hF); }, weaponNear(P, R) { f(P, R.WN, R.eN, R.hN); } } }; };
const IRON = ['#1c1a24', '#3a3842', '#66626c', '#9c989c', '#dcd8d4'], WINE = ['#3a0a1c', '#70182e', '#a82c40', '#dc6460', '#ffc4a0'];
PARTS.jinmyosu = {
  hair: [named('돌물결 등갈기', beastMane({ c: JADE })), named('금빛 불꽃 갈기', beastMane({ c: GOLD, kind: 'flame' })), named('먹빛 솟은 갈기', beastMane({ c: HAIR.navy, kind: 'spike' }))],
  crown: [named('무덤지기의 쇠뿔', beastHorn({ c: IRON, gem: JADE })), named('금동 뿔', beastHorn({ c: GOLD, gem: WINE })), named('비취 큰 뿔', beastHorn({ c: JADE, gem: GOLD, big: 1 }))],
  top: [named('청록 연꽃 비단', beastCloth({ main: JADE, trim: GOLD })), named('붉은 연꽃 비단', beastCloth({ main: WINE, trim: GOLD, petal: CREAM })), named('밤빛 연꽃 비단', beastCloth({ main: INDIGO, trim: SILV, lotus: SILV, petal: JADE }))],
  shoulder: [named('금방울 목걸이', beastCollar({ c: '#c03a40', bell: GOLD })), named('곱은옥 목걸이', beastCollar({ c: GOLD, bell: WINE, kind: 'bead' })), named('은방울 목걸이', beastCollar({ c: INDIGO, bell: SILV }))],
  bottom: [named('청록 날개무늬', beastWing(JADE, GOLD)), named('금빛 날개무늬', beastWing(GOLD, WINE)), named('쪽빛 날개무늬', beastWing(INDIGO, JADE))],
  shoes: [named('금동 발목 고리', beastAnklet(GOLD, JADE)), named('붉은 끈 발목 고리', beastAnklet(WINE, GOLD, 1)), named('은빛 발목 고리', beastAnklet(SILV, INDIGO, 1))],
  back: [named('붉은 꼬리 끈', beastTail({ c: '#c03a40', bead: GOLD })), named('연꽃 꼬리 장식', beastTail({ c: JADE, bead: ['#8c3c60', '#c4688c', '#eca0b8', '#ffd0de', '#fff4f8'], kind: 'lotus' })), named('도깨비불 꼬리', beastTail({ c: INDIGO, bead: ['#1a2a7a', '#3a6ae0', '#8ad0ff', '#c8f0ff', '#f4ffff'], kind: 'flame' }))],
  weapon: [named('금동 발톱', beastClaw({ c: JADE, claw: GOLD })), named('쇠 발톱', beastClaw({ c: WINE, claw: STEEL, long: 1.25 })), named('비취 발톱', beastClaw({ c: SILV, claw: JADE, n: 4 }))],
};
SETS.jinmyosu = [['무령왕릉의 꼬마 수호수', [0, 0, 0, 0, 0, 0, 0, 0]], ['붉은 연꽃의 수호수', [1, 1, 1, 1, 1, 1, 1, 1]], ['밤을 지키는 수호수', [2, 2, 2, 2, 2, 2, 2, 2]]];
FESTA.jinmyosu = [
  ['썰매 끄는 꼬마 수호수', [named('눈송이 등갈기', beastMane({ c: SNOW })), named('산타 모자', crownSanta({ c: XRED, bell: 1 })), named('선물 담요', plus(beastCloth({ main: XRED, trim: SNOW, petal: PINE }), { torso(P, R) { P.F = R.T; for (const [x, y] of [[-14, 3.6], [-8, 7.8], [-1, 9], [5, 6.4]]) P.part(.4).disc(x, y, 2.6, ramp(SNOW), .06); } })), named('호랑가시 목걸이', plus(beastCollar({ c: PINE, bell: GOLD }), { neck(P, R) { P.F = R.H; holly(P, -6, 2.6, .8); } })), named('눈꽃 날개무늬', beastWing(ICE, SNOW)), named('사탕 발목 고리', beastAnklet(XRED, SNOW, 1)), named('꼬마전구 꼬리', plus(beastTail({ c: PINE, bead: XRED }), { back(P, R) { if (R.k < .55) R.tail.forEach(([x, y], i) => i && bulb(P, R, x - 2, y - 2, i, 2)); } })), named('빨간 털장갑', beastMitt(XRED, SNOW))]],
  ['꽃 덤불의 꼬마 수호수', [named('벚꽃 등갈기', plus(beastMane({ c: ['#5c8c60', '#7cb080', '#a4d09c', '#ccecc0', '#f0ffe8'] }), { hairBack(P, R) { P.F = R.T; for (let i = 0; i < 5; i++) { const [x, y] = bodyAt(R.k, -58 - i * 26); bloom(P, x * 1.12, y * 1.16, 3.6, SAK, i * 25); } } })), named('꽃 핀 가지 뿔', { layers: { crown(P, R) { P.F = R.H; branch(P, [[2, -21], [0, -30], [-5, -36], [-6, -42]], 1.8, [[-6, -42, 3.2], [-2.6, -33, 3.2, 20]]); branch(P, [[2, -22], [6, -30], [12, -34]], 1.6, [[12, -34, 3.4, 10], [6.4, -29, 2.8, 40]]); bloom(P, 1, -22, 3.4); } } }), named('꽃잎 담요', plus(beastCloth({ main: SAK, trim: CREAM, petal: CREAM }), { torso(P, R) { P.F = R.T; bloom(P, -11.6, -6, 2.8); bloom(P, 4.6, -4.6, 2.6, SAK, 30); } })), named('화환 목걸이', { layers: { neck(P, R) { P.F = R.H; P.part(.5).blob([-11.6, -6, -10, 1, -3, 4.4, 5, 4.6, 11.4, 1.4, 13.6, -4, 8, -2, 0, -1], ramp(PINE)); [[-9.4, 0], [-4, 3.6], [2, 4.8], [8, 3.2], [12, -.6]].forEach(([x, y], i) => bloom(P, x, y, 3, SAK, i * 22)); } } }), named('꽃잎 날개무늬', beastWing(SAK, CREAM)), named('꽃 발목 고리', plus(beastAnklet(SAK, '#7cb884'), { shoulderNear(P, R) { bloom(P, ...mid(R.eN, R.hN, .46), 2.8); }, shoeNear(P, R) { bloom(P, ...mid(R.kN, R.aN, .46), 2.8); } })), named('꽃망울 꼬리', beastTail({ c: SAK, bead: SAK, kind: 'lotus' })), named('꽃잎 발톱', plus(beastClaw({ c: SAK, claw: CREAM }), { weaponNear(P, R) { P.F = R.WN; bloom(P, 0, -4, 2.8); } }))]],
];

/* ---------- 정보와 동작 ---------- */
CHARS.jinmyosu = {
  name: '진묘수', nation: '백제', title: '무령왕릉의 꼬마 수호수', job: '수호수', weapon: '금동 발톱', color: '#3aa896', light: '#ffe8b0', pal: 'jade',
  hp: 1230, zs: 1.25, spd: 204, def: .93, dash: [0, .22, 6], stats: { 공격: 3, 방어: 5, 속도: 3, 사거리: 2 }, far: 58, zd: '22, 22, 40',
  style: '웅크려 버틴 피해를 모아 돌진으로 되갚는다.', line: '여긴 내가 지켜. 들어올 테면 들어와 봐!', win: '봤지? 작아도 수호수야!', bio: '천오백 년 동안 왕의 무덤 앞을 지킨 돌짐승. 겁이 없고 고집이 세며, 칭찬을 들으면 꼬리부터 흔든다.',
};
ORDER.push('jinmyosu');
IDLE.jinmyosu = { hy: 0, ny: 28 };
GAIT.jinmyosu = {
  S: 14, up: 6, bob: 0, ln: 0, arm: 0,
  idle(t, T, k) { const b = Math.sin(T * 2.6), j = Math.max(0, Math.sin(T * .9)) ** 10; t.hy += (b * .8 + .6) * k; t.hd += (Math.sin(T * 1.3) * 3 - j * 9) * k; t.ny -= Math.max(0, Math.sin(T * 9)) * j * 5 * k; },
  gait(t, w, ph, r) {
    const c = Math.cos(ph), s = Math.sin(ph), u = Math.max(0, s), v = Math.max(0, -s), S = 9 * w, L = 6 * w, k = r;
    const trot = { nx: 2 - c * S, ny: 28 - u * L, fx: 12 + c * S, fy: 26 - v * L, ax: -8 + c * S, ay: -v * L, bx: 8 - c * S, by: -u * L }, g = ph + 2.2, fc = Math.cos(g), fs = Math.max(0, -Math.sin(g)), run = { nx: 4 + fc * 17, ny: 28 - fs * 13, fx: 16 + fc * 16, fy: 26 - fs * 13, ax: -10 + c * 17, ay: -v * 13, bx: 6 + c * 16, by: -v * 13 };
    if (w < .02) return; for (const i in trot) t[i] = lerp(lerp(t[i], trot[i], w), run[i], k); t.hy = lerp(t.hy - Math.abs(c) * 1.8 * w, -3 - Math.abs(s) * 5, k); t.ln = lerp(s * 2 * w, Math.sin(ph + .6) * 10, k); t.hd = lerp(t.hd, -4 - Math.sin(ph) * 5, k); t.hx = lerp(t.hx, 3, k);
  },
};
RUN.jinmyosu = { ln: 0, hd: 0, hy: 0, hx: 0, nx: 2, ny: 28, w: 0, fx: 12, fy: 26, S: 32, up: 0, swingF: 0, swingN: 0 };
{
  const Q = ({ n = [0, 0], f = [0, 0], a = [0, 0], b = [0, 0], ...r }) => ({ nx: 2 + n[0], ny: 28 + n[1], fx: 12 + f[0], fy: 26 + f[1], ax: -8 + a[0], ay: a[1], bx: 8 + b[0], by: b[1], ...r }), K = L => L.map(([t, p, e]) => [t, Q(p), e || 'io']);
  const flat = { hy: 9, hd: 13, n: [11, 0], f: [10, 0], a: [-8, 0], b: [-8, 0] }, curl = { hy: 9, dr: .52, hd: 8 }, gallop = Array.from({ length: 9 }, (_, i) => { const o = i & 1; return [.3 + i * .06, { hx: 7, hy: -2 - o * 3, ln: o ? -5 : 7, hd: 16, n: [o ? 16 : -8, o ? -4 : 0], f: [o ? 15 : -9, o ? -5 : 0], a: [o ? -12 : 10, o ? -3 : 0], b: [o ? -12 : 10, o ? -4 : 0] }]; });
  ANIM.jinmyosu = {
    hit: K([[0, { ln: -8, hd: -10, hx: -5, hy: 1, n: [-2, -5], f: [-2, -6] }], [.08, { ln: -11, hd: -13, hx: -8, hy: 2, n: [-3, -7], f: [-2, -8] }, 'out'], [.2, { ln: -5, hd: -5, hx: -7, hy: 3, n: [-4, 0], f: [-4, 0] }], [.42, { hx: -2, hy: 2 }]]),
    hit2: K([[0, { ln: 6, hd: 12, hx: -5, hy: 3 }], [.08, { ln: 9, hd: 18, hx: -8, hy: 5 }, 'out'], [.22, { ln: 6, hd: 14, hx: -7, hy: 5 }], [.42, { hx: -2, hy: 2 }]]),
    blow: K([[0, { ln: -12, rot: -10, hd: -14, n: [6, -9], f: [6, -11], a: [-3, -5], b: [-3, -6] }], [.16, { ln: -10, rot: -30, hd: -16, n: [10, -14], f: [10, -16], a: [3, -13], b: [3, -14] }, 'out'], [.5, { ln: -4, rot: -58, hd: -8, n: [9, -13], f: [9, -15], a: [4, -13], b: [4, -14] }]]),
    air: K([[0, { rot: -10, hd: 6, n: [4, -7], f: [4, -8], a: [2, -6], b: [2, -7] }], [.4, { rot: -36, n: [5, -9], f: [5, -10], a: [3, -9], b: [3, -10] }]]),
    down: K([[0, { ...flat, hy: 8, hd: 4 }], [.24, flat]]), ko: K([[0, flat]]), lose: K([[0, { hy: 4, hd: 8 }], [.4, { ...flat, hy: 8 }]]),
    getup: K([[0, flat], [.12, { hy: 5, hd: -14 }], [.22, { hy: 2, hd: 12 }], [.32, { hd: -8 }], [.42, {}]]),
    duck: K([[0, { hy: 6, hd: 6 }], [.07, { hy: 12, hx: -2, hd: 12, n: [8, 0], f: [8, 0], a: [-7, 0], b: [-7, 0] }], [9, { hy: 12, hx: -2, hd: 12, n: [8, 0], f: [8, 0], a: [-7, 0], b: [-7, 0] }]]),
    skid: K([[0, { ln: -8, hx: -4, hy: 4, hd: 6, n: [10, 0], f: [10, 0], a: [8, 0], b: [8, 0] }], [.12, { ln: -5, hy: 3, n: [8, 0], f: [8, 0], a: [6, 0], b: [6, 0] }], [.22, {}]]), land: K([[0, { hy: 8, hd: 8, n: [3, 0], f: [3, 0], a: [-3, 0], b: [-3, 0] }], [.18, {}]]),
    jump: K([[0, { hy: 6 }], [.07, { ln: -15, hd: -6, n: [5, -12], f: [6, -14], a: [-5, -4], b: [-5, -5] }], [.4, { ln: -3, n: [7, -10], f: [7, -11], a: [-6, -8], b: [-6, -9] }], [.6, { ln: 8, hd: 6, n: [5, -4], f: [5, -5], a: [-5, -10], b: [-5, -11] }]]),
    /* 네 발을 모아 솟구쳤다가 온몸으로 땅을 내리찍는다 */
    dash: K([[0, { hy: 8, hd: 8, n: [4, 0], f: [4, 0], a: [-3, 0], b: [-3, 0] }], [.1, { hy: 9, hd: 10, n: [5, 0], f: [5, 0], a: [-4, 0], b: [-4, 0] }], [.18, { hy: -7, ln: -13, hd: -12, n: [4, -16], f: [6, -18], a: [2, -8], b: [2, -9] }, 'out'], [.36, { hy: -4, ln: 4, hd: 4, n: [9, -12], f: [11, -13], a: [-7, -11], b: [-7, -12] }], [.43, { hy: 11, ln: 2, hd: 18, n: [16, 0], f: [16, 0], a: [-15, 0], b: [-15, 0] }, 'out'], [.66, { hy: 8, hd: 10, n: [13, 0], f: [13, 0], a: [-12, 0], b: [-12, 0] }], [.84, {}]]),
    jz: K([[0, { dr: .9, hy: 3 }], [.09, { dr: 1, hy: 4, rot: 200 }, 'lin'], [.42, { dr: 1, hy: 4, rot: 720 }, 'lin'], [.6, { dr: .5, rot: 720 }]]),
    z1: K([[0, { ln: -5, hx: -3, n: [-6, -8], hd: 5 }], [.1, { ln: -8, hx: -6, n: [-10, -15], hd: 8 }], [.145, { ln: 4, hx: 9, hd: -5, n: [41, -17], f: [6, 0], a: [4, 0], b: [6, 0] }, 'out'], [.34, { ln: 2, hx: 6, n: [26, -6], f: [5, 0], a: [3, 0], b: [4, 0] }]]),
    z2: K([[0, { hx: 3, f: [-4, -10], n: [6, 0] }], [.09, { ln: -7, hx: -2, hd: 8, f: [-8, -17], n: [3, 0] }], [.145, { ln: 6, hx: 11, hd: 4, f: [36, -23], n: [8, 0], a: [5, 0], b: [7, 0] }, 'out'], [.34, { ln: 3, hx: 7, f: [24, -8], n: [6, 0], a: [3, 0], b: [4, 0] }]]),
    z3: K([[0, { ln: -5, hx: -6, hy: 3, hd: -6 }], [.17, { ln: -11, hx: -12, hy: 5, hd: -14, n: [-2, -4], f: [-2, -5] }], [.23, { ln: 12, hx: 18, hy: -3, hd: 26, n: [15, -3], f: [15, -4], a: [4, 0], b: [6, 0] }, 'out'], [.55, { ln: 5, hx: 11, hy: 1, hd: 14, n: [9, 0], f: [9, 0], a: [3, 0], b: [4, 0] }]]),
    a: K([[0, { hy: 4, hx: -4, ln: -5, dr: .2 }], [.13, { dr: .9, hy: 7, hx: -8, rot: -30 }], [.2, { dr: 1, hy: 6, rot: 50 }], [.78, { dr: 1, hy: 6, rot: 1080 }, 'lin'], [.95, { hy: 2, rot: 1080 }]]),
    s: K([[0, { hy: 4, dr: .2, hd: 4 }], [.1, curl, 'out'], [9, curl]]),
    d: K([[0, { hy: 5, hd: 10 }], [.22, { ln: -24, hy: -5, hx: -6, hd: -10, n: [7, -20], f: [9, -24] }, 'back'], [.33, { ln: -25, hy: -5, hx: -6, hd: -11, n: [7, -22], f: [9, -26] }], [.38, { ln: 11, hx: 10, hy: 4, hd: 16, n: [13, 0], f: [13, 0] }, 'out'], [.7, { ln: 8, hx: 8, hy: 4, hd: 10, n: [12, 0], f: [12, 0] }], [.88, {}]]),
    ram: K([[0, { ln: -6, hx: -7, hy: 4, hd: 6 }], [.2, { ln: -9, hx: -13, hy: 6, hd: 15, n: [-4, -4], f: [-3, 0] }], ...gallop, [.88, { hy: 3, ln: -5, n: [8, 0], f: [8, 0] }], [1, {}]]),
    f: K([[0, { hy: 5, hd: 10 }], [.3, { ln: -21, hy: -5, hx: -5, hd: -12, n: [8, -20], f: [10, -24] }, 'back'], [1, { ln: -20, hy: -5, hx: -5, hd: -13, n: [8, -21], f: [10, -25] }], [1.14, { ln: 9, hx: 9, hy: 3, hd: 14, n: [12, 0], f: [12, 0] }, 'out'], [3, { ln: 7, hx: 8, hy: 3, hd: 8, n: [11, 0], f: [11, 0] }]]),
    /* 폴짝 뛰고 뒷다리로 앉아 앞발을 흔든다 */
    win: K([[0, { hy: 5 }], [.22, { hy: -11, ln: -8, n: [5, -14], f: [5, -16], a: [-2, -9], b: [-2, -10] }], [.42, { hy: 6, hd: 6 }], [.7, { hy: 1, ln: -24, hx: -4, hd: 8, n: [9, -26] }], [1, { hy: 1, ln: -24, hx: -4, hd: 14, n: [16, -33] }], [1.3, { hy: 1, ln: -24, hx: -4, hd: 4, n: [7, -28] }], [1.6, { hy: 1, ln: -24, hx: -4, hd: 14, n: [16, -33] }], [2.5, { hy: 1, ln: -24, hx: -4, hd: 6, n: [8, -27] }]]),
    intro: K([[0, { dr: 1, hy: 6, rot: -400, hx: -30 }], [.42, { dr: 1, hy: 6 }, 'out'], [.6, { hy: 4, hd: -12 }], [.72, { hd: 9 }], [.85, {}]]),
  };
}

/* ---------- 기술 ---------- */
const pawSwipe = (i) => (f, G) => { Sound.play(i > 1 ? 'heavy' : 'slash'); G.fx.slash(f.x + f.face * (26 + i * 3), scr(f, 26), f.face, { pal: 'jade', r: i > 1 ? 40 : 32, a0: i & 1 ? 80 : -110, a1: i & 1 ? -80 : 60, th: .4, y: f.y + 1 }); f.push(230); };
/* 땅에서 솟는 벽돌 기둥. 가운데에 연꽃무늬가 있다 */
const brickSpr = i => paintSprite('jmBrick' + i, 60, 84, 1, 30, 80, P => { const h = 46 + i * 5, r = ['#8c7464', '#9c8470'][i & 1]; for (let y = 78 - h; y < 78; y += 9) { const o = (y / 9 | 0) & 1; stone(P, 8, o ? 24 : 34, y, y + 8, r, 6, y); stone(P, o ? 25 : 35, 52, y, y + 8, r, 6, y + 3); } P.part(0); P.F = null; const y = 0 - h / 2 - 2; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; P.disc(Math.cos(a) * 7, y + Math.sin(a) * 7, 3.2, ramp(['#6a4a3c', '#a07860', '#d8b490', '#f4dcb8', '#fff4dc'])); } P.disc(0, y, 3, ramp(GOLD)); });
function brickRise(G, x, y, i) { Sound.play('stone'); G.fx.shake = Math.max(G.fx.shake, 3); G.fx.smoke(x, y, 5, '#c8bca8', { w: 46 }); G.fx.burst(x, y, 9, 'stone', 190, { up: 120, w: 40 }); G.fx.add(.52, (g, k) => { const s = brickSpr(i), u = k < .2 ? EASE.out(k / .2) : clamp((1 - k) / .34), h = Math.round(80 * u); if (h > 1) g.drawImage(s, 0, 0, 60, h, Math.round(x - 30), Math.round(y + 2 - h), 60, h); }, { y: y + 1 }); }
/* 거대한 수호수: 지금 입은 의상 그대로 세 배로 그려 달리는 장면을 미리 만들어 둔다 */
function bigGuard(f) {
  const key = JSON.stringify(f.doll.costume); if (f._bigK === key) return f._big; f._bigK = key; const mk = (n, t) => { const d = new Doll('jinmyosu', f.doll.costume, 3, 330, 300, 140, 284); samplePose(animKeys('jinmyosu', n), t, d.pose); d.eye = 'yell'; d.settle(14); return copyCanvas(tinted(d.render(), '#ffe9a0', .2)); };
  return f._big = { rear: mk('f', .8), run: [.3, .33, .36, .39].map(t => mk('ram', t)), slam: mk('f', 1.3) };
}
MOVES.jinmyosu = {
  z: [
    { name: '앞발 툭툭', dur: .34, chain: .19, anim: 'z1', ev: [[.12, pawSwipe(0)], [.15, melee(0, 66, 16, { dmg: 22, kb: 60, stun: .3, stop: .045 })]] },
    { name: '앞발 툭툭', dur: .34, chain: .19, anim: 'z2', ev: [[.12, pawSwipe(1)], [.15, melee(0, 68, 16, { dmg: 22, kb: 60, stun: .32, stop: .045, hit2: 1 })]] },
    { name: '앞발 툭툭', dur: .56, chain: 9, anim: 'z3', ev: [[.21, pawSwipe(2)], [.24, (f, G) => { G.strike(f, { x0: 0, x1: 78, dy: 18, z0: 0, z1: 100 }, { dmg: 40, kb: 210, stun: .4, stop: .09, launch: 190, big: 1 }); G.fx.ring(f.x + f.face * 48, scr(f, 30), 'gold', 5, 34, .22, 1); }]] },
  ],
  a: {
    name: '데굴데굴', motif: '무덤길을 지키는 둥근 몸', desc: '몸을 말아 앞으로 굴러간다. 구르는 동안 맞아도 멈추지 않으며 세 번 부딪히고 마지막에 멀리 밀쳐 낸다.', cd: 5.5, get dmg() { return `SD ${RULE.SD}를 세 번에 나눔(25%, 25%, 50%)`; }, range: '앞으로 290, 깊이 ±18', dur: .95, anim: 'a', armor: [.18, .74],
    ev: [[.06, () => Sound.play('stone')], [.17, () => Sound.play('dash')], ...[.24, .42].map((t, i) => [t, (f, G) => { G.strike(f, { x0: -22, x1: 48, dy: 18, z0: 0, z1: 80 }, { dmg: RULE.SD * .25, kb: 250, stun: .36, stop: .035, hit2: i }); }]), [.62, (f, G) => { if (G.strike(f, { x0: -22, x1: 56, dy: 19, z0: 0, z1: 80 }, { dmg: RULE.SD * .5, kb: 330, stun: .42, stop: .09, launch: 170, big: 1 })) { G.fx.shake = 4; f.vx *= .3; } }]],
    tick(f, G, t) { if (t > .16 && t < .76) { f.vx = f.face * 560 * (t > .66 ? 1 - (t - .66) / .12 : 1); f.vy = clamp((G.foe(f).y - f.y) * 2, -40, 40); if ((f.ga = (f.ga || 0) + 1) % 3 === 0) G.ghost(f, '#8ce6cc', .22); G.fx.smoke(f.x - f.face * 18, f.y, 1, '#c8bca8', { s: 7 }); if (Math.random() < .5) G.fx.burst(f.x - f.face * 14, f.y - 4, 2, 'stone', 90, { up: 40 }); } else f.vx *= .8; },
  },
  s: {
    name: '웅크렸다 돌진', motif: '천오백 년을 버틴 돌짐승', desc: '누르고 있으면 4초까지 웅크려 받는 피해를 70% 줄이고, 막은 피해의 55%를 저장한다. 붙어서 때린 상대에게는 일부를 되돌려 준다. 손을 떼면 저장한 피해를 모두 얹어 돌진한다. 웅크린 채 A, D, Space를 누르면 돌진하지 않고 저장량을 지킨다.', cd: 6, get dmg() { return `돌진 SD ${RULE.SD} + 저장한 피해(최대 ${JM.cap}), 반사 20%`; }, range: '돌진 앞으로 290, 깊이 ±19', dur: 99, anim: 's', loose: .3,
    ev: [[0, () => Sound.play('stone')], [.1, (f, G) => { f.gulp = 0; f.gulpN = 0; G.fx.ring(f.x, f.y, 'jade', 10, 46, .3); }]],
    tick(f, G) {
      f.vx *= .78; f.vy *= .78; f.cd.s = f.move.m.cd; if (G.phase !== 'fight') { f.move.t = 99; return; }
      if (f.st > JM.hold || f.st > JM.min && !(f.ctrl.hold || f.brace > 0)) { f.brace = 0; f.faceFoe(G.foe(f)); f.go('act'); f.rate = RATE.s; f.move = { m: MOVES.jinmyosu.ram, t: 0, i: 0, key: 's', hit: false }; f.setAnim('ram'); f.doll.eye = 'yell'; }
    },
    under(f, G, g) { const k = clamp(f.st * 8), c = PAL.jade, u = clamp(1 - f.st / JM.hold); glow(g, f.x, f.y - 24, 52, '#3cbcc8', .4 * k); g.globalAlpha = .8 * k; ellRing(g, f.x, f.y + 1, 38, 11, c[1], 2, 14, G.t * .7); ellRing(g, f.x, f.y + 1, 31, 9, PAL.gold[1], 1); const X = Math.round(f.x), Y = Math.round(scr(f, 98)); g.globalAlpha = k; g.fillStyle = '#120c1e'; g.fillRect(X - 19, Y - 1, 38, 5); g.fillStyle = u < .25 ? '#ff7a54' : '#8ce6cc'; g.fillRect(X - 18, Y, Math.round(36 * u), 3); g.globalAlpha = 1; },
  },
  /* 웅크린 뒤에 이어지는 돌진. 저장한 피해를 모두 쓴다 */
  ram: {
    name: '수호수 돌진', motif: '', desc: '', cd: 6, dur: .98, anim: 'ram', armor: [.1, .7],
    ev: [[.02, (f, G) => { Sound.play('stone'); f.pay = Math.round(f.stored || 0); f.stored = 0; if (f.pay) { Sound.play('bell'); G.fx.word(f.x, scr(f, 84), `저장 +${f.pay}`, '#ffe07a'); G.fx.ring(f.x, f.y, 'gold', 50, 10, .3); } }], [.27, () => { Sound.play('horse'); Sound.play('dash'); }]],
    tick(f, G, t) {
      if (t > .26 && t < .76 && !f.move.done) { f.vx = f.face * 640 * (t > .66 ? .5 : 1); f.vy = clamp((G.foe(f).y - f.y) * 2.4, -44, 44); if ((f.ga = (f.ga || 0) + 1) % 2 === 0) G.ghost(f, f.pay > 40 ? '#ffd050' : '#8ce6cc', .24); G.fx.smoke(f.x - f.face * 24, f.y, 1, '#c8bca8', { s: 8 }); G.fx.burst(f.x - f.face * 20, f.y - 20, 1, f.pay > 40 ? 'gold' : 'jade', 60, { g: -20, w: 30, h: 30 });
        if (G.strike(f, { x0: -10, x1: 56, dy: 19, z0: 0, z1: 90 }, { dmg: RULE.SD + (f.pay || 0), kb: 340, stun: .5, stop: .13, launch: 220, big: 1 })) { f.move.done = 1; f.vx *= -.1; G.fx.shake = 6 + (f.pay || 0) / 30; Sound.play('stone'); const x = f.x + f.face * 40; G.fx.crack(x, f.y, 36); for (let i = 0; i < (f.pay > 40 ? 3 : 1); i++) G.fx.ring(x, scr(f, 28), i ? 'gold' : 'jade', 8 + i * 8, 56 + i * 22, .34, 1); f.pay = 0; } }
      else f.vx *= .82;
    },
  },
  d: {
    name: '벽돌 솟구치기', ground: 1, motif: '연꽃무늬 벽돌로 쌓은 무덤방', desc: '앞발을 높이 들었다가 땅을 내리친다. 무덤방의 벽돌이 앞으로 차례차례 솟아올라 상대를 띄운다.', cd: 7.5, get dmg() { return `SD ${RULE.SD}`; }, range: '앞으로 310, 깊이 ±20', dur: .88, anim: 'd', armor: [.2, .42],
    ev: [[.04, () => Sound.play('stone')], [.37, (f, G) => {
      Sound.play('thud'); Sound.play('stone'); G.fx.shake = 5; G.fx.crack(f.x + f.face * 24, f.y, 30); G.fx.smoke(f.x + f.face * 22, f.y, 10, '#c8bca8', { w: 50 }); const s = f.face, x0 = f.x, y = f.y; let hit = 0;
      for (let i = 0; i < 5; i++) G.after(i * .075, () => { const x = x0 + s * (46 + i * 58); if (x < FLOOR.x0 - 10 || x > FLOOR.x1 + 10) return; brickRise(G, x, y, i); if (!hit && G.strikeAt(f, x - 34, x + 34, y, 20, 0, 84, { ground: 1, dmg: RULE.SD, kb: 150, stun: .42, stop: .1, launch: 230, big: 1, face: s })) hit = 1; });
    }]],
  },
  f: {
    name: '무령왕릉의 수호', motif: '1971년 공주에서 발견된 무령왕릉', desc: '등 뒤로 거대한 수호수의 형상이 겹친다. 0.5초 뒤 바라보는 쪽으로 땅을 울리며 달려간다. ↑↓로 길에서 비키거나 등 뒤로 돌아가면 피할 수 있다.', get dmg() { return `SD ${RULE.SD} × ${JM.ult} (약 ${Math.round(RULE.SD * JM.ult)})`; }, range: '앞으로 540, 깊이 ±38', dur: 2.8, anim: 'f', cine: '#0f5a50',
    zone: (f, G) => { const o = G.foe(f), s = f.face, y = clamp(o.y, Math.max(FLOOR.y0 + 10, f.y - 36), Math.min(FLOOR.y1 - 10, f.y + 36)); return zoneOf(clamp(o.x, f.x - 540, f.x + 540), y, '↑ ↓ 또는 등 뒤로 피하세요', ZONE.bar(f.x - s * 16, f.x + s * 540, y, 38)); },
    ev: [[1.05, (f, G) => {
      Sound.play('roar'); Sound.play('stone'); G.fx.shake = 6; const s = f.face, B = bigGuard(f), Z = f.zone, x0 = f.x - s * 70;
      G.ents.push({ x: x0, y: Z.y + 2, z: 0, life: 1.75, owner: f, t: 0, upd(dt, G) { const t = this.t; if (t > .34 && t < 1.12) { this.x = x0 + s * 600 * smooth(clamp((t - .34) / .78)); G.fx.smoke(this.x - s * 50, this.y, 3, '#c8bca8', { s: 12, w: 80 }); G.fx.burst(this.x, this.y, 3, 'stone', 200, { up: 120, w: 110 }); if ((this.n = (this.n || 0) + 1) % 11 === 0) { Sound.play('thud'); G.fx.shake = 5; } } }, draw(g) { const t = this.t, a = clamp(t * 6) * clamp(this.life * 4), c = t < .34 ? B.rear : t < 1.12 ? B.run[(t * 16 | 0) & 3] : B.slam, X = Math.round(this.x), Y = Math.round(this.y); glow(g, X, Y - 90, 190, '#3cbcc8', .5 * a); glow(g, X, Y - 70, 120, '#ffc23c', .35 * a); g.globalAlpha = .4 * a; ellFill(g, X, Y, 90, 14, '#08281f'); g.save(); g.translate(X, Y); g.scale(s, 1); g.globalAlpha = .88 * a; g.drawImage(c, -140, -284); g.restore(); g.globalAlpha = 1; } });
    }],
      ...[[1.5, .14], [1.68, .14], [1.86, .16], [2.04, .16]].map(([t, k], i) => [t, (f, G) => { Sound.play('stone'); G.ult(f, { dmg: RULE.SD * JM.ult * k, kb: 40, stun: .45, stop: .05, hit2: i & 1, face: f.face }); }]),
      [2.36, (f, G) => { const s = f.face; Sound.play('big'); Sound.play('bell'); G.fx.shake = 10; for (let i = 0; i < 6; i++) { const x = clamp(f.x + s * (70 + i * 88), FLOOR.x0, FLOOR.x1); G.fx.pillar(x, f.zone.y, 20, 130 + i * 14, i & 1 ? 'gold' : 'jade', .5); G.fx.crack(x, f.zone.y, 40); } G.fx.ring(f.zone.x, f.zone.y, 'gold', 10, 150, .5); G.ult(f, { dmg: RULE.SD * JM.ult * .4, kb: 340, stun: .5, stop: .14, launch: 280, big: 1, face: s }); }]],
  },
  dash: {
    name: '땅울림', ground: 1, motif: '무덤 앞을 버티고 선 돌의 무게', desc: '앞으로 뛰어오르며 온몸으로 땅을 내리찍는다. 내려앉은 자리 둘레의 상대가 크게 떠오른다. 떨어지기 전에 다른 기술로 이을 수 있다. 넘어진 상대도 맞는다. 방향키로 뛸 쪽을 고르고, 상대 앞에 닿으면 더 나아가지 않는다.', cd: 6, get dmg() { return Math.round(RULE.SD * JM.quake.k); }, range: '앞으로 110 이동, 둘레 104, 깊이 ±32', dur: .84, anim: 'dash', loose: .56,
    ev: [[.03, f => { const x = f.daze > 0 ? f.face : f.ctrl.x || f.face; f.leap = [x, f.ctrl.y]; f.face = x; Sound.play('stone'); }], [.12, (f, G) => { Sound.play('jump'); Sound.play('dash'); G.fx.smoke(f.x, f.y, 9, '#c8bca8', { w: 50 }); }], [.42, (f, G) => {
      const Q = JM.quake, { x, y } = f; f.z = f.fl; f.sq = -.2; Sound.play('big'); Sound.play('stone'); Sound.play('thud'); G.fx.shake = Math.max(G.fx.shake, 9); G.fx.zoom = Math.max(G.fx.zoom, .04); G.fx.crack(x, y, 62); for (const s of [-1, 1]) { G.fx.crack(x + s * 62, y, 34); G.fx.smoke(x + s * 50, y, 12, '#c8bca8', { w: 60, vx: s * 190 }); } G.fx.ring(x, y, 'jade', 14, Q.r + 14, .34); G.fx.ring(x, y, 'gold', 8, Q.r - 16, .26); G.fx.burst(x, y, 30, 'stone', 250, { up: 190, w: 150 }); shardUp(G, x, y, Q.r);
      G.strikeAt(f, x - Q.r, x + Q.r, y, Q.dy, 0, 70, { ground: 1, dmg: RULE.SD * Q.k, kb: 46, stun: .5, stop: .12, launch: Q.up, big: 1, out: x });
    }]],
    tick(f, G, t) { const [x, y] = f.leap || [f.face, 0], o = G.foe(f); if (t > .11 && t < .42 && !((o.x - f.x) * x > 0 && Math.abs(o.x - f.x) < 34 && Math.abs(o.y - f.y) < 20)) { f.vx = x * JM.quake.v; f.vy = y * JM.quake.v * .3; if ((f.ga = (f.ga || 0) + 1) % 3 === 0) G.ghost(f, '#7cc0a8', .2); } else { f.vx *= .7; f.vy *= .7; } if (t < .42) f.z = f.fl + JM.quake.hop * Math.sin(Math.PI * Math.pow(clamp((t - .11) / .31), .8)); else if (t < .5) f.z = f.fl; },
  },
};
/* 땅에서 튀어 올랐다 떨어지는 벽돌 조각 */
function shardUp(G, x, y, r) {
  const L = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU + Math.random() * .3, q = r * (.35 + Math.random() * .55); return { x: Math.cos(a) * q, y: Math.sin(a) * q * .3, v: 210 + Math.random() * 130, s: 5 + Math.random() * 6, w: Math.random() * TAU, c: i % 3 }; }), T = .7;
  G.fx.add(T, (g, k) => { const t = k * T; g.globalAlpha = clamp((1 - k) * 4); for (const q of L) { const h = q.v * t - 620 * t * t; if (h < 0) continue; g.save(); g.translate(Math.round(x + q.x * (1 + t * .5)), Math.round(y + q.y - h)); g.rotate(q.w + t * 9); const s = q.s | 0; g.fillStyle = '#4c382c'; g.fillRect(-s / 2 - 1, -s / 3 - 1, s + 2, s * .66 + 2); g.fillStyle = ['#9c8470', '#b89c84', '#7c6656'][q.c]; g.fillRect(-s / 2, -s / 3, s, s * .66); g.fillStyle = '#dcc8a8'; g.fillRect(-s / 2, -s / 3, s, 1); g.restore(); } g.globalAlpha = 1; }, { y: y + 3 });
}
const shelled = f => f.state === 'act' && f.move && f.move.m === MOVES.jinmyosu.s && f.st > .06;
KIT.jinmyosu = {
  hit: 'thud', snd: ['thud', 'stone', 'roar'], beast: ['jinmyo', 0], close: 1,
  reset(f) { f.stored = 0; f.keepT = 0; f.brace = 0; f.pay = 0; },
  tick(f, G, dt) { f.brace = Math.max(0, (f.brace || 0) - dt); if (f.stored > 0 && !shelled(f)) { f.keepT -= dt; if (f.keepT <= 0) f.stored = Math.max(0, f.stored - JM.drain * dt); } if (f.stored > 20 && Math.random() < f.stored / 260) G.fx.burst(f.x, f.y - 24, 1, 'gold', 30, { g: -60, w: 50, h: 34, life: .5 }); },
  /* 웅크린 동안: 줄인 피해, 되돌린 피해, 저장한 피해를 따로 계산한다 */
  soak(f, G, d, from) {
    if (!shelled(f)) return false; const ult = G.ultBy === from, raw = d.dmg * f.C.def, took = Math.max(1, Math.round(raw * (ult ? JM.ultTake : JM.take))); if (took >= f.hp) return false;
    f.hp -= took; f.gulpN++; const add = Math.min(raw * JM.store * Math.pow(.86, f.gulpN - 1), JM.once - f.gulp, JM.cap - f.stored); if (add > 0) { f.gulp += add; f.stored += add; } f.keepT = JM.keep;
    f.gauge = Math.min(100, f.gauge + raw * .06); if (!ult) from.gauge = Math.min(100, from.gauge + took * .115); from.dealt = (from.dealt || 0) + took; if (from.move) from.move.hit = true; f.flash = .03; const s = from.x > f.x ? 1 : -1; f.vx = -s * Math.min(70, d.kb * .3);
    Sound.play('stone'); G.stop = Math.max(G.stop, .05); G.fx.number(f.x, scr(f, 70), took, '#bff4e4', 0); G.fx.ring(f.x + s * 22, scr(f, 24), 'jade', 4, 26, .2, 1); G.fx.sparks(f.x + s * 24, scr(f, 24), 7, 'stone', 240, s); if (add > 1) G.fx.word(f.x, scr(f, 86), `저장 ${Math.round(f.stored)}`, '#ffe07a');
    if (!ult && Math.abs(from.x - f.x) < 125 && Math.abs(from.y - f.y) < 30 && !from.inv) { const r = Math.min(JM.reflectMax, Math.round(raw * JM.reflect), Math.ceil(from.hp) - 1); if (r > 0) { from.hp -= r; from.flash = .045; f.dealt = (f.dealt || 0) + r; G.fx.number(from.x, scr(from, 88), r, '#ffe07a', 0); G.fx.sparks(from.x, scr(from, 44), 6, 'gold', 220, s); } }
    return true;
  },
  air(f, G) { const s = f.face; Sound.play('heavy'); f.vz = Math.min(f.vz, -260); G.fx.ring(f.x, scr(f, 24), 'jade', 8, 40, .22, 1); for (const t of [0, .09]) G.after(t, () => { if (!f._slam && G.strikeAt(f, f.x - 34, f.x + 34 + s * 18, f.y, 20, Math.max(0, f.z - 70), f.z + 70, { dmg: 28, kb: 110, stun: .4, stop: .07, face: s })) { f._slam = 1; G.after(.2, () => { f._slam = 0; }); } }); },
  status: f => [`저장한 피해 ${Math.round(f.stored)} / ${JM.cap}`, ...(shelled(f) ? ['웅크리는 중'] : [])],
  /* CPU: 때리는 순간을 보고 웅크리고, 충분히 모이면 돌진으로 되갚는다 */
  guard(f, c, G, th, cpu) { if (f.cd.s > 0 || Math.random() > [.35, .6, .8][cpu.lv]) return false; f.brace = th === 'melee' ? .8 + Math.random() * 1.1 : .5 + Math.random() * .6; c.press('s'); return true; },
  brace(f, c, G, hz) { if (hz.on || hz.t < .2 || f.cd.s > 0) return false; f.brace = 2.4; c.press('s'); return true; },
  fit: (f, foe, dx, ady) => dx < 430 && ady < 40,
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    if (line && dx < 260 && f.cd.s <= 0 && (f.stored > 45 && R() < .7 || dx > 90 && R() < .12)) { f.brace = .05; return c.press('s'); }
    if (ady < 18 && dx < 300 && f.cd.d <= 0 && R() < (dx > 80 ? .5 : .12)) return c.press('d');
    if (dx < 110 && ady < 18 && foe.state === 'act' && foe.move && !foe.move.hit && f.cd.s <= 0 && R() < .3) { f.brace = .8; return c.press('s'); }
    const far = foe.C.far > 150; if (far && ady < 24 && dx > 80 && dx < 300 && f.cd.a <= 0 && R() < .8) return c.press('a'); if (dx < 190 && ady < 26 && f.cd.dash <= 0 && foe.z < 40 && R() < (dx < 92 ? .3 : .14)) { c.x = c.y = 0; return c.press('dash'); } if (dx < 70 && ady < 15) return R() < .14 && f.cd.a <= 0 ? c.press('a') : c.press('z'); if (line && dx > 70 && dx < 260 && f.cd.a <= 0 && R() < .5) return c.press('a');  },
  follow(f, c, foe, L) { const m = f.move; if (f.state !== 'act' || !m || m.key !== 'dash' || !m.hit || m.said || m.t < .56) return; m.said = 1; if (Math.random() < L.aggr * .7) c.press(f.cd.d <= 0 ? 'd' : 'a', .3); },
  link(f, c) { if (f.cd.d <= 0) c.press('d'); else if (f.cd.a <= 0) c.press('a'); },
  icon: {
    z: ({ sl, pt }) => { sl(-110, 60); pt(1.5, 16, 22, P => { P.part(.5).disc(0, 0, 6.4, ramp(BODY.jinmyosu.skin)); for (const [x, y] of [[-5, -6], [0, -8.4], [5, -6]]) P.part(.4).disc(x, y, 2.6, ramp(BODY.jinmyosu.skin)); P.part(0).disc(0, .8, 3, C('#e8a890')); for (const [x, y] of [[-5, -6], [0, -8.4], [5, -6]]) P.disc(x, y, 1.2, C('#e8a890')); }); },
    a: ({ g, pal }) => { g.fillStyle = pal[1]; for (const [y, a, b] of [[12, 1, 9], [19, 0, 7], [26, 2, 10]]) g.fillRect(a, y, b - a, 2); jmIcon(g, { dr: 1, hy: 6, rot: 40 }, .72, 21, 33); },
    s: ({ g, pal }) => { ellRing(g, 18, 19, 16, 15, pal[1], 2, 12, .3); jmIcon(g, { dr: .52, hy: 9, hd: 8 }, .62, 17, 30); },
    d: ({ g }) => { g.imageSmoothingEnabled = false; for (const [i, x, w] of [[0, 1, 15], [2, 11, 17], [4, 20, 19]]) { const s = brickSpr(i); g.drawImage(s, 6, 4, 48, 76, x, 35 - w * 1.6, w, w * 1.6); } },
    ram: ({ g, pal }) => { g.fillStyle = PAL.gold[1]; for (const [y, a, b] of [[10, 0, 9], [17, 2, 7], [24, 0, 8]]) g.fillRect(a, y, b - a, 2); jmIcon(g, { hx: 7, ln: 6, hd: 16, nx: 18, ny: 24, fx: 27, fy: 21, ax: -20, bx: -4 }, .56, 17, 33, 'yell'); },
    f: ({ g }) => { glow(g, 18, 16, 20, '#ffc23c', .8); jmIcon(g, { ln: -20, hy: -5, hx: -5, hd: -12, nx: 10, ny: 8, fx: 22, fy: 2 }, .6, 15, 36, 'yell'); },
    dash: ({ g, pal }) => { ellRing(g, 18, 31, 16, 4, pal[1], 2); ellRing(g, 18, 31, 10, 2, PAL.gold[1], 1); g.fillStyle = '#b89c84'; for (const [x, y] of [[2, 20], [31, 18], [6, 11], [28, 9]]) g.fillRect(x, y, 4, 3); jmIcon(g, { hy: 9, hd: 16, nx: 17, fx: 27, ax: -22, bx: -6 }, .58, 17, 31, 'yell'); },
  },
};
function jmIcon(g, pose, s, ox, oy, eye = 'open') { const d = new Doll('jinmyosu', costumeOf('jinmyosu', 0), s, 36, 36, ox, oy); d.pose = { ...POSE0, ...pose }; d.eye = eye; d.settle(20); g.drawImage(d.render(), 0, 0); }
Object.assign(BEASTS, { jinmyo: [190, 170, 2, 84, 156, (P, ph) => { const d = new Doll('jinmyosu', costumeOf('jinmyosu', 0), 2, 190, 170, 84, 156); GAIT.jinmyosu.gait(d.pose, 1, ph, 1); d.settle(8); d.paint(P); }] });

/* ---------- 역사 기록: [사실, 게임의 해석] ---------- */
HISTORY.jinmyosu = {
  z: ['진묘수는 무덤을 지키라고 넣은 상상의 짐승이다. 무령왕릉의 진묘수는 1971년 무덤길 한가운데에서 바깥을 보고 선 채로 발견됐다.', '짧은 앞발로 콕콕 치고 머리로 받는다. 귀여운 동작은 게임의 창작이다.'],
  a: ['높이 30센티미터 남짓, 길이 50센티미터쯤 되는 돌짐승으로 몸이 통통하고 다리가 짧다. 뒷다리 하나는 부러진 채로 나왔다.', '둥근 몸을 말아 굴러가는 공격으로 바꿨다.'],
  s: ['진묘수는 중국 한나라 때부터 무덤에 넣던 풍습으로, 우리나라에서는 무령왕릉에서 처음 확인됐다.', '무덤을 지키던 역할을, 버티고 있다가 돌진으로 되갚는 기술로 옮겼다.'],
  d: ['무령왕릉의 무덤방은 연꽃무늬를 새긴 벽돌을 쌓아 만들었다.', '땅을 내리치면 그 벽돌이 앞으로 차례차례 솟아오른다.'],
  f: ['무령왕릉은 백제 무령왕과 왕비를 함께 모신 벽돌무덤이다. 무덤의 주인을 적은 지석이 나와 삼국 시대 왕릉 가운데 주인과 시기가 뚜렷하다.', '왕릉을 지키던 수호수가 본래의 큰 모습을 드러낸다. 커지는 모습은 창작이다.'],
  dash: ['머리 위에는 나뭇가지처럼 생긴 쇠뿔이 꽂혀 있다.', '작지만 단단한 돌의 무게를 실어 땅을 내리찍는다. 땅이 울리는 힘은 창작이다.'],
};
EMB.jinmyosu = ['#1c6a5c', 'lotus'];
addFesta('jinmyosu');
