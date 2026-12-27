/* Vale Cromado visto de cima, de dia: uma avenida e cinco lugares ligados a ela.
   Tudo na base de 320 de largura; o que sobra dos lados vira bairro. */
(function (SR) {
  'use strict';
  const ROAD = { y0: 98, y1: 120, mid: 109 };
  const GRASS = '#2c7c40', GRASS2 = '#348a48', GRASS3 = '#246a38', SHADE = 'rgba(8,10,28,.38)', WALK = '#a8a498', WALK2 = '#8c8880', TAR = '#484854', TAR2 = '#3e3e4a';

  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];

  /* Carro visto de cima. dir: 0 direita, 1 baixo, 2 esquerda, 3 cima */
  function car(g, cx, cy, dir, color) {
    const c = SR.gfx.PAINT[color];
    cx = Math.round(cx); cy = Math.round(cy);
    // k ao longo do carro (frente positiva), s de lado
    const r = (k, s, l, w, col) => {
      if (dir === 0) g.rect(cx + k, cy + s, l, w, col); else if (dir === 2) g.rect(cx - k - l, cy + s, l, w, col);
      else if (dir === 1) g.rect(cx + s, cy + k, w, l, col); else g.rect(cx + s, cy - k - l, w, l, col);
    };
    g.rect(cx + (dir % 2 ? -4 : -8), cy + (dir % 2 ? -8 : -4) + 2, dir % 2 ? 11 : 19, dir % 2 ? 19 : 11, SHADE);
    r(-7, -5, 4, 10, 'black'); r(4, -5, 4, 10, 'black');
    r(-10, -4, 20, 8, c[3]); r(-9, -4, 18, 7, c[2]); r(-9, -3, 18, 4, c[1]);
    r(3, -4, 2, 8, 'night'); r(4, -3, 1, 6, 'sky');
    r(-6, -4, 2, 8, 'night');
    r(-4, -4, 7, 8, c[3]); r(-4, -3, 7, 6, c[1]); r(-3, -2, 5, 2, c[0]);
    r(9, -4, 1, 2, 'yellow'); r(9, 2, 1, 2, 'yellow'); r(-10, -4, 1, 2, 'red'); r(-10, 2, 1, 2, 'red');
  }

  function paint(g, L, W) {
    seed = 5;
    const E = L + W;
    const tree = (x, y, r) => {
      g.circle(x + 3, y + 4, r, '#1c5430'); g.circle(x, y, r, '#164c2c'); g.circle(x - 1, y - 1, r - 1, 'dgreen'); g.circle(x - 2, y - 2, Math.max(1, r - 3), 'green');
      g.rect(x - 3, y - 3, 2, 1, 'lime'); g.rect(x, y + 1, 1, 1, 'green'); g.rect(x + 2, y - 2, 1, 1, 'green');
    };
    const bush = (x, y) => { g.rect(x, y + 1, 5, 4, '#164c2c'); g.rect(x, y, 4, 4, 'green'); g.rect(x + 1, y, 1, 1, 'lime'); };
    const flowers = (x, y, n) => { for (let i = 0; i < n; i++) g.rect(x + i * 3, y + (i % 2), 2, 2, ['pink', 'yellow', 'white'][i % 3]); };
    const cast = (x, y, w, h, d) => { g.rect(x + d, y + h, w, d, SHADE); g.rect(x + w, y + d, d, h - d, SHADE); };
    /* telhado de quatro águas, luz vindo de cima à esquerda */
    const hip = (x, y, w, h, [a, b, c, d]) => {
      cast(x, y, w, h, 5);
      const m = h / 2, i = Math.min(m, w / 2 - 2);
      g.rect(x - 1, y - 1, w + 2, h + 2, 'black');
      g.rect(x, y, w, h, b);
      g.poly([[x, y], [x + w, y], [x + w - i, y + m], [x + i, y + m]], a);
      g.poly([[x, y + h], [x + w, y + h], [x + w - i, y + m], [x + i, y + m]], c);
      g.poly([[x + w, y], [x + w, y + h], [x + w - i, y + m]], d);
      for (let k = 3; k < m; k += 3) { g.rect(x + k, y + k, w - 2 * k, 1, b); g.rect(x + k, y + h - k - 1, w - 2 * k, 1, d); }
      g.rect(x + i, y + m - 1, w - 2 * i, 1, 'cream');
      g.rect(x, y + h - 1, w, 1, 'black');
    };
    const RED = ['#e05040', 'red', '#a82028', 'dred'], BLU = ['#6098d8', '#4478c0', 'blue', 'night'], GRN = ['#38a098', '#2c8c88', 'teal', '#14484c'], BRN = ['tan', '#a87040', 'brown', 'dbrown'], PRP = ['#8c58b8', '#7440a0', 'purple', '#341850'];
    const flat = (x, y, w, h, top, rim, d) => { cast(x, y, w, h, d || 6); g.rect(x - 1, y - 1, w + 2, h + 2, 'black'); g.rect(x, y, w, h, rim); g.rect(x + 2, y + 2, w - 4, h - 4, top); g.rect(x + 2, y + 2, w - 4, 1, SHADE); g.rect(x + 2, y + 3, 1, h - 5, SHADE); };
    const fan = (x, y) => { g.rect(x + 1, y + 2, 10, 9, SHADE); g.rect(x, y, 9, 9, 'gray'); g.box(x, y, 9, 9, 'lgray'); g.circle(x + 4, y + 4, 3, 'char'); g.rect(x + 2, y + 4, 5, 1, 'lgray'); g.rect(x + 4, y + 2, 1, 5, 'lgray'); };
    const pave = (x, y, w, h, c) => { g.rect(x - 2, y - 2, w + 4, h + 4, WALK); g.box(x - 2, y - 2, w + 4, h + 4, WALK2); g.rect(x, y, w, h, c || TAR); };
    const fence = (x, y, w) => { g.rect(x, y + 2, w, 1, SHADE); g.rect(x, y, w, 1, 'white'); for (let i = 0; i < w; i += 4) g.rect(x + i, y - 1, 1, 3, 'white'); };
    /* cavalete zebrado: lugar ainda fechado */
    const barrier = (x, y, w) => { g.rect(x + 1, y + 4, w, 3, SHADE); g.rect(x, y, w, 4, 'yellow'); for (let i = 0; i < w; i += 6) g.poly([[x + i, y + 4], [x + i + 3, y + 4], [x + i + 5, y], [x + i + 2, y]], 'black'); };
    const umbrella = (x, y, c) => { g.circle(x + 2, y + 3, 5, SHADE); g.circle(x, y, 5, 'white'); g.poly([[x, y], [x - 5, y - 2], [x - 2, y - 5]], c); g.poly([[x, y], [x + 2, y - 5], [x + 5, y - 2]], c); g.poly([[x, y], [x + 5, y + 2], [x + 2, y + 5]], c); g.poly([[x, y], [x - 2, y + 5], [x - 5, y + 2]], c); g.rect(x, y, 1, 1, 'black'); };

    /* gramado em faixas, como campo cortado */
    g.rect(L, 24, W, 176, GRASS);
    for (let i = 0; i < W * 1.6; i++) g.rect(L + rnd() * W, 24 + rnd() * 164, 2, 1, rnd() < .5 ? GRASS2 : GRASS3);

    /* bairro dos lados, só em tela larga */
    const cross = x => { g.rect(x - 11, 24, 22, 176, WALK); g.rect(x - 8, 24, 16, 176, TAR); for (let y = 28; y < 200; y += 12) if (y < 84 || y > 124) g.rect(x, y, 1, 6, 'yellow'); };
    const home = (x, y, up) => {
      const c = pick([RED, BLU, GRN, BRN, PRP]), w = 32 + Math.floor(rnd() * 6), h = 22, hy = up ? y + 8 : y + 24;
      g.rect(x + w - 11, up ? hy + h : y, 9, up ? y + 66 - hy - h : hy - y, WALK);
      hip(x, hy, w, h, c); g.rect(x + 6, hy + 5, 4, 5, 'brown'); g.rect(x + 7, hy + 6, 2, 3, 'black');
      tree(x + w + 9, up ? y + 14 : y + 46, 6); bush(x + 2, up ? hy + h + 4 : hy - 7); bush(x + 9, up ? hy + h + 4 : hy - 7);
      if (rnd() < .5) car(g, x + w - 7, up ? y + 52 : y + 11, up ? 1 : 3, pick(['blue', 'red', 'yellow', 'teal', 'white']));
    };
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -10 : 330;
      if (s < 0 ? L < -4 : E > 324) cross(x0);
      for (let k = 0; k < 3; k++) { const x = s < 0 ? x0 - 58 - k * 52 : x0 + 16 + k * 52; if (x > E || x < L - 60) continue; home(x, 28, true); home(x, 122, false); }
    }

    /* avenida */
    g.rect(L, ROAD.y0 - 4, W, ROAD.y1 - ROAD.y0 + 8, WALK);
    for (let x = L; x < E; x += 8) { g.rect(x, ROAD.y0 - 4, 1, 3, WALK2); g.rect(x, ROAD.y1 + 1, 1, 3, WALK2); }
    g.rect(L, ROAD.y0 - 1, W, 1, 'lgray'); g.rect(L, ROAD.y1, W, 1, 'lgray');
    g.rect(L, ROAD.y0, W, ROAD.y1 - ROAD.y0, TAR);
    for (let i = 0; i < W / 3; i++) g.rect(L + rnd() * W, ROAD.y0 + rnd() * 21, 2, 1, TAR2);
    for (let x = L + 2; x < E; x += 14) g.rect(x, ROAD.mid, 8, 1, 'yellow');
    for (const x of [-10, 330]) if (x > L && x < E) { g.rect(x - 8, 92, 16, 34, TAR); for (const y of [92, 122]) for (let i = 0; i < 4; i++) g.rect(x - 7 + i * 4, y, 2, 4, 'white'); }
    const drive = (x, up, c) => { g.rect(x - 9, up ? 80 : 119, 18, up ? 19 : 14, WALK); g.rect(x - 7, up ? 80 : 119, 14, up ? 19 : 14, c || TAR); };

    /* ---------- garagem ---------- */
    drive(66, true, '#b8b4a8'); g.rect(57, 74, 18, 20, '#b8b4a8'); g.rect(57, 80, 18, 1, WALK2); g.rect(57, 87, 18, 1, WALK2);
    hip(16, 47, 44, 28, RED); hip(56, 52, 22, 22, RED); g.rect(24, 51, 5, 6, 'brown'); g.rect(25, 52, 3, 4, 'black'); g.rect(58, 75, 16, 1, 'dbrown');
    g.rect(35, 76, 6, 18, WALK); for (let y = 78; y < 94; y += 4) g.rect(35, y, 6, 1, WALK2);
    fence(6, 90, 29); fence(42, 90, 14); fence(77, 90, 18); flowers(17, 78, 5); bush(44, 78); bush(50, 78);
    tree(9, 38, 6); tree(88, 60, 8); tree(8, 80, 5); tree(90, 79, 5);

    /* ---------- drive-in ---------- */
    drive(160, true); pave(108, 46, 104, 44); g.rect(153, 88, 14, 12, TAR);
    for (let k = 0; k < 5; k++) { g.rect(111 + k * 13, 73, 1, 15, 'white'); } for (let k = 0; k < 4; k++) g.rect(172 + k * 12, 73, 1, 15, 'white');
    flat(118, 46, 62, 21, 'cream', 'red', 5); for (let k = 0; k < 15; k++) { g.rect(118 + k * 4, 67, 2, 3, 'red'); g.rect(120 + k * 4, 67, 2, 3, 'white'); }
    g.rect(122, 50, 41, 13, 'dred'); g.box(122, 50, 41, 13, 'yellow'); g.text('BIG LU', 143, 53, 'yellow', { align: 'center' }); fan(167, 52);
    umbrella(190, 52, 'red'); umbrella(203, 52, 'blue'); umbrella(196, 64, 'red');
    car(g, 118, 80, 3, 'red'); car(g, 131, 80, 3, 'yellow'); car(g, 179, 80, 3, 'teal'); car(g, 203, 80, 3, 'pink');

    /* ---------- oficina ---------- */
    drive(262, true); pave(224, 46, 86, 44, '#5c5c64'); g.rect(255, 88, 14, 12, TAR);
    flat(230, 47, 58, 25, '#8c98a8', 'blue', 6); for (let k = 0; k < 3; k++) { g.rect(236 + k * 13, 52, 9, 13, 'night'); g.rect(237 + k * 13, 53, 7, 5, 'sky'); g.rect(237 + k * 13, 53, 3, 3, 'cyan'); } fan(275, 54);
    for (const [x, y] of [[296, 51], [303, 51], [299, 57], [304, 62]]) { g.circle(x + 1, y + 2, 3, SHADE); g.circle(x, y, 3, 'black'); g.circle(x, y, 1, 'gray'); }
    for (const [x, y] of [[240, 82], [284, 80]]) { g.rect(x, y, 6, 2, 'char'); g.rect(x + 1, y - 1, 3, 4, 'char'); }
    car(g, 298, 79, 0, 'gray'); barrier(251, 87, 22);

    /* ---------- pista ---------- */
    drive(102, false); g.rect(10, 130, 188, 9, WALK);
    const stand = (y, n) => { cast(18, y, 164, 9, 3); g.rect(17, y - 1, 166, 11, 'black'); for (let r = 0; r < 3; r++) { g.rect(18, y + r * 3, 164, 3, r % 2 ? '#686874' : 'gray'); for (let x = 20; x < 180; x += 3) if (rnd() < n) { g.rect(x, y + r * 3, 2, 2, pick(['red', 'yellow', 'white', 'sky', 'pink', 'orange', 'lime'])); g.rect(x, y + r * 3, 1, 1, pick(['skin1', 'skin2', 'skin3', 'dbrown'])); } } for (const x of [71, 126]) g.rect(x, y, 2, 9, 'lgray'); };
    g.rect(95, 119, 14, 24, TAR);
    g.rect(8, 142, 192, 25, WALK); g.rect(10, 144, 188, 21, 'char'); g.rect(10, 154, 188, 1, 'yellow'); g.rect(10, 144, 188, 1, 'white'); g.rect(10, 164, 188, 1, 'white');
    for (const y of [147, 151, 157, 161]) g.rect(38, y, 40, 1, 'black');
    g.rect(37, 145, 2, 19, 'white');
    for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) g.rect(176 + j * 2, 145 + i * 2, 2, 2, (i + j) & 1 ? 'white' : 'black');
    stand(130, .85); g.rect(94, 129, 16, 14, WALK); g.rect(95, 129, 14, 14, TAR);
    car(g, 27, 149, 0, 'orange'); car(g, 27, 160, 0, 'blue');
    g.rect(43, 154, 5, 2, 'black'); g.rect(44, 154, 1, 1, 'red'); g.rect(46, 154, 1, 1, 'lime');

    /* ---------- usados ---------- */
    drive(262, false); pave(214, 128, 96, 42, '#74747e'); g.rect(255, 119, 14, 12, TAR);
    hip(218, 130, 26, 15, GRN);
    ['yellow', 'red', 'blue'].forEach((c, i) => car(g, 278 + i * 13, 138, 1, c));
    for (let k = 0; k < 4; k++) g.rect(271 + k * 13, 128, 1, 19, 'white');
    ['green', 'pink', 'white', 'purple', 'orange', 'teal'].forEach((c, i) => car(g, 224 + i * 15, 160, 3, c));
    for (let k = 0; k < 32; k++) { const y = 148 + Math.round(Math.sin((k % 16) / 16 * Math.PI) * 2); g.rect(214 + k * 3, y, 3, 1, 'white'); if (k % 2) g.rect(214 + k * 3, y + 1, 2, 2, ['red', 'yellow', 'cyan'][k % 3]); }
    barrier(251, 125, 22);

    tree(205, 178, 6); tree(6, 178, 6); tree(20, 180, 5); tree(312, 179, 6); tree(216, 32, 6); tree(103, 36, 5); tree(207, 132, 4);
  }

  SR.town = { paint, car, ROAD };
})(window.SR = window.SR || {});
