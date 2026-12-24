'use strict';
/* =====================================================================
   삼족오 의상: 왕의 시험 보물상자에서만 나오는 한 벌(8번)
   다른 의상과 똑같이 여덟 부위로 나뉜다. 무장마다 어울리는 왕의 색을 썼다. 모두 게임의 창작이다.
   ===================================================================== */
const RAID = 8;
const SUNC = ['#7a4a10', '#c08a28', '#f8c850', '#ffe898', '#fffce4'];
const CROWC = {
  1: { dark: ['#120810', '#26101a', '#431a1e', '#6e2a24', '#a04a30'], hot: ['#5a1014', '#a02418', '#dc4a20', '#ff8c3c', '#ffd08a'] },
  2: { dark: ['#080c16', '#121a28', '#1e2c3a', '#345058', '#5a8482'], hot: ['#06343c', '#0c6468', '#1c9c98', '#5cdccc', '#d0fff0'] },
  3: { dark: ['#100810', '#22101a', '#381820', '#5c2c28', '#8c4c38'], hot: ['#4c0812', '#8c1018', '#c82428', '#f45c3c', '#ffb48c'] },
  4: { dark: ['#120820', '#241038', '#3c1a5c', '#5c3088', '#8c5cc0'], hot: ['#34107c', '#5c24b4', '#8c48e4', '#bc88ff', '#ecd8ff'] },
};
for (const k in CROWC) { const c = CROWC[k]; c.q = { body: ramp(c.dark), gold: ramp(SUNC), tip: ramp(c.hot) }; }
HAIR.crow1 = ramp(['#1a0a10', '#3a141a', '#6a2420', '#b04828', '#ffa050']); HAIR.crow2 = ramp(['#06141c', '#0c2a34', '#14505a', '#2c8c8c', '#8cf0e0']); HAIR.crow3 = ramp(['#16080e', '#341018', '#641820', '#a82c28', '#ff8858']); HAIR.crow4 = ramp(['#120a28', '#281450', '#482484', '#7c48c4', '#d0a4ff']);

/* 해 속의 세 발 까마귀 문장 */
function sunCrest(P, x, y, r, k = 1) {
  P.part(.4).disc(x, y, r, ramp(SUNC), .12); P.decal(() => {
    const d = ramp(CROWC[k].dark), u = r / 5; P.poly([x - 3 * u, y - 1.6 * u, x - .4 * u, y - .6 * u, x + 1.2 * u, y - 2.8 * u, x + 2.8 * u, y - 2.2 * u, x + 1.8 * u, y - 1 * u, x + 3 * u, y + .2 * u, x + .6 * u, y + 1.6 * u, x - 1.4 * u, y + 1.4 * u], d[0]);
    for (const q of [-1.1, .1, 1.2]) P.seg(x + q * u, y + 1.2 * u, x + q * 1.3 * u, y + 3.4 * u, d[0]);
  });
}
const plumes = (P, x, y, L, k, w = 3) => { for (const [a, n, v] of L) samQuill(P, x, y, a, n, w, CROWC[k].q, v || .5, CROWC[k].q.tip); };
const crownSam = k => ({ layers: { crown(P, R) {
  P.F = R.H; const s = Math.sin(R.t * 2.4) * 2; plumes(P, -5, -20, [[-168 + s, 15, .4], [-146 + s, 18, .55], [-124 + s, 19, .5], [-103 + s, 16, .62]], k, 3.2);
  P.part(.45).poly([-10, -17.4, 0, -20.4, 11.6, -17.6, 11.4, -14.4, 0, -16.6, -10.2, -14], ramp(SUNC), .7); P.part(.4).poly([6, -18.6, 15, -20.4, 20, -16.6, 13, -15.8], ramp(SUNC), .8); sunCrest(P, 1.4, -21, 4.6, k);
} } });
const shoulderSam = k => padBoth((P, R, far) => { plumes(P, 0, -1, far ? [[30, 12, .4], [58, 13, .5], [84, 12, .42]] : [[96, 13, .42], [124, 15, .56], [152, 14, .5]], k, 3.1); P.part(.45).disc(0, -1, 4.4, ramp(SUNC), .06); P.decal(() => P.disc(0, -1, 2, ramp(CROWC[k].hot))); });
const hemSam = (item, k) => hemBits(item, (P, x, y, r) => { P.F = null; samQuill(P, x, y - r * 2, 92, r * 5, r, CROWC[k].q, .6, CROWC[k].q.gold); }, [[.16, .56, 2.4], [.38, .7, 2.6], [.62, .7, 2.6], [.86, .56, 2.4]]);
/* 등 뒤의 두 날개. 뛸 때와 맞을 때 몸을 따라 접힌다 */
const backSam = (k, z = 1) => ({ layers: { back(P, R) {
  P.F = null; const [x, y] = fpt(R.T, -4, -R.B.tl + 4), s = Math.sin(R.t * 2.2) * 5 + (R.p.ln || 0) * .5, c = CROWC[k].q;
  for (const [d, m, v] of [[1, .72, -.12], [-1, 1, 0]]) { P.shift = v; const up = (d < 0 ? -152 - s : -34 + s) * RAD, L = 24 * z * m, ex = x + Math.cos(up) * L, ey = y + Math.sin(up) * L; for (let i = 0; i < 6; i++) { const u = i / 5; samQuill(P, lerp(x, ex, u), lerp(y, ey, u), up / RAD + d * (100 - u * 84), (17 + u * 14) * z * m, 3.6 * z, c, .36 + i % 2 * .2, i % 2 ? c.gold : c.tip); } P.part(.5).rope([[x, y], [(x + ex) / 2, (y + ey) / 2 - 2], [ex, ey]], 3.2 * z, 2 * z, ramp(SUNC), .1); }
  P.shift = 0;
} } });
const chestSam = (item, k, x = 1, y = -17, r = 5) => onChest(item, P => sunCrest(P, x, y, r, k)), shoeSam = (k, h) => shoe(CROWC[k].dark, SUNC, h), tassel2 = (P, x, y, k, a = 180) => plumes(P, x, y, [[a - 16, 13, .5], [a + 14, 15, .6]], k, 2.6);

const RAIDWEAR = {
  gangmu: ['정복왕의 선봉', k => [['타오르는 사자머리', hairWild(HAIR.crow3, SUNC)], ['삼족오 투구띠', crownSam(k)], ['영락의 찰갑', chestSam(topLamellar({ plate: CROWC[k].hot, cloth: CROWC[k].dark, lace: '#ffd070', cuff: SUNC }), k)], ['불깃 견갑', shoulderSam(k)], ['불깃 갑옷치마', hemSam(bottomTasset({ pants: CROWC[k].dark, plate: CROWC[k].hot, lace: '#ffd070', len: 6 }), k)], ['검은 깃 전투화', shoeSam(k, .6)], ['정복왕의 날개', backSam(k, 1.12)], ['영락 대검', themedSword(CROWC[k].hot, SUNC, SUNC, P => { sunCrest(P, 5, 0, 5.4, k); tassel2(P, -13, 0, k); for (let x = 16; x < 56; x += 9) P.part(.35).poly([x, -1.8, x + 5, 0, x, 1.8], ramp(SUNC), .8); }, { wide: 4 })]]],
  seorin: ['율령의 무희', k => [['청록 긴 머리', hairLong(HAIR.crow2, SUNC, 1)], ['해를 인 관', crownSam(k)], ['검은 깃 예복', chestSam(topRobe({ main: CROWC[k].dark, inner: '#ecfff8', trim: SUNC, sash: CROWC[k].hot, wide: 1, sleeve: CROWC[k].hot }), k, 0, -18, 4)], ['청록 깃 어깨', shoulderSam(k)], ['꼬리깃 주름치마', hemSam(bottomSkirt({ main: CROWC[k].hot, under: CROWC[k].dark, trim: SUNC, leg: '#e8fffa', slit: 1 }), k)], ['검은 깃 꽃신', shoeSam(k, .2)], ['율령의 날개', backSam(k)], ['꼬리깃 부채', themedFan({ leaf: CROWC[k].hot, rim: SUNC, rib: '#0c6468', tassel: SUNC, feather: 1 }, (P, R) => { for (const u of [.2, .5, .8]) sunCrest(P, ...fanAt(R, u, 12), 2.6, k); })]]],
  yuha: ['해를 쏘는 사냥꾼', k => [['불빛 묶은 머리', hairTail(HAIR.crow1, SUNC)], ['삼족오 이마띠', crownSam(k)], ['건국의 사냥옷', chestSam(topRobe({ main: CROWC[k].dark, inner: '#ffe8c0', trim: SUNC, sash: CROWC[k].hot, sleeve: CROWC[k].hot, cuff: SUNC }), k, -1, -18, 4)], ['불깃 어깨', shoulderSam(k)], ['불깃 자락', hemSam(bottomCoat({ pants: CROWC[k].hot, main: CROWC[k].dark, trim: SUNC, len: 6.6 }), k)], ['검은 깃 가죽화', shoeSam(k, .55)], ['건국의 날개', backSam(k, .96)], ['건국의 활', themedBow({ limb: CROWC[k].hot, tip: SUNC, str: '#fff0b0', gem: SUNC }, P => { sunCrest(P, 3, 0, 5, k); tassel2(P, -3, -16, k, -140); tassel2(P, -3, 16, k, 140); })]]],
  sahyeon: ['해를 단 기관사', k => [['보랏빛 단발', hairChop({ r: HAIR.crow4, band: SUNC })], ['삼족오 관', crownSam(k)], ['해 속의 작업복', chestSam(topMural({ main: CROWC[k].dark, trim: SUNC, inner: '#f0e0ff', cloud: '#bc88ff', cuff: CROWC[k].hot }), k, -1, -18, 4.6)], ['보랏빛 깃 어깨', shoulderSam(k)], ['꼬리깃 통바지', hemSam(bottomBaggy({ pants: CROWC[k].dark, main: CROWC[k].hot, trim: SUNC, cuff: SUNC }), k)], ['검은 깃 목화', shoeSam(k, .6)], ['천하의 날개', backSam(k)], ['해와 까마귀 고리', themedRing(CROWC[k].hot, SUNC, (P, R, pt, cx) => { hoop(P, pt, 14, 2, SUNC); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + R.t * .8; samQuill(P, ...pt(a, 14), a / RAD, 8, 2.4, CROWC[k].q, .6, CROWC[k].q.tip); } sunCrest(P, cx, 0, 6, k); })]]],
  bihyeong: ['그늘에 숨은 까마귀', k => [['청록 더벅머리', hairMop(HAIR.crow2, SUNC)], ['삼족오 머리띠', crownSam(k)], ['검은 깃 비단옷', chestSam(topRobe({ main: CROWC[k].dark, inner: '#ecfff8', trim: CROWC[k].hot, sash: SUNC, sleeve: CROWC[k].dark, cuff: SUNC }), k, -1, -17, 4)], ['청록 깃 어깨', shoulderSam(k)], ['꼬리깃 통바지', hemSam(bottomBaggy({ pants: CROWC[k].hot, main: CROWC[k].dark, trim: SUNC, cuff: SUNC }), k)], ['검은 깃 신', shoeSam(k, .2)], ['까마귀 날개', backSam(k, .92)], ['해 방울', themedBell(CROWC[k].hot, SUNC, CROWC[k].dark, (P, x, y, s) => sunCrest(P, x, y, s, k), P => { P.part(.45).disc(14, 0, 3.6, ramp(CROWC[k].hot)); tassel2(P, -8, 0, k); })]]],
  jinmyosu: ['해를 지키는 꼬마 수호수', k => [['불꽃 등갈기', beastMane({ c: CROWC[k].hot, kind: 'flame', tuft: SUNC })], ['해를 인 뿔', plus(beastHorn({ c: SUNC, gem: CROWC[k].hot }), { crown(P, R) { P.F = R.H; sunCrest(P, 2.6, -31, 5, k); } })], ['삼족오 등비단', plus(beastCloth({ main: CROWC[k].dark, trim: SUNC, petal: CROWC[k].hot }), { torso(P, R) { P.F = R.T; sunCrest(P, -3.4, -3.4, 5.6, k); } })], ['해 목걸이', beastCollar({ c: CROWC[k].dark, bell: SUNC })], ['불깃 날개무늬', beastWing(CROWC[k].hot, SUNC)], ['검은 깃 발목 고리', beastAnklet(CROWC[k].dark, SUNC, 1)], ['까마귀 꼬리깃', plus(beastTail({ c: CROWC[k].hot, bead: SUNC }), { back(P, R) { if (R.k > .55) return; P.F = null; plumes(P, ...R.tail[2], [[196, 17, .4], [220, 20, .56], [246, 17, .5]], k, 3.4); } })], ['삼족오 발톱', beastClaw({ c: CROWC[k].dark, claw: SUNC, long: 1.25 })]]],
  seonhwa: ['천하의 무희', k => [['보랏빛 올림머리', hairUp({ r: HAIR.crow4, band: SUNC })], ['삼족오 장보관', crownSam(k)], ['해 무늬 큰소매 저고리', chestSam(topRobe({ main: CROWC[k].hot, inner: '#fbf0ff', trim: SUNC, sash: CROWC[k].dark, wide: 1, sleeve: CROWC[k].dark }), k, -1, -17, 3.6)], ['보랏빛 깃 어깨', shoulderSam(k)], ['꼬리깃 주름치마', hemSam(flare(bottomSkirt({ main: CROWC[k].dark, under: CROWC[k].hot, trim: SUNC, leg: '#f0e0ff' })), k)], ['검은 깃 꽃신', shoeSam(k, .2)], ['천하의 날개', backSam(k)], ['해를 수놓은 긴소매', silkSleeve({ c: CROWC[k].hot, trim: SUNC, bell: SUNC, deco: (P, p) => { sunCrest(P, ...p[3], 2.8, k); sunCrest(P, ...p[6], 3.4, k); } })]]],
  ondal: ['정복왕의 장사', k => [['불빛 상투', hairBrute(HAIR.crow3, SUNC)], ['삼족오 상투관', crownSam(k)], ['붉은 깃 전포', chestSam(topBrute({ main: CROWC[k].dark, trim: SUNC, belt: SUNC, band: CROWC[k].hot }), k, 1, -18, 5)], ['불깃 어깨', shoulderSam(k)], ['불깃 통바지', hemSam(bottomBaggy({ pants: CROWC[k].hot, main: CROWC[k].dark, trim: SUNC, cuff: SUNC }), k)], ['검은 깃 신', shoeSam(k, .34)], ['정복왕의 날개', backSam(k, 1.16)], ['해를 쥔 손', handWrap({ c: CROWC[k].hot, trim: SUNC, deco(P, h) { sunCrest(P, 1 * h, 0, 3.4 * h, k); P.part(.4); for (const y of [-2.4, 0, 2.4]) P.poly([3.4 * h, (y - .9) * h, 7.6 * h, y * h, 3.4 * h, (y + .9) * h], ramp(SUNC), .8); } })]]],
  yeonhwa: ['알에서 깬 동자', k => [['불빛 쌍상투', hairChild({ r: HAIR.crow1, band: SUNC })], ['아기 삼족오 관', crownSam(k)], ['불깃 저고리', topKasa(snip(topRobe({ main: CROWC[k].dark, inner: '#fff0d0', trim: SUNC, sash: CROWC[k].hot, sleeve: CROWC[k].hot, cuff: SUNC }), .42), CROWC[k].hot, SUNC)], ['불깃 어깨', shoulderSam(k)], ['불깃 솜바지', hemSam(bottomBaggy({ pants: CROWC[k].hot, main: CROWC[k].dark, trim: SUNC, cuff: SUNC }), k)], ['검은 깃 솜신', shoeSam(k, .2)], ['아기 까마귀 날개', backSam(k, .76)], ['해 방망이와 알 목탁', themedStaff({ wood: SUNC, rod: CROWC[k].dark, tassel: CROWC[k].hot }, P => { plumes(P, 18, 0, [[-64, 10, .5], [64, 10, .5], [-32, 13, .6], [32, 13, .6], [0, 14, .7]], k, 2.8); sunCrest(P, 19, 0, 6, k); })]]],
};
const RAIDKING = { gangmu: 3, seorin: 2, yuha: 1, sahyeon: 4, bihyeong: 2, jinmyosu: 1, seonhwa: 4, ondal: 3, yeonhwa: 1 };
for (const c of ORDER) { const [name, f] = RAIDWEAR[c]; f(RAIDKING[c]).forEach(([n, it], i) => { PARTS[c][SLOT8[i]][RAID] = named(n, it); }); SETS[c].push([name, Array(8).fill(RAID)]); }
FEST_TAG[RAID] = '삼족오';

/* ---------- 삼족오 날개 오라: 하드를 처음 돌파한 보상 ---------- */
const auraSpr = i => sprite('kingaura.' + i, () => { const p = new Paint(260, 190, 1, 130, 128), a = Math.sin(i / 8 * TAU) * 13, c = SAMC[1]; samWing(p, -6, 0, -148 + a, .98, -1, c, .06); samWing(p, 6, 0, -32 - a, .98, 1, c, .06); return p.toCanvas(C('#ffb040')); });
function drawAura(g, x, y, t, z = 1) {
  const s = auraSpr(Math.floor(t * 7) % 8), a = g.globalAlpha; glow(g, x, y - 6, 92 * z + Math.sin(t * 4) * 5, '#ff9a30', .4); g.globalAlpha = a * .82; g.drawImage(s, Math.round(x - 130 * z), Math.round(y - 128 * z), Math.round(260 * z), Math.round(190 * z));
  for (let i = 0; i < 9; i++) { const u = (hash(i, 5) + t * (.3 + hash(i, 6) * .3)) % 1, s = i & 1 ? 1 : -1; g.globalAlpha = a * (1 - u); g.fillStyle = i % 3 ? '#ffb84a' : '#fff0b0'; g.fillRect(Math.round(x + s * (22 + hash(i, 7) * 66) * z), Math.round(y - 20 * z - u * 60), 2, 2); } g.globalAlpha = a;
}
