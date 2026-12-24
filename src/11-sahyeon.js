'use strict';
/* =====================================================================
   벼리 (고구려, 산성의 기관사). 안쪽 이름(키)은 예전 그대로 sahyeon을 쓴다.
   지뢰와 나무 솔개를 깔아 길목을 틀어쥐는 설치 전문 무장.
   인물과 기술은 창작이다. 삼국시대에는 화약이 없었다.
   ===================================================================== */
const BY = {
  max: 5, life: 20, arm: .4, fly: .28, rx: 22, ry: 12, fuse: .13, R: 50, RY: 22, chain: 86, chainY: 40, link: .12, dmg: 38, wild: 22, wildN: 9, wildLife: 12,   // 지뢰
  kite: { life: 14, hp: 64, hi: 66, wait: [2.2, 3], rx: 98, ry: 36, lock: .38, hold: .14, load: 1.9, dmg: 46, reach: 250 },                                      // 나무 솔개
  toss: [180, 50], rush: { v: 420, t: [.05, .23] },   // 지뢰를 던질 수 있는 거리(좌우, 깊이), 도화선의 돌진
  hook: { len: 212, v: 900, dmg: 26, to: 56, pull: 760 }, puff: { r: 68, dmg: 22 },
  wave: { rx: 50, ry: 13, gap: 132, rows: [246, 275, 304] },
};
const MURK = ['#3c1c10', '#7a4222', '#b87038', '#e4a45c', '#ffe0a4'], COPP = ['#4a1c10', '#8e3e1c', '#cc6c30', '#f4a45c', '#ffe4b4'], WORK = ['#0e2238', '#1c426a', '#2f6c9c', '#5fa0c8', '#c0e4f4'], LETH = ['#2c160e', '#59301a', '#8c5228', '#bc7e44', '#ecc080'], FERR = ['#14161e', '#2c303e', '#4e5568', '#8890a4', '#dfe6f2'], EMBER = ['#6a1c0c', '#b8401a', '#f07c2c', '#ffbc54', '#fff2b8'];
const NAVY = ['#0c1230', '#18224e', '#26367a', '#4a64ac', '#9cb8ec'], SILV = ['#2c3048', '#5e6684', '#98a2c0', '#d2daee', '#ffffff'], BLOOD = ['#2c0812', '#561020', '#861c30', '#b84450', '#f0a090'], COAL = ['#0c0a18', '#181628', '#28263e', '#46445e', '#8a88a8'];

/* ---------- 여러 파일이 함께 쓰는 그림 도구 ---------- */
const fframe = (F, x, y, a) => { const [u, v] = fpt(F, x, y); return frame(u, v, F.a + a); };
const curl = (P, x, y, k, c, m = 1) => { P.rope([[x, y], [x + 3 * k * m, y - 3 * k], [x + 6 * k * m, y - 1.5 * k], [x + 5 * k * m, y + 1.2 * k], [x + 3 * k * m, y + .2 * k]], .7 * k, .6 * k, c); P.rope([[x, y], [x - 4 * k * m, y + 1.4 * k]], .7 * k, .4 * k, c); };   // 구름무늬
function drawBeast(g, name, t, x, y, face, a = 1, tint) { let b = beast(name, t); const ox = b.ox, oy = b.oy; if (tint) b = tinted(b, tint, .7); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face, 1); g.globalAlpha = a; g.drawImage(b, -ox, -oy); g.restore(); g.globalAlpha = 1; }
/* 기술 아이콘: 얼굴이 보이도록 [배율, 가운데로 올 x, y] */
const ICON_AT = { dokkaebi: [.62, 0, -40], solgae: [.62, 3, -2] };
function beastIcon(g, n) { const b = beast(n, .1), [k, x, y] = ICON_AT[n]; g.save(); g.beginPath(); g.rect(1, 1, 34, 34); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(b, 18 - (b.ox + x) * k, 18 - (b.oy + y) * k, b.width * k, b.height * k); g.restore(); }
const topMural = ({ main, trim, inner, cloud, cuff, plate }) => ({
  layers: {
    armFar(P, R) { armPlain(P, R, 1, main, cuff, R.B.m ? 1.02 : .88); }, armNear(P, R) { armPlain(P, R, 0, main, cuff, R.B.m ? 1.02 : .88); },
    torso(P, R) {
      const t = R.B.tl, c = ramp(cloud); P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl); P.decal(() => { curl(P, -5.4, -13, 1, c); curl(P, 4.4, -9, .9, c, -1); if (P.s > 1.6) curl(P, 6.6, -21, .7, c); }); collar(P, R, trim, inner);
      if (plate) { P.part(.6).blob([-6.4, -t + 8, -5, -t + 3.4, 5.4, -t + 3, 8, -t + 8, 6, -t + 14, 1, -t + 16.4, -5, -t + 14], ramp(plate), (x, y) => .66 - (y + t - 9) * .035 + x * .02); P.decal(() => { P.disc(1, -t + 9, 3.2, ramp(trim)); P.disc(1, -t + 9, 1.7, ramp(plate), .3); }); }
    },
    belt(P, R) { P.F = R.T; const m = R.B.m ? 1 : .78; P.part(.6).poly([-9.6 * m, -4.6, 9.6 * m, -5.6, 9.8 * m, -.4, -9.8 * m, .6], ramp(COAL)); P.decal(() => { for (let x = -8; x < 10; x += 4.4) P.poly([x * m, -4.4, (x + 2.8) * m, -4.6, (x + 2.8) * m, -.8, x * m, -.6], ramp(SILV), .7); }); P.part(.5).disc(2, -2.6, 3, ramp(SILV)); P.decal(() => P.disc(2, -2.6, 1.4, ramp(trim))); },
  },
});

/* ---------- 나무 솔개(기관연)의 그림 ---------- */
function drawKite(P, ph, o) {
  const w = ramp(o.wood), c = ramp(o.cloth), m = ramp(o.metal), e = ramp(o.eye), up = Math.sin(ph) * 9;
  /* 날개: 나무 살에 천을 이어 붙였다 */
  const wing = (s, far) => {
    const X = far ? 6 : 1, tip = [X - 15 + (far ? 8 : 0), -40 - up * s], n = 5, L = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(X + 9, tip[0] + 3, u) - Math.sin(u * 2.4) * 2, lerp(-8, tip[1], u)]; });
    P.shift = far ? -.2 : 0; for (let i = 0; i < n; i++) { const [a, b] = [L[i], L[i + 1]], d = 21 + i * 2.4; P.part(.5).poly([a[0], a[1], b[0], b[1], b[0] - d + 3, b[1] + 9 - i, a[0] - d, a[1] + 8 - i], c, (x, y) => .66 - i * .05 + (x - a[0]) * .01); P.part(.35).limb(a[0], a[1], a[0] - d + 1, a[1] + 7.4 - i, 1.2, .8, w); }
    P.part(.45); for (let i = 0; i < n; i++) P.limb(...L[i], ...L[i + 1], 2.5 - i * .24, 2.3 - i * .24, w); P.part(.3).disc(...L[2], 1.8, m); P.shift = 0;
  };
  wing(1, 1); for (const [y, l] of [[-9, 27], [-2, 31], [5, 26]]) { P.part(.45).poly([-16, -4, -16 - l, y - 3, -18 - l, y + 1, -15 - l, y + 4, -16, 2], c, .5 + (y + 9) * .02); P.part(.3).limb(-14, -1, -14 - l, y, 1.1, .8, w); }
  P.part(.55).blob([-20, -3, -10, -9, 6, -11, 17, -8, 20, -2, 14, 5, -2, 7, -16, 4], w, (x, y) => .68 - (y + 2) * .045); P.decal(() => { for (const x of [-10, -2, 6]) P.seg(x, -9, x - 1, 6, w[1]); });
  P.part(.55).blob([13, -9, 17, -16, 25, -17, 31, -11, 29, -5, 20, -2, 14, -3], w, (x, y) => .74 - (y + 10) * .04); P.part(.5).poly([27, -15, 34, -13, 38, -8, 37, -2, 33.6, -6, 27, -6], m, .8); P.decal(() => { P.poly([20, -17, 30, -14, 29, -12.6, 20, -14.6], w[0]); }); P.part(.35).disc(24.4, -11.4, 3, m).disc(24.6, -11.4, 1.8, e, .2);
  P.part(.5).limb(-8, 9, 19, 8, 2.5, 2.2, m).limb(13, 2, 11, 15, 1.4, 1.4, w); P.part(.4).seg(19, 8, 29, 7.6, m[4], 2).poly([28, 5, 35, 7.6, 28, 10], m, .9);   // 배 밑의 작은 쇠뇌
  wing(1, 0); P.part(.45).disc(5, -7, 4.6, m); P.part(.3); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + ph * .5; P.disc(5 + Math.cos(a) * 5, -7 + Math.sin(a) * 5, 1.2, m, .1); } P.part(.3).disc(5, -7, 1.7, e);
}
const KITEC = { wood: MURK, cloth: WORK, metal: COPP, eye: EMBER };
Object.assign(BEASTS, {
  solgae: [104, 88, .72, 60, 60, (P, f) => drawKite(P, f, KITEC)],
  solgaeB: [220, 160, 2, 118, 112, (P, f) => drawKite(P, f * .5, KITEC)],
});

/* ---------- 마름쇠 지뢰 ---------- */
const mineSpr = k => paintSprite('by.mine' + k, 46, 38, 1.3, 23, 27, P => {
  const r = ramp(k & 2 ? COPP : ['#262a38', '#4a5268', '#7c86a0', '#b8c2d6', '#ffffff']), t = ramp(k & 2 ? FERR : COPP); P.part(.4).poly([-13, 0, -7, -5, -5, 1], r, .7).poly([13, 0, 7, -5, 5, 1], r, .4);
  P.part(.55).blob([-10, 1, -8.6, -5, -4, -8.4, 4, -8.4, 8.6, -5, 10, 1, 5, 4, -5, 4], r, (x, y) => .66 - x * .025 - (y + 3) * .035); P.part(.4).poly([-9.6, -1.6, 0, .4, 9.6, -1.6, 9.8, .8, 0, 3, -9.8, .8], t, x => .72 - x * .02);
  P.part(.4).poly([-6.6, -6, -7.4, -13, -3, -7.6], r, .85).poly([6.6, -6, 7.4, -13, 3, -7.6], r, .5).poly([-2, -8, 0, -15, 2, -8], r, .75); P.part(.3).disc(0, -5, 2.7, t).disc(0, -5, 1.7, ramp(k & 1 ? EMBER : COAL), k & 1 ? .3 : 0);
}, C('#0e0a14'));
/* 터질 때 튀는 쇳조각과 불꽃 */
function boomFx(G, x, y, k = 1, big = 0) {
  G.fx.crack(x, y, 24 * k); G.fx.smoke(x, y, Math.round(8 * k), '#6a5a58', { w: 50 * k, s: 9 }); G.fx.burst(x, y - 8, Math.round(20 * k), 'ember', 260, { up: 170, w: 26 * k }); G.fx.ring(x, y, 'ember', 8, 54 * k, .24); G.fx.shake = Math.max(G.fx.shake, big ? 7 : 4);
  const L = Array.from({ length: Math.round(7 * k) }, (_, i) => [(i / 6 - .5) * 220 + (Math.random() - .5) * 80, 150 + Math.random() * 130, Math.random() * TAU]), T = .5;
  G.fx.add(T, (g, u) => {
    const t = u * T, a = clamp(1 - u * 2.6), r = 34 * k * EASE.out(clamp(u * 5)); if (a > 0) { g.globalAlpha = a; ellFill(g, x, y - 10 * k, r, r * .72, EMBER[1]); ellFill(g, x, y - 13 * k, r * .78, r * .6, EMBER[2]); ellFill(g, x, y - 15 * k, r * .54, r * .44, EMBER[3]); ellFill(g, x, y - 15 * k, r * .3, r * .26, EMBER[4]); g.globalAlpha = 1; glow(g, x, y - 14, 80 * k, '#ff8a3a', a * .8); }
    for (const [vx, vz, q] of L) { const X = x + vx * t, Z = 8 + vz * t - 520 * t * t; if (Z < 0 || u < .12) continue; g.save(); g.translate(Math.round(X), Math.round(y - Z)); g.rotate(q + t * 16); g.fillStyle = FERR[1]; g.fillRect(-4, -1, 8, 3); g.fillRect(-1, -4, 3, 8); g.fillStyle = FERR[4]; g.fillRect(-3, -1, 6, 1); g.restore(); }
  }, { y: y + 1 });
}
const mineList = f => (f.mines = f.mines.filter(m => m.life > 0 && !m.gone)), onMine = (m, q, kx = 1, ky = 1) => ((q.x - m.x) / kx) ** 2 + ((q.y - m.y) / ky) ** 2 < 1;
class Mine {
  constructor(f, x, y, wild) { this.owner = this.f = f; this.sx = f.x + f.face * 14; this.sy = f.y; this.tx = clamp(x, FLOOR.x0 + 4, FLOOR.x1 - 4); this.ty = clamp(y, FLOOR.y0, FLOOR.y1); this.x = this.sx; this.y = this.sy; this.z = .5; this.h = 40; this.t = 0; this.wild = wild; this.life = wild ? BY.wildLife + Math.random() * 1.5 : BY.life; this.fuse = -1; this.slide = 0; this.notice = null; this.set = 0; }
  get armed() { return this.set && this.t > BY.fly + BY.arm; }
  light(t) { if (this.fuse < 0 && this.life > 0) this.fuse = t; }
  upd(dt, G) {
    const f = this.f; if (!this.set) { const u = clamp(this.t / BY.fly); this.x = lerp(this.sx, this.tx, u); this.y = lerp(this.sy, this.ty, u); this.h = lerp(this.wild ? 210 : 40, 0, this.wild ? u * u : u) + (this.wild ? 0 : Math.sin(u * Math.PI) * 34); if (u < 1) return; this.set = 1; this.h = 0; Sound.play('equip'); G.fx.smoke(this.x, this.y, 3, '#b8a8a4', { w: 20, s: 5 }); }
    if (this.slide) { this.x = clamp(this.x + this.slide * dt, FLOOR.x0 + 4, FLOOR.x1 - 4); this.slide *= Math.exp(-dt * 5); if (Math.random() < .5) G.fx.burst(this.x, this.y - 2, 1, 'gold', 60, { up: 30, life: .25 }); if (Math.abs(this.slide) < 24) this.slide = 0; }
    if (this.fuse >= 0) { if ((this.fuse -= dt) < 0) this.boom(G); return; } if (!this.armed || G.phase !== 'fight') return;
    const o = G.foe(f), hit = q => q.z < 20 && Math.abs(q.x - this.x) < BY.rx + BODY[q.char].hw && Math.abs(q.y - this.y) < BY.ry + (q.deep || 0); if (G.boss && o.inv > 0) return;
    if (hit(o) && !['ko', 'down', 'getup', 'held', 'stick'].includes(o.state)) { this.fuse = BY.fuse; Sound.play('warn', 1.6); }
  }
  /* 터지면 가까이 있는 제 지뢰도 차례로 터진다 */
  boom(G) {
    const f = this.f, { x, y } = this; this.life = 0; this.gone = 1; Sound.play('wall', 1.15); Sound.play('heavy'); boomFx(G, x, y, this.wild ? .8 : 1); for (const m of mineList(f)) if (m.set && onMine(this, m, BY.chain, BY.chainY)) m.light(BY.link + Math.random() * .03);
    G.strikeAt(f, x - BY.R, x + BY.R, y, BY.RY, 0, 74, { dmg: this.wild ? BY.wild : BY.dmg, kb: 78, launch: 190, stun: .4, stop: .07, big: 1, ground: 1, out: x });
  }
  draw(g) {
    const x = Math.round(this.x), y = Math.round(this.y - this.h), on = this.armed, hot = this.fuse >= 0, bl = hot || on && (this.t * (this.life < 3 ? 9 : 2.6)) % 1 < .35, old = !hot && this.life < 2.5 && (this.t * 10 | 0) & 1; g.globalAlpha = .3; ellFill(g, x, this.y + 2, 12, 4, '#0c0618'); g.globalAlpha = 1;
    if (on) { g.globalAlpha = hot ? .95 : .6; ellRing(g, x, this.y, BY.rx + 11, BY.ry, this.f.side ? '#ff6a4c' : '#7cc8f0', 1, hot ? 0 : 12, this.t * .3); g.globalAlpha = 1; } g.globalAlpha = old ? .45 : 1; const s = mineSpr((bl ? 1 : 0) + (this.wild ? 2 : 0)); g.drawImage(s, x - s.ox, y - s.oy); g.globalAlpha = 1; if (bl) glow(g, x, y - 5, hot ? 34 : 15, '#ff8a3a', .8);
  }
}
function layMine(f, G, x, y, wild) { const L = mineList(f); if (!wild) { const own = L.filter(m => !m.wild); if (own.length >= BY.max) { const m = own[0]; m.life = 0; m.gone = 1; G.fx.smoke(m.x, m.y, 5, '#8a8088', { w: 20 }); } } const m = new Mine(f, x, y, wild); f.mines.push(m); G.ents.push(m); return m; }
/* 바퀴로 제 지뢰를 치면 앞으로 밀려난다 */
function nudge(f, G, a, b, v) { for (const m of mineList(f)) { const d = (m.x - f.x) * f.face; if (m.set && m.fuse < 0 && !m.slide && d > a && d < b && Math.abs(m.y - f.y) < 18) { m.slide = f.face * v; Sound.play('cut', 1.3); G.fx.sparks(m.x, m.y - 6, 6, 'gold', 240, f.face); } } }
/* 상대 CPU는 알아챈 지뢰를 돌아서 간다. 못 알아채면 밟는다 */
function steerMines(cpu, G, foe) {
  const f = cpu.f, c = f.ctrl; if (f.state !== 'free' || !c.x && !c.y) return; for (const m of foe.mines) {
    if (!m.set || m.life <= 0) continue; if (m.notice === null) m.notice = Math.random() < [.3, .55, .8][cpu.lv]; if (!m.notice) continue; const dx = m.x - f.x, dy = m.y - f.y, rx = BY.rx + BODY[f.char].hw + 10; if (Math.abs(dx) > rx + 34 || Math.abs(dy) > BY.ry + 7) continue;
    if (Math.abs(dx) < rx - 6 && Math.abs(dy) < BY.ry + 1) continue; if (c.x && Math.sign(dx) === c.x) { let s = dy > 0 ? -1 : 1; if (s > 0 ? m.y + BY.ry + 9 > FLOOR.y1 : m.y - BY.ry - 9 < FLOOR.y0) s = -s; c.y = s; if (Math.abs(dx) < rx + 6) c.x = 0; } else if (c.y && Math.sign(dy) === c.y && Math.abs(dx) < rx) c.y = 0;
  }
}

/* ---------- 나무 솔개: 이리저리 날아다니며 가까이 온 상대를 저절로 쏜다 ---------- */
class Kite {
  constructor(f) { const K = BY.kite; this.f = f; this.char = f.char; this.x = f.x + f.face * 20; this.y = f.y; this.z = 40; this.vz = 0; this.vx = this.vy = 0; this.face = f.face; this.hp = K.hp; this.life = K.life; this.t = 0; this.next = 0; this.load = .7; this.flash = 0; this.lock = null; this.goal = [this.x, this.y]; }
  /* 다음 자리를 무작위로 고른다. 절반은 상대 둘레, 절반은 화면 안 아무 데나 */
  roam(G) { const K = BY.kite, o = G.foe(this.f), n = Math.random() < .6; this.next = lerp(...K.wait, Math.random()); this.goal = [clamp(n ? o.x + (Math.random() - .5) * 230 : G.cam + 50 + Math.random() * (VW - 100), FLOOR.x0 + 10, FLOOR.x1 - 10), clamp(n ? o.y + (Math.random() - .5) * 56 : lerp(FLOOR.y0, FLOOR.y1, Math.random()), FLOOR.y0 + 4, FLOOR.y1 - 4)]; Sound.play('silk'); }
  aimAt(G, force) { const o = G.foe(this.f); if (this.lock || o.state === 'ko') return false; if (force && (Math.abs(o.x - this.x) > BY.kite.reach || this.load > 1.6)) return false; this.lock = { t: 0, x: o.x, y: o.y, z: o.z }; this.danger = 1; Sound.play('draw'); Sound.play('warn', 1.3); return true; }
  update(dt, G) {
    const K = BY.kite, o = G.foe(this.f); this.t += dt; this.life -= dt; this.flash = Math.max(0, this.flash - dt); this.load -= dt; if (this.life <= 0) return this.leave(G, 0); if ((this.next -= dt) <= 0 && !this.lock && G.phase === 'fight') this.roam(G);
    const [gx, gy] = this.goal, dx = gx - this.x, dy = gy - this.y, k = 1 - Math.exp(-dt * 5), q = this.lock ? .1 : 1; this.vx = lerp(this.vx, clamp(dx * 3.2, -330, 330) * q, k); this.vy = lerp(this.vy, clamp(dy * 3.2, -150, 150) * q, k); this.x += this.vx * dt; this.y += this.vy * dt; this.z = lerp(this.z, K.hi + Math.sin(this.t * 3) * 4, k); this.face = this.lock ? (this.lock.x >= this.x ? 1 : -1) : Math.abs(this.vx) > 40 ? Math.sign(this.vx) : o.x >= this.x ? 1 : -1;
    if (this.lock) { const L = this.lock; L.t += dt; if (L.t < K.lock - K.hold) { L.x = o.x; L.y = o.y; L.z = o.z; } if (L.t >= K.lock) this.fire(G); return; }
    if (this.load <= 0 && G.phase === 'fight' && !['down', 'getup', 'ko'].includes(o.state) && !(G.boss && o.inv > 0) && ((o.x - this.x) / (K.rx + BODY[o.char].hw)) ** 2 + ((o.y - this.y) / K.ry) ** 2 < 1) this.aimAt(G);
  }
  fire(G) {
    const K = BY.kite, L = this.lock, f = this.f, s = L.x >= this.x ? 1 : -1, x0 = this.x + s * 16, y0 = scr(this, 0), y1 = L.y - Math.min(L.z, 60) - 26; this.lock = null; this.danger = 0; this.load = K.load; this.vx = -s * 220; Sound.play('arrow'); Sound.play('thud'); G.fx.impact(L.x, y1, s, 1, 'ember'); G.fx.crack(L.x, L.y, 16);
    G.fx.add(.22, (g, u) => { const n = 26, a = clamp(1.6 - u * 1.6); g.globalAlpha = a; for (let i = 0; i < n; i++) { const v = i / n; if (v < u * 1.2 - .4) continue; const x = lerp(x0, L.x, v), y = lerp(y0, y1, v); g.fillStyle = v > .7 ? EMBER[4] : EMBER[3]; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 8, 3); g.fillStyle = EMBER[2]; g.fillRect(Math.round(x) - 2, Math.round(y) + 2, 8, 1); } g.globalAlpha = 1; }, { y: 9999 });
    G.strikeAt(f, L.x - 20, L.x + 20, L.y, 13, 0, 90, { dmg: K.dmg, kb: 170, launch: 150, stun: .42, stop: .09, big: 1, ground: 1, face: s });
  }
  hurt(G, d) { if (this.dead || this.t < .25) return false; this.hp -= Math.round(d.dmg); this.flash = .07; G.fx.number(this.x, scr(this, 34), Math.round(d.dmg), '#cfe8ff', 0); G.fx.impact(this.x, scr(this), d.face || 1, 0, 'gold'); Sound.play('thud'); this.vx += (d.face || 1) * 160; if (this.hp <= 0) this.leave(G, 1); return true; }
  leave(G, broke) { if (this.dead) return; this.dead = 1; if (this.f.kite === this) this.f.kite = null; Sound.play(broke ? 'wall' : 'back'); G.fx.smoke(this.x, scr(this), 8, '#b0987c', { w: 40, h: 20 }); G.fx.burst(this.x, scr(this), broke ? 22 : 8, 'gold', 170, { up: 60, w: 30 }); if (broke) G.fx.word(this.x, scr(this, 40), '솔개 부서짐', '#ffc890'); }
  draw(g, G) {
    const K = BY.kite, x = Math.round(this.x), y = Math.round(scr(this)), a = clamp(this.t * 6) * (this.life < 2 && (this.t * 10 | 0) & 1 ? .55 : 1), mine = !this.f.side, c = mine ? '#7cc8f0' : '#ff6a4c'; g.globalAlpha = .28; ellFill(g, x, this.y + 1, 20, 5, '#0c0618');
    g.globalAlpha = (this.load > 0 ? .25 : .62) * a; ellRing(g, x, this.y, K.rx, K.ry, c, 1, 22, this.t * .4); g.globalAlpha = 1;
    if (this.lock) { const L = this.lock, u = clamp(L.t / K.lock), Y = L.y - Math.min(L.z, 60) - 26; g.globalAlpha = .4 + u * .5; for (let i = 0; i < 24; i++) if ((i + (this.t * 30 | 0)) % 3) { g.fillStyle = '#ff5a3c'; g.fillRect(Math.round(lerp(x + this.face * 16, L.x, i / 24)), Math.round(lerp(y + 5, Y, i / 24)), 4, 1); } ellRing(g, L.x, Y, 24 - u * 12, 24 - u * 12, '#ff5a3c', 2, 8, this.t * 3); g.globalAlpha = 1; }
    drawBeast(g, 'solgae', this.t * (Math.abs(this.vx) > 60 ? 2 : 1), x, y, this.face, a, this.flash > 0 ? '#ffffff' : null); if (this.load <= 0) glow(g, x + this.face * 17, y - 8, 12, '#ffb44a', .8); const w = 26; g.fillStyle = '#120c1e'; g.fillRect(x - w / 2 - 1, y - 45, w + 2, 4); g.fillStyle = c; g.fillRect(x - w / 2, y - 44, Math.round(w * clamp(this.hp / K.hp)), 2);
  }
}

/* ---------- 의상 ---------- */
/* 벼리의 머리: bob 뻗친 단발, knot 연장을 꽂은 쪽, braid 굵은 땋은 머리 */
const hairChop = ({ r, band, kind = 'bob' }) => ({
  chains: { h0: { at: R => fpt(R.H, -8, -10), n: 3, len: 3.6, rest: 128, curl: -14, st: .22 }, h1: { at: R => fpt(R.H, -5, -5), n: 3, len: 3.4, rest: 112, curl: -16, st: .22 }, br: { at: R => fpt(R.H, -6, -5), n: 7, len: 4.6, rest: 96, st: .1, light: .9 } },
  layers: {
    hairBack(P, R) { P.F = null; P.part(.5).rope(down(R, 'h0'), 5.6, 1, r, -.06).rope(down(R, 'h1'), 5, 1, r, -.02); if (kind === 'braid') { const p = down(R, 'br'); p.forEach((q, i) => P.part(.45).disc(...q, 4.4 - i * .35, r, i & 1 ? .06 : -.06)); P.part(.4).disc(...p[p.length - 1], 2.6, ramp(band)); } P.F = R.H; if (kind === 'bob') { P.part(.5).blob([-10.6, -19, -14, -10, -16.4, -1, -10, -3, -8, .6, -3, -1.4, -1, -12], r, .4); P.part(.5).poly([8, -14, 14, -10, 15.4, -3, 10.4, -5], r, .34); } },
    hairFront(P, R) {
      hairCap(P, R, r, [[-3.6, -19, 3, -21, -.4, -12.4], [1, -21, 7, -20.8, 3.4, -13.6], [5, -21, 11.6, -18, 8.4, -13], [9.4, -19, 12.8, -14, 11.6, -7.6], [-8, -17, -2, -18, -4, -6, -7.4, -2.4]]); P.F = R.H; P.part(.4).poly([-3, -24, -6, -31, 1, -25.4], r, .64).poly([1, -25, 3.4, -30, 5, -24.4], r, .5);
      if (kind === 'knot') { P.part(.5).disc(-5, -26, 5.4, r, .02); P.part(.4).seg(-13, -31, 3, -23, ramp(MURK)[3], 2).seg(-12, -22, 2, -31, ramp(FERR)[4], 1); P.part(.4).poly([-9.4, -24, -1.6, -25, -1.4, -22.6, -8.8, -21.2], ramp(band)); }
    },
  },
});
/* 이마에 질끈 두른 끈. 귀 뒤에 송곳을 꽂았다 */
const crownTie = (c, tool = FERR) => ({
  chains: { tk: { at: R => fpt(R.H, -9.6, -15), n: 4, len: 4, rest: 150, curl: -5, st: .08, light: 1.3 }, tl: { at: R => fpt(R.H, -9.6, -14), n: 4, len: 3.6, rest: 120, curl: -3, st: .08, light: 1.3 } },
  layers: { hairBack(P, R) { P.F = null; P.part(.4).rope(down(R, 'tk'), 1.6, 2.2, ramp(c)); P.part(.4).rope(down(R, 'tl'), 1.6, 2, ramp(c), -.08); }, crown(P, R) { P.F = R.H; P.part(.45).seg(-9, -10, 2, -23.6, ramp(tool)[3], 2).limb(-9.4, -9.4, -6, -13.6, 1.7, 1.5, ramp(MURK)); P.part(.5).poly([-10, -17.6, 0, -21, 11.6, -18.4, 11.6, -14.6, 0, -16.8, -9.8, -13.4], ramp(c), (x, y) => .6 + x * .02 - (y + 17) * .05); P.decal(() => { for (const x of [-6, 0, 6]) P.dot(x, -18.6 + Math.abs(x) * .14, 1, 1, ramp(c)[4]); }); } },
});
const crownHood = (c, trim) => ({ layers: { hairBack(P, R) { P.F = R.H; P.part(.5).blob([-9, -20, -15, -12, -17, -3, -11, -5, -8, -10], ramp(c), .4); }, crown(P, R) { P.F = R.H; const r = ramp(c); P.part(.6).blob([-10.6, -14, -10.6, -22, -4, -28.6, 4, -29, 10.6, -23.6, 12.4, -16.4, 5, -18.6, -3, -18], r, (x, y) => .66 - (y + 22) * .03 + x * .012); P.decal(() => { P.seg(-6, -26, -8, -17, r[1]); P.seg(2, -28.6, 2, -19, r[1]); }); P.part(.5).poly([-10.8, -17, 0, -20.4, 12.6, -17.6, 12.4, -14.6, 0, -17, -10.6, -13.6], ramp(trim)); } } });
/* 저고리 위에 두른 가죽 앞치마 */
const topSmith = ({ main, apron, trim, cuff, inner = '#f1e2c4', strap }) => ({
  layers: {
    armFar(P, R) { armPlain(P, R, 1, main, cuff, 1); }, armNear(P, R) { armPlain(P, R, 0, main, cuff, 1); },
    torso(P, R) { const t = R.B.tl, a = ramp(apron), q = ramp(trim); P.F = R.T; P.part(.6).sheet(TL(R.B), TR(R.B), ramp(main), cyl); collar(P, R, trim, inner); P.part(.55).blob([-4.6, -t + 10, 6.4, -t + 9.4, 7.4, -9, 7.4, 2, -6, 3, -6.2, -9], a, (x, y) => .68 - (y + 12) * .012 + x * .01); P.decal(() => { P.seg(-4.6, -t + 10.6, 6.4, -t + 10, a[4]); for (const [x, y] of [[-3.6, -t + 12], [5.4, -t + 11.4], [-4.6, -3], [6, -3.6]]) P.dot(x, y, 1, 1, q[4]); P.poly([-1.6, -9.6, 4.4, -10, 4.4, -5, -1.4, -4.6], a, .3); }); P.part(.45).poly([-6.4, -t, -4.4, -t - .6, -2, -t + 11, -4.2, -t + 11.4], a, .5).poly([5.4, -t - .6, 7, -t, 6.6, -t + 10.6, 4.6, -t + 10.4], a, .72); },
    belt(P, R) { P.F = R.T; P.part(.6).poly([-7.8, -4.6, 7.8, -5.4, 8, -.6, -8, .4], ramp(strap || LETH)); P.part(.5).poly([-1.6, -6, 3.6, -6.2, 3.8, .2, -1.4, .4], q0(trim)); P.part(.45).limb(-6, -2, -7.4, 6, 1.5, 1.3, ramp(MURK)).poly([-10, 5, -5, 4.4, -4.6, 8, -9.8, 8.6], ramp(FERR), .7); P.part(.45).poly([4.6, -2, 9, -2.4, 9.4, 5, 5, 5.4], ramp(strap || LETH), .6); },
  },
});
const q0 = c => ramp(c);
/* 어깨에 멘 밧줄 타래 */
const shoulderCoil = (c, tie) => ({ layers: { belt(P, R) { P.F = R.T; const t = R.B.tl, r = ramp(c), L = k => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * Math.PI; return [lerp(-8.4 + k, 9 - k, (1 - Math.cos(u)) / 2), lerp(-t + 1, -5 - k, i / 12) + Math.sin(u) * 6]; }); for (const k of [0, 2]) { const p = L(k); P.part(.45).rope(p, 1.8, 1.8, r, k * -.05); P.decal(() => { for (let i = 1; i < 12; i++) P.dot(p[i][0], p[i][1], 1, 1, r[i & 1 ? 4 : 1]); }); } P.part(.4).disc(-6.6, -t + 5, 2.4, ramp(tie)); } } });
/* 등에 진 커다란 연장 궤 */
const backBox = ({ box, metal, tools = 1 }) => ({
  layers: {
    back(P, R) {
      P.F = frame(...fpt(R.T, -11, -R.B.tl * .5), R.p.ln * .7 - 5); const b = ramp(box), m = ramp(metal);
      if (tools) { P.part(.45).limb(-6, -14, -10, -30, 1.7, 1.5, ramp(MURK)).poly([-16, -33, -5, -36, -4, -30, -15, -27.4], ramp(FERR), .7); P.part(.45).limb(4, -14, 6, -28, 2.6, 2.6, ramp(['#8c7448', '#c0a468', '#ecd8a0', '#fff4cc', '#ffffff'])); P.part(.4).limb(-1, -14, -1, -25, 1.3, 1.3, ramp(COPP)).disc(-1, -26, 2.6, ramp(COPP)); }
      P.part(.6).poly([-13, -14, 7, -16, 9, 12, -12, 14], b, (x, y) => .6 + x * .012 - y * .01); P.decal(() => { P.seg(-13, -5, 8, -6.6, b[1]); P.seg(-12.6, 4, 8.6, 2.6, b[1]); }); P.part(.45).poly([-14, -17.6, 7.6, -19.6, 8, -13.6, -13.6, -11.6], b, .82); P.part(.4).poly([-13, -14, -9.6, -14.4, -8.8, 13.6, -12, 14], m, .7).poly([4, -15.6, 7, -16, 9, 12, 5.6, 12.4], m, .6); P.part(.35).disc(-2.6, -13, 2.2, m, .1);
    },
    neck(P, R) { P.F = R.T; const t = R.B.tl; P.part(.4).limb(-6.4, -t + 1, -6.8, -t + 12, 1.5, 1.5, ramp(LETH)); },
  },
});
/* 줄을 감은 큰 얼레 / 지뢰를 담은 망태 */
const backSpool = (wood, line) => ({ layers: { back(P, R) { P.F = frame(...fpt(R.T, -12, -R.B.tl * .5), R.p.ln * .6); const w = ramp(wood), l = ramp(line); P.part(.5).disc(-3, 0, 14.4, w, -.08); P.part(.5).disc(0, 0, 11, l); P.decal(() => { for (let i = 0; i < 4; i++) ellDecal(P, 0, 0, 10 - i * 2.4, l[i & 1 ? 1 : 3]); }); P.part(.5).disc(2, 0, 4.6, w); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R.t * .4; P.part(.4).limb(2 + Math.cos(a) * 4, Math.sin(a) * 4, 2 + Math.cos(a) * 14, Math.sin(a) * 14, 1.5, 1.3, w); } P.part(.4).disc(2, 0, 2, ramp(COPP)); } } });
const ellDecal = (P, x, y, r, c) => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; P.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, c); } };
const backNet = (net, iron) => ({ layers: { back(P, R) { P.F = frame(...fpt(R.T, -11, -R.B.tl * .45), R.p.ln * .6); const n = ramp(net), m = ramp(iron); for (const [x, y] of [[-6, 6], [3, 8], [-1, -2], [-8, -4], [5, -3], [-2, -10]]) { P.part(.45).disc(x, y, 5.4, m); P.part(.35).poly([x - 2, y - 4, x, y - 10, x + 2, y - 4], m, .8); } P.decal(() => { for (let i = -3; i < 4; i++) { P.seg(i * 4 - 8, -14, i * 4 + 8, 14, n[3]); P.seg(i * 4 + 8, -14, i * 4 - 8, 14, n[2]); } }); P.part(.45).rope([[-12, -8], [-3, -17], [8, -10]], 1.5, 1.5, n); } } });
/* 톱니 수레바퀴. 테의 한쪽을 쥔다 */
const cogWeapon = ({ metal, wood, gem, cord, r = 13.5, teeth = 10, spokes = 6 }) => ({
  chains: { tz: { at: R => fpt(R.WN, 0, 3), n: 4, len: 3.4, rest: 96, st: .06, light: 1.3 } },
  layers: {
    weaponNear(P, R) {
      P.F = null; P.part(.4).rope(down(R, 'tz'), 1, 1.6, ramp(cord)); P.F = R.WN; const q = ramp(metal), w = ramp(wood), cx = r + 1, pt = (a, k) => [cx + Math.cos(a) * k, Math.sin(a) * k];
      P.part(.5); for (let i = 0; i < teeth; i++) { const a = (i + .5) / teeth * TAU; if (Math.abs(a - Math.PI) < .2) continue; P.poly([...pt(a - .17, r), ...pt(a - .12, r + 5), ...pt(a + .12, r + 5), ...pt(a + .17, r)], q, .8 - Math.sin(a) * .25); }
      P.part(.55); for (let i = 0; i < 20; i++) P.limb(...pt(i / 20 * TAU, r), ...pt((i + 1) / 20 * TAU, r), 2.3, 2.3, q); P.part(.45); for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; P.limb(...pt(a, 2), ...pt(a, r - 1.4), 1.5, 1.3, w); } P.part(.45).disc(cx, 0, 4, q); P.part(.35).disc(cx, 0, 2.2, ramp(gem)); P.part(.5).limb(1, -4, 1, 4, 2.4, 2.4, ramp(cord));
    },
  },
});

/* 짧고 다부진 몸. 손과 팔뚝이 크고 다리는 짧아 늘 낮게 버티고 선다 */
BODY.sahyeon = { m: 0, flat: 1, sw: 7.8, tl: 25, hipw: 5, kx: 1.2, ky: .9, ua: 14.4, fa: 14.6, aw: 1.26, hd: 1.44, th: 18.6, sn: 17.4, lw: 1.1, hs: 1.02, fs: 1.26, nk: -2.4, nf: .2, nw: 1.06, sl: .96, hw: 13, face: 'forge', iris: '#a85c1c', skin: ['#6a3a2a', '#a86848', '#dc9a6c', '#f6c696', '#ffe8c8'] };
PARTS.sahyeon = {
  hair: [named('제멋대로 뻗친 단발', hairChop({ r: ramp(['#34140c', '#5e2816', '#944222', '#c86a34', '#f4a860']), band: COPP })), named('연장을 꽂은 쪽머리', hairChop({ r: HAIR.ink, band: '#c8402e', kind: 'knot' })), named('굵게 땋은 머리', hairChop({ r: HAIR.brown, band: WORK, kind: 'braid' }))],
  crown: [named('쪽빛 이마끈과 송곳', crownTie(WORK)), named('대장간 두건', crownHood(LETH, '#c8402e')), named('깃 꽂은 조우관', crownFeather('#1c426a', '#ffe4b4'))],
  top: [named('쪽물 작업복과 가죽 앞치마', topSmith({ main: WORK, apron: LETH, trim: COPP, cuff: LETH })), named('물방울무늬 저고리', topHunter({ main: '#e8b05c', dots: '#7a2c1e', trim: '#8c3a22' })), named('불막이 붉은 작업복', topSmith({ main: ['#4a1210', '#862420', '#c04434', '#e88058', '#ffd0a4'], apron: COAL, trim: FERR, cuff: COAL, strap: COAL }))],
  shoulder: [named('어깨에 멘 밧줄 타래', shoulderCoil(['#6e4c24', '#a47c40', '#d4ac68', '#f4d898', '#fff4d0'], COPP)), named('쇠 어깨받이', shoulderPlate(FERR, COPP)), named('장식 없음', shoulderNone)],
  bottom: [named('무릎 부푼 작업 바지', bottomBaggy({ pants: ['#3c3028', '#66523e', '#9a7e5c', '#c8ac80', '#f0dcb0'], main: LETH, trim: COPP, cuff: WORK })), named('쪽빛 통바지', bottomBaggy({ pants: WORK, main: '#e8b05c', trim: '#8c3a22', cuff: LETH })), named('검은 불막이 바지', bottomBaggy({ pants: COAL, main: ['#4a1210', '#862420', '#c04434', '#e88058', '#ffd0a4'], trim: FERR, cuff: FERR }))],
  shoes: [named('쇠코 가죽 장화', shoe(LETH, COPP, .62)), named('쪽빛 목화', shoe(WORK, '#e8b05c', .5)), named('쇠징 박은 신', shoe(COAL, FERR, .56, 1))],
  back: [named('커다란 연장 궤', backBox({ box: MURK, metal: COPP })), named('솔개 줄 얼레', backSpool(MURK, WORK)), named('지뢰 망태', backNet(['#6e4c24', '#a47c40', '#d4ac68', '#f4d898', '#fff4d0'], FERR))],
  weapon: [named('구리 톱니바퀴', cogWeapon({ metal: COPP, wood: MURK, gem: WORK, cord: '#2f6c9c' })), named('무쇠 톱니바퀴', cogWeapon({ metal: FERR, wood: LETH, gem: EMBER, cord: '#c8402e', teeth: 8, spokes: 4, r: 14.2 })), named('물레바퀴', cogWeapon({ metal: MURK, wood: ['#6e4c24', '#a47c40', '#d4ac68', '#f4d898', '#fff4d0'], gem: COPP, cord: '#d4ac68', teeth: 12, spokes: 8 }))],
};
SETS.sahyeon = [['산성의 기관사', [0, 0, 0, 0, 0, 0, 0, 0]], ['마을 물레방아지기', [2, 2, 1, 2, 1, 1, 1, 2]], ['불막이 대장장이', [1, 1, 2, 1, 2, 2, 2, 1]]];

/* ---------- 정보와 동작 ---------- */
CHARS.sahyeon = {
  name: '벼리', nation: '고구려', title: '산성의 기관사', job: '설치 전문', weapon: '톱니 수레바퀴', color: '#3f86b8', light: '#ffc078', pal: 'azure',
  hp: 1080, zs: .92, spd: 206, def: .92, dash: [600, .2, .95], stats: { 공격: 4, 방어: 3, 속도: 2, 사거리: 4 }, far: 140, zd: '24, 24, 40',
  style: '지뢰와 나무 솔개를 깔아 놓고 상대를 그 위로 몰아넣는다.', line: '거기 밟으면 큰일 나요. 음, 이미 밟았네요?', win: '계산대로예요! 사실 하나는 그냥 운이었고요.', bio: '산성이 무너질 때마다 불려 다니며 담과 문을 고치던 기관사. 손재주는 고을에서 제일이고, 방 정리는 제일 못한다. 벼리는 그물을 당기는 굵은 줄을 뜻하는 우리말이다.',
};
ORDER.push('sahyeon');
IDLE.sahyeon = { hy: 8, ln: 9, hd: -4, nx: 0, ny: 20, fx: 20, fy: 12, ax: -13, bx: 14, w: 74 };
GAIT.sahyeon = { S: 14, up: 10, bob: 4.6, ln: 6, arm: 6, idle(t, T, k) { const b = Math.sin(T * 2.6), j = Math.max(0, Math.sin(T * .7)) ** 10; t.hy += (Math.abs(b) * 2 - 1) * k; t.ny += b * 1.2 * k; t.w += (Math.sin(T * 1.3) * 9 + j * 60) * k; t.hd += Math.sin(T * 1.3 + 1) * 4 * k; t.fy -= j * 9 * k; t.fx -= j * 5 * k; } };
RUN.sahyeon = { ln: 27, hd: -14, hy: 8, hx: 4, nx: -12, ny: 12, w: 160, fx: 16, fy: 10, S: 23, up: 21, swingF: 11, swingN: 6 };
ANIM.sahyeon = {
  jump: [[0, { hy: 15, ln: 16 }], [.08, { hy: -1, ln: 4, ax: -12, ay: -10, bx: 12, by: -18, nx: -14, ny: -6, w: -130, fx: 20, fy: -10 }], [.6, { ln: 8, ax: -11, ay: -7, bx: 12, by: -13, nx: -14, ny: -3, w: -120, fx: 20, fy: -6 }]],
  jz: [[0, { nx: -4, ny: -23, w: -120, ln: -10, ax: -12, ay: -14, bx: 11, by: -18, fx: 8, fy: -19 }], [.08, { nx: -7, ny: -24, w: -150, ln: -14, ax: -13, ay: -14, bx: 11, by: -18, fx: 4, fy: -21 }], [.13, { nx: 21, ny: 14, w: 58, ln: 30, ax: -16, ay: -11, bx: 11, by: -20, fx: 17, fy: 16 }, 'out'], [.6, { nx: 19, ny: 16, w: 68, ln: 25, ax: -15, ay: -10, bx: 11, by: -16, fx: 15, fy: 17 }]],
  z1: [[0, { nx: -13, ny: 6, w: -140, ln: -8, hx: -4, fx: 16, fy: 4 }], [.1, { nx: -17, ny: 7, w: -172, ln: -14, hx: -6, hy: 11 }], [.15, { nx: 24, ny: 5, w: 12, ln: 24, hx: 11, hy: 12, ax: -20, bx: 25, fx: -10, fy: 14 }, 'out'], [.34, { nx: 20, ny: 9, w: 30, ln: 16, hx: 7, bx: 20 }]],
  z2: [[0, { nx: 16, ny: 16, w: 62, ln: 14, hx: 4 }], [.09, { nx: 0, ny: 22, w: 118, ln: 18, hx: 2, hy: 14 }], [.145, { nx: 19, ny: -15, w: -52, ln: -8, hx: 9, bx: 21, ax: -17, fx: -8, fy: 17, hy: 4 }, 'out'], [.34, { nx: 15, ny: -15, w: -68, ln: -5, hx: 5, bx: 17 }]],
  z3: [[0, { nx: -4, ny: -17, w: -120, fx: 8, fy: -16, hy: 6 }], [.17, { nx: -10, ny: -20, w: -165, fx: 2, fy: -20, ln: -18, hx: -5, hy: 3, bx: 17, by: -9 }], [.24, { nx: 19, ny: 23, w: 70, fx: 16, fy: 22, ln: 42, hx: 13, hy: 17, bx: 28, ax: -21, hd: -14 }, 'out'], [.55, { nx: 18, ny: 23, w: 74, fx: 15, fy: 22, ln: 34, hx: 9, hy: 14, bx: 23, ax: -18, hd: -10 }]],
  a: [[0, { nx: -8, ny: 16, w: 110, fx: 6, fy: 14, ln: 4 }], [.1, { nx: -13, ny: 14, w: 130, fx: -5, fy: 4, ln: -8, hy: 10, hx: -3 }], [.17, { nx: -14, ny: 12, w: 150, fx: 25, fy: 6, ln: 22, hx: 6, hy: 13, bx: 21, ax: -16 }, 'out'], [.36, { nx: -12, ny: 15, w: 140, fx: 22, fy: 12, ln: 16, hx: 4, hy: 11, bx: 18, ax: -15 }]],
  s: [[0, { nx: -8, ny: 16, w: 100, fx: 6, fy: 18, hy: 13, ln: 14 }], [.12, { nx: -12, ny: 14, w: 120, fx: 2, fy: 20, hy: 17, ln: 20, hd: 6 }], [.22, { nx: -14, ny: 6, w: 150, fx: 13, fy: -25, hy: 0, ln: -8, hd: -14, ax: -11, bx: 11 }, 'out'], [.5, { nx: -13, ny: 9, w: 140, fx: 12, fy: -24, hy: 2, ln: -6, hd: -12, ax: -11, bx: 11 }]],
  sw: [[0, { fx: 16, fy: -8, ln: -2 }], [.1, { nx: -8, ny: 16, w: 110, fx: 10, fy: -24, ln: -6, hd: -8, hy: 4 }], [.2, { nx: -9, ny: 16, w: 110, fx: 23, fy: 12, ln: 13, hy: 11, bx: 17 }, 'out'], [.36, {}]],
  d: [[0, { nx: -10, ny: 12, w: 130, fx: 4, fy: 10, ln: -4 }], [.13, { nx: -14, ny: 12, w: 150, fx: -10, fy: -6, ln: -16, hx: -5, hy: 9, ax: -17, bx: 13 }], [.2, { nx: -14, ny: 14, w: 160, fx: 27, fy: 0, ln: 24, hx: 9, hy: 11, bx: 24, ax: -19 }, 'out'], [.42, { nx: -12, ny: 14, w: 160, fx: 27, fy: 1, ln: 20, hx: 7, hy: 11, bx: 23, ax: -18 }], [.52, { nx: 4, ny: 10, w: 150, fx: 4, fy: 8, ln: -17, hx: -6, hy: 13, bx: 17, ax: -20 }, 'out'], [.72, { nx: 2, ny: 14, w: 120, fx: 8, fy: 12, ln: -10, hx: -4, hy: 11, bx: 16, ax: -18 }]],
  dash: [[0, { nx: -8, ny: 6, w: 150, fx: 6, fy: 2, ln: 16, hy: 10 }], [.08, { nx: -14, ny: 4, w: 165, fx: 20, fy: -6, ln: 38, hy: 12, hx: 6, hd: -18, ax: -34, ay: -6, bx: 24 }, 'out'], [.2, { nx: -14, ny: 2, w: 170, fx: 22, fy: -10, ln: 34, hy: 10, hx: 7, hd: -16, ax: -30, ay: -6, bx: 26 }], [.27, { nx: 4, ny: 20, w: 90, fx: 8, fy: 22, ln: 28, hy: 18, hd: 10, ax: -20, bx: 20 }, 'out'], [.48, { nx: 3, ny: 20, w: 90, fx: 8, fy: 21, ln: 19, hy: 15, hd: 6, ax: -16, bx: 16 }]],
  f: [[0, { nx: -6, ny: 14, w: 100, fx: 8, fy: 12, hy: 12, ln: 12 }], [.34, { nx: -6, ny: -21, w: -100, fx: 11, fy: -22, ln: -8, hd: -14, hy: 0, ax: -12, bx: 12 }, 'back'], [1.04, { nx: -6, ny: -22, w: -96, fx: 11, fy: -23, ln: -8, hd: -14, hy: 0, ax: -12, bx: 12 }], [1.18, { nx: 17, ny: 14, w: 50, fx: 20, fy: 13, ln: 24, hx: 6, hy: 14, ax: -18, bx: 20 }, 'out'], [2.12, { nx: 15, ny: 16, w: 56, fx: 18, fy: 15, ln: 20, hx: 5, hy: 13, ax: -17, bx: 19 }], [2.26, { nx: 6, ny: 21, w: 90, fx: 10, fy: 22, ln: 30, hy: 20, hd: 14, ax: -18, bx: 18 }, 'out'], [3, { nx: 6, ny: 20, w: 90, fx: 10, fy: 21, ln: 26, hy: 17, hd: 10, ax: -17, bx: 17 }]],
  win: [[0, { nx: 0, ny: 18, w: 60, fx: 14, fy: 8 }], [.3, { nx: -2, ny: 20, w: 78, fx: 12, fy: -25, ln: -6, hd: -8, hy: 2, ax: -10, bx: 11 }, 'back'], [.6, { nx: -2, ny: 20, w: 82, fx: 5, fy: -8, ln: -2, hd: 4, hy: 7, ax: -11, bx: 11 }], [2.5, { nx: -2, ny: 20, w: 78, fx: 4, fy: -9, ln: -2, hd: 6, hy: 7, ax: -11, bx: 11 }]],
  intro: [[0, { nx: 8, ny: 8, w: 40, fx: 14, fy: 16, hy: 15, ln: 22, hd: 12 }], [.35, { nx: 8, ny: 10, w: 220, fx: 13, fy: 18, hy: 16, ln: 24, hd: 14 }], [.6, { nx: -4, ny: 16, w: 430, fx: 18, fy: -2, hy: 2, ln: -4, hd: -6 }, 'back'], [.85, { w: 434 }, 'out']],
};

/* ---------- 기술 ---------- */
/* 지금 든 바퀴를 그대로 굴릴 그림으로 만든다 */
function wheelSprite(f) { const i = f.doll.costume.weapon || 0; return paintSprite('by.wheel' + i, 64, 64, 1.1, 32, 32, P => { const it = PARTS.sahyeon.weapon[i], ch = {}; for (const k in it.chains) ch[k] = { pts: () => Array.from({ length: it.chains[k].n }, (_, j) => [-13 + j * 1.6, 2 + j * 1.8]) }; it.layers.weaponNear(P, { WN: frame(-15, 0), ch, t: 0, B: BODY.sahyeon, p: POSE0 }); }); }
function rollWheel(f, G) {
  const s = f.face, spr = wheelSprite(f); Sound.play('heavy'); Sound.play('slash'); G.fx.smoke(f.x + s * 30, f.y, 6, '#c8b8b4', { vx: -s * 60 });
  G.ents.push({ x: f.x + s * 30, y: f.y, z: 16, vx: s * 470, life: .46, owner: f, t: 0, upd(dt, G) {
    this.x += this.vx * dt; this.vx *= Math.exp(-dt * 2); G.fx.burst(this.x - s * 8, this.y - 1, 1, 'gold', 90, { up: 40, life: .25 }); for (const m of mineList(f)) if (m.set && m.fuse < 0 && !m.slide && Math.abs(m.x - this.x) < 20 && Math.abs(m.y - this.y) < 18) { m.slide = s * 430; Sound.play('cut', 1.3); G.fx.sparks(m.x, m.y - 6, 8, 'gold', 260, s); }
    if (!this.hit && G.strikeAt(f, this.x - 20, this.x + 20, this.y, 17, 0, 70, { dmg: 40, kb: 190, stun: .4, stop: .08, launch: 170, big: 1, face: s })) { this.hit = 1; this.vx *= .4; }
  }, draw(g) { g.globalAlpha = clamp(this.life * 9); ellFill(g, this.x, this.y + 1, 15, 3, '#0c0618'); g.save(); g.translate(Math.round(this.x), Math.round(scr(this, 2))); g.scale(s, 1); g.rotate(this.t * 17); g.drawImage(spr, -32, -32); g.restore(); g.globalAlpha = 1; } });
}
const cogCut = (r, a0, a1) => (f, G) => { Sound.play('slash'); G.fx.slash(f.x + f.face * 26, scr(f, 42), f.face, { pal: 'azure', r, a0, a1, th: .36, y: f.y + 1 }); f.push(200); nudge(f, G, 0, 92, 330); };
/* 갈고리 줄 */
function castHook(f, G) {
  const s = f.face, H = BY.hook, x0 = f.x + s * 22; Sound.play('dash'); Sound.play('draw');
  G.ents.push({ x: x0, y: f.y, z: 40, vx: s * H.v, life: H.len / H.v + .5, owner: f, t: 0, got: null, back: 0, upd(dt, G) {
    if (!this.back) { this.x += this.vx * dt; if (G.strikeAt(f, this.x - 14, this.x + 14, this.y, 14, 0, 84, { dmg: H.dmg, kb: 0, stun: .56, stop: .07, face: s })) { const o = G.foe(f); this.back = 1; this.vx = 0; if (o.state === 'hit' && Math.abs(o.x - this.x) < 50) { this.got = o; Sound.play('roar', 1.6); G.fx.word(o.x, scr(o, 112), '걸렸다!', '#ffc078'); } } else if ((this.x - x0) * s > H.len || this.x < FLOOR.x0 || this.x > FLOOR.x1) { this.back = 1; this.vx = 0; } return; }
    const o = this.got; if (o && o.state === 'hit') { const to = f.x + s * H.to; o.vx = 0; o.x += clamp(to - o.x, -H.pull * dt, H.pull * dt); o.y = lerp(o.y, f.y, 1 - Math.exp(-dt * 7)); this.x = o.x; this.y = o.y; G.fx.smoke(o.x, o.y, 1, '#c8b8b4', { s: 6 }); if (Math.abs(to - o.x) < 4) this.life = 0; } else { this.got = null; this.x += clamp(f.x + s * 20 - this.x, -1100 * dt, 1100 * dt); this.y = lerp(this.y, f.y, .2); if (Math.abs(f.x + s * 20 - this.x) < 8) this.life = 0; }
  }, draw(g) { const a = [f.x + s * 25, scr(f, 40)], b = [this.x, scr(this)], n = 34, sag = this.got ? 0 : 7; for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(lerp(a[0], b[0], u)), y = Math.round(lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag + Math.sin(u * 14 - this.t * 40) * (this.got ? 0 : 2)); g.fillStyle = '#3c2410'; g.fillRect(x - 1, y - 1, 6, 4); g.fillStyle = i & 1 ? '#f4d898' : '#a47c40'; g.fillRect(x, y, 5, 2); } const [x, y] = b.map(Math.round); g.fillStyle = FERR[0]; g.fillRect(x - 4, y - 5, 12, 12); g.fillStyle = FERR[3]; g.fillRect(x + s * 2 - 3, y - 4, 8, 3); g.fillRect(x + s * 6 - 1, y - 2, 3, 8); g.fillRect(x + s * 1 - 1, y + 4, 6, 3); g.fillStyle = FERR[4]; g.fillRect(x + s * 2 - 3, y - 4, 8, 1); } });
}
MOVES.sahyeon = {
  z: [
    { name: '톱니바퀴 연격', desc: '수레바퀴를 휘두르고, 세 번째에 땅으로 굴려 보낸다. 바퀴에 맞은 내 지뢰는 앞으로 미끄러지니 상대 쪽으로 쳐 보낼 수 있다.', dur: .36, chain: .2, anim: 'z1', ev: [[.13, cogCut(52, -100, 60)], [.16, melee(4, 80, 17, { dmg: 24, kb: 60, stun: .3, stop: .05 })]] },
    { name: '톱니바퀴 연격', dur: .36, chain: .2, anim: 'z2', ev: [[.12, cogCut(52, 90, -80)], [.16, melee(4, 82, 17, { dmg: 24, kb: 60, stun: .34, stop: .05, hit2: 1 })]] },
    { name: '톱니바퀴 연격', dur: .58, chain: 9, anim: 'z3', ev: [[.23, rollWheel]] },
  ],
  a: {
    name: '마름쇠 지뢰', motif: '북한산성 싸움의 마름쇠', ground: 1, desc: '상대가 있는 쪽으로 지뢰를 던져 땅에 묻는다. 가까우면 발밑에, 멀면 180까지 날아가 떨어진다. 0.4초 뒤 준비가 끝나고, 상대가 밟으면 터져 띄운다(분신은 밟아도 안 터진다). 가까이 있는 지뢰는 줄줄이 함께 터진다. 다섯 개까지 깔 수 있고 하나 더 놓으면 가장 오래된 것이 사라진다.', cd: 1.7, dmg: '하나에 38', range: '상대 쪽으로 180까지, 깊이 50까지, 폭발 좌우 50', dur: .4, anim: 'a', loose: .24,
    ev: [[.05, () => Sound.play('draw')], [.15, (f, G) => { const o = G.aim(f), [X, Y] = BY.toss, y = f.y + clamp(o.y - f.y, -Y, Y); let x = f.x + clamp(o.x - f.x, -X, X); for (let i = 0; i < 5 && mineList(f).some(m => m.set && Math.abs(m.x - x) < 26 && Math.abs(m.y - y) < 12); i++) x -= f.face * 32; layMine(f, G, x, y); }]],
  },
  s: {
    name: '나무 솔개', motif: '밤하늘에 불붙은 연을 띄운 김유신 이야기', desc: '기관을 단 나무 솔개를 띄운다. 14초 동안 이삼 초마다 아무 데나 날아다니고, 바닥에 보이는 둥근 테 안에 상대가 들어오면 저절로 겨누어 강한 쇠뇌를 쏜다. 상대가 때려서 부술 수 있다. 솔개가 떠 있을 때 S를 다시 누르면 그 자리에 지뢰를 떨어뜨리고 곧바로 쏜다.', cd: 9, dmg: '한 발에 46', range: '솔개 둘레 좌우 98, 깊이 36', dur: .5, anim: 's', loose: .34,
    ev: [[.08, () => Sound.play('equip')], [.22, (f, G) => { const k = f.kite = new Kite(f); f.units.push(k); Sound.play('silk'); Sound.play('chime'); G.fx.ring(k.x, scr(k), 'azure', 6, 40, .3, 1); G.fx.smoke(f.x, f.y, 6, '#c8b8b4', { w: 30 }); }]],
  },
  /* 솔개가 떠 있을 때의 S */
  drop: {
    name: '솔개 투하', motif: '밤하늘에 불붙은 연을 띄운 김유신 이야기', desc: '', cd: 3.6, dmg: '46과 지뢰', range: '솔개에서 250까지', dur: .36, anim: 'sw', loose: .22,
    ev: [[.12, (f, G) => { const k = f.kite; if (!k) return; Sound.play('chime'); const m = layMine(f, G, k.x, k.y); m.sx = k.x; m.sy = k.y; k.aimAt(G, 1); }]],
  },
  d: {
    name: '갈고리 줄', motif: '안악 3호분 고깃간의 쇠갈고리', desc: '줄 달린 갈고리를 앞으로 던진다. 걸린 상대는 땅에 끌리며 바로 앞까지 딸려 온다. 끌려오는 길에 지뢰가 있으면 그대로 밟는다. 넘어지지 않는 상대는 끌려오지 않는다.', cd: 6.5, dmg: '26', range: '앞으로 212, 깊이 ±14', dur: .74, anim: 'd', loose: .56,
    ev: [[.19, castHook]],
  },
  f: {
    name: '천지 지뢰밭', motif: '산성 하나를 두고 땅을 다투던 공성전', desc: '하늘로 쏘아 올린 지뢰가 온 경기장에 쏟아진다. 0.5초 뒤 표시된 자리들이 세 번 터지고 마지막에 한꺼번에 솟구친다. 둥근 표시 사이의 빈 땅은 안전하다. 끝난 뒤에도 터지지 않은 지뢰 아홉 개가 12초쯤 남는다.', dmg: '30×3 + 116, 남은 지뢰 하나에 22', range: '경기장 전체(표시 사이는 안전)', dur: 2.85, anim: 'f', cine: '#1c426a',
    zone: (f, G) => { const o = G.foe(f), W = BY.wave, r = W.rows.reduce((a, y, i) => Math.abs(y - o.y) < Math.abs(W.rows[a] - o.y) ? i : a, 0), S = []; W.rows.forEach((y, i) => { const b = o.x + ((i - r) & 1 ? W.gap / 2 : 0); for (let x = b - Math.ceil((b - FLOOR.x0) / W.gap) * W.gap; x < FLOOR.x1 + 30; x += W.gap) if (x > FLOOR.x0 - 30) S.push([x, y]); }); const Z = zoneOf(o.x, o.y, '둥근 표시 사이로 피하세요', ...S.map(([x, y]) => ZONE.oval(x, y, W.rx, W.ry))); Z.spots = S; return Z; },
    ev: [[1.04, (f, G) => {
      Sound.play('arrow'); Sound.play('heavy'); G.fx.smoke(f.x, f.y, 14, '#c8b8b4', { w: 60 }); const L = f.zone.spots.map(([x, y], i) => [x, y, hash(i, 3) * .16]), s = mineSpr(1);
      G.ents.push({ x: 0, y: FLOOR.y1 + 3, z: 0, life: 1.25, owner: f, t: 0, upd() { }, draw(g) { for (const [x, y, d] of L) { const u = clamp((this.t - d) * 6), Y = y - (1 - u * u) * 300; g.drawImage(s, Math.round(x - s.ox), Math.round(Y - s.oy)); if (u >= 1) glow(g, x, y - 5, 20 + Math.sin(this.t * 26 + d * 60) * 6, '#ff8a3a', .7); else { g.fillStyle = '#ffd890'; g.fillRect(Math.round(x), Math.round(Y - 34), 1, 20); } } } });
    }], ...[1.3, 1.56, 1.82].map((t, i) => [t, (f, G) => { f.zone.spots.forEach(([x, y], n) => { if (n % 3 === i) G.after((n % 4) * .025, () => boomFx(G, x, y, .62)); }); Sound.play('wall', 1 + i * .1); Sound.play('heavy'); G.fx.shake = Math.max(G.fx.shake, 5); G.ult(f, { dmg: 30, kb: 0, stun: .46, stop: .05, hit2: i & 1 }); }]),
      [2.24, (f, G) => {
        const L = f.zone.spots; Sound.play('big'); Sound.play('wall'); Sound.play('phoenix'); G.fx.zoom = .08; L.forEach(([x, y], n) => G.after((n % 3) * .03, () => { boomFx(G, x, y, .85, 1); if (n % 2) G.fx.pillar(x, y, 16, 120, 'ember', .4); })); G.fx.shake = 11; G.ult(f, { dmg: 116, kb: 190, stun: .5, stop: .14, launch: 300, big: 1, out: f.zone.x - f.face });
        /* 터지지 않고 남은 지뢰 */
        G.after(.34, () => { const Q = L.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, BY.wildN); for (const [, [x, y]] of Q) { const X = x + (Math.random() - .5) * 44, m = layMine(f, G, X, y + (Math.random() - .5) * 12, 1); m.sx = X; m.sy = m.ty; } });
      }]],
  },
  dash: {
    name: '도화선', motif: '성을 지키는 이들의 신호', desc: '상대 쪽으로 짧게 돌진하며 줄을 당겨, 깔아 둔 지뢰를 차례로 모두 터뜨린다. 솔개가 떠 있으면 곧바로 쏘게 한다. 부딪친 상대는 밀쳐 낸다.', cd: 6.5, dmg: '밀치기 22, 지뢰는 하나에 38', range: '앞으로 75, 주위 68, 깔린 지뢰 모두', dur: .52, anim: 'dash', inv: .2,
    tick(f, G, t) { const [a, b] = BY.rush.t, o = G.foe(f), near = Math.abs(o.x - f.x) < 34 && Math.abs(o.y - f.y) < 16; if (t > a && t < b && f.loose && !near) { f.vx = f.face * BY.rush.v; if ((f.ga = (f.ga || 0) + 1) % 2 === 0) G.ghost(f, '#ffb060', .22); G.fx.burst(f.x - f.face * 12, f.y - 3, 2, 'ember', 90, { up: 50, life: .35 }); G.fx.smoke(f.x - f.face * 18, f.y, 1, '#c8b8b4', { s: 7 }); } else f.vx *= .7; f.vy *= .8; },
    ev: [[.02, () => { Sound.play('equip'); Sound.play('dash'); }], [.25, (f, G) => {
      const L = mineList(f).filter(m => m.set).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)), P = BY.puff; Sound.play('thud'); G.fx.ring(f.x, f.y, 'azure', 10, P.r + 8, .28); G.fx.smoke(f.x, f.y, 10, '#c8b8b4', { w: 70 }); G.strikeAt(f, f.x - P.r, f.x + P.r, f.y, 24, 0, 100, { dmg: P.dmg, kb: 300, stun: .34, stop: .05, out: f.x });
      L.forEach((m, i) => { const T = .05 + i * .085; m.light(T); G.fx.add(T + .04, (g, u) => { for (let j = 0; j < 9; j++) { const v = clamp(u * 1.1 - j * .03), x = lerp(f.x, m.x, v), y = lerp(f.y, m.y, v); g.fillStyle = EMBER[4 - (j >> 2)]; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2); } }, { y: 9999 }); }); if (f.kite) f.kite.aimAt(G, 1); if (L.length) G.fx.word(f.x, scr(f, 112), L.length > 2 ? `한꺼번에 ${L.length}개!` : '터져라!', '#ffc078');
    }]],
  },
};
KIT.sahyeon = {
  hit: 'hit', snd: ['equip', 'heavy', 'chime'], beast: ['solgaeB', 0], close: 0, near: 95, lampName: '깔아 둔 지뢰',
  reset(f) { f.mines = []; f.kite = null; },
  lamps: f => { const n = f.mines.filter(m => m.life > 0 && !m.wild).length; return [n, n >= BY.max]; },
  /* 솔개가 떠 있으면 S가 투하로 바뀐다 */
  alt: (f, k) => k === 's' && f.kite ? MOVES.sahyeon.drop : null,
  tick(f, G) { f.mines = f.mines.filter(m => m.life > 0 && !m.gone && G.ents.includes(m)); if (f.kite && !f.units.includes(f.kite)) f.kite = null; },
  steer: steerMines,
  air(f, G) { const s = f.face; Sound.play('heavy'); G.fx.slash(f.x + s * 20, scr(f, 40), s, { pal: 'azure', r: 52, a0: -130, a1: 90, th: .38, y: f.y + 1 }); G.strike(f, { x0: -6, x1: 78, dy: 19, z0: -90, z1: 80 }, { dmg: 28, kb: 110, stun: .4, stop: .07 }); },
  status(f) { const w = f.mines.filter(m => m.wild && m.life > 0).length; return [...(f.kite ? [`솔개 ${f.kite.life.toFixed(1)}초`] : []), ...(w ? [`남은 지뢰 ${w}`] : [])]; },
  /* 전투 화면의 S 아이콘 */
  face: f => f.kite ? 'drop' : 's', faceKey: 's',
  fit: (f, foe) => !['down', 'getup'].includes(foe.state),
  ai(cpu, G, { f, c, foe, dx, ady, to, line, R }) {
    const L = f.mines.filter(m => m.armed && m.life > 0), on = L.some(m => onMine(m, foe, BY.R + 4, BY.RY)), way = L.some(m => { const d = (m.x - f.x) * to; return d > 30 && d < dx + 10 && Math.abs(m.y - f.y) < 16; }), own = f.mines.filter(m => !m.wild).length;
    if (on && f.cd.dash <= 0 && foe.z < 50 && R() < .6) return c.press('dash'); if (line && dx > 74 && dx < 214 && f.cd.d <= 0 && R() < (way ? .75 : foe.C.far > 130 ? .45 : .16)) return c.press('d');
    if (!f.kite && f.cd.s <= 0 && dx > 60 && R() < .8) return c.press('s'); if (f.kite && f.cd.w <= 0 && Math.abs(f.kite.x - foe.x) < 190 && R() < .45) return c.press('s');
    if (f.cd.a <= 0 && dx > 46 && R() < (on ? .25 : own < 5 ? .7 : .4)) return c.press('a');
    if (line && dx < 92 && R() < .85) return c.press('z'); if (dx < 70 && ady < 24 && f.cd.dash <= 0 && R() < .25) return c.press('dash'); if (line && dx < 170 && L.some(m => { const d = (m.x - f.x) * to; return d > 0 && d < 80 && Math.abs(m.y - f.y) < 16; }) && R() < .4) return c.press('z');
  },
  link(f, c) { if (f.cd.a <= 0) c.press('a'); else if (f.cd.d <= 0) c.press('d'); else c.press('z'); },
  icon: {
    z: ({ sl, g, pt }) => { sl(-100, 60); pt(.62, 9, 24, P => { P.F = null; cogIcon(P); }); }, a: ({ g }) => { glow(g, 18, 18, 18, '#ff8a3a', .6); ellRing(g, 18, 26, 15, 5, '#7cc8f0', 1, 10, .1); const s = mineSpr(1); g.imageSmoothingEnabled = false; g.drawImage(s, 18 - s.ox * 1.15, 26 - s.oy * 1.15, s.width * 1.15, s.height * 1.15); },
    s: ({ g }) => { glow(g, 18, 17, 18, '#5fa0c8', .5); beastIcon(g, 'solgae'); }, drop: ({ g }) => { beastIcon(g, 'solgae'); const s = mineSpr(1); g.drawImage(s, 18 - s.ox * .7 + 6, 31 - s.oy * .7, s.width * .7, s.height * .7); g.fillStyle = EMBER[4]; for (let i = 0; i < 4; i++) g.fillRect(23, 14 + i * 3, 2, 2); },
    d: ({ g }) => { for (let i = 0; i < 16; i++) { g.fillStyle = '#3c2410'; g.fillRect(2 + i * 1.5 | 0, 31 - i * 1.3 | 0, 4, 4); g.fillStyle = i & 1 ? '#f4d898' : '#a47c40'; g.fillRect(3 + i * 1.5 | 0, 32 - i * 1.3 | 0, 2, 2); } const h = [[24, 9], [27, 7], [30, 8], [32, 11], [32, 14], [30, 17], [27, 18], [24, 17]]; g.fillStyle = FERR[0]; for (const [x, y] of h) g.fillRect(x - 2, y - 2, 6, 6); g.fillStyle = FERR[3]; for (const [x, y] of h) g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = FERR[4]; for (const [x, y] of h) g.fillRect(x - 1, y - 1, 2, 1); },
    f: ({ g }) => { glow(g, 18, 20, 22, '#ff8a3a', .8); for (const [x, y, k] of [[8, 12, .5], [27, 11, .5], [18, 18, .62], [7, 27, .7], [29, 28, .7]]) { const s = mineSpr(1); ellFill(g, x, y, 8 * k * 1.4, 6 * k * 1.4, EMBER[2]); ellFill(g, x, y, 5 * k * 1.4, 4 * k * 1.4, EMBER[4]); g.drawImage(s, x - s.ox * k, y + 4 - s.oy * k, s.width * k, s.height * k); } },
    dash: ({ g }) => { for (let i = 0; i < 26; i++) { const u = i / 25, x = 3 + u * 25, y = 28 - Math.sin(u * 5) * 6 - u * 10; g.fillStyle = '#3c2410'; g.fillRect(x - 1 | 0, y - 1 | 0, 4, 4); g.fillStyle = i & 1 ? '#f4d898' : '#a47c40'; g.fillRect(x | 0, y | 0, 2, 2); } glow(g, 28, 18, 14, '#ff8a3a', 1); ellFill(g, 28, 18, 5, 5, EMBER[2]); ellFill(g, 28, 18, 3, 3, EMBER[4]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillStyle = EMBER[3]; g.fillRect(28 + Math.cos(a) * 9 | 0, 18 + Math.sin(a) * 9 | 0, 2, 2); } },
  },
};
function cogIcon(P) { const q = ramp(COPP), w = ramp(MURK), pt = (a, k) => [Math.cos(a) * k, Math.sin(a) * k]; P.part(.5); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; P.poly([...pt(a - .17, 14), ...pt(a - .12, 19), ...pt(a + .12, 19), ...pt(a + .17, 14)], q, .8); } P.part(.5); for (let i = 0; i < 18; i++) P.limb(...pt(i / 18 * TAU, 13.4), ...pt((i + 1) / 18 * TAU, 13.4), 2.8, 2.8, q); P.part(.4); for (let i = 0; i < 6; i++) P.limb(0, 0, ...pt(i / 6 * TAU, 12), 1.8, 1.6, w); P.part(.4).disc(0, 0, 4.4, q); }

/* ---------- 역사 기록: [사실, 게임의 해석] ---------- */
HISTORY.sahyeon = {
  z: ['중국 지안에 있는 고구려 벽화무덤 오회분 5호묘의 천장고임에는 수레바퀴 신과 대장장이 신이 그려져 있다.', '바퀴를 만들고 쇠를 다루던 이들의 솜씨를 무기로 옮겼다. 톱니바퀴로 싸웠다는 기록은 없다.'],
  a: ['661년 신라의 북한산성이 고구려군과 말갈군에게 에워싸였을 때, 성주 동타천이 성 밖에 마름쇠를 던져 깔아 사람과 말이 다니지 못하게 했다고 『삼국사기』에 전한다.', '밟으면 다치는 마름쇠에 상상을 보태 터지는 지뢰로 만들었다. 이때는 화약이 없었으니 폭발은 창작이다.'],
  s: ['647년 비담의 난 때 별이 떨어져 군사들이 겁을 먹자, 김유신이 허수아비에 불을 붙여 연에 실어 띄우고 별이 다시 올라갔다고 알렸다는 이야기가 전한다.', '하늘을 나는 연에 기관을 달아 스스로 겨누고 쏘게 했다. 이런 기계가 있었다는 기록은 없다.'],
  d: ['황해도 안악 3호분에는 부엌과 우물, 그리고 고기를 갈고리에 걸어 둔 고깃간이 그려져 있다.', '부엌에서 쓰던 쇠갈고리에 긴 줄을 이어 상대를 끌어오게 했다.'],
  f: ['645년 당나라 군대는 안시성 앞에 흙산을 쌓았으나, 산이 무너지자 고구려군이 나와 빼앗았다. 산성 싸움은 땅과 길목을 두고 벌이는 싸움이었다.', '성 앞의 땅을 통째로 함정으로 만드는 모습으로 풀었다.'],
  dash: ['우리나라에서 화약 무기를 본격으로 만든 것은 고려 말의 일이다. 최무선의 건의로 1377년에 화통도감이 세워졌다.', '삼국시대에는 도화선이 없었다. 줄 하나로 여러 기관을 움직인다는 상상이다. 벼리도 이 게임이 지어낸 인물이다.'],
};
EMB.sahyeon = ['#1c426a', 'crow'];
