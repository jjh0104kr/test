'use strict';
/* =====================================================================
   왕의 시험: 하늘에서 떨어지는 것. 수치는 BOSS.fall(21번 파일)에 있다.
   바닥에 그림자를 먼저 그리고, 다 차면 떨어진다. 작은 것은 잠깐, 큰 것은 1.5초 기절시킨다.
   즉사기와 기믹이 벌어지는 동안, 그리고 즉사기 직전에는 떨어지지 않는다. 기절한 사람을 새로 노리지도 않는다.
   ===================================================================== */
const FALL_LOOK = {
  1: { stone: ['#2c2834', '#4c4854', '#746c74', '#a09690', '#d4c8b4'], extra: '#5c8450', dust: '#b8a898', pal: 'stone' },
  2: { stone: ['#142c34', '#24505a', '#3c7c80', '#6cb0a4', '#bce4cc'], extra: '#d8a84a', dust: '#a8c0b8', pal: 'jade' },
  3: { stone: ['#241018', '#4a1c1c', '#7c3428', '#b05c38', '#e89c58'], extra: '#ff8030', dust: '#c8a088', pal: 'ember' },
  4: { stone: ['#2c2448', '#4c4070', '#7868a0', '#a898c4', '#e0d4ec'], extra: '#c9a25a', dust: '#b4a0c8', pal: 'silver' },
};
/* 구간마다 다른 낙하물: 1 바위, 2 기와와 지붕돌, 3 불붙은 돌, 4 성벽 덩어리 */
const fallSpr = (ph, big) => paintSprite(`fall.${ph}.${big}`, big ? 92 : 38, big ? 92 : 38, big ? 1 : .42, big ? 46 : 19, big ? 46 : 19, P => {
  const L = FALL_LOOK[ph], r = ramp(L.stone);
  if (ph === 2) {
    if (big) { P.part(.5).poly([-40, 8, -30, -2, -8, -24, 8, -24, 30, -2, 40, 8, 34, 16, -34, 16], r, (x, y) => .3 - y * .016 + (Math.abs(x) % 11 < 2 ? -.2 : 0)); P.part(.4).poly([-26, 16, 26, 16, 20, 30, -20, 30], r, .35); P.part(.4).poly([-7, -24, 7, -24, 5, -36, -5, -36], ramp(L.extra), .7); }
    else { P.part(.5).blob([-32, 10, -28, -14, -8, -28, 14, -26, 32, -8, 30, 12, 12, 0, -10, 0], r); P.decal(() => { for (const x of [-20, -6, 9, 22]) P.seg(x, -22, x + 2, 2, r[0]); }); P.part(.4).disc(24, 6, 11, ramp(L.extra)); }
  } else if (ph === 4) {
    const R = (x, y, w, h, v) => P.part(.4).poly([x, y, x + w, y, x + w, y + h, x, y + h], r, (a, b) => v - (b - y) * .01); if (big) { R(-34, -30, 34, 19, .75); R(2, -28, 28, 18, .6); R(-38, -9, 24, 19, .55); R(-12, -9, 30, 19, .7); R(20, -8, 18, 18, .5); R(-30, 12, 34, 18, .5); R(6, 12, 24, 17, .42); } else { R(-30, -24, 32, 22, .75); R(4, -20, 26, 20, .55); R(-20, 0, 40, 24, .5); }
    P.decal(() => { for (let i = 0; i < 14; i++) P.disc((hash(i, 3) - .5) * 60, (hash(i, 4) - .5) * 56, 1.4, r, -.2); });
  } else {
    P.part(.5).blob([-37, 6, -34, -18, -16, -36, 8, -38, 30, -25, 38, 0, 30, 25, 6, 37, -20, 32], r); P.decal(() => { for (const [a, b, c, d] of [[-18, -26, -4, -8], [-4, -8, -14, 14], [-4, -8, 16, 4], [16, 4, 12, 24]]) for (let i = 0; i < 2; i++) P.seg(a + i, b, c + i, d, ph === 3 ? L.extra : r[0]); if (ph === 1) for (let i = 0; i < 26; i++) P.disc(-30 + hash(i, 1) * 52, -34 + hash(i, 2) * 17 + Math.abs(i - 13) * .4, 3, ramp(L.extra)); });
  }
});
/* 낙하물 하나. big: 큰 것 */
function dropThing(G, x, y, big, wait = 0) {
  const F = BOSS.fall[big ? 'large' : 'small'], W = F.warn[G.lv] + wait, ph = G.ph, L = FALL_LOOK[ph], turn = Math.random() * TAU, sw = (Math.random() - .5) * 5;
  const m = G.mark(W, (g, k, t) => {
    if (big && t > wait && G.L.hint) sign(g, x, y + F.ry + 15, '큰 돌!', '#ffb0a0'); const q = (W - t) / F.fall; if (q >= 1) return; const s = fallSpr(ph, big), Y = y - 340 * q - (big ? 28 : 10);
    if (ph === 3) { glow(g, x, Y, big ? 70 : 34, '#ff8030', .7); if (Math.random() < .7) G.fx.burst(x, Y, 1, 'ember', 60, { g: -80, w: big ? 50 : 20, life: .5 }); }
    g.globalAlpha = .35; g.fillStyle = L.dust; for (let i = 0; i < (big ? 7 : 4); i++) g.fillRect(Math.round(x + (hash(i, 5) - .5) * F.rx * 1.3), Math.round(Y - 60 - hash(i, 6) * 60), 2, 30 + hash(i, 7) * 40 | 0); g.globalAlpha = 1; g.save(); g.translate(Math.round(x), Math.round(Y)); g.rotate(ph === 2 && big ? sw * .04 : turn + q * sw); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore();
  }, { x, y, rx: F.rx, ry: F.ry }); m.fall = 1;
  m.low = (g, k, t) => { if (t < wait) return; const q = clamp((t - wait) / (W - wait)); g.globalAlpha = .2 + q * .35; ellFill(g, x, y, F.rx * (.3 + q * .55), F.ry * (.3 + q * .55), '#0c0418'); warnOval(g, x, y, F.rx, F.ry, q, t); };
  if (big) G.timers.push({ t: wait, fn: () => Sound.play('warn', .8), boss: 1, fall: 1 });
  G.timers.push({ t: W, boss: 1, fall: 1, fn: () => {
    if (G.phase !== 'fight') return; const p = G.p1; Sound.play(big ? 'big' : 'thud'); Sound.play('stone', big ? .8 : 1.2); G.fx.shake = Math.max(G.fx.shake, big ? 7 : 2); G.fx.crack(x, y, big ? 46 : 18); G.fx.smoke(x, y, big ? 15 : 6, L.dust, { w: big ? 74 : 28 }); G.fx.burst(x, y, big ? 22 : 9, L.pal, big ? 240 : 150, { up: big ? 170 : 110, w: big ? 60 : 20 }); G.fx.ring(x, y, L.pal, 8, F.rx * 1.3, .3); if (ph === 3) G.fx.burst(x, y, big ? 16 : 6, 'ember', 170, { up: 120, w: F.rx });
    if (!inOval(p, x, y, F.rx, F.ry)) return; const h = p.hp, hard = p.firm > 0 || p.shield > 0 || p.state === 'act' && p.move && p.move.key !== 'z'; G.hit(F.k, { kb: 40, stun: .3, big }); if (p.hp < h && p.hp > 0) { G.stat.rocks = (G.stat.rocks || 0) + 1; if (big || !hard) p.knockOut(G, F.stun); }   // 작은 것은 굳건할 때와 스킬을 쓰는 동안에는 기절시키지 못한다
  } });
}
/* 떨어지던 것을 모두 거둔다. 즉사기와 기믹이 시작될 때 부른다 */
function clearFall(G) { G.marks = G.marks.filter(m => !m.fall); G.timers = G.timers.filter(q => !q.fall); }
/* 때가 되면 한 무더기를 떨어뜨린다. 하나는 플레이어 자리로, 나머지는 그 둘레로 */
function rainFall(G, dt) {
  const F = BOSS.fall, p = G.p1, b = G.p2, R = G.run, i = G.ph - 1; if (R && ['doom', 'gimmick', 'cut'].includes(R.kind) || G.cine || G.hz || p.state === 'dizzy' || G.doomT !== null && G.doomT < F.calm || G.ban || b.name === 'groggy') return; if ((G.fallT -= dt) > 0) return;
  G.fallT = F.every[G.lv][i] * (.85 + Math.random() * .3); const [a, z] = F.n[i], n = a + Math.floor(Math.random() * (z - a + 1)), at = []; let big = Math.random() < F.big[i];
  for (let k = 0, c = 0; k < n && c < 60; c++) { const B = BOSS.fall[big ? 'large' : 'small'], x = clamp(p.x + (k ? (Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 210) : (Math.random() - .5) * 24), FLOOR.x0 + 20, FLOOR.x1 - 20), y = clamp(k ? lerp(FLOOR.y0 + 6, FLOOR.y1 - 6, Math.random()) : p.y, FLOOR.y0 + 6, FLOOR.y1 - 6); if (at.some(q => Math.abs(q[0] - x) < q[1] + B.rx + 34)) continue; at.push([x, B.rx]); dropThing(G, x, y, big ? 1 : 0, k * F.step); k++; big = false; }
}
