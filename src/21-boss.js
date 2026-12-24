'use strict';
/* =====================================================================
   고구려편 보스전 "왕의 시험": 모든 수치와 공통 규칙
   수치는 전부 BOSS 한곳에 있다. 페이즈마다 다른 기술은 PHASES[번호]가 채운다(22, 24, 25, 26번 파일).
   한 판이 주몽부터 장수왕까지 이어진다. 체력바 하나를 네 구간으로 나누고, 한 구간이 비면 진화, 퀴즈를 거쳐 다음 구간으로 간다.
   순서: 기믹 > 즉사 > 일반. 하나가 진행 중이면 나머지는 뒤로 미룬다.
   ===================================================================== */
const BOSS = {
  quiz: { n: 3, t: 12, show: 9, grog: 1.5, hp: .03, dmg: .02, gauge: .03 },   // 왕 하나를 넘길 때마다 내는 문제 수, 제한 시간, 해설 시간, 정답 하나마다 그로기, 오답 하나마다: 보스 체력, 내 공격력 감소, 궁극기 게이지 감소
  talk: 46,                                   // 이야기 글자가 1초에 나타나는 수
  level: [
    { name: '노멀', hp: 5, dmg: [.08, .12], warn: 1, gap: 1.5, doomWarn: 2.5, doomMax: 2, doomFirst: 30, doomEvery: 40, hint: 1, down: 5, weak: 1.5, fade: 3 },
    { name: '하드', hp: 10, dmg: [.12, .18], warn: .6, gap: 1, doomWarn: 1.5, doomMax: 4, doomFirst: 25, doomEvery: 34, hint: 0, down: 3, weak: 1.3, fade: 5 },
  ],
  /* 보스전에서만 쓰는 무장별 피해 배율. 같은 솜씨라면 왕 하나를 넘기는 시간이 비슷해지도록 맞춘다 */
  power: { gangmu: 1, sahyeon: 1.02, ondal: 1.12, seorin: 1.17, jinmyosu: 1.27, seonhwa: .9, yuha: .93, bihyeong: .75, yeonhwa: 1.08 },
  rage: { at: .3, gap: .7, pair: .65 },       // 광폭화: 체력 비율, 간격 배율, 두 패턴을 겹칠 확률
  grog: { max: 100, hit: 2, every: .12, punish: 10, parry: 15, idle: 5, slow: .5, push: 560 },
  sky: 4, mercy: .8, deep: 14,                // 하늘에 머무는 한도(초), 맞은 뒤 보호 시간, 보스 몸의 깊이
  low: 40, tall: 88,                          // 앉은 키, 선 키
  gimmick: { at: .6 },
  /* 하늘에서 떨어지는 것(32-fall.js). every: 난이도마다 왕 차례대로 떨어지는 간격(초), n: 한 번에 떨어지는 수, big: 큰 것이 섞일 확률, k: 피해(0이면 일반 공격의 가장 약한 값, -1이면 그보다 한 단계 아래), stun: 기절(초) */
  fall: { first: 4, calm: 3, step: .3, every: [[4.6, 4.2, 3.9, 3], [3.9, 3.6, 3.3, 2.5]], n: [[1, 2], [1, 3], [2, 3], [2, 4]], big: [.3, .35, .4, .45], small: { rx: 23, ry: 11, warn: [1, .8], fall: .34, stun: .5, k: -1 }, large: { rx: 46, ry: 19, warn: [1.6, 1.3], fall: .42, stun: 1.5, k: 0 } },
  /* 보상. 배열의 두 칸은 [노멀, 하드], 네 칸은 등급 [일반, 고급, 희귀, 전설] 또는 왕 차례 */
  loot: {
    cap: 40, title: 3, dup: 500,                                  // 능력치마다 주문서로 오르는 한도(%), 칭호에 드는 카드, 의상이 겹치면 받는 금화
    scroll: [{ name: '일반', rate: .1, up: 1, gold: 300, card: 1 }, { name: '고급', rate: .3, up: 1, gold: 800, card: 2 }, { name: '희귀', rate: .5, up: 1, gold: 0, card: 3 }, { name: '전설', rate: .75, up: 1, gold: 0, card: 5 }],
    drop: { chance: .2, high: .3 },                               // 그로기 때 주문서가 떨어질 확률, 그 가운데 고급일 확률
    chest: { more: [.2, .35, .5, .65], high: [.1, .2, .35, .5] }, // 왕마다: 일반 상자가 하나 더 나올 확률, 고급 상자가 나올 확률
    gold: [[100, 200], [200, 400]], grade: [[55, 30, 12, 3], [35, 35, 22, 8]], card: [.1, .2], wear: [.01, .03],
    fine: { gold: 2, luck: 2, min: 1 },                           // 고급 상자: 금화와 카드·의상 확률 배수, 주문서 최저 등급
  },
  p1: {
    quill: { n: 3, v: 430, hold: [.34, .24], every: [.92, .8], hi: 70, lo: 14, over: 20, k: 0 },
    rain: { n: 5, rx: 50, ry: 20, fall: .22, apart: 112, k: .3 },
    dive: { rx: 60, ry: 24, lock: [.5, .42], fly: .24, rest: 1.5, k: 1 },
    egg: { t: 6, hits: 5, heal: .05, stun: 1 },
    trap: { n: 3, rx: 40, ry: 16, t: 3.6, root: 1.5 },
    clan: { t: 9, hp: 48, flag: 78, spd: 118, reach: 74, k: .2 },
    grain: { t: 8, eat: .9, heal: .25, dmg: .3, rx: 30, ry: 18 },
    flood: { t: 4, top: 92, steps: [26, 52, 78], goal: 104, gap: 112, rx: 46, first: 90, drown: 40 },
    sun: { charge: .8, rocks: [3, 2], near: 210, wide: 74, dy: 24 },
  },
  p2: {
    law: { t: 5, k: .4 },
    ring: { n: 3, v: 290, hold: .45, every: [.92, .8], k: .2 },
    lotus: { n: 3, every: [.7, .52], rx: 48, ry: 20, k: .3 },
    whip: { n: 2, reach: 330, dy: 15, next: [.8, .62], rest: 1.3, k: .4 },
    pupil: { n: 3, hp: 54, t: 10, turn: .9 },
    gale: { v: 320, k: .3 },
    lesson: { n: [4, 6], show: .62, t: 2, dmg: .2 },
    judge: { rx: 50, ry: 22, still: 2, near: 190 },
    bloom: { charge: 1.2, rx: [48, 34], ry: [22, 17], near: 230 },
  },
  p3: {
    ride: { n: 3, v: 420, every: [.98, .86], k: .3 },
    sword: { n: 3, next: [.86, .74], reach: 270, rest: 1.2, k: .5 },
    cannon: { n: 6, rx: 52, ry: 21, step: [.32, .26], apart: 104, k: .3 },
    vortex: { t: 3, pull: [205, 235], near: 72, rest: 1.5, k: .8 },
    wave: { n: 4, v: 460, every: [.96, .84], k: .2 },
    flag: { hits: 3, t: 8, every: 1.7, hold: .45, r: 150, v: 190, rx: 40, ry: 17, k: .2 },
    rescue: { t: [15, 11], hits: 3, dmg: .25 },
    army: { charge: 2.2, rx: 44, ry: 21, near: 230 },
    flash: { react: [.8, .6], wait: [.4, 1.3] },
  },
  p4: {
    wall: { n: [2, 3], v: 300, every: [1.5, 1.25], k: .4 },
    stele: { n: 3, rx: 42, ry: 17, fall: .2, top: 50, stay: 15, apart: 116, k: .5 },
    still: { t: 3, k: 1, rest: 1 },
    twin: { lock: [.6, .48], next: [1, .84], dy: 16, k: .5 },
    wing: { beats: [[.84, 1.1, 1.4], [.74, .94, 1.2]], reach: 330, k: .3 },
    beam: { v: 330, k: .6 },
    baduk: { n: [5, 7], w: [112, 82], show: 2, t: [2.2, 1.8], win: 3, dmg: .2 },
    move: { t: 4.4, steps: [30, 48, 30, 48], goal: 42, gap: 104, first: 82 },
  },
};
const PHASES = {
  1: { king: '주몽', name: '건국의 활' }, 2: { king: '소수림왕', name: '나라의 기틀' }, 3: { king: '광개토대왕', name: '정복의 벌판' }, 4: { king: '장수왕', name: '천하의 중심' },
};
BODY.samjogo = { hw: 40, mid: 62, hs: 1 };

/* 피할 자리 예고. 무엇보다 위에 그린다 */
function warnOval(g, x, y, rx, ry, k, t, col = ['#fff4c8', '#ff8a3c', '#e4283a']) {
  const b = .5 + .5 * Math.sin(t * (10 + k * 16)); g.globalAlpha = .2 + b * .1; ellFill(g, x, y, rx, ry, col[2]); g.globalAlpha = .34; ellFill(g, x, y, rx * k, ry * k, col[1]); g.globalAlpha = .75 + b * .25; ellRing(g, x, y, rx, ry, col[b > .55 ? 0 : 1], 2); g.globalAlpha = 1;
}
/* 위아래 꺾쇠: 점프(위)와 앉기(아래) */
function chevron(g, x, y, up, col, s = 7) { for (const [q, o] of [['#140a1c', 2], [col, 0]]) { g.fillStyle = q; for (let k = 0; k < 2; k++) for (let i = -s - (o ? 1 : 0); i <= s + (o ? 1 : 0); i++) g.fillRect(Math.round(x + i), Math.round(y + (up ? 1 : -1) * (Math.abs(i) - s / 2 + k * 6) - o / 2), 1, 3 + o); } }
/* 도트 글자 한 줄 */
function sign(g, x, y, s, col = '#ffe9a0') { g.font = 'bold 12px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.textAlign = 'center'; const w = Math.ceil(g.measureText(s).width / 2) + 5; g.fillStyle = 'rgba(20,10,28,.72)'; g.fillRect(Math.round(x) - w, Math.round(y) - 12, w * 2, 16); g.fillStyle = '#140a1c'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) g.fillText(s, Math.round(x) + a, Math.round(y) + b); g.fillStyle = col; g.fillText(s, Math.round(x), Math.round(y)); }

/* ---------- 삼족오 ----------
   대전 상대(Fighter)와 같은 이름의 값을 지녀 무장들의 기술이 그대로 통한다. 묶이거나 밀려나지는 않는다. */
class Samjogo {
  constructor(o, me) { this.char = 'samjogo'; this.side = 1; this.boss = 1; this.o = o; this.me = me; this.deep = BOSS.deep; this.ctrl = new Ctrl(); this.wins = 0; this.gauge = 0; this.K = { hit: 'thud' }; this.doll = { B: { mid: 62 }, canvas: document.createElement('canvas'), costume: {} }; this.cv = this.doll.canvas; this.cv.width = this.cv.height = 1; this.reset(); }
  /* wrong: 틀린 퀴즈 수. 하나마다 체력이 는다 */
  reset(ph = this.o.phase || 1, wrong = this.o.wrong || 0) {
    const L = BOSS.level[this.o.hard ? 1 : 0]; this.ph = ph; this.wrong = wrong; this.look = 0; this.still = this.poked = 0; this.C = { hp: Math.round((this.me.base || this.me.C).hp * L.hp * (1 + BOSS.quiz.hp * wrong)), name: '삼족오', nation: '고구려', pal: SAMC[ph].pal, def: 1, ccK: 0, far: 210, color: '#e8582a', light: '#ffc860' };
    this.hp = this.hpLag = this.C.hp; this.x = 580; this.y = 272; this.z = 0; this.vx = this.vy = this.vz = 0; this.face = -1; this.state = 'boss'; this.units = []; this.cc = {}; this.name = 'idle'; this.t = 0; this.st = 0; this.flash = this.jit = this.comboT = this.combo2T = this.combo = this.hits = 0; this.root = this.bind = this.daze = this.slowT = this.gripT = this.firm = this.shield = this.inv = this.mark = this.markT = this.will = this.tug = this.wallStun = 0; this.haste = 0;
    this.grog = 0; this.grogAt = 0; this.idleT = 0; this.egg = null; this.open = 0; this.weak = 1; this.sun = 1; this.rot = 0; this.alpha = 1; this.skyT = 0; this.hurtT = 0; this.rage = 0; this.veil = 1; this.move = null; this.decoy = null; this.glow = 0;
  }
  setAnim() { } go() { } glue() { this.word = '버팀'; } letGo() { } ease() { return 0; } push() { }
  /* 온달의 잡기: 들리지는 않지만 날개를 비틀어 던지기 한 번만큼 다친다 */
  wrench(G, f, P) { if (this.gripT > 0 && !P) return false; this.gripT = 1.6; G.fx.word(this.x, scr(this, 120), P ? '괴력으로 날개 꺾기!' : '날개 꺾기!', '#ffd0a0'); Sound.play('stone'); if (P) { f.grit = 0; f.burst = 0; } this.hurt(G, { dmg: 54 * (P ? OD.pow : 1), big: 1, stop: .1 }, f); return true; }
  seize(f) { const G = f._G || App.battle; if (!f.move || f.move.key !== 'f') return; for (let i = 0; i < 5; i++) G.after(.2 + i * .12, () => this.hurt(G, { dmg: 14, stop: .02 }, f)); G.after(1, () => this.hurt(G, { dmg: 120, big: 1, stop: .16 }, f)); }
  toss() { return false; }
  hurt(G, d, from) {
    if (G.phase !== 'fight' || this.hp <= 0 || this.inv > 0) return false; const L = G.L, ult = G.ultBy === from, s = d.face || (this.x >= from.x ? 1 : -1), hy = scr(this, 46 + Math.random() * 26), hx = this.x - s * 22, lv = ult && d.big ? 2 : d.big || d.dmg >= 34 ? 1 : 0;
    this.idleT = 0; if (from.move) from.move.hit = true; if (from.combo2T > 0) from.hits++; else from.hits = 1; from.combo2T = 1.1; this.comboT = 1.1;
    if (this.egg) {                          // 알껍질: 금 간 쪽에서만 부서진다
      const e = this.egg, side = Math.sign(from.x - this.x) || 1; if (this.grogAt > 0) return true; this.grogAt = BOSS.grog.every; if (side !== e.side) { G.fx.word(this.x, scr(this, 118), '튕겨 냄', '#d8d0e4'); G.fx.sparks(this.x + side * 40, hy, 6, 'silver', 240, side); Sound.play('mok', .6); return true; }
      e.n++; e.flash = .12; G.stop = Math.max(G.stop, .05); G.fx.sparks(this.x + side * 44, hy, 12, 'sunny', 300, side); Sound.play('stone'); G.fx.word(this.x, scr(this, 152), `금 ${e.n} / ${BOSS.p1.egg.hits}`, '#ffe07a'); return true;
    }
    if (this.still) { if (G.actT > this.still) this.poked = 1; else G.fx.word(this.x, scr(this, 118), '멈춤', '#d8d0e4'); return true; }   // 태양의 정지: 멈춘 뒤에 시작한 공격만 반격을 부른다
    const pw = BOSS.power[from.char] || 1, dmg = Math.max(1, Math.round(d.dmg * pw * this.weak * (1 + G.buff.atk) * (1 - BOSS.quiz.dmg * this.wrong))); this.hp = Math.max(0, this.hp - dmg); this.flash = .045; this.jit = 1; from.dealt = (from.dealt || 0) + dmg; if (!ult) from.gauge = Math.min(100, from.gauge + dmg / pw * .115 * (1 - BOSS.quiz.gauge * this.wrong)); if (!this.busyPose) this.hurtT = lv ? .2 : .1;
    G.fx.number(this.x, scr(this, 96), dmg, '#ffd84a', lv > 0); G.fx.impact(hx, hy, s, lv, lv > 1 ? 'hit' : from.C.pal); G.fx.sparks(hx, hy, [6, 11, 20][lv], from.C.pal, [240, 320, 440][lv], s); if (Math.random() < .5) featherFall(G, hx, hy, 1 + lv, this.ph); G.stop = Math.max(G.stop, [.035, .07, .12][lv]); G.fx.shake = Math.max(G.fx.shake, [1, 3, 6][lv]); G.fx.kick = s * [2, 4, 8][lv]; G.onHurt && G.onHurt(this, lv); Sound.play(lv > 1 ? 'big' : from.K.hit || { gangmu: 'cut', seorin: 'hit', yuha: 'thud' }[from.char], 1 + Math.min(8, from.hits) * .04);
    if (this.name !== 'groggy' && this.grogAt <= 0) { this.grogAt = BOSS.grog.every; let n = BOSS.grog.hit; if (this.open) { this.open = 0; n += BOSS.grog.punish; G.fx.word(this.x, scr(this, 126), '반격! 그로기 +10', '#ffe07a'); Sound.play('chime'); } this.grog = Math.min(BOSS.grog.max, this.grog + n); }
    if (this.hp <= 0) G.fell(); return true;
  }
  pose(n, t = 0) { if (this.name !== n) { this.name = n; this.t = t; } }
  update(G, dt) {
    this.t += dt; this.st += dt; for (const k of ['comboT', 'combo2T', 'gripT', 'daze', 'bind', 'root', 'slowT', 'grogAt', 'hurtT', 'inv']) this[k] = Math.max(0, this[k] - dt); this.hpLag = Math.max(this.hp, this.hpLag - dt * (this.comboT > .5 ? 0 : this.C.hp * .22)); if (this.egg) this.egg.flash = Math.max(0, this.egg.flash - dt);
    if (G.phase === 'fight' && this.name !== 'groggy' && (this.idleT += dt) > BOSS.grog.idle) this.grog = Math.max(0, this.grog - G.L.fade * dt); this.x = clamp(this.x, 90, WORLD - 90); this.y = clamp(this.y, FLOOR.y0 + 8, FLOOR.y1 - 6);
  }
  draw(G, g) {
    const jt = G.stop > 0 && this.jit ? (G.fr & 2 ? 1 : -1) : 0, X = Math.round(this.x) + jt, Y = Math.round(this.y - this.z), hid = G.p1.y <= this.y && Math.abs(G.p1.x - this.x) < 96 && this.z < 90 && G.phase === 'fight', n = this.hurtT > 0 && ['idle', 'fly'].includes(this.name) ? 'hurt' : this.name; this.veil += ((hid ? .55 : 1) - this.veil) * .14; g.globalAlpha = .38 * (1 - clamp(this.z / 260) * .5); ellFill(g, X, this.y + 1, 58 * (1 - clamp(this.z / 260) * .4), 9, '#0c0618'); g.globalAlpha = 1;
    if (this.rage && this.sun && this.alpha) { glow(g, X, Y - 60, 120 + Math.sin(G.t * 8) * 8, '#ff4a1c', .34); if (Math.random() < .3) G.fx.burst(this.x, Y - 50, 1, 'ember', 40, { g: -140, w: 120, h: 70, life: .7 }); }
    if (this.glow > 0) glow(g, X, Y - 60, 150, '#ffd070', this.glow); this.headAt = putSam(g, this.look || this.ph, n, this.t, X, Y, { face: this.face, sun: this.sun, flash: this.flash > 0 || this.white, tint: this.still ? '#a8a0b8' : null, ta: .6, rot: this.rot, alpha: this.alpha * this.veil }); const [hx, hy] = this.headAt;
    if (this.eye) { glow(g, hx + this.face * 12, hy + 6, 26, '#fff4b0', .6 + .4 * Math.sin(G.t * 30)); }
    if (n === 'groggy') for (let i = 0; i < 4; i++) { const a = G.t * 3.4 + i * TAU / 4, x = Math.round(hx + Math.cos(a) * 24), y = Math.round(hy - 26 + Math.sin(a) * 6); g.fillStyle = '#6a3408'; g.fillRect(x - 3, y - 1, 7, 3); g.fillRect(x - 1, y - 3, 3, 7); g.fillStyle = '#ffe07a'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); }
    if (this.egg) drawEgg(g, this.egg, X, Y, G); if (this.mark && G.p1.K.brand) G.p1.K.brand(this, G, g, X);
  }
}
/* 흩날리는 깃털 */
const quillSpr = ph => paintSprite('quill' + ph, 58, 18, 1, 28, 9, P => { const c = SAMC[ph]; samQuill(P, -26, 0, 0, 52, 6.4, c, .56, c.tip); });
function featherFall(G, x, y, n, ph = 1) { const s = quillSpr(ph); for (let i = 0; i < n; i++) { const vx = (Math.random() - .5) * 130, a = Math.random() * TAU, w = 3 + Math.random() * 3, v = 40 + Math.random() * 30; G.fx.add(1.1 + Math.random() * .5, (g, k) => { g.save(); g.globalAlpha = Math.min(1, (1 - k) * 3); g.translate(Math.round(x + vx * k + Math.sin(k * w * 3 + a) * 12), Math.round(y - 20 * Math.sin(k * 3) + v * k * 1.6)); g.rotate(Math.sin(k * w * 3 + a) * .8 + a); g.scale(.5, .5); g.drawImage(s, -28, -9); g.restore(); g.globalAlpha = 1; }); } }
/* 알껍질과 빛나는 금 */
const eggSpr = () => paintSprite('samegg', 150, 130, 1, 75, 122, P => { const r = ramp(['#7a4a24', '#b88448', '#e8c078', '#ffe8b0', '#fffbe8']); P.part(.4).blob([-58, -40, -50, -80, -24, -106, 0, -112, 24, -106, 50, -80, 58, -40, 44, -8, 20, 2, 0, 4, -20, 2, -44, -8], r); P.decal(() => { for (let i = 0; i < 46; i++) { const a = hash(i, 1) * TAU, d = Math.sqrt(hash(i, 2)); P.disc(Math.cos(a) * d * 52, -52 + Math.sin(a) * d * 50, 1 + hash(i, 3) * 2, r, -.12); } }); });
function drawEgg(g, e, X, Y, G) {
  const s = eggSpr(), k = EASE.back(clamp(e.t * 3)); g.save(); g.translate(X, Y + 4); g.scale(k, k); g.globalAlpha = e.flash > 0 ? 1 : .86; g.drawImage(e.flash > 0 ? tinted(s, '#ffffff', .6) : s, -75, -122); g.globalAlpha = 1; const b = .6 + .4 * Math.sin(G.t * 9); let x = e.side * 50, y = -86;
  g.fillStyle = '#3a1408'; const L = []; for (let i = 0; i < 12; i++) { const q = i & 1 ? 1 : -1, nx = e.side * (46 + (i % 3) * 3 - (i > 7 ? (i - 7) * 4 : 0)) - e.side * q * (4 + e.n * 1.6), ny = y + 6; L.push([x, y, nx, ny]); x = nx; y = ny; }
  for (const [w, c] of [[5 + e.n, '#3a1408'], [3 + e.n, `rgba(255,${150 + b * 80 | 0},60,1)`], [1, '#fffbe0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [a, q, m, n] of L) { g.moveTo(a, q); g.lineTo(m, n); } g.stroke(); } g.restore(); glow(g, X + e.side * 48, Y - 52, 46 + b * 8, '#ff9a3c', .7);
}

/* 다음 구간의 배경과 보스 그림을 미리 그리는 일감. 진화할 때 먼저 보이는 동작부터 */
const warmUp = n => { const q = a => ['curl', 'up', 'fly'].includes(a[1]) ? 0 : 1; return [() => stageLayers(PHASES[n].stage), ...[...samFrames(n)].sort((a, b) => q(a) - q(b)).map(a => () => samSprite(...a))]; };
/* ---------- 보스전 ---------- */
class BossBattle extends Battle {
  constructor(o) { super({ ...o, best: 1, stage: PHASES[o.phase || 1].stage }); }
  get boss() { return 1; }
  /* 주문서와 칭호로 오른 능력치를 입힌다. 보스의 체력과 피해는 오르기 전의 값(base)으로 정해진다 */
  rival(o) { const p = this.p1, C = p.base = p.C, s = this.buff = o.buff || (o.dry ? NOBUFF : kingStat()); p.C = { ...C, hp: Math.round(C.hp * (1 + s.hp)), def: C.def / (1 + s.def) }; this.got = []; return new Samjogo(o, p); }
  minds() { return [null, null]; }
  startRound() {
    this.L = BOSS.level[this.o.hard ? 1 : 0]; this.lv = this.o.hard ? 1 : 0; super.startRound(); this.obs = []; this.p1.x = 300; this.run = null; this.sayT = null; this.mercy = 0; this.marks = []; this.plats = []; this.clock = 0; this.stat = { hits: 0, falls: 0, right: 0 }; this.actT = this.jumpT = -9; this.p1._G = this; this.p1.gauge = 0; this.from = this.o.phase || 1; this.warm = []; this.enter(this.from, this.o.wrong || 0);
  }
  /* 한 구간을 시작한다. 플레이어 체력도 가득 찬다 */
  enter(n, wrong) {
    const b = this.p2, x = b.x, p = this.p1; this.ph = n; this.wrong = wrong; this.P = PHASES[n]; this.backdrop(n); b.reset(n, wrong); if (n > this.from) { b.x = x; b.face = p.x < x ? -1 : 1; } this.wipeAll(); this.phase = 'talk'; this.play(this.P.talk); this.gapT = 1.2; this.fallT = BOSS.fall.first; this.prev = null; this.doomN = 0; this.doomT = this.L.doomFirst; this.doomQ = this.doomK = 0; this.gim = 0; this.quiz = null; if (p.hp < p.C.hp) this.heal(1);
    if (!this.o.cold && n < 4) this.warm = warmUp(n + 1); this.onPhase && this.onPhase(n);
  }
  backdrop(n) { this.stage = PHASES[n].stage; for (const l of this.leaves || []) l.c = this.stage.leaf[Math.random() * 3 | 0]; }
  /* 패턴이 걸어 둔 규칙을 모두 지운다 */
  wipeAll() { this.plats = []; this.water = -1; this.noUlt = this.steer = false; this.count = null; this.camAt = null; this.hush = 0; this.ban = this.lesson = this.abyss = this.strict = this.flee = null; this.goals = this.prey = null; this.mono = this.hold = 0; this.leftS = null; this.p2.still = this.p2.poked = 0; this.p2.alpha = 1; }
  later(t, fn) { this.timers.push({ t, fn, boss: 1 }); }
  /* 화면에 남는 예고. draw(g, k, t), 그만둘 때는 life를 0으로. zone은 맞는 자리(검사 도구가 읽는다) */
  mark(life, draw, zone) { const m = { t: 0, life, draw, zone }; this.marks.push(m); return m; }
  dmg(k) { return lerp(this.L.dmg[0], this.L.dmg[1], k); }
  /* 일반 공격. 피해는 플레이어 최대 체력의 비율로 정해진다. 맞으면 잠깐 보호를 받는다 */
  hit(k, d = {}) {
    const p = this.p1, h = p.hp; if (this.phase !== 'fight' || this.mercy > 0) return false; p.combo = 0; const r = p.hurt(this, { kb: 110, stun: .34, stop: .08, ...d, dmg: this.dmg(k) * p.base.hp / p.base.def }, this.p2); if (p.hp < h) { this.mercy = BOSS.mercy; this.stat.hits++; if (this.strict && p.hp > 0) this.slay(this.strict); } return r;
  }
  /* 기믹 실패처럼 막을 수 없는 피해 */
  drain(q, word) { const p = this.p1, n = Math.round(p.C.hp * q); p.hp = Math.max(0, p.hp - n); p.flash = .08; this.fx.number(p.x, scr(p, 92), n, '#ff8a6a', 1); this.fx.word(p.x, scr(p, 118), word, '#ff9a7a'); this.fx.shake = 8; Sound.play('big'); if (p.hp <= 0) this.slay(word); }
  heal(q) { const p = this.p1, n = Math.min(p.C.hp - p.hp, Math.round(p.C.hp * q)); p.hp += n; this.fx.word(p.x, scr(p, 112), `체력 +${Math.round(n)}`, '#9cf0a0'); this.fx.burst(p.x, scr(p, 30), 22, 'jade', 90, { up: 90, w: 40 }); Sound.play('chime'); }
  /* 즉사: 회피, 방어, 무적 어느 것으로도 버틸 수 없다 */
  slay(why) { const p = this.p1; if (this.phase !== 'fight') return; this.why = why; p.hp = 0; p.move = null; p.grab = null; p.duck = false; p.aa = null; p.shield = 0; p.hard = 1; p.go('air'); p.setAnim('blow', .04); p.doll.eye = 'shut'; p.vz = 260; p.z = Math.max(p.z, p.fl + 1); p.vx = -p.face * 140; this.fx.impact(p.x, scr(p, 50), 1, 3, 'hit'); this.ko(p); }
  ko(f) { if (this.phase !== 'fight' || f !== this.p1) return; this.slow = 1; this.stop = .3; Sound.play('ko'); this.fx.shake = 14; this.fx.zoom = .14; this.dk = .8; this.cancel(); this.phase = 'over'; this.pt = 0; this.winner = this.p2; this.onLose && this.onLose(); }
  fell() { if (this.phase !== 'fight') return; this.cancel(); this.p2.egg = null; this.phase = 'evolve'; this.pt = 0; this.slow = .9; this.stop = .3; this.fx.shake = 12; this.fx.zoom = .12; this.dk = .7; Sound.play('ko'); this.spoils(); this.run = { kind: 'cut', g: [this.co(this.ph < 4 ? evolve(this, this.p2) : ascend(this, this.p2))] }; }
  /* 이야기 장면. L은 [말하는 이, 글, 벽화] 줄의 배열이거나 그것을 만드는 함수(30-story.js). 줄은 저절로 넘어가지 않는다 */
  play(L) { L = (typeof L === 'function' ? L(this) : L || []).filter(Boolean); this.sayT = null; this.onVoice && this.onVoice(''); this.scn = L.length ? { L, i: 0, t: 0 } : null; this.onScene && this.onScene(this.scn); }
  *tell(L) { this.play(L); while (this.scn) yield 0; }
  /* 글자가 덜 나왔으면 마저 보이고, 다 나왔으면 다음 줄로 */
  skip(all) { const q = this.scn; if (!q) return; if (!all && q.t * BOSS.talk < q.L[q.i][1].length) { q.t = 99; return; } q.i++; q.t = 0; if (all || q.i >= q.L.length) this.scn = null; Sound.play(all ? 'back' : 'move'); this.onScene && this.onScene(this.scn); }
  /* 다음 구간으로 가기 전의 문제. 한 번 낸 문제는 다 돌 때까지 다시 내지 않는다 */
  ask() { const P = QUIZ[this.ph + 1]; let L = P.filter(q => !QUIZ.seen.has(q)); if (L.length < BOSS.quiz.n) { P.forEach(q => QUIZ.seen.delete(q)); L = P; } this.quizL = [...L].sort(() => Math.random() - .5).slice(0, BOSS.quiz.n); this.quizOk = 0; this.phase = 'quiz'; this.sayT = null; this.onVoice && this.onVoice(''); this.nextQuiz(0); }
  nextQuiz(i) { const q = this.quizL[i], o = [q[1], q[2], q[3]].sort(() => Math.random() - .5); QUIZ.seen.add(q); this.quiz = { i, n: this.quizL.length, q: q[0], o, a: o.indexOf(q[1]), why: q[4], t: 0, pick: null }; this.onQuiz && this.onQuiz(this.quiz); }
  answer(i) { const q = this.quiz; if (!q || q.pick !== null) return; q.pick = i; q.t = 0; q.ok = i === q.a; if (q.ok) { this.stat.right++; this.quizOk++; } else this.wrong++; Sound.play(q.ok ? 'chime' : 'no'); this.onAnswer && this.onAnswer(q); }
  co(g) { return { g, w: 0, live: 0 }; }
  /* 한 걸음 나아간다. 끝났으면 true. 0을 내놓으면 다음 틱까지 쉰다 */
  tick(c, dt) { c.w -= dt; for (let k = 0; c.w <= 0 && k < 4; k++) { c.live = 1; const r = c.g.next(); c.live = 0; if (r.done) return c.done = true; if (!r.value) { c.w = 0; return false; } c.w += r.value; } return false; }
  /* 진행 중이던 것을 모두 거둔다 */
  cancel() { if (this.run) for (const c of this.run.g) if (!c.live) c.g.return(); this.run = null; for (const m of this.marks) m.life = 0; this.marks = []; this.ents = this.ents.filter(e => e.owner === this.p1); this.timers = this.timers.filter(q => !q.boss); for (const u of this.p2.units) u.flee = 1; this.wipeAll(); const b = this.p2; b.egg = null; b.open = 0; b.eye = b.white = 0; b.rot = 0; b.busyPose = 0; b.glow = 0; }
  begin(kind, gens, name, hint) { this.run = { kind, g: gens.map(g => this.co(g)), name }; if (name && kind !== 'doom') this.onSkill && this.onSkill(this.p2, { name, motif: this.L.hint || kind === 'gimmick' ? hint || '' : '' }); }
  voice(s) { this.sayT = { s, t: 0 }; this.onVoice && this.onVoice(s); }
  /* 무엇을 할지 고른다 */
  think(dt) {
    const b = this.p2, p = this.p1, R = this.run, busy = R && R.kind !== 'normal', ulting = this.cine || this.hz || p.move && p.move.key === 'f'; this.mercy = Math.max(0, this.mercy - dt); this.hush = Math.max(0, this.hush - dt); this.clock += dt;
    if (!b.rage && b.hp <= b.C.hp * BOSS.rage.at) { b.rage = 1; Sound.play('roar'); Sound.play('phoenix'); this.fx.ring(b.x, scr(b, 60), 'ember', 20, 170, .5, 1); this.fx.shake = 6; this.voice(this.P.rage); this.onMsg && this.onMsg('광폭화', 'fight'); }
    if (this.doomT !== null && !busy && (this.doomT = Math.max(0, this.doomT - dt)) <= 0) this.doomQ = 1; if (!this.gim && b.hp <= b.C.hp * BOSS.gimmick.at) this.gim = 1;
    b.skyT = b.z > 60 ? b.skyT + dt : 0; if (b.skyT > BOSS.sky - .1) { this.cancel(); b.z = 0; b.pose('idle'); this.gapT = .5; }
    if (b.grog >= BOSS.grog.max && !busy) { this.cancel(); return this.begin('grog', [groggy(this, b)]); }
    if ((this.gim === 1 || this.doomQ) && !ulting && p.state !== 'dizzy' && (!R || !busy && R.cut)) { if (R) this.cancel(); clearFall(this); if (this.gim === 1) { this.gim = 2; return this.begin('gimmick', [this.P.gimmick.fn(this, b)], this.P.gimmick.name, this.P.gimmick.hint); } const D = this.P.dooms[this.doomK++ % this.P.dooms.length]; this.doomQ = 0; this.doomN++; this.doomT = this.doomN < this.L.doomMax ? this.L.doomEvery : null; this.noUlt = true; return this.begin('doom', [D.fn(this, b)], D.name, D.hint); }
    if (R) { let live = 0; for (const c of [...R.g]) { if (!c.done && this.run === R && !this.tick(c, dt)) live = 1; } if (this.run === R && !live) { this.run = null; b.busyPose = 0; if (R.kind === 'doom' || R.kind === 'gimmick') this.wipeAll(); this.gapT = this.L.gap * (b.rage ? BOSS.rage.gap : 1); this.noUlt = false; b.pose('idle'); } return; }
    /* 쉬는 틈: 제자리에서 상대를 바라보며 천천히 줄을 맞춘다. 묶여 있는 상대에게는 새 공격을 걸지 않는다 */
    b.pose('idle'); const dx = p.x - b.x; if (Math.abs(dx) > 20) b.face = Math.sign(dx); if (Math.abs(dx) > 250) b.x += Math.sign(dx) * 90 * dt; b.y = lerp(b.y, p.y, 1 - Math.exp(-dt * 1.4)); if (p.root > 0 || p.state === 'dizzy' || p.state === 'down' || p.state === 'air' || p.state === 'getup') { this.gapT = Math.max(this.gapT, .35); return; }
    if ((this.gapT -= dt) > 0) return; const N = { ...this.P.normal, ...this.P.extra }, ok = k => k !== this.prev; if (b.rage && Math.random() < BOSS.rage.pair) { const Q = this.P.pairs.filter(([a, c]) => ok(a) && ok(c) || this.P.pairs.length < 3), [a, c] = Q[Math.random() * Q.length | 0]; this.prev = a; this.begin('normal', [N[a].fn(this, b, 0), N[c].fn(this, b, 1)], `${N[a].name} + ${N[c].name}`, `${N[a].hint} ${N[c].hint}`); this.run.cut = N[a].cut; this.runK = a + '+' + c; return; }
    const K = Object.keys(this.P.normal).filter(ok), k = this.force || K[Math.random() * K.length | 0]; this.prev = this.runK = k; this.begin('normal', [N[k].fn(this, b, 0)], N[k].name, N[k].hint); this.run.cut = N[k].cut;
  }
  /* 발판: 발이 윗면보다 높을 때만 딛는다 */
  footing() { const p = this.p1; let f = 0; for (const s of this.plats) if (s.on && Math.abs(p.x - s.x) < s.rx + 5 && (s.dy === undefined || Math.abs(p.y - s.y) < s.dy) && p.z >= s.top - 7 && s.top > f) { f = s.top; if (s.dy === undefined && p.z <= s.top + 1 && p.state !== 'air') p.y = lerp(p.y, 275, .2); } p.fl = f; }
  /* 공격과 점프를 언제 시작했는지. 금지령과 태양의 정지가 읽는다 */
  watch() { const p = this.p1, m = p.move; if (m && m !== this._mv && 'zasdf'.includes(m.key)) this.actT = this.t; this._mv = m; if (p.aa && p.aa !== this._aa) this.actT = this.t; this._aa = p.aa; if (p.state === 'jump' && this._st !== 'jump') this.jumpT = this.t; this._st = p.state; if (this.abyss && this.phase === 'fight' && p.fl <= 0 && p.z <= 0 && this.abyss(p.x)) { this.slay('무너진 땅으로 떨어졌다'); p.vz = 60; } }
  update(dt) {
    if (this.menu) return; const p = this.p1, b = this.p2; this.fr++; this.fx.update(this.stop > 0 ? dt * .45 : dt); p.flash = Math.max(0, p.flash - dt); b.flash = Math.max(0, b.flash - dt); this.dk = Math.max(0, this.dk - dt * 3.2);
    if (this.stop > 0) { this.stop -= dt; return; } p.jit = b.jit = 0; if (this.slow > 0) { this.slow -= dt; dt *= .3; this.fx.zoom = Math.max(this.fx.zoom, .07 * clamp(this.slow * 3)); } this.t += dt; if (this.sayT) this.sayT.t += dt; if (this.scn) this.scn.t += dt;
    for (const l of this.leaves) { l.y += l.v * dt; l.x -= (10 + l.v * .6) * dt; l.p += dt * 3; if (l.y > VH) { l.y = -5; l.x = Math.random() * WORLD * 1.2; } if (l.x < -5) l.x = WORLD + 5; }
    if (this.cine) { const c = this.cine; c.t += dt; c.f.update(this, dt); this.dark = lerp(this.dark, .72, .2); if (c.t > CINE) { this.cine = null; if (c.f.move && c.f.move.key === 'f') this.startWarn(c.f, c.m); } return; }
    this.dark = lerp(this.dark, this.ultBy ? .42 : this.hz ? .34 : this.run && this.run.kind === 'doom' ? .3 : 0, .1); this.pt += dt; this.tickWarn(dt); for (const q of this.timers) q.t -= dt; const due = this.timers.filter(q => q.t <= 0); this.timers = this.timers.filter(q => q.t > 0); due.forEach(q => q.fn());
    if (this.warm.length && (this.phase === 'talk' || this.phase === 'quiz') && this.fr % 2) this.warm.shift()();
    if (this.phase === 'quiz') { const q = this.quiz; q.t += dt; if (q.pick === null) { if (q.t >= BOSS.quiz.t) this.answer(-1); } else if (q.t > BOSS.quiz.show) { if (q.i + 1 < q.n) this.nextQuiz(q.i + 1); else { const k = this.quizOk; this.onQuiz && this.onQuiz(null); this.enter(this.ph + 1, this.wrong); this.gift = k; } } }
    else if (this.phase === 'talk') { if (!this.scn) { this.phase = 'fight'; this.pt = 0; this.onMsg && this.onMsg('시작!', 'fight'); Sound.play('gong'); this.drum(); if (this.gift) { this.grogLen = BOSS.quiz.grog * this.gift; this.gift = 0; this.begin('grog', [groggy(this, b)]); } } }
    else if (this.sayT && this.sayT.t > 5) { this.sayT = null; this.onVoice && this.onVoice(''); }
    if (this.phase === 'fight') { this.think(dt); if (this.phase === 'fight') rainFall(this, dt); } else if (this.phase === 'evolve' && this.run && this.tick(this.run.g[0], dt)) { this.run = null; if (this.ph < 4) return this.ask(); this.phase = 'over'; this.pt = 0; this.winner = p; this.onClear && this.onClear(); }
    this.footing(); p.update(this, dt); this.watch(); b.update(this, dt); if (this.cine) return; if (p.K.tick) p.K.tick(p, this, dt); for (const f of [p, b]) { for (const u of f.units) u.update(dt, this); if (f.units.length) f.units = f.units.filter(u => !u.dead); }
    for (const e of this.ents) { e.t += dt; e.life -= dt; e.upd(dt, this); } this.ents = this.ents.filter(e => e.life > 0); for (const m of this.marks) { m.t += dt; } this.marks = this.marks.filter(m => m.t < m.life);
    if (this.phase === 'over') { if (!this.posed && this.pt > .9) { this.posed = 1; if (p.hp > 0) { p.move = null; if (p.state === 'act') p.go('free'); p.setAnim('win'); } } if (this.pt > 2.4) { this.phase = 'end'; this.onEnd && this.onEnd(this.winner === p); } }
    const mid = this.camAt ?? p.x * .56 + b.x * .44; this.cam = lerp(this.cam, clamp(mid - VW / 2, 0, CAMX), 1 - Math.exp(-dt * 5));
  }
  separate() { }
  below(g) { if (this.water > 0) drawWater(g, this, 0); if (this.abyss) drawAbyss(g, this); for (const m of this.marks) if (m.low) { m.low(g, clamp(m.t / m.life), m.t); g.globalAlpha = 1; } }
  above(g) { if (this.water > 0) drawWater(g, this, 1); if (this.mono) { g.save(); g.globalAlpha = this.mono; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(this.cam - 20, -20, VW + 40, VH + 40); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8a8a98'; g.fillRect(this.cam - 20, -20, VW + 40, VH + 40); g.restore(); } for (const m of this.marks) { m.draw(g, clamp(m.t / m.life), m.t); g.globalAlpha = 1; } }
}
/* 몸을 옮긴다. 하늘에 뜬 채로 오래 두지 않는다 */
function* flyTo(b, x, y, z, T, ease = EASE.io) { const a = [b.x, b.y, b.z]; x = clamp(x, 90, WORLD - 90); for (let t = 0; t < T;) { yield 0; t += 1 / 60; const k = ease(clamp(t / T)); b.x = lerp(a[0], x, k); b.y = lerp(a[1], y, k); b.z = lerp(a[2], z, k); } }
/* 그로기: 떨어져 날개를 늘어뜨리고, 끝나면 날갯짓으로 밀어낸다 */
function* groggy(G, b) {
  b.busyPose = 1; b.grog = BOSS.grog.max; b.pose('groggy'); b.sun = 0; b.weak = G.L.weak; G.slow = BOSS.grog.slow; G.fx.zoom = .08; Sound.play('gong'); Sound.play('stone'); const z0 = b.z; for (let t = 0; t < .22; t += 1 / 60) { b.z = z0 * (1 - t / .22); yield 0; } b.z = 0; G.fx.crack(b.x, b.y, 60); G.fx.smoke(b.x, b.y, 22, '#b89a88', { w: 130 }); G.fx.shake = 9; featherFall(G, b.x, b.y - 60, 9, b.ph); G.onMsg && G.onMsg('그로기!', 'round'); G.stat.falls++; if (!G.grogLen) G.dropScroll();
  const T = G.grogLen || G.L.down; G.grogLen = 0; for (let t = 0; t < T; t += 1 / 60) { b.grog = BOSS.grog.max * (1 - t / T); yield 0; }
  b.weak = 1; b.grog = 0; b.sun = 1; b.pose('up'); Sound.play('phoenix'); Sound.play('heavy'); const p = G.p1, s = p.x >= b.x ? 1 : -1; G.fx.ring(b.x, scr(b, 40), SAMC[b.ph].pal, 20, 190, .4, .7); G.fx.smoke(b.x + s * 60, b.y, 16, '#d8c0b0', { w: 90, vx: s * 200 }); if (Math.abs(p.x - b.x) < 240) { p.shoveV = s * BOSS.grog.push; p.shoved = .36; } G.fx.shake = 5; yield .45;
}
/* 진화: 빛에 싸여 다음 왕의 모습으로 바뀐다 */
function* evolve(G, b) {
  const n = Math.min(4, b.ph + 1); b.busyPose = 1; b.pose('groggy'); b.sun = 0; const z0 = b.z; for (let t = 0; t < .3; t += 1 / 60) { b.z = z0 * (1 - t / .3); yield 0; } b.z = 0; G.fx.crack(b.x, b.y, 60); G.fx.smoke(b.x, b.y, 20, '#b89a88', { w: 130 }); yield .7; yield* G.tell(G.P.end); b.sun = 1; b.pose('curl'); Sound.play('phoenix'); for (let i = 0; i < 90; i++) { b.z = 34 * EASE.io(i / 90); b.glow = i / 90; if (i % 3 === 0) G.fx.burst(b.x + (Math.random() - .5) * 200, scr(b, 60) + (Math.random() - .5) * 140, 1, SAMC[n].pal, 20, { g: -40, life: .8 }); yield 0; }
  for (let i = 0; i < 48; i++) { b.white = 1; b.look = i % 8 < 4 ? b.ph : n; b.name = i % 16 < 8 ? 'curl' : 'up'; yield 0; } b.white = 0; b.look = n; b.pose('up'); G.backdrop(n); G.fx.add(.7, (g, k) => { g.globalAlpha = 1 - k; g.fillStyle = '#fffbe8'; g.fillRect(-30, -30, WORLD + 60, VH + 60); }); G.fx.shake = 12; G.fx.zoom = .1; Sound.play('ult'); G.fx.pillar(b.x, b.y, 150, 330, SAMC[n].pal, .8); G.fx.ring(b.x, scr(b, 50), SAMC[n].pal, 20, 260, .6, 1); featherFall(G, b.x, scr(b, 70), 16, n); yield 1.3; b.pose('fly'); b.glow = .3; yield 1.6;
}
/* 마지막: 보스가 고개를 숙이고 해로 돌아간다 */
function* ascend(G, b) {
  b.busyPose = 1; b.pose('groggy'); b.sun = 0; const z0 = b.z, y0 = b.y; for (let t = 0; t < .3; t += 1 / 60) { b.z = z0 * (1 - t / .3); yield 0; } b.z = 0; G.fx.crack(b.x, b.y, 60); G.fx.smoke(b.x, b.y, 24, '#b89a88', { w: 140 }); yield .7; yield* G.tell(G.P.end); b.sun = 1; b.pose('idle'); Sound.play('chime'); b.face = G.p1.x < b.x ? -1 : 1; yield .5; yield* G.tell(G.P.last); b.pose('up'); Sound.play('phoenix'); G.fx.pillar(b.x, b.y, 160, 340, 'sam4', 1.2); yield .5; b.pose('fly');
  for (let i = 0; i < 150; i++) { const k = EASE.in(i / 150); b.z = 330 * k; b.glow = .4 + k * .6; if (i % 2 === 0) G.fx.burst(b.x + (Math.random() - .5) * 160, scr(b, 50), 1, 'gold', 30, { g: 60, life: 1.1 }); yield 0; } b.alpha = 0; b.glow = 0; G.fx.add(.8, (g, k) => { g.globalAlpha = (1 - k) * .8; g.fillStyle = '#fff4c8'; g.fillRect(-30, -30, WORLD + 60, VH + 60); }); Sound.play('win'); yield 1.1; yield* G.tell(G.P.after); yield .3;
}

/* ---------- 패턴 도구 ----------
   need: 언제 무엇을 해야 하는지. zone: 맞는 자리. goals: 가야 할 자리. 화면 표시와 검사 로봇이 함께 쓴다 */
const CUE = { jump: '#ff7a4a', duck: '#ffe07a' }, dodged = (p, act) => act === 'jump' ? p.z >= 20 : p.duck, anyAct = () => Math.random() < .5 ? 'jump' : 'duck';
function cue(G, act, T, x) { G.mark(T, (g, k, t) => { if ((t * 16 | 0) & 1 && k < .3) return; const p = G.p1; chevron(g, p.x, scr(p, 118), act === 'jump', CUE[act], 8); if (x !== undefined) chevron(g, x, 196, act === 'jump', CUE[act], 9); }); }
/* 바닥 전체를 훑고 지나가는 공격. o: {s, x, v, hold, act, k, half, draw(g, e, 나타난 정도), cover(p), turn} */
function sweep(G, b, o) {
  const hold = o.hold || 0, e = { x: o.x, y: o.y || 276, z: 0, s: o.s, vx: 0, life: 9, owner: b, t: 0, need: { act: o.act, T: p => { const w = Math.max(0, hold - e.t) + ((p.x - e.x) * e.s - 14) / o.v; return e.hit || w < -.14 ? null : w; } },
    upd(dt, G) { if (this.t < hold) return; if (!this.vx) { this.vx = this.s * o.v; if (o.snd) Sound.play(o.snd); } this.x += this.vx * dt; const p = G.p1; if (!this.hit && Math.abs(p.x - this.x) < (o.half || 16) && !dodged(p, o.act) && !(o.cover && o.cover(p))) { this.hit = 1; if (G.hit(o.k, { face: this.s })) G.fx.star(p.x, scr(p, o.act === 'jump' ? 14 : 66), b.C.pal); } if (o.turn && (this.x < -150 || this.x > WORLD + 150)) { o.turn = 0; this.s = -this.s; this.vx = this.s * o.v; this.hit = 0; this.x += this.vx * dt; } else if (this.x < -190 || this.x > WORLD + 190) this.life = 0; }, draw(g) { o.draw(g, this, this.vx ? 1 : clamp(this.t / hold)); } }; G.ents.push(e); return e;
}
/* 제자리에서 정해진 순간에 휩쓰는 공격. reach: 앞으로 닿는 거리(없으면 화면 전체) */
function* blow(G, b, T, o) {
  const s = b.face, inn = p => o.reach === undefined || (p.x - b.x) * s > -50 && (p.x - b.x) * s < o.reach, m = G.mark(T, (g, k, t) => { const y = scr(b, o.act === 'jump' ? 12 : 66); if (o.reach !== undefined) { g.globalAlpha = .16 + k * .3; g.fillStyle = CUE[o.act]; const x = s > 0 ? b.x - 50 : b.x - o.reach; g.fillRect(x, Math.round(b.y - (o.act === 'jump' ? 16 : 78)), o.reach + 50, 12); } g.globalAlpha = 1; glow(g, b.x + s * 50, y, 24 + k * 34, CUE[o.act], .4 + k * .5); if (o.draw) o.draw(g, k, t); }); m.need = { act: o.act, T: p => inn(p) ? T - m.t : null }; cue(G, o.act, T); Sound.play(o.act === 'jump' ? 'draw' : 'jade'); yield T; const p = G.p1; if (o.fx) o.fx(s); if (inn(p) && !dodged(p, o.act)) { if (o.slay) G.slay(o.slay); else G.hit(o.k, { face: s, kb: 60 }); return false; } return true;
}
/* 퍼져 나가는 파동. 닿는 순간 뛰어넘는다 */
function ripple(G, b, x, y, o) {
  const e = { x, y: 210, z: 0, r: o.r0 || 26, life: 6, owner: b, t: 0, need: { act: 'jump', T: p => { const d = Math.hypot(p.x - x, (p.y - y) / .42), w = Math.max(0, (o.hold || 0) - e.t) + (d - 12 - e.r) / o.v; return e.hit || w < -.16 || d > (o.max || 9999) + 12 ? null : w; } }, upd(dt, G) { if (this.t < (o.hold || 0)) return; this.r += o.v * dt; const p = G.p1, d = Math.hypot(p.x - x, (p.y - y) / .42); if (!this.hit && Math.abs(d - this.r) < 12 && p.z < 20) { this.hit = 1; G.hit(o.k, { face: Math.sign(p.x - x) || 1 }); } if (this.r > (o.max || 900)) this.life = 0; }, draw(g) { const a = o.max ? clamp((o.max - this.r) / 40 + .2) : 1; g.save(); g.beginPath(); g.rect(-20, 212, WORLD + 40, 160); g.clip(); for (const [q, w, c, h] of [[0, 9, '#140a1c', .3], [0, 6, o.col[0], .55], [2, 3, o.col[1], 1], [3, 1, o.col[2], 1]]) { g.globalAlpha = h * a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y - 2, this.r + q, (this.r + q) * .42, 0, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1; } }; G.ents.push(e); return e;
}
/* 한 줄로 내리치는 자리 */
function laneMark(G, T, x0, x1, y, dy) { const x = Math.min(x0, x1), w = Math.abs(x1 - x0), f = x1 > x0; return G.mark(T, (g, k, t) => { g.globalAlpha = .28; g.fillStyle = '#e4283a'; g.fillRect(Math.round(x), Math.round(y - dy), w, dy * 2); g.globalAlpha = .4; g.fillStyle = '#ff8a3c'; g.fillRect(Math.round(f ? x : x + w * (1 - k)), Math.round(y - dy), w * k, dy * 2); g.globalAlpha = 1; g.strokeStyle = (t * 14 | 0) & 1 ? '#fff4c8' : '#ff8a3c'; g.lineWidth = 2; g.strokeRect(Math.round(x), Math.round(y - dy), w, dy * 2); }, { box: 1, x: x + w / 2, y, rx: w / 2, ry: dy }); }
const inOval = (p, x, y, rx, ry) => ((p.x - x) / rx) ** 2 + ((p.y - y) / ry) ** 2 < 1;
/* 가까이 있으면 물러나고, 멀리 있으면 다가간다 */
function* backOff(G, b, d = 190) { const p = G.p1, s = p.x < b.x ? -1 : 1; if (Math.abs(p.x - b.x) < d) { b.pose('fly'); Sound.play('dash'); let x = p.x - s * (d + 80); if (x < 100 || x > WORLD - 100) x = p.x + s * (d + 80); yield* flyTo(b, x, 274, 0, .5); } b.face = p.x < b.x ? -1 : 1; }
function* closeIn(G, b, d = 140) { const p = G.p1, s = p.x < b.x ? 1 : -1; let x = p.x + s * d; if (x < 100 || x > WORLD - 100) x = p.x - s * d; if (Math.abs(x - b.x) > 30) { b.pose('fly'); Sound.play('dash'); yield* flyTo(b, x, p.y, 0, .45); } b.face = p.x < b.x ? -1 : 1; }
function* opening(G, b, T) { b.open = 1; G.mark(T, (g, k, t) => { if (b.open) sign(g, b.x, scr(b, 138) - Math.abs(Math.sin(t * 7)) * 3, '빈틈!', '#ffe07a'); }); yield T; b.open = 0; }
/* 무너진 땅 */
function drawAbyss(g, G) {
  const L = clamp(G.cam, 0, CAMX) - 4; for (let x = Math.floor(L / 4) * 4; x < L + VW + 8; x += 4) if (G.abyss(x)) { const j = hash(x >> 2, 7) * 8, e = !G.abyss(x + 4) || !G.abyss(x - 4); g.fillStyle = '#0c0418'; g.fillRect(x, 212 + j, 4, 160); g.fillStyle = e ? '#ffc870' : '#6a3c9c'; g.fillRect(x, 210 + j, 4, 2); g.fillStyle = '#2c1450'; g.fillRect(x, 214 + j, 4, 14 + hash(x >> 2, 9) * 22); }
  for (let i = 0; i < 40; i++) { const x = hash(i, 3) * WORLD, y = 236 + (hash(i, 4) * 120 + G.t * (8 + hash(i, 5) * 20)) % 124; if (G.abyss(x)) { g.fillStyle = i % 3 ? '#7a50c0' : '#ffd878'; g.fillRect(x | 0, 596 - y | 0, 2, 2); } }
}
/* 불어난 강물. part 0: 뒤쪽 물, 1: 앞쪽 물 */
function drawWater(g, G, part) {
  const W = G.water, L = clamp(G.cam, 0, CAMX) - 4, y0 = 208 - W, ym = 276 - W, a = part ? ym : y0, b = part ? VH + 10 : ym; g.globalAlpha = part ? .6 : .78; g.fillStyle = part ? '#14508c' : '#2470a8'; g.fillRect(L, Math.round(a), VW + 8, Math.ceil(b - a)); if (!part) for (const [q, c] of [[0, '#ffc890'], [2, '#6cb4d0'], [7, '#3c88b4']]) { g.fillStyle = c; for (let x = L; x < L + VW + 8; x += 4) g.fillRect(x, Math.round(a + q + Math.sin(x * .06 + G.t * 2 + q) * 1.6 + (hash(x >> 2, q) > .6 ? 1 : 0)), 4, q === 2 ? 5 : 2); } g.globalAlpha = .8;
  for (let i = 0; i < (part ? 26 : 16); i++) { const y = a + (part ? 6 : 0) + hash(i, 2) * (part ? Math.max(20, W + 40) : 66), x = L + ((hash(i, 3) * 700 + G.t * (30 + hash(i, 4) * 50)) % 700); if (y > VH) continue; g.fillStyle = i % 3 ? '#5a9cc4' : '#bce4f0'; g.fillRect(Math.round(x), Math.round(y), 8 + hash(i, 5) * 22 | 0, 1); }
  g.globalAlpha = 1; if (part) for (let x = L; x < L + VW + 8; x += 2) { const y = Math.round(ym + Math.sin(x * .05 + G.t * 5) * 2 + Math.sin(x * .017 - G.t * 3) * 2); g.fillStyle = '#e8fcff'; g.fillRect(x, y, 2, 2); g.fillStyle = '#7cc4dc'; g.fillRect(x, y + 2, 2, 2); }
}
