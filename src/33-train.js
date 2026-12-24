'use strict';
/* =====================================================================
   훈련장: 시간 제한도 승패도 없이 기술을 연습한다. 10-lobby.js 다음에 읽는다.
   체력은 맞고 나서 잠시 뒤 저절로 차오르고, 쓰러져도 다시 일어난다. 전적과 재화는 바뀌지 않는다.
   ===================================================================== */
const TRAIN = {
  heal: 1.1,                                       // 마지막으로 맞은 뒤 체력이 차기까지(초)
  foe: [{ name: '가만히 서 있기' }, { name: '좌우로 걷기' }, { name: '싸우기, 쉬움', lv: 0 }, { name: '싸우기, 보통', lv: 1 }, { name: '싸우기, 어려움', lv: 2 }],
  cd: ['대기 시간 그대로', '대기 시간 없음'], ult: ['게이지 직접 모으기', '게이지 늘 가득'],
};
/* 고른 설정은 저장해 두었다가 다음에도 쓴다 */
const trainSet = () => { const d = Save.d, t = d.train && typeof d.train === 'object' ? d.train : {}, n = (v, m, a) => Number.isInteger(v) && v >= 0 && v < m ? v : a; return d.train = { vs: CHARS[t.vs] && ORDER.includes(t.vs) ? t.vs : 'gangmu', foe: n(t.foe, TRAIN.foe.length, 0), cd: n(t.cd, 2, 1), ult: n(t.ult, 2, 1) }; };

class TrainBattle extends Battle {
  get train() { return 1; }
  minds() { return [null, null]; }
  startRound() {
    super.startRound(); this.obs = []; this.phase = 'fight'; this.said = 2; this.p1.x = 350; this.p2.x = 510; this.set = trainSet(); this.mind(); this.run = { n: 0, d: 0, at: this.p1.dealt || 0 }; this.best = this.best0 || 0; this.quiet = [0, 0];
  }
  /* 상대가 할 일을 바꾼다 */
  mind() { const m = TRAIN.foe[this.set.foe]; this.ai = [null, m.lv === undefined ? null : new CPU(this.p2, m.lv)]; const c = this.p2.ctrl; c.x = c.y = c.run = 0; c.duck = false; }
  /* 쓰러뜨려도 끝나지 않는다. 체력이 다시 차고, 넘어졌다가 일어난다 */
  ko(f) { f.hp = f.hpLag = f.C.hp; this.stop = Math.max(this.stop, .14); Sound.play('ko'); this.fx.word(f.x, scr(f, 120), 'KO!', '#ffd25c'); }
  update(dt) {
    if (this.menu) return; this.time = 99; if (this.set.foe === 1 && this.stop <= 0) { const c = this.p2.ctrl; this.walkT = (this.walkT || 0) + dt; c.x = this.p2.x < FLOOR.x0 + 60 ? 1 : this.p2.x > FLOOR.x1 - 60 ? -1 : Math.sin(this.walkT * 1.5) > 0 ? 1 : -1; } super.update(dt); const p = this.p1, e = this.p2, R = this.run;
    if (this.set.cd) for (const k in p.cd) p.cd[k] = 0; if (this.set.ult && !(p.move && p.move.key === 'f')) p.gauge = 100;
    [p, e].forEach((f, i) => { const calm = ['free', 'jump', 'act', 'dash'].includes(f.state) && f.comboT <= 0; this.quiet[i] = calm ? this.quiet[i] + dt : 0; if (this.quiet[i] > TRAIN.heal && f.hp < f.C.hp) f.hp = Math.min(f.C.hp, f.hp + f.C.hp * dt * 2.5); });
    /* 연속 공격이 이어지는 동안의 타수와 피해 */
    const d = (p.dealt || 0) - R.at; if (p.combo2T > 0 && d > 0) { R.live = 1; R.n = Math.max(R.n0 || 0, p.hits); R.n0 = R.n; R.d = d; this.best0 = Math.max(this.best0 || 0, d); } else if (R.live) { R.live = R.n0 = 0; R.at = p.dealt; } else if (p.combo2T <= 0) R.at = p.dealt || 0;
  }
}

/* 로비 단추 그림: 짚으로 만든 허수아비와 과녁 */
const dojoArt = () => paintSprite('dojoart', 178, 42, 1, 0, 0, P => {
  const w = ramp(['#1c1430', '#2c2048', '#443060', '#64487c', '#8c6c9c']), s = ramp(['#5c3c1c', '#94682c', '#cc9c48', '#ecc878', '#fff0b8']), r = ramp('#b3202c'); P.part(0).poly([0, 0, 178, 0, 178, 42, 0, 42], w, (x, y) => (x | 0) % 22 < 1 ? .1 : .34 + (y > 34 ? .2 : 0) + hash(x >> 1, y >> 3, 2) * .1);
  P.part(.5).limb(40, 42, 40, 10, 2.4, 2.4, ramp('#6c4428')); P.part(.5).limb(20, 18, 60, 18, 2.6, 2.6, s); P.part(.5).blob([29, 15, 40, 12, 51, 15, 49, 34, 40, 37, 31, 34], s); P.part(.4).poly([30, 22, 50, 22, 50, 26, 30, 26], r); P.part(.5).disc(40, 7, 6.4, s); P.part(.3).poly([33.6, 4, 46.4, 4, 46.4, 6.6, 33.6, 6.6], r); P.dot(37, 8, 2, 2, '#2a1206'); P.dot(42, 8, 2, 2, '#2a1206');
  for (const [q, c] of [[13, '#f4e4c0'], [9.6, '#b3202c'], [6, '#f4e4c0'], [2.6, '#b3202c']]) P.part(.2).disc(88, 21, q, ramp(c)); P.decal(() => { P.seg(90, 19, 106, 8, '#2a1206'); P.seg(90, 20, 106, 9, '#8c5c34'); });
}, null);

const lobby0 = App.ui_lobby, battle0 = App.ui_battle, key0 = App.key, hud0 = App.hudTick;
Object.assign(App, {
  ui_lobby() {
    lobby0.call(this); const b = el('button', 'gate dojo', '<span><b>훈련장</b><small>기술 연습</small></span>'); b.prepend(cvOf(dojoArt())); b.setAttribute('aria-label', '훈련장, 기술 연습'); b.onclick = () => { Sound.init(); Sound.play('gate'); this.nav('train'); }; b.onmouseenter = () => Sound.play('move'); this.ui.querySelector('.gate').after(b);
  },
  /* =============== 훈련 준비 =============== */
  ui_train() {
    const S = trainSet(), V = this.view = { me: this.sel.p1 = Save.d.hero, vs: S.vs, d: [], at: [0, 9] }; this.head('훈련장', '시간 제한도 승패도 없다. 마음껏 기술을 써 보자.'); this.back(() => this.nav('lobby'));
    const L = el('ol', 'moves'); this.ui.append(L); const row = (cls, label, pick) => { const F = el('div', 'party ' + cls), w = el('div', 'who1'), r = el('div', 'faces'); for (const c of ORDER) { const b = el('button', 'face1'); b.append(portrait(c, cls === 'rivals' ? costumeOf(c, 0) : Save.d.costumes[c])); b.setAttribute('aria-label', `${label} ${CHARS[c].nation} ${CHARS[c].name}`); b._c = c; b.onclick = () => { Sound.play('swap'); pick(c); }; r.append(b); } F.append(w, r); this.ui.append(F); return { F, w, r, label }; };
    const A = row('rivals', '상대', c => { V.vs = S.vs = c; Save.put(); mark(); }), M = row('mine', '내 무장', c => { V.me = this.sel.p1 = Save.d.hero = c; Save.put(); V.at[0] = 0; mark(); }); M.F.append(this.btn('훈련 시작', () => this.startTrain(), 'gold go', 'gate')); A.F.append(el('p', 'tip2', '훈련 중에 상대의 움직임, 대기 시간, 궁극기 게이지를 바꿀 수 있다.'));
    const mark = () => {
      for (const [R, c] of [[A, V.vs], [M, V.me]]) { R.w.innerHTML = `<span>${R.label}</span><b>${CHARS[c].name}</b>`; [...R.r.children].forEach(b => { b.classList.toggle('on', b._c === c); b.setAttribute('aria-pressed', b._c === c); }); }
      L.innerHTML = ''; for (const [k, n] of KEYS) { const m = k === 'z' ? MOVES[V.me].z[0] : MOVES[V.me][k], li = el('li'); li.append(iconEl(V.me, k), el('kbd', '', n), el('b', '', m.name), el('span', '', k === 'z' ? '기본 공격' : k === 'f' ? '궁극기' : `${m.cd}초마다`)); L.append(li); }
      [V.me, V.vs].forEach((c, i) => { if (V.d[i] && V.d[i].char === c && (i === 0 || V.same === (V.me === V.vs))) return; const d = V.d[i] = new Doll(c, i ? costumeOf(c, V.me === V.vs ? 1 : 0) : Save.d.costumes[c], 1.5, 330, 300, 160, 276); d.pose = { ...POSE0, ...IDLE[c] }; d.settle(40); }); V.same = V.me === V.vs;
    }; mark();
    this.keyFn = k => { if (k === 'ArrowLeft' || k === 'ArrowRight') { Sound.play('swap'); V.me = this.sel.p1 = Save.d.hero = cycle(V.me, k === 'ArrowLeft' ? -1 : 1); V.at[0] = 0; } else if (k === 'ArrowUp' || k === 'ArrowDown') { Sound.play('swap'); V.vs = S.vs = cycle(V.vs, k === 'ArrowUp' ? -1 : 1); } else if (k === 'KeyZ' || k === 'Enter' && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { Sound.play('gate'); this.startTrain(); return true; } else return; Save.put(); mark(); return true; };
  },
  step_train(dt) { const V = this.view; V.at[0] += dt; V.at[1] += dt; V.d.forEach((d, i) => { this.posed(d, V.at[i], 'z1', .7); d.tick(-8); }); },
  draw_train(g) { const V = this.view, t = this.t; drawStage(g, NAT[V.me], CAMX / 2, t); g.fillStyle = 'rgba(16,8,32,.46)'; g.fillRect(0, 0, VW, VH); V.d.forEach((d, i) => { const x = i ? 548 : 382, y = 224; glow(g, x, y - 60, 90, NCOL[d.char][2], .3); g.globalAlpha = .5; ellFill(g, x, y + 1, 44, 7, '#080410'); g.globalAlpha = 1; const im = d.render(); g.save(); g.translate(x, y); if (i) g.scale(-1, 1); g.drawImage(im, -160, -276); g.restore(); }); },
  startTrain() { const S = trainSet(), a = Save.d.hero; if (this.busy) return; this.busy = 1; $('#wipe').className = 'out'; setTimeout(() => { this.busy = 0; this.go('battle', new TrainBattle({ p1: a, p2: S.vs, c1: Save.d.costumes[a], c2: costumeOf(S.vs, a === S.vs ? 1 : 0), stage: NAT[a], level: 1 })); }, 200); },

  /* =============== 훈련 중 =============== */
  ui_battle(B) {
    battle0.call(this, B); if (!B.train) return; this.ui.classList.add('train'); this.ui.querySelector('.clock span').textContent = '훈련장'; const P = $('#pause'); P.replaceChild(this.btn('무장 바꾸기', () => this.nav('train')), P.children[2]); const H = this.hud;
    H.note = el('section', 'tnote', '<h3>기술을 써 보자</h3><p>방금 쓴 기술의 설명이 여기에 나온다.</p><dl></dl>'); H.sum = el('p', 'tsum'); H.note.append(H.sum); this.ui.append(H.note); const D = H.opt = el('aside', 'topt'); this.ui.append(D);
    for (const [k, n, q] of [['Digit1', '1', '상대'], ['Digit2', '2', '기술'], ['Digit3', '3', '궁극기'], ['KeyR', 'R', '처음 자리로']]) { const b = el('button', '', `<kbd>${n}</kbd><span>${q}</span><b></b>`); b.onclick = () => { this.trainKey(k); b.blur(); }; D.append(b); } this.trainMark();
    const s0 = B.onSkill, c0 = B.onCine; B.onSkill = (f, m) => { if (f === B.p1) this.trainNote(m, f.move && f.move.key); else s0(f, m); }; B.onCine = (f, m) => { if (f === B.p1) this.trainNote(m, 'f'); c0(f, m); };
  },
  trainNote(m, k) { const H = this.hud, n = H.note, K = Object.fromEntries(KEYS)[k]; n.querySelector('h3').innerHTML = `${K ? `<kbd>${K}</kbd>` : ''}<span></span>`; n.querySelector('h3 span').textContent = m.name; n.querySelector('p').textContent = m.desc || ''; const d = n.querySelector('dl'); d.innerHTML = ''; for (const [a, v] of [['피해', m.dmg], ['거리', m.range], ['대기', k === 'f' ? '게이지 100%' : m.cd ? m.cd + '초' : '']]) if (v) { d.append(el('dt', '', a)); const e = el('dd'); e.textContent = v; d.append(e); } },
  trainMark() { const S = this.battle.set, b = [...this.hud.opt.querySelectorAll('b')]; b[0].textContent = TRAIN.foe[S.foe].name; b[1].textContent = TRAIN.cd[S.cd]; b[2].textContent = TRAIN.ult[S.ult]; },
  trainKey(k) { const B = this.battle, S = B.set; if (k === 'KeyR') { Sound.play('swap'); this.held = {}; this.runK = 0; B.startRound(); return; } if (k === 'Digit1') { S.foe = (S.foe + 1) % TRAIN.foe.length; B.mind(); } else if (k === 'Digit2') S.cd ^= 1; else { S.ult ^= 1; if (!S.ult) B.p1.gauge = 0; } Sound.play('ok'); Save.put(); this.trainMark(); },
  key(e) { const B = this.battle; if (this.screen === 'battle' && B && B.train && !this.paused && !this.busy && !B.menu && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && ['Digit1', 'Digit2', 'Digit3', 'KeyR'].includes(e.code)) { e.preventDefault(); Sound.init(); return this.trainKey(e.code); } return key0.call(this, e); },
  hudTick() { hud0.call(this); const B = this.battle, H = this.hud; if (!B || !B.train || !H.sum) return; const s = `연속 ${B.run.n}대, 피해 ${Math.round(B.run.d)}|최고 ${Math.round(B.best0 || 0)}`; if (H.sum._t !== s) { H.sum._t = s; const [a, b] = s.split('|'); H.sum.innerHTML = `<b>${a}</b><span>${b}</span>`; } },
});
