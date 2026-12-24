'use strict';
/* =====================================================================
   의상 파츠
   같은 그리기 함수에 색과 옵션만 바꿔 여러 벌을 만든다. 슬롯끼리 자유롭게 섞을 수 있다.
   ===================================================================== */
const HAIR = {
  ink: ['#0e0a18', '#1a1426', '#292036', '#443858', '#7d6f9c'],
  brown: ['#1a0e14', '#2e1a1e', '#4a2c2a', '#6f4536', '#a8775a'],
  navy: ['#0a0c1e', '#141a34', '#20294e', '#34457a', '#6b86c0'],
  silver: ['#3a3a56', '#6a6c8c', '#a4a8c4', '#d4d8ea', '#ffffff'],
};
for (const k in HAIR) HAIR[k] = ramp(HAIR[k]);
const GOLD = ['#5a2c14', '#96571c', '#d9962e', '#ffd25c', '#fff4b4'];
const JADE = ['#10433f', '#1f7a70', '#3fb8a6', '#8ce6cc', '#e4fff0'];
const STEEL = ['#1c1c2c', '#3a3c50', '#6a6e86', '#a8aec2', '#eef2ff'];

const down = (R, k) => R.ch[k].pts();
const knees = (R, side) => { const a = R.kN, b = R.kF; const x = side < 0 ? Math.min(a[0], b[0]) : Math.max(a[0], b[0]); return clamp(90 - side * 6 - (x - R.hip[0]) * 2.3, 35, 145); };

/* ---------- 머리 ---------- */
const capShape = [-9, -9, -9.6, -17, -5.5, -24, 2, -26, 8.6, -23.4, 11.4, -18, 10.8, -14, 8, -17, 4, -18, .5, -15.5, -1.5, -10, -3.4, -5.5, -7.4, -4.6];
function hairCap(P, R, r, bangs) {
  P.F = R.H; P.part(.5).blob(capShape, r, (x, y) => .46 + (x * .018) - (y + 16) * .035);
  P.decal(() => { P.poly([-7.5, -18, -2, -22, 4, -23, 9, -20.5, 9, -19, 4, -21, -2, -20, -7, -16], r, .72); if (P.s > 1.6) P.poly([-3, -21.2, 3, -22.3, 6, -21.6, 3, -21.6], r, .95); });
  P.part(.5); for (const b of bangs) P.poly(b, r, (x, y) => .3 - (y + 11) * .035);
}
const hairWild = (r, band) => ({
  chains: {
    h0: { at: R => fpt(R.H, -5, -20), n: 7, len: 6.6, rest: 152, curl: -5, st: .1 },
    h1: { at: R => fpt(R.H, -7, -14), n: 7, len: 6.4, rest: 136, curl: -4, st: .1 },
    h2: { at: R => fpt(R.H, -6, -8), n: 6, len: 5.8, rest: 120, curl: -3, st: .1 },
    h3: { at: R => fpt(R.H, -5, -20), n: 6, len: 5.4, rest: 178, curl: -10, st: .12 },
    rb: { at: R => fpt(R.H, -8, -20), n: 7, len: 5.6, rest: 175, curl: -7, st: .06, light: 1.3 },
  },
  layers: {
    hairBack(P, R) {
      P.part(.4).rope(down(R, 'rb'), 1.6, 1.3, ramp(band)); P.part(.5);
      P.rope(down(R, 'h3'), 4.4, .6, r).rope(down(R, 'h2'), 5.6, .6, r, -.1).rope(down(R, 'h0'), 5.8, .5, r).rope(down(R, 'h1'), 5.8, .6, r);
    },
    hairFront(P, R) {
      hairCap(P, R, r, [[-2, -19, 3, -20, 1.6, -11.5], [2, -20.5, 6.5, -20, 4.6, -12.6], [6, -20.5, 11, -18, 9, -12.4], [-6.5, -16, -1, -17, -3.4, -4, -5.6, -1.6], [9.4, -19, 12, -15.5, 11, -9]]);
      P.poly([-4, -24, 0, -30, 1, -25], r, .55).poly([1, -25, 6, -29.4, 5, -24], r, .6).poly([-8, -20, -12, -25.4, -4, -23.6], r, .45);
      P.part(.4).poly([-9.2, -20.6, -4, -23.8, -3, -21.8, -8.4, -18.4], ramp(band));
    },
  },
});
const hairTopknot = (r, band) => ({
  chains: { h0: { at: R => fpt(R.H, -6, -10), n: 5, len: 4.6, rest: 110, st: .14 }, h1: { at: R => fpt(R.H, -5, -7), n: 4, len: 4.4, rest: 100, st: .14 } },
  layers: {
    hairBack(P, R) { P.part(.5).rope(down(R, 'h0'), 4.6, 1, r).rope(down(R, 'h1'), 4, .8, r); },
    hairFront(P, R) {
      hairCap(P, R, r, [[-6.5, -16, -1.4, -17, -3, -7], [7, -20, 11, -17.4, 10, -13.5], [3, -20, 7, -20, 5, -15]]);
      P.part(.5).blob([-4.5, -24, -5.4, -29, -1.5, -32, 2.6, -29.5, 2, -24.4], r); P.part(.4).poly([-4.4, -26, 2.2, -26.4, 2.2, -24, -4.2, -23.6], ramp(band));
    },
  },
});
const hairLong = (r, tie, loops) => ({
  chains: {
    h0: { at: R => fpt(R.H, -5, -18), n: 9, len: 7, rest: 118, curl: -1, st: .07 },
    h1: { at: R => fpt(R.H, -6.5, -13), n: 9, len: 6.8, rest: 108, st: .07 },
    h2: { at: R => fpt(R.H, -4, -7), n: 8, len: 6.6, rest: 100, st: .07 },
    lk: { at: R => fpt(R.H, 9.4, -13), n: 6, len: 4.6, rest: 88, st: .1 },
    ln: { at: R => fpt(R.H, -2.6, -10), n: 7, len: 4.8, rest: 92, st: .1 },
    rb: { at: R => fpt(R.H, -7, -22), n: 8, len: 5.6, rest: 150, curl: -5, st: .05, light: 1.4 },
  },
  layers: {
    hairBack(P, R) {
      P.part(.4).rope(down(R, 'rb'), 1.4, 1.9, ramp(tie));
      P.part(.5).rope(down(R, 'h2'), 5, 1.4, r, -.1).rope(down(R, 'h0'), 5.4, 1.4, r).rope(down(R, 'h1'), 5.6, 1.6, r, .03);
      P.part(.4).rope(down(R, 'lk'), 1.7, .6, r, -.08);
    },
    hairFront(P, R) {
      hairCap(P, R, r, [[1.5, -20.5, 5.5, -20.5, 4.6, -13.4], [4.4, -21, 9, -20, 7.4, -13.8], [-5, -17, 2.4, -20.5, .4, -14.4, -1.8, -9, -3, -5], [8.4, -20, 11.6, -16, 10.2, -8]]);
      P.F = null; P.part(.45).rope(down(R, 'ln'), 2, .6, r); P.F = R.H;
      if (loops) { P.part(.5).limb(-6, -24, -10, -29, 3.2, 2.6, r).limb(-10, -29, -4, -30, 2.6, 2.4, r); P.part(.5).limb(0, -26, -2, -31, 2.8, 2.4, r).limb(-2, -31, 4, -30, 2.4, 1.8, r); P.part(.4).poly([-7.6, -25, -3.6, -26.4, -3, -24, -6.6, -22.6], ramp(tie)); }
    },
  },
});
/* 더벅머리: 부풀어 오른 앞머리와 뻗친 끝 */
const hairMop = (r, band) => ({
  chains: { h0: { at: R => fpt(R.H, -7, -15), n: 5, len: 4.6, rest: 168, curl: -9, st: .16 }, h1: { at: R => fpt(R.H, -7, -9), n: 5, len: 4.4, rest: 140, curl: -5, st: .16 }, h2: { at: R => fpt(R.H, -6, -20), n: 5, len: 4.4, rest: 205, curl: -9, st: .16 }, rb: { at: R => fpt(R.H, -8, -13), n: 6, len: 4.8, rest: 160, curl: -5, st: .06, light: 1.4 } },
  layers: {
    hairBack(P, R) { P.part(.4).rope(down(R, 'rb'), 1.3, 1.6, ramp(band)); P.part(.5).rope(down(R, 'h1'), 6, .6, r, -.08).rope(down(R, 'h2'), 6, .6, r).rope(down(R, 'h0'), 6.4, .6, r); },
    hairFront(P, R) {
      P.F = R.H; P.part(.5).blob([-9.6, -7, -12, -15, -9.6, -24, -2, -29, 6, -27.4, 12, -21, 12.4, -14.6, 9, -17, 4, -17.4, 0, -14, -2, -8, -4.6, -4], r, (x, y) => .44 + x * .018 - (y + 18) * .035);
      P.part(.45); for (const [a, b, c, d, e, f, v] of [[-10, -17, -17, -21, -5, -26, .5], [-7, -23, -13, -29, 0, -28, .6], [-2, -27, -6, -32.4, 6, -27.6, .68], [4, -27.4, 3, -31, 11, -23, .72], [-10.6, -11, -17, -12.6, -10, -19, .42]]) P.poly([a, b, c, d, e, f], r, v);
      P.part(.5); for (const b of [[-3, -20, 3, -20, -.6, -10], [1.6, -21, 7, -20.6, 4.6, -13], [6, -21, 11.6, -18, 8.6, -12.4], [10, -19, 13.4, -15, 11.4, -8.6], [-7, -15, -1.6, -16, -4, -3.4]]) P.poly(b, r, (x, y) => .32 - (y + 11) * .035);
    },
  },
});
const hairTail = (r, band, low) => ({
  chains: {
    h0: { at: R => fpt(R.H, -6, low ? -12 : -24), n: 8, len: 6.2, rest: low ? 120 : 168, curl: low ? -2 : -11, st: .09 },
    h1: { at: R => fpt(R.H, -6.4, low ? -11 : -23), n: 8, len: 5.6, rest: low ? 114 : 158, curl: low ? -1 : -9, st: .09 },
    rb: { at: R => fpt(R.H, -6, low ? -12 : -24), n: 6, len: 5, rest: 172, curl: -8, st: .05, light: 1.4 },
    ln: { at: R => fpt(R.H, -2.6, -11), n: 5, len: 3.6, rest: 95, st: .14 },
  },
  layers: {
    hairBack(P, R) { P.part(.5).rope(down(R, 'h1'), 4.6, .6, r, -.08).rope(down(R, 'h0'), 5.2, .5, r); P.part(.4).rope(down(R, 'rb'), 1.2, 1.2, ramp(band)); },
    hairFront(P, R) {
      hairCap(P, R, r, [[-1, -20, 4, -21, 1.4, -13.4], [3, -21, 8, -20.6, 6, -14], [6.4, -20.6, 11.4, -18, 10.4, -11.4], [-5, -17, .6, -18.5, -2.4, -9]]);
      P.F = null; P.part(.45).rope(down(R, 'ln'), 1.7, .5, r); P.F = R.H;
      if (!low) { P.part(.5).disc(-5.4, -24, 3.2, r); P.part(.4).limb(-3.6, -26.4, -7.4, -21.6, 1.4, 1.4, ramp(band)); }
    },
  },
});

/* ---------- 머리 장식 ---------- */
const crownNone = { layers: {} };
const crownBand = c => ({ layers: { crown(P, R) { P.F = R.H; P.part(.4).poly([-9.6, -17, 0, -19.4, 11.2, -17.4, 11, -15.4, 0, -17.3, -9.6, -14.8], ramp(c)); P.part(.4).poly([5, -20.4, 8, -18.6, 6, -15, 3.4, -17.6], ramp(GOLD)); } } });
/* 종장판 투구: 긴 철판을 세로로 이은 고구려 투구 */
const crownHelm = (steel, plume) => ({
  chains: { pl: { at: R => fpt(R.H, 0, -36), n: 6, len: 4.8, rest: 188, curl: -14, st: .1, light: 1.3 } },
  layers: {
    hairBack(P, R) { P.part(.4).rope(down(R, 'pl'), 2, 1.6, ramp(plume)); },
    crown(P, R) {
      const s = ramp(steel); P.F = R.H;
      P.part(.6).sheet([[-9, -21], [-11, -12], [-11, -2]], [[-2, -20], [-4, -12], [-4.6, -3]], s, .5); P.decal(() => P.scales([[-9, -21], [-11, -12], [-11, -2]], [[-2, -20], [-4, -12], [-4.6, -3]], 5, 3, s, C(plume)));
      P.part(.6).blob([-11, -15.5, -9.5, -24, -3, -31, 1.4, -34, 6, -30, 11.4, -23, 12.4, -15.6, 6, -17.4, -2, -17.4], s, (x, y) => .35 + (((x + 40) / 3.1 | 0) % 2) * .22 + (x > 4 ? .16 : 0));
      P.part(.5).poly([-11.4, -17.6, 1, -20, 12.8, -17.6, 12.4, -14.8, 1, -17, -11.2, -14.6], ramp(GOLD)); P.part(.5).disc(1, -34.4, 1.8, ramp(GOLD));
    },
  },
});
/* 조우관: 새 깃을 꽂은 고구려 관모 */
const crownFeather = (cap, f) => ({
  layers: {
    crown(P, R) {
      P.F = R.H; const q = ramp(f);
      P.part(.5).poly([-8, -23, -17, -36, -14, -40, -8, -36, -3, -25], q); P.part(.5).poly([-3, -25, -5, -40, 0, -44, 3, -38, 2, -25], q); P.decal(() => P.seg(-1, -26, -1, -40, q[1]));
      P.part(.6).blob([-9, -19, -8, -26, -2, -30, 6, -28, 9.6, -20.5, 0, -22], ramp(cap)); P.part(.5).poly([-9.8, -20.6, 0, -23, 10.6, -21, 10.8, -17.8, 0, -20, -9.6, -17], ramp(GOLD));
    },
  },
});
const crownPin = (g, gem) => ({
  layers: {
    crown(P, R) {
      P.F = R.H; const q = ramp(g);
      P.part(.4).seg(-13, -21, 1, -27, q[3], Math.max(1, P.s | 0)); P.part(.45).disc(-6.8, -23.4, 2, q); P.part(.45).disc(2, -27, 1.6, ramp(gem));
      P.part(.4).seg(-12.4, -20, -12.8, -13, q[2]).disc(-12.9, -12.4, 1.1, ramp(gem)); P.part(.4).seg(4.6, -20.6, 6.6, -18.6, q[3]).disc(6.2, -18, 1.2, ramp(gem));
    },
  },
});
/* 은화관식·금제관식: 백제 관모의 꽃과 불꽃 모양 장식 */
const crownFlower = (g, gem) => ({
  layers: {
    crown(P, R) {
      P.F = R.H; const q = ramp(g);
      P.part(.5).poly([-2, -24, -1, -38, 1, -42, 3, -38, 4, -24], q);
      for (const [x, y, a] of [[-6, -32, -1], [8, -32, 1], [-5, -38, -1], [7, -38, 1]]) { P.part(.5).seg(1, y + 6, x, y, q[2], 2).disc(x, y, 1.9, q); }
      P.part(.5).disc(1, -43, 2.2, q); P.part(.4).poly([-8.6, -21, 1, -24.4, 10.6, -21, 10.6, -18.6, 1, -21.6, -8.6, -18.4], q); P.part(.4).disc(1.4, -28, 1.8, ramp(gem));
    },
  },
});
/* 신라 금관: 出자 모양 세움장식과 곱은옥 */
const crownSilla = () => ({
  layers: {
    crown(P, R) {
      P.F = R.H; const q = ramp(GOLD), L = Math.max(1, Math.round(P.s * 1.3));
      for (const x of [-6.4, 1, 8.4]) {
        const l = x * .18; P.part(.5).seg(x, -20, x + l, -43, q[3], 1).seg(x + .9, -20, x + l + .9, -43, q[2], 1);
        for (const y of [-27, -33, -39]) { P.seg(x - 3 + l * .6, y, x + 3.4 + l * .6, y, q[3], L).seg(x - 3 + l * .6, y, x - 3 + l * .6, y - 3, q[2], 1).seg(x + 3.4 + l * .6, y, x + 3.4 + l * .6, y - 3, q[2], 1); }
        P.disc(x + l + .4, -44, 1.5, q);
        P.part(.4).disc(x + l * .4, -24.4, 1, ramp(JADE)); P.disc(x + l * .8, -36, .9, ramp(JADE));
      }
      P.part(.5).poly([-9.8, -21.5, 1, -24, 11.4, -21.5, 11.4, -17.6, 1, -20, -9.8, -17], q);
      P.part(.4).seg(-8.6, -17, -9.4, -4, q[3]).disc(-9.4, -4, 1.3, ramp(JADE)); P.part(.4).seg(11, -17, 11.4, -6, q[2]).disc(11.4, -6, 1.1, ramp(JADE));
    },
  },
});

/* ---------- 팔 ---------- */
function armPlain(P, R, far, up, cuff, w = 1) {
  const S = far ? R.sF : R.sN, E = far ? R.eF : R.eN, H = far ? R.hF : R.hN;
  w *= R.B.aw; P.part(.55).limb(...S, ...E, 4.9 * w, 4 * w, ramp(up)).limb(...E, lerp(E[0], H[0], .9), lerp(E[1], H[1], .9), 4 * w, 3 * w, ramp(up));
  if (cuff) {
    const a = .32, b = .92, p = k => [lerp(E[0], H[0], k), lerp(E[1], H[1], k)];
    P.part(.6).limb(...p(a), ...p(b), 4.5 * w, 3.6 * w, ramp(cuff)); P.decal(() => { for (const k of [.27, .56, .84]) P.band(E, H, k, k + .1, 4.7 * w, ramp(GOLD)); });
  }
}
function armWide(P, R, far, up, trim) {
  const S = far ? R.sF : R.sN, E = far ? R.eF : R.eN, H = far ? R.hF : R.hN, c = down(R, far ? 'slF' : 'slN'), r = ramp(up);
  P.part(.55).limb(...S, ...E, 4.4 * R.B.aw, 4.2 * R.B.aw, r);
  const m = [(E[0] + H[0]) / 2, (E[1] + H[1]) / 2], q = c[c.length - 1], q1 = c[2];
  P.poly(spline([E[0] - 1, E[1] - 4, H[0], H[1] - 3.6, H[0] + 1.5, H[1] + 1, ...q1.map((v, i) => v + (i ? 0 : 2.4)), ...q, m[0] - 1, Math.max(m[1] + 9, (q[1] + E[1]) / 2 + 3), E[0] - 3, E[1] + 5], 4), r,
    (x, y) => .62 - (y - m[1]) * .012 + Math.sin((x * .8 + y * .5)) * .1);
  P.decal(() => P.rope(c, 1.9, 2.2, ramp(trim)));
}
const SLEEVE_CH = {
  slN: { at: R => [R.hN[0], R.hN[1]], n: 5, len: 5.6, rest: 104, st: .1 }, slF: { at: R => [R.hF[0], R.hF[1]], n: 5, len: 5.2, rest: 100, st: .1 },
};

/* ---------- 상의 ---------- */
const TL = B => B.m ? B.kx > 1.1 ? [[-10.4, -29], [-11.2, -22], [-8.6, -12], [-6.8, -3], [-7.4, 3]] : [[-10.4, -29], [-11, -22], [-9, -12], [-8.2, -3], [-9.4, 3]] : B.flat ? [[-7.2, -26.6], [-7.8, -20], [-7.2, -11], [-7, -4], [-7.6, 3]] : [[-7.4, -26.6], [-7.6, -20], [-5.6, -11], [-6.2, -4], [-7.6, 3]];
const TR = B => B.m ? B.kx > 1.1 ? [[9.6, -29], [12.4, -21], [9.6, -12], [7, -3], [7.6, 3]] : [[9.6, -29], [11.6, -22], [9.8, -12], [8.4, -3], [9.4, 3]] : B.flat ? [[7, -26.6], [7.8, -20], [7.6, -11], [7.2, -4], [7.4, 3]] : [[7, -26.6], [9.6, -19.5], [5.8, -11], [6, -4], [7.4, 3]];
const cyl = (u, v) => .3 + .46 * Math.sin((u * .8 + .16) * Math.PI) - (v > .8 ? .06 : 0);
function collar(P, R, r, inner) {                    // 곧은 깃(직령)을 여민 저고리 깃
  const t = R.B.tl; P.part(.5).poly([-3.4, -t - .5, 4, -t - .5, 3.6, -t + 8, 1, -t + 10], ramp(inner));
  P.part(.5).poly([-5, -t, -2.4, -t - 1, 4.8, -t + 14, 2.6, -t + 16], ramp(r)); P.part(.5).poly([5.8, -t - .6, 3.4, -t - 1, -3.4, -t + 14, -1.6, -t + 17], ramp(r), .55);
}
const topLamellar = ({ plate, cloth, trim = GOLD, lace, cuff }) => ({
  layers: {
    armFar(P, R) { armPlain(P, R, 1, cloth, cuff, R.B.m ? 1.08 : .86); }, armNear(P, R) { armPlain(P, R, 0, cloth, cuff, R.B.m ? 1.08 : .86); },
    torso(P, R) {
      const m = R.B.m, A = TL(R.B), B = TR(R.B), t = R.B.tl; P.F = R.T;
      P.part(.6).sheet(A, B, ramp(plate), cyl); P.decal(() => { P.scales(A, B, 7, 7, ramp(plate), C(lace));
        P.poly([-1.4, -t, 1.8, -t, 2, 4, -1.4, 4], ramp(trim), .5); });
      P.part(.55).poly(m ? [-7.6, -28, -1, -28.6, -1.4, -17, -7.8, -18.6] : [-6, -25, -.6, -25.6, -1, -16, -6, -17.4], ramp(plate), .66); P.part(.55).poly(m ? [8, -28, 1.4, -28.6, 1.6, -17, 9.4, -18.6] : [6.4, -25, 1.2, -25.6, 1.4, -16, 8, -17.4], ramp(plate), .82);
      P.part(.55).poly([-6, -t + 1, -5.4, -t - 4, 6.4, -t - 4.4, 7, -t + 1, 0, -t + 4], ramp(plate), (x, y) => .5 + x * .03); P.decal(() => P.seg(-5.4, -t - 3.4, 6.4, -t - 4, ramp(trim)[3]));
    },
    belt(P, R) { P.F = R.T; const m = R.B.m ? 1 : .78; P.part(.6).poly([-9.6 * m, -3.6, 9.6 * m, -4.6, 9.8 * m, 0, -9.8 * m, 1], ramp(cloth)); P.part(.6).blob([-4 * m, -5.6, 5 * m, -6, 6 * m, -1, .6, 3.4, -5 * m, -.6], ramp(trim)); P.decal(() => P.poly([-1, -4, 2, -4, 2.6, -1, .6, 1, -1.6, -1], ramp(trim), .15)); },
  },
});
const topRobe = ({ main, inner, trim, sash, wide, sleeve, cuff }) => ({
  chains: { ...(wide ? SLEEVE_CH : {}), s0: { at: R => fpt(R.T, 5, -3), n: 8, len: 5.4, rest: 82, st: .05, light: 1.2 }, s1: { at: R => fpt(R.T, 3, -3), n: 7, len: 5.2, rest: 100, st: .05, light: 1.2 } },
  layers: {
    armFar(P, R) { wide ? armWide(P, R, 1, sleeve || main, trim) : armPlain(P, R, 1, sleeve || main, cuff, .86); },
    armNear(P, R) { wide ? armWide(P, R, 0, sleeve || main, trim) : armPlain(P, R, 0, sleeve || main, cuff, .86); },
    torso(P, R) { P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl); collar(P, R, trim, inner); },
    belt(P, R) {
      P.F = R.T; const m = R.B.m ? 1.25 : 1; P.part(.6).poly([-6.6 * m, -9.6, 6.6 * m, -10, 7 * m, -1.4, -7 * m, -1], ramp(sash)); P.decal(() => { P.seg(-7 * m, -9, 7 * m, -9.4, ramp(trim)[3]); P.seg(-7 * m, -2.2, 7 * m, -2.6, ramp(trim)[3]); });
      P.part(.5).disc(4.6, -5.6, 2.6, ramp(GOLD)); P.F = null; P.part(.5).rope(down(R, 's1'), 1.6, 1.9, ramp(sash)); P.part(.5).rope(down(R, 's0'), 1.6, 2.1, ramp(trim));
    },
  },
});
/* 점무늬 저고리: 무용총 벽화 인물의 물방울 무늬 옷 */
const topHunter = ({ main, dots, trim, cuff }) => ({
  layers: {
    armFar(P, R) { armPlain(P, R, 1, main, trim, R.B.m ? 1.05 : .86); }, armNear(P, R) { armPlain(P, R, 0, main, trim, R.B.m ? 1.05 : .86); P.decal(() => { }); const S = R.sN, E = R.eN; for (const k of [.25, .6, .95]) P.dot(lerp(S[0], E[0], k), lerp(S[1], E[1], k), Math.round(P.s * 1.4), Math.round(P.s * 1.4), dots); },
    torso(P, R) {
      P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl);
      P.decal(() => { const q = Math.max(1, Math.round(P.s * 1.5)); for (let y = -26; y < 2; y += 5) for (let x = -10; x < 11; x += 5) P.dot(x + (y / 5 & 1) * 2.5, y, q, q, dots); }); collar(P, R, trim, '#f1e2c4');
    },
    belt(P, R) { P.F = R.T; const m = R.B.m ? 1 : .78; P.part(.6).poly([-9.4 * m, -5, 9.4 * m, -6, 9.6 * m, -1, -9.6 * m, 0], ramp(trim)); P.part(.5).poly([0, -6.8, 5, -7, 5, 0, 0, .4], ramp(GOLD)); },
  },
});

/* ---------- 어깨 ---------- */
const shoulderNone = { layers: {} };
function pauldron(P, S, a, r, trim, k) {
  P.F = frame(S[0], S[1], a);
  for (let i = 2; i >= 0; i--) { const y = i * 3.7 * k, w = (7.4 - i * .5) * k; P.part(.62).blob([-w, y - 1, -w * .7, y - 5 * k, w * .7, y - 5 * k, w, y - 1, w * .9, y + 4 * k, -w * .9, y + 4 * k], ramp(r), (x, v) => .55 + x * .035 - (v - y) * .06); P.decal(() => P.seg(-w, y + 2.6 * k, w, y + 2.6 * k, ramp(trim)[3])); }
  P.part(.5).disc(0, -1.4 * k, 2 * k, ramp(trim));
}
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
const shoulderPlate = (r, trim = GOLD) => ({
  layers: {
    shoulderFar(P, R) { pauldron(P, R.sF, (angOf(R.sF, R.eF) - 90) * .55, r, trim, (R.B.m ? .92 : .68) * R.B.kx); },
    shoulderNear(P, R) { pauldron(P, R.sN, (angOf(R.sN, R.eN) - 90) * .55 + 6, r, trim, (R.B.m ? 1.05 : .78) * R.B.kx); },
  },
});
const shoulderFur = c => {
  const f = (P, S, k) => { P.F = frame(S[0], S[1], 0); P.part(.6); const r = ramp(c); for (let i = 0; i < 9; i++) { const a = (-200 + i * 28) * RAD; P.poly([Math.cos(a - .5) * 5 * k, Math.sin(a - .5) * 4 * k, Math.cos(a) * 10 * k, Math.sin(a) * 7 * k + 2, Math.cos(a + .5) * 5 * k, Math.sin(a + .5) * 4 * k], r, .4 + (i % 3) * .16); } P.disc(0, 0, 6 * k, r, .05); };
  return { layers: { shoulderFar(P, R) { f(P, R.sF, (R.B.m ? .95 : .7) * R.B.kx); }, shoulderNear(P, R) { f(P, R.sN, (R.B.m ? 1.05 : .8) * R.B.kx); }, neck(P, R) { P.F = R.T; P.part(.5).limb(-7, -R.B.tl, 7, -R.B.tl - .6, 3.4, 3.4, ramp(c)); } } };
};
const shoulderShawl = (c, trim) => ({   // 비단 표(어깨걸이)
  chains: { shA: { at: R => [R.sN[0] - 2, R.sN[1] + 2], n: 9, len: 6, rest: 130, curl: -2, st: .04, light: 1.7 }, shB: { at: R => [R.eF[0], R.eF[1]], n: 7, len: 5.6, rest: 70, st: .04, light: 1.7 } },
  layers: {
    back(P, R) { P.part(.4).rope(down(R, 'shA'), 1.8, 2.9, ramp(c)); P.part(.4).rope(down(R, 'shB'), 1.6, 2.6, ramp(c)); },
    shoulderNear(P, R) { const S = R.sN; P.F = R.T; P.part(.5).poly(spline([-R.B.sw - 5, -R.B.tl + 6, -R.B.sw - 1, -R.B.tl - .4, -2, -R.B.tl + 1, -1, -R.B.tl + 4, -R.B.sw + 1, -R.B.tl + 6, -R.B.sw - 3, -R.B.tl + 12]), ramp(c)); P.decal(() => P.seg(-R.B.sw - 5, -R.B.tl + 7, 0, -R.B.tl + 3.4, ramp(trim)[3])); },
    shoulderFar(P, R) { P.part(.5).limb(...R.sF, ...R.eF, 4.6, 4.2, ramp(c)); },
  },
});

/* ---------- 하의 ---------- */
function legs(P, R, far, c, w = 1) {
  const L = far ? R.lF : R.lN, K = far ? R.kF : R.kN, A = far ? R.aF : R.aN, r = ramp(c); w *= R.B.lw;
  P.part(.55).limb(...L, ...K, 6.6 * w, 5.2 * w, r).limb(...K, ...A, 5.2 * w, 3.5 * w, r);
}
const SKIRT_CH = (n, len, st = .16) => ({
  kA: { at: R => fpt(R.T, -R.B.hipw - 4.6 - R.B.m, 0), n, len, rest: R => knees(R, -1), st }, kB: { at: R => fpt(R.T, R.B.hipw + 4.6 + R.B.m, -.4), n, len, rest: R => knees(R, 1), st },
});
const bottomTasset = ({ pants, plate, lace, rows = 4, len = 5.6 }) => ({       // 찰갑 갑옷치마
  chains: SKIRT_CH(5, len),
  layers: {
    legFar(P, R) { legs(P, R, 1, pants, R.B.m ? 1 : .86); }, legNear(P, R) { legs(P, R, 0, pants, R.B.m ? 1 : .86); },
    skirt(P, R) {
      const A = down(R, 'kA'), B = down(R, 'kB'), at = u => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);
      const seg = (u0, u1, dy, sh) => { const a = at(u0), b = at(u1).map(p => [p[0], p[1]]); a[4] = [a[4][0], a[4][1] + dy]; b[4] = [b[4][0], b[4][1] + dy]; P.part(.62).sheet(a, b, ramp(plate), .5, 4); P.decal(() => { P.scales(a, b, rows, 3, ramp(plate), C(lace), sh); P.seg(...a[4], ...b[4], ramp(GOLD)[3], 1); }); };
      seg(.62, 1, -2, .06); seg(0, .4, -2, -.1); seg(.34, .68, 2, .04);
    },
  },
});
const bottomSkirt = ({ main, under, trim, leg, slit }) => ({                    // 주름치마
  chains: { ...SKIRT_CH(6, 8.1, .13), kM: { at: R => fpt(R.T, 2, 0), n: 6, len: 7, rest: R => (knees(R, -1) + knees(R, 1)) / 2, st: .12 } },
  layers: {
    legFar(P, R) { legs(P, R, 1, leg, .8); }, legNear(P, R) { legs(P, R, 0, leg, .8); },
    skirt(P, R) {
      const A = down(R, 'kA'), B = down(R, 'kB'), M = down(R, 'kM'), g = ramp(main), n = A.length - 1;
      const fold = (u, v) => .58 + .24 * Math.sin(u * 15 + v * 1.5) - v * .1 + (u - .5) * .12;
      P.part(.6).sheet(A, B, ramp(under), fold, 14); P.decal(() => P.sheet(A.slice(n - 1), B.slice(n - 1), ramp(trim), (u, v) => v > .6 ? .5 + .2 * Math.sin(u * 15) : -9, 10));
      P.decal(() => { P.sheet(A.slice(n - 1).map(p => p), B.slice(n - 1), ramp(under), fold, 14); P.rope([A[n], M[n], B[n]], 1.7, 1.7, ramp(trim)); });
      const Lm = M.map((p, i) => [p[0] - (slit ? i * 1.4 : 1), p[1] - i * .8]), Rm = M.map((p, i) => [p[0] + (slit ? i * 1.9 : 1.6), p[1] - i * .8]);
      P.part(.55).sheet(A, Lm, g, fold, 9); P.decal(() => P.rope(Lm, .9, 1.2, ramp(trim)).rope([A[n], Lm[n]], 1.4, 1.4, ramp(trim)));
      P.part(.55).sheet(Rm, B, g, (u, v) => fold(u, v) + .08, 8); P.decal(() => P.rope(Rm, .9, 1.2, ramp(trim)).rope([Rm[n], B[n]], 1.4, 1.4, ramp(trim)));
    },
  },
});
/* 통 넓은 바지: 발목에서 묶어 부풀린다 */
const bottomBaggy = ({ pants, main, trim, cuff }) => {
  const f = (P, R, far) => { const L = far ? R.lF : R.lN, K = far ? R.kF : R.kN, A = far ? R.aF : R.aN, w = R.B.lw, r = ramp(pants), m = [lerp(K[0], A[0], .5), lerp(K[1], A[1], .5)]; P.part(.55).limb(...L, ...K, 7.4 * w, 8.6 * w, r).limb(...K, ...m, 8.6 * w, 7.4 * w, r).limb(...m, lerp(K[0], A[0], .84), lerp(K[1], A[1], .84), 7.4 * w, 3.6 * w, r); P.decal(() => { P.seg(L[0] - 1, L[1] + 6, m[0] - 3, m[1], r[1]).seg(L[0] + 3, L[1] + 6, m[0] + 2, m[1] + 2, r[1]); }); P.part(.5).band(K, A, .74, .92, 4.6 * w, ramp(cuff || trim)); };
  return { chains: SKIRT_CH(4, 5.4), layers: { legFar(P, R) { f(P, R, 1); }, legNear(P, R) { f(P, R, 0); }, skirt(P, R) { const A = down(R, 'kA'), B = down(R, 'kB'); P.part(.6).sheet(A, B, ramp(main), (u, v) => .52 + .22 * Math.sin(u * 13 + v), 10); P.decal(() => P.rope([A[3], [(A[3][0] + B[3][0]) / 2, (A[3][1] + B[3][1]) / 2 + 1], B[3]], 1.5, 1.5, ramp(trim))); } } };
};
const bottomCoat = ({ pants, main, trim, pattern, len = 6.4 }) => ({            // 갈라진 도포 자락과 바지
  chains: SKIRT_CH(5, len),
  layers: {
    legFar(P, R) { legs(P, R, 1, pants, R.B.m ? 1.04 : .9); if (pattern) P.decal(() => dots(P, R.lF, R.kF, pattern)); }, legNear(P, R) { legs(P, R, 0, pants, R.B.m ? 1.04 : .9); if (pattern) P.decal(() => dots(P, R.lN, R.kN, pattern)); },
    skirt(P, R) {
      const A = down(R, 'kA'), B = down(R, 'kB'), g = ramp(main), n = 4, m0 = [(A[0][0] + B[0][0]) / 2 + 1, A[0][1]];
      const a2 = A.map((p, i) => [lerp(p[0], B[i][0], .62 - i * .06), lerp(p[1], B[i][1], .5) + (i ? 1 : 0)]), b2 = A.map((p, i) => [lerp(p[0], B[i][0], .5 + i * .07), lerp(p[1], B[i][1], .5) - (i ? 1 : 0)]);
      const f = (u, v) => .55 + .2 * Math.sin(u * 9 + v) - v * .1;
      P.part(.6).sheet(b2, B, g, (u, v) => f(u, v) + .08, 6); P.decal(() => P.rope([b2[n], B[n]], 1.5, 1.5, ramp(trim)).rope(b2, .8, 1, ramp(trim)));
      P.part(.6).sheet(A, a2, g, f, 7); P.decal(() => P.rope([A[n], a2[n]], 1.5, 1.5, ramp(trim)).rope(a2, .8, 1, ramp(trim)));
    },
  },
});
function dots(P, a, b, c) { const q = Math.max(1, Math.round(P.s * 1.4)); for (const k of [.3, .55, .8, 1]) for (const d of [-3, 2]) P.dot(lerp(a[0], b[0], k) + d, lerp(a[1], b[1], k) + (d > 0 ? 2 : 0), q, q, c); }

/* ---------- 신발 ---------- */
const shoe = (c, trim, high = .55, spike) => {
  const f = (P, R, far) => {
    const K = far ? R.kF : R.kN, A = far ? R.aF : R.aN, r = ramp(c), t = 1 - high, w = R.B.m ? 1 : .84, v = w * R.B.lw;
    P.part(.6).limb(lerp(K[0], A[0], t), lerp(K[1], A[1], t), ...A, 4.9 * v, 4 * v, r);
    P.F = far ? R.fF : R.fN; P.poly([-4 * w, -3, 3 * w, -3.4, 7 * w, -.6, 11.4 * w, -1.8, 10.6 * w, 4, -4.4 * w, 4], r, (x, y) => .62 - y * .07); P.decal(() => P.seg(-5, 3, 12, 3, r[0]));
    if (spike) P.decal(() => { for (const x of [-2, 1, 4, 7]) P.dot(x * w, 1, 1, 1, ramp(trim)[4]); });
    P.F = null; P.part(.5).band(K, A, t - .16, t + .02, 5.5 * v, ramp(trim));
  };
  return { layers: { shoeFar(P, R) { f(P, R, 1); }, shoeNear(P, R) { f(P, R, 0); } } };
};

/* ---------- 등 장식 ---------- */
const backCape = ({ main, trim, len = 9.4, fur }) => ({
  chains: { cA: { at: R => fpt(R.T, -R.B.sw - 1.6, -R.B.tl + 2), n: 8, len, rest: 122, curl: -1.5, st: .035, light: 1.1 }, cB: { at: R => fpt(R.T, R.B.sw - 2, -R.B.tl + 2), n: 8, len: len * .96, rest: 98, st: .035, light: 1.1 } },
  layers: {
    back(P, R) {
      const A = down(R, 'cA'), B = down(R, 'cB'), n = 7;
      P.part(.5).sheet(A, B, ramp(main), (u, v) => .44 + .27 * Math.sin(u * 13 + v * 2.4) - v * .06, 14, 2);
      P.decal(() => { P.rope([A[n], [(A[n][0] + B[n][0]) / 2, (A[n][1] + B[n][1]) / 2 + 1], B[n]], 1.8, 1.8, ramp(trim)); P.rope(A, .9, 1.1, ramp(trim), -.1); });
    },
    ...(fur ? { neck(P, R) { P.F = R.T; P.part(.5).limb(-8, -R.B.tl + 1, 8, -R.B.tl, 4, 4, ramp(fur)); } } : {}),
  },
});
const backQuiver = ({ main, fletch, trim = GOLD, ribbon }) => ({                // 화살통(성시구)
  chains: ribbon ? { qr: { at: R => fpt(R.T, -6, -18), n: 9, len: 5.6, rest: 150, curl: -3, st: .04, light: 1.6 } } : {},
  layers: {
    back(P, R) {
      if (ribbon) P.part(.4).rope(down(R, 'qr'), 2.4, 3.4, ramp(ribbon));
      const F = P.F = frame(...fpt(R.T, -8, -14), R.p.ln - 28);
      for (let i = 0; i < 4; i++) { const x = -3.4 + i * 2.2, y = -18 - (i % 2) * 3; P.part(.5).seg(x, -8, x, y - 4, '#8a5a34'); P.poly([x - 1.7, y - 6, x, y - 8, x + 1.7, y - 6, x + 1.4, y, x - 1.4, y], ramp(fletch), .45 + i * .12); }
      P.part(.6).poly([-5, -12, 5, -12, 4, 14, -4, 14], ramp(main)); P.part(.5).poly([-5.6, -13, 5.6, -13, 5.4, -9.6, -5.4, -9.6], ramp(trim)); P.part(.5).poly([-4.4, 9, 4.6, 9, 4.2, 13, -4.2, 13], ramp(trim));
    },
    belt(P, R) { P.F = R.T; P.part(.45).poly([-7.6, -24, -5.6, -26, 7, -7, 5.6, -5], ramp(trim), .35); },
  },
});
const backWings = ({ main, tip }) => ({                                           // 봉황 깃 장식
  chains: { w0: { at: R => fpt(R.T, -4, -20), n: 8, len: 7, rest: 200, curl: -11, st: .12 }, w1: { at: R => fpt(R.T, -4, -17), n: 9, len: 7, rest: 176, curl: -8, st: .11 }, w2: { at: R => fpt(R.T, -4, -14), n: 9, len: 7, rest: 152, curl: -5, st: .1 } },
  layers: { back(P, R) { for (const k of ['w0', 'w1', 'w2']) { const p = down(R, k); P.part(.5).rope(p, 1.6, 3, ramp(main)); P.part(.4).disc(...p[p.length - 1], 3.4, ramp(tip)); P.part(.3).disc(...p[p.length - 1], 1.5, ramp(GOLD)); } } },
});

/* ---------- 무기 ---------- */
/* 환두대도: 손잡이 끝이 둥근 고리인 삼국시대 칼 */
const sword = ({ blade, edge, grip, ring, len = 62, wide = 3, twin }) => ({
  layers: {
    weaponNear(P, R) {
      P.F = R.WN; const b = ramp(blade), e = ramp(edge), g = ramp(ring);
      P.part(.55).limb(-13, 0, 5, 0, 1.7, 1.7, ramp(grip)); P.decal(() => { for (let x = -11; x < 5; x += 3) P.seg(x, -2, x + 1, 2, g[2]); });
      P.part(.55); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = (i + 1) / 12 * TAU; P.limb(-16.4 + Math.cos(a) * 3.4, Math.sin(a) * 3.4, -16.4 + Math.cos(c) * 3.4, Math.sin(c) * 3.4, 1.05, 1.05, g); } if (P.s > 1.6 || twin) P.disc(-16.4, 0, 1.2, g);
      P.part(.55).poly([7, -wide, len - 5, -wide * .9, len + 3, -wide * .2, len, wide * 1.05, 7, wide], b, (x, y) => y < -wide * .15 ? .34 : .66);
      P.decal(() => { P.poly([7, wide * .35, len, wide * .4, len + 3, wide * 1.2, 7, wide * 1.2], e, x => .62 + (x > len * .55 ? .3 : 0)); P.seg(9, -wide * .1, len * .8, -wide * .1, b[0]); for (let x = 12; x < len * .62; x += 6) P.dot(x, -wide * .5, 2, 1, g[3]); });
      P.part(.55).poly([4, -4.6, 7.4, -5, 8.6, 0, 7.4, 5, 4, 4.6], g);
    },
  },
});
const fan = ({ leaf, rim, rib, tassel, feather }) => ({
  chains: { tz: { at: R => [R.hN[0], R.hN[1] + 2], n: 6, len: 3.4, rest: 92, st: .05, light: 1.4 } },
  layers: {
    weaponNear(P, R) {
      P.part(.4).rope(down(R, 'tz'), .8, 1.3, ramp(tassel)); P.F = R.WN;
      const n = 9, sp = 142 * clamp(R.p.open, .12, 1), L = feather ? 23 : 20, l = ramp(leaf), a0 = -sp / 2;
      const pt = (i, r) => { const a = (a0 + sp * i / n) * RAD; return [Math.cos(a) * r, Math.sin(a) * r]; };
      if (feather) for (let i = 0; i < n; i++) { P.part(.6); const q = pt(i + .5, L + 3), a = pt(i + .05, L - 3), b = pt(i + .95, L - 3), c = pt(i + .5, 5); P.blob([...c, ...a, ...q, ...b], l, .45 + i % 2 * .25); P.decal(() => P.disc(...pt(i + .5, L - 1), 1.7, ramp(rim))); }
      else {
        P.part(.6); for (let i = 0; i < n; i++) P.poly([...pt(i, 6), ...pt(i, L), ...pt(i + .5, L + .8), ...pt(i + 1, L), ...pt(i + 1, 6)], l, i % 2 ? .52 : .86);
        P.decal(() => { for (let i = 0; i < n; i++) { P.poly([...pt(i, L - 3), ...pt(i, L + 1), ...pt(i + .5, L + 2), ...pt(i + 1, L + 1), ...pt(i + 1, L - 3)], ramp(rim), i % 2 ? .4 : .66); } });
        P.part(0); for (let i = 0; i <= n; i += P.s > 1.6 ? 1 : 3) P.seg(0, 0, ...pt(i, L - 3), ramp(rib)[2]);
      }
      P.part(.5).disc(0, 0, 2.2, ramp(GOLD));
    },
  },
});
const bow = ({ limb, tip, str, gem }) => ({
  layers: {
    weaponFar(P, R) {
      P.F = R.WF; P.shift = 0; const r = ramp(limb), t = ramp(tip), d = R.p.dr, k = 1 - d * .12;
      const up = [[1, 0], [2, -8], [-1, -17], [-8 - d * 3, -25 * k], [-10 - d * 4, -31 * k], [-7 - d * 4, -35 * k]], dn = up.map(p => [p[0], -p[1]]);
      const nock = d > .05 ? R.hN : null; P.part(0); P.F = null; const a = fpt(R.WF, ...up[4]), b = fpt(R.WF, ...dn[4]);
      const c = nock ? [lerp((a[0] + b[0]) / 2, nock[0], d), lerp((a[1] + b[1]) / 2, nock[1], d)] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      P.seg(...a, ...c, str).seg(...c, ...b, str);
      P.F = R.WF; P.part(.6).rope(up, 2.3, 1.3, r).rope(dn, 2.3, 1.3, r); P.part(.5).limb(...up[4], ...up[5], 1.5, .8, t).limb(...dn[4], ...dn[5], 1.5, .8, t);
      P.part(.5).disc(-.4, -15, 1.9, ramp(gem)); P.part(.5).disc(-.4, 15, 1.9, ramp(gem)); P.part(.5).limb(1.6, -5, 1.6, 5, 2.4, 2.4, t);
      if (d > .4 && !R.fx.noArrow) { P.F = null; const h = R.WF, e = fpt(h, 15, -1); P.part(.4).seg(...c, ...e, '#ffe9a8', P.s > 1.6 ? 2 : 1); P.F = frame(e[0], e[1], angOf(c, e)); P.part(.4).poly([-1, -3, 8, 0, -1, 3], ramp(GOLD), .85); }
    },
  },
});

/* =====================================================================
   캐릭터별 의상 목록 (슬롯마다 3종). 0번이 기본 의상
   ===================================================================== */
const named = (name, item) => ({ name, ...item });
const RED = '#b3202c', NIGHT = '#2c2c3e';
const PARTS = {
  gangmu: {
    hair: [named('풀어 묶은 긴 머리', hairWild(HAIR.ink, RED)), named('상투머리', hairTopknot(HAIR.ink, '#e8dcc0')), named('은빛 갈기머리', hairWild(HAIR.silver, '#5b3fa0'))],
    crown: [named('붉은 이마띠', crownBand(RED)), named('종장판 투구', crownHelm(STEEL, '#d63a2e')), named('조우관', crownFeather('#6b3a22', '#f0e6d2'))],
    top: [named('흑철 찰갑', topLamellar({ plate: NIGHT, cloth: '#8e1c28', lace: '#7d1a26', cuff: NIGHT })), named('은철 개마갑', topLamellar({ plate: '#7f879e', cloth: '#3b4a78', lace: '#3a4468', cuff: '#7f879e' })), named('점무늬 수렵복', topHunter({ main: '#e2b45e', dots: '#7a2c1e', trim: '#8c2f22' }))],
    shoulder: [named('흑철 견갑', shoulderPlate('#3a3a50')), named('호랑이 털깃', shoulderFur('#c97a34')), named('장식 없음', shoulderNone)],
    bottom: [named('흑철 갑옷치마', bottomTasset({ pants: '#3a2030', plate: NIGHT, lace: '#a02430' })), named('은철 갑옷치마', bottomTasset({ pants: '#2f3a5e', plate: '#7f879e', lace: '#3a4468', len: 6.4, rows: 5 })), named('점무늬 바지', bottomCoat({ pants: '#efe0c0', main: '#e2b45e', trim: '#8c2f22', pattern: '#7a2c1e' }))],
    shoes: [named('흑철 전투화', shoe('#33303f', GOLD, .72)), named('금동 못신', shoe('#c98a2c', '#ffe08a', .5, 1)), named('가죽 목화', shoe('#6b4028', '#c8a070', .55))],
    back: [named('붉은 망토', backCape({ main: '#b81f2a', trim: '#d9962e' })), named('흑표 망토', backCape({ main: '#2d2740', trim: '#8a7cb4', fur: '#7a5a42' })), named('사냥 화살통', backQuiver({ main: '#7a3e24', fletch: '#e8dcc0' }))],
    weapon: [named('환두대도', sword({ blade: '#8d93ab', edge: ['#5c0f18', '#b01f28', '#ff4b36', '#ffa06a', '#fff0d0'], grip: '#5a1a22', ring: GOLD })), named('용봉문 대도', sword({ blade: '#c9b26a', edge: ['#5a2c14', '#b0701c', '#ffc23c', '#ffe48a', '#fffbe0'], grip: '#2c2440', ring: GOLD, len: 66, wide: 3.6, twin: 1 })), named('북방 흑도', sword({ blade: '#3b3850', edge: ['#1a1440', '#3a2c90', '#7a6cff', '#b8b4ff', '#f4f2ff'], grip: '#1c1828', ring: STEEL, len: 64, wide: 3.4 }))],
  },
  seorin: {
    hair: [named('비단결 긴 머리', hairLong(HAIR.ink, '#6fd6c4', 1)), named('달빛 은발', hairLong(HAIR.silver, '#b58be0', 1)), named('묶은 밤머리', hairTail(HAIR.navy, '#3fb8a6', 1))],
    crown: [named('옥 비녀', crownPin(GOLD, JADE)), named('금제 관식', crownFlower(GOLD, '#d8443c')), named('은화 관식', crownFlower(['#4a5068', '#8a92ac', '#c4cce0', '#eef4ff', '#ffffff'], JADE))],
    top: [named('백록 예복', topRobe({ main: '#e4e6fa', inner: '#5f55a8', trim: '#4fc4b2', sash: '#6a5cb8', wide: 1, sleeve: '#d5d8f6' })), named('자색 궁중복', topRobe({ main: '#7a3f9a', inner: '#f0dcc0', trim: '#e0a43a', sash: '#c23a5a', wide: 1, sleeve: '#8c4fae' })), named('연꽃 무복', topRobe({ main: '#f4b7c4', inner: '#ffffff', trim: '#c8405c', sash: '#2f8f80', sleeve: '#fbe0e0', cuff: '#c8405c' }))],
    shoulder: [named('옥빛 비단 표', shoulderShawl('#7adccc', '#e8fff4')), named('붉은 비단 표', shoulderShawl('#d8485c', '#ffd25c')), named('장식 없음', shoulderNone)],
    bottom: [named('옥빛 주름치마', bottomSkirt({ main: '#dfe2fa', under: '#7f8fdc', trim: '#4fc4b2', leg: '#e8e0f0', slit: 1 })), named('자색 주름치마', bottomSkirt({ main: '#8c4fae', under: '#e6c46a', trim: '#e0a43a', leg: '#e8d8e8' })), named('연꽃 치마', bottomSkirt({ main: '#f4a8b8', under: '#3fa392', trim: '#c8405c', leg: '#fff0ea', slit: 1 }))],
    shoes: [named('옥빛 당혜', shoe('#4fb8a8', '#e8fff4', .2)), named('금동 신발', shoe('#d9962e', '#fff4b4', .4, 1)), named('백비단 신', shoe('#e8e4f4', '#c8405c', .22))],
    back: [named('장식 없음', { layers: {} }), named('봉황 꼬리깃', backWings({ main: '#3fb8a6', tip: '#e8504a' })), named('백제 비단 망토', backCape({ main: '#4a5cb8', trim: '#8ce6cc', len: 8.6 }))],
    weapon: [named('옥 장식 부채', fan({ leaf: '#e8ecff', rim: '#3fb8a6', rib: '#8a78c8', tassel: '#3fb8a6' })), named('금동 봉황선', fan({ leaf: '#e4b04a', rim: '#c2342e', rib: '#6b2c14', tassel: '#c2342e' })), named('백우선', fan({ leaf: '#f4f6ff', rim: '#7f8fdc', rib: '#8a78c8', tassel: '#5f55a8', feather: 1 }))],
  },
  yuha: {
    hair: [named('높이 묶은 머리', hairTail(HAIR.ink, '#d9962e')), named('낮게 묶은 갈색 머리', hairTail(HAIR.brown, '#2c4a9a', 1)), named('푸른 밤 머리', hairTail(HAIR.navy, '#ffd25c'))],
    crown: [named('황금 이마띠', crownBand('#d9962e')), named('신라 금관', crownSilla()), named('화랑 깃관', crownFeather('#26407c', '#ffd25c'))],
    top: [named('황금 화랑복', topRobe({ main: '#2b3f7c', inner: '#f4ead0', trim: '#e0a43a', sash: '#c8842a', sleeve: '#e6b04a', cuff: '#2b3f7c' })), named('천마 백색 융복', topRobe({ main: '#f2ead6', inner: '#b8323c', trim: '#b8323c', sash: '#e0a43a', sleeve: '#fbf6e6', cuff: '#b8323c' })), named('금빛 비늘갑옷', topLamellar({ plate: '#c98e34', cloth: '#26407c', lace: '#7a3e14', cuff: '#c98e34' }))],
    shoulder: [named('금빛 어깨 보호대', shoulderPlate('#e0a43a', '#fff4b4')), named('남색 어깨 보호대', shoulderPlate('#2f4a90')), named('장식 없음', shoulderNone)],
    bottom: [named('남금 전투 자락', bottomCoat({ pants: '#26356a', main: '#e0a43a', trim: '#fff0b0' })), named('백색 융복 자락', bottomCoat({ pants: '#f0e8d4', main: '#f6f0dc', trim: '#b8323c' })), named('금빛 갑옷치마', bottomTasset({ pants: '#26356a', plate: '#c98e34', lace: '#7a3e14' }))],
    shoes: [named('갈색 가죽화', shoe('#7a4a2a', GOLD, .72)), named('백색 목화', shoe('#ece2ca', '#b8323c', .7)), named('금동 못신', shoe('#d9962e', '#fff4b4', .5, 1))],
    back: [named('화랑 화살통', backQuiver({ main: '#6b3a22', fletch: '#ffd25c', ribbon: '#e6b04a' })), named('천마 화살통', backQuiver({ main: '#f0e8d4', fletch: '#d8443c', ribbon: '#d8443c' })), named('남색 망토', backCape({ main: '#2b3f8c', trim: '#ffd25c', len: 8.4 }))],
    weapon: [named('황금 각궁', bow({ limb: '#d9962e', tip: '#8a4a1c', str: '#fff4d0', gem: '#d8443c' })), named('곱은옥 신궁', bow({ limb: '#e8e4d8', tip: '#d9962e', str: '#c8fff0', gem: '#3fb8a6' })), named('별빛 흑궁', bow({ limb: '#34407c', tip: '#ffd25c', str: '#d0dcff', gem: '#8ab4ff' }))],
  },
};
/* 세트 이름과 구성 (슬롯 순서대로) */
const SETS = {
  gangmu: [['북방의 맹호', [0, 0, 0, 0, 0, 0, 0, 0]], ['철기 개마무사', [0, 1, 1, 1, 1, 1, 1, 2]], ['무용총 사냥꾼', [1, 2, 2, 2, 2, 2, 2, 1]]],
  seorin: [['백록의 계승자', [0, 0, 0, 0, 0, 0, 0, 0]], ['사비 궁중 예복', [0, 1, 1, 1, 1, 1, 1, 1]], ['연꽃 무희', [2, 2, 2, 2, 2, 2, 0, 2]]],
  yuha: [['황금빛 화랑', [0, 0, 0, 0, 0, 0, 0, 0]], ['천마총의 후예', [1, 1, 1, 2, 1, 1, 1, 1]], ['금갑 별지기', [2, 2, 2, 1, 2, 2, 2, 2]]],
};
const costumeOf = (char, i) => Object.fromEntries(SLOTS.map(([s], k) => [s, SETS[char][i][1][k]]));
