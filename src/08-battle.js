'use strict';
/* =====================================================================
   전투: 2.5D 이동(x 좌우, y 깊이, z 높이), 판정, 라운드, CPU
   모든 공격은 발 위치(x, y)를 기준으로 판정한다. 깊이 차이가 크면 빗나간다.
   ===================================================================== */
const RATE = { z: 1.4, a: 1.25, s: 1.35, d: 1.35, f: 1.12, dash: 1.25 };   // 공격 동작 재생 속도. 기본 공격은 무장마다 CHARS의 zs가 정한다
/* ---------- 궁극기의 위험 구역 ----------
   parts: 바닥의 한 줄(y)마다 위험한 구간 [x0, x1]을 돌려주는 함수들. 예고 때 자리가 정해지고 그 뒤로는 상대를 따라가지 않는다. */
const zoneOf = (x, y, tip, ...parts) => ({ x, y, z: 0, tip, parts, has(q, m = 5) { return parts.some(p => { const s = p(q.y); return s && q.x > s[0] - m && q.x < s[1] + m; }); } });
const ZONE = {
  lane: (y, h) => q => Math.abs(q - y) <= h ? [FLOOR.x0 - 50, FLOOR.x1 + 50] : null,
  room: (x, r) => () => [x - r, x + r],
  bar: (a, b, y, h) => q => Math.abs(q - y) <= h ? [Math.min(a, b), Math.max(a, b)] : null,
  oval: (x, y, rx, ry) => q => { const k = 1 - ((q - y) / ry) ** 2; return k > 0 ? [x - rx * Math.sqrt(k), x + rx * Math.sqrt(k)] : null; },
};
const CINE = .6, WARN = .5, ULT_HOLD = 1;   // 궁극기 컷인, 예고 시간, 예고하는 동안 멈춰 있는 동작 시각
function drawZone(g, hz, mine, cam) {
  const c = mine ? PAL[hz.f.C.pal] : ['#fff0d8', '#ff7a54', '#e4283a', '#7a0c24'], k = clamp(hz.t / WARN), bl = hz.on ? .3 : .5 + .5 * Math.sin(hz.t * (9 + k * 16)), y0 = FLOOR.y0 - 6, y1 = FLOOR.y1 + 8, L = cam - 4, R = cam + VW + 4, fill = (a, b, y, h) => { a = Math.max(L, Math.round(a)); b = Math.min(R, Math.round(b)); if (b > a) g.fillRect(a, y, b - a, h); }, off = hz.t * 34;
  for (const p of hz.Z.parts) {
    let pv = null; for (let y = y0; y < y1; y += 2) {
      const s = p(y); if (s) {
        const [a, b] = s, m = (a + b) / 2, w = (b - a) / 2 * k; g.globalAlpha = hz.on ? .14 : .17 + bl * .13; g.fillStyle = c[2]; fill(a, b, y, 2); if (!hz.on) { g.globalAlpha = .26; g.fillStyle = c[1]; fill(m - w, m + w, y, 2); }
        g.globalAlpha = .3; g.fillStyle = c[3]; for (let x = Math.floor(Math.max(a, L) / 18) * 18 - ((y * .9 + off) % 18); x < Math.min(b, R); x += 18) fill(Math.max(a, x), Math.min(b, x + 6), y, 2);
        g.globalAlpha = hz.on ? .5 : .7 + bl * .3; g.fillStyle = c[bl > .6 ? 0 : 1]; if (!pv) fill(a, b, y, 2); else { fill(Math.min(a, pv[0]) - 1, Math.max(a, pv[0]) + 1, y, 2); fill(Math.min(b, pv[1]) - 1, Math.max(b, pv[1]) + 1, y, 2); }
      } else if (pv) { g.globalAlpha = hz.on ? .5 : .7 + bl * .3; g.fillStyle = c[1]; fill(pv[0], pv[1], y - 2, 2); } pv = s;
    }
  } g.globalAlpha = 1;
}
const HITSTOP = [.06, .095, .15, .22], SHAKE = [1.6, 3, 7, 12], KICK = [3, 5, 10, 15], ZOOM = [0, .012, .045, .09];   // 타격 세기별 반응
class Ctrl { constructor() { this.x = 0; this.y = 0; this.run = 0; this.hold = false; this.buf = {}; } press(k, t = .18) { this.buf[k] = t; } take(k) { if (this.buf[k] > 0) { this.buf[k] = 0; return true; } return false; } tick(dt) { for (const k in this.buf) this.buf[k] -= dt; } clear() { this.x = this.y = this.run = 0; this.buf = {}; } }

/* 보폭이 넓고 다리가 길수록 발을 천천히 옮긴다 */
const stepRate = (c, run) => { const k = legK(BODY[c]); return lerp(.068 * 19 / GAIT[c].S, .046 * 32 / RUN[c].S, run) / Math.max(.8, k); };
class Fighter {
  constructor(char, costume, side) {
    this.char = char; this.C = CHARS[char]; this.M = MOVES[char]; this.side = side; this.doll = new Doll(char, costume, 1.1, 260, 246, 124, 212); this.ctrl = new Ctrl(); this.gauge = 0; this.wins = 0; this.pose = { ...POSE0, ...IDLE[char] }; this.prev = { ...this.pose }; this.reset(); this.doll.settle(30).render();
  }
  reset() {
    this.x = this.side ? WORLD / 2 + 105 : WORLD / 2 - 105; this.y = 276; this.z = this.fl = 0; this.duck = false; this.vx = this.vy = this.vz = 0; this.face = this.side ? -1 : 1; this.hp = this.hpLag = this.C.hp; this.state = 'free'; this.st = 0; this.cd = { a: 0, s: 0, d: 0, w: 0, dash: 0 }; this.zone = null; this.bind = this.daze = this.wallStun = 0; this.mark = this.markT = this.will = 0; this.doll.hide = '';
    this.inv = this.stun = this.root = this.shield = this.haste = this.flash = this.firm = this.stickS = this.glued = this.shoved = this.shoveV = this.wake = this.wet = this.burnT = 0; this.sq = this.jit = this.rw = this.rush = this.skidT = this.hard = 0; this.run = this.wb = false; this.aa = null; this.combo = 0; this.comboT = 0; this.juggle = 0; this.move = null; this.decoy = null; this.walk = 0; this.wm = 0; this.ghosts = []; this.ctrl.clear(); this.zi = 0; this.units = []; this.guard = null; this.ward = this.wardT = 0; this.want = null; this.grab = null; this.gripT = this.tug = this.holdRot = this.lie = this.slowT = 0; this.slowK = 1; this.cc = {}; this.K = KIT[this.char] || {}; if (this.K.reset) this.K.reset(this); this.setAnim('intro'); this.doll.eye = 'open';
  }
  setAnim(n, snap) { this.anim = n; this.at = 0; this.snap = snap; Object.assign(this.prev, this.pose); this.prev.rot = ((this.prev.rot + 180) % 360 + 360) % 360 - 180; }
  go(s) { this.state = s; this.st = 0; }
  push(v) { this.vx += this.face * v; }
  get grounded() { return this.z <= this.fl; }
  get canAct() { return this.state === 'free'; }
  get loose() { return this.root <= 0 && !(this.bind > 0); }
  /* 기본 공격은 코앞에 있는 분신도 겨눈다 */
  near(G) { const o = G.foe(this); let b = o, d = Math.abs(o.x - this.x) < 100 && Math.abs(o.y - this.y) < 24 ? Math.abs(o.x - this.x) : 100; for (const u of o.units) if (u.hurt && Math.abs(u.y - this.y) < 20) { const q = Math.abs(u.x - this.x) + 12; if (q < d) { d = q; b = u; } } return b; }
  faceFoe(o) { if (Math.abs(o.x - this.x) > 4) this.face = (o.x > this.x ? 1 : -1) * (this.daze > 0 ? -1 : 1); }
  shoot(G, d, big) { if (this.haste > 0) for (const q of [-15, 0, 15]) arrow(G, this, { dy: q, d: { ...d, dmg: d.dmg * (q ? .5 : .9) }, trail: 1 }); else arrow(G, this, { d, trail: big, v: big ? 1120 : 960 }); }
  /* 같은 키라도 상황에 따라 다른 기술이 나가는 무장이 있다. 그때는 대기 시간도 따로 센다(w) */
  alt(k) { return this.K.alt && k !== 'z' && k !== 'f' ? this.K.alt(this, k) : null; }
  wait(k) { return this.alt(k) ? this.cd.w : this.cd[k]; }
  start(G, key, i = 0) {
    const sw = this.alt(key), m = sw || (key === 'z' ? this.M.z[i] : this.M[key]); this.go('act'); this.rate = key === 'z' && this.C.zs || RATE[key]; this.run = false; this.sq = -.07; this.move = { m, t: 0, i: 0, key, hit: false }; this.zi = key === 'z' ? i : 0; this.setAnim(m.anim); this.doll.eye = key === 'z' && i < 2 ? 'open' : 'yell';
    if (m.inv) this.inv = Math.max(this.inv, m.inv); if (key !== 'z' && key !== 'f') { this.cd[sw ? 'w' : key] = m.cd; G.onSkill && G.onSkill(this, m); } if (key === 'f') { this.turned = this.daze > 0; this.gauge = 0; this.inv = 9; G.startCine(this, m); }
  }
  /* 키 입력 없이 이어지는 동작(잡은 뒤의 던지기 등) */
  perform(m, key, rate = RATE[key]) { this.go('act'); this.rate = rate; this.run = false; this.rush = 0; this.move = { m, t: 0, i: 0, key, hit: false }; this.setAnim(m.anim); this.doll.eye = 'yell'; }
  /* 기절: t초 동안 아무것도 하지 못한다. 하던 동작도 멈춘다. 그사이에 다른 공격을 맞으면 깨어난다 */
  knockOut(G, t) { this.move = null; this.aa = null; this.run = false; this.rush = this.duck = 0; this.go('dizzy'); this.stun = t; this.vz = Math.min(this.vz, 0); this.ctrl.clear(); this.setAnim('hit', .06); this.doll.eye = 'shut'; G.fx.word(this.x, scr(this, 132), '기절!', '#ffe07a'); Sound.play('bell', .7); }
  /* 잡힘: by의 동작이 grip(시각)으로 알려 주는 자리에 매달린다. 공격 키를 연타하면(tug) 빨리 풀린다 */
  seize(by) { this.go('held'); this.move = null; this.aa = null; this.run = false; this.vx = this.vy = this.vz = 0; this.root = this.bind = this.tug = this.holdRot = 0; this.grab = by; this.setAnim('held', .06); this.doll.eye = 'shut'; }
  letGo() { this.grab = null; this.holdRot = 0; this.gripT = 1.6; this.inv = Math.max(this.inv, .4); this.go(this.z > 0 ? 'jump' : 'free'); this.vz = 0; this.setAnim(this.z > 0 ? 'jump' : 'idle', .12); this.doll.eye = 'open'; }
  toss(G, d, from) { this.grab = null; this.holdRot = 0; this.gripT = 1.6; this.inv = 0; this.go('hit'); const r = this.hurt(G, d, from); this.lie = d.lie || 0; return r; }
  /* 이동을 방해하는 효과의 공통 규칙. 같은 종류가 6초 안에 거듭되면 100%, 45%, 0%로 줄어 끝없이 묶이지 않는다.
     CHARS의 ccK(기본 1)를 낮추면 덜 듣는 상대, 0이면 면역인 상대가 된다 */
  ease(kind, t = 6) { const q = this.cc[kind] || (this.cc[kind] = { n: 0, t: 0 }); if (q.t <= 0) q.n = 0; const k = [1, .45, 0][Math.min(2, q.n)] * (this.C.ccK ?? 1); q.n++; if (q.n < 3) q.t = t; return k; }
  /* 입력을 행동으로 바꾸기 */
  act(G) {
    const c = this.ctrl, free = this.state === 'free';
    const cancel = this.state === 'act' && (this.move.key === 'z' && this.move.hit && this.move.t > .17 || this.move.m.loose && this.move.t > this.move.m.loose), chain = this.state === 'act' && this.move.key === 'z' && this.move.t > this.move.m.chain;
    /* 기본 공격이 나간 뒤에는 빗나갔어도 스킬로 이어진다 */
    const after = this.state === 'act' && this.move.key === 'z' && this.move.i >= this.move.m.ev.length && this.move.t > .17;
    if (!free && !cancel && !chain && !after) return;
    if (free || cancel || after) {
      if (this.gauge >= 100 && !G.hz && !G.noUlt && c.take('f')) { this.faceFoe(G.foe(this)); return this.start(G, 'f'); }
      for (const k of ['a', 's', 'd']) if (this.wait(k) <= 0 && !(this.K.lock && this.K.lock(this, k, G)) && c.take(k)) { if (G.openMenu(this, k)) return; this.faceFoe(G.foe(this)); return this.start(G, k); }
      /* Space가 대시가 아닌 고유 기술(ev)인 무장은 묶여 있어도 제자리에서 쓸 수 있다 */
      if ((free || cancel || this.M.dash.ev) && this.cd.dash <= 0 && (this.loose || this.M.dash.ev) && c.take('dash')) { if (!this.M.dash.ev) return this.dash(G); this.faceFoe(G.foe(this)); return this.start(G, 'dash'); }
    }
    if (c.buf.z > 0 && (free || chain)) { c.take('z');
      if (free && this.run && this.loose) { const d = this.daze > 0 ? (G.foe(this).x > this.x ? -1 : 1) : Math.sign(this.vx) || this.face; this.face = d; this.start(G, 'z', 2); this.rush = .2; Sound.play('run'); G.fx.smoke(this.x, this.y, 7, '#c8b8b4', { vx: -d * 60 }); return; }   // 달리며 베기
      this.faceFoe(this.near(G)); return this.start(G, 'z', chain ? this.zi + 1 : 0); }
    if (free && this.loose && c.take('jump')) { const run = this.run; this.go('jump'); this.vz = 440; this.z = this.fl + .1; this.vx = c.x * this.C.spd * (run ? 1.75 : 1.1); this.vy = 0; this.run = false; this.aa = null; this.sq = .16; this.setAnim('jump'); Sound.play('jump'); G.fx.smoke(this.x, this.y, 4, '#b8a8a4'); }
  }
  /* 공중 공격 */
  airAttack(G) {
    this.aa = { t: 0 }; this.setAnim('jz'); this.faceFoe(G.foe(this)); this.doll.eye = 'yell'; if (this.char === 'gangmu') Sound.play('heavy');
  }
  airTick(G, dt) {
    const a = this.aa; if (!a || a.done) return; a.t += dt; if (a.t < .09) return; a.done = 1; const s = this.face;
    if (this.K.air) this.K.air(this, G);
    else if (this.char === 'gangmu') { G.fx.slash(this.x + s * 24, scr(this, 44), s, { pal: 'red', r: 62, a0: -130, a1: 84, th: .55, y: this.y + 1 }); G.strike(this, { x0: -8, x1: 84, dy: 20, z0: -90, z1: 80 }, { dmg: 34, kb: 110, stun: .42, stop: .09 }); }
    else if (this.char === 'seorin') { Sound.play('jade'); G.fx.slash(this.x + s * 14, scr(this, 46), s, { pal: 'jade', r: 40, a0: -120, a1: 80, y: this.y + 1 }); jadeWave(G, this, { v: 470, vz: -210, life: .4, r: 26, d: { dmg: 28, kb: 110, stun: .38, stop: .06 } }); }
    else { Sound.play('arrow'); for (const q of [0, .5]) arrow(G, this, { v: 780, vz: -430 + q * 260, life: .4, d: { dmg: q ? 11 : 17, kb: 90, stun: .34, stop: .05 } }); this.vx -= s * 60; }
  }
  dash(G) {
    const c = this.ctrl, [v, d, cd] = this.C.dash; let x = c.x, y = c.y; if (!x && !y) x = this.face; if (this.daze > 0 && this.char === 'ondal') x = (G.foe(this).x > this.x ? -1 : 1) * (Math.abs(x) || 1); const n = Math.hypot(x, y); this.go('dash'); this.dd = [x / n * v, y / n * v * .5]; this.dt = d; this.cd.dash = cd; this.inv = Math.max(this.inv, d * .82); this.setAnim(x * this.face < 0 ? 'bdash' : 'dash', 1); this.run = false; Sound.play('dash'); G.fx.smoke(this.x, this.y, 9, '#c8b8b4', { w: 26, vx: -x * 70 }); G.fx.ring(this.x, this.y, 'dust', 6, 34, .2); this.sq = -.12;
    if (this.char === 'gangmu') Sound.play('horse'); if (this.char === 'seorin') { this.decoy = { x: this.x, y: this.y, z: 0, t: .75, cv: copyCanvas(this.doll.canvas), face: this.face }; } if (this.K.dash) this.K.dash(this, G);
  }
  /* 끈끈이: s 쪽 경기장 끝까지 끌려가 벽에 붙는다 */
  glue(s) { this.go('stick'); this.move = null; this.stickS = s; this.glued = 0; this.face = -s; this.vz = 0; this.root = this.bind = 0; this.aa = null; this.run = false; this.setAnim('hit', .05); this.doll.eye = 'shut'; }
  hurt(G, d, from) {       // 맞았을 때 true
    /* 땅을 치는 기술(ground)은 넘어져 있거나 막 일어난 상대도 맞힌다. 누운 상대는 70%만 받고 다시 뜨지 않는다 */
    const low = d.ground && (this.state === 'down' || this.state === 'getup'), up = d.ground && this.wake > 0 && this.state === 'free';
    if (!low && !up && (this.inv > 0 || ['down', 'getup', 'ko'].includes(this.state))) { if (this.inv > 0 && this.state !== 'air' && !(this.dodgeT > 0) && this.state !== 'getup' && this.state !== 'down') { this.dodgeT = .5; G.fx.word(this.x, this.y - this.z - 104, '회피', '#fff0a0'); if (this.K.dodged) this.K.dodged(this, G); } return false; }
    /* 풍월의 기세: 첫 공격 하나를 없던 일로 만든다 */
    if (!low && this.ward > 0) { this.ward = 0; G.stop = Math.max(G.stop, .06); Sound.play('chime'); Sound.play('mok', 1.3); G.fx.ring(this.x, scr(this, 46), 'gold', 46, 14, .26, 1); G.fx.burst(this.x, scr(this, 46), 14, 'gold', 170); G.fx.word(this.x, scr(this, 108), '무효!', '#ffe07a'); return true; }
    if (!low && this.K.soak && this.K.soak(this, G, d, from)) return true;
    this.combo++; this.comboT = 1.1; const sc = Math.max(G.ultBy === from ? .82 : .4, 1 - (this.combo - 1) * .07); let dmg = d.dmg * this.C.def * sc * (low ? .7 : 1) * (this.shield > 0 ? .45 : 1) * (this.K.armor ? this.K.armor(this, G, from) : 1); dmg = Math.max(1, Math.round(dmg));
    this.hp = Math.max(0, this.hp - dmg); this.flash = .045;
    const ult = G.ultBy === from, lv = this.hp <= 0 || ult && d.big ? 3 : d.big ? 2 : d.dmg >= 24 ? 1 : 0, sd = d.face || (this.x >= from.x ? 1 : -1); this.jit = [1, 1, 2, 3][lv]; this.sq = 0; G.onHurt && G.onHurt(this, lv, sc); from.gauge = Math.min(100, from.gauge + (from.move && from.move.key === 'f' || G.ultBy === from ? 0 : dmg * .115)); this.gauge = Math.min(100, this.gauge + dmg * .085); from.dealt = (from.dealt || 0) + dmg;
    const hy = scr(this, low ? 14 : (this.doll.B.mid || 50) + (Math.random() - .5) * 16), hx = this.x - sd * 8; G.fx.number(this.x, scr(this, 88), dmg, this.side ? '#ffd84a' : '#ff8a6a', lv > 1);
    G.fx.impact(hx, hy, sd, lv, lv > 1 ? 'hit' : from.C.pal); G.fx.sparks(hx, hy, [6, 9, 16, 24][lv], lv > 1 ? 'hit' : from.C.pal, [240, 300, 420, 540][lv], sd); if (lv) G.fx.ring(hx, hy, from.C.pal, 6, [0, 26, 48, 80][lv], .2, 1);
    if (this.z < 6) G.fx.smoke(this.x, this.y, lv * 2 + 2, '#c0b0ac', { w: 22, vx: sd * 50 });
    G.stop = Math.max(G.stop, HITSTOP[lv], (d.stop || 0) * (ult ? .8 : 1)); G.fx.shake = Math.max(G.fx.shake, SHAKE[lv]); G.fx.kick = sd * KICK[lv]; G.fx.zoom = Math.max(G.fx.zoom, ZOOM[lv]); G.fx.at = [this.x - G.cam, hy]; if (lv > 1) G.dk = lv > 2 ? .6 : .34;
    Sound.play(lv > 1 ? 'big' : from.K.hit || { gangmu: 'cut', seorin: 'hit', yuha: 'thud' }[from.char], 1 + Math.min(8, this.combo) * .05); if (from.move) from.move.hit = true; if (from.combo2T > 0) from.hits++; else from.hits = 1; from.combo2T = 1.1;
    const dir = d.out !== undefined ? (this.x >= d.out ? 1 : -1) : d.face || 1, dead = this.hp <= 0;
    if (!dead) {
      if (low) { this.sq = -.14; if (d.root) { this.root = d.root; G.fx.word(this.x, scr(this, 60), '속박', '#9cf0e0'); } return true; }
      if (this.shield > 0) { G.fx.burst(this.x, scr(this, 30), 8, 'stone', 130); this.vx = dir * d.kb * .15; return true; }
      /* 스킬을 쓰는 동안에는 맞아도 끊기지 않는다. 피해, 속박, 밀치기(shove)는 그대로 받고 궁극기에는 끊긴다 */
      const mv = this.state === 'act' && this.move, ar = mv && mv.m.armor, cast = mv && mv.key !== 'z' && !ult; if (d.shove && this.state !== 'stick' && (this.firm > 0 || cast || ar && mv.t > ar[0] && mv.t < ar[1])) { this.shoveV = dir * d.shove; this.shoved = .26; } if (ar && mv.t > ar[0] && mv.t < ar[1]) { if (this.K.stood) this.K.stood(this, G); return true; } if (this.state === 'stick' || this.state === 'held') return true;
      if (this.firm > 0) { G.fx.burst(this.x, scr(this, 40), 7, 'gold', 120); if (!d.shove) this.vx += dir * d.kb * .08; if (d.root) { this.root = d.root; G.fx.word(this.x, scr(this, 112), '속박', '#9cf0e0'); } return true; }
      if (cast) { G.fx.burst(this.x, scr(this, 40), 6, this.C.pal, 120); if (d.root) { this.root = d.root; G.fx.word(this.x, scr(this, 112), '속박', '#9cf0e0'); } return true; }
    }
    this.move = null; this.doll.eye = 'shut'; if (d.root) { this.root = d.root; G.fx.word(this.x, scr(this, 112), '속박', '#9cf0e0'); }
    this.hard = lv > 1 && d.launch ? 1 : 0; this.wb = false; this.aa = null; this.run = false; this.rush = 0;
    if (dead) { this.go('air'); this.setAnim('blow', .04); this.vz = 270; this.hard = 1; this.z = Math.max(this.z, 1); this.vx = dir * 250; this.vy = 0; G.ko(this); return true; }
    const air = this.z > 0 || this.state === 'air'; if (!air && !d.launch && !d.root && this.combo > 13 && G.ultBy !== from) { d = { ...d, launch: 170, kb: Math.max(150, d.kb) }; this.juggle = 5; }   // 땅에서 끝없이 묶이지 않게 풀어 준다
    if (d.launch || air) { if (air) this.juggle++; if (this.state !== 'air' || lv > 1) this.setAnim(lv > 1 && d.kb >= 150 ? 'blow' : 'air', .04); this.go('air'); this.vz = d.launch ? d.launch * 1.15 * (air ? .8 : 1) : Math.max(this.vz, 140); this.z = Math.max(this.z, .5); this.vx = dir * d.kb * (air && !d.launch ? .6 : 1.15); this.vy = 0; if (this.juggle > 5) this.inv = 1.6; }
    else { const again = this.state === 'hit' && this.st < .3 && lv < 2; this.go('hit'); this.stun = d.stun; this.vx = dir * d.kb * 2.5; this.vy = 0; this.setAnim(again ? this.anim : d.hit2 ? 'hit2' : 'hit', .045); }   // 잇달아 맞을 때는 같은 자세로 버텨 까딱거리지 않게 한다
    return true;
  }
  update(G, dt) {
    const c = this.ctrl, o = G.foe(this); this.st += dt; this.at += dt * (this.state === 'act' ? this.rate : 1); this.sq *= Math.exp(-dt * 15); c.tick(dt); if (this.state === 'act' && this.move.key === 'f' && !this.move.go) this.at = Math.min(this.at, ULT_HOLD);
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt); if (this.spell && !['hit', 'down', 'getup'].includes(this.state)) this.spell = 0; if (!this.spell) for (const k of ['bind', 'daze']) this[k] = Math.max(0, (this[k] || 0) - dt); for (const k of ['inv', 'root', 'shield', 'haste', 'comboT', 'combo2T', 'dodgeT', 'rush', 'skidT', 'shoved', 'wake', 'wet', 'burnT', 'gripT', 'slowT', 'ward']) this[k] = Math.max(0, (this[k] || 0) - dt); for (const k in this.cc) this.cc[k].t -= dt; if (this.shield > 0) this.shieldT += dt;
    if (this.comboT <= 0 && !['hit', 'air', 'down'].includes(this.state)) this.combo = 0; this.hpLag = Math.max(this.hp, this.hpLag - dt * (this.comboT > .5 ? 0 : this.C.hp * .55)); if (this.decoy && (this.decoy.t -= dt) <= 0) this.decoy = null; for (const h of this.ghosts) h.t -= dt; this.ghosts = this.ghosts.filter(h => h.t > 0);
    if (G.phase === 'fight') this.act(G);
    switch (this.state) {
      case 'free': {
        /* 보스전: 발판 끝에서 떨어지기 */
        if (G.boss) { if (this.z > this.fl + 1) { this.go('jump'); this.vz = 0; this.setAnim('jump'); break; } this.z = this.fl; }
        /* C로 앉기. 대전에서는 가슴보다 높이 날아오는 공격(high)이 머리 위로 지나간다 */
        this.duck = G.phase === 'fight' && !!c.duck; if (this.duck) { this.juggle = 0; this.doll.eye = 'open'; this.vx *= .7; this.vy *= .7; this.run = false; this.rw = this.wm = 0; if (this.anim !== 'duck') this.setAnim('duck', .06); break; }
        const live = G.phase === 'fight'; this.juggle = 0; this.doll.eye = 'open'; const mx = live && this.loose ? c.x : 0, my = live && this.loose ? c.y : 0, n = mx && my ? .8 : 1, was = this.run;
        this.run = !!(c.run && (mx || my)); if (this.run && !was) { Sound.play('run'); this.sq = -.1; G.fx.smoke(this.x, this.y, 8, '#c8b8b4', { w: 20, vx: -mx * 60 }); }
        if (was && !this.run && live && Math.abs(this.vx) > 190 && !mx) { this.skidT = .2; this.setAnim('skid', 1); Sound.play('skid'); G.fx.smoke(this.x + this.face * 12, this.y, 7, '#c8b8b4', { vx: this.face * 60 }); }
        if (this.run && mx) this.face = mx; else if ((live || G.phase === 'intro') && this.skidT <= 0) this.faceFoe(o);
        const sp = this.C.spd * (this.haste > 0 ? 1.3 : 1) * (this.K.pace ? this.K.pace(this) : 1) * (this.run ? 1.9 : 1) * (this.wet > 0 ? OB.slow : 1) * (this.slowT > 0 ? this.slowK : 1), ac = 1 - Math.exp(-dt * (this.skidT > 0 ? 9 : 24)); this.vx = lerp(this.vx, mx * sp * n * (mx * this.face < 0 ? .86 : 1), ac); this.vy = lerp(this.vy, my * sp * .6 * n, ac); this.rw = lerp(this.rw, this.run ? 1 : 0, .28);
        const v = Math.abs(this.vx) + Math.abs(this.vy) * 1.4, w0 = this.walk; this.wm = lerp(this.wm, this.skidT > 0 ? 0 : clamp(v / 90), .3); this.walk += dt * (this.vx * this.face < -8 ? -1 : 1) * v * stepRate(this.char, this.rw);
        if (this.run) { if (Math.floor(w0 / Math.PI) !== Math.floor(this.walk / Math.PI)) { Sound.play('step'); G.fx.smoke(this.x - this.face * 10, this.y, 2, '#c0b0ac', { s: 5, vx: -this.face * 40 }); } if ((this.gt = (this.gt || 0) + 1) % 5 === 0) G.ghost(this, this.C.color, .14); }
        if (this.anim === 'skid' && this.skidT <= 0 || this.anim === 'land' && this.at > .18) this.setAnim('idle'); else if (this.anim !== 'skid' && this.anim !== 'land' && this.anim !== 'intro' && this.anim !== 'win' && this.anim !== 'lose' && this.anim !== 'getup' && this.anim !== 'idle') this.setAnim('idle'); if ((this.anim === 'intro' && live) || (this.anim === 'getup' && this.at > .34) || (this.anim === 'land' && v > 60)) this.setAnim('idle'); break;
      }
      case 'jump': if (G.steer) this.vx = lerp(this.vx, c.x * this.C.spd * (c.run ? 1.5 : 1.1), 1 - Math.exp(-dt * 7)); this.air(dt); if (!this.aa && this.st > .06 && this.z > 8 && G.phase === 'fight' && c.take('z')) this.airAttack(G); this.airTick(G, dt); if (this.z <= this.fl && this.vz <= 0) { this.go('free'); this.aa = null; this.sq = -.16; this.vx *= .4; this.setAnim('land', 1); Sound.play('land'); G.fx.smoke(this.x, this.y, 8, '#b8a8a4', { w: 34 }); } break;
      case 'dash': { this.vx = this.dd[0] * (this.st > this.dt * .7 ? .55 : 1); this.vy = this.dd[1]; if ((this.gt = (this.gt || 0) + 1) % 2 === 0) G.ghost(this, this.C.color, .26); if (this.char === 'seorin') G.fx.burst(this.x, this.y - 14, 2, 'jade', 50, { g: 60, w: 24, h: 40 }); else if (this.char === 'gangmu') G.fx.smoke(this.x, this.y, 1, '#c8a49a', { s: 7 }); if (this.st >= this.dt) { this.go('free'); if (c.x || c.y) { this.vx *= .5; this.vy *= .5; } else { this.vx *= .3; this.vy *= .3; } this.setAnim('idle'); } break; }
      case 'act': {
        const mv = this.move, m = mv.m; mv.t += dt * this.rate; if (mv.key === 'f' && !mv.go) { mv.t = Math.min(mv.t, ULT_HOLD); this.vx *= .8; this.vy *= .8; break; } if (mv.key !== 'f' && mv.key !== 'd' && this.char !== 'seorin' && mv.t > .1 && mv.t < (mv.key === 'z' ? .27 : .4) && (this.gt = (this.gt || 0) + 1) % 2 === 0) G.ghost(this, this.C.light, .1); while (this.move === mv && mv.i < m.ev.length && mv.t >= m.ev[mv.i][0]) m.ev[mv.i++][1](this, G); if (this.move !== mv) break;
        if (m.tick) m.tick(this, G, mv.t); else if (this.rush > 0) { this.vx = this.face * this.C.spd * 2.5; this.vy *= .8; } else { this.vx *= Math.exp(-dt * 9); this.vy *= Math.exp(-dt * 12); } if (mv.t >= m.dur) { this.move = null; this.go('free'); if (mv.key === 'f') { this.inv = .3; } this.setAnim('idle'); } break;
      }
      case 'hit': this.vx *= Math.exp(-dt * 9.2); if (this.wallStun > 0 && Math.abs(this.vx) > 60 && (this.x <= FLOOR.x0 + 1 && this.vx < 0 || this.x >= FLOOR.x1 - 1 && this.vx > 0)) { const s = Math.sign(this.vx); this.stun = this.st + this.wallStun; this.wallStun = 0; this.vx = 0; Sound.play('wall'); G.fx.shake = Math.max(G.fx.shake, 6); G.fx.impact(this.x + s * 12, scr(this, 44), -s, 1, 'stone'); G.fx.word(this.x, scr(this, 112), '벽 충돌', '#ffd0a0'); } if (this.st >= this.stun) { this.go('free'); this.wallStun = 0; this.setAnim('idle', .16); } break;
      case 'dizzy': this.vx *= Math.exp(-dt * 9); this.vy = 0; if (this.z > this.fl) this.air(dt); if (this.st > .22) this.at = .27 + Math.sin(this.st * 6) * .07; if (this.st >= this.stun) { this.go('free'); this.setAnim('idle', .16); } break;
      case 'air': this.air(dt, this.vz < 0 ? 1.35 : 1); if (!this.wb && Math.abs(this.vx) > 210 && (this.x <= FLOOR.x0 + 1 && this.vx < 0 || this.x >= FLOOR.x1 - 1 && this.vx > 0)) { const s = Math.sign(this.vx); this.wb = true; this.vx *= -.16; this.vz = Math.max(this.vz * .5, 110); Sound.play('wall'); G.stop = .1; G.fx.shake = 8; G.fx.kick = s * 9; G.fx.impact(this.x + s * 12, scr(this, 46), -s, 2, 'stone'); G.fx.burst(this.x + s * 12, scr(this, 40), 18, 'stone', 260, { dir: s > 0 ? 180 : 0, spread: 130 }); }
        if (this.z <= this.fl && this.hard) { this.hard = 0; this.vz = 84; this.z = .1; this.vx *= .45; Sound.play('wall'); G.fx.shake = Math.max(G.fx.shake, 6); G.fx.crack(this.x, this.y, 30); G.fx.smoke(this.x, this.y, 14, '#b8a8a4', { w: 60 }); G.fx.burst(this.x, this.y, 12, 'stone', 170, { up: 90 }); this.setAnim('down', .07); }
        else if (this.z <= this.fl) { this.go(this.hp > 0 ? 'down' : 'ko'); if (this.anim !== 'down') this.setAnim('down', .07); this.vx *= .35; Sound.play('land'); G.fx.smoke(this.x, this.y, 9, '#b8a8a4', { w: 50 }); G.fx.shake = Math.max(G.fx.shake, 2); } break;
      case 'down': this.vx *= Math.exp(-dt * 7); this.inv = .2; if (this.st > .42 + this.lie) { this.lie = 0; this.go('getup'); this.setAnim('getup'); this.doll.eye = 'open'; } break;
      case 'getup': this.vx = 0; this.inv = .4; if (this.st > .26) { this.go('free'); this.combo = 0; this.wake = .4; } break;
      case 'ko': this.vx *= Math.exp(-dt * 7); break;
      case 'held': {
        const h = this.grab, q = h && h.state === 'act' && h.move && h.move.m.grip && G.phase === 'fight' ? h.move.m.grip(h.move.t, h) : null; if (!q) { this.letGo(); break; }
        for (const k of ['z', 'a', 's', 'd', 'dash']) if (c.take(k)) this.tug += .13; const ai = G.ai[this.side]; if (ai) this.tug += dt * [.12, .3, .5][ai.lv];
        this.vx = this.vy = 0; this.face = -h.face; this.x = h.x + h.face * q.x; this.y = h.y + (q.y || .5); this.z = (h.z || 0) + q.z; this.holdRot = q.rot; break;
      }
      case 'stick': {
        const s = this.stickS, W = s > 0 ? FLOOR.x1 : FLOOR.x0; this.vy = 0; this.doll.eye = 'shut';
        if (!this.glued) { this.vx = s * 980; this.z = lerp(this.z, 16, .25); this.at = .08; if ((this.gt = (this.gt || 0) + 1) % 2 === 0) G.ghost(this, '#f4c050', .2); G.fx.smoke(this.x, this.y, 1, '#c8bca8', { s: 7 }); if (Math.abs(this.x - W) < 4 || this.st > 1.3) { this.glued = 1; this.st = 0; this.vx = 0; Sound.play('wall'); G.stop = Math.max(G.stop, .1); G.fx.shake = Math.max(G.fx.shake, 7); G.fx.kick = s * 8; G.fx.impact(this.x + s * 12, scr(this, 46), -s, 1, 'stone'); resinSplash(G, this.x + s * 12, scr(this, 46), 22); G.fx.word(this.x, scr(this, 112), '끈끈이!', '#ffe07a'); } }
        else { this.vx = 0; this.x = W; const left = 3 - this.st; this.z = left < .14 ? Math.max(0, 16 * left / .14) : 16; this.at = .09 + (this.flash > 0 ? -.05 : 0) + Math.sin(this.st * 22) * .012 * (left < .8 ? 3 : 1); if (left <= 0 || G.phase !== 'fight') { this.z = 0; this.stickS = this.glued = 0; this.combo = 0; this.go('free'); this.inv = .5; this.setAnim('land', 1); Sound.play('land'); resinSplash(G, this.x, scr(this, 30), 10); } }
        break;
      }
    }
    if (this.state !== 'free') this.duck = false;
    if (this.shoved > 0 && ['free', 'act', 'dash'].includes(this.state)) { this.vx = this.shoveV * clamp(this.shoved * 6); G.fx.smoke(this.x, this.y, 1, '#c8b8b4', { s: 6 }); }   // 넘어지지 않는 상대가 발을 끌며 밀려난다
    this.x = clamp(this.x + this.vx * dt, FLOOR.x0, FLOOR.x1); this.y = clamp(this.y + this.vy * dt, FLOOR.y0, FLOOR.y1); this.animate(dt);
  }
  air(dt, k = 1) { this.vz -= 1420 * k * dt; this.z = Math.max(this.fl, this.z + this.vz * dt); }
  animate(dt) {
    const p = this.pose, I = IDLE[this.char], t = this._t || (this._t = {});
    if (this.anim === 'idle') {
      const w = this.wm * (this.state === 'free' ? 1 : 0), ph = this.walk, W = GAIT[this.char], S = W.S; Object.assign(t, POSE0, I); W.idle(t, this.doll.t, 1 - w); const q = { ax: Math.cos(ph) * S - 2, ay: -Math.max(0, -Math.sin(ph)) * W.up, bx: -Math.cos(ph) * S + 2, by: -Math.max(0, Math.sin(ph)) * W.up };
      for (const k in q) t[k] = lerp(t[k], q[k], w); t.hy += w * (Math.abs(Math.cos(ph)) * W.bob - W.bob * .5); t.ln += w * W.ln * Math.sign(this.vx * this.face || 1); t.ny += Math.sin(ph * 2) * w * W.arm * .4; t.fx += Math.cos(ph) * w * W.arm;
      if (W.gait) W.gait(t, w, ph, this.rw * w); else if (this.rw > .02) { const r = RUN[this.char], k = this.rw, cs = Math.cos(ph), sn = Math.sin(ph), q2 = { ln: r.ln, hd: r.hd, hy: r.hy - Math.abs(sn) * 7, hx: r.hx, nx: r.nx - cs * r.swingN, ny: r.ny - Math.abs(cs) * 4, fx: r.fx + cs * r.swingF, fy: r.fy - Math.abs(cs) * 5, w: r.w + cs * 5, ax: cs * r.S - 3, ay: -Math.max(0, -sn) * r.up - (cs < 0 ? -cs * 6 : 0), bx: -cs * r.S - 3, by: -Math.max(0, sn) * r.up - (cs > 0 ? cs * 6 : 0) }; for (const i in q2) t[i] = lerp(t[i], q2[i], k); }
    } else { samplePose(animKeys(this.char, this.anim), this.at, t); if (this.anim === 'a' && this.char === 'gangmu' && this.at > .2 && this.at < .82) { const ph = this.at * 26; t.ax = Math.cos(ph) * 24; t.ay = -Math.max(0, -Math.sin(ph)) * 14; t.bx = -Math.cos(ph) * 24; t.by = -Math.max(0, Math.sin(ph)) * 14; } }
    if (this.state === 'held') { t.rot = this.holdRot; this.prev.rot = this.holdRot; }
    const k = clamp(this.at / (this.snap === 1 ? .02 : this.snap || .05)); mixPose(this.prev, t, smooth(k), p); this.doll.pose = p; this.doll.tick(this.vx * this.face, this.vz);
  }
  draw(G, g) {
    const jt = G.stop > 0 && this.jit ? (G.fr & 2 ? 1 : -1) * Math.ceil(this.jit * Math.min(1, G.stop / .1)) : 0, d = this.doll, X = Math.round(this.x) + jt, Y = Math.round(this.y - this.z), F = this.face; d.P.s = 1.1 * (.93 + .15 * (this.y - FLOOR.y0) / (FLOOR.y1 - FLOOR.y0)); d.render();
    const q = Math.abs(this.sq) < .025 ? 0 : this.sq, blit = (cv, x, y, f) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(f * (1 - q), 1 + q); g.drawImage(cv, -124, -212); g.restore(); };
    g.globalAlpha = .34; const sr = 27 * (1 - clamp(this.z / 240) * .5); ellFill(g, X, this.y + 1, this.state === 'down' || this.state === 'ko' ? 44 : sr, 6, '#0c0618'); g.globalAlpha = 1;
    for (const h of this.ghosts) { g.globalAlpha = h.t / h.m * .5; blit(h.cv, h.x, h.y, h.face); } g.globalAlpha = 1; if (this.decoy) { g.globalAlpha = Math.min(1, this.decoy.t * 2) * .6; blit(tinted(this.decoy.cv, '#8ce6dc', .55), this.decoy.x, this.decoy.y, this.decoy.face); g.globalAlpha = 1; }
    if (this.gauge >= 100 && this.state !== 'ko') { const c = PAL[this.C.pal]; g.globalAlpha = .6; ellRing(g, X, this.y + 1, 30 + Math.sin(G.t * 6) * 2, 8, c[1], 1, 10, G.t); g.globalAlpha = 1; if (Math.random() < .25) G.fx.burst(this.x, this.y, 1, this.C.pal, 26, { g: -120, w: 46, life: .7 }); }
    if (this.haste > 0) glow(g, X, Y - 46, 62, '#ffc23c', .35); if (this.shield > 0) { const u = EASE.back(clamp(this.shieldT * 5)) * clamp(this.shield * 5), s = fortSpr(1), h = Math.round(s.height * clamp(u)); g.globalAlpha = .62; if (h > 0) g.drawImage(s, 0, 0, s.width, h, X - 62, Math.round(this.y) - h + 2, s.width, h); g.globalAlpha = 1; }
    if (this.firm > 0) { const k = clamp(this.firm * 4); glow(g, X, Y - 44, 58, '#ffc23c', .42 * k); g.globalAlpha = .85 * k; ellRing(g, X, this.y + 1, 32, 10, PAL.gold[1], 2, 8, G.t * .8); ellRing(g, X, this.y + 1, 25, 8, PAL.gold[0], 1); g.globalAlpha = 1; }
    if (this.state === 'stick') drawResin(g, this, X, 0, G.t); if (this.aura && !['down', 'ko'].includes(this.state)) drawAura(g, X, Y - (this.doll.B.mid || 50) - 4, G.t, .62);
    if (this.K.under) this.K.under(this, G, g, X, Y); if (this.move && this.move.m.under) this.move.m.under(this, G, g, this.move.t);
    if (this.flash > 0) blit(tinted(d.canvas, '#ffffff', .8), X, Y, F); else if (this.inv > 0 && this.state === 'getup' && (G.t * 30 | 0) & 1) { g.globalAlpha = .6; blit(d.canvas, X, Y, F); g.globalAlpha = 1; } else blit(d.canvas, X, Y, F);
    if (this.shield > 0) { const u = clamp(EASE.back(clamp(this.shieldT * 5)) * clamp(this.shield * 5)), s = fortSpr(0), h = Math.round(38 * u); g.globalAlpha = .9; if (h > 0) g.drawImage(s, 0, 55, s.width, h, X - 62, Math.round(this.y) + 8 - h, s.width, h); g.globalAlpha = 1; }
    if (this.root > 0) { for (let i = 0; i < 3; i++) { g.globalAlpha = .85; ellRing(g, X, this.y - 10 - i * 16, 25, 7, G.foe(this).char === 'yeonhwa' ? '#ff9cc0' : PAL.jade[1], 2, 12, G.t * (i & 1 ? 1 : -1)); } g.globalAlpha = 1; }
    if (this.state === 'stick') drawResin(g, this, X, 1, G.t);
    if (this.state === 'dizzy') { const hy = Y - topY(BODY[this.char]) * 1.1 + 4; for (let i = 0; i < 4; i++) { const a = G.t * 5 + i * TAU / 4, x = Math.round(X + Math.cos(a) * 19), y = Math.round(hy + Math.sin(a) * 5); g.fillStyle = '#6a3408'; g.fillRect(x - 3, y - 1, 7, 3); g.fillRect(x - 1, y - 3, 3, 7); g.fillStyle = '#ffe07a'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } }
    if (this.K.over) this.K.over(this, G, g, X, Y); const br = G.foe(this).K.brand; if (br) br(this, G, g, X);
  }
}

/* =====================================================================
   CPU: 거리·깊이·상대 행동을 보고 판단한다. 캐릭터마다 선호 거리와 기술 선택이 다르다.
   ===================================================================== */
const LEVELS = [{ name: '쉬움', think: .36, react: .15, aggr: .46, pay: 1 }, { name: '보통', think: .18, react: .42, aggr: .78, pay: 1.4 }, { name: '어려움', think: .09, react: .72, aggr: 1, pay: 2 }];
class CPU {
  constructor(f, lv) { this.f = f; this.fool = null; this.lv = lv; this.L = LEVELS[lv]; this.t = .5; this.mx = this.my = 0; this.lane = 1; this.mode = 'orbit'; this.modeT = 0; this.dodge = 0; }
  update(G, dt) {
    const f = this.f, c = f.ctrl, K = f.K, foe = G.foe(f), o = this.fool && !this.fool.dead && this.fool.hp > 0 ? this.fool : G.aim(f, 1), L = this.L, R = Math.random, dx = Math.abs(o.x - f.x), dy = o.y - f.y, ady = Math.abs(dy), to = Math.sign(o.x - f.x) || 1; this.t -= dt; this.dodge -= dt; this.modeT -= dt; this.sit = Math.max(0, (this.sit || 0) - dt); c.duck = this.sit > 0; if (c.duck) return;
    /* 궁극기 예고: 알아챈 뒤 가장 가까운 안전한 자리로 뛴다 */
    const hz = G.hz; if (hz && hz.f === foe) {
      if (this.hz !== hz) { this.hz = hz; this.wise = R() < [.42, .74, .93][this.lv]; this.lag = [.3, .19, .1][this.lv] + R() * .08; this.spot = null; }
      if (this.wise && hz.t > this.lag) {
        const inside = hz.Z.has(f, 10); if (inside && K.brace && K.brace(f, c, G, hz)) return;
        if (!inside) { c.x = c.y = c.run = 0; return; } const vx = f.C.spd * (this.lv ? 1.8 : 1), vy = vx * .6;
        if (!this.spot) { let best = 9; for (let y = FLOOR.y0 + 1; y <= FLOOR.y1; y += 6) for (let i = -28; i <= 28; i++) { const x = f.x + i * 13; if (x < FLOOR.x0 + 2 || x > FLOOR.x1 - 2 || hz.Z.has({ x, y }, 13)) continue; const t = Math.hypot((x - f.x) / vx, (y - f.y) / vy); if (t < best) { best = t; this.spot = [x, y]; } } }
        if (this.spot) { const [sx, sy] = this.spot; c.x = Math.abs(sx - f.x) > 7 ? Math.sign(sx - f.x) : 0; c.y = Math.abs(sy - f.y) > 4 ? Math.sign(sy - f.y) : 0; c.run = this.lv ? 1 : 0; if (!f.M.dash.ev && f.cd.dash <= 0 && (Math.abs(sx - f.x) > 60 || Math.abs(sy - f.y) > 16) && (hz.t > .24 || R() < .1)) c.press('dash'); return; }
      }
    }
    /* 위협 감지 */
    if (this.dodge <= 0 && f.state === 'free') {
      let th = null, hi = 0; for (const e of G.ents) if (e.owner === foe) { const ex = f.x - e.x; if (e.vx && Math.sign(e.vx) === Math.sign(ex) && Math.abs(ex) < 240 && Math.abs(e.y - f.y) < 22) { th = 'shot'; hi = e.high; } else if (!e.vx && e.z === 0 && Math.abs(ex) < 70 && Math.abs(e.y - f.y) < 34) th = 'zone'; } if (!th && foe.state === 'act' && dx < 105 && ady < 20 && (foe.char === 'gangmu' || foe.K.close)) th = 'melee'; if (!th) for (const u of foe.units) if (u.danger && Math.abs(u.x - f.x) < 150 && Math.abs(u.y - f.y) < 26) th = 'zone';
      if (th) { this.dodge = .4; if (R() < L.react) { this.t = .24; const up = f.y > 275 ? -1 : 1; if (K.guard && K.guard(f, c, G, th, this)) { this.mx = this.my = 0; } else if (f.char === 'gangmu' && f.cd.d <= 0 && R() < .45) c.press('d'); else if (R() < (f.M.dash.ev ? .8 : .42) && f.cd.dash <= 0 && (!f.M.dash.ev || th === 'melee' || f.char === 'seorin' && th === 'shot')) { const near = f.M.dash.ev && K.close; this.my = near ? 0 : up; this.mx = near ? to : th === 'shot' ? 0 : -to; c.x = this.mx; c.y = this.my; c.press('dash'); } else if (th === 'shot' && R() < .3) { if (hi && R() < .5) this.sit = .34; else c.press('jump'); } else { this.my = up; this.mx = th === 'zone' ? (f.x > WORLD / 2 ? -1 : 1) : 0; } } }
    }
    c.run = dx > f.C.far + 105 && this.mx === to && f.state === 'free' && this.lv ? 1 : 0; if (f.state === 'jump' && !f.aa && dx < 150 && ady < 24 && f.vz < 160 && R() < .12) c.press('z');
    /* 콤보 잇기 */
    if (f.state === 'act' && f.move && f.move.key === 'z') { if (f.move.hit ? R() < L.aggr * .3 : R() < .04 * L.aggr) c.press('z'); if (f.move.hit && f.move.key === 'z' && f.zi === 1 && R() < (K.link ? .16 : .05) * L.aggr) K.link ? K.link(f, c) : c.press(['a', 's', 'd'][R() * 3 | 0]); }
    if (K.follow) K.follow(f, c, foe, L);
    if (this.t <= 0) {
      this.t = L.think * (.7 + R() * .8); const safe = !['down', 'getup', 'ko'].includes(foe.state), line = ady < 13, go = R() < L.aggr, far = K.near && foe.C.far > 150 ? K.near : f.C.far;
      if (this.modeT <= 0) { this.modeT = .7 + R() * 1.2; this.lane = R() < .5 ? -1 : 1; const cl = foe.units.filter(u => u.hurt); this.fool = cl.length && R() < [.6, .4, .22][this.lv] ? cl[R() * cl.length | 0] : null; const q = R(); /* 분신을 본체로 착각하기도 한다 */ this.mode = q < .55 * L.aggr + .1 ? 'align' : q < .85 ? 'orbit' : 'retreat'; if (foe.state === 'act' && foe.move && foe.move.t > foe.move.m.dur * .5) this.mode = 'align'; }
      /* 궁극기는 예고가 있으니 상대가 움직이기 어려울 때를 노린다 */
      if (f.gauge >= 100 && !G.hz && go && f.state === 'free' && (!K.fit || K.fit(f, foe, dx, ady))) { const stuck = ['hit', 'air', 'down', 'stick'].includes(foe.state) || foe.root > .3 || foe.bind > .3 || foe.slowT > 0; if (R() < (stuck ? .55 : .07)) { c.press('f'); return; } }
      if (!safe && foe.state !== 'ko' && f.state === 'free' && R() < L.aggr * .4) for (const k of ['s', 'd']) if (f.M[k].ground && f.char !== 'gangmu' && f.wait(k) <= 0 && (f.char === 'yuha' || k === 'd' && f.char === 'seorin' || (k === 's' ? dx > 34 && dx < 150 : dx < 300) && ady < 20)) { c.press(k); break; }   // 넘어진 상대에게 땅 기술
      if (safe && go && f.state === 'free') {
        if (this.lv && f.char !== 'seorin' && dx > 60 && dx < 150 && ady < 20 && R() < .07) { c.x = this.mx = to; c.press('jump'); return; }
        if (K.ai) K.ai(this, G, { f, c, o, foe, dx, ady, to, line, R });
        else if (f.char === 'gangmu') { if (dx < 80 && ady < 15) { if (f.cd.a <= 0 && R() < .15) c.press('a'); else c.press('z'); } else if (line && dx > 95 && dx < 270 && f.cd.a <= 0 && R() < .5) c.press('a'); else if (line && dx > 130 && f.cd.s <= 0 && R() < .5) c.press('s'); else if (f.cd.d <= 0 && dx < 130 && f.hp < foe.hp && R() < .16) c.press('d'); else if (dx > (foe.C.far > 150 ? 120 : 170) && f.cd.dash <= 0 && R() < (foe.C.far > 150 ? .5 : .25)) { c.x = to; c.y = 0; c.press('dash'); } }
        else if (f.char === 'seorin') { if (f.cd.dash <= 0 && (dx < 84 && ady < 28 ? R() < .6 : foe.C.far > 150 && dx > 130 && R() < (foe.haste > 0 || foe.state === 'act' ? .5 : .12))) c.press('dash'); else if (dx < 100 && f.cd.d <= 0 && R() < .4) c.press('d'); else if (dx > 40 && dx < 155 && ady < 26 && f.cd.s <= 0 && R() < .6) c.press('s'); else if (f.cd.d <= 0 && dx > 70 && R() < .35) c.press('d'); else if (f.cd.a <= 0 && dx > 100 && R() < .45) c.press('a'); else if (line && dx < 255 && R() < .82) c.press('z'); }
        else { if (f.cd.dash <= 0 && dx < 72 && ady < 24 && R() < .5) c.press('dash'); else if (f.cd.s <= 0 && line && dx < 440 && R() < .5) c.press('s'); else if (f.cd.dash <= 0 && (dx > 120 || foe.state === 'stick') && R() < .5) c.press('dash'); else if (line && dx > 110 && f.cd.a <= 0 && R() < .4) c.press('a'); else if (f.cd.d <= 0 && R() < .3) c.press('d'); else if (line && dx < 390) c.press('z'); }
      }
      const r = far + Math.sin(G.t * .9 + f.x * .01) * 18; let mx = 0, my = 0; const ty = this.mode === 'align' ? o.y : clamp(o.y + this.lane * 34, FLOOR.y0 + 4, FLOOR.y1 - 4);
      if (dx > r + 24) mx = to; else if (dx < r - 30) mx = -to; else if (this.mode === 'orbit' && R() < .4) mx = R() < .5 ? to : -to; if (this.mode === 'retreat' && dx < r + 80) mx = -to; if (!safe) mx = dx < far + 40 ? -to : 0;
      if (f.x < 80 && mx < 0 || f.x > WORLD - 80 && mx > 0) { mx = 0; this.mode = 'orbit'; } if ((f.char === 'gangmu' || K.close) && dx < 110) { if (Math.abs(dy) > 9) my = Math.sign(dy); if (dx > 46) mx = to; else mx = 0; } else if (Math.abs(ty - f.y) > 7) my = Math.sign(ty - f.y); this.mx = mx; this.my = my;
    }
    /* 이동 기술이 없는 무장은 상대가 넘어지거나 묶인 틈에 달려서 거리를 벌린다 */
    if (f.M.dash.ev && !K.close && this.lv && f.state === 'free' && dx < 170 && (['air', 'down', 'getup'].includes(foe.state) || foe.root > .3)) { const s = f.x < 150 && to > 0 ? 1 : f.x > WORLD - 150 && to < 0 ? -1 : -to; this.mx = s; this.my = s === to ? (f.y > 275 ? -1 : 1) : 0; c.run = 1; }
    c.x = this.mx; c.y = this.my;
  }
}

class Battle {
  constructor(o) {
    this.o = o; this.best = o.best === 3 ? 3 : 1; this.round = 0; this.fx = new FX(); this.p1 = new Fighter(o.p1, o.c1, 0); this.p2 = this.rival(o); this.ai = this.minds(o); this.stage = o.stage; this.t = 0; this.fr = 0; this.dk = 0; this.cam = CAMX / 2; this.dark = 0; this.leaves = Array.from({ length: 26 }, () => ({ x: Math.random() * WORLD, y: Math.random() * VH, v: 12 + Math.random() * 22, p: Math.random() * 9, c: stageOf(o.stage).leaf[Math.random() * 3 | 0] })); this.startRound();
  }
  /* 맞은편에 설 상대와 CPU. 보스전(21-boss.js)이 바꿔 쓴다 */
  rival(o) { return new Fighter(o.p2, o.c2, 1); }
  minds(o) { return [o.auto ? new CPU(this.p1, o.level) : null, new CPU(this.p2, o.level)]; }
  foe(f) { if (this.mir && this.mir.f === f) return this.mir.o; return f === this.p1 ? this.p2 : this.p1; }
  /* 돌아보라에 걸린 사람이 겨누는 자리: 상대의 정반대편 */
  mirror(f) { const o = this.foe(f), s = Math.sign(o.x - f.x) || f.side * -2 + 1; return { x: f.x - s * Math.max(Math.abs(o.x - f.x), 210), y: o.y, z: 0, vx: 0, vy: 0 }; }
  aim(f, real) { const o = this.foe(f); if (!real && f.daze > 0) return this.mirror(f); return o.decoy || o.units.find(u => u.taunt > 0) || o; }
  after(t, fn) { this.timers.push({ t, fn }); }
  /* f에게 날아오던 상대의 공격 가운데 가장 가까운 하나를 지운다(궁극기는 남는다). 지웠으면 true */
  wipe(f, r, x = f.x, y = f.y) { const o = this.foe(f); if (this.ultBy === o) return false; let b = null, n = r; for (const e of this.ents) if (e.owner === o && (e.vx || e.v) && e.life > 0 && Math.abs(e.x - x) < n && Math.abs(e.y - y) < 36) { b = e; n = Math.abs(e.x - x); } if (!b) return false; b.life = 0; this.fx.burst(b.x, scr(b), 12, 'jade', 140); this.fx.word(b.x, scr(b, 20), '지움', '#9cf0e0'); Sound.play('chime'); return true; }
  ghost(f, col, life) { f.ghosts.push({ cv: copyCanvas(tinted(f.doll.canvas, col, .75)), x: f.x, y: f.y - f.z, t: life, m: life, face: f.face }); }
  startRound() { this.round++; this.hz = null; this.posed = 0; this.fx.a = []; this.fx.p = []; this.p1.reset(); this.p2.reset(); this.ents = []; this.timers = []; this.obs = makeObs(this.stage); this.time = 99; this.menu = null; this.stop = 0; this.slow = 0; this.cine = null; this.ultBy = null; this.phase = 'intro'; this.pt = 0; this.said = 0; this.result = null; }
  /* 화면 흔들림: 캔버스를 통째로 움직여 가장자리가 비지 않게 살짝 키운다 */
  shakeCss() { const F = this.fx, s = F.shake, x = (F.kick + (s ? (Math.random() - .5) * s * 1.5 : 0)) * 2, y = (s ? (Math.random() - .5) * s * 1.1 : 0) * 2, z = F.zoom + Math.max(Math.abs(x) / 620, Math.abs(y) / 340); if (z < .002) return ''; const [a, b] = F.at; return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 + z).toFixed(4)})|${clamp(a, 120, 520) * 2}px ${clamp(b, 90, 270) * 2}px`; }
  startCine(f, m) { this.cine = { t: 0, f, m }; Sound.play('ult'); this.onCine && this.onCine(f, m); }
  /* 컷인이 끝나면 위험 구역을 바닥에 그리고 0.5초 뒤에 터뜨린다. 그동안 상대는 자유롭게 움직인다 */
  startWarn(f, m) { if (f.turned) this.mir = { f, o: this.mirror(f) }; f.zone = m.zone(f, this); if (this.mir) { const X = f.x, s = Math.sign(this.mir.o.x - X); const Q = f.zone.parts.map(p => y => { const q = p(y); if (!q) return q; const a = s > 0 ? Math.max(q[0], X) : q[0], b = s > 0 ? q[1] : Math.min(q[1], X); return b > a ? [a, b] : null; }); f.zone.parts.splice(0, 99, ...Q); } this.mir = null; f.turned = 0; this.hz = { f, m, Z: f.zone, t: 0, on: false, bp: 0 }; this.onWarn && this.onWarn(this.hz); }
  tickWarn(dt) {
    const h = this.hz; if (!h) return; h.t += dt; if (!h.on) { if (h.t > h.bp * WARN / 4) { h.bp++; Sound.play('warn', 1 + h.bp * .08); } if (h.t >= WARN) { h.on = true; this.ultBy = h.f; if (h.f.move) h.f.move.go = 1; } } else if (!h.f.move || h.f.move.key !== 'f') { this.hz = null; if (this.ultBy === h.f) this.ultBy = null; }
  }
  /* 궁극기의 타격: 위험 구역 안에 있는 상대만 맞는다 */
  ult(f, d) { const Z = f.zone, c = f.C.pal; for (let i = 0; i < 4; i++) { const p = Z.parts[Math.random() * Z.parts.length | 0], y = lerp(FLOOR.y0, FLOOR.y1, Math.random()), s = p(y); if (s) this.fx.burst(clamp(lerp(s[0], s[1], Math.random()), this.cam, this.cam + VW), y, 5, c, 120, { up: 70 }); } return this.strikeAt(f, 0, WORLD, 275, 99, 0, 300, { ...d, ground: 1, zone: Z }); }
  /* 사방 선택창: 사람이 조종하는 무장만 연다. 열려 있는 동안 싸움이 멈춘다 */
  openMenu(f, k) { const q = f.K.menu && f.K.menu[k]; if (!q || !this.onMenu || this.o.auto || this.ai[f.side]) return false; const m = q(f); if (!m) return false; this.menu = { ...m, f, k }; this.onMenu(this.menu); return true; }
  pickMenu(i) { const m = this.menu; this.menu = null; if (!m || i < 0) return; const f = m.f; f.want = m.L[i].v; f.faceFoe(this.foe(f)); f.start(this, m.k); }
  /* 공격 판정: 시전자 앞 상자 */
  strike(f, b, d) { const s = f.face, a = f.x + s * b.x0, c = f.x + s * b.x1; return this.strikeAt(f, Math.min(a, c), Math.max(a, c), f.y, b.dy, f.z + b.z0, f.z + b.z1, { ...d, face: s }); }
  strikeAt(f, xa, xb, y, dy, z0, z1, d) {
    if (this.phase !== 'fight') return false; strikeObs(this, xa, xb, y, dy, z0, d); const o = this.foe(f), inBox = q => (!d.zone || d.zone.has(q)) && !(d.high && q.duck) && !(q.x + BODY[q.char].hw < xa || q.x - BODY[q.char].hw > xb || Math.abs(q.y - y) > dy + (q.deep || 0) || q.z > z1 || q.z + 88 < z0); let r = false, cover = false;
    for (const u of o.units) if (u.hurt && !u.dead && inBox(u) && u.hurt(this, d, f)) { r = true; if (u.mode === 'guard' && this.ultBy !== f && (u.x - o.x) * (f.x - o.x) > 0) cover = true; }   // 막아선 분신이 본체 대신 맞는다
    return !cover && inBox(o) && o.hurt(this, d, f) || r;
  }
  ko(f) { if (this.phase !== 'fight') return; this.slow = 1; this.stop = .34; Sound.play('ko'); this.fx.shake = 14; this.fx.zoom = .16; this.dk = .8; this.finish(this.foe(f), 'KO'); }
  /* 한 판이 끝났을 때. 3판 2선승이면 두 판을 먼저 이긴 쪽이 대전을 가져간다 */
  finish(w, why) {
    this.phase = 'over'; this.pt = 0; this.winner = w; this.why = why; this.hz = null; this.ultBy = null; if (w) w.wins++; const a = this.p1.wins, b = this.p2.wins, need = this.best === 3 ? 2 : 1;
    this.last = Math.max(a, b) >= need || this.round >= this.best; this.champ = this.last ? a === b ? null : a > b ? this.p1 : this.p2 : null; this.onRound && this.onRound(w, why, this.last);
  }
  update(dt) {
    if (this.menu) return; this.fr++; this.fx.update(this.stop > 0 ? dt * .45 : dt); for (const f of [this.p1, this.p2]) f.flash = Math.max(0, f.flash - dt); this.dk = Math.max(0, this.dk - dt * 3.2);
    if (this.stop > 0) { this.stop -= dt; return; } this.p1.jit = this.p2.jit = 0; if (this.slow > 0) { this.slow -= dt; dt *= .3; this.fx.zoom = Math.max(this.fx.zoom, .07 * clamp(this.slow * 3)); } this.t += dt;
    for (const l of this.leaves) { l.y += l.v * dt; l.x -= (10 + l.v * .6) * dt; l.p += dt * 3; if (l.y > VH) { l.y = -5; l.x = Math.random() * WORLD * 1.2; } if (l.x < -5) l.x = WORLD + 5; }
    if (this.cine) { const c = this.cine; c.t += dt; c.f.update(this, dt); this.dark = lerp(this.dark, .72, .2); if (c.t > CINE) { this.cine = null; if (c.f.move && c.f.move.key === 'f') this.startWarn(c.f, c.m); } return; } this.dark = lerp(this.dark, this.ultBy ? .42 : this.hz ? .34 : 0, .1); this.pt += dt; this.tickWarn(dt);
    for (const q of this.timers) q.t -= dt; const due = this.timers.filter(q => q.t <= 0); this.timers = this.timers.filter(q => q.t > 0); due.forEach(q => q.fn());
    if (this.phase === 'intro') { if (this.said === 0) { this.said = 1; this.onMsg && this.onMsg(this.best === 1 ? '단판 승부' : ['첫째 판', '둘째 판', '마지막 판'][this.round - 1], 'round'); Sound.play('gong'); } if (this.said === 1 && this.pt > .95) { this.said = 2; this.onMsg && this.onMsg('승부!', 'fight'); this.drum(); } if (this.pt > 1.3) { this.phase = 'fight'; this.pt = 0; } }
    if (this.phase === 'fight') { for (const a of this.ai) if (a) { a.update(this, dt); steerObs(this, a.f); const q = this.foe(a.f); if (q.K.steer) q.K.steer(a, this, q); } this.time = Math.max(0, this.time - dt); if (this.time <= 0) { const a = this.p1.hp / this.p1.C.hp, b = this.p2.hp / this.p2.C.hp; this.finish(Math.abs(a - b) < .002 ? null : a > b ? this.p1 : this.p2, 'TIME'); Sound.play('gong'); } }
    this.p1.update(this, dt); this.p2.update(this, dt); if (this.cine) return; this.separate(); obsTick(this, dt);
    for (const f of [this.p1, this.p2]) { if (f.K.tick) f.K.tick(f, this, dt); for (const u of f.units) { if (this.phase === 'over') u.life = Math.min(u.life, .35); u.update(dt, this); } if (f.units.length) f.units = f.units.filter(u => !u.dead); }
    for (const e of this.ents) { e.t += dt; e.life -= dt; e.upd(dt, this); } this.ents = this.ents.filter(e => e.life > 0);
    if (this.phase === 'over') {
      const w = this.winner; if (!this.posed && this.pt > .9) { this.posed = 1; for (const f of [this.p1, this.p2]) if (f.state !== 'ko' && f.hp > 0) { f.move = null; if (f.state === 'act') f.go('free'); f.setAnim(f === w ? 'win' : 'lose'); if (f !== w) f.doll.eye = 'shut'; } }
      if (this.pt > 2.5) { if (this.last) { this.phase = 'end'; this.onEnd && this.onEnd(this.champ); } else this.startRound(); }
    }
    const tx = clamp((this.p1.x + this.p2.x) / 2 - VW / 2, 0, CAMX); this.cam = lerp(this.cam, tx, 1 - Math.exp(-dt * 5));
  }
  drum() { Sound.drum(0, .9); Sound.drum(.12, .9); }
  separate() {
    const a = this.p1, b = this.p2, dx = b.x - a.x; if (Math.abs(dx) < 25 && Math.abs(b.y - a.y) < 9 && a.z < 40 && b.z < 40 && a.state !== 'dash' && b.state !== 'dash' && a.state !== 'stick' && b.state !== 'stick' && a.state !== 'held' && b.state !== 'held' && a.state !== 'ko' && b.state !== 'ko' && a.state !== 'down' && b.state !== 'down') { const p = (25 - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1); a.x = clamp(a.x - p, FLOOR.x0, FLOOR.x1); b.x = clamp(b.x + p, FLOOR.x0, FLOOR.x1); }
    const M = 570; if (Math.abs(b.x - a.x) > M) { const s = Math.sign(b.x - a.x), e = (Math.abs(b.x - a.x) - M) / 2, qa = a.state === 'stick', qb = b.state === 'stick'; a.x += s * e * (qa ? 0 : qb ? 2 : 1); b.x -= s * e * (qb ? 0 : qa ? 2 : 1); }
  }
  draw(g) {
    const cam = this.cam; g.save(); drawStage(g, this.stage, clamp(cam, 0, CAMX), this.t);
    const dk = Math.max(this.dark, this.dk); if (dk > .01) { g.fillStyle = `rgba(14,6,34,${dk.toFixed(3)})`; g.fillRect(0, -10, VW, VH + 20); } g.translate(-Math.round(clamp(cam, 0, CAMX)), 0); for (const o of this.obs) if (o.k === 'pond') drawOb(g, o); if (this.hz) drawZone(g, this.hz, this.hz.f === this.p1 && !this.o.auto, clamp(cam, 0, CAMX));
    if (this.below) this.below(g); const L = []; for (const o of this.obs) if (o.k !== 'pond') L.push([o.y, { draw: q => drawOb(q, o) }]); for (const e of this.ents) L.push([e.y, e]); for (const e of this.fx.a) L.push([e.y, { draw: q => e.draw(q, e.t / e.life) }]); for (const f of [this.p1, this.p2]) L.push([f.y + (this.cine && this.cine.f === f ? 500 : 0), { draw: q => f.draw(this, q) }]); for (const f of [this.p1, this.p2]) for (const u of f.units) L.push([u.y + (u.back || 0), { draw: q => u.draw(q, this) }]); L.sort((a, b) => a[0] - b[0]); for (const [, e] of L) { g.globalAlpha = 1; e.draw(g); g.globalAlpha = 1; }
    this.fx.drawParticles(g); for (const l of this.leaves) { g.fillStyle = l.c; const w = Math.sin(l.p) > 0 ? 3 : 2; g.fillRect(Math.round(l.x + Math.sin(l.p) * 6), Math.round(l.y), w, 2); } if (this.above) this.above(g); this.fx.drawText(g);
    if (!this.o.auto && this.phase !== 'end') { const p = this.p1, y = Math.round(p.y - p.z - topY(BODY[p.char]) * 1.1 - 9 - Math.sin(this.t * 5) * 1.5), x = Math.round(p.x); g.fillStyle = '#120c1e'; g.fillRect(x - 5, y - 1, 11, 3); g.fillRect(x - 3, y + 2, 7, 2); g.fillRect(x - 1, y + 4, 3, 2); g.fillStyle = '#ffd25c'; g.fillRect(x - 4, y, 9, 1); g.fillRect(x - 2, y + 1, 5, 2); g.fillRect(x, y + 3, 1, 2); } g.restore();
  }
}
