'use strict';
/* =====================================================================
   비형랑 (신라, 그림자 너머의 왕자)
   『삼국유사』 도화녀 비형랑 이야기에서 출발한 분신·도깨비 조종형 무장.
   분신을 만들어 싸웠다는 기록은 없다. 분신은 게임의 창작이다.
   ===================================================================== */

/* ---------- 도깨비: 더벅머리에 베옷과 나무 방망이. 뿔과 송곳니를 그리지 않는다 ---------- */
function drawDokkaebi(P, ph, o) {
  const A = Math.sin, sk = ramp(['#4c2430', '#8a4a40', '#c67e56', '#ecb084', '#ffe2b8']), cl = ramp(o.cloth), rd = ramp('#b3202c'), h = HAIR.ink, wd = ramp(['#2e1a14', '#5c3a24', '#8e6238', '#c0935a', '#ecd09a']), straw = ramp(['#4a3418', '#8a6a34', '#c4a058', '#e8d090', '#fff4cc']), hop = Math.abs(A(ph)) * 6;
  P.F = frame(0, -hop, A(ph) * 5); const L = (x, a, far) => { P.shift = far ? -.2 : 0; P.part(.5).limb(x, -17, x + a * .6, -9, 5.4, 4.6, cl).limb(x + a * .6, -9, x + a, -3 + Math.abs(a) * .1, 4.4, 3.2, cl); P.part(.5).poly([x + a - 4, -4, x + a + 7, -4, x + a + 8, 0, x + a - 4, 0], straw); P.shift = 0; };
  P.part(.5).limb(8, -34, 17, -28 + A(ph) * 3, 4.4, 3.2, cl).limb(17, -28 + A(ph) * 3, 22, -34 + A(ph) * 4, 3, 2.6, sk); L(6, 8 * A(ph), 1); L(-5, -8 * A(ph), 0);
  P.part(.6).blob([-12, -16, -14, -30, -9, -41, 7, -42, 13, -31, 12, -16, 0, -13], cl); P.part(.4).poly([-5, -42, 1, -32, 6, -42, 9, -41, 1, -26, -8, -41], ramp('#efe4cc')); P.part(.5).poly([-13, -22, 13, -23, 13, -17, -13, -16], rd).poly([3, -19, 8, -19, 9, -8, 4, -9], rd, .62);
  P.part(.5); for (let i = 0; i < 11; i++) { const a = (-206 + i * 24) * RAD; P.poly([Math.cos(a - .3) * 10, -50 + Math.sin(a - .3) * 10, Math.cos(a + A(ph + i) * .06) * (17 + i % 3 * 2.4), -50 + Math.sin(a + A(ph + i) * .06) * (16 + i % 2 * 3), Math.cos(a + .3) * 10, -50 + Math.sin(a + .3) * 10], h, .3 + i % 3 * .18); }
  P.part(.55).blob([-9, -54, -4, -60, 5, -60, 12, -54, 13, -46, 9, -39, 1, -37, -6, -40, -10, -47], sk); P.part(.4).disc(-9, -48, 2.8, sk); P.part(.4); for (const [x, y] of [[-8, -57], [-3, -60], [3, -61], [8, -58]]) P.poly([x - 3, y - 2, x + 4, y - 2, x + 1.4, y + 6], h, .4);
  P.part(0).disc(2, -50, 3, C('#fffbe8')).disc(9.4, -50, 2.6, C('#fffbe8')).disc(3, -50, 1.3, C('#1a1020')).disc(10, -50, 1.2, C('#1a1020')).poly([-2, -55, 5, -54, 5, -52.6, -2, -53], '#1a1020').poly([7, -54, 13, -55, 13, -53, 7, -52.6], '#1a1020').disc(7, -46, 2.2, sk[3]);
  P.part(0).poly([-1, -44, 12, -44, 9, -39.4, 2, -39.4], '#5a1420').poly([0, -44, 11.4, -44, 11, -42.4, 1, -42.4], '#fffbe8'); for (const x of [3, 6, 9]) P.seg(x, -44, x, -42.6, '#c8b8a0');
  const up = A(ph) * 9, hx = -15, hy = -44 + up; P.part(.5).limb(-9, -36, -16, -38 + up * .5, 5, 3.6, cl).limb(-16, -38 + up * .5, hx, hy, 3.2, 3, sk); P.part(.55).limb(hx, hy, hx + 2 - up * .4, hy - 24, 2, 5.4, wd); P.decal(() => { for (const [k, d] of [[.45, -1], [.62, 2], [.78, -2], [.92, 1]]) P.disc(hx + (2 - up * .4) * k + d, hy - 24 * k, 1.3, wd, .3); });
}
Object.assign(BEASTS, {
  dokkaebi: [92, 100, 1.05, 44, 90, (P, f) => drawDokkaebi(P, f, { cloth: '#d8ccb0' })],
  dokkaebiB: [92, 100, 1.05, 44, 90, (P, f) => drawDokkaebi(P, f, { cloth: '#3a4a86' })],
});
/* 도깨비불 */
function wispFire(g, x, y, t, k = 1, a = 1) { g.globalAlpha = a; drawFlame(g, Math.round(x), Math.round(y), t, k, ['#1a2a7a', '#3a6ae0', '#8ad0ff', '#f4ffff']); g.globalAlpha = 1; glow(g, x, y - 5 * k, 26 * k, '#4a8aff', .5 * a); }
const fireBurst = (G, x, y, n = 18) => { G.fx.burst(x, y - 36, n, 'ember', 170, { g: -40, w: 30, h: 60 }); G.fx.burst(x, y - 30, n >> 1, 'blue', 120, { g: -80, w: 34, h: 50 }); G.fx.smoke(x, y - 20, 6, '#3a2450', { w: 34, h: 50, s: 9 }); };

/* ---------- 분신: 따로 움직이고, 때리고, 맞는다 ---------- */
const MODES = { chase: '추적', rush: '공격', lure: '교란', guard: '방어', back: '회수' };
class Clone {
  constructor(f, x, y) {
    const pool = f._pool || (f._pool = []); let q = pool.find(p => !p.used); if (!q) pool.push(q = { d: new Doll(f.char, f.doll.costume, 1.1, 260, 246, 124, 212).settle(10) }); q.used = 1; this.slot = q; this.doll = q.d;
    this.f = f; this.char = f.char; this.C = f.C; this.x = x; this.y = y; this.z = this.vx = this.vy = this.vz = 0; this.face = f.face; this.state = 'free'; this.st = 0; this.at = 0; this.anim = 'idle'; this.pose = { ...POSE0, ...IDLE[f.char] }; this.prev = { ...this.pose }; this.walk = this.wm = this.rw = 0; this.hp = this.mhp = 80; this.life = 12; this.mode = 'chase'; this.mt = 0; this.taunt = 0; this.flash = 0; this.own = 1; this.t = 0;
  }
  setAnim(n, snap) { this.anim = n; this.at = 0; this.snap = snap; Object.assign(this.prev, this.pose); }
  act(name, dur, ev, o = {}) { this.state = 'act'; this.st = 0; this.ev = ev; this.ei = 0; this.dur = dur; this.push = o.v || 0; this.yto = o.y; this.setAnim(name); this.doll.eye = 'yell'; }
  hit(G, x0, x1, dy, d) { const s = this.face, a = this.x + s * x0, b = this.x + s * x1; return G.strikeAt(this.f, Math.min(a, b), Math.max(a, b), this.y, dy, 0, 100, { ...d, face: s }); }
  cut(G, i) { Sound.play('slash'); G.fx.slash(this.x + this.face * 24, scr(this, 50), this.face, { pal: 'ember', r: i > 1 ? 58 : 46, a0: i & 1 ? 90 : -110, a1: i & 1 ? -70 : 60, th: .3, y: this.y + 1 }); }
  order(mode, t) { this.mode = mode; this.mt = t; }
  /* 본체의 방울 연격에 맞춰 함께 친다 */
  cue(G, i) { const o = G.foe(this.f); if (this.state !== 'free' || this.mode === 'guard' || Math.abs(o.x - this.x) > 96 || Math.abs(o.y - this.y) > 34) return false; this.face = o.x >= this.x ? 1 : -1; this.act('z' + (i + 1), .34, [[.1, () => this.cut(G, i)], [.14, () => this.hit(G, -4, 84, 18, { dmg: [10, 10, 18][i], kb: i > 1 ? 120 : 24, stun: .3, stop: .03, hit2: i & 1 })]], { v: 120, y: o.y }); return true; }
  hurt(G, d, from) {
    if (this.dead || this.t < .2) return false; const g = this.mode === 'guard' ? .5 : 1; this.hp -= Math.round(d.dmg * g); this.flash = .06; const s = d.face || 1; G.fx.number(this.x, scr(this, 84), Math.round(d.dmg * g), '#d8c8ff', 0); G.fx.impact(this.x, scr(this, 46), s, d.big ? 1 : 0, 'ember'); G.stop = Math.max(G.stop, .035); Sound.play('thud'); if (from.move) from.move.hit = true; from.gauge = Math.min(100, from.gauge + Math.min(d.dmg, 40) * .04);
    if (this.hp <= 0) { this.leave(G); return true; } if (g === 1 && this.mode !== 'rush' && this.mode !== 'lure') { this.state = 'hit'; this.st = 0; this.vx = s * Math.min(260, d.kb * 1.6); this.setAnim('hit', 1); this.doll.eye = 'shut'; } return true;
  }
  leave(G) { if (this.dead) return; this.dead = 1; this.slot.used = 0; fireBurst(G, this.x, this.y); Sound.play('back'); }
  update(dt, G) {
    const f = this.f, o = G.foe(f), i = f.units.indexOf(this), live = G.phase === 'fight'; this.t += dt; this.life -= dt; this.st += dt; this.at += dt * (this.state === 'act' ? 1.3 : 1); this.taunt = Math.max(0, this.taunt - dt); this.flash = Math.max(0, this.flash - dt); this.own -= dt; this.danger = this.mode === 'rush' || this.mode === 'lure' && this.mt < .7; if (this.life <= 0) return this.leave(G);
    if (this.mode !== 'chase' && this.state !== 'act' && (this.mt -= dt) <= 0) this.mode = 'chase';
    if (this.state === 'hit') { this.vx *= Math.exp(-dt * 9); this.vy = 0; if (this.st > .3) { this.state = 'free'; this.setAnim('idle'); } }
    else if (this.state === 'act') { this.vx = lerp(this.vx, this.face * this.push, .3); this.vy = this.yto === undefined ? 0 : clamp((this.yto - this.y) * 9, -170, 170); while (this.state === 'act' && this.ei < this.ev.length && this.st * 1.3 >= this.ev[this.ei][0]) this.ev[this.ei++][1](); if (this.state === 'act' && this.st * 1.3 >= this.dur) { this.state = 'free'; this.setAnim('idle'); } }
    else this.roam(G, f, o, i, live, dt);
    this.x = clamp(this.x + this.vx * dt, FLOOR.x0, FLOOR.x1); this.y = clamp(this.y + this.vy * dt, FLOOR.y0, FLOOR.y1); if (this.state === 'free' && this.anim !== 'idle') this.setAnim('idle'); const v = Math.abs(this.vx) + Math.abs(this.vy) * 1.4; this.wm = lerp(this.wm, this.state === 'free' ? clamp(v / 90) : 0, .3); this.rw = lerp(this.rw, v > 250 && this.state === 'free' ? 1 : 0, .28); this.walk += dt * (this.vx * this.face < -8 ? -1 : 1) * v * stepRate(this.char, this.rw);
    Fighter.prototype.animate.call(this, dt); if (Math.random() < .12) G.fx.burst(this.x, this.y - 20, 1, 'ember', 24, { g: -70, w: 30, h: 60, life: .6 });
  }
  /* 추적이 기본: 본체의 반대편으로 돌아 들어가 앞뒤에서 끼운다 */
  roam(G, f, o, i, live, dt) {
    this.doll.eye = 'open'; const side = Math.sign(o.x - f.x) || f.face; let tx, ty = o.y, sp = this.C.spd * 1.35; if (this.mode === 'guard') { tx = f.x + f.face * (30 + i * 15); ty = f.y + (i ? 8 : -4); sp = 560; } else if (this.mode === 'back') { tx = f.x; ty = f.y; sp = 640; if (Math.abs(tx - this.x) < 26 && Math.abs(ty - this.y) < 14) return this.absorb(G); } else if (this.mode === 'lure') { const a = this.t * 7 + i * Math.PI; tx = o.x + Math.cos(a) * 78; ty = o.y + Math.sin(a) * 24; sp = 470; } else { tx = o.x + side * (i ? 34 : 50); if (i) { tx = o.x + side * 28; ty = o.y + (o.y > 275 ? -30 : 30); } if (tx < FLOOR.x0 + 6 || tx > FLOOR.x1 - 6) tx = o.x - side * (58 + i * 16); }
    if (!live) { tx = this.x; ty = this.y; } const dx = tx - this.x, dy = ty - this.y, n = Math.hypot(dx, dy * 1.5); const far = n > 9; this.vx = lerp(this.vx, far ? dx / n * Math.min(sp, n * 9) : 0, .22); this.vy = lerp(this.vy, far ? dy / n * Math.min(sp * .8, n * 9) : 0, .22); this.face = Math.abs(this.vx) > 250 ? Math.sign(this.vx) : o.x >= this.x ? 1 : -1; if (this.mode === 'guard') this.face = f.face;
    if (this.mode === 'chase' && live && this.own <= 0 && Math.abs(o.x - this.x) < 74 && Math.abs(o.y - this.y) < 15 && !['down', 'getup', 'ko'].includes(o.state)) { this.own = 1.7 + Math.random() * .7; this.face = o.x >= this.x ? 1 : -1; this.act('z1', .36, [[.12, () => this.cut(G, 0)], [.16, () => this.hit(G, -4, 80, 16, { dmg: 13, kb: 60, stun: .28, stop: .03 })]], { v: 90 }); }
  }
  absorb(G) { const f = this.f; f.cd.a = Math.min(f.cd.a, 1); f.gauge = Math.min(100, f.gauge + 4); Sound.play('bell'); G.fx.ring(f.x, f.y, 'ember', 8, 72, .3); G.fx.ring(f.x, scr(f, 40), 'gold', 6, 50, .25, 1); G.strikeAt(f, f.x - 66, f.x + 66, f.y, 22, 0, 100, { dmg: 20, kb: 190, stun: .32, stop: .05, out: f.x }); this.leave(G); }
  draw(g, G) {
    const d = this.doll, X = Math.round(this.x), Y = Math.round(this.y), F = this.face, k = clamp(this.t * 7) * clamp(this.life * 4); d.P.s = 1.1 * (.93 + .15 * (this.y - FLOOR.y0) / (FLOOR.y1 - FLOOR.y0)); if (!d.canvas || !this.seen || (G.fr + X) & 1) { d.render(); this.seen = 1; } g.globalAlpha = .26 * k; ellFill(g, X, Y + 1, 25, 5, '#2a0418'); g.globalAlpha = 1; ellRing(g, X, Y + 1, 25 + Math.sin(this.t * 7) * 2, 7, PAL.ember[this.mode === 'guard' ? 0 : 2], 1, 9, this.t); glow(g, X, Y - 44, 56, '#dc2c4a', .34 * k);
    g.save(); g.translate(X, Y); g.scale(F, 1); g.globalAlpha = (this.life < 2 && (this.t * 12 | 0) & 1 ? .5 : .88) * k; g.drawImage(tinted(d.canvas, this.flash > 0 ? '#ffffff' : '#c8203c', this.flash > 0 ? .8 : .26), -124, -212); g.restore(); g.globalAlpha = 1; const y = Y - 104; g.fillStyle = '#1a0a18'; g.fillRect(X - 14, y, 28, 4); g.fillStyle = '#dc2c4a'; g.fillRect(X - 13, y + 1, Math.round(26 * clamp(this.hp / this.mhp)), 2); if (this.taunt > 0) wispFire(g, X, y - 4, this.t, .6);
  }
}
const clonesOf = f => f.units.filter(u => u.hurt && !u.dead);
function spawnClone(f, G, back) {
  const L = clonesOf(f); if (L.length >= 2) { const old = L.reduce((a, b) => a.life < b.life ? a : b); old.leave(G); f.units = f.units.filter(u => u !== old); } const c = new Clone(f, clamp(f.x + f.face * (back ? -46 : 40), FLOOR.x0, FLOOR.x1), clamp(f.y + (back ? 5 : -4), FLOOR.y0, FLOOR.y1)); f.units.push(c); c.vx = f.face * (back ? -160 : 340); fireBurst(G, c.x, c.y, 22); G.fx.ring(c.x, c.y, 'ember', 6, 44, .3); return c;
}

/* ---------- 의상 ---------- */
const INDIGO = ['#0e0f2e', '#1a1e4c', '#2a3274', '#4c5aa8', '#a0b0ea'], CRIM = ['#3a0714', '#741226', '#b8243a', '#ea6258', '#ffc8a4'];
/* 도깨비 기와 무늬를 본뜬 나무 탈. 뿔 없이 부리부리한 눈과 큰 코로만 표정을 만든다 */
function dokMask(P, x, y, k, r) { P.part(.5).blob([x - 5 * k, y - 4 * k, x - 3 * k, y - 7 * k, x + 3 * k, y - 7 * k, x + 5 * k, y - 4 * k, x + 4.6 * k, y + 3 * k, x, y + 6 * k, x - 4.6 * k, y + 3 * k], ramp(r)); P.part(0).disc(x - 2.1 * k, y - 2 * k, 1.5 * k, C('#fff0c0')).disc(x + 2.1 * k, y - 2 * k, 1.5 * k, C('#fff0c0')); P.dot(x - 2.1 * k, y - 2 * k, 1, 1, '#1a0814'); P.dot(x + 2.1 * k, y - 2 * k, 1, 1, '#1a0814'); P.part(0).poly([x - 3.4 * k, y + 1.4 * k, x + 3.4 * k, y + 1.4 * k, x + 2 * k, y + 3.8 * k, x - 2 * k, y + 3.8 * k], '#fff0c0').disc(x, y + .2 * k, 1.1 * k, ramp(r)[3]); }
const crownMask = (r, cord) => ({ chains: { mk: { at: R => fpt(R.H, -9, -16), n: 5, len: 4.4, rest: 120, st: .06, light: 1.4 } }, layers: { hairBack(P, R) { P.part(.4).rope(down(R, 'mk'), 1, 1.4, ramp(cord)); }, crown(P, R) { P.F = R.H; P.part(.4).poly([-9.8, -17.6, 0, -20.6, 11.2, -18, 11, -16.4, 0, -18.8, -9.6, -15.6], ramp(cord)); dokMask(P, -5.4, -19.6, .92, r); } } });
/* 끈마다 방울이 달린 등 장식 */
const backBells = ({ cord, bell, n = 3 }) => ({
  chains: Object.fromEntries(Array.from({ length: n }, (_, i) => ['bl' + i, { at: R => fpt(R.T, -5 + i * 2.6, -4 + i * .6), n: 7, len: 5.6, rest: 128 - i * 17, st: .06, light: 1.2 }])),
  layers: { back(P, R) { for (let i = 0; i < n; i++) { const p = down(R, 'bl' + i), e = p[p.length - 1]; P.part(.45).rope(p, 1.5, 1.9, ramp(cord)); P.part(.5).disc(...e, 3, ramp(bell)); P.decal(() => P.seg(e[0] - 2, e[1] + 1, e[0] + 2, e[1] + 1, ramp(bell)[0])); P.part(.4).disc(...p[3], 1.8, ramp(bell)); } } },
});
/* 의식용 방울: 자루 끝에 여러 방울이 가지처럼 달리고 도깨비 얼굴 판이 붙는다 */
const bellWeapon = ({ metal, grip, cord, face, big }) => ({
  chains: { ba: { at: R => fpt(R.WN, -8, 0), n: 7, len: 4.4, rest: 112, st: .05, light: 1.5 }, bb: { at: R => fpt(R.WN, -8, 0), n: 6, len: 4.2, rest: 84, st: .05, light: 1.5 } },
  layers: {
    weaponNear(P, R) {
      P.part(.4).rope(down(R, 'ba'), 1, 1.6, ramp(cord)).rope(down(R, 'bb'), .9, 1.4, ramp(cord)); P.F = R.WN; const q = ramp(metal), k = big ? 1.16 : 1; P.part(.55).limb(-9, 0, 15 * k, 0, 1.8, 1.6, ramp(grip)); P.part(.5).disc(-9.6, 0, 2.6, q);
      for (const [x, y, s] of [[17, -8, 3.6], [17, 8, 3.6], [26, -5, 3.8], [26, 5, 3.8], [30, 0, 4.2]]) { P.part(.45).limb(15 * k, 0, x * k, y * k, 1, 1, q); P.part(.55).disc(x * k, y * k, s * k, q); P.decal(() => { P.seg((x - 1) * k, (y + 1.6) * k, (x + 3) * k, (y + 1.6) * k, q[0]); P.dot((x - 1.2) * k, (y - 1.4) * k, 1, 1, '#fffdf0'); }); } dokMask(P, 17 * k, 0, .86 * k, face);
    },
  },
});

/* 다섯 무장 중 가장 작다. 머리와 손발이 크고 늘 몸을 낮춘다 */
BODY.bihyeong = { m: 0, flat: 1, sw: 6.5, tl: 27, hipw: 4.2, kx: 1, ky: .8, ua: 14.6, fa: 14.6, aw: .95, hd: 1.3, th: 19, sn: 18, lw: 1, hs: 1.27, fs: 1.22, nk: -3, nf: .6, nw: .95, sl: 1.3, hw: 11, face: 'fox', iris: '#e0a020', skin: ['#605878', '#a094b0', '#dccfd8', '#f2e8ea', '#ffffff'] };
PARTS.bihyeong = {
  hair: [named('도깨비 더벅머리', hairMop(HAIR.ink, '#c8283e')), named('높이 묶은 밤빛 머리', hairTail(HAIR.navy, '#d9a03a')), named('붉은 끈의 긴 머리', hairLong(HAIR.ink, '#c8283e', 0))],
  crown: [named('비껴 쓴 도깨비 탈', crownMask(['#4a1410', '#8a2c1c', '#c84a2c', '#f08a50', '#ffd8a0'], '#c8283e')), named('왕손의 금관', crownSilla()), named('붉은 이마띠', crownBand('#b8243a'))],
  top: [named('밤 그림자 비단옷', topRobe({ main: INDIGO, inner: '#d8344a', trim: GOLD, sash: '#a81e32', wide: 1, sleeve: '#1c2150' })), named('홍매 비단옷', topRobe({ main: CRIM, inner: '#f4e6cc', trim: GOLD, sash: '#1c2150', wide: 1, sleeve: '#8a1a2e' })), named('귀면 문양 갑옷', topMural({ main: '#1c2150', trim: CRIM, inner: '#efe0c4', cloud: GOLD, cuff: '#28263e', plate: GOLD }))],
  shoulder: [named('장식 없음', shoulderNone), named('붉은 비단 표', shoulderShawl('#b8243a', '#ffd25c')), named('금빛 어깨 보호대', shoulderPlate('#c98e34', '#fff4b4'))],
  bottom: [named('남색 통바지', bottomBaggy({ pants: '#8a1a2e', main: INDIGO, trim: '#d9a03a' })), named('홍매 통바지', bottomBaggy({ pants: '#2a3274', main: CRIM, trim: '#ffd25c' })), named('먹빛 갑옷치마', bottomTasset({ pants: '#741226', plate: '#28263e', lace: '#d9a03a' }))],
  shoes: [named('금테 검은 신', shoe('#241f38', GOLD, .16)), named('붉은 비단 신', shoe('#8a1a2e', '#ffd25c', .16)), named('금동 신발', shoe('#d9962e', '#fff4b4', .4, 1))],
  back: [named('방울 달린 붉은 끈', backBells({ cord: '#b8243a', bell: GOLD })), named('밤안개 망토', backCape({ main: '#1c1a3c', trim: '#b8243a', len: 8.8 })), named('붉은 망토', backCape({ main: '#8a1a2e', trim: '#d9a03a', len: 8.8 }))],
  weapon: [named('도깨비 방울', bellWeapon({ metal: GOLD, grip: '#741226', cord: '#c8283e', face: ['#4a1410', '#8a2c1c', '#c84a2c', '#f08a50', '#ffd8a0'] })), named('청동 가지방울', bellWeapon({ metal: ['#1c3430', '#386858', '#5c9c80', '#a8d8b0', '#f0ffe0'], grip: '#3a2430', cord: '#3a5ac0', face: '#5c9c80' })), named('은빛 큰 방울', bellWeapon({ metal: SILV, grip: '#241f38', cord: '#8a1a2e', face: '#8a98c0', big: 1 }))],
};
SETS.bihyeong = [['그림자 너머의 왕자', [0, 0, 0, 0, 0, 0, 0, 0]], ['홍매의 왕손', [1, 1, 1, 1, 1, 1, 2, 2]], ['두두리의 벗', [2, 2, 2, 2, 2, 2, 1, 1]]];

/* ---------- 정보와 동작 ---------- */
CHARS.bihyeong = {
  name: '비형랑', nation: '신라', title: '그림자 너머의 왕자', job: '환술사', weapon: '도깨비 방울', color: '#c82844', light: '#ffa088', pal: 'ember',
  hp: 1120, zs: 1.12, spd: 214, def: .99, dash: [760, .16, 2.5], stats: { 공격: 4, 방어: 2, 속도: 4, 사거리: 3 }, far: 60, zd: '24, 24, 40',
  style: '분신과 함께 앞뒤에서 끼우고, 자리를 바꿔 속인다.', line: '어느 쪽이 나일까? 맞히면 술 한 잔 사지.', win: '밤은 아직 길어. 도깨비들이 너를 마음에 들어 하네.', bio: '죽은 왕과 살아 있는 어머니 사이에서 태어났다는 왕손. 능청스럽게 농을 던지다가도 친구가 걸린 싸움에서는 웃음을 거둔다.',
};
ORDER.push('bihyeong');
IDLE.bihyeong = { hy: 5, ln: 17, hd: -15, nx: -15, ny: 2, fx: 25, fy: 14, ax: -18, ay: -4, bx: 15, w: -122 };
RUN.bihyeong = { ln: 48, hd: -34, hy: 13, hx: 6, nx: -24, ny: -2, w: 178, fx: -20, fy: 2, S: 36, up: 26, swingF: 3, swingN: 3 };
ANIM.bihyeong = {
  dash: [[0, { ln: 62, hd: 24, hy: -9, rot: 0, ax: -6, ay: -14, bx: 10, by: -18, nx: 6, ny: 20, fx: 12, fy: 20, w: 120 }], [.17, { ln: 62, hd: 24, hy: -9, rot: 345, ax: -6, ay: -14, bx: 10, by: -18, nx: 6, ny: 20, fx: 12, fy: 20, w: 120 }]],
  bdash: [[0, { ln: 54, hd: 20, hy: -9, rot: 0, ax: -6, ay: -14, bx: 10, by: -18, nx: 6, ny: 18, fx: 12, fy: 18 }], [.17, { ln: 54, hd: 20, hy: -9, rot: -345, ax: -6, ay: -14, bx: 10, by: -18, nx: 6, ny: 18, fx: 12, fy: 18 }]],
  jump: [[0, { hy: 20, ln: 30 }], [.07, { hy: 0, ln: 24, hd: -16, ax: -10, ay: -20, bx: 12, by: -26, nx: -20, ny: -8, fx: 22, fy: -8, w: -160 }], [.6, { ln: 26, hd: -16, ax: -10, ay: -14, bx: 12, by: -18, nx: -20, ny: -10, fx: 22, fy: -10, w: -160 }]],
  jz: [[0, { nx: -8, ny: -24, w: -130, ln: -10, ax: -14, ay: -20, bx: 14, by: -12, fx: 16, fy: -10 }], [.09, { nx: 26, ny: 10, w: 30, ln: 28, ax: -22, ay: -18, bx: 16, by: -10, fx: -12, fy: 0, rot: 14 }, 'out'], [.18, { nx: 22, ny: 20, w: 80, ln: 30, ax: -22, ay: -16, bx: 14, by: -10, fx: -14, fy: 4, rot: 22 }], [.6, { nx: 18, ny: 20, w: 80, ln: 22, ax: -18, ay: -12, bx: 12, by: -12, fx: -10, fy: 8 }]],
  z1: [[0, { nx: -12, ny: -10, w: -120, ln: -12, hx: -3 }], [.09, { nx: -15, ny: -10, w: -150, ln: -14, hx: -5 }], [.14, { nx: 28, ny: 4, w: 10, ln: 24, hx: 11, hy: 8, ax: -22, bx: 26, fx: -14, fy: 4 }, 'out'], [.34, { nx: 23, ny: 10, w: 30, ln: 12, hx: 6, bx: 18, fx: -10, fy: 10 }]],
  z2: [[0, { nx: 20, ny: 14, w: 50, ln: 14, hx: 5 }], [.09, { nx: -2, ny: 20, w: 150, ln: 8, hx: 4, fx: 18, fy: 6 }], [.14, { nx: 26, ny: -14, w: -40, ln: -10, hx: 12, hy: 5, bx: 28, ax: -18, fx: -14, fy: 14 }, 'out'], [.34, { nx: 18, ny: -16, w: -60, ln: -6, hx: 7, bx: 20, fx: -10, fy: 18 }]],
  z3: [[0, { nx: 6, ny: -14, w: -90, fx: 16, fy: -12 }], [.17, { nx: 2, ny: -28, w: -100, fx: 14, fy: -26, ln: -12, hy: -5, by: -14, bx: 14 }], [.23, { nx: 29, ny: 6, w: 20, fx: 24, fy: 14, ln: 38, hx: 14, hy: 14, bx: 32, ax: -26 }, 'out'], [.55, { nx: 26, ny: 8, w: 24, fx: 20, fy: 16, ln: 26, hx: 9, hy: 10, bx: 26, ax: -20 }]],
  a: [[0, { nx: 10, ny: 2, w: -80 }], [.14, { nx: 15, ny: -6, w: -100, fx: 15, fy: -2, ln: -4, hd: 6 }], [.22, { nx: -14, ny: 4, w: -150, fx: 30, fy: 2, ln: 14, hx: 5, hy: 8, bx: 20, ax: -16 }, 'out'], [.42, { nx: -12, ny: 6, w: -150, fx: 28, fy: 4, ln: 10, hx: 4, hy: 6, bx: 18 }], [.56, {}]],
  s: [[0, { nx: 12, ny: -6, w: -70, ln: -4 }], [.1, { nx: 14, ny: -14, w: -120, ln: -6, hd: 8, fx: 20, fy: 6 }], [.18, { nx: 17, ny: -16, w: -50, ln: -6, hd: 8, fx: 24, fy: 2 }], [.26, { nx: 14, ny: -15, w: -120, ln: -6, hd: 8, fx: 26, fy: 0 }], [.44, {}]],
  d: [[0, { nx: 4, ny: 8, w: -100, ln: 14, hy: 12 }], [.1, { nx: -6, ny: 14, w: -160, ln: 26, hy: 20, ax: -18, bx: 16, fx: 10, fy: 18 }], [.22, { nx: 22, ny: 4, w: -10, ln: 6, hy: 4, fx: -12, fy: 6 }, 'out'], [.34, {}]],
  f: [[0, { nx: 10, ny: 0, w: -80 }], [.34, { nx: 12, ny: -28, w: -84, fx: -14, fy: 6, ln: -8, hd: 4, hy: 0, ax: -9, bx: 11 }, 'back'], [1.05, { nx: 12, ny: -29, w: -100, fx: -14, fy: 6, ln: -8, hd: 4, hy: 0, ax: -9, bx: 11 }], [1.18, { nx: 28, ny: 0, w: 4, fx: 24, fy: 6, ln: 18, hx: 8, hy: 9, ax: -20, bx: 24 }, 'out'], [3, { nx: 27, ny: 2, w: 8, fx: 24, fy: 8, ln: 16, hx: 8, hy: 9, ax: -20, bx: 24 }]],
  /* 쪼그려 앉아 턱을 괴고 방울을 까딱인다 */
  win: [[0, { nx: 6, ny: 6, w: -60 }], [.35, { nx: -17, ny: -4, w: -110, fx: 13, fy: 5, ln: 22, hd: -12, hy: 25, ax: -13, bx: 15 }, 'back'], [.7, { nx: -17, ny: -5, w: -80, fx: 13, fy: 5, ln: 22, hd: -4, hy: 25, ax: -13, bx: 15 }], [1.05, { nx: -17, ny: -4, w: -120, fx: 13, fy: 5, ln: 22, hd: -14, hy: 25, ax: -13, bx: 15 }], [2.5, { nx: -17, ny: -5, w: -95, fx: 13, fy: 5, ln: 22, hd: -8, hy: 25, ax: -13, bx: 15 }]],
  intro: [[0, { nx: 14, ny: -10, w: -90, ln: -8, hd: 9 }], [.3, { nx: 14, ny: -11, w: -50, ln: -8, hd: 9 }], [.55, { nx: 14, ny: -10, w: -90, ln: -8, hd: 9 }], [.85, {}, 'out']],
};

/* ---------- 기술 ---------- */
const bellCut = (i, a0, a1) => (f, G) => { Sound.play('slash'); Sound.play('jade'); G.fx.slash(f.x + f.face * 24, scr(f, 50), f.face, { pal: 'ember', r: i > 1 ? 62 : 52, a0, a1, th: .32, y: f.y + 1 }); f.push(230); let n = 0; for (const c of clonesOf(f)) if (c.cue(G, i)) n++; if (n && i === 2) G.fx.word(f.x, scr(f, 112), n > 1 ? '세 갈래 협공' : '협공', '#ffc8a4'); };
const pickClone = f => { const L = clonesOf(f), o = f._foe; if (!L.length) return null; const w = f.ctrl.x; if (f.want === null && w) { const q = L.filter(c => (c.x - f.x) * w > 0); if (q.length) return q[0]; } return L.reduce((a, b) => (b.x - o.x) * (f.x - o.x) < 0 && (a.x - o.x) * (f.x - o.x) >= 0 ? b : a); };   // 방향키 쪽 분신, 없으면 상대 등 뒤의 분신
function prank(f, G, mode) {
  const L = clonesOf(f), o = G.foe(f); if (!L.length) {   // 분신이 없으면 도깨비 하나가 튀어나와 발을 건다
    const s = f.face, x = clamp(f.x + s * 84, FLOOR.x0, FLOOR.x1); fireBurst(G, x, f.y, 14); G.ents.push({ x, y: f.y, z: 0, life: .75, owner: f, t: 0, upd(dt, G) { if (this.t > .16 && this.t < .5) this.x += s * 150 * dt; if (!this.hit && this.t > .2 && this.t < .48 && G.strikeAt(f, this.x - 34, this.x + 34, this.y, 16, 0, 60, { dmg: 40, kb: 120, stun: .4, stop: .07, launch: 150, face: s })) { this.hit = 1; Sound.play('thud'); } }, draw(g) { drawBeast(g, 'dokkaebi', this.t * 1.6, this.x, this.y, s, clamp(this.t * 9) * clamp(this.life * 6)); } }); return G.fx.word(x, f.y - 92, '도깨비 장난', '#8ad0ff');
  }
  G.fx.word(f.x, scr(f, 112), `분신 ${mode === 'lure' ? '교란' : MODES[mode]}`, '#ffc8a4');
  L.forEach((c, i) => { c.state = 'free'; c.setAnim('idle'); const s = i ? -1 : 1, near = L.length > 1 ? s : Math.sign(o.x - f.x) || 1;
    if (mode === 'rush') { c.order('rush', .9); c.face = o.x >= c.x ? 1 : -1; const dist = Math.abs(o.x - c.x); c.act('z3', .62, [[.02, () => Sound.play('dash')], [.24, () => c.cut(G, 2)], [.28, () => c.hit(G, -30, 92, 20, { dmg: 30, kb: 190, stun: .42, stop: .07, launch: i === L.length - 1 ? 170 : 0, big: i === L.length - 1 })]], { v: clamp(dist * 3.4, 120, 640), y: o.y }); }
    else if (mode === 'guard') { c.order('guard', 2.6); fireBurst(G, c.x, c.y, 8); c.x = f.x + f.face * (30 + i * 15); c.y = f.y + (i ? 8 : -4); fireBurst(G, c.x, c.y, 8); }
    else if (mode === 'back') { c.order('back', 1.2); }
    else {   // 교란: 상대를 맴돌며 눈을 끌다가 앞뒤에서 엇갈려 벤다
      fireBurst(G, c.x, c.y, 10); c.x = clamp(o.x + near * 76, FLOOR.x0, FLOOR.x1); c.y = clamp(o.y + s * 10, FLOOR.y0, FLOOR.y1); fireBurst(G, c.x, c.y, 10); c.taunt = 1.5; c.order('lure', 1.4); G.after(.46 + i * .13, () => { if (c.dead || c.state === 'hit') return; c.face = o.x >= c.x ? 1 : -1; c.act('z3', .56, [[.18, () => c.cut(G, 2)], [.23, () => c.hit(G, -34, 88, 19, { dmg: 26, kb: i ? 180 : 40, stun: .42, stop: .06, launch: i || L.length < 2 ? 170 : 0, big: i })]], { v: 330, y: o.y }); }); } });
}
MOVES.bihyeong = {
  z: [
    { name: '방울 연격', dur: .34, chain: .19, anim: 'z1', ev: [[.12, bellCut(0, -110, 60)], [.15, melee(2, 78, 17, { dmg: 24, kb: 60, stun: .3, stop: .05 })]] },
    { name: '방울 연격', dur: .34, chain: .19, anim: 'z2', ev: [[.12, bellCut(1, 90, -80)], [.15, melee(2, 80, 17, { dmg: 24, kb: 60, stun: .32, stop: .05, hit2: 1 })]] },
    { name: '방울 연격', dur: .58, chain: 9, anim: 'z3', ev: [[.21, bellCut(2, -140, 70)], [.24, (f, G) => { Sound.play('bell'); const x = f.x + f.face * 48; for (let i = 0; i < 3; i++) G.fx.ring(x, scr(f, 40), i & 1 ? 'gold' : 'ember', 8 + i * 4, 40 + i * 16, .3, .9); G.strike(f, { x0: 0, x1: 100, dy: 20, z0: 0, z1: 110 }, { dmg: 40, kb: 200, stun: .4, stop: .09, launch: 210, big: 1 }); }]] },
  ],
  a: {
    name: '도깨비 분신', motif: '귀신 무리를 거느린 비형랑 이야기', desc: '방울을 울려 분신을 만든다. 둘까지 두며 체력 80, 12초 동안 스스로 상대를 쫓아 등 뒤로 돌아간다. ←→를 함께 누르면 나오는 쪽을 고른다.', cd: 4.5, dmg: '스스로 13, 연격에 맞춰 10·10·18', range: '분신 곁 80, 깊이 ±18', dur: .44, anim: 'a',
    ev: [[.04, () => Sound.play('bell')], [.17, (f, G) => { const b = f.want === null && f.ctrl.x * f.face < 0; Sound.play('ghost'); spawnClone(f, G, b); G.strike(f, { x0: 0, x1: 76, dy: 18, z0: 0, z1: 90 }, { dmg: 16, kb: 110, stun: .3, stop: .04 }); f.want = null; }]],
  },
  s: {
    name: '도깨비 장난', motif: '하룻밤에 다리를 놓은 귀신 무리', desc: '누르면 싸움이 멈추고 명령 창이 열린다. 방향키로 고른다. → 공격(곧장 돌진), ← 방어(본체 앞을 막는다), ↑ 교란(맴돌다 앞뒤에서 벤다), ↓ 회수(돌아와 방울 파동). S를 한 번 더 누르면 지난 명령, Esc는 취소. 명령 중인 분신은 맞아도 멈추지 않는다. 분신이 없으면 도깨비가 튀어나와 발을 건다.', cd: 5, dmg: '교란 26씩, 공격 30씩, 회수 20씩, 도깨비 40', range: '분신의 위치부터, 깊이 ±20', dur: .4, anim: 's',
    ev: [[0, (f, G) => { Sound.play('chime'); const c = f.ctrl, d = c.x * f.face; f.mode = MODES[f.want] ? f.want : (d > 0 ? 'rush' : d < 0 ? 'guard' : c.y > 0 ? 'back' : 'lure'); f.want = null; }], [.16, (f, G) => { Sound.play('ghost'); prank(f, G, f.mode); if (f.mode === 'back' && clonesOf(f).length) f.cd.s = 2; }]],
  },
  d: {
    name: '형상 교체', motif: '여우로 모습을 바꾼 길달', desc: '본체와 분신의 자리를 바꾼다. 방향키 쪽 분신을 고르고, 안 누르면 상대 등 뒤의 분신과 바꾼다. 떠난 자리에서 불꽃이 터진다. 분신이 없으면 도깨비불과 바꿔 뒤로 물러난다.', cd: 3.5, dmg: '24', range: '떠난 자리 반경 52, 깊이 ±20', dur: .3, anim: 'd', inv: .3,
    ev: [[.1, (f, G) => {
      f._foe = G.foe(f); const c = pickClone(f), x = f.x, y = f.y; f.want = null; Sound.play('ghost'); G.ghost(f, '#dc2c4a', .35); fireBurst(G, x, y, 24); if (c) { f.x = c.x; f.y = c.y; c.x = x; c.y = y; c.vx = c.vy = 0; c.own = .5; if (c.state === 'hit') c.state = 'free'; fireBurst(G, f.x, f.y, 14); G.fx.word(f.x, scr(f, 112), '자리 바꿈', '#ffc8a4'); } else { f.x = clamp(f.x - f.face * 110, FLOOR.x0, FLOOR.x1); G.fx.add(.5, (g, k) => wispFire(g, x, y - 20 - k * 20, G.t, 1.6 * (1 - k)), { y }); }
      G.fx.ring(x, y, 'ember', 8, 56, .3); G.strikeAt(f, x - 52, x + 52, y, 20, 0, 100, { dmg: 24, kb: 130, stun: .36, stop: .06, out: x }); f.faceFoe(G.foe(f)); f.vx = 0;
    }]],
  },
  f: {
    name: '비형의 군단', motif: '밤마다 황천 언덕에 모인 귀신 무리', desc: '도깨비불이 켜지고, 0.5초 뒤 도깨비와 비형의 형상이 둥글게 에워싼다. 사방에서 차례로 덮친 뒤 한꺼번에 방망이를 내리친다. 원 밖으로 나가면 피할 수 있다.', dmg: '22×8 + 92', range: '둥근 자리: 좌우 198, 깊이 70', dur: 2.95, anim: 'f', cine: '#4a1030',
    zone: (f, G) => { const o = G.foe(f); return zoneOf(o.x, o.y, '원 밖으로 달아나세요', ZONE.oval(o.x, o.y, 198, 70)); },
    ev: [[1.05, (f, G) => {
      Sound.play('ghost'); Sound.play('bell'); G.fx.shake = 4; const o = f.zone, cx = () => G.cam + VW / 2, me = f._twin || (f._twin = [.14, .26].map(t => { const d = new Doll(f.char, f.doll.costume, 1.1, 260, 246, 124, 212); d.pose = { ...POSE0 }; samplePose(animKeys(f.char, 'z3'), t, d.pose); d.eye = 'yell'; d.settle(12).render(); return copyCanvas(d.canvas); }));
      /* 밤하늘과 도깨비불 */
      G.fx.add(1.95, (g, k) => { const a = clamp(k * 7) * clamp((1 - k) * 6), X = cx(); g.globalAlpha = .55 * a; g.fillStyle = '#0c0828'; g.fillRect(X - VW / 2, 0, VW, FLOOR.y0 - 4); g.globalAlpha = a; ellFill(g, X + 150, 84, 26, 26, '#fff0c8'); ellFill(g, X + 142, 78, 24, 24, '#141038'); for (let i = 0; i < 12; i++) wispFire(g, X - 290 + i * 53 + Math.sin(G.t * 2 + i) * 9, 150 + hash(i, 2) * 50 + Math.sin(G.t * 3 + i * 2) * 8, G.t + i, .9, a); g.globalAlpha = 1; }, { y: FLOOR.y0 - 30, back: 1 });
      for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + .3, twin = i % 3 === 0, t0 = .06 + i * .03, jump = .36 + i * .155; G.ents.push({ x: 0, y: o.y, z: 0, life: 1.95 - i * .02, owner: f, t: 0, upd() { const q = clamp((this.t - jump) / .16), r = q <= 0 || q >= 1 ? 1 : 1 - Math.sin(q * Math.PI) * .86, last = clamp((this.t - 1.5) / .12), R = r * (1 - last * .62); this.x = o.x + Math.cos(an + (q >= 1 ? .2 : 0)) * 162 * R; this.y = o.y + Math.sin(an) * 45 * R; this.z = Math.sin(q * Math.PI) * 26 + Math.sin(last * Math.PI) * 44; if (!this.on && this.t > t0) { this.on = 1; fireBurst(G, this.x, this.y, 8); } }, draw(g) { if (this.t < t0) return; const a = clamp((this.t - t0) * 7) * clamp(this.life * 5), s = this.x <= o.x ? 1 : -1, y = scr(this); g.globalAlpha = .3 * a; ellFill(g, this.x, this.y + 1, 20, 4, '#0c0618'); g.globalAlpha = 1; if (twin) { g.save(); g.translate(Math.round(this.x), Math.round(y)); g.scale(s, 1); g.globalAlpha = .8 * a; g.drawImage(tinted(me[(this.t > jump && this.t < jump + .2) || this.t > 1.56 ? 1 : 0], '#c8203c', .4), -124, -212); g.restore(); g.globalAlpha = 1; } else drawBeast(g, i & 1 ? 'dokkaebi' : 'dokkaebiB', this.t * 1.7 + i * .13, this.x, y, s, a); wispFire(g, this.x - s * 16, y - 62, this.t + i, .6, a); } }); }
    }],
      ...Array.from({ length: 8 }, (_, i) => [1.05 + .36 + i * .155 + .08, (f, G) => { const o = f.zone; Sound.play(i & 1 ? 'thud' : 'slash'); G.fx.shake = 2.6; const s = Math.cos(i / 9 * TAU + .3) > 0 ? -1 : 1; G.fx.impact(o.x, scr(o, 46), s, 1, 'ember'); G.ult(f, { dmg: 22, kb: 6, stun: .4, stop: .03, hit2: i & 1, face: s }); }]),
      [2.7, (f, G) => { const o = f.zone; Sound.play('big'); Sound.play('bell'); Sound.play('ghost'); G.fx.shake = 8; G.fx.crack(o.x, o.y, 58); fireBurst(G, o.x, o.y, 40); for (let i = 0; i < 3; i++) G.fx.ring(o.x, o.y, i & 1 ? 'blue' : 'ember', 10 + i * 8, 90 + i * 26, .5); for (let i = -2; i < 3; i++) G.fx.pillar(o.x + i * 24, o.y, 16, 190 - Math.abs(i) * 34, i & 1 ? 'blue' : 'ember', .55); G.ult(f, { dmg: 92, kb: 230, stun: .5, stop: .14, launch: 280, big: 1, face: f.face }); }]],
  },
  dash: { name: '귀영보', motif: '밤마다 월성을 넘나든 비형랑', desc: '그림자가 되어 짧고 빠르게 미끄러진다. 상대를 통과할 수 있고, 곁의 분신도 같은 쪽으로 함께 움직인다.', cd: 2.5 },
};
KIT.bihyeong = {
  hit: 'hit', snd: ['jade', 'bell', 'ghost'], beast: ['dokkaebi', 0], close: 1,
  reset(f) { f.mode = 'lure'; for (const p of f._pool || []) p.used = 0; },
  air(f, G) { const s = f.face; Sound.play('slash'); Sound.play('jade'); G.fx.slash(f.x + s * 20, scr(f, 42), s, { pal: 'ember', r: 54, a0: -120, a1: 110, th: .36, y: f.y + 1 }); G.strike(f, { x0: -14, x1: 78, dy: 19, z0: -90, z1: 80 }, { dmg: 28, kb: 100, stun: .4, stop: .07 }); for (const c of clonesOf(f)) c.cue(G, 0); },
  dash(f, G) { const s = Math.sign(f.dd[0]); G.fx.add(.4, (g, k) => { g.globalAlpha = .55 * (1 - k); ellFill(g, f.x - s * 20, f.y + 1, 46 * (1 - k * .4), 7, '#1a0a30'); g.globalAlpha = 1; wispFire(g, f.x - s * 34, f.y - 26, G.t, .9 * (1 - k)); }, { y: f.y - 2 }); for (const c of clonesOf(f)) if (c.state === 'free' && c.mode === 'chase' && Math.abs(c.x - f.x) < 120) { c.vx = f.dd[0] * .8; c.vy = f.dd[1] * .8; } },
  /* 명령 선택창: 분신이 없으면 열지 않고 도깨비를 부른다 */
  menu: { s: f => clonesOf(f).length ? { title: '분신 명령', def: Math.max(0, ['lure', 'rush', 'back', 'guard'].indexOf(f.mode)), L: [['lure', '맴돌다 앞뒤에서 벤다', '#c06af0'], ['rush', '곧장 돌진해 벤다', '#f0443c'], ['back', '돌아와 주변을 밀쳐 낸다', '#f0b03c'], ['guard', '본체 앞을 막아선다', '#4a90f0']].map(([v, text, col]) => ({ v, name: MODES[v], tag: '', text, col, icon: g => orderIcon(g, v, col) })) } : null },
  status(f) { const L = clonesOf(f); return L.length ? [`분신 ${L.length}`, ...new Set(L.map(c => MODES[c.mode]))] : ['분신 없음']; },
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    const L = clonesOf(f), shot = G.ents.some(e => e.owner === foe && e.vx && Math.abs(e.x - f.x) < 230 && Math.abs(e.y - f.y) < 26), behind = L.some(q => (q.x - foe.x) * (f.x - foe.x) < 0); if (L.length < 2 && f.cd.a <= 0 && dx > 60 && R() < .7) { f.want = ''; return c.press('a'); }
    if (f.cd.s <= 0) { if (L.length && shot && R() < .6) { f.want = 'guard'; return c.press('s'); } if (L.length && dx < 330 && R() < .4) { f.want = L.some(q => q.life < 1.6) && dx < 70 ? 'back' : R() < .55 ? 'lure' : 'rush'; return c.press('s'); } if (!L.length && line && dx > 40 && dx < 130 && R() < .3) { f.want = 'lure'; return c.press('s'); } }
    if (f.cd.d <= 0 && behind && (dx > 120 || foe.state === 'act' && dx < 100) && R() < .35) { f.want = 1; return c.press('d'); } if (dx < 78 && ady < 16) return c.press('z'); if (dx > 130 && f.cd.dash <= 0 && R() < .24) { c.x = to; c.y = 0; return c.press('dash'); }
  },
  link(f, c) { const L = clonesOf(f); if (L.length && f.cd.s <= 0) { f.want = Math.random() < .5 ? 'lure' : 'rush'; c.press('s'); } else if (L.length < 2 && f.cd.a <= 0) { f.want = ''; c.press('a'); } },   // CPU의 연계: 몰아붙이며 분신 협공
  icon: {
    z: ({ sl, pt }) => { sl(-110, 60); pt(.62, 6, 24, P => { P.F = frame(0, 0, -30); for (const [x, y] of [[17, -8], [17, 8], [26, -5], [26, 5], [30, 0]]) P.part(.5).limb(12, 0, x, y, 1, 1, ramp(GOLD)).disc(x, y, 4, ramp(GOLD)); }); },
    a: ({ g, pal }) => { for (const [x, a, c] of [[11, .5, pal[2]], [25, .5, pal[2]], [18, 1, '#1a1030']]) { g.globalAlpha = a; ellFill(g, x, 12, 5, 6, c); ellFill(g, x, 27, 8, 10, c); } g.globalAlpha = 1; g.fillStyle = '#ffe0a0'; g.fillRect(16, 11, 2, 2); g.fillRect(20, 11, 2, 2); },
    s: ({ g }) => beastIcon(g, 'dokkaebi'), d: ({ g, pal }) => { for (const [s, c] of [[1, pal[0]], [-1, pal[1]]]) { g.fillStyle = c; for (let i = 0; i < 20; i++) { const a = (i / 20 * 150 + 15) * RAD; g.fillRect(Math.round(18 + Math.cos(a) * 12) - 1, Math.round(18 - s * Math.sin(a) * 9) - 1, 3, 3); } for (let i = 0; i < 5; i++) g.fillRect(18 - s * 12 - 4 + i, 18 - s * (3 - i) + (s < 0 ? -4 + i * 0 : 0), 9 - i * 2, 1); } },
    f: ({ g }) => { g.imageSmoothingEnabled = false; for (const [x, y, k] of [[4, 2, .2], [18, 1, .2], [-2, 12, .24], [20, 12, .24], [6, 12, .26]]) { const b = beast(k > .25 ? 'dokkaebi' : 'dokkaebiB', .1); g.drawImage(b, x, y, b.width * k, b.height * k); } },
    dash: ({ g, pal }) => { ellFill(g, 18, 28, 14, 4, '#120824'); g.fillStyle = pal[1]; for (const [y, a, b] of [[10, 14, 31], [16, 6, 27], [22, 11, 32]]) g.fillRect(a, y, b - a, 2); drawFlame(g, 9, 26, 1, .8, ['#1a2a7a', '#3a6ae0', '#8ad0ff', '#f4ffff']); },
  },
};

/* 명령 아이콘: 겨루는 칼끝, 방패, 소용돌이, 방울 파동 */
function orderIcon(g, v, col) {
  g.fillStyle = '#170d2c'; g.fillRect(0, 0, 36, 36); const body = (x, y, c) => { ellFill(g, x, y - 7, 3, 3, c); ellFill(g, x, y + 2, 4, 6, c); }, px = (c, L) => { g.fillStyle = c; for (const [x, y, w, h] of L) g.fillRect(x, y, w, h); };
  if (v === 'rush') { body(9, 19, col); px('#ffe0b0', [[15, 17, 12, 4]]); for (let i = 0; i < 7; i++) g.fillRect(26 + i, 12 + i, 1, 14 - i * 2); px(col, [[2, 12, 4, 1], [1, 18, 3, 1], [2, 24, 4, 1]]); }
  else if (v === 'guard') { body(9, 19, '#fff0c8'); for (let y = 0; y < 22; y++) { const w = y < 12 ? 8 : Math.max(0, 8 - (y - 12) * .8); g.fillStyle = col; g.fillRect(Math.round(24 - w), 7 + y, Math.round(w * 2), 1); g.fillStyle = '#d8ecff'; if (w > 3) g.fillRect(Math.round(24 - w + 2), 7 + y, 2, 1); } }
  else if (v === 'lure') { body(18, 19, '#fff0c8'); ellRing(g, 18, 19, 14, 11, col, 2, 9, .4); body(5, 21, col); body(31, 17, col); }
  else { body(18, 19, '#fff0c8'); ellRing(g, 18, 19, 9, 9, '#ffe07a', 1); ellRing(g, 18, 19, 13, 13, col, 2); ellRing(g, 18, 19, 17, 17, col, 1, 12, .2); }
}

/* ---------- 역사 기록: [설화, 게임의 해석] ---------- */
HISTORY.bihyeong = {
  z: ['『신증동국여지승람』은 경주 왕가수에서 목랑, 곧 두두리에게 제사를 지냈고 비형랑 뒤로 이 믿음이 이어졌다고 전한다.', '의식용 방울은 신앙의 분위기를 빌린 창작 무구다.'],
  a: ['『삼국유사』에 따르면 비형은 죽은 진지왕의 혼령과 도화녀 사이에서 태어났고, 밤마다 귀신 무리와 어울렸다.', '분신은 이 이야기에서 떠올린 창작이다. 비형이 분신을 만들어 싸웠다는 기록은 없다.'],
  s: ['진평왕의 명을 받은 비형이 귀신 무리를 부려 하룻밤 사이에 다리를 놓았고, 사람들이 그 다리를 귀교라 불렀다고 한다.', '한꺼번에 일하던 무리의 손발을 분신에게 내리는 명령으로 바꿨다.'],
  d: ['비형이 추천한 길달은 나랏일을 돕다가 어느 날 여우로 변해 달아났고, 비형이 귀신을 시켜 잡아 죽였다고 전한다.', '모습을 바꾼 길달에서 본체와 분신이 자리를 바꾸는 기술을 떠올렸다.'],
  f: ['비형은 밤마다 월성을 넘어 황천 언덕에서 귀신 무리와 놀았다고 한다. 뒷날 이들은 도깨비로도 풀이된다.', '도깨비와 비형의 형상이 함께 에워싼다. 뿔 없는 한국 도깨비로 그렸다.'],
  dash: ['열다섯에 집사 벼슬을 받은 비형은 밤이면 대궐을 빠져나갔다고 한다.', '그림자처럼 상대를 스쳐 지나간다.'],
};
EMB.bihyeong = ['#5a1430', 'sun'];