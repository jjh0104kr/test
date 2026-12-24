'use strict';
/* =====================================================================
   연화동자 (신라의 작은 연꽃 수호자)
   신라의 연꽃무늬와 불교 조형미술에서 분위기를 빌린 창작 인물이다.
   실제 전승에 나오는 이름이 아니며, 기술은 모두 게임의 창작이다.
   ===================================================================== */
const YH = {
  pad: { max: 4, life: 10, r: 40, ry: 19, dmg: 22, root: .45 },                       // 심어 둔 연꽃
  split: { plus: 5, dmg: 9, vy: 95 }, hop: { dmg: 30, r: 48, ry: 22 },              // 꽃잎 갈라짐, 연화보 착지
  pond: { every: .8, dmg: 7, grow: .12, take: 240, fold: 50, each: 10, wait: .45 },  // 연화진: 간격 피해, 연꽃 하나마다 커지는 비율, 오므리기
  max: 5, keep: 8, fade: 1.6, bloom: 11, after: 2, root: 1.1, slow: .6, pull: 38, field: 4.6, rx: 86, ry: 27, bigX: 112, bigY: 36, bud: .42, aim: 250 };
PAL.lotus = ['#fffaf6', '#ffc8da', '#f07ca4', '#a83c6c'];
const LOTP = ['#8c3460', '#cc6890', '#f4a0bc', '#ffd4e0', '#fffafa'], LOTG = ['#7a4414', '#c07c20', '#f0b83c', '#ffe48a', '#fffbe0'], MILK = ['#9c8890', '#cfc0c0', '#f2e8e0', '#fffaf2', '#ffffff'], LEAF = ['#1c4a34', '#2f7448', '#58a45c', '#94cc80', '#d8f0b4'], MOKW = ['#3a1a10', '#6e3820', '#a8603a', '#d8925c', '#ffcc94'];

/* ---------- 골격과 얼굴: 키는 작지만 머리는 다른 무장과 같은 크기다 ---------- */
BODY.yeonhwa = { m: 0, flat: 1, sw: 6.4, tl: 23.6, hipw: 4.4, kx: 1.12, ky: .88, ua: 13, fa: 12.6, aw: 1.08, hd: 1, th: 18, sn: 17, lw: 1.22, hs: 1.06, fs: .96, nk: -2, nf: 0, nw: .96, sl: .9, hw: 11, up: 8, face: 'bud', iris: '#8a4a2a', skin: ['#94605a', '#d49a84', '#fad4b8', '#ffeada', '#fffcf4'] };

/* ---------- 연꽃 그림 ---------- */
const lotPetal = (P, x, y, deg, L, W, r, sh) => { P.F = frame(x, y, deg); P.part(.45).blob([0, 1, W * .8, -L * .3, W * .82, -L * .68, 0, -L, -W * .82, -L * .68, -W * .8, -L * .3], r, (a, b) => (sh ?? .6) - b / L * .3 - .12); P.F = null; };
/* 옆에서 본 연꽃. o는 0(봉오리)~1(활짝) */
function lotusSide(P, x, y, r, o, pal = LOTP, core = LOTG) { const c = ramp(pal), A = 14 + o * 66; for (const [n, k, L, s] of [[5, 1.1, .96, .5], [4, .78, 1, .62], [3, .4, .92, .74]]) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = u * A * k; lotPetal(P, x + u * r * .16, y, a, r * L * (1 - Math.abs(u) * .12 * o), r * .3, c, s - Math.abs(u) * .1); } if (o > .6) { P.part(.4).disc(x, y - r * .34, r * .2, ramp(core), .1); } P.part(.4).blob([x - r * .3, y, x, y - r * .14, x + r * .3, y, x, y + r * .12], ramp(LEAF)); }
/* 위나 앞에서 본 연꽃 */
function lotusTop(P, x, y, r, pal = LOTP, spin = 0, core = LOTG) { const c = ramp(pal); for (const [n, R, w, o, s] of [[10, 1, .25, 0, .42], [10, .8, .22, 18, .56], [7, .56, .19, 6, .74]]) for (let i = 0; i < n; i++) lotPetal(P, x, y, i * 360 / n + o + spin, r * R, r * w, c, s); P.part(.4).disc(x, y, r * .2, ramp(core), .1); P.decal(() => { for (let i = 0; i < 6; i++) P.dot(x + Math.cos(i * TAU / 6) * r * .1, y + Math.sin(i * TAU / 6) * r * .1, 1, 1, ramp(core)[1]); }); }
const lotSide = (r, o, gold) => { o = Math.round(clamp(o) * 7); return paintSprite(`lts.${r}.${o}.${+!!gold}`, r * 2.6 | 0, r * 1.5 | 0, 1, r * 1.3, r * 1.25, P => lotusSide(P, 0, 0, r, o / 7, gold ? LOTG : LOTP, gold ? LOTP : LOTG), C(gold ? '#7a4414' : '#7a2850')); };
const lotTop = (r, f, gold) => { f = ((f | 0) % 6 + 6) % 6; return paintSprite(`ltt.${r}.${f}.${+!!gold}`, r * 2 + 6, r * 2 + 6, 1, r + 3, r + 3, P => lotusTop(P, 0, 0, r, gold ? LOTG : LOTP, f * 6, gold ? LOTP : LOTG), C(gold ? '#a8641c' : '#8c3460')); };
const stamp = (g, s, x, y, k = 1, sq = 1) => g.drawImage(s, Math.round(x - s.ox * k), Math.round(y - s.oy * k * sq), Math.round(s.width * k), Math.round(s.height * k * sq));

/* ---------- 의상 ---------- */
/* 동자 머리: twin 쌍상투, tuft 꼭지 하나, bob 동글 단발 */
const hairChild = ({ r, band, kind = 'twin' }) => ({
  chains: { rb: { at: R => fpt(R.H, -9, -21), n: 5, len: 3.8, rest: 128, curl: -4, st: .06, light: 1.4 }, lk: { at: R => fpt(R.H, -5.4, -7), n: 3, len: 3, rest: 100, st: .2 } },
  layers: {
    hairBack(P, R) { if (kind !== 'tuft') P.part(.4).rope(down(R, 'rb'), 1.1, 1.6, ramp(band)); P.F = R.H; if (kind === 'twin') P.part(.5).disc(8.4, -25, 4.4, r, -.08); if (kind === 'bob') P.part(.5).blob([-10, -18, -11.4, -8, -8.6, -1.6, -2, -1.4, -1, -12], r, .34); P.F = null; if (kind === 'twin') P.part(.4).rope(down(R, 'lk'), 2.6, 1, r); },
    hairFront(P, R) {
      P.F = R.H; if (kind === 'tuft') { P.part(0).blob([-9.6, -10, -10, -17, -6.4, -22.6, 2, -24.6, 8.6, -22, 11.4, -17, 6, -20, -1, -20.4, -5.4, -16, -6.4, -9], r, (x, y) => .5 + x * .02); P.part(.5).blob([-1.4, -23.6, -3.4, -28, .4, -32, 4.4, -29.4, 4, -24], r); P.part(.4).poly([-2, -25.6, 4.6, -26, 4.4, -23.8, -1.8, -23.2], ramp(band)); return; }
      hairCap(P, R, r, kind === 'bob' ? [[-7.4, -18, 4, -21.6, 3, -13.6, -5.4, -11.4], [2, -21.6, 12, -18.4, 11.6, -13.4, 2.6, -13.6], [-10, -16, -4.4, -17, -4.4, -4.6, -8, -3]] : [[-6.6, -17, 0, -20.6, -2.4, -13.4, -5, -9.6], [-1.6, -21, 5, -21.6, 1.8, -14.6], [4, -21.6, 11.8, -18, 10.4, -13.4, 7, -16.4]]); P.F = R.H;
      if (kind === 'twin') { P.part(.5).disc(-6.4, -26, 5, r, .02); P.part(.4).poly([-9.6, -23.6, -3.4, -24.4, -2.8, -21.8, -8.8, -20.6], ramp(band)); }
    },
  },
});
/* 연꽃 봉오리 꽂이, 금 연꽃 보관, 연잎 모자 */
const crownBud = (pal, leaf = LEAF) => ({ layers: { crown(P, R) { P.F = R.H; P.part(.4).poly([-8.4, -21, -15, -20.4, -14, -16.4, -9, -16.6], ramp(leaf), .6); P.F = null; const F = R.H, q = (x, y, a, L, W, s) => { const p = fpt(F, x, y); lotPetal(P, p[0], p[1], F.a + a, L * F.kx, W * F.kx, ramp(pal), s); }; q(-8, -19.4, -52, 8.4, 3, .5); q(-8, -19.4, 30, 8.4, 3, .55); q(-8, -19.4, -12, 10, 3.3, .72); P.F = R.H; P.part(.35).disc(-8, -18.8, 1.9, ramp(GOLD)); } } });
const crownLotus = (pal, gem, k = 1) => ({ layers: { crown(P, R) { const F = R.H; for (const [x, a, L, s] of [[-6.6, -38, 8.6, .45], [9, 38, 8.6, .55], [-2.6, -18, 11, .58], [5.4, 20, 11, .64], [1.4, 0, 13.4, .74]]) { const p = fpt(F, x, -19.4); lotPetal(P, p[0], p[1], F.a + a, L * k * F.kx, 3.3 * F.kx, ramp(pal), s); } P.F = R.H; P.part(.5).poly([-9.8, -17.4, 1, -20.6, 11.4, -17.8, 11.2, -15, 1, -17.8, -9.6, -14.2], ramp(GOLD)); P.part(.35).disc(1.6, -19, 1.8, ramp(gem), .1); } } });
const crownLeafHat = (c = LEAF, dew = '#ffffff') => ({ layers: { crown(P, R) { P.F = R.H; const r = ramp(c), w = Math.sin(R.t * 2) * .6; P.part(.6).blob([-15, -16 + w, -12, -22, -4, -27.6, 4, -28, 12, -23, 16.4, -16.6 - w, 11.6, -17.6, 7, -15.4, 2, -18, -4, -15.2, -9, -17.6], r, (x, y) => .62 - (y + 21) * .03); P.decal(() => { for (const [x, y] of [[-12, -18], [-6, -16.6], [1.6, -18.6], [8, -17], [13.6, -18]]) P.seg(1, -27, x, y, r[1]); }); P.part(.4).rope([[1, -27.4], [2, -31], [5, -32.6]], 1.3, .8, r); P.part(0).disc(7, -22, 1.2, C(dew)); } } });
/* 아이 몸에 맞게 끈을 짧게 줄인다 */
const snip = (it, k = .5) => ({ ...it, chains: Object.fromEntries(Object.entries(it.chains || {}).map(([n, c]) => [n, { ...c, len: c.len * k }])) });
/* 저고리 위에 비스듬히 두른 작은 가사 */
const topKasa = (robe, c, line) => plus(robe, { belt(P, R) { P.F = R.T; const t = R.B.tl, r = ramp(c); P.part(.5).poly([-7.4, -t + 1, -2.6, -t - 1, 7.4, -9, 7.6, 1, 2, 2, -7.6, -t + 9], r, (x, y) => .74 - (y + t) * .012); P.decal(() => { const q = ramp(line)[2]; P.seg(-7.2, -t + 6, 5.4, 1.4, q); P.seg(-4.6, -t + .4, 7.2, -5, q); for (const u of [.2, .48, .76]) { const x = lerp(-6.4, 6, u), y = lerp(-t + 3, -2.4, u); P.seg(x - 2.6, y + 3, x + 2.4, y - 3.4, q); } }); P.part(.35).disc(-4.6, -t + 4, 1.9, ramp(GOLD)); } });
/* 굵은 나무 염주 */
const neckMala = (c, gem) => ({ layers: { belt(P, R) { P.F = R.T; const y = -R.B.tl; P.part(.35); for (let i = 0; i < 9; i++) { const u = i / 8; P.disc(lerp(-5.4, 6, u), y + 2 + Math.sin(u * Math.PI) * 11, 1.9, ramp(i === 4 ? gem : c), i & 1 ? .08 : -.04); } P.part(.4).disc(.4, y + 15.4, 2.3, ramp(gem), .1).seg(.4, y + 17, .4, y + 21, ramp(gem)[2]); } } });
/* 연꽃잎 어깨 덮개 */
const capelet = (c, trim) => ({ layers: { neck(P, R) { P.F = R.T; const y = -R.B.tl, r = ramp(c); for (const [x, a, L, s] of [[-7.6, 38, 12, .5], [8, -38, 12, .42], [-3.6, 16, 13, .62], [4.4, -18, 13, .56], [.4, -2, 13.4, .74]]) { const p = fpt(R.T, x, y + 1); lotPetal(P, p[0], p[1], R.T.a + 180 + a, L, 4.6, r, s); } P.F = R.T; P.part(.4).poly([-6.4, y - 1, 6.6, y - 1.4, 6.2, y + 2, -6, y + 2.4], ramp(trim)); P.part(.35).disc(.6, y + 1, 1.8, ramp(GOLD)); } } });
/* 뒤에 지는 것: 꽃잎 끈, 연잎 우산, 작은 금 광배 */
const backLeaf = (c = LEAF) => ({ layers: { back(P, R) { const s = Math.sin(R.t * 1.8) * 2; P.F = frame(...fpt(R.T, -8, -14), R.p.ln * .6 - 24 + s); const r = ramp(c); P.part(.45).limb(4, 14, -1, -24, 1.3, 1.1, r); P.part(.6).blob([-17, -22, -12, -30, 0, -34, 11, -31, 15, -23, 8, -25, 0, -22, -8, -25], r, (x, y) => .7 - (y + 28) * .03); P.decal(() => { for (const x of [-12, -5, 3, 10]) P.seg(-1, -33, x, -24, r[1]); }); P.F = null; } } });
const backNimbus = (pal, gem) => ({ layers: { back(P, R) { const p = fpt(R.H, 0, -12), r = ramp(pal), k = R.B.hs; for (let i = 0; i < 12; i++) lotPetal(P, p[0], p[1], i * 30, 20.6 * k, 5 * k, r, i & 1 ? .46 : .62); P.part(.5).disc(p[0], p[1], 15 * k, r, -.12); P.part(.35); for (let i = 0; i < 12; i++) { const a = (i * 30 + 15) * RAD; P.disc(p[0] + Math.cos(a) * 15.4 * k, p[1] + Math.sin(a) * 15.4 * k, 1.3 * k, ramp(gem)); } } } });
/* 무기: 가까운 손의 연꽃 방망이로 먼 손의 목탁을 두드린다 */
const lotusStaff = ({ wood = MOKW, rod = GOLD, pal = LOTP, tassel = LOTP, deco, bare }) => ({
  chains: { tz: { at: R => fpt(R.WN, -5, 0), n: 5, len: 3.4, rest: 96, st: .06, light: 1.4 }, ty: { at: R => [R.hF[0] + 1, R.hF[1] + 5], n: 5, len: 3.4, rest: 90, st: .06, light: 1.3 } },
  layers: {
    weaponFar(P, R) { const [x, y] = R.hF, r = ramp(wood); P.part(.4).rope(down(R, 'ty'), .8, 1.4, ramp(tassel)); P.F = frame(x + 1.4, y - 3, R.p.ln * .4); P.part(.45).limb(-3, 3, -5, 7, 1.9, 2.1, r); P.part(.6).blob([-6.6, 1, -5.4, -5.4, 0, -8, 5.8, -5.6, 7, .6, 3.4, 4.6, -2.6, 4.8], r, (a, b) => .74 - (b + 2) * .05 + a * .01); P.decal(() => { P.poly([-1.6, 1.4, 7, .2, 6.8, 2, -1.4, 3], r[0]); P.disc(-1.6, 2.2, 1.2, r[0]); P.rope([[-3.8, -3.4], [-1.4, -5.6], [1.6, -5.2]], .6, .5, r[4]); }); P.F = null; },
    weaponNear(P, R) { P.part(.4).rope(down(R, 'tz'), .8, 1.5, ramp(tassel)); P.F = R.WN; P.part(.5).limb(-6, 0, 16, 0, 1.5, 1.3, ramp(rod)); P.part(.35).disc(-6.4, 0, 1.9, ramp(rod)).disc(5, 0, 1.9, ramp(rod)); if (bare) return; P.F = null; const F = R.WN; for (const [a, L, W, s] of [[-58, 8.4, 3, .46], [58, 8.4, 3, .5], [-28, 10, 3.2, .58], [30, 10, 3.2, .62], [0, 11, 3.4, .76]]) { const p = fpt(F, 15.4, 0); lotPetal(P, p[0], p[1], F.a + 90 + a, L, W, ramp(pal), s); } P.F = R.WN; P.part(.35).disc(15.6, 0, 2, ramp(GOLD), .1); if (deco) { P.F = null; deco(P, R); } },
  },
});
const onStaff = (P, R, x, y, fn) => { P.F = R.WN; fn(P, x, y); P.F = null; };

PARTS.yeonhwa = {
  hair: [named('연분홍 끈 쌍상투', hairChild({ r: HAIR.brown, band: LOTP })), named('꼭지 하나 남긴 머리', hairChild({ r: HAIR.ink, band: GOLD, kind: 'tuft' })), named('동글 단발', hairChild({ r: HAIR.chest, band: LEAF, kind: 'bob' }))],
  crown: [named('연꽃 봉오리 꽂이', crownBud(LOTP)), named('금 연꽃 보관', crownLotus(LOTG, LOTP)), named('연잎 모자', crownLeafHat())],
  top: [named('흰 저고리와 분홍 가사', topKasa(snip(topRobe({ main: MILK, inner: '#fff4ea', trim: GOLD, sash: LOTP, sleeve: MILK, cuff: GOLD }), .42), LOTP, GOLD)), named('금빛 장삼', snip(topRobe({ main: ['#8a5a20', '#c89038', '#f0c868', '#ffe8a8', '#fffbe0'], inner: '#ffffff', trim: LOTP, sash: LOTP, wide: 1 }), .6)), named('연잎빛 누비 저고리', topKasa(snip(topRobe({ main: LEAF, inner: '#fffaf0', trim: GOLD, sash: MILK, sleeve: LEAF, cuff: MILK }), .42), MILK, LEAF))],
  shoulder: [named('금구슬 목걸이', neckBeads({ c: GOLD, gem: LOTP })), named('연꽃잎 어깨 덮개', capelet(LOTP, GOLD)), named('굵은 나무 염주', neckMala(MOKW, JADE))],
  bottom: [named('연꽃무늬 솜바지', hemBits(bottomBaggy({ pants: MILK, main: LOTP, trim: GOLD, cuff: GOLD }), (P, x, y, r) => { P.part(0).disc(x, y, r, ramp(LOTG)[3]); }, [[.2, .6, 1.4], [.5, .74, 1.4], [.8, .6, 1.4]])), named('분홍 솜바지', bottomBaggy({ pants: LOTP, main: ['#8a5a20', '#c89038', '#f0c868', '#ffe8a8', '#fffbe0'], trim: MILK, cuff: MILK })), named('흙빛 솜바지', bottomBaggy({ pants: ['#5c4638', '#8c6c54', '#c0a080', '#e4ccac', '#fff4dc'], main: LEAF, trim: MILK, cuff: MILK }))],
  shoes: [named('분홍 꽃신', shoe(LOTP, GOLD, .2)), named('금빛 꽃신', shoe(['#5a3010', '#94561c', '#c88830', '#f0bc58', '#ffecb0'], LOTP, .22)), named('흰 버선과 짚신', shoe(['#8a6c48', '#b09060', '#d8bc88', '#f4e0b4', '#ffffff'], MILK, .36))],
  back: [named('꽃잎 리본 띠', snip(backSash({ c: LOTP, trim: GOLD, big: 1 }), .5)), named('작은 금 광배', backNimbus(LOTG, LOTP)), named('연잎 우산', backLeaf())],
  weapon: [named('목탁과 분홍 연꽃 방망이', lotusStaff({})), named('붉은 칠 목탁과 금련', lotusStaff({ wood: ['#4a0c14', '#8c1c24', '#c83a34', '#f07a58', '#ffc8a0'], pal: LOTG, tassel: '#c8364a' })), named('비취 목탁과 백련', lotusStaff({ wood: JADE, rod: SILV, pal: MILK, tassel: JADE }))],
};
SETS.yeonhwa = [['작은 연꽃 수호자', [0, 0, 0, 0, 0, 0, 0, 0]], ['금빛 법당의 동자', [1, 1, 1, 1, 1, 1, 1, 1]], ['비 오는 연못의 동자', [2, 2, 2, 2, 2, 2, 2, 2]]];
FESTA.yeonhwa = [
  ['눈사람을 만든 동자', [named('빨간 끈 쌍상투', hairChild({ r: HAIR.chest, band: XRED })), named('아기 순록 뿔', crownAntler({})), named('산타 솜옷', topSanta({ main: XRED })), named('줄무늬 목도리', shoulderScarf(PINE, SNOW)), named('털단 솜바지', hemFur(bottomBaggy({ pants: SNOW, main: XRED, trim: SNOW, cuff: XRED }), SNOW, .95)), named('방울 솜신', shoeElf(XRED, SNOW)), named('제 몸보다 큰 선물', backSack({ c: PINE, tie: XRED, gifts: [[-5, -20, 5, XRED, GOLD], [5, -22, 4.4, SNOW, PINE]] })), named('눈송이 방망이와 호두', lotusStaff({ wood: WALNUT, rod: XRED, pal: ICE, tassel: XRED, deco: (P, R) => onStaff(P, R, 22, 0, (Q, x, y) => { Q.part(0); flake(Q, x, y, 5, '#ffffff'); }) }))]],
  ['꽃비를 줍는 동자', [named('벚꽃빛 쌍상투', hairChild({ r: HAIR.pink, band: '#ffffff' })), named('벚꽃 화관', crownBlossom({ band: ['#5c8c60', '#7cb080', '#a4d09c', '#ccecc0', '#f0ffe8'], n: 5 })), named('꽃비 저고리', chestBloom(snip(topRobe({ main: CREAM, inner: '#ffd0e0', trim: SAK, sash: '#7cb884', sleeve: SAK, cuff: '#ffffff' }), .42))), named('꽃잎 어깨', shoulderPetal()), named('꽃비 솜바지', hemBloom(bottomBaggy({ pants: SAK, main: CREAM, trim: SAK, cuff: '#7cb884' }), [[.18, .7, 2.8], [.5, .86, 2.8], [.84, .68, 2.8]])), named('꽃 핀 꽃신', shoeBloom(SAK, '#ffffff', .2)), named('등에 진 꽃가지', backBough()), named('벚꽃 방망이와 분홍 목탁', lotusStaff({ wood: ['#7c3452', '#b85a84', '#e894b0', '#ffc4d4', '#fff0f4'], rod: BARK, pal: SAK, tassel: '#7cb884', deco: (P, R) => onStaff(P, R, 20, 0, (Q, x, y) => bloom(Q, x, y, 5)) }))]],
];

/* ---------- 정보와 동작 ---------- */
CHARS.yeonhwa = {
  name: '연화동자', nation: '신라', title: '신라의 작은 연꽃 수호자', job: '법사', weapon: '목탁과 연꽃 법구', color: '#f08aac', light: '#ffe8a0', pal: 'lotus',
  hp: 1050, zs: .82, spd: 204, def: 1.06, dash: [600, .24, 3.5], stats: { 공격: 3, 방어: 2, 속도: 3, 사거리: 4 }, far: 165, zd: '25, 25, 42',
  style: '연꽃을 심어 두고 다른 기술로 한꺼번에 피운다.', line: '연못에 발 담글래요? 금방은 못 나가요!', win: '헤헤, 꽃이 다 피었네. 이제 가도 돼요.', bio: '연못가에서 목탁을 두드리며 노는 장난꾸러기. 두드릴 때마다 꽃잎이 날아오르고, 다섯 장이 모이면 발밑에 연꽃이 핀다.',
};
ORDER.push('yeonhwa');
IDLE.yeonhwa = { hy: 1, ln: 2, hd: 4, nx: 7, ny: 14, fx: 21, fy: 15, ax: -7, bx: 8, w: -46 };
GAIT.yeonhwa = { S: 11, up: 9, bob: 4.2, ln: 3, arm: 4, idle(t, T, k) { const b = Math.sin(T * 3), j = Math.max(0, Math.sin(T * .8)) ** 14; t.hy += (Math.abs(b) * 1.8 - .9 - j * 5) * k; t.by -= j * 7 * k; t.hd += Math.sin(T * 1.5) * 5 * k; t.w += Math.sin(T * 6) * 7 * k; t.ny += Math.max(0, Math.sin(T * 6)) * 2.4 * k; } };
RUN.yeonhwa = { ln: 15, hd: -8, hy: 0, hx: 3, nx: -9, ny: 12, w: -110, fx: 19, fy: 8, S: 17, up: 17, swingF: 7, swingN: 9 };
ANIM.yeonhwa = {
  dash: [[0, { ln: 8, hy: 3, nx: -20, ny: -2, w: -160, fx: 24, fy: -4, ax: -10, ay: -9, bx: 5, by: -13, hd: 2 }], [.24, { ln: 5, hy: 0, nx: -21, ny: -7, w: -170, fx: 25, fy: -9, ax: -11, ay: -7, bx: 5, by: -15, hd: 4 }]],
  bdash: [[0, { ln: -6, hy: 3, nx: -14, ny: 2, w: -120, fx: 24, fy: -4, ax: 2, ay: -10, bx: 13, by: -12, hd: 4 }], [.24, { ln: -4, hy: 0, nx: -16, ny: -3, w: -130, fx: 25, fy: -9, ax: 2, ay: -12, bx: 12, by: -10, hd: 6 }]],
  jump: [[0, { hy: 8, ln: 4 }], [.09, { hy: -5, ln: 0, ax: -8, ay: -11, bx: 7, by: -15, nx: -18, ny: -6, w: -140, fx: 23, fy: -8, hd: -5 }], [.6, { ln: 0, ax: -8, ay: -8, bx: 7, by: -11, nx: -19, ny: -10, w: -130, fx: 23, fy: -12 }]],
  jz: [[0, { nx: 0, ny: -22, w: -120, fx: 22, fy: 4, ln: -8, ax: -9, ay: -12, bx: 7, by: -16 }], [.1, { nx: 0, ny: -24, w: -130, fx: 22, fy: 4, ln: -10, ax: -9, ay: -12, bx: 7, by: -16 }], [.15, { nx: 21, ny: 10, w: 52, fx: 23, fy: 12, ln: 16, ax: -12, ay: -9, bx: 8, by: -18 }, 'out'], [.6, { nx: 20, ny: 12, w: 56, fx: 22, fy: 14, ln: 12, ax: -10, ay: -8, bx: 8, by: -14 }]],
  z1: [[0, { nx: 0, ny: 2, w: -92, fx: 22, fy: 12 }], [.09, { nx: -5, ny: -5, w: -120, fx: 21, fy: 13, ln: -4, hd: 6 }], [.14, { nx: 14, ny: 8, w: 8, fx: 24, fy: 10, ln: 8, hx: 3, bx: 11, hy: 4 }, 'out'], [.34, { nx: 11, ny: 10, w: -16, fx: 23, fy: 12, ln: 5, hx: 1 }]],
  z2: [[0, { nx: 9, ny: 10, w: -20, fx: 23, fy: 12 }], [.08, { nx: 1, ny: 0, w: -100, fx: 21, fy: 15, by: -6, ln: -2 }], [.135, { nx: 15, ny: 11, w: 18, fx: 25, fy: 12, ln: 9, hx: 4, bx: 12, hy: 3 }, 'out'], [.34, { nx: 11, ny: 12, w: -8, fx: 23, fy: 13, ln: 5, hx: 2 }]],
  z3: [[0, { nx: -8, ny: 2, w: -120, fx: 18, fy: 8, hy: 5 }], [.17, { nx: -16, ny: -14, w: -160, fx: 22, fy: -4, ln: -11, hy: -4, by: -13, hd: -3 }], [.24, { nx: 24, ny: 1, w: 4, fx: 14, fy: 20, ln: 15, hx: 7, hy: 5, bx: 17, ax: -10 }, 'out'], [.55, { nx: 21, ny: 5, w: -8, fx: 14, fy: 20, ln: 9, hx: 4, bx: 12 }]],
  a: [[0, { nx: 3, ny: 0, w: -90, fx: 20, fy: 6, hy: 5 }], [.14, { nx: -2, ny: -18, w: -100, fx: 18, fy: -10, ln: -6, hy: -2, by: -8, hd: -6 }], [.22, { nx: 17, ny: 14, w: 58, fx: 23, fy: 18, ln: 14, hy: 9, hx: 3, bx: 13, ax: -10, hd: 4 }, 'out'], [.55, { nx: 16, ny: 14, w: 52, fx: 22, fy: 18, ln: 11, hy: 7, bx: 12, ax: -9, hd: 4 }]],
  s: [[0, { nx: -8, ny: 14, w: -120, fx: 14, fy: 14, hy: 10, ln: 8 }], [.05, { nx: -19, ny: -8, w: -160, fx: 23, fy: -10, hy: -3, ln: 6, ax: -11, ay: -14, bx: 8, by: -17, hd: -4 }, 'out'], [.3, { nx: -18, ny: -4, w: -150, fx: 23, fy: -6, hy: 0, ln: 4, ax: -9, ay: -9, bx: 7, by: -11 }], [.42, {}]],
  d: [[0, { nx: 2, ny: -4, w: -90, fx: 16, fy: 0, hy: 4 }], [.16, { nx: -7, ny: -20, w: -80, fx: 18, fy: -18, ln: -5, hy: -4, by: -9, ay: -4, hd: -8 }], [.28, { nx: -19, ny: 6, w: 150, fx: 25, fy: 6, ln: 4, hy: 9, ax: -13, bx: 13, hd: 5 }, 'out'], [.6, { nx: -17, ny: 8, w: 142, fx: 24, fy: 8, ln: 3, hy: 7, ax: -12, bx: 12, hd: 4 }]],
  f: [[0, { nx: 6, ny: 10, w: -70, fx: 16, fy: 10, hy: 4 }], [.35, { nx: 9, ny: -1, w: -90, fx: 15, fy: 1, ln: 0, hd: 10, hy: -8, ax: 5, ay: -11, bx: -3, by: -11 }, 'back'], [1, { nx: 9, ny: -2, w: -90, fx: 15, fy: 0, hd: 11, hy: -10, ax: 5, ay: -13, bx: -3, by: -13 }], [1.15, { nx: -20, ny: -14, w: -130, fx: 24, fy: -14, ln: -5, hd: -9, hy: -10, ax: -6, ay: -12, bx: 5, by: -15 }, 'out'], [2.2, { nx: -21, ny: -19, w: -140, fx: 25, fy: -19, ln: -6, hd: -10, hy: -13, ax: -6, ay: -15, bx: 5, by: -18 }], [2.32, { nx: 20, ny: 14, w: 50, fx: 24, fy: 14, ln: 15, hy: 8, hx: 4, bx: 14, ax: -11 }, 'out'], [3, { nx: 14, ny: 14, w: 0, fx: 22, fy: 14, ln: 8, hy: 4, bx: 10 }]],
  win: [[0, { nx: 4, ny: 2, w: -80, hy: 7 }], [.2, { nx: -17, ny: -20, w: -110, fx: 23, fy: -20, hy: -8, ax: -8, ay: -14, bx: 8, by: -14, hd: -6 }, 'out'], [.45, { nx: -16, ny: -16, w: -110, fx: 22, fy: -16, hy: 7 }], [.65, { nx: -17, ny: -20, w: -110, fx: 23, fy: -20, hy: -8, ax: -8, ay: -14, bx: 8, by: -14, hd: 6 }, 'out'], [.9, { nx: 9, ny: 0, w: -88, fx: 15, fy: 2, hd: 12, hy: 4 }], [2.5, { nx: 9, ny: 0, w: -88, fx: 15, fy: 2, hd: 14, hy: 4 }]],
  intro: [[0, { nx: 3, ny: 4, w: -90, fx: 22, fy: 12 }], [.14, { nx: 13, ny: 10, w: 8, fx: 23, fy: 11, hy: 3 }, 'out'], [.3, { nx: 3, ny: 4, w: -90, fx: 22, fy: 12 }], [.44, { nx: 13, ny: 10, w: 8, fx: 23, fy: 11, hy: 3 }, 'out'], [.7, { nx: -14, ny: -12, w: -120, fx: 23, fy: -8, hy: -6, ay: -9, by: -11, hd: -6 }, 'out'], [1.05, {}]],
};

/* ---------- 연화와 만개 ---------- */
function petalUp(f, G, n) {
  f.petalT = YH.keep; if (f.full > 0 || n <= 0) return; const a = f.petal; f.petal = Math.min(YH.max, a + n); if (a === f.petal) return; G.fx.word(f.x, scr(f, 106), f.petal < YH.max ? `연화 ${f.petal}` : '만개!', f.petal < YH.max ? '#ffc8da' : '#ffe07a'); lotRain(G, f.x, scr(f, 40), 6 + f.petal, { v: 60 }); if (f.petal < YH.max) { Sound.play('mok', 1 + f.petal * .06); return; }
  f.full = YH.bloom; Sound.play('bell'); Sound.play('chime'); G.fx.ring(f.x, scr(f, 40), 'gold', 8, 84, .4, 1); G.fx.ring(f.x, f.y, 'lotus', 10, 90, .4); G.fx.pillar(f.x, f.y, 20, 130, 'gold', .5); lotRain(G, f.x, scr(f, 40), 34, { v: 150, up: 60, gold: 1, life: 1.3 });
}
/* 만개를 써서 기술을 강화한다. 한 번에 모두 사라진다 */
const spend = (f, G) => { if (!(f.full > 0)) return 0; f.full = 0; f.petal = 0; Sound.play('bell'); G.fx.word(f.x, scr(f, 116), '만개 발동', '#ffe07a'); G.fx.ring(f.x, scr(f, 40), 'gold', 60, 10, .3, 1); return 1; };
function lotRain(G, x, y, n, o = {}) {
  const L = Array.from({ length: n }, (_, i) => ({ a: Math.random() * TAU, v: (o.v || 70) * (.3 + Math.random()), p: Math.random() * 9, u: Math.random() * (o.up || 40), c: o.gold && i % 2 ? PAL.gold[1 + (i >> 1) % 2] : PAL.lotus[i % 3], w: (Math.random() - .5) * (o.w || 20), h: (Math.random() - .5) * (o.h || 40) }));
  G.fx.add(o.life || .9, (g, k) => { const t = k * (o.life || .9); g.globalAlpha = clamp((1 - k) * 2.4); for (const q of L) { const e = 1 - Math.exp(-t * 3), s = Math.sin(t * 8 + q.p), px = Math.round(x + q.w + Math.cos(q.a) * q.v * e), py = Math.round(y + q.h + Math.sin(q.a) * q.v * .45 * e - q.u * e + t * t * 44); g.fillStyle = q.c; if (Math.abs(s) > .4) { g.fillRect(px, py, 4, 2); g.fillRect(px + 1, py - 1, 2, 4); } else g.fillRect(px, py, 2, 3); } g.globalAlpha = 1; }, { y: o.y ?? 9999 });
}
const petalShot = (P, k) => { const c = ramp(k ? LOTG : LOTP); lotPetal(P, -9, 0, 90, 20, 6.4, c, .72); lotPetal(P, -8, -3, 66, 11, 4, c, .5); lotPetal(P, -8, 3, 114, 11, 4, c, .46); };
const shotSpr = k => paintSprite('lt.shot.' + k, 34, 26, 1, 17, 13, P => petalShot(P, k), C(k ? '#7a4414' : '#7a2850'));
const orbSpr = (k, gold) => paintSprite(`lt.orb.${k}.${gold}`, 18, 18, 1, 9, 9, P => lotPetal(P, Math.sin(k * 45 * RAD) * -5, Math.cos(k * 45 * RAD) * 5, k * 45, 11, 3.8, ramp(gold ? LOTG : LOTP), .76), C(gold ? '#7a4414' : '#7a2850'));
/* 꽃잎탄. group이 같으면 한 번만 맞는다 */
function shootPetal(G, f, d, o = {}) {
  const s = f.face; G.ents.push({ x: o.at ? o.at[0] : f.x + s * 26, y: o.at ? o.at[1] : f.y, z: 42, vx: s * (o.v || 400), vy: o.vy || 0, life: o.life || .6, owner: f, t: 0, high: 1, upd(dt, G) {
    this.x += this.vx * dt; this.y = clamp(this.y + this.vy * dt, FLOOR.y0 - 6, FLOOR.y1 + 6); if (Math.random() < .5) G.fx.burst(this.x - s * 10, scr(this), 1, o.gold ? 'gold' : 'lotus', 26, { g: 60, life: .4 }); if (o.group && o.group.hit) return void (this.life = Math.min(this.life, .12)); const h0 = G.foe(f).hp;
    if (!o.at && !this.cut && overLotus(f, this.x, this.y)) { this.cut = 1; const S = YH.split, q = {}; d = { ...d, dmg: d.dmg + S.plus }; this.life = Math.max(this.life, .34); Sound.play('chime', 1.3); G.fx.ring(this.x, scr(this), 'lotus', 4, 26, .22, 1); lotRain(G, this.x, scr(this), 8, { v: 80 }); for (const v of [-S.vy, S.vy]) shootPetal(G, f, { dmg: S.dmg, kb: 40, stun: .26, stop: .03 }, { at: [this.x, this.y], v: 390, vy: v, life: .46, group: q, gold: o.gold }); }
    if (G.strikeAt(f, this.x - 14, this.x + 14, this.y, o.dy || 14, 0, 84, { ...d, face: s, high: 1 })) { this.life = 0; if (o.group) o.group.hit = 1; lotRain(G, this.x, scr(this), 8, { v: 90, gold: o.gold }); if (o.on && G.foe(f).hp < h0) o.on(); }
  }, draw(g) { const q = shotSpr(o.gold ? 1 : 0), y = Math.round(scr(this) + Math.sin(this.t * 16) * 2); glow(g, this.x, y, 22, o.gold ? '#ffc23c' : '#f07ca4', .5); g.save(); g.translate(Math.round(this.x), y); g.scale(s, 1); g.globalAlpha = clamp(this.life * 9); g.drawImage(q, -q.ox, -q.oy); g.restore(); } });
}
/* 두드리는 순간의 울림 */
const knock = (G, f, k = 1) => { Sound.play('mok', k); G.fx.ring(f.x + f.face * 20, scr(f, 42), 'gold', 3, 22, .22, 1); };

/* ---------- 이동을 막는 효과 ---------- */
/* 발 묶기: 좌우와 깊이 이동, 대시, 점프만 막는다. 공격은 할 수 있다 */
function rootFoe(f, G, t) { const o = G.foe(f); if (o.state === 'ko' || o.inv > 0) return; const k = o.ease('root'); if (!k) { G.fx.word(o.x, scr(o, 112), '속박 저항', '#fff0a0'); return; } o.root = Math.max(o.root, t * k); G.fx.word(o.x, scr(o, 112), k < 1 ? '속박 (저항)' : '속박', '#ffb8d0'); }
/* 심어 둔 연꽃: 저절로는 때리지 않고 다른 기술이 가져다 쓴다 */
function plant(f, G, x, y) {
  x = clamp(x, FLOOR.x0 + 6, FLOOR.x1 - 6); y = clamp(y, FLOOR.y0 + 2, FLOOR.y1 - 2); const old = f.pads.find(p => p.life > 0 && Math.abs(p.x - x) < 34 && Math.abs(p.y - y) < 14); if (old) { old.life = YH.pad.life; return old; } if (f.pads.length >= YH.pad.max) f.pads.shift().life = 0;
  const p = { x, y, z: .5, life: YH.pad.life, owner: f, t: 0, upd() { }, draw(g) { const t = this.t, u = EASE.out(clamp(t * 4)), a = clamp(this.life * 3) * (this.life < 2 && (t * 8 | 0) & 1 ? .5 : 1), w = Math.sin(t * 2.4 + x) * 1.2; g.globalAlpha = .3 * a; ellFill(g, x, y + 2, 19 * u, 6 * u, '#1c4a34'); g.globalAlpha = .8 * a; ellFill(g, x, y, 17 * u, 5 * u, '#3f8a50'); ellRing(g, x, y, 21 * u, 7 * u, '#ff9cc0', 1, 14, t * .6); glow(g, x, y - 8, 22, '#f07ca4', .4 * a); g.globalAlpha = a; stamp(g, lotSide(16, .45 + Math.sin(t * 2.4) * .12), x, y + 2 - w, u); g.globalAlpha = 1; } };
  f.pads.push(p); G.ents.push(p); return p;
}
const inPond = (f, x, y) => { const p = f.pond; return !!p && p.life > 0 && ((x - p.x) / p.RX) ** 2 + ((y - p.y) / p.RY) ** 2 < 1; };
const overLotus = (f, x, y) => inPond(f, x, y) || f.pads.some(p => p.life > 0 && Math.abs(p.x - x) < 20 && Math.abs(p.y - y) < 17);
/* 연화개를 쓰면 심어 둔 연꽃도 한꺼번에 핀다 */
function wakePads(f, G) {
  const A = YH.pad; f.pads.splice(0).forEach((p, i) => { if (p.life <= 0) return; p.life = YH.bud + .02 + i * .05; G.after(YH.bud + i * .05, () => {
    const o = G.foe(f), h0 = o.hp; Sound.play('jade', 1.1 + i * .08); G.fx.ring(p.x, p.y, 'lotus', 8, A.r + 16, .3); lotRain(G, p.x, p.y - 14, 12, { v: 100, up: 44 }); G.fx.add(.5, (g, k) => { g.globalAlpha = clamp((1 - k) * 2); stamp(g, lotSide(26, clamp(k * 5)), p.x, p.y + 3, .8 + k * .4); g.globalAlpha = 1; }, { y: p.y + 1 });
    if (G.strikeAt(f, p.x - A.r, p.x + A.r, p.y, A.ry, 0, 70, { dmg: A.dmg, kb: 0, stun: .24, stop: .05, ground: 1, out: p.x - f.face }) && o.hp < h0) { petalUp(f, G, 1); if (o.root < .3) rootFoe(f, G, A.root); }
  }); });
}
/* 피어나는 봉오리(연화개) */
function budAt(G, f, x, y, big) {
  const R = big ? 50 : 34, D = big ? 22 : 16, T = YH.bud, hits = big ? [T, T + .22, T + .44] : [T]; let n = 0, got = 0;
  G.ents.push({ x, y, z: 0, life: T + (big ? .95 : .7), owner: f, t: 0, upd(dt, G) {
    if (n >= hits.length || this.t < hits[n]) return; const last = n === hits.length - 1, i = n++; Sound.play(i ? 'chime' : 'jade'); G.fx.ring(x, y, big ? 'gold' : 'lotus', 8, R + 22 + i * 14, .3); lotRain(G, x, y - 16, 12, { v: 110, up: 50, gold: big }); if (last && big) { Sound.play('bell'); G.fx.shake = Math.max(G.fx.shake, 5); G.fx.pillar(x, y, 34, 120, 'gold', .4); }
    const o = G.foe(f), h0 = o.hp, d = big ? last ? { dmg: 46, kb: 90, launch: 270, stun: .5, stop: .12, big: 1 } : { dmg: 22, kb: 0, stun: .3, stop: .05, hit2: i } : { dmg: 46, kb: 0, stun: .2, stop: .07 };
    if (G.strikeAt(f, x - R, x + R, y, D, 0, 70, { ...d, ground: 1, out: x - f.face })) { if (o.hp < h0) { if (!got) { got = 1; if (!big) petalUp(f, G, 1); } if (!last || !big) rootFoe(f, G, YH.root); } }
  }, draw(g) {
    const t = this.t, a = clamp(this.life * 5); if (t < T) { const u = t / T; g.globalAlpha = .75; ellRing(g, x, y, R, D * .9, big ? '#ffd25c' : '#ff9cc0', 2, 12, t * 2); g.globalAlpha = .35; ellFill(g, x, y, R * u, D * .9 * u, big ? '#ffc23c' : '#f07ca4'); g.globalAlpha = 1; const s = lotSide(big ? 34 : 26, 0, big); stamp(g, s, x, y + 2, .3 + u * .6); return; }
    glow(g, x, y - 14, 60, big ? '#ffc23c' : '#f07ca4', .4 * a); g.globalAlpha = a; const u = clamp((t - T) * 7), L = big ? [[50, 1], [40, 0], [28, 1]] : [[34, 0]]; L.forEach(([r, k], i) => { if (big && n <= i && i) return; stamp(g, lotSide(r, u * (1 - i * .12), k), x, y + 4 - i * 8); }); g.globalAlpha = 1;
  } });
}
/* 연화진: 들어온 상대를 늦추고 가운데로 천천히 끌어당긴다. 벗어나면 효과가 끝난다 */
function lotusField(G, f, x, y, big) {
  /* 가까이 심어 둔 연꽃을 모두 빨아들여 그만큼 커진다 */
  const N = YH.pond, eat = big ? [] : f.pads.filter(p => p.life > 0 && Math.abs(p.x - x) < N.take), m = 1 + eat.length * N.grow, RX = big ? YH.bigX : YH.rx * m, RY = big ? YH.bigY : Math.min(YH.ry * m, 38), boom = 1.15; let got = 0, done = 0, tk = N.every, fold = 0;
  for (const p of eat) { p.life = 0; G.fx.add(.3, (g, k) => stamp(g, lotSide(16, .6), lerp(p.x, x, k), lerp(p.y, y, k) - Math.sin(k * Math.PI) * 26, 1 - k * .3), { y: 9999 }); } if (eat.length) { f.pads = f.pads.filter(p => p.life > 0); G.fx.word(x, y - 60, `연꽃 ${eat.length}송이 모음`, '#ffc8da'); Sound.play('silk'); }
  const P0 = { x, y: y - 1, z: 0, life: big ? 1.75 : YH.field, owner: f, t: 0, RX, RY, eat: eat.length, fold() { if (!fold && !big) { fold = .001; this.life = .62; } }, upd(dt, G) {
    if (this.t < .22 || done) return; const o = G.foe(f), dx = x - o.x, dy = y - o.y, r = (dx / RX) ** 2 + (dy / RY) ** 2, k = o.C.ccK ?? 1;
    /* 오므리기: 안에 든 상대를 가운데로 끌어모은 뒤 띄운다 */
    if (fold) { fold += dt; if (fold < .34) { if (r < 1.1 && o.z < 40 && o.inv <= 0 && k > 0 && ['free', 'act', 'hit'].includes(o.state)) { const q = 1 - Math.exp(-dt * 9 * k); o.x += dx * q; o.y += dy * q; } return; } done = 1; Sound.play('big'); Sound.play('bell'); G.fx.shake = Math.max(G.fx.shake, 5); G.fx.pillar(x, y, 40, 130, 'lotus', .4); G.fx.ring(x, y, 'lotus', 14, RX + 10, .34); lotRain(G, x, y - 24, 30, { v: 170, up: 80, w: 60, life: 1.1 }); const h0 = o.hp; G.strikeAt(f, x - RX, x + RX, y, RY, 0, 80, { dmg: N.fold + eat.length * N.each, kb: 80, launch: 290, stun: .5, stop: .11, big: 1, ground: 1, out: x - f.face, zone: { has: q => ((q.x - x) / RX) ** 2 + ((q.y - y) / RY) ** 2 < 1.05, parts: [] } }); if (o.hp < h0) petalUp(f, G, 1); plant(f, G, x, y); return; } if (Math.random() < .3) { const a = Math.random() * TAU; G.fx.burst(x + Math.cos(a) * RX, y + Math.sin(a) * RY, 1, big ? 'gold' : 'lotus', 20, { up: 40, g: -30, life: .7 }); }
    if (r < 1 && o.z < 40 && o.inv <= 0 && !['ko', 'down', 'getup', 'held', 'stick'].includes(o.state)) {
      if (!got) { const h0 = o.hp; got = 1; G.strikeAt(f, o.x - 2, o.x + 2, o.y, 4, 0, 60, { dmg: big ? 26 : 40, kb: 0, stun: .16, stop: .05, ground: 1 }); if (o.hp < h0 && !big) petalUp(f, G, 2); G.fx.word(o.x, scr(o, 112), '둔화', '#ffc8da'); }
      if (!big && (tk -= dt) <= 0) { tk = N.every; G.strikeAt(f, o.x - 2, o.x + 2, o.y, 4, 0, 60, { dmg: N.dmg, kb: 0, stun: 0, stop: 0, ground: 1 }); lotRain(G, o.x, o.y - 8, 5, { v: 50 }); }
      if (k > 0) { o.slowT = .12; o.slowK = lerp(1, YH.slow, k); const L = Math.hypot(dx, dy) || 1, v = Math.min(L, YH.pull * (big ? 3 : 1) * k * dt); o.x += dx / L * v; o.y += dy / L * v; }
    }
    if (big && this.t > boom) { done = 1; Sound.play('big'); Sound.play('bell'); G.fx.shake = Math.max(G.fx.shake, 7); G.fx.pillar(x, y, 60, 150, 'gold', .5); G.fx.ring(x, y, 'gold', 20, RX + 16, .4); lotRain(G, x, y - 30, 40, { v: 200, up: 90, gold: 1, w: 80, life: 1.2 }); G.strikeAt(f, x - RX, x + RX, y, RY, 0, 90, { dmg: 72, kb: 90, launch: 310, stun: .5, stop: .12, big: 1, ground: 1, out: x - f.face, zone: { has: q => ((q.x - x) / RX) ** 2 + ((q.y - y) / RY) ** 2 < 1.1, parts: [] } }); }
  }, draw(g) {
    const t = this.t, a = clamp(t * 5) * clamp(this.life * 3), u = EASE.out(clamp(t * 4)) * (fold ? 1 - clamp(fold / .34) * .62 : 1), P = big ? '#ffd25c' : '#ff9cc0'; g.globalAlpha = .55 * a; stamp(g, lotTop(48, t * 7, big), x, y, RX / 48 * u * .96, RY / RX); g.globalAlpha = a; ellRing(g, x, y, RX * u, RY * u, P, 2); ellRing(g, x, y, RX * u * .9, RY * u * .9, '#fff4e0', 1, 28, t); ellRing(g, x, y, RX * (1 - t * .9 % 1), RY * (1 - t * .9 % 1), P, 1, 14, -t);
    for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + t * .8; stamp(g, lotSide(9, 1, big), x + Math.cos(q) * RX * .94 * u, y + Math.sin(q) * RY * .94 * u); } if (big) { const o = clamp((t - .3) / .85), s = lotSide(46, t > boom ? 1 : o * .7, 1); g.globalAlpha = a; stamp(g, s, x, y + 6, .35 + o * .65 + (t > boom ? .5 * EASE.out(clamp((t - boom) * 6)) : 0)); } if (fold) { g.globalAlpha = clamp(this.life * 4); stamp(g, lotSide(44, done ? 1 : 0), x, y + 5, done ? 1.3 : clamp(fold / .3)); } g.globalAlpha = 1;
  } }; G.ents.push(P0); if (!big) f.pond = P0; return P0;
}

/* ---------- 기술 ---------- */
MOVES.yeonhwa = {
  z: [
    { name: '연화탄', desc: '목탁을 두드려 꽃잎을 날린다. 세 번째 꽃잎이 맞으면 연화가 1 오른다. 심어 둔 연꽃이나 연화진 위를 지나간 꽃잎은 더 세지며 세 갈래로 갈라진다. 만개일 때는 세 번째에 꽃잎 네 장이 넓게 퍼져 함께 날아간다.', dur: .36, chain: .2, anim: 'z1', ev: [[.14, (f, G) => { knock(G, f); shootPetal(G, f, { dmg: 25, kb: 40, stun: .34, stop: .035 }); }]] },
    { name: '연화탄', dur: .36, chain: .2, anim: 'z2', ev: [[.135, (f, G) => { knock(G, f, 1.12); shootPetal(G, f, { dmg: 25, kb: 40, stun: .4, stop: .035, hit2: 1 }); }]] },
    { name: '연화탄', dur: .58, chain: 9, anim: 'z3', ev: [[.23, (f, G) => { knock(G, f, .8); Sound.play('silk'); const F = f.full > 0; shootPetal(G, f, { dmg: 42, kb: 150, stun: .5, stop: .08, big: 1 }, { v: 460, gold: F, dy: 16, on: () => petalUp(f, G, 1) }); if (F) { const q = {}; for (const v of [-130, -65, 65, 130]) shootPetal(G, f, { dmg: 18, kb: 60, stun: .34, stop: .04 }, { v: 380, vy: v, gold: 1, group: q }); } }]] },
  ],
  a: {
    name: '연화개', motif: '신라 막새기와의 연꽃무늬', ground: 1, desc: '상대 발밑에 봉오리를 틔운다. 잠깐 뒤 피어나 발을 1.1초 묶는다. 묶인 상대는 걷기, 대시, 점프만 못 할 뿐 공격은 할 수 있다. 거듭 걸면 저항이 생긴다. 이때 심어 둔 연꽃도 모두 함께 피어 가까운 상대를 때리고 짧게 묶는다. 만개일 때는 겹겹이 피어 세 번 때리고 띄운다.', cd: 6, dmg: '46, 심은 연꽃 22, 만개 22+22+46', range: '앞뒤 250까지, 꽃 둘레 34, 깊이 ±16', dur: .62, anim: 'a',
    ev: [[.05, () => Sound.play('jade')], [.21, (f, G) => { const o = G.aim(f), B = spend(f, G); knock(G, f, .7); let x = o.x, y = o.y; const d = Math.abs(x - f.x); if (d > YH.aim) x = f.x + Math.sign(x - f.x) * YH.aim; budAt(G, f, clamp(x, FLOOR.x0, FLOOR.x1), clamp(y, FLOOR.y0, FLOOR.y1), B); wakePads(f, G); }]],
  },
  s: {
    name: '연화보', motif: '걸음마다 연꽃이 피었다는 탄생 설화', desc: '뛰어오른 자리에 연꽃을 심고, 내려선 자리에서 꽃을 터뜨려 둘레를 때린다. 쓰는 순간 연화개(A)를 곧바로 다시 쓸 수 있게 된다. 방향키로 뛸 쪽을 고르고, 없으면 뒤로 물러난다. 뛰는 동안 잠깐 맞지 않고, 이때 공격을 흘리면 연화가 1 오른다. 심은 연꽃은 네 송이까지 10초 동안 남아 다른 기술이 가져다 쓴다.', cd: 6.5, dmg: '착지 30', range: '이동 거리 120, 착지 둘레 48', ground: 1, dur: .44, anim: 's', loose: .32,
    ev: [[.01, (f, G) => { const c = f.ctrl; let x = c.x, y = c.y; if (!x && !y) x = -f.face; const L = Math.hypot(x, y) || 1; f.leap = [x / L, y / L]; f.eva = 0; if (f.cd.a > 0) { f.cd.a = 0; G.fx.word(f.x, scr(f, 112), '연화개 준비', '#ffc8da'); Sound.play('chime', 1.2); } f.inv = Math.max(f.inv, .3); Sound.play('jump'); Sound.play('mok', 1.2); plant(f, G, f.x, f.y); footLotus(G, f.x, f.y); lotRain(G, f.x, scr(f, 30), 12, { v: 60, y: f.y - 1 }); }], ...[.12, .22].map(t => [t, (f, G) => footLotus(G, f.x, f.y)]), [.3, (f, G) => { const H = YH.hop; footLotus(G, f.x, f.y); Sound.play('land'); Sound.play('jade'); G.fx.ring(f.x, f.y, 'lotus', 8, H.r + 12, .28); lotRain(G, f.x, f.y - 10, 16, { v: 120, up: 40 }); G.strikeAt(f, f.x - H.r, f.x + H.r, f.y, H.ry, 0, 70, { dmg: H.dmg, kb: 150, stun: .36, stop: .06, ground: 1, out: f.x }); }]],
    tick(f, G, t) { const q = f.leap || [0, 0]; if (t < .3) { f.vx = q[0] * 430; f.vy = q[1] * 230; f.z = Math.abs(Math.sin(t / .3 * Math.PI)) * 24; if ((f.ga = (f.ga || 0) + 1) % 4 === 0) G.ghost(f, '#ffb8d0', .26); } else { f.z = 0; f.vx *= .7; f.vy *= .7; } },
  },
  d: {
    name: '연화진', motif: '불상 아래 놓인 연화대좌', ground: 1, desc: '상대 발밑에 연꽃 진을 펼친다. 상대와 가까이 심어 둔 연꽃을 모두 빨아들여 한 송이마다 진이 커진다. 진 안의 상대는 걸음이 크게 느려지고 가운데로 끌려오며 조금씩 다친다. 진이 펼쳐져 있을 때 D를 다시 누르면 꽃잎을 오므려 안에 든 상대를 가운데로 모아 띄우고, 그 자리에 연꽃 한 송이를 남긴다. 만개일 때는 큰 연꽃이 피며 끌어모아 띄운다.', cd: 9, dmg: '40과 0.8초마다 7, 오므리기 50(연꽃마다 +10), 만개 26+72', range: '상대 발밑, 좌우 86, 앞뒤 27 타원(연꽃마다 12% 커짐), 4.6초', dur: .6, anim: 'd',
    ev: [[.04, () => Sound.play('chime')], [.27, (f, G) => { const B = spend(f, G), o = G.aim(f); knock(G, f, .6); Sound.play('stone'); G.fx.shake = Math.max(G.fx.shake, 2); lotusField(G, f, clamp(o.x, FLOOR.x0 + 20, FLOOR.x1 - 20), clamp(o.y, FLOOR.y0 + 8, FLOOR.y1 - 8), B); f.cd.w = 0; }]],
  },
  /* 연화진이 펼쳐져 있을 때의 D */
  fold: { name: '연화진 오므리기', motif: '불상 아래 놓인 연화대좌', ground: 1, desc: '', cd: 1, dmg: '50(연꽃마다 +10)', range: '연화진 안', dur: .4, anim: 'a', loose: .24, ev: [[.08, (f, G) => { knock(G, f, .6); Sound.play('silk'); if (f.pond) f.pond.fold(); }]] },
  f: {
    name: '극락연화', motif: '연꽃 위에 앉은 부처를 새긴 신라 조각', desc: '상대가 선 자리에 거대한 황금 연꽃을 틔운다. 0.5초 뒤 꽃잎이 겹겹이 열리며 여섯 번 때리고 마지막에 꽃잎이 온 경기장을 덮는다. 원 밖으로 나가면 피할 수 있다. 연화가 많을수록 꽃잎이 많이 날릴 뿐 피해는 같다. 끝나면 둘레에 연꽃 네 송이가 남아 바로 다른 기술로 이을 수 있다.', dmg: '18×6 + 112', range: '좌우 176, 앞뒤 39 타원', dur: 2.9, anim: 'f', cine: '#8c4a1c',
    zone: (f, G) => { const o = G.foe(f), y = clamp(o.y, FLOOR.y0 + 14, FLOOR.y1 - 14); return zoneOf(o.x, y, '연꽃 밖으로 나가세요', ZONE.oval(o.x, y, 176, 39)); },
    ev: [[1.02, (f, G) => {
      const Z = f.zone, n = f.full > 0 ? 5 : f.petal; Sound.play('bell'); Sound.play('chime'); lotRain(G, f.x, scr(f, 40), 20, { gold: 1, v: 120 });
      G.ents.push({ x: Z.x, y: Z.y - 30, z: 0, life: 1.95, owner: f, t: 0, upd(dt, G) { if ((this.n = (this.n || 0) + 1) % (6 - Math.min(3, n >> 1)) === 0) lotRain(G, Z.x, Z.y - 60, 5 + n, { gold: 1, v: 200, w: 260, h: 60, up: 80, life: 1.2 }); }, draw(g) {
        const t = this.t, a = clamp(t * 5) * clamp(this.life * 3); glow(g, Z.x, Z.y - 60, 210, '#ffc23c', .4 * a); g.globalAlpha = .6 * a; stamp(g, lotTop(48, t * 5, 1), Z.x, Z.y, 172 / 48, 39 / 176); g.globalAlpha = .85 * a; ellRing(g, Z.x, Z.y, 175, 38, '#ffd25c', 2, 30, t); ellRing(g, Z.x, Z.y, 134, 30, '#fff4d0', 1);
        const h = Z.y - 74; for (let i = 0; i < 3; i++) ellRing(g, Z.x, h, 70 + i * 9, 70 + i * 9, i === 1 ? '#ffd25c' : '#fff4d0', i === 1 ? 3 : 1, i === 2 ? 36 : 0, t * .7); for (let i = 0; i < 20; i++) { const q = i / 20 * TAU + t * .3, r1 = 94, r2 = 106 + (i & 1) * 10; g.fillStyle = i & 1 ? '#ffd25c' : '#ffc8da'; for (let r = r1; r < r2; r += 2) g.fillRect(Math.round(Z.x + Math.cos(q) * r), Math.round(h + Math.sin(q) * r), 2, 2); }
        g.globalAlpha = a; const L = [[112, .1], [90, .35], [66, .6], [44, .85]]; L.forEach(([r, d], i) => { const u = clamp((t - d) * 2.6); if (u > 0) stamp(g, lotSide(r, u, !(i & 1)), Z.x, Z.y + 12 - i * 10, .5 + .5 * EASE.out(u)); }); g.globalAlpha = 1;
      } });
    }], ...[1.1, 1.28, 1.46, 1.64, 1.82, 2].map((t, i) => [t, (f, G) => { Sound.play('mok', .8 + i * .1); if (i % 2 === 0) Sound.play('jade'); G.fx.shake = Math.max(G.fx.shake, 2 + i * .5); G.fx.ring(f.zone.x, f.zone.y, i & 1 ? 'lotus' : 'gold', 30, 100 + i * 16, .3); G.ult(f, { dmg: 18, kb: 0, stun: .42, stop: .035, hit2: i & 1 }); }]),
      [2.3, (f, G) => { const Z = f.zone; Sound.play('big'); Sound.play('bell'); Sound.play('gong'); G.fx.shake = 10; G.fx.zoom = .08; G.fx.pillar(Z.x, Z.y, 130, 240, 'gold', .6); G.fx.ring(Z.x, Z.y, 'gold', 20, 200, .5); G.fx.ring(Z.x, Z.y - 60, 'lotus', 20, 180, .5, 1); for (let i = 0; i < 4; i++) lotRain(G, G.cam + VW * (i + .5) / 4, 90, 22 + (f.full > 0 ? 5 : f.petal) * 5, { gold: 1, v: 120, w: 200, h: 120, up: 10, life: 2 }); G.ult(f, { dmg: 112, kb: 220, stun: .5, stop: .14, launch: 300, big: 1, out: Z.x }); G.after(.3, () => { for (const [a, b] of [[-120, 6], [-42, -20], [42, 20], [120, -6]]) plant(f, G, Z.x + a, Z.y + b); }); }]],
  },
  dash: { name: '연화유영', motif: '물 위를 떠가는 꽃잎', desc: '꽃잎을 타고 짧게 미끄러진다. 처음 순간에 짧은 회피 판정이 있다. 심어 둔 연꽃이나 연화진을 밟고 지나가면 연화보를 곧바로 다시 쓸 수 있다.', cd: 3.5 },
};
function footLotus(G, x, y) { const X = x, Y = y; G.fx.add(.5, (g, k) => { g.globalAlpha = clamp((1 - k) * 2); stamp(g, lotSide(15, .5 + k * 2), X, Y + 3); ellRing(g, X, Y, 12 + k * 14, 4 + k * 4, '#ffc8da', 1); g.globalAlpha = 1; }, { y: y - 2 }); }
KIT.yeonhwa = {
  hit: 'hit', snd: ['mok', 'chime', 'bell'], beast: ['bigLotus', 0], lampName: '연화',
  reset(f) { f.petal = f.petalT = f.full = f.eva = 0; f.leap = f.pond = null; f.pads = []; },
  /* 연화진이 펼쳐져 있으면 D가 오므리기로 바뀐다. 만개는 새 진을 먼저 편다 */
  alt: (f, k) => k === 'd' && f.pond && f.pond.t > YH.pond.wait && f.pond.life > .7 && !(f.full > 0 && f.cd.d <= 0) ? MOVES.yeonhwa.fold : null,
  face: f => f.pond && f.pond.life > .7 ? 'fold' : 'd', faceKey: 'd',
  lamps: f => [f.full > 0 ? 5 : f.petal, f.full > 0],
  tick(f, G, dt) { f.pads = f.pads.filter(p => p.life > 0 && G.ents.includes(p)); if (f.pond && (f.pond.life <= 0 || !G.ents.includes(f.pond))) f.pond = null; if (f.state === 'dash' && f.cd.s > 0 && overLotus(f, f.x, f.y)) { f.cd.s = 0; Sound.play('chime', 1.2); G.fx.word(f.x, scr(f, 112), '연화보 준비', '#ffc8da'); G.fx.ring(f.x, f.y, 'lotus', 6, 34, .24); } if (f.full > 0) { if ((f.full -= dt) <= 0) { f.full = 0; f.petal = YH.after; f.petalT = YH.keep; } } else if (f.petal > 0 && (f.petalT -= dt) <= 0) { f.petal--; f.petalT = YH.fade; } if (f.state === 'dash' && Math.random() < .6) lotRain(G, f.x, f.y - 8, 2, { v: 24, y: f.y - 1, h: 10 }); },
  /* 연화보로 뛰는 순간에 공격을 흘렸을 때만 */
  dodged(f, G) { if (f.eva || !(f.state === 'act' && f.move && f.move.key === 's')) return; f.eva = 1; G.fx.word(f.x, scr(f, 118), '흘림!', '#ffc8da'); G.stop = Math.max(G.stop, .05); const c = copyCanvas(tinted(f.doll.canvas, '#ffa8c8', .7)); f.ghosts.push({ x: f.x, y: f.y - f.z, face: f.face, cv: c, t: .7, m: .7 }); lotRain(G, f.x, scr(f, 40), 18, { v: 110 }); Sound.play('chime'); petalUp(f, G, 1); },
  air(f, G) { knock(G, f, .9); const s = f.face; lotRain(G, f.x + s * 30, scr(f, 30), 10, { v: 80 }); G.fx.ring(f.x + s * 30, scr(f, 34), 'lotus', 6, 40, .2, 1); G.strike(f, { x0: -12, x1: 74, dy: 20, z0: -90, z1: 60 }, { dmg: 26, kb: 100, stun: .4, stop: .06 }); },
  dash(f, G) { Sound.play('silk'); footLotus(G, f.x, f.y); lotRain(G, f.x, scr(f, 30), 14, { v: 50, y: f.y - 1 }); const c = copyCanvas(tinted(f.doll.canvas, '#ffb8d0', .5)); f.ghosts.push({ x: f.x, y: f.y - f.z, face: f.face, cv: c, t: .5, m: .5 }); },
  /* 몸을 감도는 연화: 1~2 꽃잎, 3 봉오리, 4 피는 봉오리, 5 황금 연꽃 */
  under(f, G, g, X, Y) {
    const n = f.full > 0 ? 5 : f.petal; if (!n || f.state === 'ko') return; const t = G.t; if (n < 3) return this.orbit(g, X, Y, t, n, 0); if (n < 5) { const s = lotSide(n === 3 ? 16 : 20, n === 3 ? .05 : .5); stamp(g, s, X - f.face * 27, Y - 56 + Math.sin(t * 3) * 2); return this.orbit(g, X, Y, t, n, 0); }
    glow(g, X, Y - 46, 86, '#ffc23c', .42 + .08 * Math.sin(t * 6)); stamp(g, lotTop(46, t * 7, 1), X, Y - 46); ellRing(g, X, Y - 46, 50, 50, '#fff4d0', 1, 24, t); const s = lotSide(26, 1, 1); g.globalAlpha = .9; stamp(g, s, X, Y + 6, 1.1, .6); g.globalAlpha = 1; this.orbit(g, X, Y, t, 6, 0);
  },
  over(f, G, g, X, Y) { const n = f.full > 0 ? 6 : f.petal; if (n && f.state !== 'ko') this.orbit(g, X, Y, G.t, n, 1); },
  orbit(g, X, Y, t, n, front) { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 2.2, s = Math.sin(a); if (s > 0 !== !!front) continue; const q = orbSpr((t * 6 + i * 3 | 0) % 8, n === 6 && i & 1 ? 1 : 0); g.drawImage(q, Math.round(X + Math.cos(a) * 33 - q.ox), Math.round(Y - 42 + s * 11 + Math.sin(t * 3 + i * 2) * 5 - q.oy)); } },
  status: (f, G) => { const o = G && G.foe(f); return [f.full > 0 ? `만개 ${f.full.toFixed(1)}초: A나 D 강화` : `연화 ${f.petal} / 5`, ...(f.pads.length ? [`연꽃 ${f.pads.length}송이`] : []), ...(f.pond ? [`연화진 ${f.pond.life.toFixed(1)}초`] : []), ...(o && o.root > 0 ? [`상대 속박 ${o.root.toFixed(1)}초`] : [])]; },
  /* CPU: 중간 거리에서 꽃잎을 쌓고, 다가오면 뛰어 비키고, 길목에 연꽃을 놓는다 */
  guard(f, c, G, th, cpu) { const o = G.foe(f), away = Math.sign(f.x - o.x) || 1, R = Math.random(); if (f.cd.s > 0 || R > [.25, .5, .75][cpu.lv]) return false; const wall = away > 0 ? f.x > WORLD - 110 : f.x < 110; c.x = cpu.mx = th === 'shot' ? 0 : wall ? -away : away; c.y = cpu.my = th === 'shot' || wall ? f.y > 275 ? -1 : 1 : 0; c.press('s'); return true; },
  fit: (f, foe) => !['down', 'getup'].includes(foe.state),
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    const F = f.full > 0, cc = foe.root > .15 || foe.bind > .15 || foe.slowT > 0, up = ['air', 'down', 'getup', 'held'].includes(foe.state), tired = foe.cc.root && foe.cc.root.t > 0 && foe.cc.root.n > 1; if (up) return;
    /* 오므리기와, 심은 연꽃 곁에 선 상대 */
    if (f.pond && inPond(f, foe.x, foe.y) && (f.pond.t > 1.5 || foe.vx * (foe.x - f.pond.x) > 0) && foe.z < 30 && R() < .5) return c.press('d');
    if (f.cd.a <= 0 && f.pads.some(p => Math.abs(p.x - foe.x) < 38 && Math.abs(p.y - foe.y) < 17) && dx < 255 && R() < .7) return c.press('a');
    if (dx > 95 && dx < 165 && ady < 20 && f.cd.s <= 0 && R() < .1) { c.x = cpu.mx = to; c.y = 0; return c.press('s'); }
    if (f.cd.d <= 0 && !cc && dx < 320 && R() < (F ? .6 : Math.abs(foe.vx) < 90 ? .34 : .16)) return c.press('d');
    if (f.cd.a <= 0 && !cc && !(tired && !F) && dx < 255 && (F ? R() < .6 : Math.abs(foe.vx) < 90 ? R() < .36 : dx < 120 && R() < .3)) return c.press('a');
    if (dx < 74 && f.cd.s <= 0 && R() < .26) { c.x = cpu.mx = f.x < 130 ? 1 : f.x > WORLD - 130 ? -1 : -to; c.y = 0; return c.press('s'); }
    if (dx < 60 && f.cd.dash <= 0 && R() < .2) { c.x = cpu.mx = -to; c.y = f.y > 275 ? -1 : 1; return c.press('dash'); }
    if (dx < 245 && ady < 14) return c.press('z');
  },
  link(f, c, G) { if (f.cd.a <= 0 && Math.random() < .4) c.press('a'); else c.press('z'); },
  icon: {
    z: ({ g }) => { for (const [x, y] of [[9, 26], [17, 17], [25, 8]]) stamp(g, shotSpr(0), x, y, .7); dollIcon(g, 'yeonhwa', 'z1', .15, .4, 9, 40); }, a: ({ g }) => { ellRing(g, 18, 30, 15, 4, '#ff9cc0', 2); stamp(g, lotSide(26, .8), 18, 31, .72); },
    s: ({ g }) => { for (const x of [6, 16, 27]) stamp(g, lotSide(9, 1), x, 33); dollIcon(g, 'yeonhwa', 's', .14, .38, 18, 31); }, d: ({ g }) => { glow(g, 18, 18, 18, '#f07ca4', .6); stamp(g, lotTop(48, 0), 18, 18, .34); ellRing(g, 18, 18, 17, 17, '#ffd25c', 1, 14, .2); },
    fold: ({ g }) => { glow(g, 18, 18, 18, '#f07ca4', .8); stamp(g, lotSide(34, .1), 18, 31, .95); g.fillStyle = '#fff4e0'; for (const [x, s] of [[2, 1], [33, -1]]) for (let i = 0; i < 4; i++) g.fillRect(x + s * i, 18 - (3 - i), 1, (3 - i) * 2 + 1); },
    f: ({ g }) => { glow(g, 18, 16, 20, '#ffc23c', .9); ellRing(g, 18, 15, 13, 13, '#fff4d0', 1); stamp(g, lotSide(44, 1, 1), 18, 33, .44); stamp(g, lotSide(26, 1), 18, 31, .5); }, dash: ({ g }) => { g.fillStyle = '#ffc8da'; for (const [x, y] of [[3, 9], [7, 18], [2, 26], [11, 31], [9, 5]]) g.fillRect(x, y, 4, 2); dollIcon(g, 'yeonhwa', 'dash', .1, .4, 22, 34); },
  },
};
/* 카드 뒤의 큰 연꽃 */
Object.assign(BEASTS, { bigLotus: [190, 150, 1.5, 95, 110, (P, ph) => { const w = Math.sin(ph) * .04; P.part(.5).blob([-62, 6, -30, -4, 0, -2, 34, -5, 64, 5, 34, 14, 0, 16, -34, 14], ramp(LEAF), .45); lotusSide(P, 0, 4, 62, .88 + w, LOTP); lotusSide(P, -44, 12, 20, .15, LOTP); } ] });

/* ---------- 역사 기록: [사실과 기록, 게임의 해석] ---------- */
HISTORY.yeonhwa = {
  z: ['목탁은 절에서 예불을 드리거나 때를 알릴 때 두드리는 나무 법구다. 물고기 모양의 목어에서 비롯했다고 설명한다.', '두드릴 때마다 꽃잎이 날아가게 했다. 신라에서 이런 모양의 작은 목탁을 썼다는 기록은 확인하지 못했다.'],
  a: ['신라의 막새기와에는 연꽃무늬가 널리 쓰였다. 경주의 절터와 궁궐터에서 많이 나온다.', '기와의 둥근 꽃 모양을 발밑에서 피어나는 봉오리로 바꾸었다.'],
  s: ['불교에는 석가모니가 태어나 일곱 걸음을 걷자 걸음마다 연꽃이 피었다는 이야기가 전한다.', '연꽃 발판을 딛고 뛰는 걸음으로 옮겼다.'],
  d: ['불상은 흔히 연꽃 모양의 받침인 연화대좌 위에 앉거나 선다. 석굴암 본존불의 대좌도 연꽃으로 꾸몄다.', '둥근 대좌를 바닥에 펼친 진으로 풀었다. 끌어당기는 힘은 창작이다.'],
  f: ['신라는 527년 이차돈의 순교를 계기로 불교를 공인했다고 전한다. 그 뒤 많은 절과 불상, 탑이 세워졌다.', '광배와 대좌의 모양을 빌려 큰 연꽃을 피웠다. 극락의 모습이나 특정한 불상을 재현한 것은 아니다.'],
  dash: ['연꽃은 진흙에서 나와도 더러움이 묻지 않는다 하여 불교에서 깨끗함을 뜻한다.', '물 위를 떠가는 꽃잎처럼 미끄러지는 이동이다. 연화동자는 이 게임이 지어낸 인물이다.'],
};
EMB.yeonhwa = ['#8c3460', 'lotus'];
addFesta('yeonhwa');
