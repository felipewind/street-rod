/* Vale Cromado à noite, em perspectiva isométrica 2:1.
   u cresce para a direita e para baixo, v para a esquerda e para baixo, z para
   cima. Cada quarteirão mede PITCH e o central é o drive-in. */
(function (SR) {
  'use strict';
  const CX = 160, CY = 109, PITCH = 112, HALF = 45;
  const P = (u, v, z) => [CX + u - v, CY + (u + v) / 2 - (z || 0)];

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];

  function paint(g, L, W) {
    seed = 11;
    const quad = (u0, v0, u1, v1, z, c) => g.poly([P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)], c);
    /* parede voltada para a esquerda (v fixo) ou para a direita (u fixo) */
    const wallL = (v, u0, u1, z0, z1, c) => g.poly([P(u0, v, z0), P(u1, v, z0), P(u1, v, z1), P(u0, v, z1)], c);
    const wallR = (u, v0, v1, z0, z1, c) => g.poly([P(u, v0, z0), P(u, v1, z0), P(u, v1, z1), P(u, v0, z1)], c);
    const edge = (a, b, c) => { const p = P(...a), q = P(...b); g.line(p[0], p[1], q[0], q[1], c); };
    const box = (u0, v0, u1, v1, z0, z1, top, left, right) => {
      wallL(v1, u0, u1, z0, z1, left); wallR(u1, v0, v1, z0, z1, right); quad(u0, v0, u1, v1, z1, top);
      edge([u0, v1, z1], [u1, v1, z1], 'black'); edge([u1, v0, z1], [u1, v1, z1], 'black');
    };
    /* só o pontilhado sobre um losango: luz de poste, sombra */
    const glow = (u, v, r, c) => {
      const [x, y] = P(u, v);
      for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) * 2; for (let i = -Math.round(w); i <= w; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; const f = Math.hypot(i / 2, j) / r; if (f < .55 ? ((X + Y) & 1) === 0 : f < 1 && (X & 1) === 0 && (Y & 1) === 0) g.rect(X, Y, 1, 1, c); } }
    };
    const tree = (u, v, s) => { const [x, y] = P(u, v); g.rect(x - s, y, s * 2 + 2, 2, 'black'); g.rect(x, y - s, 2, s, 'dbrown'); g.circle(x, y - s - 3, s, '#0e2c24'); g.circle(x - 1, y - s - 4, s - 1, 'dgreen'); g.rect(x - s + 2, y - s - 6, 2, 1, 'green'); };
    const lamp = (u, v) => { glow(u, v, 8, '#a87830'); const [x, y] = P(u, v); g.rect(x, y - 17, 1, 17, 'gray'); g.rect(x - 2, y - 19, 5, 2, 'yellow'); };
    const car = (u, v, along, c) => {
      const t = SR.gfx.PAINT[c], a = along === 'u' ? [9, 4] : [4, 9], b = along === 'u' ? [5, 3] : [3, 5];
      box(u - a[0], v - a[1], u + a[0], v + a[1], 1, 5, t[1], t[2], t[3]); box(u - b[0], v - b[1], u + b[0], v + b[1], 5, 8, t[1], 'sky', 'night');
    };
    const windows = (u0, v0, u1, v1, z1, lit) => {
      for (let z = 5; z < z1 - 5; z += 8) {
        for (let u = u0 + 4; u < u1 - 4; u += 8) wallL(v1, u, u + 4, z, z + 4, rnd() < lit ? pick(['amber', 'yellow', 'amber', 'orange']) : 'navy');
        for (let v = v0 + 4; v < v1 - 4; v += 8) wallR(u1, v, v + 4, z, z + 4, rnd() < lit ? pick(['amber', 'yellow']) : 'black');
      }
    };
    const BRICK = [['#5c3048', '#4a2438', '#30182c'], ['#4c4c68', '#3a3a54', '#24243a'], ['#6c4838', '#54342c', '#38201e'], ['#38586c', '#284458', '#1a2c40']];
    const tower = (u, v, w, d, h) => {
      const c = pick(BRICK);
      box(u, v, u + w, v + d, 0, h, c[0], c[1], c[2]); windows(u, v, u + w, v + d, h, .5);
      if (h > 30) { box(u + 5, v + 5, u + 13, v + 13, h, h + 6, 'dgray', 'char', 'black'); }
    };
    const house = (u, v, c) => {
      const w = 26, d = 22, h = 10, r = 11, [wl, wr, rl, rr] = c;
      wallL(v + d, u, u + w, 0, h, wl); wallR(u + w, v, v + d, 0, h, wr);
      g.poly([P(u + w, v, h), P(u + w, v + d, h), P(u + w, v + d / 2, h + r)], wr);
      g.poly([P(u - 2, v + d + 2, h - 1), P(u + w + 2, v + d + 2, h - 1), P(u + w + 2, v + d / 2, h + r), P(u - 2, v + d / 2, h + r)], rl);
      g.poly([P(u - 2, v - 2, h - 1), P(u + w + 2, v - 2, h - 1), P(u + w + 2, v + d / 2, h + r), P(u - 2, v + d / 2, h + r)], rr);
      edge([u - 2, v + d / 2, h + r], [u + w + 2, v + d / 2, h + r], 'black');
      wallL(v + d, u + 4, u + 9, 3, 8, 'yellow'); wallL(v + d, u + 14, u + 19, 0, 8, 'dbrown'); wallR(u + w, v + 7, v + 13, 3, 8, 'amber');
    };
    const HOUSES = [['cream', 'tan', 'red', 'dred'], ['lgray', 'gray', 'teal', '#14484c'], ['tan', 'brown', 'purple', '#341850'], ['cream', 'tan', 'blue', 'night']];

    /* ruas primeiro, quarteirões por cima */
    g.rect(L, 24, W, 176, '#24242f');
    const span = Math.ceil(W / PITCH) + 1;
    for (let k = -span; k <= span; k++) {
      const c = (k + .5) * PITCH;
      for (let t = -span * PITCH; t < span * PITCH; t += 14) { edge([t, c, 0], [t + 6, c, 0], 'amber'); edge([c, t, 0], [c, t + 6, 0], 'amber'); }
    }
    const blocks = [];
    for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
      const [x, y] = P(i * PITCH, j * PITCH);
      if (x > L - 100 && x < L + W + 100 && y > -10 && y < 230) blocks.push([i, j]);
    }
    blocks.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0]);

    const LAND = {
      '-1,0': garage, '0,-1': shop, '0,0': diner, '0,1': strip, '1,0': lot
    };
    for (const [i, j] of blocks) {
      const u = i * PITCH, v = j * PITCH, H = HALF;
      quad(u - H, v - H, u + H, v + H, 2, 'gray'); wallL(v + H, u - H, u + H, 0, 2, 'dgray'); wallR(u + H, v - H, v + H, 0, 2, 'dgray');
      const land = LAND[i + ',' + j], kind = i + j > 1 ? 2 : i + j < -1 ? 0 : (i * 7 + j * 13 + 40) % 3;
      quad(u - H + 5, v - H + 5, u + H - 5, v + H - 5, 2, land ? 'dgray' : kind === 0 ? '#4a4a58' : '#16382c');
      lamp(u - H + 2, v + H - 2);
      if (land) land(u, v);
      else if (kind === 0) { tower(u - 38, v - 38, 32, 30, 34 + rnd() * 18); tower(u + 2, v - 36, 34, 28, 24 + rnd() * 24); tower(u - 38, v + 0, 30, 34, 22 + rnd() * 18); tower(u + 4, v + 4, 32, 30, 14 + rnd() * 16); }
      else if (kind === 1) { house(u - 36, v - 34, pick(HOUSES)); tree(u + 2, v - 26, 5); house(u + 12, v - 30, pick(HOUSES)); tree(u - 34, v + 6, 6); house(u - 26, v + 10, pick(HOUSES)); tree(u + 8, v + 8, 5); house(u + 12, v + 14, pick(HOUSES)); }
      else { // praça com lago
        for (let k = 0; k < 9; k++) tree(u - 34 + rnd() * 68, v - 34 + k * 3, 4 + rnd() * 3);
        quad(u - 20, v + 0, u + 20, v + 24, 2, 'blue'); quad(u - 14, v + 6, u + 4, v + 9, 2, 'sky');
        for (let k = 0; k < 5; k++) tree(u - 34 + k * 17, v + 35, 5);
      }
      lamp(u + H - 2, v + H - 2);
    }

    /* ---------- lugares ---------- */
    function garage(u, v) {
      quad(u - 40, v - 40, u + 40, v + 40, 2, '#16382c'); quad(u - 14, v + 12, u + 14, v + 45, 2, 'dgray');
      tree(u - 34, v - 22, 6); tree(u + 32, v - 34, 5);
      const a = u - 24, b = u + 26, c = v - 24, d = v + 12, m = (c + d) / 2;
      wallL(d, a, b, 0, 18, 'cream'); wallR(b, c, d, 0, 18, 'tan');
      g.poly([P(b, c, 18), P(b, d, 18), P(b, m, 34)], 'tan');
      g.poly([P(a - 3, d + 3, 16), P(b + 3, d + 3, 16), P(b + 3, m, 34), P(a - 3, m, 34)], 'red'); g.poly([P(a - 3, c - 3, 16), P(b + 3, c - 3, 16), P(b + 3, m, 34), P(a - 3, m, 34)], 'dred');
      for (let k = 1; k < 5; k++) edge([a - 3, d + 3 - k * 4.2, 16 + k * 3.6], [b + 3, d + 3 - k * 4.2, 16 + k * 3.6], 'dred');
      wallL(d, a + 8, b - 8, 0, 14, 'brown'); for (let z = 3; z < 14; z += 3) edge([a + 8, d, z], [b - 8, d, z], 'dbrown');
      wallR(b, c + 6, c + 14, 6, 13, 'yellow'); wallR(b, d - 14, d - 6, 0, 13, 'dbrown');
      glow(u, v + 26, 7, '#a87830'); tree(u + 34, v + 30, 6);
    }
    function shop(u, v) {
      const a = u - 32, b = u + 32, c = v - 30, d = v + 14;
      box(a, c, b, d, 0, 24, 'gray', 'lgray', 'dgray'); wallL(d, a, b, 19, 24, 'blue'); wallR(b, c, d, 19, 24, 'night');
      for (let k = 0; k < 2; k++) { wallL(d, a + 5 + k * 28, a + 27 + k * 28, 0, 16, 'black'); wallL(d, a + 7 + k * 28, a + 25 + k * 28, 1, 14, k ? 'amber' : 'orange'); }
      wallR(b, c + 8, c + 18, 6, 14, 'cyan'); wallR(b, d - 14, d - 6, 0, 14, 'char');
      box(a + 8, c + 8, a + 22, c + 20, 24, 30, 'dgray', 'char', 'black');
      car(u + 18, v + 30, 'u', 'gray'); for (let k = 0; k < 3; k++) { const [x, y] = P(u - 30 + k * 6, v + 30 + k); g.circle(x, y - 2, 3, 'black'); g.rect(x, y - 2, 1, 1, 'gray'); }
    }
    function diner(u, v) {
      quad(u - 40, v - 40, u + 40, v + 40, 2, 'char');
      for (let k = 0; k < 6; k++) edge([u - 36 + k * 14, v + 22, 2], [u - 36 + k * 14, v + 40, 2], 'cream');
      // tela do cinema
      const s = v - 38; wallL(s, u - 34, u - 32, 0, 12, 'black'); wallL(s, u + 12, u + 14, 0, 12, 'black');
      wallL(s, u - 38, u + 20, 10, 42, 'black'); wallL(s, u - 36, u + 18, 12, 40, 'lgray'); wallL(s, u - 36, u + 18, 12, 24, 'gray'); wallL(s, u - 16, u - 4, 12, 30, 'char'); wallL(s, u - 13, u - 7, 30, 36, 'char');
      const a = u - 30, b = u + 30, c = v - 18, d = v + 12;
      box(a, c, b, d, 0, 17, 'cream', 'cream', 'tan'); wallL(d, a, b, 0, 6, 'teal'); wallR(b, c, d, 0, 6, '#14484c');
      for (let k = 0; k < 5; k++) wallL(d, a + 3 + k * 9, a + 10 + k * 9, 7, 13, k % 2 ? 'yellow' : 'amber');
      wallL(d, a + 49, a + 56, 0, 13, 'orange'); wallR(b, c + 4, c + 12, 7, 13, 'yellow'); wallR(b, c + 16, c + 24, 7, 13, 'amber');
      box(a - 3, c - 3, b + 3, d + 3, 17, 21, 'dred', 'red', 'dred'); edge([a - 3, d + 3, 21], [b + 3, d + 3, 21], 'pink'); edge([b + 3, c - 3, 21], [b + 3, d + 3, 21], 'pink');
      glow(u, v + 20, 9, 'magenta'); car(u - 28, v + 31, 'v', 'red'); car(u - 1, v + 31, 'v', 'yellow'); car(u + 27, v + 31, 'v', 'teal');
    }
    function strip(u, v) {
      quad(u - 40, v - 40, u + 40, v + 40, 2, '#16382c');
      for (let r = 0; r < 4; r++) box(u - 34, v - 36 + r * 5, u + 30, v - 31 + r * 5, 2, 16 - r * 4, 'dgray', 'char', 'black');
      for (let r = 0; r < 4; r++) for (let k = 0; k < 15; k++) { const [x, y] = P(u - 31 + k * 4, v - 34 + r * 5, 16 - r * 4); if (rnd() < .85) { g.rect(x, y - 3, 2, 2, pick(['skin1', 'skin3', 'skin2'])); g.rect(x, y - 1, 2, 2, pick(['red', 'yellow', 'cyan', 'white', 'green'])); } }
      quad(u - 45, v - 8, u + 45, v + 24, 2, 'char'); edge([u - 45, v + 8, 2], [u + 45, v + 8, 2], 'yellow'); edge([u - 45, v - 8, 2], [u + 45, v - 8, 2], 'white'); edge([u - 45, v + 24, 2], [u + 45, v + 24, 2], 'white');
      for (let k = 0; k < 8; k++) for (let q = 0; q < 2; q++) quad(u + 30 + q * 4, v - 8 + k * 4, u + 34 + q * 4, v - 4 + k * 4, 2, (k + q) & 1 ? 'white' : 'black');
      car(u - 26, v, 'u', 'orange'); car(u - 20, v + 16, 'u', 'blue');
      for (const [x, y] of [P(u - 40, v - 12), P(u + 38, v - 12)]) { g.rect(x, y - 34, 1, 34, 'lgray'); g.rect(x - 4, y - 38, 9, 4, 'yellow'); g.rect(x - 4, y - 38, 9, 1, 'white'); }
    }
    function lot(u, v) {
      quad(u - 40, v - 40, u + 40, v + 40, 2, '#5c5c68');
      box(u - 36, v - 36, u - 6, v - 16, 0, 14, 'teal', 'cream', 'tan'); wallL(v - 16, u - 32, u - 20, 4, 11, 'yellow'); wallL(v - 16, u - 16, u - 10, 0, 11, 'dbrown'); wallR(u - 6, v - 32, v - 22, 4, 11, 'amber');
      const cs = ['white', 'red', 'blue', 'yellow', 'green', 'pink', 'orange', 'purple'];
      for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) if (r || k > 1) car(u - 30 + k * 19, v - 4 + r * 27 - (r ? 0 : 6), 'v', cs[r * 4 + k]);
      for (const w of [v - 38, v + 40]) for (let k = 0; k <= 40; k++) { const [x, y] = P(u - 40 + k * 2, w, 22 - Math.sin((k % 20) / 20 * Math.PI) * 5); g.rect(x, y, 1, 1, 'dgray'); if (k % 3 === 0) g.rect(x, y + 1, 2, 2, pick(['yellow', 'red', 'cyan', 'white'])); }
      for (const [a, b] of [[-40, 40], [0, 40], [40, 40]]) { const [x, y] = P(u + a, v + b); g.rect(x, y - 22, 1, 22, 'lgray'); }
    }
  }

  /* Anel de ruas em volta do drive-in: todo destino fica nele. */
  const R = PITCH / 2;
  SR.city = {
    paint, P, R, SIDE: PITCH * 4,
    /* distância no anel, começando no canto de cima e girando à direita */
    ring(t) {
      t = ((t % (PITCH * 4)) + PITCH * 4) % (PITCH * 4);
      const s = Math.floor(t / PITCH), k = t - s * PITCH;
      const [u, v] = [[-R + k, -R], [R, -R + k], [R - k, R], [-R, R - k]][s];
      return { u, v, along: s % 2 ? 'v' : 'u' };
    }
  };
})(window.SR = window.SR || {});
