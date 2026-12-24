'use strict';
/* =====================================================================
   온달 (고구려의 괴력 장사)
   『삼국사기』 권45 열전에 실린 온달에서 이름과 사람됨을 빌렸다.
   맨손 잡기와 투지, 괴력 폭발은 모두 게임의 창작이다.
   ===================================================================== */
const OD = { max: 5, keep: 5, fade: 1.2, burst: 9, after: 2, hold: .82, pow: 1.32, reach: [50, 78], depth: [17, 25] };
PAL.brute = ['#fff0e0', '#ff8a5a', '#c8242c', '#3a0a14'];
const OXRED = ['#1e060c', '#4a0e18', '#7e1a22', '#b43a34', '#ec9474'], PITCH = ['#0a080e', '#17141e', '#2a2632', '#4c4654', '#8c8494'], HIDE = ['#24120c', '#46261a', '#6e4028', '#9c6440', '#d8a878'], HEMP = ['#54402c', '#8a6c48', '#c0a070', '#e4cc9c', '#fff4d4'], BEAR = ['#160e10', '#2c1c1a', '#4a3028', '#6e4c3c', '#a88064'];

/* ---------- 골격과 얼굴: 키는 크지 않고 어깨와 팔이 유난히 굵은 장사 ---------- */
BODY.ondal = { m: 1, sw: 9.8, tl: 30.5, hipw: 5.2, kx: 1.52, ky: 1.02, ua: 16.4, fa: 16.2, aw: 1.62, hd: 1.8, th: 21.6, sn: 20, lw: 1.44, hs: 1.02, fs: 1.36, nk: -4.4, nf: 1.8, nw: 2.1, sl: 1, hw: 18, up: 4, face: 'ox', iris: '#6a3a1e', skin: ['#5a2c22', '#94543a', '#c8845a', '#e8b084', '#ffdcb0'] };

/* ---------- 의상 ---------- */
/* 짧고 억센 머리와 비뚤게 묶은 상투 */
const hairBrute = (r, band, wild) => ({
  chains: { h0: { at: R => fpt(R.H, -6, -8), n: 4, len: 4, rest: 122, st: .2 }, h1: { at: R => fpt(R.H, -5, -5), n: 4, len: 3.8, rest: 108, st: .2 }, rb: { at: R => fpt(R.H, -6, -26), n: 5, len: 4.2, rest: 165, curl: -7, st: .06, light: 1.4 } },
  layers: {
    hairBack(P, R) { P.part(.4).rope(down(R, 'rb'), 1.2, 1.6, ramp(band)); P.part(.5).rope(down(R, 'h0'), 5, 1.4, r).rope(down(R, 'h1'), 4.4, 1.2, r, -.06); },
    hairFront(P, R) {
      hairCap(P, R, r, [[-6.6, -16, -1, -17.4, -3.2, -5.4, -5.4, -4.4], [-1, -20.4, 3.6, -21, .8, -15.4], [2.6, -21, 7, -20.6, 5, -15.8], [6.4, -20.6, 11.6, -17.6, 10.6, -13]]);
      if (wild) { P.part(.5); for (const [a, b, c, d, e, f, v] of [[-9, -17, -15, -20, -6, -23, .5], [-6, -22, -9, -28.6, 0, -25.4, .62], [0, -25, 1, -30, 6, -24, .7], [5, -24, 9.6, -27, 10, -20, .66]]) P.poly([a, b, c, d, e, f], r, v); }
      else { P.part(.5).blob([-7, -23, -9.6, -28, -6.4, -32, -1.6, -31, -.6, -25], r); P.part(.4).poly([-7.4, -25.6, -.4, -27, -.2, -24.4, -6.8, -22.8], ramp(band)); }
    },
  },
});
/* 절풍: 고깔 모양의 고구려 관모 */
const crownJeol = (c, trim) => ({ chains: { js: { at: R => fpt(R.H, -8.4, -15), n: 5, len: 3.6, rest: 104, st: .08, light: 1.2 } }, layers: { hairBack(P, R) { P.part(.4).rope(down(R, 'js'), .9, .9, ramp(trim)); }, crown(P, R) { P.F = R.H; P.part(.55).blob([-9.6, -17.6, -8, -25, -2.4, -35, 2, -37.4, 5.6, -32, 9.6, -23.6, 11.4, -17.6, 1, -20.4], ramp(c), (x, y) => .6 + x * .02); P.decal(() => P.seg(1.6, -36, 2, -21, ramp(c)[1])); P.part(.45).poly([-10.4, -18.6, 1, -21.6, 12, -18.6, 11.8, -15.4, 1, -18.4, -10.2, -15], ramp(trim)); P.part(.35).seg(-9, -15, -7, -3, ramp(trim)[2]); } } });
/* 드러난 굵은 팔: 짧은 소매 아래로 맨살이 보인다 */
function bareArm(P, R, far, { sleeve, trim, band, cut = .42 }) {
  const S = far ? R.sF : R.sN, E = far ? R.eF : R.eN, H = far ? R.hF : R.hN, w = R.B.aw, r = ramp(R.B.skin), m = mid(S, E, .55);
  P.part(.55).limb(...S, ...m, 4.9 * w, 5 * w, r).limb(...m, ...E, 5 * w, 4 * w, r).limb(...E, ...mid(E, H, .3), 4.1 * w, 4.6 * w, r).limb(...mid(E, H, .3), ...H, 4.6 * w, 3 * w, r); P.decal(() => { const a = mid(S, E, .5), b = mid(S, E, .88); P.seg(a[0] + 1.5, a[1] + 1, b[0] + 1, b[1], r[1]); });
  P.part(.5).limb(...S, ...mid(S, E, cut), 5.6 * w, 5.5 * w, ramp(sleeve)); P.part(.4).band(S, E, cut - .04, cut + .08, 5.8 * w, ramp(trim)); if (band) P.part(.4).band(E, H, .06, .18, 4.9 * w, ramp(band));
}
/* 앞섶을 풀어 가슴이 드러난 전포 */
const topBrute = ({ main, trim, belt = HEMP, band, cut, hide }) => ({
  chains: { s0: { at: R => fpt(R.T, 3, -2), n: 6, len: 4.6, rest: 86, st: .08 }, s1: { at: R => fpt(R.T, 1.6, -2), n: 5, len: 4.4, rest: 100, st: .08 } },
  layers: {
    armFar(P, R) { bareArm(P, R, 1, { sleeve: main, trim, band, cut }); }, armNear(P, R) { bareArm(P, R, 0, { sleeve: main, trim, band, cut }); },
    torso(P, R) {
      const t = R.B.tl, s = ramp(R.B.skin); P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl); P.part(.35).poly([-3.4, -t - 1, 6, -t - 1.4, 6.8, -t + 6, 4.4, -t + 15, 2.8, -t + 18, .4, -t + 14, -2.6, -t + 6], s, (x, y) => .72 - (y + t) * .014); P.decal(() => { P.seg(2.4, -t + 3, 2.7, -t + 14, s[1]); P.seg(-1.6, -t + 7.6, 2, -t + 8.6, s[1]); P.seg(3, -t + 8.6, 6, -t + 7.4, s[1]); });
      P.part(.45).poly([-5, -t - .6, -2.6, -t - 1.4, -1.4, -t + 7, 3.6, -t + 18, .6, -t + 20, -4.2, -t + 8], ramp(trim)); P.part(.45).poly([7.4, -t - 1, 5.2, -t - 1.6, 6, -t + 7, 2.4, -t + 18, 5, -t + 19, 8.8, -t + 8], ramp(trim), .6); if (hide) P.decal(() => { for (const [x, y] of [[-6.6, -18], [-7, -12], [6.6, -11], [-3, -9]]) { P.seg(x - 1.4, y, x + 1.4, y + 1, ramp(trim)[3]); } });
    },
    belt(P, R) { P.F = R.T; P.part(.6).poly([-7.6, -7, 7.8, -7.8, 8, -.6, -7.8, .2], ramp(belt)); P.decal(() => { for (let x = -7; x < 8; x += 2.6) P.seg(x, -6.6, x + 1.8, -.4, ramp(belt)[1]); }); P.part(.5).disc(2.6, -3.8, 3, ramp(belt), .1); P.F = null; P.part(.45).rope(down(R, 's1'), 1.7, 1.5, ramp(belt), -.08).rope(down(R, 's0'), 1.8, 1.6, ramp(belt)); },
  },
});
/* 맨손: 손목 가죽, 삼베 붕대, 쇠징 권갑. 주먹 마디까지 그린다 */
const handWrap = ({ c, trim, stud, deco }) => {
  const f = (P, R, far) => { const E = far ? R.eF : R.eN, H = far ? R.hF : R.hN, w = R.B.aw, h = R.B.hd * 1.08, s = ramp(R.B.skin); P.part(.5).band(E, H, .5, .96, 4.3 * w, ramp(c)); P.decal(() => { for (const k of [.55, .7, .85]) P.band(E, H, k, k + .05, 4.4 * w, ramp(trim)); }); P.F = frame(H[0], H[1], angOf(E, H)); P.part(.45).blob([-2 * h, -2.6 * h, .8 * h, -3.1 * h, 3 * h, -2.4 * h, 3.4 * h, .4 * h, 2.6 * h, 2.8 * h, -1.8 * h, 2.7 * h], s, (x, y) => .74 - y * .035); P.decal(() => { for (const y of [-1.3, .1, 1.5]) P.seg(1.6 * h, y * h, 3.3 * h, y * h, s[1]); }); P.part(.4).poly([-1.8 * h, -2.8 * h, .7 * h, -3.2 * h, 1.1 * h, 2.9 * h, -1.7 * h, 2.9 * h], ramp(c)); if (stud) for (const y of [-1.8, -.1, 1.6]) P.part(.35).disc(1.9 * h, y * h, .85 * h, ramp(stud), .1); if (deco) deco(P, h, far); P.F = null; };
  return { layers: { handFar(P, R) { f(P, R, 1); }, handNear(P, R) { f(P, R, 0); } } };
};
/* 등에 진 밧줄 타래와 느릅나무 껍질 짐 */
const backCoil = c => ({ layers: { back(P, R) { P.F = frame(...fpt(R.T, -11, -13), R.p.ln * .8 - 12); const r = ramp(c); for (const k of [11, 8, 5]) { P.part(.4); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + 1) / 16 * TAU; P.limb(Math.cos(a) * k * .8, Math.sin(a) * k * 1.2, Math.cos(b) * k * .8, Math.sin(b) * k * 1.2, 1.9, 1.9, r, i & 1 ? .08 : -.08); } } P.F = null; }, belt(P, R) { P.F = R.T; P.part(.45).poly([-8, -25, -5.6, -26.6, 7.4, -8, 5.6, -5.6], ramp(c), .4); } } });
const backBark = ({ wood = HIDE, cord = HEMP }) => ({ layers: { back(P, R) { P.F = frame(...fpt(R.T, -10, -16), R.p.ln * .8 - 16); const w = ramp(wood); for (let i = 0; i < 6; i++) { const x = -8 + i * 2.8, y = (i * 7 % 5) * 1.6; P.part(.5).poly([x - 1.8, -18 - y, x + 1.8, -19 - y, x + 2, 17 - y * .5, x - 1.6, 18 - y * .5], w, i & 1 ? .45 : .7); P.decal(() => P.seg(x, -14 - y, x + .4, 12, w[1])); } for (const y of [-8, 6]) P.part(.45).poly([-11, y, 9, y - 1.6, 9, y + 1.6, -11, y + 3], ramp(cord)); P.F = null; }, belt(P, R) { P.F = R.T; P.part(.45).poly([-8, -25, -5.6, -26.6, -4, -10, -6.6, -9], ramp(cord), .45); } } });
const oneFur = (c, plate) => { const a = shoulderFur(c), b = shoulderPlate(plate, STEEL); return { layers: { shoulderNear: a.layers.shoulderNear, shoulderFar: b.layers.shoulderFar, neck: a.layers.neck } }; };

PARTS.ondal = {
  hair: [named('비뚤게 묶은 상투', hairBrute(HAIR.ink, OXRED)), named('덤불 같은 머리', hairBrute(HAIR.brown, HEMP, 1)), named('잿빛 상투', hairBrute(HAIR.silver, PITCH))],
  crown: [named('검붉은 이마띠', crownBand(OXRED)), named('가죽 절풍', crownJeol(HIDE, HEMP)), named('검은 깃 조우관', crownFeather('#2a2632', '#8c8494'))],
  top: [named('앞섶 푼 검붉은 전포', topBrute({ main: OXRED, trim: PITCH, band: PITCH })), named('산사람의 삼베 저고리', topBrute({ main: HEMP, trim: HIDE, belt: HIDE, band: HEMP, cut: .3, hide: 1 })), named('선봉장의 흑철 찰갑', topLamellar({ plate: '#2a2632', cloth: '#7e1a22', lace: '#8c2a2a', cuff: '#2a2632' }))],
  shoulder: [named('곰털과 쇠 견갑', oneFur(BEAR, '#2e2a36')), named('장식 없음', shoulderNone), named('검은 쇠 견갑', shoulderPlate('#2e2a36', OXRED))],
  bottom: [named('검은 통바지', bottomBaggy({ pants: PITCH, main: OXRED, trim: HEMP, cuff: HIDE })), named('삼베 통바지', bottomBaggy({ pants: HEMP, main: HIDE, trim: OXRED, cuff: OXRED })), named('검붉은 갑옷치마', bottomTasset({ pants: '#1e1a24', plate: '#2a2632', lace: '#8c2a2a', len: 5 }))],
  shoes: [named('검은 가죽 목화', shoe(PITCH, OXRED, .5)), named('짚신과 행전', shoe(HEMP, HIDE, .34)), named('쇠징 박은 목화', shoe('#2e2a36', STEEL, .6, 1))],
  back: [named('해진 검붉은 망토', backCape({ main: OXRED, trim: PITCH, len: 7.2 })), named('느릅나무 껍질 짐', backBark({})), named('굵은 밧줄 타래', backCoil(HEMP))],
  weapon: [named('검은 가죽 손목띠', handWrap({ c: PITCH, trim: OXRED })), named('삼베 붕대', handWrap({ c: HEMP, trim: ['#8a6c48', '#b09060', '#d8bc88', '#f4e0b4', '#ffffff'] })), named('쇠징 권갑', handWrap({ c: HIDE, trim: PITCH, stud: STEEL }))],
};
SETS.ondal = [['고구려의 괴력 장사', [0, 0, 0, 0, 0, 0, 0, 0]], ['산에서 내려온 온달', [1, 1, 1, 1, 1, 1, 1, 1]], ['배산 들의 선봉장', [2, 2, 2, 2, 2, 2, 2, 2]]];
FESTA.ondal = [
  ['굴뚝을 못 지나간 산타', [named('눈 맞은 상투', plus(hairBrute(HAIR.chest, XRED), { hairFront(P, R) { P.F = R.H; for (const [x, y, r] of [[-6, -23, 2.1], [2, -25, 2.3], [8, -21.6, 1.7]]) P.part(.3).disc(x, y, r, ramp(SNOW), .1); } })), named('방울 산타 모자', crownSanta({ c: XRED, bell: 1 })), named('단추 터진 산타 옷', plus(topBrute({ main: XRED, trim: SNOW, belt: PITCH, band: SNOW, cut: .5 }), { belt(P, R) { P.F = R.T; P.part(.5).poly([-.6, -7.4, 6, -7.8, 6, -.4, -.6, .2], ramp(GOLD)); } })), named('눈덩이 털 어깨', shoulderFur(SNOW)), named('털단 산타 통바지', hemFur(bottomBaggy({ pants: XRED, main: XRED, trim: SNOW, cuff: SNOW }), SNOW, .95)), named('털 장화', shoeFur(PITCH, .56)), named('산더미 선물 자루', backSack({ c: XRED, tie: GOLD, gifts: [[-8, -19, 5, PINE, GOLD], [3, -24, 5.4, SNOW, XRED], [10, -16, 4, GOLD, PINE]] })), named('초록 벙어리장갑', handWrap({ c: PINE, trim: SNOW, deco(P, h) { P.part(.5).blob([-2 * h, -3 * h, 1.4 * h, -3.5 * h, 3.9 * h, -2.2 * h, 4 * h, 1.6 * h, 2 * h, 3.4 * h, -1.9 * h, 3.1 * h], ramp(PINE)); P.part(.4).disc(-2.2 * h, -2 * h, 1.4 * h, ramp(SNOW)).disc(-2.3 * h, 0, 1.4 * h, ramp(SNOW)).disc(-2.2 * h, 2 * h, 1.4 * h, ramp(SNOW)); star5(P, 1.2 * h, -.2 * h, 1.9 * h); } }))]],
  ['꽃구경 나온 바보 온달', [named('꽃잎 앉은 덤불 머리', plus(hairBrute(HAIR.plum, SAK, 1), { hairFront(P, R) { P.F = R.H; bloom(P, -6, -23.6, 2.8); bloom(P, 5, -24.4, 2.4, SAK, 30); } })), named('귀에 꽂은 꽃가지', { layers: { crown(P, R) { P.F = R.H; branch(P, [[-5, -10], [-9, -17], [-8, -25]], 1.5, [[-9, -17, 3.4], [-8, -26, 3.8, 20]]); } } }), named('연분홍 앞섶 전포', chestBloom(topBrute({ main: SAK, trim: CREAM, belt: ['#5c8c60', '#7cb080', '#a4d09c', '#ccecc0', '#f0ffe8'], band: SAK }), [[-6, -11, 2.6], [6.4, -20, 2.2]])), named('꽃잎 어깨', shoulderPetal()), named('꽃놀이 통바지', hemBloom(bottomBaggy({ pants: ['#7c3452', '#a85074', '#d47c9c', '#f4b0c8', '#fff0f4'], main: CREAM, trim: SAK, cuff: SAK }), [[.18, .7, 3], [.5, .86, 3], [.84, .68, 3]])), named('꽃 꽂은 짚신', shoeBloom(HEMP, SAK, .34)), named('벚나무 가지 짐', plus(backBark({ wood: BARK, cord: SAK }), { back(P, R) { P.F = frame(...fpt(R.T, -10, -16), R.p.ln * .8 - 16); [[-9, -20, 4], [-3, -24, 4.4], [4, -21, 4], [-11, -8, 3.2], [8, -12, 3.2]].forEach(([x, y, r], i) => bloom(P, x, y, r, SAK, i * 24)); } })), named('꽃 팔찌', handWrap({ c: SAK, trim: CREAM, deco(P, h) { bloom(P, -.4 * h, 0, 2 * h); } }))]],
];

/* ---------- 정보와 동작 ---------- */
CHARS.ondal = {
  name: '온달', nation: '고구려', title: '고구려의 괴력 장사', job: '장사', weapon: '맨손', color: '#a8242c', light: '#ff9a70', pal: 'brute',
  hp: 1130, zs: 1, spd: 192, def: .88, dash: [600, .22, 3.5], stats: { 공격: 5, 방어: 5, 속도: 2, 사거리: 1 }, far: 44, zd: '19, 19, 31',
  style: '붙잡아 던지고 투지를 쌓아 괴력을 터뜨린다.', line: '힘 조절은 잘 못 합니다. 단단히 버티십시오!', win: '하하, 다친 데는 없지요? 일어나시오.', bio: '산에서 나무껍질을 지고 내려오던 가난한 아들이 고구려의 선봉장이 되었다. 우직하고 호쾌하며, 웃으면서 바위를 든다.',
};
ORDER.push('ondal');
IDLE.ondal = { hy: 8, ln: 11, hd: -8, nx: 9, ny: 17, fx: 26, fy: 11, ax: -25, bx: 23, w: 0 };
GAIT.ondal = { S: 18, up: 5, bob: 4.4, ln: 5, arm: 7, idle(t, T, k) { const b = Math.sin(T * 1.7), s = Math.sin(T * .85); t.hy += b * 1.4 * k; t.hx += s * 3 * k; t.ln += s * 1.6 * k; t.ny += (b * 1.8 + s * 2) * k; t.fy += (b * 1.8 - s * 2) * k; } };
RUN.ondal = { ln: 38, hd: -24, hy: 12, hx: 8, nx: 6, ny: 18, w: 0, fx: 18, fy: 12, S: 27, up: 13, swingF: 15, swingN: 15 };
{
  const over = { nx: 2, ny: -30, fx: 11, fy: -30, ln: -6, hy: 8, hd: -8, ax: -20, bx: 20 }, slam = { nx: 24, ny: 24, fx: 28, fy: 23, ln: 50, hy: 21, hx: 13, bx: 32, ax: -28, hd: -14 }, grabP = { nx: 28, ny: -4, fx: 29, fy: -2, ln: 6, hy: 9, hd: -7, hx: 4, ax: -22, bx: 22 };
  ANIM.ondal = {
    dash: [[0, { ln: 50, hy: 17, hx: 12, nx: 12, ny: 14, fx: 0, fy: 20, ax: -38, ay: -6, bx: 26, hd: -26 }], [.24, { ln: 46, hy: 15, hx: 10, nx: 13, ny: 13, fx: -2, fy: 20, ax: -34, ay: -6, bx: 28, hd: -26 }]],
    jump: [[0, { hy: 16, ln: 22 }], [.09, { hy: 2, ln: 10, ax: -16, ay: -8, bx: 14, by: -15, nx: -8, ny: 6, fx: 28, fy: 4 }], [.6, { ln: 12, ax: -16, ay: -4, bx: 14, by: -7, nx: -6, ny: 10, fx: 26, fy: 8 }]],
    jz: [[0, { nx: 2, ny: -28, fx: 8, fy: -28, ln: -16, ax: -12, ay: -14, bx: 10, by: -20 }], [.1, { nx: 0, ny: -30, fx: 6, fy: -30, ln: -20, ax: -14, ay: -12, bx: 10, by: -20 }], [.15, { nx: 22, ny: 24, fx: 26, fy: 22, ln: 42, ax: -18, ay: -10, bx: 12, by: -22 }, 'out'], [.6, { nx: 22, ny: 24, fx: 26, fy: 22, ln: 38, ax: -18, ay: -9, bx: 12, by: -18 }]],
    z1: [[0, { nx: -10, ny: 10, fx: 20, fy: 6, ln: 4, hx: -3 }], [.1, { nx: -16, ny: 8, fx: 22, fy: 4, ln: -4, hx: -6 }], [.15, { nx: 31, ny: -2, fx: -4, fy: 14, ln: 30, hx: 15, hy: 12, bx: 33, ax: -28 }, 'out'], [.34, { nx: 24, ny: 6, fx: 4, fy: 14, ln: 20, hx: 9, bx: 28 }]],
    z2: [[0, { nx: 16, ny: 10, fx: 2, fy: 12, ln: 16, hx: 5, bx: 25 }], [.09, { nx: 12, ny: 14, fx: -6, fy: 6, ln: 8, hx: 3, bx: 25 }], [.145, { nx: -12, ny: 16, fx: 15, fy: -11, ln: 26, hx: 23, hy: 13, bx: 38, ax: -26 }, 'out'], [.34, { nx: -8, ny: 18, fx: 16, fy: -8, ln: 18, hx: 16, bx: 32 }]],
    z3: [[0, { nx: -12, ny: 20, fx: 20, fy: 8, ln: 20, hy: 15 }], [.18, { nx: -18, ny: 24, fx: 24, fy: 6, ln: 30, hy: 20, hx: -4 }], [.25, { nx: 18, ny: -26, fx: -4, fy: 14, ln: -14, hy: 0, hx: 16, bx: 31, ax: -22, hd: -8 }, 'out'], [.55, { nx: 14, ny: -26, fx: -2, fy: 16, ln: -10, hy: 4, hx: 11, bx: 27, hd: -6 }]],
    a: [[0, { nx: -6, ny: 8, fx: 26, fy: -2, ln: 8, hy: 14 }], [.12, { nx: -16, ny: 2, fx: 24, fy: -12, ln: -4, hy: 14, hx: -6 }], [.2, { nx: 31, ny: 0, fx: 31, fy: 2, ln: 36, hy: 13, hx: 14, bx: 34, ax: -32 }, 'out'], [.42, { nx: 30, ny: 2, fx: 31, fy: 4, ln: 34, hy: 13, hx: 13, bx: 33, ax: -30 }], [.62, { nx: 18, ny: 12, fx: 26, fy: 12, ln: 20 }]],
    hold: [[0, grabP], [.3, { ...grabP, nx: 26, ny: -8, fx: 27, fy: -6, ln: 0, hy: 6 }], [.6, { ...grabP, ln: 3 }]],
    fwd: [[0, grabP], [.17, { ...over, nx: -6, ny: -22, fx: 4, fy: -25, ln: -20, hx: -6 }], [.29, { nx: 31, ny: -1, fx: 31, fy: 2, ln: 38, hx: 17, hy: 12, bx: 35, ax: -30 }, 'out'], [.6, { nx: 26, ny: 8, fx: 28, fy: 8, ln: 24, hx: 10, bx: 29 }]],
    back: [[0, grabP], [.19, over], [.34, { nx: -24, ny: -16, fx: -16, fy: -22, ln: -36, hy: 16, hx: 6, hd: 10, ax: -18, bx: 26 }, 'out'], [.62, { nx: -18, ny: -6, fx: -6, fy: -12, ln: -20, hy: 13, ax: -18, bx: 24 }]],
    up: [[0, grabP], [.17, { nx: 18, ny: 20, fx: 23, fy: 19, ln: 32, hy: 23, hx: 4 }], [.28, { nx: 9, ny: -29, fx: 15, fy: -29, ln: -12, hy: -5, hd: -14, ax: -16, bx: 16 }, 'out'], [.6, { nx: 6, ny: -27, fx: 14, fy: -27, ln: -8, hy: 2, hd: -14 }]],
    down: [[0, grabP], [.2, over], [.33, slam, 'out'], [.62, { ...slam, ln: 42 }]],
    side: [[0, grabP], [.16, { nx: 8, ny: 18, fx: 18, fy: 16, ln: 26, hy: 21, hx: 8 }], [.32, { nx: 30, ny: -10, fx: 18, fy: -22, ln: 8, hy: 6, hx: 12, bx: 30, hd: 8 }, 'out'], [.6, { nx: 26, ny: 0, fx: 22, fy: -8, ln: 14, hx: 9, bx: 27 }]],
    dive: [[0, grabP], [.22, { ...over, hy: -2, ay: -8, by: -14, ax: -12, bx: 12 }], [.36, { ...over, ln: -14, hy: -4, ay: -10, by: -16, ax: -12, bx: 12 }], [.48, { ...slam, ln: 58, hy: 26 }, 'out'], [.8, { ...slam, hy: 23 }]],
    s: [[0, { nx: 2, ny: 10, fx: 8, fy: 10, ln: 2, hy: 13 }], [.17, { nx: -10, ny: 8, fx: -3, fy: 8, ln: -8, hx: -8, hy: 14 }], [.25, { nx: 31, ny: 1, fx: 31, fy: 5, ln: 33, hx: 18, hy: 13, bx: 37, ax: -30 }, 'out'], [.5, { nx: 28, ny: 4, fx: 29, fy: 7, ln: 26, hx: 12, bx: 32 }]],
    d: [[0, { nx: 6, ny: -20, fx: 12, fy: -20, ln: -8, hy: 4 }], [.2, { ...over, ln: -20, hy: -4, by: -14, hx: -4 }], [.29, slam, 'out'], [.6, { ...slam, ln: 44 }]],
    f: [[0, { nx: -8, ny: 6, fx: 24, fy: 2, ln: 4 }], [.35, { nx: -28, ny: -10, fx: 30, fy: -10, ln: -10, hd: -10, hy: 9 }, 'back'], [1, { nx: -28, ny: -12, fx: 30, fy: -12, ln: -12, hd: -11, hy: 8 }], [1.1, { nx: 31, ny: 2, fx: 31, fy: 4, ln: 40, hx: 16, hy: 14, bx: 36, ax: -34 }, 'out'], [1.3, over], [2.16, { ...over, ln: -12, hy: 12 }], [2.32, { nx: 31, ny: -4, fx: 31, fy: 0, ln: 42, hx: 20, hy: 13, bx: 38, ax: -34 }, 'out'], [3, { nx: 26, ny: 6, fx: 28, fy: 8, ln: 24, hx: 10, bx: 29 }]],
    slip: [[0, { nx: 31, ny: 6, fx: 30, fy: 8, ln: 48, hx: 18, hy: 18, bx: 36, ax: -34 }], [.3, { nx: 22, ny: 22, fx: 26, fy: 22, ln: 44, hy: 24, hx: 10, bx: 28, hd: 6 }], [.7, {}]],
    win: [[0, { nx: -10, ny: -10, fx: 26, fy: -10 }], [.35, { nx: -20, ny: -26, fx: 27, fy: -26, ln: -8, hy: 5, hd: -8 }, 'back'], [1, { nx: -20, ny: -25, fx: 27, fy: -25, ln: -8, hy: 5, hd: -8 }], [1.35, { nx: -11, ny: -19, fx: 20, fy: 22, ln: 4, hy: 7, hd: 10 }], [2.5, { nx: -10, ny: -20, fx: 20, fy: 22, ln: 4, hy: 7, hd: 12 }]],
    intro: [[0, { nx: 4, ny: 4, fx: 28, fy: -2, ln: 2 }], [.26, { nx: 17, ny: 2, fx: 20, fy: 2, ln: 10, hy: 13 }, 'out'], [.45, { nx: 0, ny: 6, fx: 30, fy: 0, ln: 4 }], [.62, { nx: 17, ny: 2, fx: 20, fy: 2, ln: 12, hy: 14 }, 'out'], [.95, {}]],
  };
}

/* ---------- 투지와 괴력 폭발 ---------- */
function gritUp(f, G, n) {
  f.gritT = OD.keep; if (f.burst > 0 || n <= 0) return; const a = f.grit; f.grit = Math.min(OD.max, a + n); if (f.grit === a) return; G.fx.word(f.x, scr(f, 112), f.grit < OD.max ? `투지 ${f.grit}` : '괴력 폭발!', '#ffb08a'); G.fx.burst(f.x, scr(f, 40), 5 + f.grit * 2, 'brute', 110, { up: 60, w: 40, h: 50 }); if (f.grit < OD.max) { Sound.play('thud', .8); return; }
  f.burst = OD.burst; Sound.play('roar'); Sound.play('stone'); G.fx.shake = Math.max(G.fx.shake, 5); G.fx.ring(f.x, f.y, 'brute', 10, 96, .4); G.fx.ring(f.x, scr(f, 44), 'brute', 8, 70, .3, 1); G.fx.crack(f.x, f.y, 40); G.fx.smoke(f.x, f.y, 16, '#a8948c', { w: 90 }); G.fx.burst(f.x, f.y, 26, 'brute', 190, { up: 150, w: 50 });
}
const landed = (f, G) => { const o = G.foe(f); return o.comboT > 1.05 && o.state !== 'ko'; };
/* 주먹 바람과 땅울림 */
function punchFx(G, f, h, dx, big) { const s = f.face, x = f.x + s * dx, y = scr(f, h), n = big ? 9 : 6, L = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * (big ? 5 : 4), 18 + Math.random() * (big ? 34 : 22), Math.random() * 6]); G.fx.add(.15, (g, k) => { for (const [oy, l, d] of L) { const w = l * (1 - k), a = x - s * (d + l * .4) + s * k * 20; g.fillStyle = PAL.brute[Math.abs(oy) < 6 ? 0 : 1]; g.fillRect(Math.round(s > 0 ? a - w : a), Math.round(y + oy * (1 - k * .4)), Math.max(1, w | 0), big && Math.abs(oy) < 8 ? 2 : 1); } }, { y: f.y + 2 }); G.fx.ring(x, y, 'brute', 4, big ? 34 : 20, .18, 1.5); }
function quake(G, x, y, r, big) { Sound.play(big ? 'wall' : 'stone'); G.fx.shake = Math.max(G.fx.shake, big ? 9 : 5); G.fx.crack(x, y, r * .7); G.fx.ring(x, y, 'stone', 12, r, .34); G.fx.ring(x, y, 'brute', 6, r * .8, .28); G.fx.smoke(x, y, big ? 20 : 12, '#b0a098', { w: r * 1.5 }); G.fx.burst(x, y, big ? 26 : 14, 'stone', big ? 210 : 150, { up: big ? 170 : 110, w: r }); }

/* ---------- 잡기 ----------
   잡힌 상대가 매달리는 자리를 시각마다 알려 준다: x 앞뒤, z 높이, rot 몸의 회전, y 깊이 */
const gripAt = keys => t => { if (t <= keys[0][0]) return { rot: 0, y: .5, ...keys[0][1] }; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i], k = smooth((t - t0) / (t1 - t0)), q = {}; for (const n of ['x', 'z', 'rot', 'y']) q[n] = lerp(a[n] || 0, b[n] || 0, k); q.y = q.y || .5; return q; } return { rot: 0, y: .5, ...keys[keys.length - 1][1] }; };
const NECK = { x: 32, z: 13, rot: 0 };
/* 던지기 하나를 만든다. rel: 손을 놓는 시각 */
const throwOf = ({ name, anim, dur, rel, path, d, dir = 1, gain = 0, fx, y }) => ({
  name, anim, dur, inv: dur, grip: gripAt(path), throw: 1,
  ev: [[.02, (f, G) => { Sound.play('heavy'); f.inv = Math.max(f.inv, dur / 1.2 + .05); }], [rel, (f, G) => {
    const o = G.foe(f); if (o.state !== 'held' || o.grab !== f) return; const p = f.pow ? OD.pow : 1, s = f.face * dir; o.toss(G, { ...d, dmg: d.dmg * p, kb: d.kb * (p > 1 ? 1.35 : 1), launch: d.launch * (p > 1 ? 1.12 : 1), stop: p > 1 ? .16 : .1, stun: .5, big: 1, face: s, lie: p > 1 ? .5 : 0 }, f); if (y) o.vy = (f.want || 1) * 170; if (f.pow) { G.fx.ring(o.x, scr(o, 40), 'brute', 12, 100, .36, 1); G.fx.shake = Math.max(G.fx.shake, 9); G.fx.burst(o.x, scr(o, 40), 26, 'brute', 260); } if (fx) fx(f, G, o); gritUp(f, G, gain); f.pow = 0;
  }]],
  tick(f) { f.vx *= .7; f.vy *= .7; },
});
const HOLD = {
  hold: {
    name: '멱살잡이', anim: 'hold', dur: 3, ev: [], grip: t => ({ x: 32, z: 13 + Math.sin(t * 9) * 1.2, rot: Math.sin(t * 16) * 2.4 }),
    tick(f, G, t) {
      const o = G.foe(f), c = f.ctrl; f.vx *= .6; f.vy *= .6; if (o.state !== 'held' || o.grab !== f) { f.move = null; f.go('free'); f.setAnim('idle', .12); return; }
      if (o.tug >= 1) { o.letGo(); o.vx = f.face * 160; G.fx.word(o.x, scr(o, 112), '뿌리침', '#fff0a0'); Sound.play('swap'); f.move = null; f.go('free'); f.setAnim('idle', .12); return; } if (t < .1) return;
      let k = null; if (G.ai[f.side]) { if (t > f.think) k = holdPlan(f, G, o); } else if (f.cd.s <= 0 && c.take('s')) k = 'side'; else if (f.cd.d <= 0 && c.take('d')) k = 'dive'; else { const q = f.held0; if (q && (q[0] !== c.x || q[1] !== c.y || t > .34)) f.held0 = null; if (!f.held0) k = c.y < 0 ? 'up' : c.y > 0 ? 'down' : c.x ? (c.x === f.face ? 'fwd' : 'back') : null; }
      if (!k && t > OD.hold) k = 'fwd'; if (!k) return; if (k === 'side') { f.cd.s = MOVES.ondal.s.cd; f.want = c.y || (f.y > 275 ? -1 : 1); } if (k === 'dive') f.cd.d = MOVES.ondal.d.cd; f.perform(HOLD[k], k === 'side' ? 's' : k === 'dive' ? 'd' : 'a', 1.2);
    },
  },
  fwd: throwOf({ name: '앞으로 던지기', anim: 'fwd', dur: .6, rel: .28, path: [[0, NECK], [.17, { x: -4, z: 48, rot: -70 }], [.28, { x: 38, z: 36, rot: -86 }]], d: { dmg: 54, kb: 420, launch: 190 } }),
  back: throwOf({ name: '뒤로 던지기', anim: 'back', dur: .62, rel: .33, dir: -1, path: [[0, NECK], [.19, { x: 4, z: 66, rot: -90 }], [.33, { x: -36, z: 34, rot: -150 }]], d: { dmg: 54, kb: 400, launch: 200 }, fx(f) { f.face = -f.face; f.setAnim('idle', .16); f.move.t = .5; } }),
  up: throwOf({ name: '하늘로 던지기', anim: 'up', dur: .5, rel: .26, path: [[0, NECK], [.17, { x: 26, z: 0, rot: -10 }], [.26, { x: 22, z: 48, rot: -24 }]], d: { dmg: 46, kb: 26, launch: 600 }, fx(f, G) { G.fx.pillar(f.x + f.face * 22, f.y, 16, 120, 'brute', .3); } }),
  down: throwOf({ name: '내려찍기', anim: 'down', dur: .62, rel: .32, path: [[0, NECK], [.2, { x: 6, z: 66, rot: -90 }], [.32, { x: 40, z: -14, rot: -92 }]], d: { dmg: 62, kb: 70, launch: 100 }, fx(f, G, o) { o.z = 1; quake(G, o.x, o.y, 58, f.pow); } }),
  side: throwOf({ name: '허리후리기', anim: 'side', dur: .6, rel: .31, y: 1, gain: 2, path: [[0, NECK], [.16, { x: 20, z: 24, rot: -40 }], [.31, { x: 34, z: 44, rot: -120 }]], d: { dmg: 70, kb: 230, launch: 200 }, fx(f, G) { G.fx.slash(f.x + f.face * 14, scr(f, 46), f.face, { pal: 'brute', r: 58, a0: 100, a1: -100, y: f.y + 1 }); } }),
  dive: { ...throwOf({ name: '메치기', anim: 'dive', dur: .82, rel: .47, gain: 2, path: [[0, NECK], [.22, { x: 4, z: 62, rot: -90 }], [.36, { x: 0, z: 62, rot: -110 }], [.47, { x: 38, z: -14, rot: -170 }]], d: { dmg: 86, kb: 90, launch: 150 }, fx(f, G, o) { f.z = 0; o.z = 1; quake(G, o.x, o.y, 84, 1); } }), tick(f, G, t) { f.vx = t > .1 && t < .46 ? f.face * 130 : f.vx * .6; f.vy *= .6; f.z = t > .1 && t < .47 ? Math.sin((t - .1) / .37 * Math.PI) * 44 : 0; } },
};
/* CPU가 고르는 후속기: 등 뒤가 벽이면 뒤로, 앞이 벽이면 앞으로 던져 벽에 부딪힌다 */
function holdPlan(f, G, o) { const R = Math.random(), s = f.face, front = s > 0 ? WORLD - o.x : o.x, rear = s > 0 ? f.x : WORLD - f.x; if (f.cd.d <= 0 && (f.pow || R < .5)) return 'dive'; if (f.cd.s <= 0 && R < .7) return 'side'; if (front < 180) return 'fwd'; if (rear < 170) return 'back'; return R < .35 ? 'up' : R < .7 ? 'down' : 'fwd'; }
/* 붙잡을 수 있는가: 이미 맞아 흔들린 상대만. 괴력 폭발이면 굳건함과 성벽을 부수고 뜬 상대도 잡는다 */
function clutch(f, G, P) {
  const o = G.foe(f); if (!landed(f, G) || o.hp <= 0) return false; if (o.wrench) return o.wrench(G, f, P); const tough = o.firm > 0 || o.shield > 0 || o.state === 'act'; if (P && tough) { o.firm = o.shield = 0; G.fx.word(o.x, scr(o, 122), '버티기 무너짐', '#ffb08a'); } else if (tough || o.state === 'stick') return false; if (o.gripT > 0 && !P) { G.fx.word(o.x, scr(o, 122), '뿌리침', '#fff0a0'); return false; } if (o.state !== 'hit' && !(P && (tough || o.state === 'air'))) return false;
  f.pow = P ? 1 : 0; if (P) { f.grit = 0; f.burst = 0; } o.seize(f); f.held0 = f.ctrl.x || f.ctrl.y ? [f.ctrl.x, f.ctrl.y] : null; f.think = .16 + Math.random() * .3; Sound.play('thud', .7); G.stop = Math.max(G.stop, P ? .14 : .07); G.fx.word(o.x, scr(o, 116), P ? '괴력으로 붙잡음!' : '붙잡음!', '#ffd0a0'); G.fx.ring(o.x, scr(o, 48), 'brute', 34, 8, .2, 1); f.perform(HOLD.hold, 'a', 1); return true;
}
const gritHit = (x0, x1, dy, d, n = 1) => (f, G) => { if (G.strike(f, { x0, x1, dy, z0: 0, z1: 96 }, d) && landed(f, G)) gritUp(f, G, n); };

MOVES.ondal = {
  z: [
    { name: '맨손 연타', dur: .35, chain: .2, anim: 'z1', ev: [[.12, (f, G) => { Sound.play('slash', .7); punchFx(G, f, 48, 44); f.push(230); }], [.15, gritHit(0, 60, 17, { dmg: 19, kb: 70, stun: .3, stop: .06 })]] },
    { name: '맨손 연타', dur: .35, chain: .2, anim: 'z2', ev: [[.11, (f, G) => { Sound.play('slash', .6); punchFx(G, f, 56, 34); f.push(270); }], [.145, gritHit(0, 58, 17, { dmg: 19, kb: 70, stun: .32, stop: .06, hit2: 1 })]] },
    { name: '맨손 연타', dur: .58, chain: 9, anim: 'z3', ev: [[.21, (f, G) => { Sound.play('heavy'); G.fx.slash(f.x + f.face * 24, scr(f, 50), f.face, { pal: 'brute', r: 52, a0: 96, a1: -84, th: .5, y: f.y + 1 }); f.push(300); }], [.24, gritHit(0, 64, 18, { dmg: 31, kb: 150, stun: .56, stop: .12, big: 1 })]] },
  ],
  a: {
    name: '멱살잡이', motif: '각저총 벽화의 씨름', desc: '짧게 파고들어 붙잡는다. 잡은 뒤 방향키로 던진다. 앞이나 뒤로 던지고, ↑는 하늘로, ↓는 땅으로 내리친다. S와 D로도 이어진다. 헛잡아도 앞으로 나가며 때린다. 파고드는 동안은 맞아도 버틴다.', cd: 6.2, dmg: '20 + 던지기 46~62', range: '앞으로 110, 깊이 ±17', dur: .64, anim: 'a', armor: [.06, .36],
    ev: [[.02, () => Sound.play('run')], [.14, (f, G) => { Sound.play('dash'); G.fx.smoke(f.x, f.y, 8, '#c0a8a0', { vx: -f.face * 60 }); }]],
    tick(f, G, t) {
      const P = f.burst > 0, m = f.move, o = G.foe(f), rx = OD.reach[+P], ry = OD.depth[+P]; if (t > .13 && t < .36 && !m.got) { f.vx = f.face * (P ? 520 : 400); f.vy = clamp((o.y - f.y) * 5, -70, 70); } else { f.vx *= .78; f.vy *= .78; } if (P && Math.random() < .6) G.fx.burst(f.x, scr(f, 40), 2, 'brute', 60, { w: 40, h: 60 });
      if (m.got || t < .17 || t > .4) return; const near = q => (q.x - f.x) * f.face > -14 && Math.abs(q.x - f.x) < rx + BODY[q.char].hw && Math.abs(q.y - f.y) <= ry; if (![o, ...o.units.filter(u => u.hurt)].some(near) && t < .36) return; m.got = 1; punchFx(G, f, 52, 40, P);
      if (!G.strike(f, { x0: -8, x1: rx, dy: ry, z0: 0, z1: P ? 96 : 70 }, { dmg: 20, kb: 40, stun: .36, stop: .05 }) || !landed(f, G)) return; gritUp(f, G, 1); clutch(f, G, P);
    },
  },
  s: {
    name: '허리후리기', motif: '허리를 잡아 넘기는 씨름 기술', desc: '몸을 실어 앞으로 밀친다. 굳건하거나 돌진 중인 상대도 뒤로 민다. 붙잡은 상태에서 쓰면 들어 올려 옆으로 던져 버린다. ↑↓로 던질 쪽을 정한다.', cd: 6.5, dmg: '46, 잡은 뒤 70', range: '앞으로 84, 깊이 ±19', dur: .54, anim: 's',
    ev: [[.2, (f, G) => { Sound.play('heavy'); f.push(420); punchFx(G, f, 46, 46, 1); }], [.24, (f, G) => { G.strike(f, { x0: -4, x1: 76, dy: 19, z0: 0, z1: 96 }, { dmg: 46, kb: 430, shove: 380, stun: .44, stop: .1, big: 1 }); G.fx.shake = Math.max(G.fx.shake, 3); }]],
  },
  d: {
    name: '지면 강타', ground: 1, motif: '맨손으로 땅을 울리는 힘', desc: '두 손으로 땅을 내리쳐 짧은 충격파를 낸다. 주위의 적을 띄운다. 붙잡은 상태에서 쓰면 뛰어올라 메다꽂고 투지가 2 오른다.', cd: 7, dmg: '52, 잡은 뒤 86', range: '앞 96, 뒤 44, 깊이 ±30', dur: .62, anim: 'd', armor: [.1, .3],
    ev: [[.05, () => Sound.play('run')], [.27, (f, G) => { const x = f.x + f.face * 38; quake(G, x, f.y, 82, 0); if (G.strike(f, { x0: -44, x1: 96, dy: 30, z0: 0, z1: 40 }, { ground: 1, dmg: 52, kb: 90, stun: .46, stop: .1, launch: 200, big: 1 }) && landed(f, G)) gritUp(f, G, 1); }], [.4, (f, G) => { G.fx.ring(f.x + f.face * 38, f.y, 'stone', 60, 104, .26); }]],
  },
  f: {
    name: '천하장사', motif: '『삼국사기』 온달 열전', desc: '두 팔을 벌리고 버티다 0.5초 뒤 덮친다. 붙잡으면 머리 위로 들어 올려 크게 돌리고 앞으로 내던진다. 구역 밖으로 물러나거나 ↑↓로 비켜서면 헛손질한다.', dmg: '30 + 14×5 + 120', range: '앞으로 270, 깊이 ±38', dur: 2.9, anim: 'f', cine: '#4a0a14',
    grip: gripAt([[1.12, { x: 32, z: 12, rot: 0 }], [1.3, { x: 6, z: 70, rot: -90 }], [2.16, { x: 2, z: 72, rot: -90 }], [2.3, { x: 40, z: 44, rot: -88 }]]),
    zone: (f, G) => { const y = clamp(f.y, FLOOR.y0 + 10, FLOOR.y1 - 10); return zoneOf(f.x + f.face * 120, y, '뒤로 물러나거나 ↑ ↓ 로 비켜서세요', ZONE.bar(f.x - f.face * 40, f.x + f.face * 270, y, 38)); },
    ev: [[1.01, (f, G) => { Sound.play('roar'); Sound.play('dash'); f.move.dir = f.face; f.move.aim = f.zone.has(G.foe(f)); G.fx.smoke(f.x, f.y, 14, '#b0988c', { vx: -f.face * 90 }); }], [1.13, (f, G) => {
      const o = G.foe(f); punchFx(G, f, 50, 40, 1); const r = f.zone.has(o) && G.ult(f, { dmg: 30, kb: 0, stun: .6, stop: .1 }); if (r && landed(f, G) && o.hp > 0) { o.firm = o.shield = 0; o.seize(f); f.move.got = 1; Sound.play('thud', .6); G.fx.word(o.x, scr(o, 116), '붙잡음!', '#ffd0a0'); gritUp(f, G, 2); } else { f.move.t = 2.2; f.move.i = 99; f.setAnim('slip', .08); G.fx.word(f.x, scr(f, 116), '헛손질', '#fff0a0'); quake(G, f.x + f.face * 40, f.y, 60, 0); }
    }], ...[1.4, 1.55, 1.7, 1.85, 2].map((t, i) => [t, (f, G) => { const o = G.foe(f); if (o.state !== 'held') return; Sound.play('slash', .6 + i * .08); o.hurt(G, { dmg: 14, kb: 0, stun: .3, stop: .02 }, f); G.fx.ring(f.x, f.y, 'brute', 30, 70 + i * 16, .3); G.fx.smoke(f.x, f.y, 8, '#b0988c', { w: 110 }); G.fx.shake = 2 + i; }]),
      [2.29, (f, G) => { const o = G.foe(f); if (o.state !== 'held') return; f.face = f.move.dir; Sound.play('big'); Sound.play('wall'); o.toss(G, { dmg: 120, kb: 470, launch: 250, stun: .6, stop: .18, big: 1, face: f.face, lie: .5 }, f); punchFx(G, f, 60, 50, 1); quake(G, f.x + f.face * 20, f.y, 130, 1); G.fx.ring(f.x + f.face * 40, scr(f, 50), 'brute', 16, 130, .4, 1); G.fx.shake = 14; G.fx.zoom = .1; }]],
    tick(f, G, t) { const m = f.move, o = G.foe(f); f.vy *= .7; if (t < 1.12) { f.vx = 0; if (m.aim) { f.x = lerp(f.x, o.x - f.face * 34, .34); f.y = lerp(f.y, o.y, .34); } else f.vx = f.face * 700; return; } f.vx *= .7; if (m.got && t > 1.32 && t < 2.16) { f.face = m.dir * (Math.floor((t - 1.32) / .075) & 1 ? -1 : 1); if (Math.random() < .5) G.fx.burst(f.x, f.y, 3, 'brute', 150, { up: 40, w: 120 }); } else if (m.got && t < 2.3) f.face = m.dir; },
    under(f, G, g, t) { if (!f.move.got || t < 1.3 || t > 2.2) return; for (let l = 0; l < 3; l++) { const r = 58 + l * 16, a = G.t * 16 + l * 2; for (let i = 0; i < 22; i++) { const u = i / 22, b = a - u * 2.8; g.globalAlpha = .7 * (1 - u); g.fillStyle = PAL.brute[u < .2 ? 0 : u < .5 ? 1 : 2]; g.fillRect(Math.round(f.x + Math.cos(b) * r), Math.round(scr(f, 18 + l * 38) + Math.sin(b) * r * .28), 5, 3); } } g.globalAlpha = 1; },
  },
  dash: { name: '맹렬한 돌진', motif: '선봉에 서던 장수', desc: '어깨로 들이받으며 달린다. 부딪친 상대를 밀어내고 잠깐 비틀거리게 한다. 회피 판정은 처음 순간뿐이다.', cd: 3.5, dmg: '22', range: '이동 거리 130, 깊이 ±16' },
};
KIT.ondal = {
  hit: 'thud', snd: ['heavy', 'stone', 'roar'], beast: ['ox', 0], close: 1, lampName: '투지',
  reset(f) { f.grit = f.gritT = f.burst = f.pow = f.braveT = 0; f.held0 = null; f.think = .3; },
  lamps: f => [f.burst > 0 ? 5 : f.grit, f.burst > 0],
  tick(f, G, dt) {
    f.braveT = Math.max(0, f.braveT - dt); if (f.burst > 0) { if ((f.burst -= dt) <= 0) { f.burst = 0; f.grit = OD.after; f.gritT = OD.keep; } else if (Math.random() < .5) G.fx.burst(f.x, f.y - 20, 1, 'brute', 40, { g: -120, w: 46, h: 40, life: .6 }); } else if (f.grit > 0 && (f.gritT -= dt) <= 0) { f.grit--; f.gritT = OD.fade; }
    if (f.state === 'dash') { if (!f.ram) { const o = G.foe(f), s = Math.sign(f.dd[0]) || 0, hit = q => Math.abs(q.x - f.x - s * 14) < 26 + BODY[q.char].hw && Math.abs(q.y - f.y) <= 16; if ([o, ...o.units.filter(u => u.hurt)].some(hit)) { f.ram = 1; const e = s || (o.x >= f.x ? 1 : -1); if (G.strikeAt(f, f.x + s * 14 - 30, f.x + s * 14 + 30, f.y, 16, 0, 80, { dmg: 22, kb: 300, stun: .36, stop: .07, face: e, hit2: 1 })) { G.fx.ring(f.x + e * 26, scr(f, 44), 'brute', 6, 44, .22, 1.4); G.fx.smoke(f.x, f.y, 10, '#c0a8a0', { w: 40 }); f.dt = Math.min(f.dt, f.st + .03); } } } if (Math.random() < .6) G.fx.smoke(f.x, f.y, 1, '#c0a8a0', { s: 8 }); }
  },
  /* 버틴 공격마다 투지가 하나 오른다. 2초에 한 번 */
  stood(f, G) { if (f.braveT > 0) return; f.braveT = 2; G.fx.word(f.x, scr(f, 124), '버팀', '#ffd8a8'); gritUp(f, G, 1); },
  air(f, G) { Sound.play('heavy'); G.fx.slash(f.x + f.face * 20, scr(f, 44), f.face, { pal: 'brute', r: 52, a0: -130, a1: 80, th: .5, y: f.y + 1 }); G.strike(f, { x0: -10, x1: 62, dy: 19, z0: -90, z1: 60 }, { dmg: 34, kb: 100, stun: .46, stop: .09 }); },
  dash(f, G) { f.ram = 0; f.inv = Math.min(f.inv, .1); Sound.play('run'); G.fx.smoke(f.x, f.y, 10, '#c0a8a0', { w: 30 }); },
  under(f, G, g, X, Y) {
    if (f.state === 'ko' || !(f.grit > 0) && !(f.burst > 0)) return; const b = f.burst > 0, a = b ? .5 + .14 * Math.sin(G.t * 12) : .1 + f.grit * .05; glow(g, X, Y - 40, b ? 78 : 44 + f.grit * 4, '#d8242c', a); if (!b) return;
    for (let i = 0; i < 14; i++) { const u = (hash(i, 3) + G.t * (1.1 + hash(i, 5) * .7)) % 1, x = X + (hash(i, 1) - .5) * 74 * (1 - u * .4), h = 16 + hash(i, 2) * 20, y = Y - u * 92; g.globalAlpha = (1 - u) * .85; g.fillStyle = PAL.brute[u < .3 ? 1 : 2]; g.fillRect(x | 0, y - h * (1 - u) | 0, 3, h * (1 - u) | 0); g.fillStyle = '#1a0810'; g.fillRect((x | 0) + 3, y - h * (1 - u) * .6 | 0, 2, h * (1 - u) * .6 | 0); } g.globalAlpha = 1; ellRing(g, X, f.y + 1, 36, 11, PAL.brute[1], 2, 9, G.t * 1.4);
  },
  status: f => f.burst > 0 ? [`괴력 폭발 ${f.burst.toFixed(1)}초`] : [`투지 ${f.grit} / 5`],
  /* CPU: 붙어야 산다. 원거리 공격에는 깊이를 바꾸며 돌진한다 */
  guard(f, c, G, th, cpu) { const o = G.foe(f), to = Math.sign(o.x - f.x) || 1, dx = Math.abs(o.x - f.x), R = Math.random(); if (th === 'shot' && f.cd.dash <= 0 && R < [.3, .55, .8][cpu.lv]) { c.x = cpu.mx = to; c.y = cpu.my = f.y > 275 ? -1 : 1; c.press('dash'); return true; } if (th === 'melee' && f.cd.a <= 0 && dx < 90 && R < [.15, .35, .55][cpu.lv]) { c.press('a'); return true; } return false; },
  fit: (f, foe, dx, ady) => dx < 170 && ady < 26 && foe.state !== 'held',
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    const far = foe.C.far > 150, b = f.burst > 0, can = foe.gripT <= 0 || b, up = ['air', 'stick', 'held'].includes(foe.state);
    if (dx < 62 && ady < 16) { if (can && !up && f.cd.a <= 0 && R() < (b ? .85 : .4)) return c.press('a'); if (f.cd.d <= 0 && R() < .1) return c.press('d'); if (f.cd.s <= 0 && (foe.x < 130 || foe.x > WORLD - 130 ? R() < .3 : R() < .06)) return c.press('s'); return c.press('z'); }
    if (can && !up && line && dx < 128 && f.cd.a <= 0 && R() < (b ? .8 : .45)) return c.press('a'); if (dx < 100 && ady < 26 && f.cd.d <= 0 && R() < .22) return c.press('d');
    if (dx > 100 && f.cd.dash <= 0 && R() < (far ? .55 : .3)) { c.x = cpu.mx = to; c.y = ady > 12 ? Math.sign(foe.y - f.y) : far && dx > 170 ? (R() < .5 ? -1 : 1) : 0; return c.press('dash'); }
  },
  link(f, c) { if (f.cd.a <= 0 && Math.random() < .7) c.press('a'); else c.press('z'); },
  icon: {
    z: ({ g }) => dollIcon(g, 'ondal', 'z1', .16, .46, 10, 38), a: ({ g }) => dollIcon(g, 'ondal', 'a', .24, .46, 8, 39), s: ({ g }) => dollIcon(g, 'ondal', 's', .3, .44, 7, 38), d: ({ g, pal }) => { ellRing(g, 20, 31, 15, 4, pal[1], 2); dollIcon(g, 'ondal', 'd', .34, .44, 8, 35); },
    f: ({ g, pal }) => { glow(g, 18, 14, 20, '#ff5a3a', .8); ellRing(g, 18, 9, 15, 5, pal[1], 2, 9, .3); dollIcon(g, 'ondal', 'f', 1.5, .42, 17, 38); }, dash: ({ g, pal }) => { g.fillStyle = pal[1]; for (const [y, w] of [[8, 9], [14, 13], [20, 8], [26, 12]]) g.fillRect(1, y, w, 2); dollIcon(g, 'ondal', 'dash', .1, .44, 14, 36); },
  },
};
/* 인형에게 동작을 시켜 만드는 기술 아이콘 */
function dollIcon(g, c, a, t, s, ox, oy) { const d = new Doll(c, costumeOf(c, 0), s * 2, 72, 72, ox * 2, oy * 2); samplePose(animKeys(c, a), t, d.pose); d.eye = 'yell'; d.settle(30); const q = d.render(); g.imageSmoothingEnabled = false; g.drawImage(q, 0, 0, 72, 72, 0, 0, 36, 36); }
/* 카드 뒤의 황소 */
Object.assign(BEASTS, { ox: [190, 140, 1.5, 88, 120, (P, ph) => {
  const c = ramp(OXRED), h = ramp(HEMP), k = ramp(PITCH), w = Math.sin(ph) * 2; for (const [x, s] of [[-34, -.2], [22, -.2], [-22, 0], [32, 0]]) { P.part(.5).limb(x, -34, x + 3, -16, 8, 6, c, s).limb(x + 3, -16, x, -4, 6, 4.4, c, s); P.part(.4).poly([x - 5, -5, x + 6, -5, x + 7, 0, x - 6, 0], k); }
  P.part(.4).rope([[-44, -48], [-56, -40 + w], [-54, -24], [-60, -16 + w]], 2.4, 1.4, c).disc(-60, -14 + w, 4, k); P.part(.6).blob([-46, -50, -38, -64, -10, -66, 14, -74, 34, -66, 42, -46, 34, -30, 0, -24, -34, -28], c, (x, y) => .56 - (y + 46) * .012);
  P.part(.55).blob([30, -66, 44, -74, 60, -68, 70, -50 + w, 66, -40 + w, 54, -40, 42, -46], c, (x, y) => .68 - (y + 56) * .012); P.part(.45).disc(65, -45 + w, 6.4, h, -.1); P.decal(() => { P.disc(67, -46 + w, 1.4, k[0]); P.disc(54, -59, 1.8, C('#ffd25c')); }); for (const s of [0, 1]) P.part(.5).rope([[46 + s * 9, -70 + s], [44 + s * 14, -82], [54 + s * 14, -90], [64 + s * 10, -88]], 3.6, .8, h, s ? .1 : -.1); P.part(.4).poly([36, -66, 28, -62, 30, -56, 42, -62], c, .4);
}] });

/* ---------- 역사 기록: [사실과 기록, 게임의 해석] ---------- */
HISTORY.ondal = {
  z: ['『삼국사기』 온달 열전은 그의 생김새는 우스꽝스러웠으나 속마음은 밝았다고 적는다. 집이 가난해 밥을 빌어 눈먼 어머니를 모셨다.', '꾸밈없는 사람됨을 맨손 주먹으로 옮겼다. 온달이 맨손으로 싸웠다는 기록은 없다.'],
  a: ['중국 지안의 고구려 무덤 각저총에는 두 장사가 맞붙어 씨름하는 벽화가 있다. 5세기 무렵의 그림으로 본다.', '허리와 어깨를 맞잡은 벽화 속 자세에서 잡기를 떠올렸다.'],
  s: ['상대의 허리를 감아 넘기는 기술은 오늘날 씨름에도 전한다.', '밀치고 옆으로 던지는 동작으로 만들었다. 고구려 씨름의 실제 기술이 어떠했는지는 알려져 있지 않다.'],
  d: ['온달은 산에서 느릅나무 껍질을 벗겨 지고 돌아오는 길에 평강공주를 처음 만났다고 전한다.', '산에서 기른 힘을 땅을 울리는 충격파로 표현했다.'],
  f: ['열전에 따르면 온달은 후주의 군대가 쳐들어왔을 때 배산 들에서 선봉에 서서 큰 공을 세웠고, 뒤에 신라에게 빼앗긴 땅을 되찾으러 나섰다가 아단성 아래에서 전사했다.', '선봉장의 기세를 하나의 큰 던지기에 담았다. 기술은 창작이다.'],
  dash: ['해마다 3월 3일 고구려는 낙랑 언덕에서 사냥 대회를 열었다. 온달은 늘 앞서 달리고 가장 많이 잡아 왕의 눈에 띄었다고 한다.', '앞장서 달리던 모습을 어깨 돌진으로 옮겼다.'],
};
EMB.ondal = ['#3a1018', 'crow'];
addFesta('ondal');
