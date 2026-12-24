'use strict';
/* =====================================================================
   인형(Doll) 시스템
   뼈대(포즈) + 의상 슬롯(파츠) + 흔들리는 사슬(머리카락·망토·치마)을 분리한다.

   SLOTS  : 의상을 갈아입힐 수 있는 부위
   LAYERS : 뒤→앞으로 그리는 순서. 파츠 하나가 여러 층에 나뉘어 그려질 수 있다.
   PARTS  : PARTS[캐릭터][슬롯][번호] = { name, layers:{층:(P,R)=>…}, chains:{…} }
   ===================================================================== */
const SLOTS = [
  ['hair', '머리'], ['crown', '머리 장식'], ['top', '상의'], ['shoulder', '어깨'],
  ['bottom', '하의'], ['shoes', '신발'], ['back', '등 장식'], ['weapon', '무기'],
];
/* 표정: 상점에서 사는 얼굴. 눈을 감거나 기합을 넣는 순간에는 본래 표정이 앞선다 */
const EXPR = [{ name: '본래 표정', id: '', cost: 0 }, { name: '눈웃음', id: 'smile', cost: 200 }, { name: '윙크', id: 'wink', cost: 200 }, { name: '부릅뜬 눈', id: 'angry', cost: 250 }, { name: '졸린 눈', id: 'sleepy', cost: 250 }, { name: '울먹울먹', id: 'cry', cost: 300 }, { name: '반짝이는 눈', id: 'star', cost: 400 }, { name: '하트 눈', id: 'heart', cost: 400 }];
const LAYERS = ['back', 'hairBack', 'armFar', 'shoulderFar', 'weaponFar', 'handFar', 'legFar', 'shoeFar', 'legNear', 'shoeNear',
  'skirt', 'torso', 'belt', 'neck', 'head', 'hairFront', 'crown', 'armNear', 'shoulderNear', 'weaponNear', 'handNear', 'over'];

/* 무장마다 다른 골격
   sw·tl  : 옷 그림의 기준 어깨너비와 몸통 길이(m=1 또는 0). 실제 크기는 kx(폭), ky(길이)가 정한다
   ua·fa  : 위팔, 아래팔    th·sn : 허벅지, 정강이
   aw·lw  : 팔, 다리 굵기    hs·hd·fs : 머리, 손, 발 크기
   nk·nf·nw : 목의 길이, 앞으로 내민 정도, 굵기    sl : 넓은 소매 크기    hw : 맞는 폭의 절반
   face   : 얼굴형    skin : 피부색 */
const BODY = {
  gangmu: { m: 1, sw: 8.8, tl: 29, hipw: 4, kx: 1.32, ky: 1.02, ua: 17, fa: 15.6, aw: 1.46, hd: 1.4, th: 23.4, sn: 21.8, lw: 1.32, hs: .97, fs: 1.22, nk: -3, nf: .8, nw: 1.6, sl: 1, hw: 16, face: 'bull', iris: '#8c2f2a', skin: ['#5e3028', '#9a5a40', '#cc8c64', '#e8b48a', '#ffdcb4'] },
  seorin: { m: 0, sw: 6.3, tl: 27, hipw: 3, kx: .87, ky: .93, ua: 15.4, fa: 15, aw: .8, hd: .82, th: 23.4, sn: 22.4, lw: .82, hs: .94, fs: .84, nk: .4, nf: -.8, nw: .86, sl: 1.12, hw: 12, face: 'crane', iris: '#2f7a78', skin: ['#84505a', '#c08a84', '#f0c8b4', '#fde2d0', '#fff6ea'] },
  yuha: { m: 0, sw: 6.8, tl: 27, hipw: 4, kx: 1.02, ky: .88, ua: 14.6, fa: 14.2, aw: 1, hd: 1.08, th: 22, sn: 20.5, lw: 1.2, hs: 1.1, fs: 1.12, nk: -2, nf: -.6, nw: .95, sl: 1, hw: 12, face: 'hawk', iris: '#3f62b8', skin: ['#70402c', '#b47048', '#e4a474', '#f8c894', '#ffe8c0'] },
};
/* 다리 길이 비율, 턱 높이, 정수리 높이 */
const legK = B => B.lk || (B.th + B.sn - 1) / 48, chinY = B => B.ch || B.th + B.sn - 1 + (B.tl + 2 + B.nk) * B.ky, topY = B => chinY(B) + 24 * B.hs;

/* 포즈 기본값: h=골반, ln=상체 기울기, hd=고개, n=가까운 손, f=먼 손(가슴 기준), a=가까운 발, b=먼 발, w=무기 각도, dr=활시위, rot=몸 전체 회전 */
const POSE0 = { hx: 0, hy: 0, ln: 0, hd: 0, nx: 2, ny: 28, fx: 12, fy: 26, ax: -8, ay: 0, bx: 8, by: 0, w: 0, dr: 0, rot: 0, open: 1 };
const POSEK = Object.keys(POSE0);
const mixPose = (a, b, t, o = {}) => { for (const k of POSEK) o[k] = a[k] + (b[k] - a[k]) * t; return o; };

function ik(ax, ay, tx, ty, l1, l2, bend) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .01;
  const m = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - .25); dx *= m / d; dy *= m / d; d = m;
  const a = Math.atan2(dy, dx) + bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[ax + Math.cos(a) * l1, ay + Math.sin(a) * l1], [ax + dx, ay + dy]];
}

class Chain {
  constructor(def) { this.n = def.n; this.len = def.len; this.def = def; this.p = null; }
  step(R, wx, wy, gx, gy) {
    const D = this.def, [ax, ay] = D.at(R), n = this.n, L = this.len;
    const rest = (typeof D.rest === 'function' ? D.rest(R) : D.rest) * RAD;
    const cu = (D.curl || 0) * RAD;
    if (!this.p) {
      this.p = []; let x = ax, y = ay;
      for (let i = 0; i < n; i++) { this.p.push({ x, y, ox: x, oy: y }); x += Math.cos(rest + cu * i) * L; y += Math.sin(rest + cu * i) * L; }
    }
    const p = this.p; p[0].x = p[0].ox = ax; p[0].y = p[0].oy = ay;
    for (let i = 1; i < n; i++) {
      const q = p[i], vx = (q.x - q.ox) * .86, vy = (q.y - q.oy) * .86, k = i / n;
      q.ox = q.x; q.oy = q.y;
      q.x += vx + (wx * k + gx) * (D.light || 1); q.y += vy + wy * k + gy;
      const a = rest + cu * (i - 1), st = (typeof D.st === 'function' ? D.st(R) : D.st) || .08;
      q.x += (p[i - 1].x + Math.cos(a) * L - q.x) * st; q.y += (p[i - 1].y + Math.sin(a) * L - q.y) * st;
    }
    for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || .01;
      b.x = a.x + dx / d * L; b.y = a.y + dy / d * L;
      if (!R.G && b.y > -.5) b.y = -.5;               // 바닥을 뚫지 않게
    }
  }
  pts() { return this.p.map(q => [q.x, q.y]); }
}


class Doll {
  constructor(char, costume, scale = 1.1, w = 250, h = 190, ox = 118, oy = 158) {
    this.char = char; this.B = BODY[char]; this.P = new Paint(w, h, scale, ox, oy); this.chains = {}; this.t = hash(w, char.length) * 9;
    this.pose = { ...POSE0 }; this.eye = 'open'; this.setCostume(costume);
  }
  setCostume(c) {
    this.costume = { ...c }; const keep = {};
    this.items = {};
    for (const [s] of SLOTS) {
      const it = PARTS[this.char][s][c[s] || 0] || PARTS[this.char][s][0]; this.items[s] = it;
      const B = this.B, q = B.beast ? 1 : s === 'bottom' || s === 'back' ? legK(B) : s === 'hair' || s === 'crown' ? B.hs : 1; for (const k in it.chains || {}) keep[k] = new Chain({ ...it.chains[k], len: it.chains[k].len * (k[1] === 'l' && k[0] === 's' ? B.sl : q) });
    }
    this.chains = keep;
  }
  solve(p) {
    if (this.B.solve) return this.B.solve(this, p);   // 네발 짐승처럼 뼈대가 아예 다른 무장
    const B = this.B, R = this.R = { B, p, ch: this.chains, t: this.t, eye: this.eye, expr: this.eye === 'open' ? (EXPR[this.costume.face] || EXPR[0]).id : '', fx: this.fx || {} };
    const lg = legK(B), rs = (B.ua + B.fa) / (B.m ? 33 : 31), hx = p.hx * lg, hy = -(B.th + B.sn - 1) + p.hy * lg;
    R.hip = [hx, hy];
    R.T = frame(hx, hy, p.ln, B.kx, B.ky);
    R.chest = fpt(R.T, 0, -B.tl + 2);
    const neck = fpt(R.T, .8 + B.nf, -B.tl - 2 - B.nk);
    R.H = frame(neck[0], neck[1], p.ln * .35 + p.hd, B.hs);
    R.sN = fpt(R.T, -B.sw, -B.tl + 2.5); R.sF = fpt(R.T, B.sw, -B.tl + 2.5);
    [R.eN, R.hN] = ik(...R.sN, R.chest[0] + p.nx * rs, R.chest[1] + p.ny * rs, B.ua, B.fa, 1);
    [R.eF, R.hF] = ik(...R.sF, R.chest[0] + p.fx * rs, R.chest[1] + p.fy * rs, B.ua, B.fa, 1);
    R.lN = fpt(R.T, -B.hipw, 0); R.lF = fpt(R.T, B.hipw, 0);
    [R.kN, R.aN] = ik(...R.lN, p.ax * lg, -4 * B.fs + p.ay * lg, B.th, B.sn, -1);
    [R.kF, R.aF] = ik(...R.lF, p.bx * lg, -4 * B.fs + p.by * lg, B.th, B.sn, -1);
    const ft = (y, x) => y < -1 ? clamp(-y * 2.2, 0, 42) : 0;
    R.fN = frame(R.aN[0], R.aN[1], ft(p.ay), B.fs); R.fF = frame(R.aF[0], R.aF[1], ft(p.by), B.fs);
    R.WN = frame(R.hN[0], R.hN[1], p.w); R.WF = frame(R.hF[0], R.hF[1], p.w);
    const c = Math.cos(p.rot * RAD), s = Math.sin(p.rot * RAD);
    R.G = Math.abs(p.rot) > .5 ? { px: hx, py: hy, x: hx, y: hy, c, s } : null;
    return R;
  }
  /* 물리 한 틱(1/60초). vx는 바라보는 방향 기준 속도 */
  tick(vx = 0, vz = 0) {
    this.t += 1 / 60;
    const R = this.solve(this.pose), a = -this.pose.rot * RAD, g = .42;
    const wx = -vx * .0062 - .16 - Math.sin(this.t * 1.7) * .1 - Math.sin(this.t * 3.1) * .05, wy = vz * .004 + Math.sin(this.t * 2.3) * .04;
    const gx = -Math.sin(-a) * -g * (R.G ? 1 : 0), gy = Math.cos(a) * g;
    for (const k in this.chains) this.chains[k].step(R, wx, wy, gx, gy);
  }
  settle(n = 40) { for (let i = 0; i < n; i++) this.tick(); return this; }
  render(cv) {
    this.paint(this.P.clear()); return this.canvas = this.P.toCanvas(OUTLINE, cv || this.canvas);
  }
  paint(P) {
    const R = this.solve(this.pose), base = this.B.base || BASE; P.G = R.G; R.t = this.t;
    for (const L of LAYERS) {
      const far = L.endsWith('Far');
      const b = base[L]; if (b) { P.F = null; P.shift = far ? -.16 : 0; b(P, R); }
      for (const [s] of SLOTS) {
        const it = this.items[s];
        const ov = IMAGE_PARTS[`${this.char}.${s}.${this.costume[s] || 0}.${L}`];
        P.F = null; P.shift = far ? -.16 : 0;
        if (ov) { P.part(); P.F = R[ov.bone]; P.stamp(ov.img, ov.px, ov.py, ov.scale); continue; }
        const f = this.hide !== s && it.layers && it.layers[L]; if (f) f(P, R);
      }
    }
  }
}

/* ---------- PNG 에셋 교체 지점 ----------
   setPartImage('gangmu','weapon',0,'weaponNear', dataURL, {bone:'WN', px:10, py:6, scale:1})
   뼈 이름: T 몸통, H 머리, WN/WF 손 무기, fN/fF 발                                         */
const IMAGE_PARTS = {};
function setPartImage(char, slot, index, layer, src, o = {}) {
  return new Promise((ok, no) => {
    const im = new Image(); im.onerror = no;
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer);
      IMAGE_PARTS[`${char}.${slot}.${index}.${layer}`] = { bone: o.bone || 'T', px: o.px ?? im.width / 2, py: o.py ?? im.height / 2, scale: o.scale || 1, img: { w: im.width, h: im.height, d } }; ok();
    };
    im.src = src;
  });
}

/* ---------- 의상과 무관한 몸(피부) ---------- */
/* 얼굴형. jaw: 얼굴 윤곽, eye: [너비, 높이, 눈꼬리 올림, 눈꺼풀], brow: [높이, 두께, 기울기, 색] */
const FACES = {
  bull: { jaw: [-7, -13, -5, -21, 2, -23, 8.8, -20, 11, -14, 11, -8, 11.4, -3, 8.4, 1.4, 2.6, 1.6, -3.4, -2, -6.2, -8], eye: [3.6, 2.2, -.3, .3], brow: [-14, 1.8, 1.3, '#2a1a22'] },
  crane: { jaw: [-6.4, -13, -5, -21, 2, -23, 7.8, -20, 9.4, -14, 8.8, -9, 7, -3.4, 4.8, .6, 3.6, .4, -1, -4, -5.4, -8.6], eye: [4.1, 2.1, .7, .9], brow: [-15.4, .7, -.2, '#3a2c44'] },
  hawk: { jaw: [-7.2, -13, -5, -21, 2, -23, 8.6, -20, 10.6, -14, 11, -9.6, 9.2, -4.4, 5.6, -2, 2.6, -2.2, -2.4, -4.8, -6.2, -8.6], eye: [4.2, 3.9, .2, 0], brow: [-16, 1.3, .3, '#3a2024'] },
  elder: { jaw: [-6.8, -13, -5, -21, 2, -23, 8.4, -20, 10.4, -14, 9.4, -9.4, 9, -3, 7, 3, 3.8, 3.4, -.8, -2, -5.4, -8], eye: [3.7, 1.6, .2, .8], brow: [-14.2, 1.5, .5, '#c4c8dc'] },
  fox: { jaw: [-7.4, -12.6, -5.4, -21.5, 2, -23.4, 8.8, -20.4, 11.2, -14, 11, -9.8, 7.8, -4.4, 5.4, -1.2, 4, -1.4, -2, -5.6, -6.6, -9.2], eye: [4.4, 3.2, 1.7, .1], brow: [-16.4, 1, -1.2, '#1c1426'] },
  /* 온달: 넓고 네모난 턱, 굵고 처진 눈썹의 우직한 얼굴 */
  ox: { jaw: [-7.4, -13, -5.4, -20.8, 2, -22.6, 9, -19.8, 11.8, -13.6, 12.2, -7, 12, -1.4, 9, 2.4, 2.4, 2.8, -4.2, .2, -7, -7], eye: [3.5, 2.9, -.5, .1], brow: [-15, 2.2, -1.5, '#241416'] },
  /* 연화동자: 볼이 통통한 둥근 얼굴, 짧고 옅은 눈썹 */
  bud: { jaw: [-7.4, -13, -5.4, -21.2, 2, -23, 8.6, -20, 11.2, -14, 11.8, -8.6, 10.6, -3.4, 7, -.6, 2.6, -.7, -2.6, -3, -7, -7.6], eye: [4.5, 4.7, .1, 0], brow: [-16.4, 1, -.9, '#8a5a50'] },
  /* 벼리: 볼이 넓고 턱이 뭉툭한 얼굴, 굵고 치켜올라간 눈썹, 그을음과 큰 웃음 */
  forge: { jaw: [-7.4, -13, -5.4, -21, 2, -22.8, 8.8, -20, 11.2, -14, 11.6, -8.6, 9.8, -3, 6.6, -.4, 3, -.5, -2.8, -3.2, -7, -7.8], eye: [4.4, 4.4, .3, 0], brow: [-16.8, 1.4, -.8, '#5a2c1a'] },
};
const BASE = {
  handFar(P, R) { P.part(.45).disc(...R.hF, 2.9 * R.B.hd, ramp(R.B.skin)); },
  handNear(P, R) { P.part(.45).disc(...R.hN, 3.1 * R.B.hd, ramp(R.B.skin)); },
  /* 목은 어깨에서 넓게 시작해 턱 안쪽까지 파고든다. 머리가 기울어도 따라간다 */
  neck(P, R) {
    const B = R.B, r = ramp(B.skin), a = fpt(R.T, .4, -B.tl + 3.4), b = fpt(R.H, 1.2, -5.4), m = [lerp(a[0], b[0], .42), lerp(a[1], b[1], .42)], w = (3.5 + B.m * .5) * Math.max(.92, B.nw); P.F = null;
    P.part(.3).limb(...fpt(R.T, -3.6, -B.tl + 2.6), ...m, 2.5 * w / 3.5, w * .9, r, -.1).limb(...fpt(R.T, 4, -B.tl + 2.8), ...m, 2.3 * w / 3.5, w * .9, r, -.04).limb(...a, ...b, w * 1.08, w, r, -.04);
    P.decal(() => { const c = fpt(R.H, 2, -.6), d = fpt(R.H, 6, 1); P.limb(...c, ...d, w * .72, w * .5, r[1]); });
  },
  head(P, R) {
    P.F = R.H; const r = ramp(R.B.skin), f = R.B.face, old = f === 'elder';
    P.part(.45).disc(-4.4, -8.8, f === 'fox' ? 2.5 : 2, r, -.1); if (f === 'fox') P.poly([-6.6, -9, -9, -14, -3.6, -10.6], r, .4);
    P.part(.45).blob(FACES[f].jaw, r, (x, y) => y > -3.2 - x * .1 ? .45 : x < -1.5 ? .5 : y < -15 ? .5 : old && x > 0 && x < 6 && y > -7.6 ? .34 : x > 5 && y > -10 && y < -6 ? .82 : .66);
    P.decal(() => face(P, R));
    if (old) {   // 가슴까지 내려오는 은빛 수염
      const h = HAIR.silver, w = Math.sin(R.t * 2) * .8; P.part(.35).poly([2.6, .6, 9.4, -.6, 9.2, 5, 7 + w, 12, 5 + w * 1.6, 17, 4, 11, 2.4, 5], h, (x, y) => .62 + (x - 5) * .05 - y * .012); P.decal(() => P.seg(5.6, 2, 5.4 + w, 13, h[1])); P.part(0).poly([3, -4, 6.4, -5.2, 9.6, -4, 10.4, 1, 9, -1.4, 6.6, -3, 4, -1.6, 2.4, 2], h, .82);
    }
  },
};

function face(P, R) {
  const B = R.B, f = B.face, Q = FACES[f], c = B.iris, e = R.eye, dk = C('#1b1020'), big = P.s * B.hs >= 1.6, [ew, eh, up, lid] = Q.eye, [by, bt, bs, bc] = Q.brow, hair = '#2c1c24';
  if (f === 'bull') {   // 턱을 따라 난 수염과 뺨의 흉터
    P.poly([-5, -6, -2, -5, 1.4, -5.6, 3.2, -3.4, 8.6, -3.4, 10, -6, 12, -6, 12, 3, -4, 3], hair); P.poly([3, -5.4, 6, -6.7, 9.8, -5.6, 9.6, -4.2, 6, -5, 3.2, -3.8], hair);
  }
  if (f === 'ox') { P.poly([-5.4, -5, -2.4, -4.2, 2.6, -1.6, 8.4, -1.6, 12.2, -5.6, 12, 3, -4, 3], '#7c4a3a'); if (big) { P.poly([4, 1, 7.4, .9, 7, 2.6, 4.4, 2.6], '#4a2a24'); P.poly([-5, -8, -3, -8, -2.8, -4.4, -5, -4.6], '#3a221e'); } }   // 짧게 돋은 수염과 구레나룻
  if (R.expr) return faceWith(P, R, R.expr, big);
  if (!big) {
    const g = f === 'elder' || f === 'crane';
    if (e === 'shut') { P.dot(1.2, -9.4, 3, 1, dk); P.dot(7.4, -9.4, 2, 1, dk); }
    else if (f === 'bud') { P.dot(1.4, -12.6, 3, 4, dk); P.dot(7.6, -12.6, 2, 4, dk); P.dot(1.4, -12.6, 1, 2, '#ffffff', 0, 1); P.dot(7.6, -12.6, 1, 2, '#ffffff', 0, 1); P.dot(1.4, -12.6, 1, 1, c, 1, 3); P.dot(1, -16.4, 3, 1, bc); P.dot(7.4, -16.2, 2, 1, bc); }
    else {
      P.dot(1, -11.8, 4, 1, dk); P.dot(7, -11.8, 3, 1, dk); if (f === 'fox') { P.dot(.2, -12.8, 2, 1, dk); P.dot(9.4, -12.8, 1, 1, dk); }
      const h = g ? 1 : f === 'hawk' || f === 'fox' || f === 'forge' ? 3 : 2; P.dot(2, -11, 3, h, '#fff6ee'); P.dot(7.6, -11, 2, h, '#fff6ee'); P.dot(2, -11, 2, h, c, 1); P.dot(7.6, -11, 1, h, c, 1); P.dot(2, -11, 1, Math.max(1, h - 1), dk, 1); P.dot(7.6, -11, 1, 1, dk, 1);
    }
    if (f === 'bull' || f === 'ox') { P.dot(.4, -14, 5, 2, bc); P.dot(7, -13.6, 4, 2, bc); } else if (f === 'elder') { P.dot(.4, -13.8, 5, 1, bc); P.dot(7, -13.4, 3, 1, bc); } else if (f === 'hawk') { P.dot(1, -15, 4, 1, bc); P.dot(7.4, -15, 3, 1, bc); }
    if (f === 'fox') { P.dot(-.6, -9.6, 2, 1, '#d02840'); P.dot(4, -4.6, 4, 1, '#8a2038'); P.dot(7.2, -5.4, 1, 1, '#8a2038'); }
    else if (f !== 'elder') P.dot(e === 'yell' ? 5 : 5.4, f === 'bull' ? -3.4 : -4.4, e === 'yell' || f === 'hawk' ? 3 : 2, e === 'yell' ? 2 : 1, f === 'bull' ? '#d08070' : f === 'crane' ? '#c03848' : f === 'bloom' ? '#e0304c' : f === 'bud' ? '#e85a5a' : '#b84a44'); if (f === 'bud') { P.dot(5.4, -4.4, 1, 1, '#c03848', 2, -1); P.dot(5.4, -4.4, 1, 1, '#c03848', -1, -1); P.dot(-1, -7.8, 2, 2, '#ffa8a0'); P.dot(10, -7.8, 1, 2, '#ffa8a0'); }
    if (f === 'bloom') { P.dot(.2, -7.6, 2, 1, '#ff9c98'); P.dot(8.8, -7.6, 1, 1, '#ff9c98'); P.dot(.4, -11.8, 1, 1, dk, -1, -1); }
    if (f === 'forge') { P.dot(4.4, -4.4, 5, 2, '#8a2a2c'); P.dot(4.4, -4.4, 5, 1, '#fff8f0'); P.dot(.6, -15.8, 4, 1, bc); P.dot(7.4, -15.4, 3, 1, bc); P.dot(.2, -11.8, 1, 1, dk, 0, -1); P.dot(-.6, -7.4, 2, 1, '#f08a68'); P.dot(9.4, -7.8, 2, 2, '#7a4a34'); }
    if (f === 'hawk') { P.dot(.2, -7.4, 2, 1, '#e8866a'); } if (f === 'elder') P.dot(1.4, -9, 1, 3, '#3a5ac8');
    return;
  }
  const eye = (x, w, h, out) => {      // out: 눈꼬리가 왼쪽이면 1, 오른쪽이면 -1
    const Y = -12, L = Y - (out > 0 ? up : 0), Rr = Y - (out < 0 ? up : 0), at = u => lerp(L, Rr, u);
    if (e === 'shut') { P.poly([x, L + 2, x + w * .5, Y + 3, x + w, Rr + 2, x + w * .5, Y + 3.9], dk); return; }
    if (f === 'bloom' || f === 'bud') {   // 동그랗고 큰 눈: 눈동자가 눈을 거의 채운다
      const cx = x + w * .53, cy = Y + h * .52, oct = (a, b, q, dy = 0) => P.poly([cx - a * .5, cy + dy - b, cx + a * .5, cy + dy - b, cx + a, cy + dy - b * .45, cx + a, cy + dy + b * .45, cx + a * .5, cy + dy + b, cx - a * .5, cy + dy + b, cx - a, cy + dy + b * .45, cx - a, cy + dy - b * .45], C(q));
      P.poly([x + .2, Y + 1.2, x + w * .28, Y - .1, x + w * .78, Y - .1, x + w, Y + 1.1, x + w - .2, Y + h * .8, x + w * .55, Y + h + .1, x + .5, Y + h * .8], C('#fffaf4')); oct(w * .37, h * .48, c); oct(w * .33, h * .2, '#f0a070', h * .24); oct(w * .19, h * .27, '#2a1018', -.1); P.poly([cx - w * .28, cy - h * .32, cx - w * .02, cy - h * .32, cx - w * .02, cy - h * .06, cx - w * .28, cy - h * .06], C('#ffffff')); P.poly([cx + w * .1, cy + h * .16, cx + w * .22, cy + h * .16, cx + w * .22, cy + h * .28, cx + w * .1, cy + h * .28], C('#fff0e0'));
      if (f === 'bud') { P.poly([x, Y + .9, x + w * .24, Y - .6, x + w * .78, Y - .6, x + w, Y + .8, x + w * .74, Y + .2, x + w * .28, Y + .2], dk); return; }
      P.poly([x - .3, Y + 1.7, x - (out > 0 ? .7 : .1), Y + .7, x + w * .24, Y - .8, x + w * .78, Y - .8, x + w + (out < 0 ? .6 : .1), Y + .6, x + w + .1, Y + 1.5, x + w * .74, Y + .1, x + w * .28, Y + .1], dk); return;
    }
    P.poly([x, L, x + w, Rr, x + w - .2, Rr + h, x + w * .5, Y + h + .3, x + .5, L + h * .9], C('#fff8f0'));
    P.poly([x + w * .28, at(.28), x + w * .92, at(.92), x + w * .86, Y + h, x + w * .34, Y + h], C(c));
    if (f === 'fox') P.poly([x + w * .54, at(.5), x + w * .72, at(.7), x + w * .68, Y + h, x + w * .57, Y + h], dk); else P.poly([x + w * .45, at(.45), x + w * .8, at(.8), x + w * .76, Y + h * .65, x + w * .48, Y + h * .65], dk);
    if (h > 2.4) P.poly([x + w * .36, Y + h * .7, x + w * .8, Y + h * .7, x + w * .74, Y + h, x + w * .42, Y + h], mixc(c, '#ffffff', .4));
    P.poly([x + w * .32, at(.3) + .4 + lid * .6, x + w * .5, at(.5) + .4 + lid * .6, x + w * .5, at(.5) + 1.2 + lid * .6, x + w * .32, at(.3) + 1.2 + lid * .6], C('#ffffff'));
    const T = .9 + (f === 'crane' || f === 'fox' ? .3 : 0); if (lid > .5) P.poly([x, L - .6, x + w, Rr - .6, x + w, Rr + lid * .7, x, L + lid * .7], ramp(B.skin)[1]);
    P.poly([x - (out > 0 ? .5 + up * .6 : .3), L - .2 + lid * .5, x + w * .5, Y - T - up * .3 + lid * .5, x + w + (out < 0 ? .5 + up * .4 : .3), Rr - .3 + lid * .5, x + w, Rr + .5 + lid * .5, x + w * .5, Y - .1 + lid * .5, x, L + .6 + lid * .5], dk);
    P.poly([x + .5, Y + h - .1, x + w - .4, Y + h - .1, x + w - .5, Y + h + .4, x + .7, Y + h + .4], ramp(B.skin)[1]);
  };
  eye(.5, ew, eh, 1); eye(6.6, ew * .72, eh, -1);
  const b = bs * .5; P.poly([-.2, by - b, 2, by - .9, 4.8, by + b, 4.7, by + b + bt, 2, by - .9 + bt, 0, by - b + bt * .7], C(bc)); P.poly([6.6, by + b, 8.6, by - .6, 10.4, by - b, 10.2, by - b + bt * .7, 8.5, by - .6 + bt, 6.6, by + b + bt], C(bc));
  faceNose(P, R);
  if (e === 'yell') { const w = f === 'hawk' || f === 'fox' ? .8 : 0; P.poly([3.7 - w, -4.8, 7.6 + w, -5, 6.8, -2, 4.6, -2], C('#7c2430')); P.poly([4.2 - w, -4.8, 7.2 + w, -5, 6.9, -4.2, 4.4, -4.1], C('#fff4ea')); }
  else if (f === 'fox') { P.poly([2.6, -4.5, 5, -3.9, 7.4, -4.6, 9, -6.2, 8, -4, 5.2, -3, 3, -3.8], C('#9a2440')); P.poly([6.6, -4.4, 7.4, -4.6, 7, -3.4], C('#ffffff')); }
  else if (f === 'hawk') { P.poly([3.6, -5.4, 7.6, -5.6, 6.8, -3.9, 5, -3.6], C('#a83440')); P.poly([4, -5.3, 7.2, -5.5, 6.9, -4.7, 4.5, -4.6], C('#fff8f0')); }
  else if (f === 'bloom') { P.poly([3.8, -4.7, 5, -4.9, 5.7, -4.5, 6.4, -4.9, 7.6, -4.8, 6.8, -3.3, 5.7, -2.9, 4.6, -3.3], C('#dc2c48')); P.poly([4.8, -3.9, 6.2, -3.9, 5.7, -3.3], C('#ff8a90')); }
  else if (f === 'bud') { P.poly([3.6, -5, 5.6, -4.6, 7.8, -5.2, 7.2, -3.2, 5.6, -2.5, 4.4, -3.2], C('#a83440')); P.poly([4.8, -3.6, 6.8, -3.7, 6, -2.8], C('#ff9a98')); }
  else if (f === 'ox') P.poly([3.6, -3, 8, -3.2, 8.4, -4, 8.2, -2.4, 5.8, -1.8, 3.8, -2.2], C('#8a3c34'));
  else if (f === 'forge') { P.poly([2.6, -4.6, 6, -4, 9.4, -5.8, 8.6, -2.6, 6, -1.4, 3.8, -2.2], C('#8a2a2c')); P.poly([3.2, -4.4, 6, -3.8, 8.9, -5.3, 8.6, -3.9, 6, -2.7, 3.8, -3.3], C('#fff8f0')); P.poly([5.3, -4, 6.1, -4, 6, -2.8, 5.3, -2.9], C('#8a2a2c')); }
  else if (f === 'crane') P.poly([4.4, -4, 5.6, -4.5, 6.8, -4.1, 6.2, -3.2, 5, -3.1], C('#c83850')); else if (f === 'bull') P.poly([4, -3.8, 7.8, -4, 7.6, -3.2, 4.2, -3], C('#c07868'));
  faceMarks(P, R);
}
function faceNose(P, R) {
  const B = R.B, f = B.face;
  const n = ramp(B.skin)[1]; if (f === 'ox') { P.poly([4.6, -7.4, 6, -9.4, 7.4, -7.6, 8.4, -6.2, 6.2, -5.2, 4.2, -6], n); P.poly([5.4, -8, 6.6, -8.4, 7, -7, 5.8, -6.8], ramp(B.skin)[3]); } else if (f === 'bud') P.poly([6, -7.6, 6.8, -7.2, 6, -6.9], n); else if (f === 'bull') P.poly([5.8, -10, 7.4, -7.8, 7.8, -6.6, 5.4, -6.6, 6.2, -8], n); else if (f === 'elder') P.poly([6, -11, 7.3, -7, 6.2, -5.8, 5.6, -6.6, 6.4, -7.4], n); else P.poly([6.2, -7.9, 7.1, -7.2, 6, -6.8], n);
}
/* 얼굴에 늘 있는 표시: 주근깨, 점, 화장, 흉터, 벽화 문양 */
function faceMarks(P, R) {
  const f = R.B.face;
  if (f === 'hawk') { P.poly([-.8, -7.8, 2, -7.8, 1.7, -6.8, -.4, -6.8], C('#f0a07a')); for (const [x, y] of [[.4, -6.4], [2, -6], [9, -6.8]]) P.dot(x, y, 1, 1, '#b06a44'); }
  if (f === 'bloom') { P.disc(.4, -7, 1.5, C('#ffb4a4')); P.disc(9.4, -7.2, .9, C('#ffb4a4')); if (P.s > 1.6) { P.disc(3.4, -17.6, .8, C('#d8283e')); P.disc(3.4, -19.4, .5, C('#d8283e')); } }
  if (f === 'forge') { P.disc(-.4, -6.8, 1.7, C('#f49878')); P.poly([8.6, -8, 10.8, -8.4, 10.6, -6.2, 9, -6], C('#8a5238')); P.poly([1, -18, 3.4, -18.4, 3, -17, 1.4, -16.9], C('#8a5238')); P.poly([5.6, -8.4, 7.4, -8.4, 7.2, -7.6, 5.8, -7.5], C('#b0704c')); }
  if (f === 'bud') { P.disc(.4, -7, 1.7, C('#ffac9c')); P.disc(9.8, -7.2, 1.2, C('#ffac9c')); P.disc(3.6, -18, .9, C('#e8a83a')); } if (f === 'ox') P.poly([9.2, -10.4, 10, -10.4, 9.4, -7.4, 8.8, -7.4], C('#e8a888'));
  if (f === 'crane') P.dot(2, -6.4, 1, 1, '#4a2430'); if (f === 'fox') { P.poly([-2.4, -12.6, .4, -11, -.6, -9.4], C('#d02840')); P.poly([10.6, -12.4, 9.6, -10.6, 10.8, -10], C('#d02840')); }
  if (f === 'bull') P.poly([-.4, -9.4, .6, -9.6, 3, -5.8, 2.2, -5.6], C('#f0b89a')); if (f === 'elder') { P.poly([1.6, -9.4, 2.7, -9.4, 2.4, -4.6, 1.9, -4.2], C('#3a5ac8')); P.poly([8, -9.4, 8.8, -9.4, 8.6, -5.6], C('#3a5ac8')); }
}
/* 구입한 표정. 얼굴형과 눈동자 색은 그대로 두고 눈썹, 눈, 입만 바꾼다 */
function faceWith(P, R, x, big) {
  const B = R.B, f = B.face, sk = ramp(B.skin), dk = C('#1b1020'), c = C(B.iris), old = f === 'elder', bull = f === 'bull', [ew, eh0] = FACES[f].eye, [by, bt, , bc] = FACES[f].brow, pink = C('#f08a9a'), wine = C('#7c2430'), my = bull ? -3.4 : -4.4;
  if (!big) {
    const d = (x, y, w, h, q, i = 0, j = 0) => P.dot(x, y, w, h, q, i, j), arc = (X, n) => { d(X, -11, n - 2, 1, dk, 1, -1); d(X, -11, 1, 1, dk); d(X, -11, 1, 1, dk, n - 1, 0); }, eye = (X, n) => { d(X, -11.8, n, 1, dk); d(X + .8, -11, n - 1, 2, '#fff6ee'); d(X + .8, -11, n - 2, 2, c, 1); d(X + .8, -11, 1, 1, dk, 1); };
    const both = fn => { fn(1, 4); fn(7, 3); }, brow = k => { if (k) { d(.6, -14.8, 2, 2, bc); d(.6, -14.8, 3, 2, bc, 2, 1); d(7, -14.8, 2, 2, bc, 0, 1); d(7, -14.8, 2, 2, bc, 2, 0); } else if (bull) { d(.4, -14, 5, 2, bc); d(7, -13.6, 4, 2, bc); } else if (f !== 'crane') { d(.8, -14.6, 4, 1, bc); d(7.4, -14.6, 3, 1, bc); } };
    if (x === 'smile') { both(arc); brow(); d(0, -7.4, 2, 1, pink); d(8.6, -7.4, 2, 1, pink); } else if (x === 'wink') { eye(1, 4); arc(7, 3); brow(); } else if (x === 'angry') { both(eye); brow(1); } else if (x === 'sleepy') { both((X, n) => { d(X, -10, n, 1, dk); d(X, -10, n, 1, sk[1], 0, -1); }); brow(); } else if (x === 'cry') { both(eye); brow(); for (const X of [2, 8]) d(X, -8.8, 1, 3, '#6ab8ff'); }
    else if (x === 'star') both((X, n) => { d(X, -12.4, n, 4, dk); d(X, -12.4, n - 1, 3, '#ffd84a', 0, 1); d(X, -12.4, 1, 1, '#ffffff', 1, 1); }); else both(X => { d(X, -12, 1, 2, '#f0305a'); d(X, -12, 1, 2, '#f0305a', 2); d(X, -12, 1, 2, '#f0305a', 1, 1); d(X, -12, 1, 1, '#ffb0c4'); });
    if (!old) { if (x === 'smile' || x === 'star' || x === 'heart') { d(4.6, my, 4, 1, wine); d(4.6, my, 2, 1, '#e8606a', 1, 1); } else if (x === 'wink') { d(4.8, my, 3, 1, wine); d(4.8, my, 1, 1, wine, 3, -1); } else if (x === 'angry') { d(4.6, my, 4, 2, wine); d(4.6, my, 2, 1, '#fff4ea', 1); } else d(5.4, my, 2, 1, wine); } else d(1.4, -9, 1, 3, '#3a5ac8'); return;
  }
  const e1 = [.4, ew + .2], e2 = [6.5, ew * .74], h = Math.max(3, eh0), arc = ([X, w], up = 1) => P.poly(up > 0 ? [X - .2, -9, X + w * .24, -11.4, X + w * .5, -12.2, X + w * .76, -11.4, X + w + .2, -9, X + w - .3, -8.6, X + w * .5, -10.7, X + .3, -8.6] : [X - .3, -10.6, X + w * .5, -8.6, X + w + .3, -10.6, X + w + .2, -9.8, X + w * .5, -7.5, X - .2, -9.8], dk);
  const eye = ([X, w], a = 0, b = 0, H = h) => { P.poly([X, -12 + a, X + w, -12 + b, X + w - .2, -12 + H, X + w * .5, -11.6 + H, X + .4, -12.2 + H], C('#fff8f0')); P.poly([X + w * .26, -12 + a, X + w * .92, -12 + b, X + w * .86, -12 + H, X + w * .34, -12 + H], c); P.poly([X + w * .44, -11.8 + (a + b) / 2, X + w * .78, -11.8 + (a + b) / 2, X + w * .74, -12 + H * .72, X + w * .48, -12 + H * .72], dk); P.poly([X + w * .32, -11.4 + a * .7 + b * .3, X + w * .5, -11.4 + (a + b) / 2, X + w * .5, -10.5 + (a + b) / 2, X + w * .32, -10.5 + a * .7 + b * .3], C('#ffffff')); P.poly([X - .4, -12.2 + a, X + w * .5, -13 + (a + b) / 2, X + w + .4, -12.2 + b, X + w, -11.4 + b, X + w * .5, -12 + (a + b) / 2, X, -11.4 + a], dk); };
  const brow = (o1, i1, i2, o2, t = 0) => { P.poly([-.4, by + o1, 4.9, by + i1, 4.8, by + i1 + bt + t, -.2, by + o1 + bt * .8 + t], C(bc)); P.poly([6.5, by + i2, 10.5, by + o2, 10.3, by + o2 + bt * .8 + t, 6.6, by + i2 + bt + t], C(bc)); }, blush = () => { P.poly([-1.4, -7.8, 1.6, -7.9, 1.4, -6.4, -1, -6.4], pink); P.poly([8.6, -7.8, 10.6, -7.8, 10.2, -6.4, 8.8, -6.4], pink); };
  const mouth = (o, q, teeth) => { if (old) return; P.poly(o, q || wine); if (teeth) P.poly(teeth, C('#fff4ea')); }, grin = [3, -5.2, 5.4, -4.6, 8.2, -5.4, 7.4, -3, 5.6, -2, 4, -2.8];
  faceNose(P, R); faceMarks(P, R);
  if (x === 'smile') { arc(e1); arc(e2); brow(-.8, -.6, -.6, -.8); blush(); mouth(grin, 0, [3.6, -5, 5.4, -4.5, 7.7, -5.1, 7.3, -4.1, 4.2, -4]); }
  else if (x === 'wink') { eye(e1, 0, 0, Math.max(h, 3.6)); arc(e2, -1); brow(-1.2, -1, .4, .2); mouth([3.4, -4.6, 5.6, -4.2, 8.4, -6, 7.8, -3.6, 5.8, -2.6, 4.2, -3.2]); if (!old) P.poly([5, -3.6, 7, -3.8, 6.4, -2, 5.4, -2], C('#f0808c')); }
  else if (x === 'angry') { eye(e1, -.4, 1.5); eye(e2, 1.4, -.4); brow(-1.8, 1.9, 1.9, -1.6, .7); P.poly([5, -13.4, 5.5, -13.4, 5.3, -11, 5, -11], sk[1]); mouth([3.2, -5, 8, -5.2, 7.8, -2.8, 3.5, -2.6], 0, [3.6, -4.6, 7.6, -4.8, 7.4, -3.2, 3.9, -3]); if (!old) for (const X of [4.8, 5.9, 7]) P.seg(X, -4.7, X, -3.1, '#a88c90'); }
  else if (x === 'sleepy') { for (const [X, w] of [e1, e2]) { P.poly([X, -10.4, X + w, -10.4, X + w - .4, -8.6, X + .4, -8.6], C('#fff8f0')); P.poly([X + w * .3, -10.4, X + w * .85, -10.4, X + w * .8, -8.6, X + w * .36, -8.6], c); P.poly([X - .1, -12.4, X + w + .1, -12.4, X + w + .1, -10.2, X - .1, -10.2], sk[1]); P.poly([X - .5, -10.6, X + w * .5, -10, X + w + .4, -10.6, X + w + .3, -9.7, X + w * .5, -9.1, X - .4, -9.7], dk); } brow(-.4, -1.2, -1.2, -.2); if (!old) { P.disc(5.8, -3.9, 1.1, wine); P.poly([6.8, -3.6, 7.6, -3.6, 7.5, -1.4, 6.9, -1.4], C('#a8dcff')); } }
  else if (x === 'cry') { eye(e1, .9, -.3, 4); eye(e2, -.3, .8, 4); brow(.6, -2, -2, .6); const u = R.t * .7 % 1; for (const [X, k] of [[1.2, 0], [8.8, .5]]) { const v = (u + k) % 1; P.poly([X - .8, -8, X + 1.2, -8, X + 1, -7, X - .6, -7], C('#8ad0ff')); P.disc(X + .2, -7 + v * 4.4, 1.05, C('#8ad0ff')).disc(X, -7.3 + v * 4.4, .5, C('#ffffff')); } mouth([3.6, -2.9, 4.6, -4.2, 5.7, -3.5, 6.8, -4.4, 7.8, -3, 6.8, -3.4, 5.7, -2.5, 4.6, -3.3]); }
  else {
    const S = x === 'star'; for (const [X, w] of [e1, e2]) { const m = X + w / 2, r = Math.max(1.9, w * .56), Y = -10.6; if (S) { P.poly([m - r, Y - 1.4, m - r * .5, Y - 2.6, m + r * .5, Y - 2.6, m + r, Y - 1.4, m + r, Y + 1.4, m + r * .5, Y + 2.4, m - r * .5, Y + 2.4, m - r, Y + 1.4], dk); P.poly([m - r * .76, Y + .2, m + r * .76, Y + .2, m + r * .5, Y + 2, m - r * .5, Y + 2], c); P.poly([m, Y - 2.2, m + .6, Y - .7, m + r * .9, Y - .1, m + .6, Y + .5, m, Y + 1.9, m - .6, Y + .5, m - r * .9, Y - .1, m - .6, Y - .7], C('#fff0a0')); P.disc(m, Y - .1, .7, C('#ffffff')); } else { P.poly([m, Y + 2.6, m - r - .2, Y - .3, m - r, Y - 1.7, m - r * .55, Y - 2.3, m, Y - 1.3, m + r * .55, Y - 2.3, m + r, Y - 1.7, m + r + .2, Y - .3], C('#e8285a')); P.poly([m - r * .7, Y - 1.5, m - r * .3, Y - 1.7, m - r * .5, Y - .6], C('#ffc0d0')); } }
    brow(-1.2, -1.4, -1.4, -1.2); blush(); mouth(grin, 0, S ? [3.6, -5, 5.4, -4.5, 7.7, -5.1, 7.3, -4.1, 4.2, -4] : 0); if (!S && !old) P.poly([4.6, -3.4, 6.8, -3.5, 5.8, -2.3], C('#f0808c'));
  }
}
