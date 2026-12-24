'use strict';
/* =====================================================================
   픽셀 래스터라이저
   모든 그래픽은 이미지 파일 없이 이 소프트웨어 렌더러가 저해상도 버퍼에 그린다.
   - ramp   : 색 하나로 어두움→밝음 5단계 팔레트를 만든다(16비트풍 색상 이동)
   - Paint  : 파츠 번호 버퍼를 함께 기록해 파츠 경계선과 외곽선을 자동으로 그린다
   ===================================================================== */
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const EASE = {
  lin: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), io: smooth,
  back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
function hash(x, y = 0, s = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), fx), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), fx), fy);
}
const fbm = (x, y, s = 0) => vnoise(x, y, s) * .55 + vnoise(x * 2.1, y * 2.1, s + 1) * .3 + vnoise(x * 4.3, y * 4.3, s + 2) * .15;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

/* ---------- 색 ---------- */
const pack = (r, g, b, a = 255) => (a << 24 | b << 16 | g << 8 | r) >>> 0;
const _hex = new Map();
function C(h) {
  if (typeof h === 'number') return h;
  let v = _hex.get(h);
  if (v === undefined) {
    let s = h.slice(1); if (s.length === 3) s = s.replace(/./g, '$&$&');
    v = pack(parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16));
    _hex.set(h, v);
  }
  return v;
}
function mixc(a, b, t) {
  a = C(a); b = C(b);
  const f = i => Math.round(lerp(a >>> i & 255, b >>> i & 255, t));
  return pack(f(0), f(8), f(16));
}
const css = c => { c = C(c); return `rgb(${c & 255},${c >>> 8 & 255},${c >>> 16 & 255})`; };
const _ramp = new Map();
function ramp(h) {
  if (Array.isArray(h)) {
    const k = h.join(); let r = _ramp.get(k);
    if (!r) _ramp.set(k, r = h.map(C)); return r;
  }
  let r = _ramp.get(h);
  if (!r) {
    r = [mixc(h, '#150d28', .72), mixc(h, '#1c1236', .42), C(h), mixc(h, '#ffeec4', .3), mixc(h, '#fffbea', .62)];
    _ramp.set(h, r);
  }
  return r;
}
/* 여러 색을 이은 연속 그러데이션 조회 */
function gradAt(stops, t) {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
    const a = stops[i - 1], b = stops[i]; return mixc(a[1], b[1], (t - a[0]) / (b[0] - a[0] || 1));
  }
  return C(stops[stops.length - 1][1]);
}

const OUTLINE = C('#120c1e');

/* ---------- 좌표 프레임(뼈) ---------- */
/* kx, ky: 뼈마다 다른 가로·세로 비율. 같은 옷 그림이 체형에 맞게 늘거나 준다 */
const frame = (x, y, deg = 0, kx = 1, ky = kx) => ({ x, y, c: Math.cos(deg * RAD), s: Math.sin(deg * RAD), a: deg, kx, ky, kr: Math.sqrt(kx * ky) });
const fpt = (F, x, y) => { x *= F.kx; y *= F.ky; return [F.x + x * F.c - y * F.s, F.y + x * F.s + y * F.c]; };

function spline(p, seg = 5, closed = true) {        // Catmull-Rom, 평면 배열 [x,y,...]
  const n = p.length / 2, o = [], last = closed ? n : n - 1;
  const at = i => closed ? (i + n) % n : clamp(i, 0, n - 1);
  for (let i = 0; i < last; i++) {
    const a = at(i - 1) * 2, b = at(i) * 2, c = at(i + 1) * 2, d = at(i + 2) * 2;
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      for (let j = 0; j < 2; j++)
        o.push(.5 * (2 * p[b + j] + (p[c + j] - p[a + j]) * t + (2 * p[a + j] - 5 * p[b + j] + 4 * p[c + j] - p[d + j]) * t2 + (3 * p[b + j] - p[a + j] - 3 * p[c + j] + p[d + j]) * t3));
    }
  }
  if (!closed) o.push(p[n * 2 - 2], p[n * 2 - 1]);
  return o;
}

class Paint {
  constructor(w, h, s = 1, ox = w / 2, oy = h) {
    this.w = w; this.h = h; this.s = s; this.ox = ox; this.oy = oy;
    this.d = new Uint32Array(w * h); this.id = new Uint16Array(w * h);
    this.line = [0]; this.n = 0; this.clip = 0; this.F = null; this.G = null; this.shift = 0;
    this.lx = .5; this.ly = -.86;                     // 빛의 방향(앞쪽 위)
    this.b = [w, h, -1, -1];                          // 그려진 영역
  }
  clear() { this.d.fill(0); this.id.fill(0); this.b = [this.w, this.h, -1, -1]; this.n = 0; this.line.length = 1; this.clip = 0; this.F = this.G = null; this.shift = 0; return this; }
  /* 새 파츠 시작. line = 뒤 파츠와 만나는 경계선의 진하기 */
  part(line = .6) { this.n++; this.line[this.n] = line; this.clip = 0; return this; }
  /* 직전 파츠 안쪽에만 그리기 */
  decal(fn) { const o = this.clip; this.clip = this.n; fn(this); this.clip = o; return this; }
  X(x, y) { const F = this.F; if (F) { x *= F.kx; y *= F.ky; const a = F.x + x * F.c - y * F.s; y = F.y + x * F.s + y * F.c; x = a; } const G = this.G; if (G) { const a = G.x + (x - G.px) * G.c - (y - G.py) * G.s; y = G.y + (x - G.px) * G.s + (y - G.py) * G.c; x = a; } this._y = y * this.s + this.oy; return x * this.s + this.ox; }
  mark(x0, y0, x1, y1) { const b = this.b; if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1; }
  put(i, c) { if (this.clip) { if (this.id[i] !== this.clip) return; } else this.id[i] = this.n; this.d[i] = c; }
  tone(r, v) { if (typeof r === 'number') return r; const n = r.length; let k = Math.floor((v + this.shift) * n); return r[k < 0 ? 0 : k >= n ? n - 1 : k]; }
  /* 다각형. sh: 상수 | (로컬x,로컬y)=>0..1 | 생략 시 경계상자 기준 명암 */
  poly(p, r, sh) {
    const n = p.length >> 1, X = [], Y = [];
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { const x = this.X(p[i * 2], p[i * 2 + 1]), y = this._y; X.push(x); Y.push(y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (typeof r === 'string') r = C(r);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
    const fn = typeof sh === 'function', flat = typeof r === 'number', w = this.w;
    const F = this.F, G = this.G, xs = [];
    const ya = Math.max(0, Math.ceil(y0 - .5)), yb = Math.min(this.h - 1, Math.floor(y1 - .5));
    this.mark(Math.floor(x0), ya, Math.ceil(x1), yb);
    for (let y = ya; y <= yb; y++) {
      const yc = y + .5; xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) { const a = Y[i], b = Y[j]; if (a <= yc !== b <= yc) xs.push(X[i] + (yc - a) / (b - a) * (X[j] - X[i])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - .5)), xb = Math.min(w - 1, Math.ceil(xs[k + 1] - .5) - 1);
        for (let x = xa; x <= xb; x++) {
          let c;
          if (flat) c = r;
          else {
            let v;
            if (fn) {
              let mx = (x + .5 - this.ox) / this.s, my = (yc - this.oy) / this.s;
              if (G) { const a = mx - G.x, b = my - G.y; mx = G.px + a * G.c + b * G.s; my = G.py - a * G.s + b * G.c; }
              if (F) { const a = mx - F.x, b = my - F.y; mx = (a * F.c + b * F.s) / F.kx; my = (-a * F.s + b * F.c) / F.ky; }
              v = sh(mx, my);
            } else v = sh !== undefined ? sh : .5 + ((x - cx) / hw * this.lx + (y - cy) / hh * this.ly) * .42;
            c = this.tone(r, v);
          }
          this.put(y * w + x, c);
        }
      }
    }
    return this;
  }
  blob(p, r, sh, seg = 5) { return this.poly(spline(p, seg), r, sh); }
  /* 굵기가 변하는 원통형 마디 */
  limb(ax, ay, bx, by, ra, rb, r, bias = 0) {
    const X0 = this.X(ax, ay), Y0 = this._y, X1 = this.X(bx, by), Y1 = this._y;
    const kr = this.F ? this.F.kr * this.s : this.s; ra = Math.max(.55, ra * kr); rb = Math.max(.55, rb * kr);
    if (typeof r === 'string') r = C(r);
    const dx = X1 - X0, dy = Y1 - Y0, L = dx * dx + dy * dy || 1e-6, R = Math.max(ra, rb), w = this.w;
    const xa = Math.max(0, Math.floor(Math.min(X0, X1) - R)), xb = Math.min(w - 1, Math.ceil(Math.max(X0, X1) + R));
    const ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), yb = Math.min(this.h - 1, Math.ceil(Math.max(Y0, Y1) + R));
    this.mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const px = x + .5 - X0, py = y + .5 - Y0; let t = (px * dx + py * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = px - dx * t, ny = py - dy * t, rr = ra + (rb - ra) * t, q = nx * nx + ny * ny;
      if (q > rr * rr) continue;
      this.put(y * w + x, typeof r === 'number' ? r : this.tone(r, .5 + bias + (nx * this.lx + ny * this.ly) / rr * .5));
    }
    return this;
  }
  disc(x, y, rad, r, bias) { return this.limb(x, y, x, y, rad, rad, r, bias); }
  /* 점 목록을 따라가는 끈: 머리카락, 띠 */
  rope(pts, w0, w1, r, bias = 0) {
    const q = spline(pts.flat(), 3, false), n = q.length / 2, K = this.s * Math.max(w0, w1) > 2.2 ? 4 : 2;
    if (typeof r === 'string') r = C(r);
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = q[b * 2] - q[a * 2], dy = q[b * 2 + 1] - q[a * 2 + 1]; const d = Math.hypot(dx, dy) || 1;
      L.push([q[i * 2], q[i * 2 + 1], -dy / d, dx / d, Math.max(.5 / this.s, lerp(w0, w1, i / (n - 1)))]);
    }
    this.disc(L[0][0], L[0][1], L[0][4], r, bias);
    for (let i = 0; i < n - 1; i++) {
      const A = L[i], B = L[i + 1], lit = A[2] * this.lx + A[3] * this.ly;
      for (let k = 0; k < K; k++) {
        const u0 = k / K * 2 - 1, u1 = (k + 1) / K * 2 - 1, P = (Z, u) => [Z[0] + Z[2] * Z[4] * u, Z[1] + Z[3] * Z[4] * u];
        this.poly([...P(A, u0), ...P(A, u1), ...P(B, u1), ...P(B, u0)], r, .5 + bias + (u0 + u1) / 2 * lit * .5);
      }
      if (A[4] * this.s < 1.1) this.seg(A[0], A[1], B[0], B[1], typeof r === 'number' ? r : this.tone(r, .45 + bias));
    }
    return this;
  }
  /* 마디 위의 띠(소맷부리, 장화 목) */
  band(a, b, k0, k1, w, r) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, lit = nx * this.lx + ny * this.ly;
    const x0 = a[0] + dx * k0, y0 = a[1] + dy * k0, x1 = a[0] + dx * k1, y1 = a[1] + dy * k1;
    for (let k = 0; k < 4; k++) { const u = (k / 2 - 1) * w, v = ((k + 1) / 2 - 1) * w; this.poly([x0 + nx * u, y0 + ny * u, x0 + nx * v, y0 + ny * v, x1 + nx * v, y1 + ny * v, x1 + nx * u, y1 + ny * u], r, .55 + (k / 2 - .75) * lit * .55); }
    return this;
  }
  /* 두 윤곽선 사이를 채우는 천/갑옷 면. sh(u,v) */
  sheet(A, B, r, sh, K = 8, sub = 3) {
    const a = spline(A.flat(), sub, false), b = spline(B.flat(), sub, false), n = a.length / 2;
    const g = (i, u) => { const x0 = a[i * 2], y0 = a[i * 2 + 1]; return [x0 + (b[i * 2] - x0) * u, y0 + (b[i * 2 + 1] - y0) * u]; };
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) {
      const u0 = k / K, u1 = (k + 1) / K, p = g(i, u0), q = g(i, u1), s = g(i + 1, u1), t = g(i + 1, u0);
      this.poly([...p, ...q, ...s, ...t], r, typeof sh === 'function' ? sh((k + .5) / K, (i + .5) / (n - 1)) : sh);
    }
    return this;
  }
  /* 찰갑: 작은 철편을 줄줄이 엮은 갑옷 무늬 */
  scales(A, B, rows, cols, r, lace, base = 0) {
    const n = A.length - 1;
    const at = (P, v) => { const q = clamp(v) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
    for (let j = 0; j < rows; j++) {
      const a = at(A, j / rows), b = at(B, j / rows), c = at(B, (j + 1) / rows), d = at(A, (j + 1) / rows);
      const lp = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
      for (let k = 0; k < cols; k++) {
        const u0 = k / cols, u1 = (k + 1) / cols, um = (u0 + u1) / 2;
        const v = base + .34 + .4 * Math.sin((um * .85 + .12) * Math.PI) + ((j + k) & 1 ? .06 : -.03);
        const p = lp(a, b, u0), q = lp(a, b, u1), s = lp(d, c, u1), t = lp(d, c, u0);
        this.poly([...p, ...q, ...s, ...t], r, v);
        const m = lp(p, t, .62), m2 = lp(q, s, .62);
        this.poly([...m, ...m2, ...s, ...t], r, v - .24);
        if (this.s > 1.5) this.seg(...q, ...s, r[0]);
      }
      if (lace) this.seg(...d, ...c, lace);
    }
    return this;
  }
  /* 1픽셀 선 */
  seg(ax, ay, bx, by, c, thick = 1) {
    let x0 = this.X(ax, ay), y0 = this._y, x1 = this.X(bx, by), y1 = this._y; c = C(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); this.mark(Math.floor(Math.min(x0, x1)), Math.floor(Math.min(y0, y1)), Math.ceil(Math.max(x0, x1)), Math.ceil(Math.max(y0, y1)) + thick);
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(lerp(x0, x1, i / n)), y = Math.floor(lerp(y0, y1, i / n));
      for (let k = 0; k < thick; k++) if (x >= 0 && x < this.w && y + k >= 0 && y + k < this.h) this.put((y + k) * this.w + x, c);
    }
    return this;
  }
  /* 로컬 좌표를 픽셀에 맞춘 뒤 w×h 픽셀 사각형. 눈처럼 작은 요소용 */
  dot(lx, ly, w, h, c, dx = 0, dy = 0) {
    const x = Math.round(this.X(lx, ly)) + dx, y = Math.round(this._y) + dy; c = C(c); this.mark(x, y, x + w, y + h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < this.w && b < this.h) this.put(b * this.w + a, c); }
    return this;
  }
  /* 외부 PNG 파츠를 뼈에 붙여 그리기(에셋 교체용) */
  stamp(img, px, py, scale) {
    const F = this.F || frame(0, 0), s = this.s, R = Math.hypot(img.w, img.h) * scale * s * Math.max(F.kx, F.ky) + 2;
    const X = this.X(0, 0), Y = this._y, X1 = this.X(1, 0), Y1 = this._y, c = (X1 - X) / s / F.kx, sn = (Y1 - Y) / s / F.kx; this.mark(Math.floor(X - R), Math.floor(Y - R), Math.ceil(X + R), Math.ceil(Y + R));
    for (let y = Math.max(0, Y - R | 0); y < Math.min(this.h, Y + R); y++) for (let x = Math.max(0, X - R | 0); x < Math.min(this.w, X + R); x++) {
      const dx = (x + .5 - X) / s / scale, dy = (y + .5 - Y) / s / scale;
      const u = Math.floor((dx * c + dy * sn) / F.kx + px), v = Math.floor((-dx * sn + dy * c) / F.ky + py);
      if (u < 0 || v < 0 || u >= img.w || v >= img.h) continue;
      const q = img.d[v * img.w + u]; if ((q >>> 24) > 127) this.put(y * this.w + x, (q | 0xff000000) >>> 0);
    }
    return this;
  }
  /* 파츠 경계선 + 외곽선 */
  finish(outline = OUTLINE) {
    const { w, h, d, id, line } = this, o = this.out || (this.out = new Uint32Array(w * h)); o.set(d);
    const bx0 = Math.max(0, this.b[0] - 1), bx1 = Math.min(w - 1, this.b[2] + 1), by1 = Math.min(h - 1, this.b[3] + 1);
    for (let y = Math.max(0, this.b[1] - 1); y <= by1; y++) for (let x = bx0, i = y * w + bx0; x <= bx1; x++, i++) {
      const a = id[i], l = x ? id[i - 1] : 0, r = x < w - 1 ? id[i + 1] : 0, u = y ? id[i - w] : 0, b = y < h - 1 ? id[i + w] : 0;
      if (a) {
        const k = line[a];
        if (k && ((l && l < a) || (r && r < a) || (u && u < a) || (b && b < a))) {
          const c = d[i], q = 1 - k; o[i] = (0xff000000 | (((c >>> 16 & 255) * q + 30 * k) << 16) | ((c >>> 8 & 255) * q + 12 * k) << 8 | ((c & 255) * q + 18 * k)) >>> 0;
        }
      } else if (outline && (l || r || u || b)) o[i] = outline;
    }
    return o;
  }
  toCanvas(outline = OUTLINE, cv) {
    const o = outline === null ? this.d : this.finish(outline);
    if (!cv) { cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h; }
    const g = cv.getContext('2d');
    if (!this.img) this.img = new ImageData(this.w, this.h);
    new Uint32Array(this.img.data.buffer).set(o); g.putImageData(this.img, 0, 0);
    return cv;
  }
}

/* 캐시되는 스프라이트 */
const _spr = new Map();
function sprite(key, make) { let s = _spr.get(key); if (!s) _spr.set(key, s = make()); return s; }
function paintSprite(key, w, h, s, ox, oy, fn, outline = OUTLINE) {
  return sprite(key, () => { const p = new Paint(w, h, s, ox, oy); fn(p); const c = p.toCanvas(outline); c.ox = ox; c.oy = oy; return c; });
}
