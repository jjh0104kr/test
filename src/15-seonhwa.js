'use strict';
/* =====================================================================
   선화공주 (백제, 언령의 무희)
   『삼국유사』 무왕조 서동 설화의 선화공주에서 이름과 분위기를 빌렸다.
   소매춤 동작, 언령, 전투 방식은 모두 게임의 창작이다.
   ===================================================================== */
const SW = { firm: 3, a: .85, d: [.35, .6, .85], ult: 3.2, markMax: 3, markT: 9, resist: 6, resistK: .45, stop: [1.2, 1.6, 2], turn: 1.5, push: [860, 980, 1100], shove: 900, wall: [.35, .5, .65],
  gust: { v: 745, t: [.02, .2], r: 60, k: .4, up: 330 } };   // 꽃바람: 속도, 움직이는 시간, 둘레, 피해, 띄우는 힘
const WORDS = { stop: { h: '止', name: '멈춰라', tag: '止, 속박', text: '제자리에 묶어 이동, 대시, 점프를 막는다', col: '#ffc850', pal: 'gold' }, push: { h: '退', name: '퇴각하라', tag: '退, 밀기', text: '아주 멀리 밀어낸다. 벽에 부딪히면 더 오래 굳는다', col: '#ff6a5a', pal: 'red' }, turn: { h: '轉', name: '돌아보라', tag: '轉, 돌리기', text: '1.5초 동안 모든 공격이 나의 반대쪽으로 나간다', col: '#c89aff', pal: 'violet' } };
PAL.petal = ['#fff2ee', '#ff9aa4', '#e23a52', '#8c1430'];
const REDSILK = ['#4c0816', '#8c1424', '#cc2438', '#ee5a54', '#ffc0a0'], PURPLE = ['#2a0c2c', '#541a50', '#84307a', '#b860a4', '#f0b4dc'], IVORY = ['#8c7078', '#c8b0a8', '#f0e0cc', '#fff8ea', '#ffffff'], MOONSILK = ['#100c28', '#241c50', '#3c3480', '#6c64b8', '#b8b4f0'];

/* ---------- 골격과 얼굴: 보통 성인 여성 비율 ---------- */
BODY.seonhwa = { m: 0, sw: 6.4, tl: 26.4, hipw: 3.9, kx: .93, ky: .91, ua: 15, fa: 14.6, aw: .82, hd: .86, th: 22.8, sn: 21.4, lw: .96, hs: 1.1, fs: .88, nk: -1.8, nf: -.8, nw: .92, sl: 1.16, hw: 12, up: 22, face: 'bloom', iris: '#a8452c', skin: ['#8a4c50', '#c8887c', '#f6ccb4', '#ffe6d4', '#fffaf0'] };
FACES.bloom = { jaw: [-6.8, -13, -5, -21, 2, -23, 8.2, -20, 10.2, -14, 10, -9, 8.2, -4.2, 5.6, -.8, 3.8, -.9, -1.6, -4.6, -6, -8.8], eye: [4.9, 5, -.5, 0], brow: [-15.6, .7, -1.5, '#6a3a3c'] };
const flare = it => ({ ...it, chains: { ...it.chains, kA: { ...it.chains.kA, rest: R => knees(R, -1) + 15 }, kB: { ...it.chains.kB, rest: R => knees(R, 1) - 13 } } });

/* ---------- 머리: 높이 틀어 올린 머리 ---------- */
const hairUp = ({ r, band, kind = 'loop', deco }) => ({
  chains: { ln: { at: R => fpt(R.H, -3.4, -10), n: 6, len: 3.6, rest: 96, st: .12 }, lf: { at: R => fpt(R.H, 10, -13), n: 5, len: 3.2, rest: 84, st: .14 }, nb: { at: R => fpt(R.H, -8, -8), n: 5, len: 3.6, rest: 112, st: .14 }, rb: { at: R => fpt(R.H, -7, -24), n: 8, len: 5, rest: 138, curl: -3, st: .05, light: 1.4 } },
  layers: {
    hairBack(P, R) { P.part(.4).rope(down(R, 'rb'), 1.3, 1.9, ramp(band)); P.part(.45).rope(down(R, 'nb'), 3, .6, r, -.1); P.F = R.H; if (kind === 'loop') { P.part(.5).rope([[-5, -21], [-13, -25], [-15.6, -33], [-9, -36.6], [-4, -31], [-3, -23]], 2.9, 2.9, r, -.05); } else if (kind === 'twin') P.part(.5).disc(-9, -25, 5.8, r, -.06); },
    hairFront(P, R) {
      hairCap(P, R, r, [[-6, -16.6, 2.6, -21, -2.6, -8.8, -4.4, -7.4], [1.6, -21, 6.4, -21.4, 2.2, -15.6], [5.6, -21.4, 11.6, -18, 11.6, -10.6, 10, -16.6]]); P.F = R.H;
      if (kind === 'loop') P.part(.5).rope([[-2, -22], [-9, -29], [-6.4, -39], [1.6, -39.6], [3.4, -31], [1, -23]], 3.1, 3, r); else if (kind === 'twin') P.part(.5).disc(3.4, -29, 6, r, .04); else P.part(.5).blob([-7, -22, -9.4, -30, -5, -37.4, 2, -38, 6.4, -31, 4.8, -23], r, (x, y) => .52 + Math.sin(x * .8 + y * .5) * .16);
      P.part(.4).poly([-7, -25.4, 4.6, -26, 4.6, -23, -6.8, -21.8], ramp(band)); P.F = null; P.part(.4).rope(down(R, 'ln'), 1.7, .5, r).rope(down(R, 'lf'), 1.3, .4, r); if (deco) { P.F = R.H; deco(P, R); }
    },
  },
});
/* 장보관풍 금관: 낮은 관 위에 꽃잎 모양 세움 장식 */
const crownJangbo = ({ g, gem, bead, kind = 'petal', deco }) => ({
  chains: { ba: { at: R => fpt(R.H, 12.2, -17.6), n: 4, len: 2.8, rest: 80, st: .08 }, bb: { at: R => fpt(R.H, -7.6, -16.4), n: 5, len: 3, rest: 96, st: .06 } },
  layers: { crown(P, R) {
    P.F = R.H; const q = ramp(g), w = kind === 'flame' ? 1.25 : 1, L = kind === 'low' ? [[1.4, 5]] : [[-3.8, 6.6], [7.2, 6.6], [1.6, 11]]; for (const [x, h] of L) { P.part(.45).blob([x - 2.9, -21.6, x - 3.3, -22 - h * .5, x, -22.4 - h * w, x + 3.3, -22 - h * .5, x + 2.9, -21.6], q, x > 5 ? .8 : .62); P.part(.3).disc(x, -23.6 - h * .28, 1.3, ramp(gem)); }
    P.part(.55).blob([-8.8, -17.6, -7.6, -21.6, 1.6, -23.6, 10, -21.4, 11.4, -17.6, 1.6, -20], q); P.decal(() => { for (const [x, y] of [[-5.4, -19.8], [-1.8, -21], [5.2, -21], [8.8, -19.8]]) P.dot(x, y, P.s > 1.6 ? 2 : 1, 1, ramp(gem)[3]); }); P.part(.35).disc(1.6, -21.7, 1.7, ramp(gem), .1);
    if (deco) deco(P, R); P.F = null; for (const k of ['ba', 'bb']) { const p = down(R, k); P.part(.3).rope(p, .6, .6, q); for (let i = 1; i < p.length; i++) P.part(.3).disc(...p[i], i === p.length - 1 ? 1.5 : 1, ramp(i & 1 ? bead : g)); }
  } },
});
/* 구슬 목걸이와 어깨 장식 */
const neckBeads = ({ c, gem, shawl, trim }) => { const it = { layers: { neck(P, R) { P.F = R.T; const y = -R.B.tl; for (let i = 0; i < 6; i++) { const u = i / 5; P.part(.3).disc(lerp(-4.6, 5.4, u), y + 2.2 + Math.sin(u * Math.PI) * 5, 1.45, ramp(i & 1 ? gem : c)); } P.part(.35).disc(.6, y + 9, 2, ramp(gem), .1); }, belt(P, R) { P.F = R.T; const y = -R.B.tl; P.part(.3); for (let i = 0; i < 6; i++) { const u = i / 5; P.disc(lerp(-4.6, 5.4, u), y + 2.6 + Math.sin(u * Math.PI) * 5, 1.35, ramp(i & 1 ? gem : c)); } P.part(.35).disc(.6, y + 9.4, 2, ramp(gem), .1); } } }; if (!shawl) return it; const s = shoulderShawl(shawl, trim); return { chains: s.chains, layers: { ...s.layers, belt: it.layers.belt } }; };
/* 허리 뒤로 늘어뜨린 긴 띠 */
const backSash = ({ c, trim, bell = GOLD, big }) => ({
  chains: { zA: { at: R => fpt(R.T, -R.B.sw + 1, -8), n: 10, len: 6.2, rest: 128, curl: -2, st: .045, light: 1.5 }, zB: { at: R => fpt(R.T, -R.B.sw + 2, -7), n: 9, len: 6, rest: 108, curl: -1, st: .045, light: 1.4 } },
  layers: { back(P, R) { const a = down(R, 'zA'), b = down(R, 'zB'); P.part(.45).rope(b, 1.8, 3, ramp(c), -.14).rope(a, 2, 3.4, ramp(c)); P.decal(() => P.rope(a, .6, .8, ramp(trim))); for (const p of [a, b]) P.part(.4).disc(...p[p.length - 1], 1.9, ramp(bell)); const [x, y] = fpt(R.T, -R.B.sw - 1.5, -8); if (big) { P.part(.5).blob([x, y, x - 8, y - 9, x - 13, y - 4, x - 9, y + 2], ramp(c)).blob([x, y, x - 9, y + 2, x - 11, y + 9, x - 5, y + 8], ramp(c), .5); } ribbonTie(P, x, y, big ? 1.1 : .8, trim); } },
});
/* 무기: 두 팔에서 길게 늘어지는 비단 소매. 자세의 w는 가까운 소매, dr은 먼 소매의 방향, open은 뻗는 힘 */
const SILK_CH = { slA: { at: R => [R.hN[0], R.hN[1]], n: 9, len: 5.8, rest: R => R.p.w, curl: 1, st: R => .03 + R.p.open * .42, light: 1.15 }, slB: { at: R => [R.hF[0], R.hF[1]], n: 9, len: 5.6, rest: R => R.p.dr, curl: 1, st: R => .03 + R.p.open * .42, light: 1.15 } };
const silkSleeve = ({ c, trim = GOLD, bell = GOLD, deco }) => { const f = (P, R, k, H) => { const raw = down(R, k), o = clamp(R.p.open * 1.3 - .1), p = raw.map(([x, y], i) => { const [a, b] = raw[Math.max(0, i - 1)], [c2, d] = raw[Math.min(raw.length - 1, i + 1)], L = Math.hypot(c2 - a, d - b) || 1, w = Math.sin(i * 1.05 - R.t * 13 + (k === 'slB' ? 2 : 0)) * 3.4 * o * Math.min(1, i / 4); return [x - (d - b) / L * w, y + (c2 - a) / L * w]; }), e = p[p.length - 1], q = p[p.length - 2], r = ramp(c), L = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, nx = -(e[1] - q[1]) / L, ny = (e[0] - q[0]) / L; P.part(.5).rope(p, 3, 5.4, r, k === 'slB' ? -.1 : 0); P.decal(() => { P.rope(p.slice(-2), 5, 5.2, ramp(trim), .05); P.rope(p.slice(0, -1), .5, .9, r[3]); }); for (const s of [-1, 1]) P.part(.35).disc(e[0] + nx * 3.6 * s, e[1] + ny * 3.6 * s, 1.7, ramp(bell), .1); P.part(.5).band(R[k === 'slB' ? 'eF' : 'eN'], H, .84, 1.08, 3.8, ramp(trim)); if (deco) deco(P, p); }; return { silk: c, chains: SILK_CH, layers: { weaponFar(P, R) { f(P, R, 'slB', R.hF); }, weaponNear(P, R) { f(P, R, 'slA', R.hN); } } }; };

PARTS.seonhwa = {
  hair: [named('고리 올림머리', hairUp({ r: HAIR.brown, band: REDSILK })), named('높은 쪽머리', hairUp({ r: HAIR.ink, band: GOLD, kind: 'bun' })), named('두 방울 머리', hairUp({ r: HAIR.navy, band: SILV, kind: 'twin' }))],
  crown: [named('금꽃 장보관', crownJangbo({ g: GOLD, gem: REDSILK, bead: IVORY })), named('불꽃 장보관', crownJangbo({ g: GOLD, gem: PURPLE, bead: JADE, kind: 'flame' })), named('은빛 낮은 관', crownJangbo({ g: SILV, gem: MOONSILK, bead: SILV, kind: 'low' }))],
  top: [named('붉은 큰소매 저고리', topRobe({ main: REDSILK, inner: '#fff6e8', trim: GOLD, sash: IVORY, wide: 1 })), named('자줏빛 큰소매 저고리', topRobe({ main: PURPLE, inner: '#fff0d8', trim: GOLD, sash: GOLD, wide: 1 })), named('밤하늘 큰소매 저고리', topRobe({ main: MOONSILK, inner: '#f0f0ff', trim: SILV, sash: REDSILK, wide: 1 }))],
  shoulder: [named('붉은 구슬 목걸이', neckBeads({ c: GOLD, gem: REDSILK })), named('금빛 어깨 비단', neckBeads({ c: GOLD, gem: PURPLE, shawl: ['#8a5a20', '#c89038', '#f0c868', '#ffe8a8', '#fffbe0'], trim: PURPLE })), named('은구슬 목걸이', neckBeads({ c: SILV, gem: MOONSILK }))],
  bottom: [named('붉은 주름치마', flare(bottomSkirt({ main: REDSILK, under: IVORY, trim: GOLD, leg: IVORY }))), named('자줏빛 주름치마', flare(bottomSkirt({ main: PURPLE, under: ['#8a5a20', '#c89038', '#f0c868', '#ffe8a8', '#fffbe0'], trim: GOLD, leg: IVORY }))), named('밤하늘 주름치마', flare(bottomSkirt({ main: MOONSILK, under: SILV, trim: REDSILK, leg: IVORY, slit: 1 })))],
  shoes: [named('붉은 가죽신', shoe(REDSILK, GOLD, .2)), named('금빛 가죽신', shoe(['#5a3010', '#94561c', '#c88830', '#f0bc58', '#ffecb0'], PURPLE, .3)), named('은빛 가죽신', shoe(SILV, MOONSILK, .24))],
  back: [named('붉은 허리띠 끈', backSash({ c: REDSILK, trim: GOLD })), named('나비 매듭 띠', backSash({ c: PURPLE, trim: GOLD, big: 1 })), named('은하수 띠', backSash({ c: SILV, trim: MOONSILK, bell: SILV }))],
  weapon: [named('붉은 비단 긴소매', silkSleeve({ c: REDSILK })), named('자줏빛 비단 긴소매', silkSleeve({ c: PURPLE })), named('달빛 비단 긴소매', silkSleeve({ c: ['#5c64a4', '#949cd4', '#ccd4f4', '#f0f4ff', '#ffffff'], trim: MOONSILK, bell: SILV }))],
};
SETS.seonhwa = [['언령의 무희', [0, 0, 0, 0, 0, 0, 0, 0]], ['자줏빛 궁중 무희', [1, 1, 1, 1, 1, 1, 1, 1]], ['달밤의 무희', [2, 2, 2, 2, 2, 2, 2, 2]]];
FESTA.seonhwa = [
  ['첫눈의 무희', [named('눈꽃 올림머리', hairUp({ r: HAIR.chest, band: XRED, deco: P => holly(P, -5, -24, .8) })), named('눈꽃 장보관', crownJangbo({ g: ICE, gem: XRED, bead: SNOW, kind: 'flame', deco: P => { P.part(0).disc(1.6, -30, 2.4, ramp(ICE)[1]); flake(P, 1.6, -30, 4.6); } })), named('산타 비단 저고리', plus(topRobe({ main: XRED, inner: '#ffffff', trim: SNOW, sash: PINE, wide: 1 }), { neck(P, R) { P.F = R.T; fluff(P, [-6, -R.B.tl + 2.6], [6.4, -R.B.tl + 2], 2.4, SNOW, 5); } })), named('방울 목걸이', plus(neckBeads({ c: PINE, gem: XRED }), { belt(P, R) { P.F = R.T; jingle(P, .6, -R.B.tl + 9.6, 2.6); } })), named('털단 주름치마', plus(flare(bottomSkirt({ main: XRED, under: SNOW, trim: PINE, leg: SNOW })), { skirt(P, R) { for (let i = 0; i <= 7; i++) P.part(.4).disc(...onCloth(R, 'kA', 'kB', i / 7, .98), 2.8, ramp(SNOW), .06); } })), named('털 가죽신', plus(shoe(XRED, SNOW, .3), { shoeNear(P, R) { const m = mid(R.kN, R.aN, .74); fluff(P, [m[0] - 4, m[1]], [m[0] + 4, m[1]], 2.2, SNOW, 3); } })), named('초록 리본 띠', backSash({ c: PINE, trim: XRED, big: 1 })), named('눈꽃 비단 긴소매', silkSleeve({ c: XRED, trim: SNOW, deco: (P, p) => { P.part(0); for (const i of [2, 4, 6]) flake(P, ...p[i], 2.6); const e = p[p.length - 1]; P.part(.4).disc(e[0], e[1], 3.2, ramp(SNOW), .08); } }))]],
  ['벚꽃 비의 무희', [named('벚꽃 올림머리', hairUp({ r: HAIR.plum, band: SAK, deco: P => { bloom(P, -6.4, -24, 3.6); bloom(P, -1.6, -26, 2.8, SAK, 30); } })), named('벚꽃 장보관', crownJangbo({ g: ['#a86a58', '#d89c84', '#f8ccb0', '#ffecd8', '#ffffff'], gem: SAK, bead: SAK, deco: P => { bloom(P, 1.6, -30, 4); bloom(P, -4, -26.4, 2.8, SAK, 20); bloom(P, 7.4, -26.4, 2.8, SAK, 40); } })), named('꽃구름 저고리', plus(topRobe({ main: SAK, inner: '#fffafa', trim: CREAM, sash: '#7cb884', wide: 1 }), { torso(P, R) { P.F = R.T; bloom(P, -3.4, -14, 2.8); bloom(P, 4, -18, 2.4, CREAM, 20); } })), named('꽃 목걸이', { layers: { neck(P, R) { P.F = R.T; const y = -R.B.tl; for (let i = 0; i < 4; i++) bloom(P, -4 + i * 3, y + 3 + Math.sin(i / 3 * Math.PI) * 4, 2.5, i & 1 ? CREAM : SAK, i * 24); }, belt(P, R) { P.F = R.T; const y = -R.B.tl; for (let i = 0; i < 4; i++) bloom(P, -4 + i * 3, y + 3 + Math.sin(i / 3 * Math.PI) * 4, 2.5, i & 1 ? CREAM : SAK, i * 24); } } }), named('꽃잎 주름치마', plus(flare(bottomSkirt({ main: SAK, under: CREAM, trim: '#e86c98', leg: CREAM })), { skirt(P, R) { for (const [u, v, r, k] of [[.12, .8, 3.4, 0], [.3, .92, 2.8, 20], [.52, .84, 3.2, 40], [.78, .9, 3.4, 10], [.92, .72, 2.6, 30]]) bloom(P, ...onCloth(R, 'kA', 'kB', u, v), r, k % 40 ? SAK : CREAM, k); } })), named('꽃신', plus(shoe(SAK, CREAM, .2), { shoeNear(P, R) { P.F = R.fN; bloom(P, 6, -1.4, 2.2); } })), named('꽃비 띠', backSash({ c: ['#a03c68', '#dc6c98', '#ffc4d8', '#ffe4ec', '#ffffff'], trim: '#7cb884', bell: SAK, big: 1 })), named('꽃비 비단 긴소매', silkSleeve({ c: SAK, trim: CREAM, bell: '#7cb884', deco: (P, p) => { bloom(P, ...p[3], 2.6); bloom(P, ...p[6], 3); } }))]],
];

/* ---------- 정보와 동작 ---------- */
CHARS.seonhwa = {
  name: '선화공주', nation: '백제', title: '언령의 무희', job: '무희', weapon: '비단 긴소매', color: '#dc3a50', light: '#ffd8a0', pal: 'petal',
  hp: 1090, zs: 1.15, spd: 210, def: .89, dash: [480, .14, 5], stats: { 공격: 3, 방어: 2, 속도: 4, 사거리: 3 }, far: 72, zd: '27, 27, 44',
  style: '소매춤으로 표식을 새기고 말 한마디로 상대를 묶는다.', line: '한 걸음만 더 와 봐요. 그다음은 내가 정할 테니까.', win: '내 노래, 끝까지 들어 줘서 고마워요.', bio: '서동 설화의 공주에서 이름을 딴 무희. 웃는 얼굴로 상대의 걸음을 읽고, 소매 끝 방울이 울릴 때 이미 승부를 끝낸다.',
};
ORDER.push('seonhwa');
IDLE.seonhwa = { hy: 0, ln: -3, hd: 3, nx: -9, ny: 25, fx: 25, fy: 7, ax: -4, bx: 5, w: 98, dr: 84, open: .1 };
GAIT.seonhwa = { S: 13, up: 4, bob: 1.2, ln: 2, arm: 2, idle(t, T, k) { const a = Math.sin(T * 1.5), b = Math.cos(T * 1.5); t.hx += a * 2.4 * k; t.hy += (Math.abs(b) * 1.6 - .8) * k; t.ln -= a * 2 * k; t.hd += a * 3.4 * k; t.fy += b * 3.4 * k; t.ny -= b * 2 * k; } };
RUN.seonhwa = { ln: 12, hd: -6, hy: 1, hx: 3, nx: -25, ny: 6, w: 172, fx: -19, fy: 12, S: 20, up: 10, swingF: 3, swingN: 3 };
ANIM.seonhwa = {
  /* 낮게 미끄러지다가 두 소매를 하늘로 걷어 올린다 */
  dash: [[0, { ln: 12, hy: 6, nx: -24, ny: 12, w: 160, fx: 22, fy: 14, dr: 30, ax: -10, bx: 8, by: -5, open: .5 }], [.14, { ln: 16, hy: 9, nx: -18, ny: 19, w: 130, fx: 16, fy: 20, dr: 60, ax: -14, bx: 13, open: .6 }], [.21, { ln: -10, hy: -5, hd: -10, nx: -17, ny: -25, w: -110, fx: 18, fy: -26, dr: -75, ax: -4, bx: 4, by: -7, open: 1 }, 'out'], [.44, { ln: -6, hy: -2, hd: -7, nx: -19, ny: -22, w: -120, fx: 20, fy: -23, dr: -65, ax: -4, bx: 5, by: -4, open: .7 }], [.56, {}]],
  jump: [[0, { hy: 5, ln: 4 }], [.09, { hy: -4, ln: -3, ax: -5, ay: -5, bx: 4, by: -13, nx: -26, ny: -4, w: 130, fx: 27, fy: -6, dr: 50 }], [.6, { ln: -2, ax: -5, ay: -3, bx: 4, by: -10, nx: -26, ny: -12, w: 120, fx: 27, fy: -12, dr: 60 }]],
  jz: [[0, { nx: -6, ny: -26, w: -120, fx: 8, fy: -26, dr: -110, ln: -12, ax: -8, ay: -14, bx: 8, by: -20, open: 1 }], [.1, { nx: 24, ny: 14, w: 52, fx: 27, fy: 8, dr: 40, ln: 22, ax: -14, ay: -12, bx: 10, by: -22, open: 1 }, 'out'], [.6, { nx: 22, ny: 16, w: 60, fx: 25, fy: 12, dr: 50, ln: 18, ax: -12, ay: -10, bx: 10, by: -18, open: .4 }]],
  z1: [[0, { nx: -12, ny: 0, w: -140, ln: -6, hx: -3, open: .5 }], [.1, { nx: -20, ny: -8, w: -150, ln: -11, hx: -5, open: .8 }], [.155, { nx: 28, ny: 6, w: 12, ln: 16, hx: 8, bx: 20, ax: -12, fx: -14, fy: 8, dr: 150, open: 1 }, 'out'], [.34, { nx: 24, ny: 10, w: 34, ln: 8, hx: 4, bx: 14, fx: -12, fy: 12, dr: 130, open: .3 }]],
  z2: [[0, { fx: -8, fy: 14, dr: 150, nx: 20, ny: 12, w: 40, ln: 6 }], [.09, { fx: -14, fy: 20, dr: 160, nx: 10, ny: 18, w: 80, ln: 9, open: .8 }], [.145, { fx: 29, fy: -12, dr: -22, nx: -20, ny: 10, w: 160, ln: -4, hx: 9, bx: 19, open: 1 }, 'out'], [.34, { fx: 25, fy: -10, dr: 10, nx: -18, ny: 14, w: 130, ln: -1, hx: 5, bx: 13, open: .3 }]],
  z3: [[0, { nx: -20, ny: -12, w: -140, fx: 24, fy: -16, dr: -60, ln: -5, open: .6 }], [.2, { nx: -26, ny: -18, w: -160, fx: 28, fy: -22, dr: -70, ln: -10, hy: -3, by: -8, open: .8 }], [.26, { nx: 26, ny: 8, w: -14, fx: 28, fy: -2, dr: 16, ln: 24, hx: 13, hy: 5, bx: 25, ax: -15, open: 1 }, 'out'], [.56, { nx: 22, ny: 10, w: 20, fx: 25, fy: 4, dr: 34, ln: 12, hx: 6, bx: 17, open: .4 }]],
  a: [[0, { nx: -14, ny: 8, w: 170, fx: 16, fy: 8, dr: 10, hy: 5, ln: 4 }], [.12, { nx: -30, ny: 0, w: 180, fx: 30, fy: 0, dr: 0, hy: 2, by: -8, open: 1 }, 'out'], [.45, { nx: -30, ny: -6, w: 188, fx: 30, fy: -6, dr: -8, hy: -3, ax: -3, bx: 3, by: -13, open: 1 }], [.75, { nx: -30, ny: 2, w: 178, fx: 30, fy: 2, dr: 2, hy: 2, by: -5, open: 1 }], [.95, {}]],
  s: [[0, { nx: -20, ny: 4, w: 150, fx: 24, fy: 0, dr: 20, open: .5 }], [.1, { nx: 12, ny: 5, w: 104, fx: 7, fy: 3, dr: 78, ln: 3, hy: 6, hd: -5, ax: -13, bx: 13, open: .12 }, 'out'], [.28, { nx: 12, ny: 4, w: 100, fx: 7, fy: 2, dr: 80, ln: 2, hy: 5, hd: -5, ax: -13, bx: 13, open: .12 }], [.36, {}]],
  d: [[0, { fx: 14, fy: -4, dr: 90, nx: -14, ny: 18, w: 110 }], [.2, { fx: 10, fy: -16, dr: 100, nx: -22, ny: -14, w: 120, ln: -8, hd: -6, open: .2 }, 'back'], [.3, { fx: 29, fy: -8, dr: 30, nx: -28, ny: -2, w: 165, ln: 11, hd: 4, hx: 6, bx: 15, ax: -10, open: .7 }, 'out'], [.6, { fx: 28, fy: -7, dr: 50, nx: -26, ny: 2, w: 150, ln: 8, hd: 3, hx: 5, bx: 14, ax: -9, open: .3 }]],
  f: [[0, { nx: -10, ny: 10, w: 120, fx: 14, fy: 10, dr: 70 }], [.35, { nx: -28, ny: -17, w: 215, fx: 28, fy: -17, dr: -35, ln: -4, hd: -8, hy: -5, ax: -3, bx: 4, by: -11, open: .8 }, 'back'], [1, { nx: -28, ny: -19, w: 220, fx: 28, fy: -19, dr: -40, ln: -4, hd: -9, hy: -7, ax: -3, bx: 4, by: -13, open: .8 }], [1.4, { nx: 20, ny: -24, w: -70, fx: -14, fy: 6, dr: 160, ln: -6, hy: -2, ax: -7, bx: 8, by: -5, open: .9 }], [1.8, { nx: -26, ny: 4, w: 170, fx: 26, fy: -22, dr: -60, ln: 4, hy: -3, ax: -5, bx: 6, by: -8, open: .9 }], [2.2, { nx: -27, ny: -20, w: 215, fx: 28, fy: -20, dr: -35, ln: -11, hy: -5, by: -8, open: 1 }], [2.32, { nx: 26, ny: 10, w: -10, fx: 28, fy: -4, dr: 20, ln: 23, hx: 10, hy: 5, bx: 22, ax: -14, open: 1 }, 'out'], [3, { nx: 22, ny: 12, w: 40, fx: 24, fy: 6, dr: 50, ln: 10, hx: 6, bx: 14, open: .3 }]],
  win: [[0, { nx: -20, ny: 0, w: 170, fx: 22, fy: 0, dr: 20, open: .5 }], [.35, { nx: -28, ny: -14, w: 200, fx: 28, fy: -14, dr: -20, hy: -3, by: -10, open: .6 }], [.8, { nx: 9, ny: -9, w: 80, fx: 13, fy: 17, dr: 88, ln: 3, hd: 10, ax: -4, bx: 3, open: .12 }], [2.5, { nx: 9, ny: -10, w: 82, fx: 13, fy: 18, dr: 88, ln: 3, hd: 12, ax: -4, bx: 3, open: .12 }]],
  intro: [[0, { nx: 14, ny: -14, w: 95, fx: 18, fy: -12, dr: 88, hd: 12, hy: 5, open: .1 }], [.45, { nx: 14, ny: -14, w: 95, fx: 18, fy: -12, dr: 88, hd: 12, hy: 4, open: .1 }], [.8, { nx: -27, ny: -6, w: 170, fx: 28, fy: -6, dr: 10, hd: -4, open: .5 }, 'out'], [1.2, {}]],
};

/* ---------- 효과 ---------- */
const silkOf = f => (PARTS.seonhwa.weapon[f.doll.costume.weapon || 0] || PARTS.seonhwa.weapon[0]).silk;
/* 소매가 채찍처럼 휘는 여섯 장 */
function silkArc(c, r, a0, a1, i) {
  return paintSprite(`sk.${c}.${r}.${a0}.${a1}.${i}`, r * 2 + 40, r * 2 + 40, 1, r + 20, r + 20, P => {
    const k = EASE.out((i + 1) / 6), a = lerp(a0, a1, k), s = Math.sign(a1 - a0), p = []; for (let j = 0; j <= 9; j++) { const u = j / 9, q = (a - s * (1 - k * .8) * 74 * u * u + Math.sin(u * 7 + i) * 5 * u) * RAD, R = r * Math.pow(u, .85) * (.7 + .3 * k); p.push([Math.cos(q) * R, Math.sin(q) * R]); }
    P.part(.5).rope(p, 2.6, i > 4 ? 3 : 5.4, ramp(c)); P.decal(() => { P.rope(p.slice(-2), 5, 5, ramp(GOLD)); P.rope(p.slice(1, -1), .5, 1, ramp(c)[4]); }); P.part(.35).disc(...p[9], 2.6, ramp(GOLD), .15);
  }, C('#3a0818'));
}
function silkFx(G, f, r, a0, a1, o = {}) {
  const c = silkOf(f), x = f.x + f.face * (o.dx ?? 8), y = scr(f, o.h ?? 44), F = f.face; G.fx.slash(x, y, F, { pal: 'petal', r, a0, a1, th: .3, y: f.y + 1, flat: o.flat });
  G.fx.add(o.life || .24, (g, k) => { const s = silkArc(c, r, a0, a1, Math.min(5, k * 6 | 0)); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(F, o.flat || 1); g.drawImage(s, -s.ox, -s.oy); g.restore(); }, { y: f.y + 2 });
}
/* 돌며 떨어지는 꽃잎 */
function petals(G, x, y, n, o = {}) {
  const L = Array.from({ length: n }, () => ({ a: Math.random() * TAU, v: (o.v || 70) * (.3 + Math.random()), p: Math.random() * 9, u: Math.random() * (o.up || 40), c: PAL.petal[1 + (Math.random() * 2 | 0)], w: (Math.random() - .5) * (o.w || 20), h: (Math.random() - .5) * (o.h || 40) }));
  G.fx.add(o.life || .9, (g, k) => { const t = k * (o.life || .9); g.globalAlpha = clamp((1 - k) * 2.4); for (const q of L) { const e = 1 - Math.exp(-t * 3), px = x + q.w + Math.cos(q.a) * q.v * e, py = y + q.h + Math.sin(q.a) * q.v * .45 * e - q.u * e + t * t * 46, s = Math.sin(t * 9 + q.p); g.fillStyle = q.c; g.fillRect(Math.round(px), Math.round(py), Math.abs(s) > .5 ? 4 : 2, Math.abs(s) > .5 ? 2 : 3); } g.globalAlpha = 1; }, { y: o.y ?? 9999 });
}
/* 언령 글자: 글꼴을 도트로 굳혀 쓴다 */
const glyph = (h, px, col, edge = '#3a0818') => sprite(`gl.${h}.${px}.${col}`, () => { const c = document.createElement('canvas'); c.width = c.height = px + 8; const g = c.getContext('2d', { willReadFrequently: true }); g.font = `900 ${px}px "Batang","Noto Serif CJK KR","Malgun Gothic",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(h, c.width / 2, c.height / 2 + 1); const m = g.getImageData(0, 0, c.width, c.height).data, on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.width && m[(y * c.width + x) * 4 + 3] > 96; g.clearRect(0, 0, c.width, c.width); for (let y = 0; y < c.width; y++) for (let x = 0; x < c.width; x++) { if (on(x, y)) g.fillStyle = col; else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) g.fillStyle = edge; else continue; g.fillRect(x, y, 1, 1); } return c; });
function wordSeal(G, x, y, kind, life = .7) { const W = WORDS[kind]; G.fx.add(life, (g, k) => { const e = EASE.out(clamp(k * 5)), a = clamp((1 - k) * 3), s = glyph(W.h, 34, W.col), r = 30 * e; g.globalAlpha = .8 * a; ellRing(g, x, y, r, r, W.col, 2, 12, k * 2); ellRing(g, x, y, r - 5, r - 5, '#fff2d0', 1); g.globalAlpha = a; g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2)); g.globalAlpha = 1; }); }

/* ---------- 표식과 언령 ---------- */
function brandOn(f, G, n = 1) { const o = G.foe(f); if (o.state === 'ko') return; o.mark = Math.min(SW.markMax, (o.mark || 0) + n); o.markT = SW.markT; Sound.play('jade'); G.fx.word(o.x, scr(o, 122), `표식 ${o.mark}`, '#ffb0a0'); petals(G, o.x, scr(o, 60), 8, { v: 40 }); }
/* 언령 한 마디. 효과가 듣는 동안과 그 뒤 잠깐은 저항이 생겨 이어 걸어도 짧아진다. 쓰러졌거나 막 일어난 상대도 듣는다 */
function speak(f, G, kind, n, o = {}) {
  const e = G.foe(f), W = WORDS[kind], i = clamp(n, 1, 3) - 1, k = e.will > 0 && !o.ult ? SW.resistK : 1, low = e.state === 'down' || e.state === 'getup'; wordSeal(G, e.x, scr(e, low ? 34 : 60), kind);
  if (e.state === 'ko' || e.inv > 0 && !low && !(e.wake > 0 && e.state === 'free')) { G.fx.word(e.x, scr(e, 104), '빗나감', '#fff0a0'); return false; }
  const s = e.x >= f.x ? 1 : -1, d = { dmg: o.dmg, kb: kind === 'push' ? SW.push[i] * lerp(1, k, .5) : 40, stun: kind === 'push' ? .42 : .16, stop: .07, face: s, ground: 1, shove: kind === 'push' ? SW.shove * lerp(1, k, .5) : 0 };
  if (o.ult ? !G.ult(f, d) : !e.hurt(G, d, f)) return false; if (e.state === 'ko' || e.hp <= 0 || !(e.comboT > 1.05)) return true;   // 웅크린 진묘수처럼 막아 낸 상대에게는 듣지 않는다
  /* 누워 있거나 맞아 움찔하는 동안은 시간이 흐르지 않아, 움직일 수 있게 된 뒤로 제 시간을 채운다 */
  e.spell = !G.boss && kind !== 'push' ? 1 : 0;
  if (kind === 'stop') { e.bind = Math.max(e.bind, SW.stop[i] * k); if (!G.boss) e.vx = 0; } else if (kind === 'turn') { e.daze = Math.max(e.daze, SW.turn * k); if (!G.boss) e.face = s; }
  else if (e.state === 'hit') e.wallStun = SW.wall[i] * k; else if (low && !G.boss) { e.go('air'); e.inv = 0; e.lie = 0; e.wb = false; e.setAnim('blow', .04); e.z = Math.max(e.z, 1); e.vz = 230; e.vx = s * d.kb * .9; }
  G.fx.word(e.x, scr(e, 112), W.name + (k < 1 ? ' (저항)' : ''), W.col); e.will = SW.resist; return true;
}
/* 상대 몸에 보이는 표식, 묶임, 어지러움 */
function drawBrand(e, G, g, X) {
  if (e.state === 'ko') return; const Y = scr(e, (e.doll.B.mid ? 84 : 104));
  for (let i = 0; i < (e.mark || 0); i++) { const x = Math.round(X + (i - (e.mark - 1) / 2) * 12), y = Math.round(Y - Math.sin(G.t * 4 + i) * 2); if (e.markT < 2 && (G.t * 8 | 0) & 1) continue; g.fillStyle = '#5a0c1c'; g.fillRect(x - 4, y - 3, 9, 7); g.fillRect(x - 3, y - 4, 7, 9); g.fillStyle = '#ee4a5c'; g.fillRect(x - 3, y - 2, 7, 5); g.fillRect(x - 2, y - 3, 5, 7); g.fillStyle = '#ffd25c'; g.fillRect(x - 1, y - 1, 3, 3); }
  if (e.bind > 0) { g.globalAlpha = .9; ellRing(g, X, e.y - 4, 28, 9, '#ffc850', 2, 10, G.t); ellRing(g, X, e.y - 14, 24, 7, '#ff8a5a', 2, 9, -G.t); const s = glyph('止', 16, '#ffe07a'); g.drawImage(s, X - s.width / 2 | 0, e.y - 6 | 0); g.globalAlpha = 1; }
  if (e.daze > 0) { const s = glyph('轉', 16, '#d8b4ff'); g.save(); g.translate(X, Math.round(Y - 18)); g.scale(Math.cos(G.t * 7) || .1, 1); g.drawImage(s, -s.width / 2 | 0, -s.height / 2 | 0); g.restore(); ellRing(g, X, scr(e, 90), 18, 5, '#c89aff', 1, 8, G.t * 1.5); }
}

/* ---------- 기술 ---------- */
/* 땅에서 하늘로 말려 올라가는 꽃잎 소용돌이 */
function petalTwist(G, f, x, y) {
  const c = ramp(silkOf(f)), T = .62; G.fx.add(T, (g, k) => { const t = k * T, a = clamp((1 - k) * 3), H = 118 * EASE.out(clamp(k * 2.4)); glow(g, x, y - 46, 70, '#ff8a90', .4 * a); for (const h of [0, 1, 2]) for (let i = 0; i < 30; i++) { const u = i / 30, q = h * TAU / 3 + u * 5.4 - t * 19, r = 15 + u * 27, X = x + Math.cos(q) * r, Y = y - u * H + Math.sin(q) * r * .28, w = Math.round(5 - u * 3); g.globalAlpha = a * (1 - u * .6) * (Math.sin(q) > 0 ? 1 : .5); g.fillStyle = h === 1 ? '#ffd25c' : css(c[u < .3 ? 2 : u < .7 ? 3 : 4]); g.fillRect(Math.round(X) - 1, Math.round(Y) - 1, w + 1, w); } g.globalAlpha = 1; }, { y: y + 2 });
  petals(G, x, y - 30, 26, { v: 110, up: 110, w: 60, h: 40, life: 1.1 });
}
const spinFace = (f, t) => { f.face = f.move.dir * (Math.floor(t / .085) & 1 ? -1 : 1); };
MOVES.seonhwa = {
  z: [
    { name: '화접무', dur: .34, chain: .19, anim: 'z1', ev: [[.11, (f, G) => { Sound.play('silk'); silkFx(G, f, 58, -120, 24); f.push(210); }], [.15, melee(0, 86, 16, { dmg: 27, kb: 60, stun: .3, stop: .045 })]] },
    { name: '화접무', dur: .34, chain: .19, anim: 'z2', ev: [[.11, (f, G) => { Sound.play('silk'); silkFx(G, f, 58, 110, -36); f.push(210); }], [.15, melee(0, 86, 16, { dmg: 27, kb: 60, stun: .32, stop: .045, hit2: 1 })]] },
    { name: '화접무', dur: .56, chain: 9, anim: 'z3', ev: [[.22, (f, G) => { Sound.play('silk'); Sound.play('slash'); silkFx(G, f, 66, -130, 10); silkFx(G, f, 66, 120, 0, { life: .28 }); f.push(280); }], [.25, (f, G) => { if (G.strike(f, { x0: 0, x1: 96, dy: 18, z0: 0, z1: 100 }, { dmg: 44, kb: 200, stun: .4, stop: .09, launch: 170, big: 1 }) && G.foe(f).comboT > 1.05) brandOn(f, G); }]] },
  ],
  a: {
    name: '회선무', motif: '긴소매를 휘두르며 도는 춤', desc: '두 소매를 펴고 돌며 다가간다. 도는 동안은 맞아도 멈추지 않는다. 앞뒤를 함께 네 번 때리고 마지막에 바깥으로 밀쳐 내며 표식 1개를 새긴다.', cd: 6, get dmg() { return `SD ${RULE.SD} × ${SW.a}를 네 번에 나눔`; }, range: '둘레 74, 앞으로 115 이동, 깊이 ±22', dur: .98, anim: 'a', armor: [.14, .7],
    ev: [[.02, (f) => { f.move.dir = f.face; Sound.play('silk'); }], ...[.18, .34, .5].map((t, i) => [t, (f, G) => { Sound.play('silk'); G.strike(f, { x0: -74, x1: 74, dy: 22, z0: 0, z1: 90 }, { dmg: RULE.SD * SW.a * .2, kb: 30, stun: .34, stop: .04, hit2: i & 1, out: f.x - f.move.dir * 60 }); petals(G, f.x, scr(f, 40), 7, { v: 100, y: f.y }); }]), [.72, (f, G) => { f.face = f.move.dir; Sound.play('heavy'); silkFx(G, f, 74, -170, 170, { flat: .42, dx: 0, h: 38, life: .3 }); G.fx.ring(f.x, f.y, 'petal', 20, 92, .34); if (G.strike(f, { x0: -82, x1: 82, dy: 24, z0: 0, z1: 90 }, { dmg: RULE.SD * SW.a * .4, kb: 330, stun: .42, stop: .09, launch: 170, big: 1, out: f.x })) { G.fx.shake = 4; if (G.foe(f).comboT > 1.05) brandOn(f, G); } }]],
    tick(f, G, t) { if (t > .1 && t < .7) { const o = G.foe(f), near = Math.abs(o.x - f.x) < 30; f.vx = f.move.dir * (near ? 60 : 225); f.vy = clamp((o.y - f.y) * 3, -60, 60); spinFace(f, t); if ((f.ga = (f.ga || 0) + 1) % 3 === 0) G.ghost(f, '#ff8a90', .22); } else f.vx *= .8; },
    under(f, G, g, t) { if (t < .1 || t > .78) return; const c = ramp(silkOf(f)), a = G.t * 17; for (const [q, w] of [[0, 1], [Math.PI, 1]]) for (let i = 0; i < 26; i++) { const u = i / 26, b = a + q - u * 2.5, r = 74 - u * 10; g.globalAlpha = .85 * (1 - u); g.fillStyle = css(c[u < .12 ? 4 : u < .5 ? 3 : 2]); g.fillRect(Math.round(f.x + Math.cos(b) * r) - 3, Math.round(scr(f, 36) + Math.sin(b) * r * .3) - 3 * w, 6, 6); } g.globalAlpha = 1; },
  },
  s: {
    name: '굳은 마음', motif: '궁을 쫓겨나고도 길을 나선 설화 속 공주', desc: '3초 동안 굳건해진다. 맞아도 밀리거나 넘어지지 않고(발 묶기, 서린과 유하의 Space는 통한다), 받는 피해가 15% 줄고, 걸음이 빨라진다. 쓰자마자 다른 기술로 이을 수 있다.', cd: 10, dmg: '없음(강화)', range: '자신, 3초', dur: .36, anim: 's', loose: .12,
    ev: [[.02, (f, G) => { Sound.play('silk'); Sound.play('bell'); f.firm = SW.firm; G.fx.word(f.x, scr(f, 112), '굳건함', '#ffe07a'); G.fx.ring(f.x, f.y, 'gold', 60, 12, .3); G.fx.pillar(f.x, f.y, 14, 100, 'gold', .34); petals(G, f.x, scr(f, 40), 14, { v: 70 }); }]], tick(f) { f.vx *= .85; f.vy *= .85; },
  },
  d: {
    name: '언령 발동', motif: '말에 깃든 힘', ground: 1, desc: '표식을 모두 써서 한마디를 고른다. 멈춰라(止)는 제자리에 묶고, 퇴각하라(退)는 아주 멀리 밀어내고, 돌아보라(轉)는 1.5초 동안 상대의 모든 공격이 나의 반대쪽으로 나가게 한다. 쓰러진 상대에게도 듣는다. 표식이 많을수록 피해가 크고 오래 묶고 멀리 민다. 이어서 걸면 저항이 생겨 절반도 듣지 않는다.', cd: 6, get dmg() { return SW.d.map(k => Math.round(RULE.SD * k)).join(', ') + ' (표식 1, 2, 3개)'; }, range: '앞뒤 270, 깊이 ±44, 표식 필요', dur: .62, anim: 'd',
    ev: [[.02, (f, G) => { const W = WORDS[f.want] || WORDS.stop; Sound.play('chime'); wordSeal(G, f.x + f.face * 26, scr(f, 66), WORDS[f.want] ? f.want : 'stop', .42); G.fx.ring(f.x, f.y, W.pal, 40, 8, .28); }], [.3, (f, G) => {
      const e = G.foe(f), n = e.mark || 0, k = WORDS[f.want] ? f.want : 'stop'; f.want = null; Sound.play('bell'); G.fx.ring(f.x, scr(f, 44), WORDS[k].pal, 10, 90, .3, 1); if (!n) return;
      if (Math.abs(e.x - f.x) > 270 || Math.abs(e.y - f.y) > 44) { G.fx.word(f.x, scr(f, 112), '닿지 않음', '#fff0a0'); return; } e.mark = 0; e.markT = 0; speak(f, G, k, n, { dmg: RULE.SD * SW.d[n - 1] });
    }]],
  },
  f: {
    name: '서동요', motif: '『삼국유사』에 실린 향가', desc: '상대가 선 자리에 꽃 무대를 펼친다. 0.5초 뒤 붉은 소매가 무대를 휘감고 止, 轉이 차례로 울린 다음 두 소매를 엇갈려 끝낸다. 원 밖으로 나가면 피할 수 있다.', get dmg() { return `SD ${RULE.SD} × ${SW.ult} (약 ${Math.round(RULE.SD * SW.ult)})`; }, range: '좌우 188, 앞뒤 52 타원', dur: 2.9, anim: 'f', cine: '#6a0c24',
    zone: (f, G) => { const o = G.foe(f), y = clamp(o.y, FLOOR.y0 + 14, FLOOR.y1 - 14); return zoneOf(o.x, y, '꽃 무대 밖으로 나가세요', ZONE.oval(o.x, y, 188, 52)); },
    ev: [[1.02, (f, G) => {
      const Z = f.zone, s = Math.sign(Z.x - f.x) || f.face, c = ramp(silkOf(f)); Sound.play('silk'); Sound.play('chime'); G.ghost(f, '#ff8a90', .4); petals(G, f.x, scr(f, 40), 20, { v: 90 }); f.x = clamp(Z.x - s * 62, FLOOR.x0, FLOOR.x1); f.y = Z.y; f.face = s; petals(G, f.x, scr(f, 40), 16, { v: 110 });
      G.ents.push({ x: Z.x, y: Z.y - 40, z: 0, life: 1.75, owner: f, t: 0, upd(dt, G) { if ((this.n = (this.n || 0) + 1) % 5 === 0) petals(G, Z.x, Z.y - 40, 6, { v: 180, w: 240, h: 50, life: 1.1, up: 60 }); }, draw(g) {
        const t = this.t, a = clamp(t * 5) * clamp(this.life * 4); glow(g, Z.x, Z.y - 20, 170, '#ee4a5c', .3 * a); g.globalAlpha = .8 * a; ellRing(g, Z.x, Z.y, 182, 50, '#ffd25c', 2, 28, t * .5); ellRing(g, Z.x, Z.y, 146, 40, '#ffd25c', 1); ellRing(g, Z.x, Z.y, 70, 19, '#ff8a80', 2, 10, -t);
        for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * .5, x = Z.x + Math.cos(q) * 128, y = Z.y + Math.sin(q) * 34; ellFill(g, x, y, 11, 4, i & 1 ? '#c8283e' : '#ee6a64'); ellFill(g, x, y, 3, 1.5, '#ffe07a'); }
        for (const h of [0, 1]) for (let i = 46; i >= 0; i--) { const u = i / 46, q = t * 8 + h * Math.PI - u * 3.6, r = 158 - u * 26, y = Z.y - 34 - h * 22 + Math.sin(q) * r * .26 + Math.sin(u * 9 + t * 6) * 4; g.globalAlpha = a * (1 - u * .75); g.fillStyle = i < 3 ? '#ffd25c' : css(c[Math.sin(q) > .2 ? 3 : Math.sin(q) > -.5 ? 2 : 1]); g.fillRect(Math.round(Z.x + Math.cos(q) * r) - 4, Math.round(y) - 5, 8, 10 - (u * 5 | 0)); } g.globalAlpha = 1;
      } });
    }],
      [1.16, (f, G) => { Sound.play('bell'); speak(f, G, 'stop', 3, { ult: 1, dmg: RULE.SD * SW.ult * .16 }); }],
      ...[1.36, 1.52].map((t, i) => [t, (f, G) => { Sound.play('silk'); silkFx(G, f, 72, i ? 110 : -120, i ? -30 : 30); G.ult(f, { dmg: RULE.SD * SW.ult * .1, kb: 20, stun: .4, stop: .04, hit2: i }); }]),
      [1.74, (f, G) => { Sound.play('bell'); speak(f, G, 'turn', 3, { ult: 1, dmg: RULE.SD * SW.ult * .16 }); }], [1.94, (f, G) => { Sound.play('silk'); silkFx(G, f, 72, -120, 30); G.ult(f, { dmg: RULE.SD * SW.ult * .1, kb: 20, stun: .5, stop: .04 }); }],
      [2.3, (f, G) => { const Z = f.zone; Sound.play('big'); Sound.play('bell'); Sound.play('silk'); G.fx.shake = 9; silkFx(G, f, 96, -140, 16, { life: .34 }); silkFx(G, f, 96, 130, -10, { life: .38 }); wordSeal(G, Z.x, Z.y - 62, 'push', .8); G.fx.ring(Z.x, Z.y, 'petal', 20, 176, .5); G.fx.ring(Z.x, Z.y, 'gold', 10, 130, .5); petals(G, Z.x, Z.y - 40, 46, { v: 220, w: 120, h: 60, up: 90, life: 1.4 }); G.ult(f, { dmg: RULE.SD * SW.ult * .38, kb: 340, stun: .5, stop: .14, launch: 280, big: 1, face: f.face }); G.foe(f).daze = 0; G.foe(f).bind = 0; }]],
  },
  dash: {
    name: '꽃바람', motif: '소매로 걷어 올린 바람', desc: '미끄러져 들어가 두 소매를 걷어 올린다. 둘레의 상대가 꽃바람에 실려 공중으로 뜬다. 뜬 상대에게 곧바로 회선무(A)를 이을 수 있다. 방향키로 움직일 쪽을 고른다.', cd: 5, get dmg() { return Math.round(RULE.SD * SW.gust.k); }, range: '이동 거리 135, 둘레 60, 깊이 ±22', dur: .54, anim: 'dash', loose: .24, inv: .14,
    ev: [[.01, (f, G) => { const c = f.ctrl; let x = f.daze > 0 ? f.face : c.x, y = c.y; if (!x && !y) x = f.face; const L = Math.hypot(x, y) || 1; f.gust = [x / L, y / L]; Sound.play('silk'); Sound.play('dash'); G.fx.smoke(f.x, f.y, 7, '#c8b8b4', { w: 26 }); petals(G, f.x, scr(f, 30), 10, { v: 50, y: f.y - 1 }); }], [.2, (f, G) => {
      const Q = SW.gust; Sound.play('silk'); Sound.play('heavy'); G.fx.ring(f.x, f.y, 'petal', 12, Q.r + 14, .3); silkFx(G, f, 62, 100, -100, { h: 40, life: .28 }); petalTwist(G, f, f.x + f.face * 26, f.y);
      if (G.strikeAt(f, f.x - Q.r, f.x + Q.r, f.y, 22, 0, 90, { dmg: RULE.SD * Q.k, kb: 26, stun: .5, stop: .08, launch: Q.up, face: f.face })) G.fx.shake = Math.max(G.fx.shake, 3);
    }]],
    tick(f, G, t) { const [a, b] = SW.gust.t, q = f.gust || [0, 0]; if (t > a && t < b && f.loose) { const o = G.foe(f), near = Math.abs(o.x - f.x) < 30 && Math.abs(o.y - f.y) < 14 && (o.x - f.x) * q[0] > 0; f.vx = near ? 0 : q[0] * SW.gust.v; f.vy = q[1] * SW.gust.v * .5; if ((f.ga = (f.ga || 0) + 1) % 2 === 0) G.ghost(f, '#ff8a90', .22); } else { f.vx *= .7; f.vy *= .7; } },
  },
};
KIT.seonhwa = {
  hit: 'hit', snd: ['silk', 'chime', 'bell'], beast: ['blossom', 0], close: 1,
  reset(f) { f.mark = 0; f.markT = 0; f.will = 0; f.firm = 0; },
  pace: f => f.firm > 0 ? 1.18 : 1,
  armor: f => f.firm > 0 ? .85 : 1,
  tick(f, G, dt) { const o = G.foe(f); if (f.firm > 0 && (f.firm = Math.max(0, f.firm - dt)) > 0 && Math.random() < .25) G.fx.burst(f.x, f.y - 30, 1, 'gold', 30, { g: -50, w: 40, h: 50, life: .5 }); if (o.markT > 0 && (o.markT -= dt) <= 0) o.mark = 0; o.will = Math.max(0, (o.will || 0) - dt); },
  lock: (f, k, G) => k === 'd' && G && !(G.foe(f).mark > 0) ? '표식이 있어야 합니다' : '',
  air(f, G) { Sound.play('silk'); silkFx(G, f, 60, -130, 80, { h: 42 }); G.strike(f, { x0: -10, x1: 84, dy: 19, z0: -90, z1: 80 }, { dmg: 28, kb: 100, stun: .4, stop: .07 }); },
  /* CPU: 꽃바람으로 띄웠으면 회선무로 잇는다 */
  follow(f, c, foe, L) { const m = f.move; if (f.state !== 'act' || !m || m.key !== 'dash' || !m.hit || m.said || m.t < .24) return; m.said = 1; if (f.cd.a <= 0 && Math.random() < L.aggr * .85) { c.x = c.y = 0; c.press('a', .3); } },
  menu: { d: f => ({ title: '언령', def: 0, L: ['stop', 'push', null, 'turn'].map(v => v && ({ v, name: WORDS[v].name, tag: WORDS[v].tag, text: WORDS[v].text, col: WORDS[v].col, icon: g => { g.fillStyle = '#2a0814'; g.fillRect(0, 0, 36, 36); ellRing(g, 18, 18, 16, 16, WORDS[v].col, 1, 12, .2); const s = glyph(WORDS[v].h, 24, WORDS[v].col); g.drawImage(s, 18 - s.width / 2 | 0, 18 - s.height / 2 | 0); } })) }) },
  brand: drawBrand,
  status: (f, G) => { const o = G && G.foe(f); return o ? [`언령 표식 ${o.mark || 0} / 3`, ...(f.firm > 0 ? [`굳건함 ${f.firm.toFixed(1)}초`] : []), ...(o.will > 0 ? [`상대 저항 ${o.will.toFixed(0)}초`] : [])] : []; },
  /* CPU: 소매로 표식을 쌓고 거리와 상대 행동을 보고 말을 고른다 */
  guard(f, c, G, th, cpu) { if (f.cd.s > 0 || Math.random() > [.3, .5, .75][cpu.lv]) return false; c.press('s'); return true; },
  fit: (f, foe, dx) => dx < 420,
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    const n = foe.mark || 0;
    if (n && f.cd.d <= 0 && dx < 250 && ady < 40 && !(foe.will > 0) && foe.state !== 'air' && (n === 3 || n === 2 && R() < .4 || foe.markT < 1.6)) {
      const wall = foe.x < 170 && foe.x < f.x || foe.x > WORLD - 170 && foe.x > f.x; f.want = wall && dx < 160 ? 'push' : f.hp < f.C.hp * .35 && dx < 120 ? 'push' : foe.state === 'act' && dx < 130 ? 'turn' : dx > 110 || foe.C.far > 150 ? 'stop' : R() < .5 ? 'turn' : 'stop'; return c.press('d');
    }
    const far = foe.C.far > 150; if (f.cd.s <= 0 && dx > 70 && dx < 260 && R() < (far ? .5 : .16)) return c.press('s'); if (far && ady < 26 && dx > 60 && dx < 165 && f.cd.a <= 0 && R() < .8) return c.press('a'); if (dx < 180 && ady < 20 && f.cd.dash <= 0 && foe.z < 30 && R() < (f.cd.a <= 0 ? .4 : .12)) { c.x = c.y = 0; return c.press('dash'); }
    if (dx < 82 && ady < 16) return R() < .1 && f.cd.a <= 0 ? c.press('a') : c.press('z'); if (ady < 22 && dx > 60 && dx < 160 && f.cd.a <= 0 && R() < .45) return c.press('a');  },
  link(f, c) { if (f.cd.a <= 0 && Math.random() < .5) c.press('a'); else c.press('z'); },
  icon: {
    z: ({ g }) => { const s = silkArc(REDSILK, 24, -120, 20, 5); g.drawImage(s, 12 - s.ox, 24 - s.oy); const q = silkArc(REDSILK, 24, 110, -30, 4); g.drawImage(q, 10 - q.ox, 14 - q.oy); },
    a: ({ g, pal }) => { ellRing(g, 18, 20, 15, 8, pal[1], 3); ellRing(g, 18, 20, 15, 8, '#ffd25c', 1, 9, .4); shIcon(g, 'a', .4, .36, 18, 33); }, s: ({ g }) => { glow(g, 18, 18, 20, '#ffc23c', .8); ellRing(g, 18, 31, 15, 4, '#ffd25c', 2); shIcon(g, 's', .2, .4, 18, 34); },
    d: ({ g }) => { ellRing(g, 18, 18, 15, 15, '#ffd25c', 1, 12, .2); const s = glyph('言', 24, '#ffe8c0', '#8c1430'); g.drawImage(s, 18 - s.width / 2 | 0, 18 - s.height / 2 | 0); },
    f: ({ g }) => { glow(g, 18, 18, 20, '#ee4a5c', .7); for (const [x, y] of [[6, 8], [29, 7], [31, 24], [5, 25], [24, 31]]) { ellFill(g, x, y, 3, 2, '#ff9aa4'); } shIcon(g, 'f', .8, .4, 18, 36); },
    dash: ({ g, pal }) => { for (const h of [0, 1]) for (let i = 0; i < 26; i++) { const u = i / 26, q = h * Math.PI + u * 6, r = 6 + u * 9; g.fillStyle = h ? '#ffd25c' : pal[u < .5 ? 2 : 1]; g.fillRect(18 + Math.cos(q) * r | 0, 32 - u * 28 + Math.sin(q) * r * .28 | 0, 3, 3); } shIcon(g, 'dash', .24, .36, 18, 34); },
  },
};
function shIcon(g, a, t, s, ox, oy) { const d = new Doll('seonhwa', costumeOf('seonhwa', 0), s * 2, 72, 72, ox * 2, oy * 2); samplePose(animKeys('seonhwa', a), t, d.pose); d.settle(30); const c = d.render(); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, 72, 72, 0, 0, 36, 36); }
/* 카드 뒤에 피는 큰 꽃과 소매 */
Object.assign(BEASTS, { blossom: [180, 170, 1.6, 90, 88, (P, ph) => {
  const c = ramp(REDSILK), g = ramp(GOLD), w = Math.sin(ph) * 3; for (const s of [-1, 1]) P.part(.5).rope([[0, 6], [s * 22, 18 + w], [s * 36, 2], [s * 48, -18 - w], [s * 40, -36]], 3, 6, c, s < 0 ? -.1 : 0);
  for (const [n, r, l, b] of [[8, 30, 13, -.12], [7, 21, 11, .02], [6, 12, 8.5, .16]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + n + Math.sin(ph) * .04, u = Math.cos(a), v = Math.sin(a), k = l * .62; P.part(.4).blob([u * r * .3, v * r * .3, u * r * .7 - v * k, v * r * .7 + u * k, u * (r + 4) - v * k * .5, v * (r + 4) + u * k * .5, u * r, v * r, u * (r + 4) + v * k * .5, v * (r + 4) - u * k * .5, u * r * .7 + v * k, v * r * .7 - u * k], c, .55 + b - v * .12); }
  P.part(.4).disc(0, 0, 6, g); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; P.part(.3).disc(Math.cos(a) * 7.4, Math.sin(a) * 7.4, 1.7, g, .1); }
}] });

/* ---------- 역사 기록: [사실과 설화, 게임의 해석] ---------- */
HISTORY.seonhwa = {
  z: ['『삼국사기』 악지는 백제 춤꾼이 소매가 큰 자주색 치마저고리에 장보관을 쓰고 가죽신을 신었다고 중국 기록을 옮겨 전한다.', '큰 소매에서 떠올린 공격이다. 춤 동작 자체는 기록이 없어 새로 만들었고, 옷은 붉은색을 중심으로 바꿨다.'],
  a: ['백제 사람 미마지는 612년 왜에 건너가 가면극인 기악무를 가르쳤다고 『일본서기』가 전한다.', '소매를 펴고 도는 회전은 창작 동작이며 특정한 전통춤을 옮긴 것이 아니다.'],
  s: ['『삼국유사』에서 궁을 쫓겨난 선화공주는 길에서 만난 서동을 따라나선다.', '쫓겨나고도 꿋꿋이 길을 가는 모습을 넘어지지 않는 힘으로 풀었다.'],
  d: ['설화 속 서동은 노래 한 편을 퍼뜨려 공주의 운명을 바꾼다. 말과 노래가 힘을 갖는 이야기다.', '세 글자 언령은 여기에서 떠올린 창작이다. 공주가 이런 힘을 썼다는 기록은 없다.'],
  f: ['「서동요」는 『삼국유사』 무왕조에 실린 향가다. 서동이 아이들에게 부르게 했다고 전한다.', '노래가 꽃 무대가 되어 상대를 감싼다. 무대 연출은 가면극의 분위기만 참고했다.'],
  dash: ['설화는 선화공주를 신라 진평왕의 셋째 딸이자 무왕의 왕비로 그린다. 그러나 2009년 미륵사지 석탑에서 나온 사리봉영기에는 왕후가 백제 귀족 사택적덕의 딸로 적혀 있어 실존 여부는 논란이다.', '게임에서는 설화의 인물로서 백제 무장에 넣었다.'],
};
EMB.seonhwa = ['#7a1430', 'lotus'];
addFesta('seonhwa');
