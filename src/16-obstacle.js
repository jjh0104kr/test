'use strict';
/* =====================================================================
   경기장 장애물: 경기장마다 종류와 자리가 다르다. 판이 바뀌면 처음 상태로 돌아온다.
   fence 목책: 길과 날아가는 공격을 막는다. 여러 번 치면 부서진다.
   pond  연못: 발이 느려진다. 뛰어넘거나 이동 기술로 빠져나갈 수 있다.
   fire  화로: 닿으면 덴다. 치면 불길이 잠깐 치솟는다.
   rx, ry: 몸이 들어가지 못하는 바닥 넓이, w: 그림의 반너비, h: 막는 높이
   ===================================================================== */
const OB = { fence: { rx: 36, ry: 11, w: 22, h: 84, hp: 8 }, fire: { rx: 22, ry: 9, w: 12, h: 26 }, pond: { rx: 74, ry: 16, w: 74, h: 0 }, slow: .58, burn: 12, flare: 18, thrown: 26, crash: 14 };
const OBST = {
  goguryeo: [{ k: 'fence', x: 250, y: 254 }, { k: 'fence', x: 630, y: 297 }],
  baekje: [{ k: 'pond', x: 258, y: 297 }, { k: 'pond', x: 622, y: 254 }],
  silla: [{ k: 'fire', x: 252, y: 297 }, { k: 'fire', x: 628, y: 254 }],
};
const makeObs = i => (OBST[stageOf(i).id] || []).map((o, n) => ({ ...OB[o.k], ...o, t: n * 3.7, cd: 0, flash: 0, flare: 0, dead: 0 }));

/* ---------- 그림 ---------- */
const fenceSpr = n => paintSprite('fence' + n, 60, 96, 1, 30, 90, P => {      // n: 0 멀쩡함, 1 금이 감, 2 부서진 밑동
  const wood = ramp(['#2c1a14', '#5a3820', '#8a5a30', '#b8844a', '#e0b478']), cut = ramp(['#8a5a30', '#c89458', '#f0cc90', '#fff0c8']);
  [-18, -9, 0, 9, 18].forEach((x, i) => { const broke = n === 2 ? 1 : n === 1 && i === 3, h = n === 2 ? 9 + (i * 7 % 11) : broke ? 40 : 70 + (i * 5 % 7), y = i & 1 ? 2 : 0; P.part(.5).limb(x, y, x, y - h, 4.8, 4.4, wood, i & 1 ? -.08 : .04); if (broke) P.part(.3).poly([x - 4, y - h, x - 2, y - h - 7, x, y - h - 1, x + 2, y - h - 5, x + 4, y - h], cut, .6); else P.part(.3).poly([x - 4.4, y - h, x, y - h - 11, x + 4.4, y - h], cut, (px) => px < x ? .85 : .4); });
  if (n < 2) for (const y of [-22, -52]) { P.part(.4).limb(-24, y, 24, y - 2, 3, 3, wood, .1); for (const x of [-18, 0, 18]) P.part(.3).limb(x - 3, y - 4, x + 3, y + 3, 1.3, 1.3, ramp(['#8a7040', '#d8c088', '#fff0c0']), .2); }
});
const altarSpr = () => paintSprite('fireAltar', 44, 44, 1, 22, 40, P => {
  const st = ramp(['#4a3c44', '#7c6a6c', '#a8948c', '#d4c0ac', '#fff0dc']), br = ramp(['#3a1c14', '#7a4420', '#b87830', '#f0c060', '#fff0b0']);
  P.part(.5).poly([-13, 0, -10, -5, 10, -5, 13, 0, 9, 3, -9, 3], st, (x, y) => y < -2 ? .8 : .4); P.part(.5).poly([-6, -5, -4, -17, 4, -17, 6, -5], st, x => x < 0 ? .7 : .35); P.part(.5).poly([-9, -26, 9, -26, 6, -17, -6, -17], br, x => .75 - x * .03); P.part(.3).poly([-11, -29, 11, -29, 10, -25, -10, -25], br, .85);
});
const pondSpr = o => sprite('pondS', () => {
  const c = document.createElement('canvas'); c.width = o.rx * 2 + 24; c.height = o.ry * 2 + 22; const g = c.getContext('2d'), X = c.width / 2, Y = c.height / 2;
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, x = X + Math.cos(a) * (o.rx + 4), y = Y + Math.sin(a) * (o.ry + 4), q = hash(i, 5); ellFill(g, x, y + 1, 8, 4, '#4e5670'); ellFill(g, x, y, 7, 3, ['#9aa2b8', '#b4bacc', '#848ca6'][q * 3 | 0]); ellFill(g, x - 1, y - 1, 4, 1, '#dce0ea'); }
  [[0, '#1f4a70'], [2, '#2c6490'], [5, '#3a7ea6'], [9, '#4c96b4']].forEach(([d, q]) => ellFill(g, X, Y + d * .16, o.rx - d * 2, o.ry - d * .8, q));
  for (let i = 0; i < 15; i++) { const a = hash(i, 1) * TAU, r = .25 + hash(i, 2) * .55; g.fillStyle = '#a4dce4'; g.fillRect(Math.round(X + Math.cos(a) * r * o.rx), Math.round(Y + Math.sin(a) * r * o.ry), 4 + (hash(i, 3) * 7 | 0), 1); }
  for (const [u, v, w, fl] of [[-.62, -.2, 9, 1], [-.44, .42, 7, 0], [.55, .36, 9, 1], [.7, -.22, 7, 0], [.1, -.62, 7, 0]]) { const x = X + u * o.rx, y = Y + v * o.ry; ellFill(g, x, y + 1, w, 3, '#1f5a48'); ellFill(g, x, y, w, 3, '#3a8a68'); ellFill(g, x - 1, y - 1, w - 3, 1, '#7cc490'); g.fillStyle = '#2c6490'; g.fillRect(Math.round(x), Math.round(y) + 1, 2, 2); if (fl) { for (const [dx, dy, q] of [[-4, -3, '#f48cb4'], [4, -3, '#f48cb4'], [0, -6, '#f8b4cc'], [-2, -4, '#ffd8e4'], [2, -4, '#ffd8e4']]) ellFill(g, x + dx, y + dy, 3, 3, q); g.fillStyle = '#ffe07a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 4, 2, 2); } } return c;
});
function drawOb(g, o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  if (o.k === 'pond') { const s = pondSpr(o); g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height / 2)); for (const i of [0, 1]) { const k = (o.t * .35 + i * .5) % 1; g.globalAlpha = .5 * (1 - k); ellRing(g, x - 20 + i * 46, y + 2 - i * 4, 4 + k * 15, 1 + k * 4, '#d4f4f8', 1); } g.globalAlpha = 1; return; }
  g.globalAlpha = .34; ellFill(g, x, y + 2, o.w + 5, 6, '#0c0618'); g.globalAlpha = 1;
  if (o.k === 'fence') { const s = fenceSpr(o.dead ? 2 : o.hp <= 4 ? 1 : 0), j = o.flash > 0 ? (o.flash * 90 | 0) % 2 * 2 - 1 : 0; g.drawImage(s, x - s.ox + j, y - s.oy); return; }
  const s = altarSpr(), k = o.flare > 0 ? 1 + Math.sin(clamp(1 - o.flare) * Math.PI) * 1.5 : 1; g.drawImage(s, x - s.ox, y - s.oy); drawFlame(g, x, y - 28, o.t, 1.25 * k); if (k > 1) { drawFlame(g, x - 13, y - 14, o.t + 1, .8 * k); drawFlame(g, x + 13, y - 14, o.t + 2, .8 * k); } glow(g, x, y - 34, 52 * k + Math.sin(o.t * 9) * 3, '#ff8a3a', .5);
}
/* 경기장 고르는 화면에서도 같은 그림을 보여 준다 */
function drawObs(g, i, cam, t) { g.save(); g.translate(-Math.round(cam), 0); for (const o of makeObs(i)) { o.t += t; drawOb(g, o); } g.restore(); }

/* ---------- 규칙 ---------- */
/* 장애물이 주는 피해. 목숨을 끊지는 않는다 */
function obHurt(G, f, n, word) {
  if (G.phase !== 'fight' || f.inv > 0 || ['down', 'getup', 'ko'].includes(f.state)) return false; n = Math.max(0, Math.min(Math.round(n), Math.ceil(f.hp) - 1)); f.hp -= n; f.flash = .05; if (n) G.fx.number(f.x, scr(f, 88), n, '#ffb070', 0); G.fx.word(f.x, scr(f, 112), word, '#ffb070'); return true;
}
function hitFence(G, o, n, s) {
  o.hp -= n; o.flash = .14; Sound.play('thud'); G.fx.burst(o.x, o.y - 40, 5 + n * 3, 'dust', 150, { up: 60, w: 34, h: 50 }); if (o.hp > 0) return;
  o.dead = 1; Sound.play('wall'); G.fx.shake = Math.max(G.fx.shake, 5); G.fx.smoke(o.x, o.y, 12, '#b89a78', { w: 60 }); const L = Array.from({ length: 9 }, (_, i) => [Math.random() * TAU, s * (40 + Math.random() * 150) + (Math.random() - .5) * 90, 130 + Math.random() * 170, (i % 5 - 2) * 9]);
  G.fx.add(.8, (g, k) => { const t = k * .8; for (const [a, vx, vz, dx] of L) { const z = 40 + vz * t - 520 * t * t; if (z < 0) continue; g.save(); g.translate(Math.round(o.x + dx + vx * t), Math.round(o.y - z)); g.rotate(a + t * 11); g.fillStyle = '#2c1a14'; g.fillRect(-10, -3, 20, 7); g.fillStyle = '#8a5a30'; g.fillRect(-9, -2, 18, 5); g.fillStyle = '#d8a868'; g.fillRect(-9, -2, 18, 1); g.restore(); } }, { y: o.y + 1 });
}
function flareUp(G, o) { if (o.flare > -1.6) return; o.flare = 1; Sound.play('phoenix'); G.fx.burst(o.x, o.y - 30, 26, 'ember', 170, { up: 120, w: 20, h: 20, g: 60 }); G.fx.ring(o.x, o.y, 'ember', 10, 54, .3); }
/* 공격 판정에 닿은 장애물 */
function strikeObs(G, xa, xb, y, dy, z0, d) {
  for (const o of G.obs) { if (o.k === 'pond' || o.dead || o.cd > 0 || z0 > o.h || (d.zone ? !d.zone.has(o) : o.x + o.w < xa || o.x - o.w > xb || Math.abs(o.y - y) > dy + 3)) continue; o.cd = .16; if (o.k === 'fence') hitFence(G, o, d.big ? 2 : 1, d.face || (o.x >= (xa + xb) / 2 ? 1 : -1)); else flareUp(G, o); }
}
function obsTick(G, dt) {
  for (const o of G.obs) {
    o.t += dt; o.cd -= dt; o.flash -= dt; o.flare -= dt; if (o.dead) continue;
    if (o.k === 'fence') for (const e of G.ents) if (e.vx && e.life > 0 && G.ultBy !== e.owner && Math.abs(e.x - o.x) < o.w + 6 && Math.abs(e.y - o.y) < 13 && (e.z || 0) < o.h) { if (e.heavy) { if (!e.smash) { e.smash = 1; hitFence(G, o, 4, Math.sign(e.vx)); } } else { e.life = 0; G.fx.burst(e.x, scr(e), 8, 'dust', 120); if (o.cd <= 0) { o.cd = .16; hitFence(G, o, 1, Math.sign(e.vx)); } } if (o.dead) break; }
    if (o.dead) continue;
    for (const f of [G.p1, G.p2]) {
      if (f.state === 'ko' || f.state === 'stick' && f.glued) continue; let u = (f.x - o.x) / o.rx, v = (f.y - o.y) / o.ry, r = Math.hypot(u, v);
      if (o.k === 'pond') { if (r < 1 && f.z < 3) { if (!(f.wet > 0)) { Sound.play('silk'); G.fx.burst(f.x, f.y - 2, 12, 'blue', 110, { up: 90, w: 24 }); } f.wet = .12; if (Math.abs(f.vx) + Math.abs(f.vy) > 40 && Math.random() < .22) { G.fx.ring(f.x, f.y, 'blue', 4, 18, .3); G.fx.burst(f.x, f.y - 2, 2, 'blue', 70, { up: 50, w: 18 }); } } continue; }
      if (f.z >= o.h) continue; const thrown = (f.state === 'air' || f.state === 'hit') && Math.abs(f.vx) > 170 && f.vx * (o.x - f.x) > 0;
      if (o.k === 'fire') {
        const hot = o.flare > 0; if (r < (hot ? 2.4 : 1.2) && !(f.burnT > 0) && obHurt(G, f, thrown ? OB.thrown : hot ? OB.flare : OB.burn, '앗, 뜨거!')) { f.burnT = 1; Sound.play('thud'); G.fx.burst(f.x, f.y - 30, 16, 'ember', 130, { up: 80, w: 24, h: 40 }); const s = f.x >= o.x ? 1 : -1; if (thrown) { f.vx = s * 90; G.stop = Math.max(G.stop, .07); flareUp(G, o); } else { f.shoveV = s * 260; f.shoved = .2; } }
      }
      if (r >= 1) continue;
      if (o.k === 'fence') { if (f.state === 'stick') { hitFence(G, o, 9, Math.sign(f.vx)); break; } if (thrown) { const s = Math.sign(f.vx); f.vx *= -.22; G.stop = Math.max(G.stop, .08); G.fx.kick = s * 7; Sound.play('wall'); G.fx.impact(f.x + s * 12, scr(f, 46), -s, 1, 'stone'); obHurt(G, f, OB.crash, '목책 충돌'); hitFence(G, o, 3, s); if (o.dead) break; } }
      if (r < .05) { u = -f.face; v = 0; r = 1; } f.x = clamp(o.x + u / r * o.rx, FLOOR.x0, FLOOR.x1); f.y = clamp(o.y + v / r * o.ry, FLOOR.y0, FLOOR.y1);
    }
  }
}
/* CPU가 장애물 앞에서 옆으로 돌아가게 한다 */
function steerObs(G, f) {
  const c = f.ctrl; if (f.state !== 'free') return; for (const o of G.obs) {
    if (o.k === 'pond' || o.dead) continue; const dx = o.x - f.x, near = o.k === 'fire' ? 9 : 4; if (!c.x || Math.sign(dx) !== c.x || Math.abs(dx) > o.rx + 34 || Math.abs(f.y - o.y) > o.ry + near) continue;
    let s = f.y >= o.y ? 1 : -1; if (s > 0 ? o.y + o.ry + near > FLOOR.y1 : o.y - o.ry - near < FLOOR.y0) s = -s; c.y = s; if (Math.abs(dx) < o.rx + 10) c.x = 0;
  }
}