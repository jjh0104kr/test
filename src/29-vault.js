'use strict';
/* =====================================================================
   왕의 시험 보상: 보물상자, 주문서와 능력치, 왕 카드, 칭호, 보물 창고 화면
   확률과 값은 모두 BOSS.loot(21-boss.js)에 있다. 여기서 오른 능력치는 보스전에서만, 모든 무장에게 똑같이 적용된다.
   ===================================================================== */
const STATS = [{ k: 'atk', name: '공격력', col: '#ff8a5c', text: '보스에게 주는 피해' }, { k: 'def', name: '방어력', col: '#7cb8ff', text: '보스에게 덜 다치는 정도' }, { k: 'hp', name: '체력', col: '#8ce08c', text: '보스전의 최대 체력' }];
const GRADES = [['#b8a890', '#f4e8d0'], ['#3c8cd0', '#c8e8ff'], ['#a050d8', '#f0d0ff'], ['#e8901c', '#fff0a8']];
const TITLES = [
  { id: 'jumong', king: 1, name: '활 잘 쏘는 이', stat: { atk: 5 }, text: '주몽은 부여 말로 활을 잘 쏘는 사람을 뜻했다고 『삼국사기』에 전한다.' },
  { id: 'sosurim', king: 2, name: '율령의 수호자', stat: { def: 5 }, text: '소수림왕은 373년 율령을 반포했다.' },
  { id: 'gwanggaeto', king: 3, name: '영락의 선봉', stat: { atk: 3, hp: 3 }, text: '영락은 광개토대왕이 쓴 연호다.' },
  { id: 'jangsu', king: 4, name: '남진의 개척자', stat: { hp: 6 }, text: '장수왕은 427년 평양으로 도읍을 옮기고 남쪽으로 나아갔다.' },
  { id: 'sun', first: 0, name: '태양의 인정', stat: { atk: 3, def: 3, hp: 3 }, text: '노멀에서 네 왕의 시험을 모두 지난 무장에게 주는 이름.' },
];
const statText = s => STATS.filter(q => s[q.k]).map(q => `${q.name} +${s[q.k]}%`).join(', ');
/* 저장된 값이 깨졌거나 없으면 바로잡는다 */
function kingData(v, clear = [0, 0]) {
  v = v && typeof v === 'object' ? v : {}; const n = (x, m = 9999) => Number.isFinite(x) && x > 0 ? Math.min(m, Math.floor(x)) : 0, A = x => Array.isArray(x) ? x : [], L = BOSS.loot;
  const k = { scroll: [0, 1, 2].map(i => [0, 1, 2, 3].map(j => n(A(A(v.scroll)[i])[j]))), up: [0, 1, 2].map(i => n(A(v.up)[i], L.cap)), card: [0, 1, 2, 3].map(i => n(A(v.card)[i])), box: A(v.box).filter(b => Array.isArray(b) && (b[0] === 0 || b[0] === 1) && (b[1] === 0 || b[1] === 1) && b[2] >= 1 && b[2] <= 4 && CHARS[b[3]]).slice(0, 400), titles: TITLES.filter(t => A(v.titles).includes(t.id)).map(t => t.id), title: '', first: [0, 1].map(i => A(v.first)[i] ? 1 : 0), aura: v.aura ? 1 : 0 };
  for (const h of [0, 1]) if (clear[h] >= 4 && !k.first[h]) firstClear(k, h); if (k.titles.includes(v.title)) k.title = v.title; if (!k.first[1]) k.aura = 0; return k;
}
/* 첫 돌파 보상: 노멀은 칭호, 하드는 날개 오라 */
function firstClear(k, h) { if (k.first[h]) return false; k.first[h] = 1; if (h) k.aura = 1; else { if (!k.titles.includes('sun')) k.titles.push('sun'); if (!k.title) k.title = 'sun'; } return true; }
const titleOf = k => TITLES.find(t => t.id === k.title);
/* 보스전에 더해지는 몫(0.12 = 12%) */
function kingStat(k = Save.d.king) { const t = titleOf(k), s = {}; STATS.forEach((q, i) => { s[q.k] = (k.up[i] + (t && t.stat[q.k] || 0)) / 100; }); return s; }
const NOBUFF = { atk: 0, def: 0, hp: 0 };
const pickW = (w, r = Math.random) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
/* 한 구간을 넘었을 때 나오는 상자. 일반은 하나가 꼭 나오고 둘까지, 고급은 하나까지. 뒤 왕일수록 잘 나온다 */
function rollBoxes(h, ph, char, r = Math.random) { const C = BOSS.loot.chest, L = [[h, 0, ph, char]]; if (r() < C.more[ph - 1]) L.push([h, 0, ph, char]); if (r() < C.high[ph - 1]) L.push([h, 1, ph, char]); return L; }
/* 상자 하나를 열어 저장까지 마친다. 나온 것을 돌려준다 */
function openBox(b, r = Math.random) {
  const D = Save.d, K = D.king, L = BOSS.loot, [h, g, ph, c] = b, H = g ? L.fine : { gold: 1, luck: 1, min: 0 }, i = K.box.indexOf(b); if (i < 0) return null; K.box.splice(i, 1);
  const [a, z] = L.gold[h], out = { gold: Math.round(lerp(a, z, r()) / 10) * 10 * H.gold, kind: r() * 3 | 0, grade: pickW(L.grade[h].map((w, j) => j < H.min ? 0 : w), r), card: r() < L.card[h] * H.luck ? ph : 0, wear: '', dup: 0 };
  D.coin += out.gold; K.scroll[out.kind][out.grade]++; if (out.card) K.card[ph - 1]++;
  if (r() < L.wear[h] * H.luck) { out.wear = c; if (SLOTS.every(([s]) => D.own[c][s].includes(RAID))) { out.dup = L.dup; D.coin += L.dup; } else for (const [s] of SLOTS) if (!D.own[c][s].includes(RAID)) D.own[c][s].push(RAID); }
  Save.put(); return out;
}
/* 주문서를 쓴다. 실패하면 주문서만 사라진다 */
function useScroll(kind, grade, r = Math.random) { const K = Save.d.king, S = BOSS.loot.scroll[grade]; if (!K.scroll[kind][grade] || K.up[kind] >= BOSS.loot.cap) return null; K.scroll[kind][grade]--; const ok = r() < S.rate, up = ok ? Math.min(S.up, BOSS.loot.cap - K.up[kind]) : 0; K.up[kind] += up; Save.put(); return { ok, up }; }
const cardSum = () => Save.d.king.card.reduce((a, b) => a + b, 0);
/* 주문서 값으로 카드를 낸다. 많이 가진 왕의 카드부터 나간다 */
function payCards(n) { const c = Save.d.king.card; if (cardSum() < n) return false; while (n--) c[c.indexOf(Math.max(...c))]--; return true; }

/* ---------- 그림 ---------- */
const scrollSpr = (kind, grade) => paintSprite(`scroll.${kind}.${grade}`, 40, 40, 1, 20, 20, P => {
  const [a, b] = GRADES[grade], p = ramp(['#8a6a40', '#c8a468', '#f0dcac', '#fff6d8', '#ffffff']), r = ramp(a), w = ramp(['#3a1c14', '#6a3420', '#a05c30', '#d89850', '#ffd89c']), t = ramp(STATS[kind].col); P.F = frame(0, 0, -20);
  P.part(.5).poly([-13, -8, 13, -8, 13, 8, -13, 8], p, (x, y) => .8 - Math.abs(y) * .05); P.part(.5).poly([-5, -8.6, 5, -8.6, 5, 8.6, -5, 8.6], r, (x, y) => .78 - Math.abs(y) * .05); for (const s of [-1, 1]) { P.part(.5).limb(s * 14.4, -9.4, s * 14.4, 9.4, 2.6, 2.6, p, .1); P.part(.45).disc(s * 14.4, -11.4, 2.2, w).disc(s * 14.4, 11.4, 2.2, w); }
  P.part(.45).disc(0, 0, 5.4, ramp(grade === 3 ? GOLD : b), .1); const d = C('#2a1218'); if (kind === 0) { P.part(.3).poly([-3.4, 3.6, 2.4, -3.6, 4, -4, 3.6, -2.4, -2.4, 4.4], t, .7); P.seg(-3.4, 1.4, -.8, 3.8, d); } else if (kind === 1) P.part(.3).poly([-3.6, -3, 0, -4.2, 3.6, -3, 3, 1.4, 0, 4.4, -3, 1.4], t, .68); else P.part(.3).blob([0, 4, -4, .2, -3.4, -3, 0, -1.8, 3.4, -3, 4, .2], t);
});
const cardSpr = k => paintSprite('kingcard.' + k, 40, 48, 1, 20, 24, P => { const c = CROWC[k]; P.part(.4).poly([-14, -20, 14, -20, 14, 20, -14, 20], ramp(SUNC), (x, y) => .78 - y * .012); P.part(.1).poly([-11.6, -17.6, 11.6, -17.6, 11.6, 17.6, -11.6, 17.6], ramp(c.hot), (x, y) => .5 - y * .012); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) samQuill(P, s * 3, 1, -90 + s * (24 + i * 24), 11, 2.4, c.q, .5, c.q.gold); sunCrest(P, 0, -2, 6, k); P.part(.3); for (let i = 0; i < k; i++) P.disc((i - (k - 1) / 2) * 5, 12.4, 1.7, ramp(SUNC), .2); });
/* 보물상자. open: 0 닫힘, 1 열림 */
const chestSpr = (g, open) => paintSprite(`chest.${g}.${open}`, 64, 64, 1, 32, 52, P => {
  const w = ramp(g ? ['#2a0c30', '#541c58', '#8a2c70', '#c8508c', '#ffa8c0'] : ['#3a1c10', '#6c3818', '#a86028', '#d89448', '#ffd48c']), m = ramp(g ? SUNC : ['#34303c', '#5c5868', '#9490a0', '#ccc8d4', '#ffffff']);
  if (open) { P.part(.5).poly([-20, -22, 20, -22, 17, -40, -17, -40], w, .38); P.part(.4).poly([-20, -24, 20, -24, 20, -20, -20, -20], m, .7); P.part(.1).poly([-17, -23, 17, -23, 17, -18, -17, -18], ramp(['#8a4a10', '#e89a20', '#ffd860', '#fff4b0', '#ffffff']), .9); }
  else { P.part(.6).blob([-21, -20, -21, -30, -15, -37, 0, -39, 15, -37, 21, -30, 21, -20, 0, -19], w); P.decal(() => { for (const x of [-12, 0, 12]) P.seg(x, -38, x, -20, w[1]); }); }
  P.part(.5).poly([-20, -20, 20, -20, 19, 0, -19, 0], w, (x, y) => .62 + y * .008); P.decal(() => { for (const y of [-13, -6]) P.seg(-19, y, 19, y, w[1]); }); for (const x of [-17, 17]) P.part(.45).poly([x - 3, -20, x + 3, -20, x + 2.6, 0, x - 2.6, 0], m, .6); P.part(.45).poly([-21, -21.4, 21, -21.4, 21, -17.6, -21, -17.6], m, .72);
  P.part(.5).disc(0, -17, 5, m, .1); if (g) sunCrest(P, 0, -17, 4.4, 1); else P.decal(() => { P.disc(0, -17.6, 1.6, '#1a1018'); P.seg(0, -17, 0, -14, '#1a1018'); });
});
const spr = (s, cls) => cvOf(s, 'px ' + (cls || ''));

/* ---------- 전투 중: 상자와 주문서가 튀어나와 플레이어에게 날아간다 ---------- */
function flyLoot(G, s, i, n, word, col) {
  const b = G.p2, x0 = b.x, y0 = scr(b, 60), x1 = clamp(b.x + (G.p1.x < b.x ? -1 : 1) * 70 + (i - (n - 1) / 2) * 46, 60, WORLD - 60), y1 = 262; let hit = 0, told = 0;
  G.fx.add(2.6 + i * .12, (g, k) => {
    const t = k * (2.6 + i * .12), p = G.p1; let x, y, z = .8; if (t < .55) { const u = t / .55; x = lerp(x0, x1, u); y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 90; } else if (t < 1.7 + i * .12) { x = x1; y = y1 - Math.abs(Math.sin((t - .55) * 9)) * 16 * Math.exp(-(t - .55) * 4); if (!hit) { hit = 1; Sound.play('stone'); } glow(g, x, y - 14, 34 + Math.sin(t * 8) * 4, col, .55); } else { const u = EASE.in(clamp((t - 1.7 - i * .12) / .6)); x = lerp(x1, p.x, u); y = lerp(y1, scr(p, 40), u); z = .8 - u * .5; if (u >= 1) { if (!told) { told = 1; Sound.play('chime'); G.fx.word(p.x, scr(p, 112 + i * 14), word, col); } return; } }
    g.drawImage(s, Math.round(x - s.ox * z), Math.round(y - s.oy * z), Math.round(s.width * z), Math.round(s.height * z));
  });
}
Object.assign(BossBattle.prototype, {
  /* 구간 돌파 상자. 나온 즉시 저장되므로 뒤에 지더라도 남는다 */
  spoils() { if (this.o.dry) return; const K = Save.d.king, L = rollBoxes(this.lv, this.ph, this.p1.char); K.box.push(...L); this.got.push(...L); Save.put(); L.forEach((b, i) => flyLoot(this, chestSpr(b[1], 0), i, L.length, b[1] ? '고급 상자 +1' : '일반 상자 +1', b[1] ? '#ffb0d0' : '#ffd890')); },
  /* 그로기 때 가끔 떨어지는 주문서 */
  dropScroll() { if (this.o.dry) return; const R = BOSS.loot.drop; if (Math.random() >= R.chance) return; const g = Math.random() < R.high ? 1 : 0, k = Math.random() * 3 | 0; Save.d.king.scroll[k][g]++; Save.put(); this.found = (this.found || 0) + 1; flyLoot(this, scrollSpr(k, g), 0, 1, `${STATS[k].name} 주문서(${BOSS.loot.scroll[g].name})`, GRADES[g][1]); },
});

/* =====================================================================
   화면
   ===================================================================== */
/* 상자 여러 개를 늘어놓고 눌러서 연다 */
function boxShelf(L, done) {
  const w = el('div', 'shelf'), all = [];
  L.forEach(b => {
    const c = el('div', 'case'), e = el('button', 'chest g' + b[1]), out = el('div', 'loot'); e.append(spr(chestSpr(b[1], 0))); e.setAttribute('aria-label', `${BOSS.level[b[0]].name} ${b[1] ? '고급' : '일반'} 상자 열기`); c.append(e, out); w.append(c);
    const open = quiet => { if (e.disabled) return; const r = openBox(b); if (!r) return; e.disabled = true; e.innerHTML = ''; e.append(spr(chestSpr(b[1], 1))); e.classList.add('open'); if (!quiet) { Sound.play('stone'); setTimeout(() => Sound.play(r.wear || r.card || r.grade > 1 ? 'level' : 'coin'), 120); } lootTags(r).forEach((q, i) => { q.style.animationDelay = i * .09 + .12 + 's'; out.append(q); }); done && done(r); };
    e.onclick = () => { Sound.init(); open(); }; all.push(open);
  });
  w.openAll = () => { all.forEach((f, i) => setTimeout(() => f(i > 0), i * 110)); }; return w;
}
function lootTags(r) {
  const row = (s, t, cls = '') => { const q = el('p', cls); q.append(spr(s), el('span', '', t)); return q; }, S = BOSS.loot.scroll[r.grade], L = [row(coinIcon(), won(r.gold)), row(scrollSpr(r.kind, r.grade), `${S.name} ${STATS[r.kind].name}`, 'g' + r.grade)];
  if (r.card) L.push(row(cardSpr(r.card), `${PHASES[r.card].king} 카드`, 'rare')); if (r.wear) L.push(row(partThumb(r.wear, 'crown', RAID), r.dup ? `의상 중복, 금화 ${r.dup}` : `${CHARS[r.wear].name} 삼족오 의상`, 'rare')); return L;
}

Object.assign(App, {
  ui_vault(tab = 'up') {
    const K = Save.d.king, V = this.view = { tab, at: 9, name: 'win', kind: 0, grade: 0, sel: null, ev: null, bits: [], hero: Save.d.hero }; this.head('보물 창고'); const T = el('div', 'tabs vt'); for (const [k, n] of [['up', '능력치 강화'], ['box', `보물상자${K.box.length ? ` ${K.box.length}` : ''}`], ['title', '칭호와 오라']]) T.append(this.btn(n, () => { if (k !== tab) this.go('vault', k); }, 'pick' + (k === tab ? ' on' : ''), 'page')); this.ui.append(T); V.purse = el('div', 'purse kp'); this.ui.append(V.purse); this.back(() => this.nav('trial'), '시험장으로');
    const box = el('div', 'booth vb'), cv = document.createElement('canvas'); cv.width = 270; cv.height = 290; V.cv = cv; V.buf = document.createElement('canvas'); V.buf.width = VW; V.buf.height = VH; V.cap = el('div', 'gauges'); box.append(cv, V.cap); this.ui.append(box); const z = 1.36 * Math.min(1, 108 / (topY(BODY[V.hero]) + (BODY[V.hero].up || 0))); V.d = new Doll(V.hero, Save.d.costumes[V.hero], z, 430, 330, 200, 300); V.d.pose = { ...POSE0, ...IDLE[V.hero] }; V.d.settle(40); V.list = el('div', 'goods vg'); V.act = el('div', 'deal vd'); this.ui.append(V.list, V.act); this.vaultPurse(); this.vaultGauges(); this['vault_' + tab]();
  },
  vaultPurse() { const V = this.view, K = Save.d.king; V.purse.innerHTML = ''; V.purse.append(coinEl(Save.d.coin)); K.card.forEach((n, i) => { const q = el('span', 'kc'); q.append(spr(cardSpr(i + 1)), el('b', '', String(n))); q.title = `${PHASES[i + 1].king} 카드 ${n}장`; q.setAttribute('aria-label', q.title); V.purse.append(q); }); },
  vaultGauges() { const V = this.view, K = Save.d.king, t = titleOf(K), cap = BOSS.loot.cap; V.cap.innerHTML = STATS.map((s, i) => `<div class="gz${V.tab === 'up' && V.kind === i ? ' on' : ''}" style="--c:${s.col}"><b>${s.name}</b><i><u style="width:${K.up[i] / cap * 100}%"></u></i><span>+${K.up[i]}%${t && t.stat[s.k] ? `<em> +${t.stat[s.k]}%</em>` : ''}</span></div>`).join('') + `<p>${t ? `칭호 "${t.name}"의 몫이 함께 붙는다. ` : ''}보스전에서만, 모든 무장에게 적용된다.</p>`; },

  /* ----- 능력치 강화 ----- */
  vault_up() {
    const V = this.view, K = Save.d.king, L = BOSS.loot.scroll; V.list.innerHTML = ''; const G = el('div', 'scrolls'); G.append(el('span'), ...L.map((s, j) => el('span', 'sh g' + j, `<b>${s.name}</b>성공 ${Math.round(s.rate * 100)}%, +${s.up}%`)));
    STATS.forEach((s, i) => { G.append(el('span', 'sr', `<b style="color:${s.col}">${s.name}</b>`)); L.forEach((_, j) => { const n = K.scroll[i][j], b = el('button', `scroll g${j}${n ? '' : ' none'}${V.kind === i && V.grade === j ? ' sel' : ''}`); b.append(spr(scrollSpr(i, j)), el('b', '', `${n}장`)); b.setAttribute('aria-label', `${L[j].name} ${s.name} 주문서 ${n}장`); b.onclick = () => { if (V.ev) return; V.kind = i; V.grade = j; Sound.play('move'); this.vault_up(); this.vaultGauges(); }; G.append(b); }); }); V.list.append(G); this.vaultDeal();
    this.keyFn = k => { const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k]; if (d) { if (V.ev) return true; V.kind = (V.kind + d[0] + 3) % 3; V.grade = (V.grade + d[1] + 4) % 4; Sound.play('move'); this.vault_up(); this.vaultGauges(); return true; } if (k === 'KeyZ') { this.vaultUse(); return true; } };
  },
  vaultDeal() {
    const V = this.view, K = Save.d.king, S = BOSS.loot.scroll[V.grade], s = STATS[V.kind], n = K.scroll[V.kind][V.grade], full = K.up[V.kind] >= BOSS.loot.cap, A = V.act; A.innerHTML = ''; A.append(el('div', '', `<h3>${S.name} ${s.name} 주문서</h3><p>${full ? `${s.name}은 이미 끝까지 올랐다.` : `성공 ${Math.round(S.rate * 100)}%, 성공하면 ${s.text} +${S.up}%. 실패하면 주문서만 사라진다.`}</p>`)); const R = el('div', 'dl');
    const use = this.btn(`쓰기${n ? ` (${n}장)` : ''}`, () => this.vaultUse(), 'gold', ''); use.disabled = !n || full || !!V.ev; R.append(use); const buy = el('div', 'dl2'), add = (t, ok, pay) => { const b = this.btn(t, () => { if (V.ev || !pay()) return Sound.play('no'); K.scroll[V.kind][V.grade]++; Save.put(); Sound.play('coin'); this.vaultPurse(); this.vault_up(); }, 'small2', ''); b.disabled = !ok || !!V.ev; buy.append(b); };
    if (S.gold) add(`금화 ${won(S.gold)}에 사기`, Save.d.coin >= S.gold, () => Save.pay(S.gold)); add(`왕 카드 ${S.card}장과 바꾸기`, cardSum() >= S.card, () => payCards(S.card)); R.append(buy); A.append(R);
  },
  /* 결과는 누르는 순간 저장되고, 화면에는 주문서가 펼쳐진 뒤에 보인다 */
  vaultUse() { const V = this.view; if (V.ev) return; const r = useScroll(V.kind, V.grade); if (!r) return Sound.play('no'); V.ev = { ...r, t: 0, kind: V.kind, grade: V.grade, shown: 0 }; Sound.play('page'); this.vaultDeal(); },

  /* ----- 보물상자 ----- */
  vault_box() {
    const V = this.view, K = Save.d.king, A = V.act; V.list.innerHTML = ''; A.innerHTML = ''; const n = K.box.length, page = K.box.slice(0, 10); if (!n) { V.list.append(el('div', 'empty', '<h3>열 상자가 없다</h3><p>왕의 시험에서 왕을 한 명 넘을 때마다 상자가 나온다. 뒤의 왕일수록 더 많이, 더 좋은 상자가 나온다.</p>')); A.append(el('div', '', '<h3>상자를 얻으려면</h3><p>시험장에서 왕에게 도전하세요.</p>'), this.btn('시험장으로', () => this.nav('trial'), 'gold', 'gate')); return; }
    const S = boxShelf(page, () => { V.at = 0; V.name = 'win'; this.burst('#ffd860', 30); this.vaultPurse(); left--; if (!left) end(); }); let left = page.length; V.list.append(el('h4', '', n > page.length ? `상자 ${n}개 가운데 ${page.length}개` : `상자 ${n}개`), S);
    const all = this.btn('모두 열기', () => { all.disabled = true; S.openAll(); }, 'gold', ''); A.append(el('div', '', '<h3>보물상자</h3><p>상자를 하나씩 눌러 열거나 한꺼번에 연다. 나온 것은 바로 저장된다.</p>'), all); const end = () => { if (K.box.length) { all.replaceWith(this.btn('다음 상자', () => this.go('vault', 'box'), 'gold', 'page')); } else all.disabled = true; }; this.keyFn = k => { if (k === 'KeyZ') { const b = A.querySelector('.btn'); if (!b.disabled) b.click(); return true; } };
  },

  /* ----- 칭호와 오라 ----- */
  vault_title() {
    const V = this.view, K = Save.d.king, need = BOSS.loot.title; V.sel = V.sel || K.title || 'jumong'; V.list.innerHTML = ''; const it = el('div', 'items titles');
    for (const t of [...TITLES, { id: 'aura', name: '삼족오 날개 오라', text: '하드에서 네 왕의 시험을 모두 지난 무장의 등에 돋는 불의 날개. 능력치는 없다.' }]) { const own = t.id === 'aura' ? K.first[1] : K.titles.includes(t.id), on = t.id === 'aura' ? K.aura : K.title === t.id, b = el('button', 'item' + (V.sel === t.id ? ' sel' : '')); b.append(t.king ? spr(cardSpr(t.king)) : t.id === 'aura' ? spr(auraThumb()) : spr(samSun(1, 1)), el('div', '', `<b>${t.name}</b><em>${t.stat ? statText(t.stat) : '겉모습'}</em><small class="${on ? 'on' : own ? 'own' : ''}">${on ? '사용 중' : own ? '보유' : t.king ? `${PHASES[t.king].king} 카드 ${Math.min(need, K.card[t.king - 1])} / ${need}` : `${t.id === 'aura' ? '하드' : '노멀'} 첫 돌파 보상`}</small>`)); b.onclick = () => { V.sel = t.id; Sound.play('equip'); this.vault_title(); }; it.append(b); if (V.sel === t.id) V.pick = { t, own, on }; }
    V.list.append(it); const { t, own, on } = V.pick, A = V.act, can = own || t.king && K.card[t.king - 1] >= need; A.innerHTML = ''; A.append(el('div', '', `<h3>${t.name}</h3><p>${t.text}</p>`)); const b = this.btn(on ? '떼기' : own ? '달기' : t.king ? can ? `카드 ${need}장으로 얻기` : `카드 ${need - K.card[t.king - 1]}장 부족` : '아직 얻지 못함', () => { if (t.id === 'aura') K.aura = on ? 0 : 1; else if (on) K.title = ''; else { if (!own) { K.card[t.king - 1] -= need; K.titles.push(t.id); Sound.play('level'); this.burst('#ffd860', 40); } K.title = t.id; } Save.put(); Sound.play('equip'); this.vaultPurse(); this.vaultGauges(); this.vault_title(); }, 'gold', ''); b.disabled = !can; A.append(b); this.keyFn = null;
  },
  burst(col, n) { const V = this.view; for (let i = 0; i < n; i++) V.bits.push({ x: 320 + (Math.random() - .5) * 40, y: 200 + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 220, vy: -60 - Math.random() * 190, t: 0, m: .6 + Math.random() * .7, c: Math.random() < .3 ? '#ffffff' : col, s: 2 + (Math.random() * 2 | 0) }); },
  step_vault(dt) {
    const V = this.view, e = V.ev; V.at += dt; this.posed(V.d, V.at, V.name, V.name === 'win' ? 2.4 : .7); V.d.tick(-10); for (const b of V.bits) { b.t += dt; b.vy += (b.up || 420) * dt; b.x += b.vx * dt; b.y += b.vy * dt; } V.bits = V.bits.filter(b => b.t < b.m);
    if (e) { e.t += dt; if (e.t > .75 && !e.shown) { e.shown = 1; if (e.ok) { Sound.play('level'); this.burst(STATS[e.kind].col, 46); V.at = 0; V.name = 'win'; } else { Sound.play('no'); Sound.play('stone'); for (let i = 0; i < 26; i++) V.bits.push({ x: 320 + (Math.random() - .5) * 34, y: 54 + (Math.random() - .5) * 20, vx: (Math.random() - .5) * 50, vy: -10 - Math.random() * 40, up: 60, t: 0, m: .7 + Math.random() * .7, c: ['#4a4048', '#7a6c70', '#e8602c'][i % 3], s: 2 }); V.at = 0; V.name = 'hit'; } this.vaultGauges(); } if (e.t > (e.ok ? 1.75 : 1.5)) { V.ev = null; this.vault_up(); } }
  },
  draw_vault(g) {
    this.drawBackdrop(g); const V = this.view, b = V.buf.getContext('2d'), q = V.cv.getContext('2d'), t = this.t, e = V.ev, D = Save.d, y = 222; b.imageSmoothingEnabled = q.imageSmoothingEnabled = false; b.globalAlpha = 1; drawStage(b, PHASES[4].stage, 120, t); b.fillStyle = 'rgba(18,8,36,.34)'; b.fillRect(0, 0, VW, VH); glow(b, 320, 150, 130, '#ffb840', .22);
    b.globalAlpha = .5; ellFill(b, 320, y + 1, 52, 8, '#080410'); b.globalAlpha = 1; if (e && e.shown && e.ok) { const k = clamp((e.t - .75) * 4) * clamp((1.75 - e.t) * 2.4), c = STATS[e.kind].col; b.globalAlpha = .5 * k; b.fillStyle = c; b.fillRect(320 - 34 * k, 0, 68 * k, y); b.globalAlpha = .7 * k; b.fillStyle = '#fffbe0'; b.fillRect(320 - 12 * k, 0, 24 * k, y); b.globalAlpha = 1; glow(b, 320, y - 40, 120, c, .7 * k); }
    if (D.king.aura || V.tab === 'title' && V.sel === 'aura') drawAura(b, 320, y - 78, t, .86); b.drawImage(V.d.render(), 120, y - 300);
    if (V.tab === 'title') { const T = TITLES.find(q => q.id === V.sel) || titleOf(D.king); if (T) { b.font = 'bold 15px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; b.textAlign = 'center'; const w = Math.ceil(b.measureText(T.name).width / 2) + 12; b.fillStyle = '#2a0f22'; b.fillRect(320 - w, 32, w * 2, 24); b.fillStyle = '#e2ab4a'; b.fillRect(320 - w, 32, w * 2, 1); b.fillRect(320 - w, 55, w * 2, 1); b.fillStyle = '#ffe9a0'; b.fillText(T.name, 320, 49); } }
    if (V.tab === 'up') { const K = e || V, has = e || D.king.scroll[V.kind][V.grade], s = scrollSpr(K.kind, K.grade), k = e ? clamp(e.t / .75) : 0, Y = 52 - EASE.io(k) * 2 + Math.sin(t * 2.4) * 2, sh = e && !e.shown ? Math.sin(e.t * 70) * k * 3 : 0, z = 1.2 + k * .4; if (!(e && e.shown)) { b.globalAlpha = has ? 1 : .3; glow(b, 320, Y, 34 + k * 50, GRADES[K.grade][0], .5 + k * .5); b.drawImage(s, Math.round(320 - 20 * z + sh), Math.round(Y - 20 * z), Math.round(40 * z), Math.round(40 * z)); b.globalAlpha = 1; } else { const a = clamp((e.t - .75) * 6), T = e.ok ? `성공! ${STATS[e.kind].name} +${e.up}%` : '실패. 주문서가 재가 되었다'; b.globalAlpha = a; b.font = 'bold 18px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; b.textAlign = 'center'; b.fillStyle = '#1a0a18'; for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [1, 2], [-1, 2]]) b.fillText(T, 320 + i, 60 - a * 6 + j); b.fillStyle = e.ok ? '#ffe9a0' : '#c8b8c4'; b.fillText(T, 320, 60 - a * 6); b.globalAlpha = 1; } }
    for (const p of V.bits) { b.globalAlpha = clamp((p.m - p.t) * 3); b.fillStyle = p.c; b.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } b.globalAlpha = 1; q.drawImage(V.buf, 185, 20, 270, 290, 0, 0, 270, 290);
  },
});
const auraThumb = () => sprite('aurathumb', () => { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), s = auraSpr(2); g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, 260, 190, 0, 8, 48, 35); return c; });
