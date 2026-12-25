/* Cenários de fundo, desenhados uma única vez e guardados. */
(function (SR) {
  'use strict';
  const { Surface, makeCanvas } = SR.gfx;
  const cache = {};
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function stars(g, w, h, n, x) { for (let i = 0; i < n; i++) g.rect((x || 0) + rnd() * w, rnd() * h, 1, 1, rnd() < .3 ? 'white' : rnd() < .5 ? 'cyan' : 'sky'); }

  /* Silhueta de cidade, repetível na horizontal */
  function skyline(g, base, w, tall, body, lit, x0) {
    let x = x0 || 0;
    const end = x + w;
    while (x < end) {
      const bw = Math.min(end - x, 12 + Math.floor(rnd() * 22)), bh = 8 + Math.floor(rnd() * tall);
      g.rect(x, base - bh, bw, bh, body);
      if (rnd() < .35 && bw > 10) { g.rect(x + bw / 2, base - bh - 6, 1, 6, body); g.rect(x + bw / 2, base - bh - 7, 1, 1, 'red'); }
      for (let wy = base - bh + 3; wy < base - 3; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (rnd() < .35) g.rect(wx, wy, 2, 2, lit);
      x += bw;
    }
  }

  function palm(g, x, base, h, c) {
    for (let i = 0; i < h; i++) g.rect(x + Math.sin(i / h * 1.6) * 5, base - i, 2, 1, c);
    const tx = x + 5, ty = base - h;
    for (const [dx, dy] of [[-13, 3], [-11, -5], [-3, -9], [6, -8], [13, -3], [13, 5]]) {
      g.line(tx, ty, tx + dx * .6, ty + dy - 2, c); g.line(tx + dx * .6, ty + dy - 2, tx + dx, ty + dy + 4, c); g.line(tx, ty + 1, tx + dx * .6, ty + dy - 1, c);
    }
  }

  /* Cada cenário é composto para 320 e centralizado; L é a borda esquerda e
     W a largura visíveis, para o fundo preencher telas largas. */
  const SCENES = {
    title(g, L, W) {
      g.gradient(L, 0, W, 132, ['navy', 'night', 'purple', 'magenta', 'orange', 'amber']);
      stars(g, W, 50, 80, L);
      for (let y = 0; y < 60; y++) {                                     // sol fatiado
        const w = Math.sqrt(3600 - (60 - y) * (60 - y));
        if (y < 28 || y % 7 > (y - 20) / 12) g.rect(160 - w, 72 + y, w * 2, 1, y < 22 ? 'yellow' : y < 42 ? 'amber' : 'orange');
      }
      g.poly([[L, 132], [L, 118], [0, 112], [34, 100], [70, 116], [104, 104], [140, 122], [170, 132]], 'purple');
      g.poly([[150, 132], [196, 118], [232, 102], [262, 114], [296, 96], [320, 108], [L + W, 120], [L + W, 132]], 'purple');
      skyline(g, 132, W, 14, 'navy', 'amber', L);
      palm(g, L + 18, 134, 52, 'black'); palm(g, L + W - 28, 134, 60, 'black'); palm(g, 266, 134, 36, 'black');
      g.gradient(L, 132, W, 68, ['char', 'black', 'black']);
      g.rect(L, 132, W, 1, 'orange'); g.rect(L, 134, W, 1, 'dgray');
      for (let x = L - 10; x < L + W; x += 44) g.rect(x, 163, 24, 2, 'amber');
    },

    garage(g, L, W) {
      g.rect(L, 24, W, 84, 'brown');
      for (let y = 24; y < 108; y += 6) {
        g.rect(L, y, W, 1, 'dbrown');
        for (let x = (y / 6 & 1) * 7 - 154; x < 474; x += 14) g.rect(x, y, 1, 6, 'dbrown');
      }
      for (let i = 0; i < 190; i++) { const r = Math.floor(rnd() * 14); g.rect(Math.floor(rnd() * 44 - 11) * 14 + (r & 1) * 7 + 1, 24 + r * 6 + 1, 12, 5, rnd() < .5 ? '#6c3c1c' : '#8c5428'); }
      g.shade(L, 24, W, 10);
      // janela
      g.rect(20, 36, 50, 38, 'black'); g.gradient(22, 38, 46, 34, ['navy', 'night', 'purple']);
      stars(g, 1, 1, 0); for (let i = 0; i < 12; i++) g.rect(23 + rnd() * 43, 39 + rnd() * 20, 1, 1, 'white');
      g.circle(56, 47, 4, 'cream'); g.circle(58, 46, 3, 'night');
      g.rect(44, 38, 2, 34, 'black'); g.rect(22, 54, 46, 2, 'black'); g.rect(17, 74, 56, 4, 'tan');
      // calendário
      g.rect(84, 38, 24, 30, 'cream'); g.rect(84, 38, 24, 8, 'red');
      // painel de ferramentas
      g.rect(122, 34, 86, 40, 'tan'); g.box(122, 34, 86, 40, 'dbrown');
      for (let y = 38; y < 72; y += 4) for (let x = 126; x < 206; x += 4) g.rect(x, y, 1, 1, 'brown');
      for (let i = 0; i < 5; i++) { g.rect(130 + i * 8, 42, 2, 14 + i * 3, 'lgray'); g.rect(128 + i * 8, 40, 6, 4, 'lgray'); g.rect(130 + i * 8, 40, 2, 2, 'tan'); }
      g.rect(174, 42, 4, 24, 'brown'); g.rect(170, 40, 12, 6, 'gray');
      g.rect(188, 42, 3, 16, 'lgray'); g.rect(187, 56, 5, 12, 'red'); g.rect(197, 42, 3, 14, 'lgray'); g.rect(196, 54, 5, 12, 'blue');
      // prateleira com latas e pneus
      g.rect(222, 54, 86, 3, 'tan'); g.rect(222, 57, 86, 1, 'dbrown');
      [['red', 226], ['yellow', 238], ['blue', 250], ['green', 262]].forEach(([c, x]) => { g.rect(x, 42, 9, 12, c); g.rect(x, 45, 9, 4, 'cream'); g.rect(x, 42, 9, 1, 'lgray'); });
      g.rect(278, 38, 26, 16, 'dgray'); g.rect(280, 40, 14, 12, 'dbrown'); g.rect(297, 41, 4, 4, 'amber'); g.rect(297, 47, 4, 2, 'lgray');
      for (const [x, y] of [[296, 97], [296, 84], [308, 97]]) { g.circle(x, y, 9, 'black'); g.circle(x, y, 7, 'char'); g.circle(x, y, 3, 'brown'); }
      // bancada
      g.rect(0, 84, 58, 4, 'tan'); g.rect(4, 88, 4, 22, 'dbrown'); g.rect(48, 88, 4, 22, 'dbrown'); g.rect(12, 76, 16, 8, 'red'); g.rect(17, 74, 6, 2, 'lgray'); g.rect(36, 78, 7, 6, 'gray');
      // piso
      g.gradient(L, 108, W, 42, ['gray', 'dgray', 'dgray']);
      for (let i = -16; i <= 16; i++) g.line(160 + i * 26, 108, 160 + i * 62, 150, 'char');
      for (const y of [114, 124, 138]) g.rect(L, y, W, 1, 'char');
      g.rect(L, 107, W, 1, 'black');
      // só aparecem em telas largas: cartaz à esquerda, bomba de gasolina à direita
      g.rect(-48, 36, 38, 48, 'cream'); g.box(-48, 36, 38, 48, 'black'); g.rect(-45, 39, 32, 22, 'sky'); g.circle(-29, 50, 7, 'yellow'); g.rect(-45, 55, 32, 6, 'char');
      g.text('CORRA', -29, 64, 'red', { align: 'center' }); g.text('1951', -29, 74, 'dbrown', { align: 'center' });
      g.rect(334, 56, 26, 58, 'black'); g.rect(335, 57, 24, 56, 'red'); g.rect(339, 62, 16, 14, 'cream'); g.text('88', 347, 65, 'black', { align: 'center' }); g.rect(337, 96, 20, 2, 'dred'); g.circle(347, 50, 8, 'cream'); g.circle(347, 50, 5, 'red'); g.line(360, 70, 366, 90, 'black'); g.line(366, 90, 360, 104, 'black');
      // luminária
      g.rect(159, 24, 1, 5, 'black'); g.poly([[146, 34], [154, 28], [166, 28], [174, 34]], 'dgreen'); g.rect(150, 34, 20, 2, 'yellow');
    },

    drivein(g, L, W) {
      g.gradient(L, 24, W, 86, ['black', 'navy', 'night', 'purple']);
      stars(g, W, 70, 90, L);
      palm(g, -34, 108, 46, 'black'); palm(g, -62, 108, 34, 'black'); palm(g, 340, 108, 50, 'black'); palm(g, 368, 108, 36, 'black');
      // tela de cinema ao fundo
      g.rect(8, 44, 74, 42, 'black'); g.gradient(11, 47, 68, 36, ['lgray', 'gray', 'dgray']);
      g.poly([[24, 83], [30, 66], [42, 60], [50, 66], [52, 83]], 'char'); g.circle(41, 58, 6, 'char'); g.rect(33, 52, 17, 2, 'black'); g.rect(37, 47, 9, 5, 'black');
      g.rect(14, 86, 3, 20, 'black'); g.rect(74, 86, 3, 20, 'black');
      // lanchonete
      g.rect(118, 66, 150, 42, 'cream'); g.rect(118, 92, 150, 16, 'teal');
      for (let x = 118; x < 268; x += 8) for (let r = 0; r < 2; r++) g.rect(x + r * 4, 88 + r * 2, 4, 2, 'black');
      g.rect(108, 60, 170, 6, 'red'); g.rect(108, 60, 170, 1, 'pink'); g.rect(108, 65, 170, 1, 'dred');
      for (let i = 0; i < 5; i++) {
        const x = 124 + i * 23;
        g.rect(x, 70, 19, 16, 'black'); g.gradient(x + 1, 71, 17, 14, ['yellow', 'amber', 'orange']);
        if (i % 2 === 0) { g.circle(x + 9, 78, 2, 'dbrown'); g.rect(x + 6, 80, 7, 5, 'dbrown'); }
      }
      g.rect(243, 70, 16, 38, 'black'); g.rect(245, 72, 12, 36, 'amber'); g.rect(254, 90, 2, 3, 'dbrown');
      // totem
      g.rect(290, 48, 3, 60, 'gray'); g.rect(304, 48, 3, 60, 'gray');
      g.poly([[284, 30], [314, 30], [318, 42], [314, 54], [284, 54], [280, 42]], 'dred'); g.text('BIG', 299, 33, 'yellow', { align: 'center' }); g.text('LU', 299, 43, 'yellow', { align: 'center' });
      // pátio
      g.gradient(L, 108, W, 44, ['dgray', 'char', 'char']);
      g.rect(L, 108, W, 1, 'lgray');
      for (let i = 0; i < 4; i++) { const x = L + i * (W - 8) / 3; g.poly([[x + 4, 122], [x + 6, 122], [x - 2, 152], [x - 5, 152]], 'cream'); }
      for (let i = 0; i < 9; i++) g.rect(L + rnd() * W, 124 + rnd() * 26, 5, 1, 'black');
    },

    map(g, L, W) {
      g.rect(L, 24, W, 176, 'dgreen');
      for (let i = 0; i < 900; i++) g.rect(L + rnd() * W, 24 + rnd() * 176, 2, 1, rnd() < .5 ? 'green' : '#164c30');
      const road = (x, y, w, h) => { g.rect(x - 2, y - 2, w + 4, h + 4, 'tan'); };
      const tar = (x, y, w, h) => { g.rect(x, y, w, h, 'dgray'); };
      const R = [[L, 104, W, 14], [56, 72, 12, 40], [156, 72, 12, 40], [256, 72, 12, 40], [96, 110, 12, 36], [216, 110, 12, 36]];
      R.forEach(r => road(...r)); R.forEach(r => tar(...r));
      for (let x = L + 4; x < L + W; x += 14) g.rect(x, 110, 7, 1, 'yellow');
      // riacho
      g.poly([[300, 24], [L + W, 24], [L + W, 92], [320, 70], [308, 58]], 'blue'); g.line(304, 34, 318, 60, 'sky');
      for (let i = 0; i < 44; i++) {
        const x = L + 6 + rnd() * (W - 15), y = 32 + rnd() * 150;
        if ((y > 60 && y < 160) || (x > 296 && y < 98) || (y < 74 && [62, 162, 262].some(c => Math.abs(x - c) < 46)) || (y > 124 && [102, 222].some(c => Math.abs(x - c) < 62))) continue;
        g.circle(x + 1, y + 2, 4, 'black'); g.circle(x, y, 4, 'dgreen'); g.circle(x - 1, y - 1, 2, 'green');
      }
      const house = (x, y, w, h, roof, dark, wall) => {
        g.shade(x + 3, y + 5, w, h); g.poly([[x, y + h * .55], [x + w * .12, y], [x + w * .88, y], [x + w, y + h * .55]], roof);
        for (let i = 4; i < h * .55; i += 4) g.rect(x + 3, y + i, w - 6, 1, dark);
        g.rect(x + 2, y + h * .55, w - 4, h * .45, wall); g.rect(x + 2, y + h * .55, w - 4, 1, 'black');
      };
      house(40, 40, 44, 32, 'red', 'dred', 'cream'); g.rect(46, 60, 20, 12, 'brown'); g.rect(46, 63, 20, 1, 'dbrown'); g.rect(46, 67, 20, 1, 'dbrown'); g.rect(72, 61, 7, 6, 'night');
      house(136, 38, 52, 34, 'amber', 'orange', 'cream'); g.rect(142, 59, 40, 7, 'cyan'); g.rect(140, 57, 44, 2, 'red'); g.circle(162, 40, 5, 'yellow'); g.circle(162, 40, 3, 'red');
      house(236, 40, 52, 32, 'lgray', 'gray', 'gray'); g.rect(241, 60, 18, 12, 'black'); g.rect(263, 60, 18, 12, 'black');
      // pista
      g.rect(34, 148, 136, 20, 'tan'); g.rect(36, 150, 132, 16, 'char'); g.rect(36, 157, 132, 1, 'white');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) g.rect(156 + j * 2, 150 + i * 2, 2, 2, (i + j) & 1 ? 'white' : 'black');
      for (let i = 0; i < 40; i++) g.rect(40 + i * 3, 142 + (i % 2) * 2, 2, 2, ['red', 'yellow', 'cyan', 'white'][i % 4]);
      // usados
      g.rect(186, 146, 74, 24, 'gray'); g.box(186, 146, 74, 24, 'white');
      ['red', 'blue', 'yellow', 'white', 'green'].forEach((c, i) => { g.rect(192 + i * 13, 156, 8, 11, c); g.rect(193 + i * 13, 159, 6, 5, 'night'); });
      for (let i = 0; i < 18; i++) g.rect(188 + i * 4, 148 + (i % 2), 3, 2, i % 2 ? 'red' : 'yellow');
    },

    /* camadas da pista: tiles repetíveis */
    raceSky(g) { g.gradient(0, 0, 620, 60, ['black', 'navy', 'night', 'purple', 'magenta']); stars(g, 620, 34, 95); g.circle(262, 14, 7, 'cream'); g.circle(259, 12, 2, 'tan'); g.circle(264, 17, 1, 'tan'); },
    raceCity(g) { skyline(g, 22, 320, 12, 'navy', 'amber'); },
    raceStands(g) {
      g.rect(0, 6, 250, 24, 'char');
      for (let r = 0; r < 4; r++) {
        g.rect(0, 11 + r * 5, 250, 1, 'dgray');
        for (let x = 2; x < 248; x += 4) if (rnd() < .8) {
          g.rect(x, 7 + r * 5, 2, 2, ['skin1', 'skin2', 'skin3'][Math.floor(rnd() * 3)]);
          g.rect(x - (rnd() < .3 ? 1 : 0), 9 + r * 5, 3, 2, ['red', 'yellow', 'sky', 'white', 'green', 'pink'][Math.floor(rnd() * 6)]);
        }
      }
      g.rect(0, 0, 250, 3, 'red'); g.rect(0, 3, 250, 1, 'dred');
      for (let x = 0; x < 250; x += 31) g.rect(x, 3, 1, 27, 'gray');
      for (const x of [262, 306]) { g.rect(x, 2, 2, 28, 'gray'); g.rect(x - 4, 0, 10, 4, 'lgray'); g.rect(x - 3, 1, 8, 2, 'yellow'); }
      g.rect(268, 12, 34, 14, 'cream'); g.box(268, 12, 34, 14, 'black'); g.text('ÓLEO', 285, 17, 'red', { align: 'center' });
    }
  };

  SR.scenes = {
    get(name, w, h) {
      const W = SR.view.w, key = w ? name : name + W;
      if (!cache[key]) {
        seed = 7 + name.length * 131;
        const g = new Surface(makeCanvas(w || W, h || 200)), ox = w ? 0 : W - 320 >> 1;
        g.ctx.translate(ox, 0);
        SCENES[name](g, -ox, W);
        cache[key] = g.canvas;
      }
      return cache[key];
    }
  };
})(window.SR = window.SR || {});
