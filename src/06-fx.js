'use strict';
/* =====================================================================
   효과음(WebAudio 합성)과 전투 이펙트
   ===================================================================== */
const Sound = {
  ctx: null, on: true, music: true, mode: null, next: 0, step: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.out = c.createGain(); this.out.gain.value = this.on ? .5 : 0; const k = c.createDynamicsCompressor(); this.out.connect(k); k.connect(c.destination);
    this.bgm = c.createGain(); this.bgm.gain.value = .32; this.bgm.connect(this.out);
    const n = this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .5 : 0; return this.on; },
  tone(f0, f1, dur, type = 'sine', vol = .3, at = 0, dst) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dst || this.out); o.start(t); o.stop(t + dur + .02);
  },
  hiss(f0, f1, dur, vol = .3, q = 1, at = 0, type = 'bandpass', dst) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(dst || this.out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  },
  /* 가야금 비슷한 뜯는 소리 */
  pluck(f, vol, at, dst) { this.tone(f * 1.012, f, .9, 'triangle', vol, at, dst); this.tone(f * 2, f * 2, .22, 'sawtooth', vol * .16, at, dst); },
  play(n, k = 1) {
    if (!this.ctx) return; const T = (...a) => this.tone(...a), H = (...a) => this.hiss(...a);
    switch (n) {
      case 'move': T(660, 700, .05, 'triangle', .12); break;
      case 'ok': T(520, 780, .1, 'triangle', .25); T(1040, 1040, .25, 'sine', .12, .06); break;
      case 'back': T(500, 330, .1, 'triangle', .2); break;
      case 'slash': H(1500, 6400, .09, .42, 1.1); T(760, 240, .07, 'triangle', .1); break;
      case 'heavy': H(460, 4200, .15, .55, .8); T(180, 48, .18, 'sine', .45); break;
      /* 타격음: 순간 파열음 + 살이 울리는 중음 + 묵직한 저음을 겹친다 */
      case 'hit': H(5200, 1200, .035, .75, .5, 0, 'highpass'); H(1500 * k, 220, .09, .65, .7); T(260 * k, 58, .1, 'square', .26); T(110 * k, 38, .15, 'sine', .7); break;
      case 'cut': H(7200, 2600, .06, .55, 1.6); T(2300 * k, 1200, .07, 'sawtooth', .07); H(1300 * k, 200, .1, .65, .7); T(230 * k, 52, .11, 'square', .26); T(105, 36, .16, 'sine', .75); break;
      case 'thud': H(4200, 900, .03, .7, .6, 0, 'highpass'); H(900 * k, 160, .08, .7, .8); T(300 * k, 70, .08, 'triangle', .4); T(120, 42, .13, 'sine', .7); break;
      case 'big': H(6800, 1000, .05, .9, .5, 0, 'highpass'); H(1300, 70, .36, .95, .6, 0, 'lowpass'); T(180, 27, .44, 'sine', 1); T(96, 38, .22, 'square', .28); break;
      case 'wall': H(700, 60, .4, .95, .6, 0, 'lowpass'); T(110, 26, .4, 'sine', .9); H(2600, 500, .14, .35, .8, .03); break;
      case 'step': H(430, 130, .045, .3, .8, 0, 'lowpass'); T(96, 52, .045, 'sine', .2); break;
      case 'skid': H(1100, 260, .2, .26, .8); break;
      case 'run': H(380, 1500, .14, .2, .8); T(120, 70, .07, 'sine', .25); break;
      /* 화면 효과음 */
      case 'coin': T(1319, 1319, .07, 'square', .09); T(1760, 1760, .3, 'square', .08, .07); T(2637, 2637, .22, 'sine', .07, .14); break;
      case 'equip': H(900, 2800, .11, .24, 1); T(420, 640, .1, 'triangle', .22, .04); T(840, 850, .18, 'sine', .1, .1); break;
      case 'page': H(2600, 900, .13, .2, 1.1); H(1500, 3200, .07, .1, 1.4, .07); break;
      case 'no': T(190, 150, .11, 'square', .12); T(170, 128, .15, 'square', .12, .12); break;
      case 'swap': H(700, 3000, .12, .22, .9); this.pluck(440, .12, .03); break;
      case 'gate': T(98, 60, .5, 'sine', .55); H(300, 90, .45, .5, .7, 0, 'lowpass'); this.pluck(294, .2, .05); this.pluck(440, .2, .13); this.pluck(587, .22, .21); break;
      case 'lock': T(150, 44, .3, 'sine', .8); H(5200, 700, .1, .5, .6); [294, 440, 587, 880].forEach((f, i) => this.pluck(f, .22, .03 + i * .045)); break;
      case 'vs': T(150, 26, .9, 'sine', 1); H(5000, 90, .6, .75, .5, 0, 'lowpass'); T(147, 145, .9, 'sawtooth', .13); T(220, 218, .9, 'sawtooth', .1); this.drum(.42, .8); this.drum(.56, .9); break;
      case 'level': [587, 740, 880, 1175, 1480].forEach((f, i) => T(f, f, .35, 'triangle', .2, i * .08)); break;
      case 'arrow': H(3600, 1500, .1, .25, 3); T(900, 300, .06, 'triangle', .16); break;
      case 'draw': H(500, 1100, .2, .07, 8); break;
      case 'ghost': T(420, 880, .22, 'sine', .16); T(436, 610, .3, 'triangle', .1, .08); H(900, 260, .3, .2, 2.4); break;
      case 'jade': T(1200, 1700, .16, 'sine', .16); T(1800, 2400, .2, 'sine', .07, .03); break;
      case 'mok': T(620 * k, 410 * k, .05, 'square', .1); T(830 * k, 560 * k, .09, 'sine', .5); T(415 * k, 300 * k, .12, 'triangle', .3); break;
      case 'chime': [784, 988, 1175, 1568].forEach((f, i) => T(f, f, .6, 'sine', .12, i * .05)); break;
      case 'bell': T(220, 218, 1.6, 'sine', .35); T(553, 550, 1.1, 'sine', .12); T(880, 876, .7, 'sine', .08); break;
      case 'stone': H(260, 90, .3, .8, .7, 0, 'lowpass'); T(80, 40, .25, 'square', .2); break;
      case 'horse': for (let i = 0; i < 6; i++) { T(110, 48, .07, 'sine', .5, i * .085); H(700, 200, .05, .18, 1, i * .085); } break;
      case 'roar': T(120, 60, .5, 'sawtooth', .28); H(420, 180, .5, .4, 1.4); break;
      case 'dash': H(500, 1900, .16, .22, .9); break;
      case 'warn': T(740 * k, 730 * k, .09, 'square', .13); T(1110 * k, 1100 * k, .07, 'triangle', .1, .02); break;
      case 'silk': H(1200, 4600, .16, .2, 1.4); H(3200, 900, .14, .12, 2, .06); break;
      case 'jump': T(220, 440, .12, 'triangle', .14); break;
      case 'land': H(300, 90, .1, .35, .7, 0, 'lowpass'); break;
      case 'ult': T(98, 98, 1.4, 'sawtooth', .16); T(147, 147, 1.4, 'sawtooth', .12); H(200, 5000, .8, .22, .8); this.drum(.0, .9); this.drum(.34, .9); break;
      case 'phoenix': T(900, 1900, .3, 'sine', .18); T(1900, 1100, .5, 'sine', .16, .28); H(800, 3000, .8, .16, 1); break;
      case 'ko': T(160, 30, .9, 'sine', .9); H(2200, 80, .8, .6, .5, 0, 'lowpass'); break;
      case 'gong': T(130, 126, 2.4, 'sine', .5); T(311, 305, 1.7, 'triangle', .14); T(467, 460, 1.2, 'sine', .1); H(3000, 700, .9, .1, .6); break;
      case 'win': [392, 440, 523, 659, 784].forEach((f, i) => this.pluck(f, .26, i * .13)); break;
      case 'lose': [440, 392, 330, 294].forEach((f, i) => this.pluck(f, .22, i * .2)); break;
    }
  },
  drum(at, v = .6, dst) { this.tone(120, 50, .22, 'sine', v, at, dst); this.hiss(600, 120, .08, v * .4, .7, at, 'lowpass', dst); },
  /* 오음계 반주: 장단(북)과 뜯는 가락 */
  setMode(m) { if (this.mode !== m) { this.mode = m; this.step = 0; } },
  tick() {
    const c = this.ctx; if (!c || !this.mode || c.state !== 'running') return; if (this.next < c.currentTime) this.next = c.currentTime + .05;
    const F = this.mode === 'fight', sp = F ? .13 : .26; const S = [0, 3, 5, 7, 10], base = 146.83;
    while (this.next < c.currentTime + .15) {
      const at = this.next - c.currentTime, s = this.step++, b = s % 12, bar = Math.floor(s / 12), note = i => base * Math.pow(2, (S[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
      if (this.music) {
        if (F) { if (b === 0 || b === 6) this.drum(at, .75, this.bgm); if (b === 4 || b === 9 || b === 11) this.tone(330, 210, .06, 'square', .1, at, this.bgm); if (b === 0) this.tone(note(-5 + [0, 0, 3, 2][bar % 4]), note(-5 + [0, 0, 3, 2][bar % 4]), sp * 11, 'sawtooth', .1, at, this.bgm); }
        else if (b === 0) { this.tone(note(-5 + [0, 2, 3, 1][bar % 4]), note(-5 + [0, 2, 3, 1][bar % 4]), sp * 12, 'triangle', .28, at, this.bgm); if (bar % 2 === 0) this.drum(at, .28, this.bgm); }
        const h = hash(b, bar % 4, F ? 3 : 8), ph = [5, 7, 9, 6][bar % 4]; if (b % (F ? 2 : 3) === 0 || h > .76) if (h > .18) this.pluck(note(ph + Math.round((hash(b, bar % 8, 5) - .5) * 5)), F ? .3 : .34, at, this.bgm);
      }
      this.next += sp;
    }
  },
};

const PAL = {   // 파티클용 색 (밝음 → 어두움)
  red: ['#fff0c0', '#ffa04a', '#ec4a2a', '#8c1426'], jade: ['#f4fffa', '#9cf0e0', '#3cbcc8', '#1a5c86'], gold: ['#fffdea', '#ffe07a', '#f0a830', '#94540e'], violet: ['#fbf6ff', '#c8b0ff', '#8a68e4', '#3a1c7c'],
  azure: ['#f4f8ff', '#b4ccf6', '#5c80d8', '#1c2a66'], ember: ['#fff4dc', '#ffa088', '#dc2c4a', '#3a1450'], silver: ['#ffffff', '#e2e9f8', '#a4b2d2', '#525c84'],
  blue: ['#f4fcff', '#a8dcff', '#5a9cf0', '#243c94'], dust: ['#e8dcd0', '#b8a8a4', '#84748a', '#4c4260'], hit: ['#ffffff', '#fff0a0', '#ffb040', '#e04828'], stone: ['#d8d8ea', '#a4a6c0', '#6c6e8e', '#3c3c58'],
};
const SKILLCOL = { gangmu: 'red', seorin: 'jade', yuha: 'gold' };

function ellFill(g, x, y, rx, ry, c) { g.fillStyle = c; ry = Math.max(1, ry); for (let j = -Math.floor(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry)))); if (w > 0) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } }
function ellRing(g, x, y, rx, ry, c, th = 1, gap = 0, ph = 0) { g.fillStyle = c; const n = Math.max(20, Math.round((rx + ry) * 2.2)); for (let i = 0; i < n; i++) { if (gap && ((i / n * gap + ph) % 1 + 1) % 1 > .62) continue; const a = i / n * TAU; g.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), th + 1, th); } }
let _tc; function tinted(cv, col, a = 1) { _tc = _tc || document.createElement('canvas'); if (_tc.width !== cv.width || _tc.height !== cv.height) { _tc.width = cv.width; _tc.height = cv.height; } const g = _tc.getContext('2d'); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; return _tc; }
function copyCanvas(cv) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; }

/* 초승달 검기 6프레임 */
function slashSprite(pal, r, a0, a1, i, thick = .5) {
  return paintSprite(`sl.${pal}.${r}.${a0}.${a1}.${i}.${thick}`, r * 2 + 12, r * 2 + 12, 1, r + 6, r + 6, P => {
    const k = [.45, .9, 1, 1, 1, 1][i], tail = [0, 0, .18, .42, .64, .82][i], w = [1, 1, .82, .56, .34, .16][i], c = PAL[pal], N = 26;
    const s = lerp(a0, a1, tail), e = lerp(a0, a1, k); P.part(0);
    for (const [q, col] of [[1, c[3]], [.82, c[2]], [.58, c[1]], [.3, c[0]]]) { const o = [], n = []; for (let j = 0; j <= N; j++) { const u = j / N, a = lerp(s, e, u) * RAD, t = Math.sin(Math.min(1, u * 1.08) * Math.PI * .86 + .1) * r * thick * w * q, R = r * (1 - (1 - q) * .06); o.push(Math.cos(a) * R, Math.sin(a) * R); n.unshift(Math.cos(a) * (R - t), Math.sin(a) * (R - t)); } const inn = []; for (let j = 0; j <= N; j++) inn.push(n[j * 2 + 0], n[j * 2 + 1]); P.poly([...o, ...inn], col); }
  }, null);
}

/* 타격 불꽃 4프레임: 맞은 방향으로 길게 터지는 별 모양 */
function impactSprite(pal, lv, i, v) {
  const R = [19, 27, 43, 64][lv], S = Math.ceil(R * 2.1);
  return paintSprite(`im.${pal}.${lv}.${i}.${v}`, S * 2, S * 2, 1, S, S, P => {
    const c = PAL[pal], n = [6, 8, 11, 14][lv], grow = [.72, 1, 1.12, 1.18][i], fat = [.5, .32, .17, .07][i]; P.part(0);
    const star = (r, w, col) => { const o = []; for (let j = 0; j < n * 2; j++) { const a = j / (n * 2) * TAU + v * .7 + .2, k = j & 1 ? w : (.55 + hash(j, v, lv) * .6) * (1 + Math.max(0, Math.cos(a)) * .65); o.push(Math.cos(a) * r * k, Math.sin(a) * r * k * .86); } P.poly(o, col); };
    if (i < 3) star(R * grow, fat, c[3]); star(R * grow * .9, fat * .9, c[2]); star(R * grow * .72, fat * .95, c[1]); if (i < 2) star(R * grow * .55, fat * 1.1, c[0]);
    if (i === 3) for (let j = 0; j < n; j++) { const a = j / n * TAU + v, q = R * (1 + hash(j, v) * .5); P.seg(Math.cos(a) * q, Math.sin(a) * q * .86, Math.cos(a) * q * 1.18, Math.sin(a) * q, c[1], 1); }
  }, null);
}

class FX {
  constructor() { this.p = []; this.a = []; this.txt = []; this.shake = 0; this.kick = 0; this.zoom = 0; this.at = [VW / 2, VH / 2]; }
  impact(x, y, dir, lv, pal) { const v = Math.random() * 3 | 0, s = dir < 0 ? -1 : 1; this.add([.11, .14, .2, .28][lv], (g, k) => { const q = impactSprite(pal, lv, Math.min(3, k * 4 | 0), v); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(s, 1); g.drawImage(q, -q.ox, -q.oy); g.restore(); }); }
  sparks(x, y, n, pal, sp, dir) { this.burst(x, y, n, pal, sp, { dir: dir > 0 ? 0 : 180, spread: 130, g: 420, life: .34, drag: 3.4 }); for (let i = Math.max(0, this.p.length - n); i < this.p.length; i++) this.p[i].k = 1; }
  /* 바닥 균열 */
  crack(x, y, r, life = .9) { const v = Math.random() * 99 | 0; this.add(life, (g, k) => { g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + v, px = x, py = y; const L = r * (.55 + hash(i, v) * .6) * Math.min(1, k * 14); for (let d = 0; d < L; d += 2) { a += (hash(d, i, v) - .5) * .5; px += Math.cos(a) * 2; py += Math.sin(a) * .8; g.fillStyle = '#1a1026'; g.fillRect(Math.round(px), Math.round(py), 2, 1); g.fillStyle = '#d8d0e4'; g.fillRect(Math.round(px), Math.round(py) + 1, 1, 1); } } g.globalAlpha = 1; }, { y: FLOOR.y0 - 1 }); }
  /* 화면 좌표계: x=월드x, y=바닥y-높이 */
  burst(x, y, n, pal, sp = 120, o = {}) { const c = PAL[pal]; for (let i = 0; i < n && this.p.length < 700; i++) { const a = (o.dir ?? 0) * RAD + (Math.random() - .5) * (o.spread ?? 360) * RAD, v = sp * (.3 + Math.random() * .9); this.p.push({ x: x + (Math.random() - .5) * (o.w || 4), y: y + (Math.random() - .5) * (o.h || 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 260, l: 0, m: (o.life || .45) * (.6 + Math.random() * .7), s: o.s || 2, c, d: o.drag ?? 2.4 }); } }
  smoke(x, y, n, c, o = {}) { for (let i = 0; i < n && this.p.length < 700; i++) this.p.push({ x: x + (Math.random() - .5) * (o.w || 16), y: y + (Math.random() - .5) * (o.h || 6), vx: (Math.random() - .5) * (o.sp || 40) + (o.vx || 0), vy: -Math.random() * (o.up || 26), g: 0, l: 0, m: (o.life || .6) * (.6 + Math.random() * .8), s: (o.s || 6) * (.6 + Math.random() * .8), c: [c], puff: 1, d: 1.6 }); }
  add(life, draw, o = {}) { const e = { t: 0, life, draw, y: o.y ?? 9999, back: o.back }; this.a.push(e); return e; }
  slash(x, y, face, o) { const fr = [0, 1, 1, 2, 3, 4, 5], n = fr.length; this.add(o.life || .2, (g, k) => { const s = slashSprite(o.pal, o.r, o.a0, o.a1, fr[Math.min(n - 1, k * n | 0)], o.th); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face, o.flat || 1); g.drawImage(s, -s.ox, -s.oy); g.restore(); }, { y: o.y }); }
  ring(x, y, pal, r0, r1, life = .35, sq = .34) { const c = PAL[pal]; this.add(life, (g, k) => { const r = lerp(r0, r1, EASE.out(k)); ellRing(g, x, y, r, r * sq, c[Math.min(3, k * 4 | 0)], k < .5 ? 2 : 1); }, { y }); }
  star(x, y, pal, r = 18) { const c = PAL[pal]; this.add(.15, (g, k) => { const q = r * (1 - k * .5); g.fillStyle = c[k < .5 ? 0 : 1]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .4, L = i % 2 ? q * .6 : q; for (let d = -L; d <= L; d++) { const w = Math.max(1, (1 - Math.abs(d) / L) * 5 | 0); g.fillRect(Math.round(x + Math.cos(a) * d - w / 2), Math.round(y + Math.sin(a) * d - w / 2), w, w); } } }); }
  pillar(x, y, w, h, pal, life = .5, yy) { const c = PAL[pal]; this.add(life, (g, k) => { const q = k < .18 ? k / .18 : 1 - (k - .18) / .82, H = h * EASE.out(Math.min(1, k * 4)); for (let i = 0; i < 4; i++) { const W = Math.round(w * (1 - i * .24) * q); if (W < 1) continue; g.globalAlpha = i ? .85 : .4; g.fillStyle = c[3 - i]; g.fillRect(Math.round(x - W / 2), Math.round(y - H + i * 4), W, Math.round(H - i * 4)); } g.globalAlpha = 1; }, { y: yy ?? y }); }
  number(x, y, v, col, big) { this.txt.push({ x: x + (Math.random() - .5) * 18, y: y - (big ? 8 : 0), v: String(Math.round(v)), t: 0, col, big }); }
  word(x, y, s, col) { this.txt.push({ x, y, w: s, t: 0, col }); }
  update(dt) {
    for (const q of this.p) { q.l += dt; const f = Math.exp(-q.d * dt); q.vx *= f; q.vy = q.vy * f + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    this.p = this.p.filter(q => q.l < q.m); for (const e of this.a) e.t += dt; this.a = this.a.filter(e => e.t < e.life); for (const t of this.txt) t.t += dt; this.txt = this.txt.filter(t => t.t < .85); this.shake = Math.max(0, this.shake - dt * 30); this.kick *= Math.exp(-dt * 20); this.zoom *= Math.exp(-dt * 9);
  }
  drawParticles(g) {
    for (const q of this.p) { const k = q.l / q.m; if (q.puff) { const r = q.s * (1 - k * .5) * (k < .2 ? .5 + k * 2.5 : 1); g.globalAlpha = .55 * (1 - k); ellFill(g, q.x, q.y, r, r * .8, q.c[0]); g.globalAlpha = 1; } else if (q.k) { g.fillStyle = q.c[Math.min(2, k * 3 | 0)]; const v = Math.hypot(q.vx, q.vy) || 1, L = Math.min(16, v * .05) * (1 - k * .5); for (let d = 0; d < L; d++) g.fillRect(Math.round(q.x - q.vx / v * d), Math.round(q.y - q.vy / v * d), d < L * .4 ? 2 : 1, d < L * .4 ? 2 : 1); } else { g.fillStyle = q.c[Math.min(q.c.length - 1, k * q.c.length | 0)]; const s = Math.max(1, Math.round(q.s * (1 - k * .6))); g.fillRect(Math.round(q.x), Math.round(q.y), s, s); } }
  }
  drawText(g) {
    for (const t of this.txt) {
      const k = t.t / .85, y = Math.round(t.y - EASE.out(Math.min(1, k * 1.6)) * 22), big = t.t < .07 ? 1 : 0; if (k > .8 && (t.t * 40 | 0) & 1) continue;
      if (t.w) { g.font = 'bold 11px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#120c1e'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(t.w, Math.round(t.x) + a, y + b); g.fillStyle = t.col; g.fillText(t.w, Math.round(t.x), y); }
      else drawDigits(g, t.v, Math.round(t.x), y - big, t.col, (t.t < .05 ? 1 : 0) + (t.big ? 2 : 1));
    }
  }
}
/* 피해 숫자용 비트맵 글꼴 */
const DIG = ['0110100110011001100110010110', '0010011000100010001000100111', '0110100100010010010010001111', '1110000100010110000100011110', '0010011010101010111100100010', '1111100011100001000110010110', '0110100010001110100110010110', '1111000100100010010001000100', '0110100110010110100110010110', '0110100110010111000100010110'];
function digitSprite(d, col) { return sprite('dg' + d + col, () => { const c = document.createElement('canvas'); c.width = 6; c.height = 9; const g = c.getContext('2d'), B = DIG[d]; for (const [ox, oy, f] of [[0, 1], [2, 1], [1, 0], [1, 2], [1, 1, 1]]) { for (let i = 0; i < 28; i++) if (B[i] === '1') { g.fillStyle = f ? (i < 12 ? '#ffffff' : col) : '#180c20'; g.fillRect(i % 4 + ox, (i / 4 | 0) + oy, 1, 1); } } return c; }); }
function drawDigits(g, s, x, y, col, k = 1) { const w = 5 * k; x -= s.length * w / 2 | 0; for (const ch of s) { const c = digitSprite(+ch, col); g.drawImage(c, x, y - 9 * k, 6 * k, 9 * k); x += w; } }
