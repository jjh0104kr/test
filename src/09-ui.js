'use strict';
/* =====================================================================
   화면: 메인, 캐릭터 선택, 의상, 경기장, 대전 HUD, 결과, 소개·방법·제작자
   ===================================================================== */
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

/* 역사 사실과 게임 해석을 나눠 적는다 */
const HISTORY = {
  gangmu: {
    z: ['고리 모양 손잡이 끝을 지닌 환두대도는 삼국의 무덤에서 두루 나온 칼이다.', '무겁게 이어지는 세 번의 베기로 옮겼다.'],
    a: ['개마무사는 말과 무사가 함께 찰갑을 두른 중장기병이다. 안악 3호분과 쌍영총 벽화에 그 모습이 남아 있다.', '갑옷 입은 말의 영체와 함께 달려든다.'],
    s: ['무용총 수렵도는 말을 달리며 활로 사슴과 호랑이를 쫓는 장면을 그린 5세기 무렵의 고분벽화다.', '벽화의 역동을 호랑이 모양 검기로 바꿨다.'],
    d: ['고구려는 평지성과 산성을 짝지어 지켰다. 국내성과 환도산성이 대표적이다.', '성벽이 솟아 피해를 줄이고 적을 밀어낸다.'],
    f: ['광개토대왕릉비는 414년 장수왕이 세운 높이 약 6.4미터의 비석으로, 왕의 정복 활동을 새겼다.', '능비와 군기, 기병대의 영체가 전장을 가로지른다.'],
    dash: ['개마무사는 무거운 무장을 하고도 돌격으로 진형을 무너뜨렸다.', '짧은 질주로 거리를 좁힌다.'],
  },
  seorin: {
    z: ['무령왕릉에서 나온 곱은옥과 금속 장신구는 백제 공예의 섬세함을 보여 준다.', '옥빛 기운을 부채로 날린다.'],
    a: ['칠지도는 몸체 양쪽으로 가지가 세 개씩 뻗은 칼이다. 금으로 새긴 글씨가 있으며 일본 이소노카미 신궁에 전한다.', '일곱 갈래 빛의 검이 차례로 날아간다.'],
    s: ['백제금동대향로는 1993년 부여 능산리 절터에서 나왔다. 용 받침, 연꽃 몸체, 산악 뚜껑, 봉황으로 이루어진다.', '연기와 봉황이 주위를 맴돌며 태운다.'],
    d: ['정림사지 오층석탑은 백제의 마지막 도읍 사비, 지금의 부여에 남아 있는 석탑이다.', '석탑의 결계로 상대의 발을 묶는다.'],
    f: ['금동대향로의 뚜껑에는 겹겹의 산과 사람, 짐승이 새겨지고 꼭대기에 봉황이 앉아 있다.', '산과 구름이 일고 큰 봉황이 난다.'],
    dash: ['백제의 수막새 기와에는 부드럽게 부푼 꽃잎의 연꽃무늬가 즐겨 쓰였다.', '발밑에 연꽃을 피워 적을 밀치고 날아오는 공격을 한 번 지운다.'],
  },
  yuha: {
    z: ['화랑도는 신라의 청소년 수련 단체로, 진흥왕 때 정비되었다고 전한다.', '수련으로 다진 빠른 연속 사격이다.'],
    a: ['천마도는 1973년 경주 천마총에서 나왔다. 자작나무 껍질로 만든 말다래에 하늘을 나는 말을 그렸다.', '황금빛 말의 기운이 화살을 감싼다.'],
    s: ['『삼국사기』에는 신라의 쇠뇌 기술자 구진천이 669년 당나라에 불려 갔으나 제 솜씨를 다 보여 주지 않았다는 이야기가 실려 있다.', '송진을 바른 화살로 상대를 벽에 붙인다. 이런 화살을 썼다는 기록은 없으며 게임의 창작이다.'],
    d: ['경주 첨성대는 선덕여왕 때 세운 것으로 전하며, 천문을 관측하던 시설로 알려져 있다.', '북두칠성을 표적 삼아 일곱 방향에서 쏜다.'],
    f: ['신라는 676년 당나라 군대를 몰아내며 삼국 통일을 마무리했다.', '떠오르는 해와 화살비로 표현했다.'],
    dash: ['화랑들은 이름난 산천을 찾아다니며 심신을 닦았다. 화랑도를 풍월도라고도 불렀다.', '제자리에서 기세를 올려 화살을 세 갈래로 쏜다.'],
  },
};
const KEYS = [['z', 'Z'], ['a', 'A'], ['s', 'S'], ['d', 'D'], ['dash', 'Space'], ['f', 'F']];

/* ---------- 저장: 플레이어 정보, 전적, 재화, 보유품 ---------- */
const PRICE = { hair: 300, crown: 450, top: 600, shoulder: 350, bottom: 450, shoes: 250, back: 400, weapon: 700 };
/* 상점에서 고르는 칸: 의상 여덟 부위와 표정. 표정은 의상 한 벌에 들지 않는다 */
const SHOP_SLOTS = [...SLOTS, ['face', '표정']];
const goodsOf = (c, s) => s === 'face' ? EXPR : PARTS[c][s];
const isFree = (c, s, i) => i === 0 || goodsOf(c, s)[i].name === '장식 없음';
const priceOf = (c, s, i) => isFree(c, s, i) ? 0 : i === RAID && s !== 'face' ? -1 : s === 'face' ? EXPR[i].cost : PRICE[s] + (i >= 2 ? 100 : 0);
const THEMES = [
  { id: 'nation', name: '나라의 무예장', desc: '대표 무장의 나라에 맞춰 배경이 바뀐다.', cost: 0 },
  { id: 'petal', name: '꽃비 내리는 날', desc: '나라의 무예장에 꽃잎이 가득 흩날린다.', cost: 900 },
  { id: 'dusk', name: '황혼의 도성', desc: '세 나라의 궁궐이 노을에 잠긴 풍경.', cost: 900 },
  { id: 'moon', name: '달밤의 무예장', desc: '보름달과 반딧불이 무예장을 비춘다.', cost: 1300 },
  { id: 'snow', name: '눈 덮인 무예장', desc: '북방에서 내려온 눈발이 날린다.', cost: 1300 },
];
const DECOS = [
  { id: 'tiger', kind: 'beast', name: '수렵도의 호랑이', desc: '곁을 지키는 붉은 호랑이 영체.', cost: 900 },
  { id: 'phoenix', kind: 'beast', name: '향로의 봉황', desc: '머리 위를 맴도는 금빛 봉황.', cost: 1200 },
  { id: 'heavenly', kind: 'beast', name: '천마도의 천마', desc: '하늘을 달리는 말의 영체.', cost: 1200 },
  { id: 'stele', kind: 'relic', name: '능비 모형', desc: '광개토대왕릉비를 본뜬 석물.', cost: 700 },
  { id: 'burner', kind: 'relic', name: '금동 향로', desc: '은은한 연기가 오르는 향로.', cost: 700 },
  { id: 'pagoda', kind: 'relic', name: '오층석탑', desc: '정림사지 석탑을 본뜬 석물.', cost: 700 },
  { id: 'obs', kind: 'relic', name: '첨성대 모형', desc: '별을 살피는 천문대 석물.', cost: 700 },
];
const Save = {
  key: 'samguk-jaengpae.v1',
  d: { name: '무명 무사', lv: 1, exp: 0, coin: 1200, rec: [0, 0, 0], by: {}, log: [], hero: 'gangmu', costumes: {}, own: null, theme: 'nation', themes: ['nation'], deco: { beast: null, relic: null }, decos: [], level: 1, best: 1 },
  load() {
    try { const v = JSON.parse(localStorage.getItem(this.key)); if (v && typeof v === 'object') Object.assign(this.d, v); } catch { }
    const d = this.d, num = (v, a) => Number.isFinite(v) && v >= 0 ? Math.floor(v) : a; delete d.match; d.name = String(d.name || '무명 무사').slice(0, 10); d.lv = Math.max(1, num(d.lv, 1)); d.exp = num(d.exp, 0); d.coin = num(d.coin, 1200); if (!Array.isArray(d.rec)) d.rec = []; d.rec = [0, 1, 2].map(i => num(d.rec[i], 0)); if (!Array.isArray(d.log)) d.log = []; if (!CHARS[d.hero]) d.hero = 'gangmu'; if (!LEVELS[d.level]) d.level = 1; d.best = d.best === 3 ? 3 : 1;
    if (!d.by || typeof d.by !== 'object') d.by = {}; const fresh = !d.own || typeof d.own !== 'object'; if (fresh) d.own = {};
    for (const c of ORDER) {
      const b = Array.isArray(d.by[c]) ? d.by[c] : []; d.by[c] = [num(b[0], 0), num(b[1], 0)]; const k = d.costumes[c] || {}, o = d.own[c] || (d.own[c] = {}); d.costumes[c] = {};
      for (const [s] of SHOP_SLOTS) { const all = [...goodsOf(c, s).keys()]; let i = all.includes(k[s]) ? k[s] : 0; const have = new Set(Array.isArray(o[s]) ? o[s].filter(q => all.includes(q)) : []); for (const q of all) if (isFree(c, s, q)) have.add(q); if (fresh) have.add(i); if (!have.has(i)) i = 0; o[s] = [...have].sort(); d.costumes[c][s] = i; }   // 예전에 입던 옷은 그대로 보유
    }
    { const t = d.trial && typeof d.trial === 'object' ? d.trial : {}, c = Array.isArray(t.clear) ? t.clear : []; d.trial = { hard: t.hard ? 1 : 0, clear: [0, 1].map(i => Math.min(4, num(c[i], 0))), best: [0, 1].map(i => num(Array.isArray(t.best) ? t.best[i] : 0, 0)), at: [0, 1].map(i => clamp(num(Array.isArray(t.at) ? t.at[i] : 1, 1), 1, 4)), wrong: [0, 1].map(i => clamp(num(Array.isArray(t.wrong) ? t.wrong[i] : 0, 0), 0, 3)) }; }   // 왕의 시험(난이도별): 돌파한 페이즈, 처음부터 끝까지 가장 빠른 기록(초), 이어 할 페이즈와 그때까지 틀린 문제 수
    d.king = kingData(d.king, d.trial.clear);   // 왕의 시험 보상(29-vault.js)
    if (!Array.isArray(d.themes)) d.themes = []; d.themes = THEMES.filter(t => !t.cost || d.themes.includes(t.id)).map(t => t.id); if (!d.themes.includes(d.theme)) d.theme = 'nation';
    if (!Array.isArray(d.decos)) d.decos = []; d.decos = DECOS.filter(t => d.decos.includes(t.id)).map(t => t.id); if (!d.deco || typeof d.deco !== 'object') d.deco = {}; for (const k of ['beast', 'relic']) if (!DECOS.some(t => t.id === d.deco[k] && t.kind === k && d.decos.includes(t.id))) d.deco[k] = null;
  },
  put() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch { } },
  need(l = this.d.lv) { return 80 + l * 40; },
  pay(n) { if (this.d.coin < n) return false; this.d.coin -= n; return true; },
  /* 대전 결과를 기록하고 보상을 돌려준다. r: 1 승, 0 무, -1 패 */
  record(r, m, hpk, why) {
    const d = this.d, p = LEVELS[m.level].pay, coin = Math.round((r > 0 ? 320 + hpk * 80 : r < 0 ? 120 : 160) * p / 10) * 10, exp = r > 0 ? 100 : r < 0 ? 40 : 60; let up = 0;
    d.rec[r > 0 ? 0 : r < 0 ? 1 : 2]++; if (r) d.by[m.p1][r > 0 ? 0 : 1]++; d.coin += coin; d.exp += exp; while (d.exp >= this.need()) { d.exp -= this.need(); d.lv++; up++; d.coin += 200; } d.log.unshift({ a: m.p1, b: m.p2, r, why, s: m.stage, l: m.level }); d.log.length = Math.min(8, d.log.length); this.put(); return { coin, exp, up };
  },
};
const won = n => Number(n).toLocaleString('ko-KR');
const coinIcon = () => sprite('coin', () => { const P = new Paint(18, 18, 1, 0, 0), r = ramp(GOLD); P.part(0).disc(9, 9, 7.4, r); P.decal(() => { P.disc(9, 9, 5.4, ramp('#b8741c')); P.poly([9, 4.6, 13.4, 9, 9, 13.4, 4.6, 9], r, .8); P.poly([7.4, 7.4, 10.6, 7.4, 10.6, 10.6, 7.4, 10.6], '#5a2c14'); }); return P.toCanvas(); });
const cvOf = (s, cls) => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; if (cls) c.className = cls; c.getContext('2d').drawImage(s, 0, 0); return c; };
const coinEl = n => { const e = el('span', 'coin'); e.append(cvOf(coinIcon()), el('b', '', won(n))); return e; };
/* 얼굴 초상 */
function portrait(char, costume, size = 44, k = 1) { const c = document.createElement('canvas'); c.width = c.height = size; const B = BODY[char], z = 1.62 / B.hs, d = new Doll(char, costume, z * k, size, size, (19 - B.nf * B.kx * z) * k, (47 + chinY(B) * z) * k); d.pose = { ...POSE0, ...IDLE[char], ...(B.beast ? {} : { nx: -20, ny: 30, w: 100, hy: 0, ln: 0, fx: 14, fy: 30 }) }; d.settle(40); d.render(c); return c; }
/* ---------- 붓글씨 로고 (글꼴에 기대지 않고 획을 직접 그린다) ---------- */
const GLYPHS = [
  [[48, 4, 38, 28, 10, 52], [40, 27, 52, 38, 64, 46], [80, 2, 79, 30, 80, 57], [80, 30, 98, 26], [26, 63, 26, 80, 29, 97], [24, 64, 52, 62, 78, 60, 77, 78, 75, 97], [29, 92, 52, 91, 75, 89]],
  [[18, 13, 46, 9, 76, 7, 75, 24, 69, 41], [4, 52, 50, 48, 97, 45], [50, 49, 50, 58, 49, 67], [22, 72, 48, 69, 77, 67, 76, 82, 72, 100]],
  [[10, 13, 32, 10, 56, 7], [38, 10, 30, 32, 6, 52], [30, 30, 42, 40, 56, 47], [68, 5, 67, 30, 68, 55], [68, 30, 84, 27], [87, 0, 86, 30, 87, 59], [54, 65, 34, 72, 34, 88, 54, 97, 74, 88, 74, 72, 56, 65]],
  [[8, 19, 32, 16, 57, 13], [22, 20, 25, 42, 27, 66], [45, 17, 44, 42, 42, 64], [2, 73, 30, 68, 62, 62], [71, 8, 70, 46, 71, 86], [71, 46, 88, 43], [91, 0, 90, 50, 91, 102]],
];
function drawLogo(cv) {
  const P = new Paint(cv.width, cv.height, .74, 16, 20), W = cv.width, R = rng(12);
  P.part(0); for (let i = 0; i < 90; i++) { const u = i / 90, x = 4 + u * 402, k = Math.sin(u * Math.PI) ** .35; P.limb(x, 48 + (R() - .5) * 60 * k, Math.min(404, x + 34 + R() * 26), 44 + (R() - .5) * 60 * k, 13 * k + R() * 8, 5 + R() * 6, '#0f0a18'); }
  for (let i = 0; i < 60; i++) { const a = R() < .5 ? -1 : 1, y = 8 + R() * 82; P.limb(a < 0 ? 30 : 384, y, a < 0 ? 24 - R() * 42 : 390 + R() * 42, y + (R() - .5) * 22, 4 + R() * 4, .4, '#0f0a18'); }
  const gold = ['#6a2c10', '#a85a18', '#d8922a', '#f4c050', '#ffe490', '#fffbe0'];
  const pass = (dx, dy, dw, col, sh) => GLYPHS.forEach((gl, k) => gl.forEach((s, j) => {
    const q = spline(s.map((v, i) => i & 1 ? v + dy : v + dx + k * 104), 8, false), n = q.length / 2 - 1, ring = k === 2 && j === 6;
    for (let i = 0; i < n; i++) { const u = i / n, w = (ring ? 5 + Math.sin(u * TAU) * 1.3 : 6 + Math.cos(u * TAU) * .9 - (u > .7 ? Math.pow((u - .7) / .3, 1.7) * 4.6 : 0) + (u < .12 ? (1 - u / .12) * 1.6 : 0)) + dw, a = [q[i * 2], q[i * 2 + 1], q[i * 2 + 2], q[i * 2 + 3]]; if (sh) { const L = Math.max(1.4, w) * .74, x = (a[0] + a[2]) / 2, y = (a[1] + a[3]) / 2; P.poly(spline([a[0] - L, a[1] - w * .5, a[0] + L * .3, a[1] - w, a[2] + L, a[3] - w * .4, a[2] + L * .8, a[3] + w * .7, a[0] - L * .4, a[1] + w], 3), ramp(gold), (px, py) => .98 - py / 118 + (hash(px * .35 + py * .12 | 0, py * 1.2 | 0, 4) > .86 ? -.1 : 0) + (px - x + (py - y)) * -.018); } else P.limb(...a, Math.max(.8, w), Math.max(.8, w), col); }
  }));
  P.part(0); pass(2, 5, 1.6, '#5a1018'); pass(0, 0, 2.2, '#2a0c10'); pass(-.8, -1, .8, '#fff0b8'); pass(0, .4, -.1, null, 1);
  P.toCanvas(null, cv);
}

/* ---------- 스킬 아이콘 ---------- */
function skillIcon(char, key) {
  return sprite(`ic.${char}.${key}`, () => {
    const c = document.createElement('canvas'); c.width = c.height = 36; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const pal = PAL[CHARS[char].pal], G = g.createRadialGradient(18, 20, 2, 18, 18, 26); G.addColorStop(0, pal[2]); G.addColorStop(.6, pal[3]); G.addColorStop(1, '#0c0818'); g.fillStyle = G; g.fillRect(0, 0, 36, 36);
    const pt = (s, ox, oy, fn, ol) => { const P = new Paint(36, 36, s, ox, oy); fn(P); g.drawImage(P.toCanvas(ol === undefined ? C('#1a0a18') : ol), 0, 0); }, sl = (a, b, r = 15) => { const s = slashSprite(CHARS[char].pal, r, a, b, 1, .5); g.drawImage(s, 18 - s.ox, 18 - s.oy); }, at = f => P => { P.F = frame(0, 0); f(P); };
    const K = KIT[char]; if (K) { K.icon[key]({ g, pal, pt, sl }); return c; }
    const D = {
      gangmu: { z: () => sl(-120, 60), a: () => pt(.62, -4, 66, P => drawHorse(P, .8, { r: GLOW.red, armor: ['#4a0c1c', '#8c1c28', '#c8402e', '#ff8a4a', '#ffd89a'] })), s: () => pt(.72, -8, 53, P => drawTiger(P, .5, { r: GLOW.red })), d: () => g.drawImage(fortSpr(0), 30, 50, 64, 46, 1, 7, 34, 25), f: () => pt(.31, 17, 34, at(P => drawStele(P, ['#5a3a4c', '#94646a', '#d49a84', '#ffe0b0', '#fffbe0']))), dash: () => pt(.3, 13, 31, P => drawHorse(P, 2.4, { r: GLOW.red })) },
      seorin: { z: () => sl(-90, 90), a: () => pt(.36, 18, 30, at(P => drawSevenSword(P, GLOW.jade))), s: () => pt(.42, 18, 34, at(P => drawBurner(P, GOLD))), d: () => pt(.42, 18, 35, at(P => drawPagoda(P, GLOW.jade, .92))), f: () => pt(.24, 22, 19, P => drawPhoenix(P, 1, { r: GLOW.jade, t: GLOW.gold })), dash: () => { for (const [n, r, w, c] of [[8, 11, 5, 2], [8, 7, 4, 1]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + (c === 1 ? .39 : 0); ellFill(g, 18 + Math.cos(a) * r, 18 + Math.sin(a) * r, w, w, pal[c]); } ellFill(g, 18, 18, 5, 5, PAL.gold[1]); ellRing(g, 18, 18, 16, 16, PAL.gold[1], 1); } },
      yuha: { z: () => { for (const y of [10, 17, 24]) { g.fillStyle = pal[1]; g.fillRect(5 + y % 3 * 2, y, 22, 2); g.fillStyle = pal[0]; for (let i = 0; i < 4; i++) g.fillRect(27 + y % 3 * 2 + i, y - 3 + i, 1, 8 - i * 2); } }, a: () => pt(.36, 14, 33, P => drawHorse(P, 2.2, { r: GLOW.gold, wing: 1 })), s: () => { g.fillStyle = '#5a2c14'; g.fillRect(30, 1, 5, 34); g.fillStyle = '#8c5028'; g.fillRect(30, 1, 2, 34); for (const [x, y, r] of [[28, 12, 6], [27, 20, 8], [29, 27, 5]]) ellFill(g, x, y, r, r - 1, RESIN[2]); ellFill(g, 25, 18, 4, 3, RESIN[1]); resinArrow(g, 12, 18, 1, .1); }, d: () => { const q = [[4, 12], [10, 8], [16, 11], [21, 15], [23, 22], [31, 24], [32, 16]]; g.fillStyle = pal[2]; for (let i = 1; i < 7; i++) for (let k = 0; k < 1; k += .1) g.fillRect(lerp(q[i - 1][0], q[i][0], k) | 0, lerp(q[i - 1][1], q[i][1], k) | 0, 1, 1); for (const [x, y] of q) { g.fillStyle = pal[1]; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); g.fillStyle = pal[0]; g.fillRect(x - 1, y - 1, 3, 3); } }, f: () => { ellFill(g, 18, 19, 9, 9, pal[1]); ellFill(g, 18, 19, 6, 6, pal[0]); g.fillStyle = pal[1]; for (let i = 0; i < 12; i++) for (let k = 11; k < 16; k++) g.fillRect(Math.round(18 + Math.cos(i * TAU / 12) * k), Math.round(19 + Math.sin(i * TAU / 12) * k), 1, 1); }, dash: () => { glow(g, 18, 26, 18, '#ffc23c', .7); g.fillStyle = pal[1]; for (const [dx, h] of [[-10, 9], [0, 16], [10, 9]]) { g.fillRect(17 + dx, 30 - h, 2, h); for (let i = 0; i < 5; i++) g.fillRect(18 + dx - i, 29 - h + i, i * 2, 1); } ellRing(g, 18, 30, 14, 4, pal[0], 1); } },
    };
    D[char][key](); return c;
  });
}
const iconEl = (char, key, cls = 'ico') => { const s = skillIcon(char, key), c = document.createElement('canvas'); c.width = c.height = 36; c.className = cls; c.getContext('2d').drawImage(s, 0, 0); return c; };

/* 캐릭터 카드 배경: 국가 깃발과 휘도는 기운 */
const EMB = { gangmu: ['#8c1822', 'crow'], seorin: ['#1f7a78', 'lotus'], yuha: ['#26407c', 'sun'] };
function auraBack(g, w, h, char, t, cx, by, bx = 22) {
  const p = PAL[CHARS[char].pal]; g.save(); const [bc, em] = EMB[char], b = bannerSprite(bc, em, 74, 168); g.globalAlpha = .82; g.fillStyle = '#1c1220'; g.fillRect(cx + bx, by - 226, 88, 4); for (let r = 0; r < b.height; r += 2) g.drawImage(b, 0, r, b.width, 2, cx + bx + 6 + Math.round(Math.sin(t * 1.8 - r * .05) * r * .02), by - 222 + r, b.width, 2); g.globalAlpha = 1;
  /* 휘도는 기운: 바깥색부터 안쪽색까지 세 겹으로 칠한 붓자국 */
  for (let l = 0; l < 3; l++) { const a0 = t * (.55 + l * .12) + l * 2.2, R = 78 + l * 9, N = 92; for (const [k, c, al] of [[1, p[3], .62], [.62, p[2], .9], [.24, p[1], .95]]) { g.globalAlpha = al; for (let i = 0; i < N; i++) { const u = i / N, a = a0 + u * 2.5, q = Math.pow(u, .7) * Math.pow(1 - u, .32) * 1.6, r = R + Math.sin(u * 7 + t * 2 + l) * 4 - u * 8, s = (15 - l * 3) * q * k; if (s > .5) ellFill(g, cx + Math.cos(a) * r, by - 78 + Math.sin(a) * r * .94 - (1 - k) * 2, s, s * .92, c); } } }
  for (let i = 0; i < 26; i++) { const u = (hash(i, 1) + t * (.16 + hash(i, 2) * .2)) % 1, x = cx + (hash(i, 3) - .5) * 190 + Math.sin(t * 2 + i) * 5, y = by - u * 210; g.globalAlpha = 1 - u; g.fillStyle = p[i % 3]; const s = i % 4 ? 2 : 3; g.fillRect(x | 0, y | 0, s, s); }
  g.globalAlpha = .5; ellFill(g, cx, by, 62, 9, '#080410'); g.restore();
}
const App = {
  screen: '', t: 0, sel: { p1: 'gangmu', p2: 'seorin', r1: 0, r2: 1, stage: 0 }, held: {}, tapT: {}, runK: 0, battle: null, paused: false, busy: 0,
  boot() {
    Save.load(); this.sel.p1 = Save.d.hero; this.cv = $('#game'); this.g = this.cv.getContext('2d'); this.g.imageSmoothingEnabled = false; this.ui = $('#ui'); this.fit(); addEventListener('resize', () => this.fit());
    addEventListener('keydown', e => this.key(e)); addEventListener('keyup', e => { delete this.held[e.code]; }); addEventListener('blur', () => { this.held = {}; if (this.screen === 'battle' && this.battle.phase !== 'end' && !this.paused && !this.battle.o.auto) this.pause(true); });
    addEventListener('pointerdown', () => Sound.init()); $('#snd').onclick = () => this.sound();
    this.petals = Array.from({ length: 34 }, () => ({ x: Math.random() * VW, y: Math.random() * VH, v: 9 + Math.random() * 18, p: Math.random() * 9, c: ['#ffb8a0', '#f07a6a', '#ffe0b0'][Math.random() * 3 | 0] })); this.go('title');
    let last = performance.now(), acc = 0; const loop = n => { acc += Math.min(.1, (n - last) / 1000); last = n; let k = 0; while (acc >= 1 / 60 && k++ < 5) { this.step(1 / 60); acc -= 1 / 60; } if (k >= 5) acc = 0; if (k) this.draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
  fit() { const s = Math.min(innerWidth / 1280, innerHeight / 720); $('#stage').style.transform = `translate(${(innerWidth - 1280 * s) / 2}px,${(innerHeight - 720 * s) / 2}px) scale(${s})`; },
  sound() { Sound.init(); const on = Sound.toggle(); $('#snd').textContent = on ? '소리 켜짐' : '소리 꺼짐'; },
  key(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.target && e.target.tagName === 'INPUT') return; const k = e.code; Sound.init(); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k) && !(k === 'Space' && document.activeElement && document.activeElement.tagName === 'BUTTON' && (this.screen !== 'battle' || this.paused || this.battle.phase === 'end'))) e.preventDefault(); if (k === 'KeyM' && !e.repeat) return this.sound(); if (this.busy) return;
    const S = this.screen; if (S === 'battle' && !this.paused && this.battle.phase !== 'end') {
      if (e.repeat) return; if (this.battle.menu) return this.wheelKey(k); this.held[k] = 1; if (k === 'Escape' || k === 'KeyP') return this.pause(true); const c = this.battle.p1.ctrl; if (this.battle.o.auto) return;
      if (this.battle.boss && this.battle.phase === 'quiz') return this.quizKey(k);
      if (this.battle.scn) { if (k === 'KeyZ' || k === 'Enter' || k === 'Space') this.battle.skip(); else if (k === 'KeyX') this.battle.skip(1); return; }
      if (k.startsWith('Arrow')) { if (this.t - (this.tapT[k] ?? -9) < .28) this.runK = 1; this.tapT[k] = this.t; }   // 같은 방향키를 두 번 누르면 달린다
      /* 맞고 있거나 다른 동작 중에 누른 스킬은 0.45초 동안 기억했다가 움직일 수 있을 때 나간다. 쓰고 있는 스킬을 다시 누른 것은 짧게만 기억한다 */
      const F = this.battle.p1, keep = q => F.move && F.move.key === q ? .18 : .45; if (k === 'KeyX') c.press('jump'); if (k === 'Space') this.held.ArrowUp ? c.press('jump') : c.press('dash', keep('dash')); const m = { KeyZ: 'z', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyF: 'f' }[k]; if (m) { c.press(m, m === 'z' ? .18 : keep(m)); if (m !== 'z') this.deny(m); } return;
    }
    if (k === 'Escape') { if (this.paused) return this.pause(false); if (this.backFn) { Sound.play('back'); this.backFn(); } return; }
    if (this.keyFn && this.keyFn(k, e) === true) { e.preventDefault(); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { const L = [...(this.paused ? $('#pause') : this.ui).querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent); if (!L.length) return; const i = L.indexOf(document.activeElement), d = k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 1; L[i < 0 ? 0 : (i + d + L.length) % L.length].focus(); Sound.play('move'); }
  },
  deny(m) { const f = this.battle.p1, lk = f.K.lock && f.K.lock(f, m, this.battle), bad = m === 'f' ? f.gauge < 100 : f.wait(m) > .4 || lk; if (lk && f.wait(m) <= 0 && f.state === 'free') this.battle.fx.word(f.x, scr(f, 108), lk, '#ffc0a8'); const s = this.hud && this.hud.sk[m]; if (bad && s) { s.box.classList.remove('deny'); void s.box.offsetWidth; s.box.classList.add('deny'); Sound.play('no'); } },
  /* 어두워졌다가 밝아지는 화면 전환 */
  nav(n, ...a) { if (this.busy) return; this.busy = 1; $('#wipe').className = 'out'; setTimeout(() => { this.busy = 0; this.go(n, ...a); }, 200); },
  go(n, ...a) { this.screen = n; this.paused = false; this.held = {}; this.runK = 0; this.keyFn = this.backFn = null; this.view = this.wheel = null; this.ui.innerHTML = ''; this.ui.className = 's-' + n; this.cv.style.transform = ''; if (n !== 'battle') this.battle = null; Sound.setMode(n === 'battle' ? 'fight' : 'menu'); const w = $('#wipe'); w.className = ''; void w.offsetWidth; w.className = 'on'; this['ui_' + n](...a); },
  btn(txt, fn, cls = '', snd = 'ok') { const b = el('button', 'btn ' + cls, `<span>${txt}</span>`); b.onclick = () => { Sound.init(); if (snd) Sound.play(snd); fn(); }; b.onmouseenter = () => { if (!b.disabled) Sound.play('move'); }; return b; },
  head(t, sub) { const h = el('header', 'head'); h.append(el('h2', '', t)); if (sub) h.append(el('p', '', sub)); this.ui.append(h); return h; },
  back(fn, txt = '로비로') { this.backFn = fn; const b = this.btn(txt, fn, 'small back', 'back'); this.ui.append(b); return b; },

  /* ----- 메인 타이틀 ----- */
  ui_title() {
    const L = el('div', 'logo'), c = document.createElement('canvas'); c.width = 336; c.height = 112; drawLogo(c); c.setAttribute('role', 'img'); c.setAttribute('aria-label', '삼국쟁패'); L.append(c, el('p', 'en', 'THREE KINGDOMS : CLASH OF DESTINY'), el('i', 'seal', '三國<br>爭覇')); this.ui.append(L);
    const b = this.btn('게임 시작', () => this.nav('lobby'), 'gold start', 'gate'); this.ui.append(b); b.focus({ preventScroll: true });
    this.trio = [['sahyeon', 44, 312], ['yeonhwa', 598, 312], ['ondal', 110, 311], ['bihyeong', 534, 311], ['gangmu', 182, 307], ['yuha', 464, 307], ['jinmyosu', 254, 309], ['seonhwa', 392, 304], ['seorin', 324, 301]].map(([c, x, y]) => { const d = new Doll(c, Save.d.costumes[c], 1.16, 250, 200, 118, 172); d.pose = { ...POSE0, ...IDLE[c] }; d.at0 = [x, y]; return d.settle(60); });
  },
  step_title() { this.trio.forEach(d => d.tick(-14)); },
  draw_title(g) {
    const t = this.t; g.drawImage(TITLE.back(), 0, 0); const d = TITLE.dragon(); g.globalAlpha = .94; g.drawImage(d, Math.round(-12 + Math.sin(t * .5) * 4), Math.round(28 + Math.sin(t * .8) * 4)); const b = beast('firebird', t * .45); glow(g, 560, 78 + Math.sin(t) * 4, 110, '#ff7a3a', .35); g.save(); g.translate(562, Math.round(98 + Math.sin(t) * 5)); g.scale(-1, 1); g.drawImage(b, -b.ox, -b.oy); g.restore(); g.globalAlpha = 1;
    g.globalAlpha = .3; for (let i = 0; i < 7; i++) { const x = ((i * 131 + t * (5 + i % 3 * 3)) % 860) - 110, y = 196 + i * 13 % 42; ellFill(g, x, y, 62 + i * 5, 4 + i % 3, '#ffd8b0'); ellFill(g, x + 26, y - 4, 34, 4, '#ffe8c8'); } g.globalAlpha = 1; g.drawImage(TITLE.mid(), 0, 0);
    drawBanner(g, 60, 214, bannerSprite('#a01c28', 'crow', 26, 62), t); drawBanner(g, 118, 226, bannerSprite('#2f8a88', 'lotus', 24, 52), t); drawBanner(g, 500, 226, bannerSprite('#2f8a88', 'lotus', 24, 52), t); drawBanner(g, 556, 214, bannerSprite('#26407c', 'sun', 26, 62), t); drawBrazier(g, 170, 300, t); drawBrazier(g, 472, 300, t + 2); g.drawImage(TITLE.fore(), 0, 0);
    for (const d of this.trio) { const I = IDLE[d.char], b = Math.sin(d.t * 2.4 + d.at0[0]); d.pose.hy = I.hy + b * .9; d.pose.ny = I.ny + b; d.render(); g.globalAlpha = .4; ellFill(g, d.at0[0], d.at0[1] + 1, 28, 5, '#080410'); g.globalAlpha = 1; g.drawImage(d.canvas, d.at0[0] - 118, d.at0[1] - 172); } this.drawPetals(g);
  },
  drawPetals(g, a = 1) { g.globalAlpha = a; for (const p of this.petals) { g.fillStyle = p.c; g.fillRect(Math.round(p.x + Math.sin(p.p) * 8), Math.round(p.y), Math.sin(p.p * 1.3) > 0 ? 3 : 2, 2); } g.globalAlpha = 1; },
  drawBackdrop(g) { g.drawImage(TITLE.back(), 0, 0); g.fillStyle = 'rgba(16,9,34,.8)'; g.fillRect(0, 0, VW, VH); this.drawPetals(g, .4); },

  /* 화면 속 인형에게 동작을 시킨다. at: 경과 시간, anim: 동작 이름 */
  posed(d, at, anim = 'win', hold = 2.1) { const p = {}; if (at < hold) samplePose(animKeys(d.char, anim), Math.min(at * (RATE[anim[0]] && anim !== 'win' ? 1.15 : 1), 1.6), p); else Object.assign(p, POSE0, IDLE[d.char]); mixPose(d.pose, p, at < hold ? .42 : .16, d.pose); if (at >= hold) GAIT[d.char].idle(d.pose, d.t, .16); d.eye = at < hold && anim !== 'win' && anim !== 'intro' && at > .05 && at < .6 ? 'yell' : (d.t % 3.7) < .12 ? 'shut' : 'open'; },

  /* ----- 대전 ----- */
  startBattle(m) {
    const c1 = Save.d.costumes[m.p1]; const i = m.cs || 0; this.match = { ...m, cs: i };
    this.go('battle', new Battle({ ...m, c1, c2: costumeOf(m.p2, i) }));
  },
  /* 아래쪽 기술 칸. 보스전과 함께 쓴다 */
  skillBar(H, f) { const bar = el('div', 'skills'); for (const [k, n] of KEYS) { const m = k === 'z' ? f.M.z[0] : f.M[k], box = el('div', 'sk' + (k === 'f' ? ' ult' : '')); box.append(iconEl(f.char, k), el('i', 'cv'), el('b', 'sec'), el('kbd', '', n), el('span', '', m.name)); bar.append(box); H.sk[k] = { box, cv: box.querySelector('.cv'), sec: box.querySelector('.sec') }; } this.ui.append(bar); return bar; },
  ui_battle(B) {
    if (B.boss) return this.ui_boss(B);
    this.battle = B; B.p1.aura = !B.o.auto && Save.d.king.aura; const H = this.hud = { side: [], sk: {} }; const top = el('div', 'hud-top'); this.ui.append(top);
    [B.p1, B.p2].forEach((f, i) => { const s = el('section', 'hp h-' + f.char + (i ? ' r' : '')); s.append(portrait(f.char, f.doll.costume), el('div', 'nm', `<b>${f.C.name}</b><span>${f.C.nation}</span>${i ? '<span class="cpu">CPU</span>' : ''}`), el('div', 'bar', '<i class="lag"></i><i class="cur"></i>'), el('div', 'gg', '<i></i>')); if (f.K.lamps) { const l = el('div', 'lamps l-' + f.char, '<i></i>'.repeat(5)); l.setAttribute('aria-label', f.K.lampName); s.append(l); } if (B.best === 3) s.append(el('div', 'pips', '<i></i><i></i>')); top.append(s); const co = el('div', 'combo' + (i ? ' r' : ''), '<b></b><span>연속 공격</span>'); this.ui.append(co); H.side.push({ s, cur: s.querySelector('.cur'), lag: s.querySelector('.lag'), gg: s.querySelector('.gg i'), lp: s.querySelector('.lamps'), co, cb: co.querySelector('b') }); });
    const mid = el('div', 'clock', `<b>99</b><span>${B.best === 3 ? '3판 2선승' : '단판 승부'}</span>`); top.append(mid); H.clock = mid.firstChild; this.skillBar(H, B.p1); H.state = el('div', 'states'); this.ui.append(H.state); H.msg = el('div', 'msg'); this.ui.append(H.msg); H.call = [el('div', 'call'), el('div', 'call r')]; this.ui.append(...H.call); H.cine = el('div', 'cine'); this.ui.append(H.cine); H.warn = el('div', 'warn', '<b>위험!</b><span></span>'); H.warn.setAttribute('role', 'alert'); this.ui.append(H.warn);
    const p = el('div', 'veil hide'); p.id = 'pause'; p.append(el('h2', '', '잠시 멈춤'), this.btn('계속하기', () => this.pause(false), 'gold'), this.btn('무장 다시 선택', () => this.nav('chars')), this.btn('로비로', () => this.nav('lobby')), el('p', 'tip', '방향키 이동, 같은 방향 두 번 달리기, Space 고유 기술, X 점프, C 앉기, Z 공격, A S D 스킬, F 궁극기')); this.ui.append(p);
    B.onMenu = m => this.openWheel(m); B.onMsg = (t, k) => this.say(t, k); B.onSkill = (f, m) => { const e = H.call[f.side]; e.innerHTML = `<b>${m.name}</b><span>${m.motif}</span>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }; B.onCine = (f, m) => this.cine(f, m);
    H.face = -1; B.onHurt = (f, lv) => { const s = H.side[f.side].s; if (!s.animate) return; const a = [1, 2, 5, 9][lv]; s.animate([{ transform: `translate(${a}px,${a * .6}px)` }, { transform: `translate(${-a}px,${-a * .4}px)` }, { transform: `translate(${a * .5}px,0)` }, { transform: 'none' }], { duration: 110 + lv * 50 }); };
    B.onWarn = z => { if (z.f === B.p2 && !B.o.auto) H.warn.lastChild.textContent = z.Z.tip; };
    B.onRound = (w, why, last) => { setTimeout(() => { if (this.battle !== B) return; this.say(!w ? '무승부' : why !== 'KO' ? '시간 종료' : last ? '승부 결정!' : `${w.C.name} 한 판 승`, 'ko'); [B.p1, B.p2].forEach((f, i) => H.side[i].s.querySelectorAll('.pips i').forEach((q, k) => q.classList.toggle('got', k < f.wins))); }, 250); }; B.onEnd = w => this.result(B, w); this.hudTick();
  },
  /* 사방 선택창: 방향키 한 번으로 고른다 */
  openWheel(m) {
    if (this.wheel) this.wheel.remove(); const W = this.wheel = el('div', 'wheel'); W.setAttribute('role', 'dialog'); W.setAttribute('aria-label', m.title); const K = { a: 'A', s: 'S', d: 'D' }[m.k];
    W.append(el('div', 'hub', `<b>${m.title}</b><span>방향키로 고르세요</span>`)); m.L.forEach((o, i) => { if (!o) return; const b = el('button', `tile t${i}${o.off ? ' off' : ''}${i === m.def ? ' def' : ''}`), c = document.createElement('canvas'); c.width = c.height = 36; o.icon(c.getContext('2d')); b.style.setProperty('--c', o.col); b.append(c, el('div', '', `<h4>${o.name}${o.tag ? `<small>${o.tag}</small>` : ''}</h4><p>${o.off || o.text}</p>`), el('kbd', '', ['↑', '→', '↓', '←'][i])); b.onclick = () => this.pickWheel(i); W.append(b); });
    W.append(el('p', 'esc', `<kbd>${K}</kbd> 한 번 더: ${m.L[m.def].name}<kbd>Esc</kbd> 취소`)); this.ui.append(W); Sound.play('chime');
  },
  wheelKey(k) { const m = this.battle.menu, i = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(k); if (i >= 0) return this.pickWheel(i); if (k === 'Escape') return this.pickWheel(-1); if (k === 'KeyP') return this.pause(true); if (k === 'Key' + m.k.toUpperCase() || k === 'KeyZ' || k === 'Enter' || k === 'Space') this.pickWheel(m.def); },
  pickWheel(i) {
    const m = this.battle && this.battle.menu, W = this.wheel; if (!m || !W || this.paused || i >= 0 && !m.L[i]) return; const b = W.querySelector('.t' + i); if (i >= 0 && m.L[i].off) { Sound.play('no'); b.classList.remove('deny'); void b.offsetWidth; b.classList.add('deny'); return; }
    if (document.activeElement) document.activeElement.blur(); Sound.play(i < 0 ? 'back' : 'lock'); if (b) b.classList.add('got'); W.classList.add('bye'); this.wheel = null; setTimeout(() => W.remove(), 190); this.battle.pickMenu(i);
  },
  say(t, k) { const m = this.hud.msg; m.innerHTML = `<b>${t}</b>`; m.className = 'msg'; void m.offsetWidth; m.className = 'msg on m-' + k; },
  cine(f, m) { const c = this.hud.cine, cv = document.createElement('canvas'); cv.width = 330; cv.height = 150; const B = BODY[f.char], z = 2.9 / Math.sqrt(B.hs), d = new Doll(f.char, f.doll.costume, z, 330, 150, 150, 89 + chinY(B) * z); d.pose = { ...POSE0, ...animKeys(f.char, 'f')[1][1] }; d.eye = 'yell'; d.settle(40); if (f.char === 'gangmu') Object.assign(d.pose, { nx: 20, ny: -8, w: -40 }); d.render(cv); c.innerHTML = ''; c.style.setProperty('--c', m.cine); c.style.setProperty('--l', f.C.light); c.append(cv, el('div', '', `<b>${m.name}</b><span>${m.motif}</span>`)); c.className = 'cine' + (f.side ? ' r' : ''); void c.offsetWidth; c.classList.add('on'); },
  hudTick() {
    const B = this.battle, H = this.hud; if (!B || !H) return; const set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } }, txt = (e, v) => { if (e._t !== v) { e._t = v; e.textContent = v; } };
    if (B.boss) this.bossTick(B, H, set, txt); (B.boss ? [B.p1] : [B.p1, B.p2]).forEach((f, i) => { const S = H.side[i]; set(S.cur, 'transform', `scaleX(${(f.hp / f.C.hp).toFixed(3)})`); set(S.lag, 'transform', `scaleX(${(f.hpLag / f.C.hp).toFixed(3)})`); set(S.gg, 'transform', `scaleX(${(f.gauge / 100).toFixed(2)})`); if (S.lp) { const [n, on] = f.K.lamps(f), k = n + ':' + on; if (S.lk !== k) { S.lk = k; [...S.lp.children].forEach((e, j) => e.classList.toggle('on', j < n)); S.lp.classList.toggle('full', !!on); } } S.s.classList.toggle('low', f.hp / f.C.hp < .25); S.s.classList.toggle('full', f.gauge >= 100); const on = f.combo2T > 0 && f.hits > 1; S.co.classList.toggle('on', on); if (on && S.n !== f.hits) { S.n = f.hits; S.cb.textContent = f.hits; S.cb.style.animation = 'none'; void S.cb.offsetWidth; S.cb.style.animation = ''; } });
    if (!B.boss) { txt(H.clock, String(Math.ceil(B.time)).padStart(2, '0')); H.clock.classList.toggle('hurry', B.time < 15); H.warn.classList.toggle('on', !!B.hz && !B.hz.on && B.hz.f === B.p2 && !B.o.auto && !this.paused); } const f = B.p1; for (const k of ['a', 's', 'd', 'dash']) { const q = f.alt(k), m = (q || f.M[k]).cd, s = H.sk[k], v = q ? f.cd.w : f.cd[k]; set(s.cv, 'transform', `scaleY(${(v / m).toFixed(2)})`); txt(s.sec, v > .05 && (k !== 'dash' || m > 2) ? (v > 1 ? String(Math.ceil(v)) : v.toFixed(1)) : ''); s.box.classList.toggle('cool', v > 0 || !!(f.K.lock && f.K.lock(f, k, B))); } set(H.sk.f.cv, 'transform', `scaleY(${(1 - f.gauge / 100).toFixed(2)})`); txt(H.sk.f.sec, f.gauge >= 100 ? '' : Math.floor(f.gauge) + '%'); if (f.gauge >= 100 && !H.rdy) Sound.play('chime'); H.rdy = f.gauge >= 100; H.sk.f.box.classList.toggle('charged', H.rdy);
    const K = f.K; if (K.face && H.face !== K.face(f)) { H.face = K.face(f); const g = H.sk[K.faceKey].box.querySelector('canvas').getContext('2d'); g.drawImage(skillIcon(f.char, H.face), 0, 0); }
    const st = K.status ? K.status(f, B) : []; if (f.shield > 0) st.push(`산성 철벽 ${f.shield.toFixed(1)}초`); if (f.haste > 0) st.push(`풍월 ${f.haste.toFixed(1)}초`); if (f.root > 0 || f.bind > 0) st.push(`속박 ${Math.max(f.root, f.bind).toFixed(1)}초`); if (f.daze > 0) st.push(`돌아보라 ${f.daze.toFixed(1)}초: 공격이 반대로`); if (f.state === 'dizzy') st.push(`기절 ${Math.max(0, f.stun - f.st).toFixed(1)}초`); if (f.ward > 0) st.push('공격 1개 무효'); if (H.rdy) st.push('궁극기 준비'); const j = st.map(s => `<span>${s}</span>`).join(''); if (H.state._h !== j) { H.state._h = j; H.state.innerHTML = j; }
  },
  pause(on) { this.paused = on; this.held = {}; this.runK = 0; const p = $('#pause'); if (!p) return; p.classList.toggle('hide', !on); if (on) { Sound.play('back'); p.querySelector('button').focus(); } else if (document.activeElement) document.activeElement.blur(); },
  result(B, w) {
    const r = !w ? 0 : w === B.p1 ? 1 : -1, M = this.match, g = Save.record(r, M, r > 0 ? B.p1.hp / B.p1.C.hp : 0, B.why); Sound.play(r > 0 ? 'win' : r < 0 ? 'lose' : 'gong'); const v = el('div', 'veil end ' + (r > 0 ? 'win' : 'lose'), `<h1>${r > 0 ? 'WIN' : r < 0 ? 'DEFEAT' : 'DRAW'}</h1><h2>${w ? `${w.C.nation} ${w.C.name}의 승리${B.best === 3 ? `, ${w.wins} 대 ${B.foe(w).wins}` : ''}` : '승부를 가리지 못했다'}</h2>${w ? `<q>${w.C.win}</q>` : ''}`);
    const gain = el('div', 'gain'), c = coinEl(0); c.append(el('em', '', '획득')); const x = el('span', 'xp', `<small>LV.${Save.d.lv}</small><i><u style="width:${Save.d.exp / Save.need() * 100}%"></u></i><em>경험치 +${g.exp}</em>`); gain.append(c, x); v.append(gain); if (g.up) v.append(el('p', 'up', `레벨 상승! LV.${Save.d.lv}, 축하금 ${200 * g.up}`)); const b = c.querySelector('b'), t0 = this.t; this.tally = () => { const k = clamp((this.t - t0 - .4) / .8); b.textContent = '+' + won(Math.round(g.coin * k)); if (k > 0 && k < 1 && Math.floor(this.t * 14) !== this.tk) { this.tk = Math.floor(this.t * 14); Sound.play('move'); } if (k >= 1) { this.tally = null; Sound.play('coin'); if (g.up) Sound.play('level'); } }; this.tally();
    const n = el('div', 'line'); n.append(this.btn('재대전', () => this.nav('vs', { ...M, r1: 0, r2: 0, cs: this.foeSet(M.p1, M.p2) }), 'gold'), this.btn('무장 다시 선택', () => this.nav('chars')), this.btn('로비로', () => this.nav('lobby'))); v.append(n); this.ui.append(v); setTimeout(() => { if (v.isConnected) n.firstChild.focus(); }, 300);
  },

  /* ----- 매 틱 ----- */
  step(dt) {
    this.t += dt; Sound.tick(); for (const p of this.petals) { p.y += p.v * dt; p.x -= p.v * .6 * dt; p.p += dt * 2; if (p.y > VH) { p.y = -4; p.x = Math.random() * VW * 1.2; } } const S = this.screen; if (this.tally) this.tally(); if (S !== 'battle') { this.tally = null; const f = this['step_' + S]; if (f) f.call(this, dt); return; }
    if (this.paused) return; const B = this.battle, h = this.held, c = B.p1.ctrl; if (!B.o.auto && B.ai[0] === null) { c.x = (h.ArrowRight ? 1 : 0) - (h.ArrowLeft ? 1 : 0); c.y = (h.ArrowDown ? 1 : 0) - (h.ArrowUp ? 1 : 0); if (!c.x && !c.y) this.runK = 0; c.run = this.runK; c.hold = !!h.KeyS; c.duck = !!h.KeyC; } B.update(dt); this.hudTick();
  },
  draw() {
    const g = this.g, S = this.screen; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (S === 'battle') { this.battle.draw(g); const [t, o] = this.battle.shakeCss().split('|'); if (this._sh !== t) { this._sh = this.cv.style.transform = t; if (o) this.cv.style.transformOrigin = o; } return; } this._sh = ''; const f = this['draw_' + S]; if (f) f.call(this, g); else this.drawBackdrop(g);
  },
};
addEventListener('DOMContentLoaded', () => App.boot());