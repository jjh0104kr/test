'use strict';
/* =====================================================================
   캐릭터 정보, 동작(키프레임), 역사 기반 스킬
   ===================================================================== */
const CHARS = {
  gangmu: {
    name: '강무', nation: '고구려', title: '북방의 맹호', job: '검사', weapon: '환두대도', color: '#d8382e', light: '#ff8a5a', pal: 'red',
    hp: 1140, zs: 1.15, spd: 194, def: .82, dash: [660, .19, 3], stats: { 공격: 5, 방어: 5, 속도: 3, 사거리: 2 }, far: 52,
    style: '근접 압박. 단단하고 한 방이 무겁다.', line: '물러설 길은 두지 않았다. 정면으로 와라!', win: '북방의 바람은 아직 식지 않았다!', bio: '산성에서 자라 말보다 칼을 먼저 잡은 무사. 호쾌하고 직선적이며, 이긴 상대에게도 술 한 잔을 권한다.',
  },
  seorin: {
    name: '서린', nation: '백제', title: '백록의 계승자', job: '술사', weapon: '옥 장식 주술 부채', color: '#3fb8a6', light: '#9cf0e0', pal: 'jade',
    hp: 945, zs: .8, spd: 204, def: .92, dash: [540, .24, 1], stats: { 공격: 4, 방어: 2, 속도: 3, 사거리: 5 }, far: 205,
    style: '원거리 견제. 상대의 발을 묶고 환영으로 속인다.', line: '향이 다 타기 전에 끝날 것입니다.', win: '연꽃은 진흙 속에서도 향기를 잃지 않지요.', bio: '사비의 공방과 사찰을 오가며 술법을 익힌 술사. 침착하고 지혜로우며, 유물에 깃든 뜻을 읽어 힘으로 바꾼다.',
  },
  yuha: {
    name: '유하', nation: '신라', title: '황금빛 화랑', job: '궁수', weapon: '장궁', color: '#e8a838', light: '#ffe48a', pal: 'gold',
    hp: 960, zs: 1.3, spd: 226, def: 1.08, dash: [760, .16, .7], stats: { 공격: 3, 방어: 3, 속도: 5, 사거리: 5 }, far: 235,
    style: '빠른 이동과 연속 사격. 거리를 벌리며 싸운다.', line: '별이 이미 네 자리를 짚었어. 간다!', win: '봤지? 화랑의 화살은 빗나가지 않아!', bio: '서라벌 산천을 누비며 수련한 화랑. 당당하고 활발하며, 밤마다 첨성대에 올라 별자리를 외운다.',
  },
};
const ORDER = ['gangmu', 'seorin', 'yuha'];

/* ---------- 포즈 ---------- */
const IDLE = {
  gangmu: { hy: 7, ln: 11, hd: -7, nx: -5, ny: 27, fx: 23, fy: 19, ax: -23, bx: 20, w: 16 },
  seorin: { hy: 0, ln: -4, hd: 4, nx: 16, ny: 3, fx: 8, fy: 26, ax: -3, bx: 5, w: -42 },
  yuha: { hy: 6, ln: 3, hd: -1, nx: 4, ny: 19, fx: 25, fy: 7, ax: -17, ay: -2, bx: 14, w: -6 },
};
/* 걸음새: S 보폭, up 발 드는 높이, bob 위아래 흔들림, ln 기울기, arm 팔 흔들림. idle은 서 있을 때의 버릇 */
const GAIT = {
  gangmu: { S: 22, up: 6, bob: 3.4, ln: 7, arm: 4, idle(t, T, k) { const b = Math.sin(T * 2); t.hy += b * 1.1 * k; t.ln += b * 1.2 * k; t.ny += b * 1.6 * k; t.fy += b * 1.2 * k; } },
  seorin: { S: 11, up: 3, bob: .4, ln: 3, arm: 1, idle(t, T, k) { const b = Math.sin(T * 1.5); t.hy += (b * 1.4 - 1) * k; t.w += Math.sin(T * 2.1) * 9 * k; t.ny += b * 1.2 * k; t.hd += b * 1.5 * k; } },
  yuha: { S: 21, up: 12, bob: 4, ln: 5, arm: 5, idle(t, T, k) { const b = Math.abs(Math.sin(T * 4.4)); t.hy -= (b * 3 - 1.4) * k; t.ay -= b * 2.4 * k; t.ny -= b * 1.4 * k; t.fy -= b * k; } },

  bihyeong: { S: 17, up: 19, bob: 5, ln: 4, arm: 6, idle(t, T, k) { const q = Math.sin(T * 2.3), j = Math.max(0, Math.sin(T * 1.15)) ** 8; t.hd += q * 7 * k; t.hx += Math.sin(T * 1.15) * 3 * k; t.hy += q * 1.2 * k; t.w += Math.sin(T * 22) * 9 * j * k; } },
};
/* 키프레임: [시각, 바뀌는 값, 보간] — 나머지는 기본자세를 따른다 */
const ANIM = {
  common: {
    /* 피격: 두 발은 바닥에 붙이고 윗몸이 밀렸다가 버티며 돌아온다 */
    hit: [[0, { ln: -13, hd: 15, hx: -5, hy: 5, nx: -9, ny: 17, fx: 9, fy: 14, ax: -15, bx: 13 }], [.08, { ln: -18, hd: 13, hx: -8, hy: 8, nx: -11, ny: 18, fx: 7, fy: 16, ax: -17, bx: 13 }, 'out'], [.2, { ln: -11, hd: 14, hx: -7, hy: 10, nx: -7, ny: 20, fx: 9, fy: 19, ax: -17, bx: 13 }], [.42, { ln: 5, hd: 6, hx: -2, hy: 7, ax: -15, bx: 12 }]],
    hit2: [[0, { ln: 17, hd: 15, hx: -5, hy: 7, nx: 5, ny: 21, fx: 10, fy: 20, ax: -15, bx: 12 }], [.08, { ln: 25, hd: 19, hx: -8, hy: 11, nx: 5, ny: 20, fx: 9, fy: 21, ax: -17, bx: 12 }, 'out'], [.22, { ln: 22, hd: 17, hx: -7, hy: 12, nx: 5, ny: 21, fx: 9, fy: 21, ax: -17, bx: 12 }], [.42, { ln: 9, hd: 6, hx: -2, hy: 8, ax: -15, bx: 12 }]],
    /* 크게 날아갈 때: 허리가 먼저 밀리고 팔다리가 끌려온다. 돌지 않고 등부터 떨어진다 */
    blow: [[0, { ln: 20, hd: 22, rot: -14, hx: -6, ax: 10, ay: -7, bx: 20, by: -12, nx: 14, ny: 10, fx: 23, fy: 8, w: 40 }], [.16, { ln: 27, hd: 24, rot: -34, hx: -7, ax: 14, ay: -12, bx: 23, by: -18, nx: 17, ny: 5, fx: 26, fy: 3, w: 30 }, 'out'], [.5, { ln: 8, hd: 10, rot: -76, ax: 6, ay: -6, bx: 15, by: -10, nx: 6, ny: 10, fx: 18, fy: 8, w: 50 }]],
    /* 앉기: 대전과 보스전에서 쓴다 */
    duck: [[0, { hy: 12, ln: 16 }], [.07, { hy: 24, ln: 26, hd: -14, hx: -3, ax: -15, bx: 15, nx: 6, ny: 12, fx: 15, fy: 9 }, 'out'], [9, { hy: 24, ln: 26, hd: -14, hx: -3, ax: -15, bx: 15, nx: 6, ny: 12, fx: 15, fy: 9 }]],
    skid: [[0, { ln: -16, hy: 11, hx: -4, ax: 4, bx: 28, by: -2, nx: -14, ny: 12, fx: 18, fy: 18 }], [.12, { ln: -10, hy: 9, ax: 2, bx: 25, nx: -12, ny: 14, fx: 18, fy: 18 }], [.22, {}]],
    land: [[0, { hy: 17, ln: 18, ax: -16, bx: 15 }], [.07, { hy: 14, ln: 14, ax: -16, bx: 15 }], [.18, {}]],
    air: [[0, { ln: 8, hd: 14, rot: -14, ax: 4, ay: -4, bx: 15, by: -7, nx: 4, ny: 14, fx: 15, fy: 12, w: 40 }], [.4, { ln: 4, hd: 8, rot: -66, ax: 2, ay: -3, bx: 13, by: -6, nx: 0, ny: 16, fx: 14, fy: 12, w: 60 }]],
    /* 멱살이나 허리를 잡혀 매달렸을 때 */
    held: [[0, { ln: -8, hd: 14, hy: -2, nx: 4, ny: 24, fx: 14, fy: 20, ax: -5, ay: -3, bx: 7, by: -6, w: 70 }], [.3, { ln: -4, hd: 18, hy: -2, nx: 2, ny: 26, fx: 12, fy: 23, ax: -7, ay: -4, bx: 5, by: -5, w: 76 }]],
    down: [[0, { rot: -90, hy: 40, ax: -3, ay: 44, bx: 7, by: 40, ln: 0, nx: -8, ny: 24, fx: 12, fy: 18, w: 80, hd: -4 }], [.24, { rot: -90, hy: 41, ax: -3, ay: 44, bx: 7, by: 40, nx: -8, ny: 26, fx: 12, fy: 20, w: 80 }]],
    getup: [[0, { rot: -70, hy: 38, ax: 0, ay: 30, bx: 10, by: 26 }], [.2, { rot: -14, hy: 26, ln: 30, ax: -14, bx: 12, nx: 4, ny: 28, fx: 18, fy: 28 }], [.42, {}]],
    jump: [[0, { hy: 10, ln: 14 }], [.07, { hy: -3, ln: 6, ay: -16, by: -24, ax: -10, bx: 10 }], [.4, { ay: -10, by: -16, ax: -12, bx: 10, ln: 4 }], [.6, { ay: -3, by: -8, ln: 8 }]],
    dash: [[0, { ln: 36, hy: 14, hx: 6, ax: -36, ay: -8, bx: 22, nx: -18, ny: 10, fx: 22, fy: 8 }], [.2, { ln: 32, hy: 11, hx: 4, ax: -32, ay: -8, bx: 22, nx: -18, ny: 12, fx: 22, fy: 10 }]],
    bdash: [[0, { ln: -24, hy: 12, ax: -24, bx: 30, by: -8, fx: 24, fy: 10 }], [.2, { ln: -16, hy: 10, ax: -22, bx: 26, by: -6, fx: 22, fy: 12 }]],
    lose: [[0, { hy: 18, ln: 26 }], [.4, { hy: 26, ln: 32, hd: 16, ax: -20, ay: 0, bx: 12, nx: 8, ny: 27, fx: 18, fy: 26, w: 70 }]],
    ko: [[0, { rot: -90, hy: 41, ax: -3, ay: 44, bx: 7, by: 40, nx: -8, ny: 26, fx: 12, fy: 20, w: 80, hd: -8 }]],
  },
  gangmu: {
    dash: [[0, { ln: 44, hy: 14, hx: 8, ax: -36, ay: -6, bx: 26, nx: 2, ny: 16, w: 160, fx: 14, fy: 4, hd: -18 }], [.2, { ln: 40, hy: 12, hx: 7, ax: -32, ay: -6, bx: 26, nx: 2, ny: 18, w: 160, fx: 14, fy: 6, hd: -18 }]],
    jump: [[0, { hy: 14, ln: 20 }], [.08, { hy: 0, ln: 12, ax: -18, ay: -10, bx: 16, by: -18, nx: -12, ny: 8, w: 130 }], [.6, { ln: 14, ax: -18, ay: -4, bx: 16, by: -8, nx: -10, ny: 12, w: 110 }]],
    jz: [[0, { nx: -8, ny: -28, w: -150, fx: 2, fy: -24, ln: -14, ax: -16, ay: -18, bx: 12, by: -22 }], [.07, { nx: -10, ny: -28, w: -165, fx: 0, fy: -26, ln: -18, ax: -18, ay: -16, bx: 12, by: -22 }], [.12, { nx: 26, ny: 20, w: 62, fx: 24, fy: 20, ln: 38, ax: -22, ay: -14, bx: 12, by: -24 }, 'out'], [.6, { nx: 24, ny: 22, w: 66, fx: 22, fy: 22, ln: 34, ax: -20, ay: -12, bx: 12, by: -20 }]],
    z1: [[0, { nx: -16, ny: -14, w: -135, ln: -12, hx: -5 }], [.1, { nx: -18, ny: -16, w: -155, ln: -16, hx: -7, hy: 8 }], [.145, { nx: 28, ny: 8, w: 40, ln: 30, hx: 13, hy: 11, ax: -26, bx: 32 }, 'out'], [.34, { nx: 22, ny: 16, w: 50, ln: 20, hx: 9, bx: 28 }]],
    z2: [[0, { nx: 14, ny: 22, w: 70, ln: 18, hx: 6, bx: 22 }], [.09, { nx: -8, ny: 24, w: 128, ln: 14, hx: 4, bx: 22 }], [.145, { nx: 26, ny: -14, w: -58, ln: -8, hx: 13, bx: 30, ax: -22 }, 'out'], [.34, { nx: 18, ny: -18, w: -76, ln: -8, hx: 9, bx: 26 }]],
    z3: [[0, { nx: 2, ny: -26, w: -120, fx: 8, fy: -22, ln: -8 }], [.17, { nx: -6, ny: -30, w: -170, fx: 2, fy: -28, ln: -24, hy: -3, hx: -4, bx: 22, by: -16 }], [.23, { nx: 28, ny: 18, w: 54, fx: 26, fy: 20, ln: 46, hy: 20, hx: 17, bx: 38, ax: -30 }, 'out'], [.55, { nx: 26, ny: 18, w: 52, fx: 24, fy: 20, ln: 32, hy: 15, hx: 12, bx: 32, ax: -24 }]],
    a: [[0, { nx: -14, ny: 6, w: -10, ln: 6, hy: 10 }], [.14, { nx: -18, ny: 8, w: -8, ln: 10, hy: 14, ax: -22, bx: 20 }], [.24, { nx: 28, ny: 6, w: 0, ln: 34, hy: 12, hx: 6, ax: -30, bx: 22, ay: -4 }, 'out'], [.8, { nx: 29, ny: 5, w: -2, ln: 36, hy: 12, hx: 6, ax: -32, bx: 24, ay: -5 }], [.95, {}]],
    s: [[0, { nx: -16, ny: 12, w: 160, ln: 12, hy: 10 }], [.22, { nx: -22, ny: 10, w: 172, ln: 16, hy: 14, ax: -22, bx: 18, hd: -10 }], [.3, { nx: 28, ny: 0, w: -8, ln: 20, hy: 10, hx: 10, bx: 28 }, 'out'], [.55, { nx: 24, ny: -8, w: -24, ln: 14, hx: 8, bx: 26 }]],
    d: [[0, { nx: 8, ny: -22, w: 84, fx: 12, fy: -20 }], [.16, { nx: 10, ny: -26, w: 86, fx: 14, fy: -24, ln: -4, hy: 0 }], [.24, { nx: 20, ny: 14, w: 90, fx: 20, fy: 12, ln: 14, hy: 14, ax: -18, bx: 20 }, 'out'], [.55, { nx: 20, ny: 14, w: 90, fx: 20, fy: 12, ln: 12, hy: 13, ax: -18, bx: 20 }]],
    f: [[0, { nx: -4, ny: 20, w: 40, hy: 10, ln: 14 }], [.3, { nx: 2, ny: -30, w: -92, ln: -6, hy: 0, fx: 18, fy: 18, hd: -8 }, 'back'], [1, { nx: 2, ny: -31, w: -88, ln: -6, hy: 0, fx: 18, fy: 18, hd: -8 }], [1.14, { nx: 30, ny: -4, w: -4, ln: 16, hx: 8, bx: 24, hy: 8 }, 'out'], [3, { nx: 29, ny: -2, w: 0, ln: 16, hx: 8, bx: 24, hy: 8 }]],
    win: [[0, { nx: -4, ny: 24, w: 40 }], [.35, { nx: -17, ny: -25, w: -104, ln: -3, hy: 1, hd: -6, fx: 12, fy: 22, ax: -11, bx: 11 }, 'back'], [2.5, { nx: -17, ny: -26, w: -100, ln: -3, hy: 1, hd: -6, fx: 12, fy: 22, ax: -11, bx: 11 }]],
    intro: [[0, { nx: -16, ny: -24, w: -96, ln: -4, hy: 0 }], [.6, { nx: -18, ny: -24, w: -112, ln: -4, hy: 0 }], [.85, {}, 'out']],
  },
  seorin: {
    dash: [[0, { ln: 14, hy: -2, ax: -16, ay: -9, bx: -6, by: -14, nx: -18, ny: 2, fx: 22, fy: -6, w: -160 }], [.24, { ln: 10, hy: -3, ax: -14, ay: -8, bx: -4, by: -12, nx: -18, ny: 0, fx: 22, fy: -8, w: -160 }]],
    bdash: [[0, { ln: -12, hy: -2, ax: 8, ay: -9, bx: 18, by: -14, nx: 18, ny: 0, fx: 12, fy: 10 }], [.24, { ln: -8, hy: -3, ax: 6, ay: -8, bx: 14, by: -12, nx: 18, ny: 0, fx: 12, fy: 12 }]],
    jump: [[0, { hy: 5, ln: 6 }], [.09, { hy: -4, ln: -4, ax: -6, ay: -5, bx: 3, by: -13, nx: -18, ny: -4, fx: 24, fy: -4, w: -150 }], [.6, { ln: -2, ax: -5, ay: -3, bx: 4, by: -10, nx: -20, ny: -10, fx: 26, fy: -10, w: -150 }]],
    jz: [[0, { nx: -10, ny: -20, w: -140, ln: -10, ax: -10, ay: -16, bx: 10, by: -22 }], [.1, { nx: 24, ny: 14, w: 50, ln: 24, ax: -16, ay: -14, bx: 10, by: -24, fx: -6, fy: 6 }, 'out'], [.6, { nx: 22, ny: 16, w: 56, ln: 20, ax: -14, ay: -12, bx: 10, by: -20, fx: -4, fy: 8 }]],
    z1: [[0, { nx: -8, ny: 6, w: -130, ln: -8, hx: -3 }], [.1, { nx: -14, ny: 4, w: -160, ln: -12, hx: -5 }], [.155, { nx: 27, ny: 1, w: 14, ln: 20, hx: 9, bx: 22, ax: -14, fx: -8, fy: 8 }, 'out'], [.34, { nx: 23, ny: 6, w: 20, ln: 8, hx: 3, bx: 14 }]],
    z2: [[0, { nx: 18, ny: 16, w: 70, ln: 8 }], [.09, { nx: 8, ny: 22, w: 100, ln: 8 }], [.145, { nx: 24, ny: -18, w: -58, ln: -8, hx: 9, bx: 20, fx: -8, fy: 20 }, 'out'], [.34, { nx: 18, ny: -18, w: -70, ln: -2, hx: 4, bx: 14 }]],
    z3: [[0, { nx: 0, ny: -20, w: -100, fx: 14, fy: -18 }], [.2, { nx: -6, ny: -24, w: -130, fx: 8, fy: -22, ln: -8, hy: -2, by: -6 }], [.26, { nx: 28, ny: 2, w: 4, fx: 28, fy: 8, ln: 28, hx: 14, hy: 6, bx: 28, ax: -16 }, 'out'], [.56, { nx: 24, ny: 4, w: 4, fx: 24, fy: 10, ln: 14, hx: 6, bx: 18 }]],
    a: [[0, { nx: 4, ny: 6, w: -90 }], [.22, { nx: 4, ny: -26, w: -92, fx: 20, fy: -16, ln: -6, hd: -8 }, 'back'], [.95, { nx: 6, ny: -26, w: -86, fx: 22, fy: -14, ln: -5, hd: -8 }], [1.1, {}]],
    s: [[0, { nx: -4, ny: 10, w: -60 }], [.18, { nx: 22, ny: 12, w: 28, fx: 24, fy: 16, ln: 16, hy: 8, bx: 16 }, 'out'], [.5, { nx: 20, ny: 6, w: 10, fx: 26, fy: 6, ln: 8, hy: 5, bx: 16 }]],
    guard: [[0, { nx: 8, ny: 12, w: -80, fx: 12, fy: 14, hy: 4 }], [.12, { nx: -22, ny: 2, w: -170, fx: 26, fy: 2, ln: -2, hd: -4, hy: -2, ax: -7, bx: 8 }, 'out'], [.42, { nx: -23, ny: 0, w: -172, fx: 27, fy: 0, ln: -2, hd: -5, hy: -3, ax: -7, bx: 8 }], [.54, {}]],
    d: [[0, { nx: 6, ny: 6, w: -90, fx: 14, fy: 4 }], [.2, { nx: 12, ny: 4, w: -100, fx: 20, fy: 0, ln: -4 }], [.34, { nx: 24, ny: 14, w: 40, fx: 24, fy: 16, ln: 14, hy: 7 }, 'out'], [.6, { nx: 22, ny: 12, w: 30, fx: 22, fy: 14, ln: 10, hy: 5 }]],
    f: [[0, { nx: 4, ny: 8, w: -90 }], [.35, { nx: -14, ny: -18, w: -140, fx: 26, fy: -18, ln: -8, hd: -10, hy: -6, ax: -3, bx: 5, ay: -4, by: -9 }, 'back'], [1.1, { nx: -14, ny: -19, w: -140, fx: 26, fy: -19, ln: -8, hd: -10, hy: -8, ax: -3, bx: 5, ay: -4, by: -10 }], [1.3, { nx: 25, ny: -10, w: -20, fx: 26, fy: -4, ln: 8, hy: -6, ax: -10, bx: 4, ay: -8, by: -3 }, 'out'], [3, { nx: 25, ny: -8, w: -20, fx: 26, fy: -2, ln: 8, hy: -6, ax: -10, bx: 4, ay: -8, by: -3 }]],
    win: [[0, { nx: 10, ny: 10, w: -60 }], [.4, { nx: 13, ny: -8, w: -62, fx: 9, fy: 26, ln: -3, hd: 4, ax: -5, bx: 6 }], [2.5, { nx: 13, ny: -9, w: -58, fx: 9, fy: 26, ln: -3, hd: 5, ax: -5, bx: 6 }]],
    intro: [[0, { nx: 12, ny: -10, w: -70, open: .12 }], [.4, { nx: 14, ny: -8, w: -60, open: .12 }], [.7, { open: 1 }, 'out']],
  },
  yuha: {
    dash: [[0, { ln: -26, hd: 16, hy: 25, hx: -4, ax: -8, ay: 0, bx: 40, by: -2, nx: -14, ny: 18, fx: 24, fy: 2 }], [.17, { ln: -22, hd: 14, hy: 23, hx: -4, ax: -10, ay: 0, bx: 38, by: -2, nx: -14, ny: 18, fx: 24, fy: 2 }]],
    bdash: [[0, { ln: -20, hy: 0, rot: 0, ax: -6, ay: -16, bx: 12, by: -20, nx: -12, ny: -10, fx: 20, fy: -10 }], [.17, { ln: -10, hy: 2, rot: -330, ax: -6, ay: -18, bx: 10, by: -20, nx: -12, ny: -6, fx: 20, fy: -6 }]],
    jump: [[0, { hy: 12, ln: 12 }], [.07, { hy: -4, ln: 2, ax: -28, ay: -12, bx: 20, by: -24 }], [.35, { ln: 4, ax: -26, ay: -14, bx: 18, by: -20 }], [.6, { ay: -3, by: -8, ln: 6 }]],
    jz: [[0, { nx: 10, ny: 2, fx: 26, fy: 12, w: 24, dr: .4, ax: -14, ay: -18, bx: 14, by: -14 }], [.08, { nx: -10, ny: -6, fx: 27, fy: 13, w: 26, dr: 1, ln: 10, ax: -16, ay: -20, bx: 16, by: -14 }], [.12, { nx: -20, ny: -12, fx: 28, fy: 14, w: 26, dr: 0, ln: 4, ax: -18, ay: -20, bx: 18, by: -14 }, 'out'], [.6, { nx: -14, ny: -4, fx: 26, fy: 14, w: 26, ax: -14, ay: -14, bx: 14, by: -12 }]],
    z1: [[0, { nx: 16, ny: 2, fx: 29, fy: 0, w: -2, dr: .3 }], [.1, { nx: -8, ny: 2, fx: 30, fy: 0, w: -2, dr: 1, ln: 6, hy: 7 }], [.125, { nx: -22, ny: -6, fx: 31, fy: 0, w: -4, dr: 0, ln: -8, hx: -5, hy: 5 }, 'out'], [.28, { nx: -10, ny: 6, fx: 29, fy: 2, w: 0, dr: 0 }]],
    z3: [[0, { nx: 16, ny: 0, fx: 28, fy: -3, w: -4, dr: .3, hy: 8 }], [.24, { nx: -10, ny: 1, fx: 30, fy: -3, w: -5, dr: 1, ln: -4, hy: 12, ax: -20, bx: 16 }], [.265, { nx: -26, ny: -12, fx: 31, fy: -3, w: -8, dr: 0, ln: -16, hx: -8, hy: 9, ax: -26, bx: 18 }, 'out'], [.5, { nx: -12, ny: 6, fx: 28, fy: 2, w: 0, hy: 7 }]],
    a: [[0, { nx: 16, ny: 0, fx: 28, fy: -2, w: 0, dr: .3, hy: 10 }], [.2, { nx: -8, ny: 1, fx: 30, fy: -2, w: 0, dr: 1, hy: 18, ax: -22, bx: 18, ln: 2 }], [.42, { nx: -11, ny: 1, fx: 30, fy: -2, w: 0, dr: 1, hy: 19, ax: -23, bx: 18, ln: -2 }], [.45, { nx: -20, ny: -4, fx: 30, fy: -2, w: 0, dr: 0, hy: 16, ax: -23, bx: 18, ln: 10 }, 'out'], [.75, { nx: -12, ny: 6, fx: 28, fy: 4, w: 4, hy: 10, ax: -20, bx: 16 }]],
    s: [[0, { ln: 20, hy: 8, ax: -24, ay: -8, bx: 14, nx: -14, ny: 12, fx: 22, fy: 14 }], [.25, { ln: 26, hy: 4, ax: -26, ay: -16, bx: 16, by: -4, nx: -16, ny: 8, fx: 20, fy: 16 }], [.5, {}]],
    buff: [[0, { nx: -6, ny: 14, fx: 18, fy: 14, hy: 5 }], [.12, { nx: -13, ny: 15, fx: 12, fy: -28, w: -60, dr: 0, ln: -5, hd: -8, hy: -1, ax: -11, bx: 11 }, 'back'], [.34, { nx: -13, ny: 15, fx: 12, fy: -28, w: -58, dr: 0, ln: -5, hd: -8, hy: 0, ax: -11, bx: 11 }], [.44, {}]],
    d: [[0, { nx: 14, ny: -4, fx: 24, fy: -12, w: -40, dr: .3 }], [.22, { nx: -8, ny: 6, fx: 22, fy: -20, w: -48, dr: 1, ln: -10, hd: -8, ax: -15, bx: 14 }], [.5, { nx: -10, ny: 7, fx: 22, fy: -20, w: -48, dr: 1, ln: -11, hd: -8, ax: -15, bx: 14 }], [.54, { nx: -18, ny: 4, fx: 22, fy: -20, w: -48, dr: 0, ln: -6, hd: -8 }, 'out'], [.8, {}]],
    f: [[0, { nx: 10, ny: 0, fx: 20, fy: -16, w: -60, dr: .3 }], [.4, { nx: 0, ny: 10, fx: 13, fy: -26, w: -76, dr: 1, ln: -10, hd: -12, hy: 0 }, 'back'], [1.05, { nx: -2, ny: 11, fx: 13, fy: -26, w: -76, dr: 1, ln: -11, hd: -12, hy: 0 }], [1.1, { nx: -8, ny: 14, fx: 13, fy: -26, w: -76, dr: 0, ln: -8, hd: -12, hy: 0 }, 'out'], [3, { nx: -4, ny: 16, fx: 14, fy: -24, w: -74, dr: 0, ln: -6, hd: -12, hy: 1 }]],
    win: [[0, { fx: 20, fy: 10 }], [.35, { fx: 12, fy: -28, w: -60, nx: -13, ny: 15, ln: -4, hd: -4, ax: -9, bx: 10, hy: 1 }, 'back'], [2.5, { fx: 12, fy: -29, w: -56, nx: -13, ny: 15, ln: -4, hd: -4, ax: -9, bx: 10, hy: 1 }]],
    intro: [[0, { nx: 14, ny: 0, fx: 29, fy: -4, w: -8, dr: .2 }], [.35, { nx: -8, ny: 2, fx: 30, fy: -4, w: -8, dr: 1 }], [.6, { nx: -8, ny: 2, fx: 30, fy: -4, w: -8, dr: 1 }], [.85, {}, 'out']],
  },
};
ANIM.yuha.z2 = ANIM.yuha.z1;
/* 달리기: 무기를 든 팔의 자세만 캐릭터마다 다르다. 팔다리 흔들림은 Fighter.animate에서 더한다 */
const RUN = {
  gangmu: { ln: 38, hd: -22, hy: 10, hx: 6, nx: -20, ny: 14, w: 168, fx: 12, fy: 14, S: 31, up: 17, swingF: 17, swingN: 3 },
  seorin: { ln: 15, hd: -6, hy: 2, hx: 3, nx: -20, ny: 4, w: 164, fx: -14, fy: 14, S: 19, up: 9, swingF: 2, swingN: 2 },
  yuha: { ln: 27, hd: -13, hy: 8, hx: 5, nx: -4, ny: 15, w: 24, fx: 20, fy: 16, S: 37, up: 30, swingF: 5, swingN: 18 },
};
const _full = new Map();
function animKeys(ch, name) {
  const k = ch + name; let a = _full.get(k); if (!a) { const b = { ...POSE0, ...IDLE[ch] }; a = (ANIM[ch][name] || ANIM.common[name]).map(([t, p, e]) => [t, { ...b, ...p }, EASE[e || 'io']]); _full.set(k, a); } return a;
}
function samplePose(keys, t, out) {
  if (t <= keys[0][0]) return mixPose(keys[0][1], keys[0][1], 0, out); const n = keys.length;
  for (let i = 1; i < n; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return mixPose(a[1], b[1], b[2]((t - a[0]) / (b[0] - a[0])), out); }
  return mixPose(keys[n - 1][1], keys[n - 1][1], 0, out);
}

/* =====================================================================
   스킬
   ev: [[시각, 실행]]. f=사용자, G=전투
   ===================================================================== */
/* 소환물이나 분신을 다루는 무장의 추가 규칙. 11-sahyeon.js, 12-bihyeong.js가 채운다.
   reset, tick, air, dash, soak, ai, icon, status, hit(타격음), far 등을 담는다. */
const KIT = {};
const scr = (o, z = 0) => o.y - (o.z || 0) - z;
const melee = (x0, x1, dy, d) => (f, G) => G.strike(f, { x0, x1, dy, z0: 0, z1: 100 }, d);
function arrow(G, f, o) {
  const s = f.face; G.ents.push({
    x: f.x + s * 34, y: f.y + (o.dy || 0), z: f.z + 72, vx: s * (o.v || 960), life: o.life || .43, owner: f, t: 0, high: !o.vz,
    upd(dt, G) {
      const px = this.x; this.x += this.vx * dt; if (o.vz) { this.z += o.vz * dt; if (this.z < 6) { this.life = 0; G.fx.smoke(this.x, this.y, 2, '#b8a8a4'); return; } } if (o.trail && (this.k = !this.k)) G.fx.burst(this.x - s * 10, scr(this), 1, 'gold', 20, { g: 0, life: .3 });
      if (G.strikeAt(f, Math.min(px, this.x) - 4, Math.max(px, this.x) + 8, this.y, o.w || 11, this.z - 8, this.z + 8, { ...o.d, face: s, high: !o.vz })) { G.fx.burst(this.x, scr(this), 8, 'gold', 130); this.life = 0; }
    },
    draw(g) { const x = Math.round(this.x), y = Math.round(scr(this)); if (o.vz) { const k = -o.vz / (o.v || 960); for (let i = -34; i < 12; i++) { g.fillStyle = i > 8 ? '#fffdea' : i > -14 ? '#ffe9a8' : '#c8842a'; g.fillRect(x + s * i, Math.round(y + i * k), 1, i > 6 ? 3 : i > -14 ? 2 : 1); } return; } g.fillStyle = '#5a3414'; g.fillRect(x - 13, y + 1, 24, 1); g.fillStyle = '#ffe9a8'; g.fillRect(x - 13, y, 24, 1); g.fillStyle = '#fffdea'; g.fillRect(s > 0 ? x + 10 : x - 14, y - 1, 4, 3); g.fillStyle = '#e8483a'; g.fillRect(s > 0 ? x - 15 : x + 9, y - 1, 5, 3); g.globalAlpha = .4; g.fillStyle = '#ffc23c'; g.fillRect(s > 0 ? x - 40 : x + 14, y, 26, 1); g.globalAlpha = 1; },
  });
}
function jadeWave(G, f, o) {
  const s = f.face; G.ents.push({
    x: f.x + s * 28, y: f.y, z: f.z + 38, vx: s * o.v, life: o.life, owner: f, t: 0, m: o.life, high: !o.vz,
    upd(dt, G) { this.x += this.vx * dt; if (o.vz) this.z = Math.max(8, this.z + o.vz * dt); if (Math.random() < .5) G.fx.burst(this.x, scr(this, 6), 1, 'jade', 30, { g: 30, life: .35 }); if (G.strikeAt(f, this.x - 12, this.x + 12, this.y, 15, 0, 90, { ...o.d, face: s, high: !o.vz })) { G.fx.burst(this.x, scr(this, 6), 14, 'jade', 130); this.life = 0; } },
    draw(g) { const sp = slashSprite('jade', o.r, -78, 78, 1 + (this.t * 20 & 1), .46); g.save(); g.translate(Math.round(this.x - s * o.r * .7), Math.round(scr(this, 6))); g.scale(s, 1); g.globalAlpha = Math.min(1, this.life * 6); g.drawImage(sp, -sp.ox, -sp.oy); g.restore(); glow(g, this.x, scr(this, 6), o.r * 1.6, '#3cbcc8', .4); },
  });
}
function drawMagic(g, x, y, r, t, pal, a = 1, n = 8) {      // 바닥 마법진
  const c = PAL[pal], q = .36; g.globalAlpha = a; ellRing(g, x, y, r, r * q, c[1], 2); ellRing(g, x, y, r * .86, r * .86 * q, c[2], 1, 24, t * .4); ellRing(g, x, y, r * .5, r * .5 * q, c[1], 1);
  g.fillStyle = c[1]; for (let i = 0; i < n; i++) { const b = i / n * TAU + t * .7; for (let k = .5; k < .86; k += .05) g.fillRect(Math.round(x + Math.cos(b) * r * k), Math.round(y + Math.sin(b) * r * k * q), 2, 1); const d = i / n * TAU - t * .5; g.fillRect(Math.round(x + Math.cos(d) * r * .94) - 1, Math.round(y + Math.sin(d) * r * .94 * q) - 1, 3, 3); } g.globalAlpha = 1;
}
const swordSpr = k => paintSprite('sevs' + k, 60 * k | 0, 110 * k | 0, k, 30 * k, 88 * k, P => drawSevenSword(P, GLOW.jade), C('#0c2a4a'));
const burnerSpr = () => paintSprite('burner', 50, 96, 1.1, 24, 90, P => drawBurner(P, GOLD));
const pagodaSpr = () => paintSprite('pagS', 70, 100, 1.15, 34, 94, P => drawPagoda(P, GLOW.jade), C('#0c2a4a'));
const steleSpr = () => paintSprite('stele', 90, 170, 1.5, 44, 160, P => drawStele(P, ['#2c1a34', '#5a3a4c', '#94646a', '#d49a84', '#ffe0b0']));
const obsSpr = () => paintSprite('obsS', 80, 128, 1.2, 40, 122, P => drawObservatory(P, GLOW.gold), C('#5a2c14'));
const fortSpr = b => paintSprite('fort' + b, 124, 100, 1, 62, 92, P => { const r = b ? '#6c6e94' : '#9a9cbc'; if (b) { stone(P, 14, 110, 26, 92, r, 7, 4); for (let x = 14; x < 104; x += 20) stone(P, x, x + 14, 16, 26, r, 5, x); } else { stone(P, 0, 124, 66, 92, r, 7, 8); for (let x = 0; x < 118; x += 22) stone(P, x, x + 15, 55, 66, r, 5, x + 3); for (let x = 0; x < 124; x++) if (x % 22 < 15) setpx(P, x, 55, C('#f0f2ff')); } }, null);

function cavalryWave(G, f, dy, d, delay = 0) {
  const s = f.face, x0 = s > 0 ? G.cam - 100 : G.cam + VW + 100, hit = { done: false };
  G.ents.push({ x: x0 - s * delay * 860, y: clamp(dy, FLOOR.y0 - 8, FLOOR.y1 + 8), z: 0, vx: s * 880, life: 1.5 + delay, owner: f, t: Math.random(), upd(dt, G) { this.x += this.vx * dt; if (Math.random() < .5) G.fx.smoke(this.x - s * 40, this.y, 1, '#c89a8c', { s: 7 }); if (!hit.done && d && G.strikeAt(f, this.x - 40, this.x + 66, this.y, 99, 0, 120, { ...d, ground: 1, face: s, zone: f.zone })) hit.done = true; }, draw(g) { const b = beast('cavalry', this.t); glow(g, this.x, this.y - 60, 90, '#e84a2c', .35); g.save(); g.translate(Math.round(this.x), Math.round(this.y)); g.scale(s, 1); g.globalAlpha = .93; g.drawImage(b, -b.ox, -b.oy); g.restore(); } });
}

/* 송진: 화살과 벽에 붙은 끈끈이 */
const RESIN = ['#fff2c0', '#f4c050', '#c87a1c', '#7a4010'];
function resinSplash(G, x, y, n) { Sound.play('silk'); const L = Array.from({ length: n }, () => [Math.random() * TAU, 40 + Math.random() * 90, 1 + Math.random() * 3]); G.fx.add(.5, (g, k) => { for (const [a, v, r] of L) { const t = k * .5; ellFill(g, x + Math.cos(a) * v * t, y + Math.sin(a) * v * t * .8 + t * t * 260, r * (1 - k * .5) + 1, r * (1 - k * .5) + 1, RESIN[r > 2.4 ? 1 : 2]); } }, { y: 9999 }); }
function resinArrow(g, x, y, s, t) {
  glow(g, x, y, 26, '#f4a030', .5); g.fillStyle = '#4a2a10'; g.fillRect(x - 20, y - 1, 40, 3); g.fillStyle = '#a8682c'; g.fillRect(x - 20, y - 1, 40, 1); g.fillStyle = '#c8402e'; g.fillRect(s > 0 ? x - 24 : x + 16, y - 3, 8, 7);
  ellFill(g, x + s * 18, y, 8, 6, RESIN[3]); ellFill(g, x + s * 18, y, 7, 5, RESIN[2]); ellFill(g, x + s * 17, y - 1, 5, 3, RESIN[1]); g.fillStyle = RESIN[0]; g.fillRect(x + s * 17 - 2, y - 3, 3, 2); for (let i = 0; i < 3; i++) { g.fillStyle = RESIN[1 + (i & 1)]; g.fillRect(x + s * (10 - i * 9), y + 3, 2, 3 + ((t * 30 + i * 3 | 0) % 5)); }
}
/* 벽에 붙은 상대의 앞뒤로 늘어지는 송진. s는 벽이 있는 쪽 */
function drawResin(g, f, X, front, t) {
  const s = f.stickS, y = scr(f, 0), a = f.glued ? clamp(f.st * 9) : 0; if (!a) return; const w = X + s * 13;
  const blob = (dx, dy, rx, ry) => { ellFill(g, w + s * dx, y - dy, (rx + 1) * a, (ry + 1) * a, RESIN[3]); ellFill(g, w + s * dx, y - dy, rx * a, ry * a, RESIN[2]); ellFill(g, w + s * dx - 2, y - dy - 2, rx * .6 * a, ry * .55 * a, RESIN[1]); };
  if (!front) { for (const q of [[16, 92, 13, 14], [15, 66, 17, 18], [16, 38, 18, 20], [15, 8, 17, 16], [17, -10, 13, 8]]) blob(...q); for (let i = 0; i < 4; i++) { const x = Math.round(w + s * (2 + i * 7)), h = 9 + ((i * 7 + t * 9 | 0) % 12); g.fillStyle = RESIN[2]; g.fillRect(x, Math.round(y - 2), 3, h); ellFill(g, x + 1, y - 2 + h, 2, 3, RESIN[1]); } return; }
  for (const [y0, y1, q] of [[62, 54, 0], [42, 45, 1], [20, 16, 2]]) for (let i = 0; i <= 32; i++) { const u = i / 32, x = w + s * (4 - u * 32), h = lerp(y0, y1, u) - Math.sin(u * Math.PI) * (5 + Math.sin(t * 14 + q) * 1.5), r = 7 - u * 4; g.fillStyle = RESIN[3]; g.fillRect(Math.round(x), Math.round(y - h - r / 2) - 1, 1, Math.ceil(r) + 2); g.fillStyle = RESIN[2]; g.fillRect(Math.round(x), Math.round(y - h - r / 2), 1, Math.ceil(r)); g.fillStyle = RESIN[i % 5 ? 1 : 0]; g.fillRect(Math.round(x), Math.round(y - h - r / 2), 1, 2); }
  blob(15, 64, 12, 7); blob(17, 42, 14, 6); blob(16, 19, 13, 7);
}

/* 연꽃 결계: 핀 자리에 남아 있다가 날아드는 공격 하나를 지우고 진다 */
function lotus(G, f) {
  const X = Math.round(f.x), Y = Math.round(f.y); G.ents.push({ x: X, y: Y - 1, z: .01, life: 1.2, owner: f, t: 0, upd(dt, G) { if (!this.used && G.wipe(f, 96, X, Y)) { this.used = 1; this.life = Math.min(this.life, .3); G.fx.ring(X, Y, 'jade', 92, 20, .3); G.fx.burst(X, Y - 10, 16, 'jade', 120, { up: 60, w: 90 }); } }, draw(g) {
    const t = this.t, u = EASE.out(clamp(t * 6)), v = clamp(this.life * 4); for (const [n, r, w, c] of [[8, 60, 21, 2], [8, 40, 17, 1], [6, 20, 12, 0]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + (n === 6 ? 0 : r === 40 ? .39 : 0) + t * .25; g.globalAlpha = .55 * v; ellFill(g, X + Math.cos(a) * r * u, Y + Math.sin(a) * r * .34 * u, w * u, w * .42 * u, PAL.jade[c]); } g.globalAlpha = .9 * v; ellRing(g, X, Y, 90 * u, 31 * u, PAL.gold[1], 2, 16, G.t); g.globalAlpha = 1; } });
}

const MOVES = {
  gangmu: {
    z: [
      { name: '철검 연격', dur: .36, chain: .2, anim: 'z1', ev: [[.13, (f, G) => { Sound.play('slash'); G.fx.slash(f.x + f.face * 22, scr(f, 50), f.face, { pal: 'red', r: 58, a0: -118, a1: 58, y: f.y + 1 }); f.push(230); }], [.16, melee(4, 80, 17, { dmg: 25, kb: 70, stun: .3, stop: .06 })]] },
      { name: '철검 연격', dur: .36, chain: .2, anim: 'z2', ev: [[.12, (f, G) => { Sound.play('slash'); G.fx.slash(f.x + f.face * 24, scr(f, 50), f.face, { pal: 'red', r: 60, a0: 88, a1: -88, y: f.y + 1 }); f.push(230); }], [.16, melee(4, 82, 17, { dmg: 26, kb: 70, stun: .32, stop: .06, hit2: 1 })]] },
      { name: '철검 연격', dur: .58, chain: 9, anim: 'z3', ev: [[.21, (f, G) => { Sound.play('heavy'); G.fx.slash(f.x + f.face * 26, scr(f, 48), f.face, { pal: 'red', r: 74, a0: -150, a1: 74, th: .6, life: .28, y: f.y + 1 }); f.push(360); }], [.25, (f, G) => { G.strike(f, { x0: 0, x1: 96, dy: 19, z0: 0, z1: 110 }, { dmg: 42, kb: 210, stun: .4, stop: .11, launch: 240, big: 1 }); G.fx.shake = Math.max(G.fx.shake, 4); G.fx.crack(f.x + f.face * 66, f.y, 34); G.fx.smoke(f.x + f.face * 70, f.y, 8, '#b8a8a4'); G.fx.burst(f.x + f.face * 70, f.y, 10, 'stone', 120, { up: 80 }); }]] },
    ],
    a: {
      name: '개마무사의 돌격', motif: '고구려 중장기병 개마무사', desc: '갑옷을 두른 말의 영체와 함께 돌진한다. 달리는 동안에는 맞아도 밀려나지 않는다.', cd: 8, dmg: '18×3 + 32', range: '앞으로 260, 깊이 ±20', dur: 1, anim: 'a', armor: [.2, .66],
      ev: [[0, (f, G) => { Sound.play('horse'); G.fx.ring(f.x, f.y, 'red', 6, 50); }], ...[.26, .4, .54].map(t => [t, melee(-26, 74, 20, { dmg: 18, kb: 330, stun: .35, stop: .04, carry: 1 })]), [.7, (f, G) => { melee(-26, 86, 21, { dmg: 32, kb: 300, stun: .4, stop: .1, launch: 210, big: 1 })(f, G); G.fx.shake = 5; }]],
      tick(f, G, t) { if (t > .2 && t < .8) { f.vx = f.face * 600 * (t > .66 ? 1 - (t - .66) / .16 : 1); if ((f.ga = (f.ga || 0) + 1) % 3 === 0) G.ghost(f, '#ff7a3a', .2); if (Math.random() < .7) G.fx.smoke(f.x - f.face * 34, f.y, 1, '#c8a49a', { s: 8 }); G.fx.burst(f.x - f.face * 20, f.y - 30, 1, 'red', 60, { dir: f.face > 0 ? 180 : 0, spread: 60, g: -20, w: 40, h: 60 }); } else f.vx *= .8; },
      under(f, G, g, t) { if (t < .08 || t > .9) return; const b = beast('barded', G.t * 1.2), a = clamp((t - .08) * 9) * clamp((.9 - t) * 8); glow(g, f.x, f.y - 46, 100, '#ee4a2c', .5 * a); g.save(); g.translate(Math.round(f.x + f.face * 14), Math.round(f.y)); g.scale(f.face, 1); g.globalAlpha = .92 * a; g.drawImage(b, -b.ox, -b.oy); g.restore(); },
    },
    s: {
      name: '사냥의 기세', motif: '무용총 수렵도', desc: '벽화 속 사냥의 역동을 담은 호랑이 검기를 쏘아 보낸다.', cd: 6, dmg: '66', range: '앞으로 380, 깊이 ±17', dur: .58, anim: 's',
      ev: [[.05, () => Sound.play('draw')], [.27, (f, G) => {
        Sound.play('roar'); G.fx.slash(f.x + f.face * 22, scr(f, 46), f.face, { pal: 'red', r: 60, a0: 120, a1: -60, y: f.y + 1 }); const s = f.face;
        G.ents.push({ x: f.x + s * 40, y: f.y, z: 0, heavy: 1, vx: s * 570, life: .68, owner: f, t: 0, upd(dt, G) { this.x += this.vx * dt; G.fx.burst(this.x - s * 34, this.y - 26, 1, 'red', 50, { g: -40, w: 30, h: 26 }); if (!this.hit && G.strikeAt(f, this.x - 20, this.x + 56, this.y, 17, 0, 74, { dmg: 66, kb: 250, stun: .4, stop: .1, launch: 170, big: 1, face: s })) { this.hit = 1; G.fx.burst(this.x + s * 30, this.y - 34, 30, 'red', 220); this.life = Math.min(this.life, .1); } }, draw(g) { const b = beast('tiger', this.t * 1.1); glow(g, this.x, this.y - 30, 74, '#ee4a2c', .5); g.save(); g.translate(Math.round(this.x), Math.round(this.y)); g.scale(s, 1); g.globalAlpha = Math.min(1, this.life * 7); g.drawImage(b, -b.ox, -b.oy); g.restore(); } });
      }]],
    },
    d: {
      name: '산성 철벽', ground: 1, motif: '고구려 산성의 방어 체계', desc: '성벽을 세워 2.4초 동안 피해를 55% 줄이고 밀려나지 않는다. 솟을 때 곁의 적을 밀쳐 낸다.', cd: 13, dmg: '24', range: '주위 62, 깊이 ±26', dur: .5, anim: 'd',
      ev: [[.22, (f, G) => { Sound.play('stone'); f.shield = 2.4; f.shieldT = 0; G.fx.shake = 4; G.fx.ring(f.x, f.y, 'stone', 20, 76); G.fx.burst(f.x, f.y, 26, 'stone', 150, { up: 120, w: 90 }); G.fx.smoke(f.x, f.y, 12, '#a8a8c0', { w: 100 }); G.strikeAt(f, f.x - 62, f.x + 62, f.y, 26, 0, 90, { ground: 1, dmg: 24, kb: 280, stun: .35, stop: .06, out: f.x }); }]],
    },
    f: {
      name: '광개토대왕의 진군', motif: '광개토대왕의 정복 활동, 광개토대왕릉비', desc: '능비와 군기가 솟고, 0.5초 뒤 개마 기병대가 세 차례 한 줄로 전장을 가로지른다. ↑↓로 줄에서 벗어나면 피할 수 있다.', dmg: '58×2 + 84', range: '전장 끝에서 끝까지, 깊이 ±36', dur: 2.7, anim: 'f', cine: '#7a1420',
      zone: (f, G) => { const o = G.foe(f), y = clamp(o.y, FLOOR.y0 + 12, FLOOR.y1 - 12); return zoneOf(o.x, y, '↑ ↓ 로 줄에서 벗어나세요', ZONE.lane(y, 36)); },
      ev: [[1.05, (f, G) => { Sound.play('horse'); Sound.play('stone'); const cx = G.cam + VW / 2; G.fx.shake = 5; G.fx.add(2.2, (g, k) => { const s = steleSpr(), u = EASE.out(clamp(k * 6)) * clamp((1 - k) * 6), h = s.height * u | 0; glow(g, cx, FLOOR.y0 - 80, 130, '#ff6a3a', .4 * u); if (h > 0) g.drawImage(s, 0, 0, s.width, h, Math.round(cx - s.ox), FLOOR.y0 - 10 - h, s.width, h); const b = bannerSprite('#b3202c', 'crow', 22, 52); for (const x of [-250, -160, 160, 250]) { g.save(); g.globalAlpha = u; drawBanner(g, cx + x, FLOOR.y0 - 96 + (1 - u) * 60, b, G.t * 1.6 + x); g.restore(); } }, { y: FLOOR.y0 - 20, back: 1 }); }], ...[1.08, 1.5, 1.92].map((t, i) => [t, (f, G) => { Sound.play('horse'); const y = f.zone.y; for (const [q, dl] of [[0, 0], [-28, .07], [28, .11]]) cavalryWave(G, f, y + q, q ? null : i < 2 ? { dmg: 58, kb: 90, stun: .6, stop: .07 } : { dmg: 84, kb: 330, stun: .5, stop: .14, launch: 260, big: 1 }, dl); }])],
    },
    dash: { name: '기마 돌진', motif: '개마무사의 기동력', desc: '짧은 회피 판정과 함께 질주한다. 방향키로 방향을 정한다.', cd: 3 },
  },
  seorin: {
    z: [
      { name: '옥빛 기운', dur: .36, chain: .2, anim: 'z1', ev: [[.15, (f, G) => { Sound.play('jade'); G.fx.slash(f.x + f.face * 14, scr(f, 52), f.face, { pal: 'jade', r: 34, a0: -110, a1: 60, y: f.y + 1 }); jadeWave(G, f, { v: 600, life: .46, r: 22, d: { dmg: 22, kb: 60, stun: .28, stop: .04 } }); }]] },
      { name: '옥빛 기운', dur: .36, chain: .2, anim: 'z2', ev: [[.14, (f, G) => { Sound.play('jade'); G.fx.slash(f.x + f.face * 14, scr(f, 52), f.face, { pal: 'jade', r: 34, a0: 80, a1: -80, y: f.y + 1 }); jadeWave(G, f, { v: 620, life: .46, r: 22, d: { dmg: 22, kb: 60, stun: .38, stop: .04, hit2: 1 } }); }]] },
      { name: '옥빛 기운', dur: .6, chain: 9, anim: 'z3', ev: [[.27, (f, G) => { Sound.play('heavy'); Sound.play('jade'); G.fx.ring(f.x + f.face * 20, scr(f, 44), 'jade', 4, 40, .3, 1); jadeWave(G, f, { v: 650, life: .5, r: 38, d: { dmg: 40, kb: 240, stun: .4, stop: .09, launch: 150, big: 1 } }); }]] },
    ],
    a: {
      name: '칠지도', motif: '백제의 칠지도', desc: '일곱 가지 칼의 빛이 차례로 날아가 상대를 겨눈다.', cd: 6.5, dmg: '12×7', range: '원거리 추적, 착탄 깊이 ±14', dur: 1.12, anim: 'a',
      ev: [[.12, (f, G) => {
        Sound.play('chime'); G.fx.add(1.05, (g, k) => { const s = swordSpr(1.3), a = clamp(k * 6) * clamp((1 - k) * 5); glow(g, f.x, f.y - 110, 66, '#48c8d0', .5 * a); g.globalAlpha = a * .95; g.drawImage(s, Math.round(f.x - s.ox - f.face * 4), Math.round(f.y - 96 - s.oy + Math.sin(k * 20) * 2)); g.globalAlpha = 1; }, { y: f.y - 1 });
        for (let i = 0; i < 7; i++) { const a = (-90 + (i - 3) * 23) * RAD, s = f.face; G.ents.push({
          x: f.x + Math.cos(a) * 46, y: f.y, z: 84 - Math.sin(a) * 34, life: 3, owner: f, t: 0, wait: .2 + i * .065, ang: a, upd(dt, G) { const o = G.aim(f); if (this.wait > 0) { this.wait -= dt; this.ang = Math.atan2((o.y - o.z - 48) - scr(this), o.x - this.x); if (this.wait <= 0) { const d = Math.hypot(o.x - this.x, o.z + 46 - this.z, o.y - this.y) / 940; this.v = [(o.x - this.x) / d, (o.y - this.y) / d, (o.z + 46 - this.z) / d]; this.life = d + .12; Sound.play('jade'); } return; }
            this.x += this.v[0] * dt; this.y += this.v[1] * dt; this.z = Math.max(0, this.z + this.v[2] * dt); G.fx.burst(this.x, scr(this), 1, 'jade', 14, { g: 0, life: .3 }); if (this.life < .24 && G.strikeAt(f, this.x - 14, this.x + 14, this.y, 14, this.z - 30, this.z + 30, { dmg: 12, kb: 34, stun: .3, stop: .03, face: s, high: 1 })) { G.fx.burst(this.x, scr(this), 8, 'jade', 120); this.life = 0; } },
          draw(g) { const q = paintSprite('blade7', 44, 14, 1, 12, 7, P => { P.part(.4).poly([-4, -2, 22, -2, 30, 0, 22, 2, -4, 2], ramp(GLOW.jade), (x, y) => y < 0 ? .9 : .5); P.part(.4).poly([10, -2, 13, -6, 19, -6, 15, -2], ramp(GLOW.jade), .7); P.part(.4).poly([-5, -4, -3, -4, -3, 4, -5, 4], ramp(GOLD), .7); P.part(.4).poly([-11, -1, -5, -1, -5, 1, -11, 1], ramp(GOLD), .4); }, C('#0c2a4a')); g.save(); g.translate(Math.round(this.x), Math.round(scr(this))); g.rotate(this.ang); g.drawImage(q, -q.ox, -q.oy); g.restore(); glow(g, this.x, scr(this), 18, '#48c8d0', .5); } }); }
      }]],
    },
    s: {
      name: '금동대향로', ground: 1, motif: '백제금동대향로', desc: '향로를 세워 산과 봉황 모양의 연기로 주위를 태운다.', cd: 8, dmg: '16×5 + 24', range: '전방 90 지점 반경 64, 깊이 ±28', dur: .5, anim: 's',
      ev: [[.2, (f, G) => {
        Sound.play('bell'); const x = clamp(f.x + f.face * 92, FLOOR.x0, FLOOR.x1); G.fx.ring(x, f.y, 'gold', 6, 66); G.fx.shake = 2;
        G.ents.push({
          x, y: f.y, z: 0, life: 1.55, owner: f, t: 0, n: 0, upd(dt, G) { if (Math.random() < .8) G.fx.smoke(this.x + (Math.random() - .5) * 100, this.y + (Math.random() - .5) * 26, 1, ['#e8dcf4', '#ffe0a0', '#a8ece0'][Math.random() * 3 | 0], { s: 12, up: 60, life: .8 }); if (this.t > .2 + this.n * .2 && this.n < 6) { const last = ++this.n === 6; if (G.strikeAt(f, this.x - 64, this.x + 64, this.y, 28, 0, 110, { ground: 1, dmg: last ? 24 : 16, kb: last ? 170 : 14, stun: .34, stop: .03, launch: last ? 210 : 0, big: last, out: this.x })) Sound.play('jade'); G.fx.ring(this.x, this.y, last ? 'gold' : 'jade', 14, 66, .3); if (last) for (let i = -2; i < 3; i++) G.fx.pillar(this.x + i * 24, this.y, 10, 90 - Math.abs(i) * 16, 'gold', .4); } },
          draw(g) { const s = burnerSpr(), u = EASE.back(clamp(this.t * 5)), a = clamp(this.life * 5), h = Math.min(s.height, s.height * u) | 0; drawMagic(g, this.x, this.y, 64, this.t, 'gold', .55 * a, 12); glow(g, this.x, this.y - 44, 70, '#ffc23c', .4 * a); g.globalAlpha = a; if (h > 0) g.drawImage(s, 0, 0, s.width, h, Math.round(this.x - s.ox), Math.round(this.y - s.oy + s.height - h), s.width, h); const b = beast('phoenixS', this.t), q = this.t * 3; g.save(); g.translate(Math.round(this.x + Math.cos(q) * 44), Math.round(this.y - 92 + Math.sin(q) * 12)); g.scale(-Math.sin(q) > 0 ? 1 : -1, 1); g.globalAlpha = a * .92; g.drawImage(b, -b.ox, -b.oy); g.restore(); g.globalAlpha = 1; },
        });
      }]],
    },
    d: {
      name: '사비의 결계', ground: 1, motif: '사비 도성과 정림사지 오층석탑', desc: '상대 발밑에 석탑의 결계를 연다. 0.4초 뒤 갇힌 상대는 1.6초 동안 움직이지 못한다.', cd: 11, dmg: '46', range: '상대 위치 반경 54, 깊이 ±24', dur: .62, anim: 'd',
      ev: [[.16, (f, G) => { const o = G.aim(f); Sound.play('chime'); G.ents.push({ x: o.x, y: o.y, z: 0, life: 2.6, owner: f, t: 0, upd(dt, G) { if (!this.on && this.t > .4) { this.on = 1; Sound.play('stone'); G.fx.shake = 3; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; G.fx.pillar(this.x + Math.cos(a) * 54, this.y + Math.sin(a) * 20, 7, 74, 'jade', .7); } if (G.strikeAt(f, this.x - 54, this.x + 54, this.y, 24, 0, 60, { ground: 1, dmg: 46, kb: 0, stun: .2, stop: .08, root: 1.6, big: 1 })) this.got = 1; else this.life = .7; } }, draw(g) { const a = clamp(this.life * 3) * (this.on ? 1 : .55 + .3 * Math.sin(this.t * 34)); drawMagic(g, this.x, this.y, 54 * EASE.out(clamp(this.t * 4)), this.t * 1.4, 'jade', a); if (this.on) { const s = pagodaSpr(), u = EASE.out(clamp((this.t - .4) * 7)), h = s.height * u | 0; g.globalAlpha = .5 * a; if (h > 0) g.drawImage(s, 0, 0, s.width, h, Math.round(this.x - s.ox), Math.round(this.y + 6 - h), s.width, h); g.globalAlpha = 1; } } }); }]],
    },
    f: {
      name: '백제의 찬란한 유산', motif: '금동대향로의 봉황과 산악 문양', desc: '산과 구름이 일고, 0.5초 뒤 거대한 봉황이 정해진 자리를 휩쓴다. 좌우로 달려 벗어나면 피할 수 있다.', dmg: '38×6 + 40', range: '예고한 자리 좌우 215, 깊이 전체', dur: 2.9, anim: 'f', cine: '#0c4a5a',
      zone: (f, G) => { const o = G.foe(f); return zoneOf(o.x, o.y, '← → 로 멀리 달리세요', ZONE.room(o.x, 215)); },
      ev: [[1.1, (f, G) => { Sound.play('phoenix'); const cam = () => G.cam, s = f.face; G.fx.add(1.9, (g, k) => { const a = clamp(k * 5) * clamp((1 - k) * 4), c = PAL.jade; for (let l = 0; l < 3; l++) { g.globalAlpha = a * (.34 + l * .12); g.fillStyle = [c[3], c[2], c[1]][l]; for (let x = 0; x < VW; x += 2) { const w = (cam() * (.3 + l * .3) + x) * .035 * (1 + l * .3), pk = Math.abs((w + l * .37) % 1 - .5) * 2, h = (46 - l * 12) * pk * a + Math.sin(x * .05 + G.t * 6 + l) * 3; g.fillRect(cam() + x, FLOOR.y0 - 2 + l * 6 - h, 2, h + 8); } } g.globalAlpha = 1; }, { y: FLOOR.y0 - 6, back: 1 });
          for (const [dl, y, dir] of [[0, 150, s], [.85, 190, -s]]) G.ents.push({ x: 0, y: FLOOR.y1 + 4 - dl * 90, z: 0, life: 1.05 + dl, owner: f, t: -dl, upd(dt, G) { if (this.t > 0) { if (!this.snd && dl) { this.snd = 1; Sound.play('phoenix'); } G.fx.burst(this.X || 0, y + 10, 3, Math.random() < .5 ? 'jade' : 'gold', 120, { w: 200, h: 60, g: 60, life: .8 }); } }, draw(g) { if (this.t < 0) return; const k = this.t / 1.05, X = this.X = G.cam + VW / 2 + dir * (k * 2 - 1) * 520, Y = y - Math.sin(k * Math.PI) * 34, b = beast('phoenix', this.t * .8); glow(g, X, Y, 210, '#3cbcc8', .55); g.save(); g.translate(Math.round(X), Math.round(Y)); g.scale(dir, 1); g.globalAlpha = .95; g.drawImage(b, -b.ox, -b.oy); g.restore(); } }); }],
        ...[1.35, 1.55, 1.75, 2, 2.2, 2.4].map(t => [t, (f, G) => { G.fx.shake = 3; G.ult(f, { dmg: 38, kb: 20, stun: .4, stop: .04, face: f.face }); }]), [2.6, (f, G) => { G.fx.shake = 7; Sound.play('big'); const o = f.zone; for (let i = -4; i < 5; i++) G.fx.pillar(o.x + i * 46, o.y, 18, 200 - Math.abs(i) * 14, i & 1 ? 'gold' : 'jade', .6); G.ult(f, { dmg: 40, kb: 220, stun: .5, stop: .14, launch: 270, big: 1, face: f.face }); }]],
    },
    dash: {
      name: '연꽃 결계', ground: 1, motif: '백제의 연꽃무늬 수막새', desc: '제자리에서 발밑에 연꽃을 피운다. 곁의 적을 크게 밀쳐 낸다. 굳건하거나 돌진 중인 상대도 뒤로 민다. 꽃은 1.2초 동안 그 자리에 남아 있다가 안으로 날아오는 공격을 한 번만 지우고 진다. 움직이는 기술이 아니다.', cd: 5, dmg: '34', range: '주위 86, 깊이 ±30', dur: .54, anim: 'guard', inv: .2,
      ev: [[0, () => Sound.play('chime')], [.08, (f, G) => lotus(G, f)], [.12, (f, G) => { Sound.play('jade'); G.fx.ring(f.x, f.y, 'jade', 14, 96, .34); G.fx.burst(f.x, f.y - 20, 18, 'jade', 150, { up: 60, w: 60 }); G.strikeAt(f, f.x - 86, f.x + 86, f.y, 30, 0, 90, { ground: 1, dmg: 34, kb: 380, shove: 520, stun: .36, stop: .06, out: f.x }); }]],
      tick(f) { f.vx *= .8; f.vy *= .8; },
    },
  },
  yuha: {
    z: [
      { name: '화랑 연사', dur: .3, chain: .16, anim: 'z1', ev: [[.02, () => Sound.play('draw')], [.12, (f, G) => { Sound.play('arrow'); f.shoot(G, { dmg: 18, kb: 46, stun: .26, stop: .03 }); }]] },
      { name: '화랑 연사', dur: .3, chain: .16, anim: 'z2', ev: [[.02, () => Sound.play('draw')], [.12, (f, G) => { Sound.play('arrow'); f.shoot(G, { dmg: 18, kb: 46, stun: .26, stop: .03, hit2: 1 }); }]] },
      { name: '화랑 연사', dur: .52, chain: 9, anim: 'z3', ev: [[.05, () => Sound.play('draw')], [.26, (f, G) => { Sound.play('arrow'); Sound.play('slash'); G.fx.ring(f.x + f.face * 36, scr(f, 70), 'gold', 3, 20, .22, 1.6); f.shoot(G, { dmg: 33, kb: 200, stun: .4, stop: .07, launch: 130, big: 1 }, 1); }]] },
    ],
    a: {
      name: '천마의 화살', motif: '천마총 천마도', desc: '하늘을 나는 말의 기운을 실어 묵직한 화살을 쏜다.', cd: 6, dmg: '84', range: '앞으로 560, 깊이 ±16', dur: .78, anim: 'a',
      ev: [[.04, (f, G) => { Sound.play('chime'); G.fx.ring(f.x, f.y, 'gold', 40, 8, .4); }], [.2, () => Sound.play('draw')], [.44, (f, G) => {
        Sound.play('horse'); Sound.play('arrow'); G.fx.shake = Math.max(G.fx.shake, 4); f.push(-260); const s = f.face; G.fx.ring(f.x + s * 40, scr(f, 66), 'gold', 6, 44, .22, 1.5);
        G.ents.push({ x: f.x + s * 40, y: f.y, z: 0, heavy: 1, vx: s * 880, life: .64, owner: f, t: 0, upd(dt, G) { this.x += this.vx * dt; G.fx.burst(this.x - s * 40, this.y - 50, 2, 'gold', 60, { g: -10, w: 50, h: 50 }); if (!this.hit && G.strikeAt(f, this.x - 20, this.x + 76, this.y, 16, 0, 100, { dmg: 84, kb: 320, stun: .45, stop: .13, launch: 210, big: 1, face: s })) { this.hit = 1; G.fx.burst(this.x + s * 40, this.y - 50, 36, 'gold', 240); } }, draw(g) { const b = beast('heavenly', this.t * 1.2); glow(g, this.x, this.y - 48, 96, '#ffc23c', .55); g.save(); g.translate(Math.round(this.x), Math.round(this.y - 6)); g.scale(s, 1); g.globalAlpha = .95 * Math.min(1, this.life * 6); g.drawImage(b, -b.ox, -b.oy); g.fillStyle = '#fffdea'; g.fillRect(20, -58, 68, 2); g.fillStyle = '#ffe07a'; g.fillRect(10, -59, 74, 1); g.fillRect(10, -56, 74, 1); g.fillStyle = '#fffdea'; for (let i = 0; i < 6; i++) g.fillRect(86 + i * 2, -61 + i, 2, 9 - i * 2 > 0 ? 9 - i * 2 : 1); g.restore(); } });
      }]],
    },
    s: {
      name: '송진 화살', motif: '신라의 쇠뇌 장인 구진천', desc: '끈끈한 송진을 바른 굵은 화살을 쏜다. 맞은 상대를 경기장 끝까지 끌고 가 벽에 붙인다. 3초 동안 움직이지 못하며, 붙어 있는 동안은 맞아도 넘어지지 않는다. 굳건함이 걸린 상대는 끌고 가지 못하고 굳건함만 벗긴다.', cd: 12, dmg: '24', range: '앞으로 540, 깊이 ±13', dur: .72, anim: 'a',
      ev: [[.04, (f, G) => { Sound.play('silk'); G.fx.ring(f.x, f.y, 'gold', 36, 8, .36); }], [.2, () => Sound.play('draw')], [.44, (f, G) => {
        Sound.play('arrow'); Sound.play('thud'); f.push(-200); const s = f.face; G.fx.ring(f.x + s * 40, scr(f, 66), 'gold', 5, 34, .2, 1.5);
        G.ents.push({ x: f.x + s * 40, y: f.y, z: 56, vx: s * 1000, life: .54, owner: f, t: 0, upd(dt, G) {
          const px = this.x; this.x += this.vx * dt; G.fx.burst(this.x - s * 14, scr(this), 1, 'gold', 30, { g: 160, life: .4 }); const o = G.foe(f);
          if (!G.strikeAt(f, Math.min(px, this.x) - 6, Math.max(px, this.x) + 10, this.y, 13, 20, 90, { dmg: 24, kb: 40, stun: .3, stop: .08, face: s })) return; this.life = 0; resinSplash(G, this.x, scr(this), 14); if (o.firm > 0) { o.firm = 0; o.root = Math.max(o.root, 1.2); G.fx.word(o.x, scr(o, 112), '굳건함 풀림', '#ffe07a'); return; }
          if (o.hp > 0 && o.comboT > 1.05 && (o.state === 'hit' || o.state === 'air')) o.glue(s); }, draw(g) { resinArrow(g, Math.round(this.x), Math.round(scr(this)), s, this.t); } });
      }]],
    },
    d: {
      name: '별자리 조준', ground: 1, motif: '첨성대와 신라의 천문 관측', desc: '상대 머리 위에 북두칠성을 그리고 일곱 방향에서 화살을 내린다.', cd: 9, dmg: '15×6 + 30', range: '상대 위치 반경 40, 깊이 ±18', dur: .82, anim: 'd',
      ev: [[.05, (f, G) => {
        Sound.play('chime'); const s = f.face; G.fx.add(1.2, (g, k) => { const q = obsSpr(), a = clamp(k * 6) * clamp((1 - k) * 4); g.globalAlpha = .62 * a; g.drawImage(q, Math.round(f.x - s * 34 - q.ox), Math.round(f.y - 4 - q.oy)); g.globalAlpha = 1; }, { y: f.y - 2 });
        G.ents.push({ x: G.aim(f).x, y: G.aim(f).y, z: 0, life: 2, owner: f, t: 0, n: 0, upd(dt, G) { const o = G.aim(f); if (this.t < .36) { this.x = lerp(this.x, o.x, .4); this.y = lerp(this.y, o.y, .4); } if (this.n < 7 && this.t > .48 + this.n * .065) { const i = this.n++, a = (-170 + i * 26.6) * RAD, L = i === 6; G.fx.add(.16, (g, k) => { const r = 150 * (1 - k); g.save(); g.translate(Math.round(this.x + Math.cos(a) * r), Math.round(this.y - 40 + Math.sin(a) * r)); g.rotate(a + Math.PI); g.fillStyle = '#ffe07a'; g.fillRect(-30, 0, 30, 2); g.fillStyle = '#fffdea'; g.fillRect(-12, 0, 14, 2); g.fillRect(-1, -2, 4, 6); g.restore(); }, { y: this.y + 1 }); Sound.play('arrow'); G.after(.1, () => { G.fx.burst(this.x, this.y - 40, 9, 'gold', 150); G.strikeAt(f, this.x - 40, this.x + 40, this.y, 18, 0, 120, { ground: 1, dmg: L ? 30 : 15, kb: L ? 180 : 10, stun: .34, stop: L ? .09 : .03, launch: L ? 190 : 0, big: L, out: this.x - s }); }); } if (this.n >= 7) this.life = Math.min(this.life, .3); },
          draw(g) { const a = clamp(this.life * 4), P = [[-44, -6], [-28, -16], [-12, -12], [4, -6], [10, 8], [32, 10], [36, -8]], X = Math.round(this.x), Y = Math.round(this.y - 122); drawMagic(g, X, this.y, 40, this.t, 'gold', a, 7); g.globalAlpha = a; for (let i = 0; i < 7; i++) { if (this.t < i * .05) break; if (i) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; g.fillStyle = '#f0a830'; for (let k = 0; k < 1; k += .08) g.fillRect(Math.round(X + lerp(x0, x1, k)), Math.round(Y + lerp(y0, y1, k)), 1, 1); } } for (let i = 0; i < 7; i++) if (this.t >= i * .05) { const [x, y] = P[i], q = 3 + (Math.sin(this.t * 12 + i) > .3 ? 1 : 0); g.fillStyle = '#ffe07a'; g.fillRect(X + x - q, Y + y, q * 2 + 1, 1); g.fillRect(X + x, Y + y - q, 1, q * 2 + 1); g.fillStyle = '#fffdea'; g.fillRect(X + x - 1, Y + y - 1, 3, 3); } g.globalAlpha = 1; glow(g, X, Y, 60, '#ffc23c', .4 * a); } });
      }]],
    },
    f: {
      name: '삼국통일의 서광', motif: '신라의 삼국 통일 과정', desc: '황금빛 해가 떠오르고, 0.5초 뒤 북두칠성 모양의 일곱 자리에 화살비가 쏟아진다. 원과 원 사이의 빈틈으로 들어가면 피할 수 있다.', dmg: '30×7 + 50', range: '일곱 원(좌우 80, 깊이 28), 전체 좌우 362', dur: 2.9, anim: 'f', cine: '#6a3c08',
      zone: (f, G) => { const o = G.foe(f), L = [[0, o.y], [-144, 252], [-144, 303], [144, 252], [144, 303], [-282, 276], [282, 276]]; return zoneOf(o.x, o.y, '원 사이 빈틈으로 피하세요', ...L.map(([x, y]) => ZONE.oval(o.x + x, y, 80, 28))); },
      ev: [[1.08, (f, G) => { Sound.play('arrow'); Sound.play('chime'); G.fx.pillar(f.x + f.face * 18, f.y - 70, 14, 260, 'gold', .5); G.fx.add(1.9, (g, k) => { const x = G.cam + VW / 2, y = 150 - EASE.out(clamp(k * 3)) * 62, a = clamp(k * 6) * clamp((1 - k) * 4); g.globalAlpha = a; for (let i = 0; i < 20; i++) { const b = i / 20 * TAU + G.t * .25, L = i & 1 ? 150 : 210; g.fillStyle = i & 1 ? 'rgba(255,224,122,.35)' : 'rgba(255,194,60,.28)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b - .07) * L, y + Math.sin(b - .07) * L); g.lineTo(x + Math.cos(b + .07) * L, y + Math.sin(b + .07) * L); g.fill(); } for (const [r, c] of [[50, '#f0a830'], [46, '#ffe07a'], [38, '#fff4b8'], [26, '#ffffff']]) ellFill(g, x, y, r, r, c); g.globalAlpha = 1; glow(g, x, y, 240, '#ffc23c', .8 * a); }, { y: 0, back: 1 });
          for (let i = 0; i < 62; i++) G.after(.12 + i * .026, () => { const an = Math.random() * TAU, q = Math.sqrt(Math.random()), P = f.zone.parts[i % 7], cy = [f.zone.y, 252, 303, 252, 303, 276, 276][i % 7], y = cy + Math.sin(an) * 25 * q, sp = P(cy) || [f.x + (f.zone.x - f.x) * 1.4, f.x + (f.zone.x - f.x) * .4], x = (sp[0] + sp[1]) / 2 + Math.cos(an) * 74 * q; G.fx.add(.18, (g, k) => { const Y = y - (1 - k) * 300, X = x - f.face * (1 - k) * 80; g.fillStyle = '#ffe07a'; for (let j = 0; j < 34; j += 2) g.fillRect(Math.round(X - f.face * j * .27), Math.round(Y - j), 2, 2); g.fillStyle = '#fffdea'; g.fillRect(X - 1, Y - 6, 4, 6); }, { y }); G.after(.17, () => { G.fx.burst(x, y, 4, 'gold', 90, { up: 40 }); if (i % 4 === 0) G.fx.ring(x, y, 'gold', 2, 14, .2); }); }); }],
        ...[1.35, 1.52, 1.69, 1.86, 2.03, 2.2, 2.37].map(t => [t, (f, G) => { Sound.play('arrow'); G.fx.shake = 2.5; G.ult(f, { dmg: 30, kb: 16, stun: .4, stop: .03, face: f.face }); }]), [2.6, (f, G) => { const o = f.zone; G.fx.shake = 7; Sound.play('big'); G.fx.pillar(o.x, o.y, 60, 330, 'gold', .6); G.fx.ring(o.x, o.y, 'gold', 10, 110, .5); G.ult(f, { dmg: 50, kb: 220, stun: .5, stop: .14, launch: 270, big: 1, face: f.face }); }]],
    },
    dash: {
      name: '풍월의 기세', motif: '산천을 다니며 수련한 화랑도', desc: '제자리에서 기세를 터뜨려 곁의 적을 멀리 날려 보낸다. 굳건하거나 기술을 쓰는 상대도 멀리 민다. 쓰는 순간부터 0.5초 동안 들어오는 공격 하나를 없던 일로 만든다. 그 뒤 3초 동안 걸음이 빨라지고 화살이 세 갈래로 나간다. 움직이는 기술이 아니다.', cd: 9, dmg: '26', range: '주위 76, 깊이 ±28, 강화 3초', dur: .44, anim: 'buff',
      ev: [[0, (f, G) => { Sound.play('chime'); f.ward = .5; G.fx.ring(f.x, scr(f, 46), 'gold', 60, 30, .22, 1); }], [.12, (f, G) => { Sound.play('arrow'); Sound.play('heavy'); f.haste = 3; G.fx.shake = Math.max(G.fx.shake, 4); G.fx.pillar(f.x, f.y, 16, 120, 'gold', .4); G.fx.ring(f.x, f.y, 'gold', 6, 92, .3); G.fx.ring(f.x, f.y, 'gold', 6, 56); for (const s of [-1, 1]) G.fx.smoke(f.x + s * 40, f.y, 8, '#e8d8b4', { w: 30, vx: s * 240 }); G.fx.burst(f.x, f.y - 30, 20, 'gold', 120, { up: 70, w: 30, h: 50 }); G.strikeAt(f, f.x - 76, f.x + 76, f.y, 28, 0, 90, { dmg: 26, kb: 860, shove: 880, stun: .46, stop: .08, out: f.x }); }]],
      under(f, G, g, t) { if (!(f.ward > 0)) return; const a = clamp(f.ward * 5); g.globalAlpha = .8 * a; ellRing(g, f.x, scr(f, 46), 40, 54, '#ffe07a', 2, 14, G.t * 2); g.globalAlpha = .4 * a; ellRing(g, f.x, scr(f, 46), 35, 48, '#fffdea', 1); g.globalAlpha = 1; },
    },
  },
};
