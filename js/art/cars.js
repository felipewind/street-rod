/* Desenho dos carros. As carrocerias são descritas em centímetros
   (x: da traseira para a frente, y: do chão para cima) e rasterizadas em
   pixels no tamanho pedido, sem suavização. */
(function (SR) {
  'use strict';
  const G = SR.gfx;

  const BODIES = {
    sedan49: { len: 500, wheels: [105, 398], r: 35, white: 1, doors: [138, 232, 322], trim: 74,
      body: [[2, 32], [-2, 60], [8, 84], [48, 98], [120, 103], [330, 106], [430, 104], [474, 94], [496, 72], [498, 32]],
      cabin: [[92, 100], [140, 138], [186, 157], [282, 158], [318, 148], [352, 104]],
      glass: [[[136, 109], [160, 136], [190, 148], [226, 149], [226, 109]], [[236, 109], [236, 149], [278, 150], [306, 142], [332, 109]]] },
    pickup53: { len: 480, wheels: [98, 392], r: 36, doors: [202, 306], trim: 0, bed: [4, 192],
      body: [[2, 34], [0, 98], [194, 98], [198, 106], [420, 108], [460, 98], [478, 78], [480, 34]],
      cabin: [[198, 100], [202, 150], [216, 165], [290, 165], [306, 156], [328, 104]],
      glass: [[[214, 112], [216, 148], [226, 154], [284, 154], [310, 112]]] },
    fins55: { len: 505, wheels: [104, 404], r: 34, white: 1, roof: 'white', doors: [205, 330], trim: 78, sweep: 1,
      body: [[4, 32], [-4, 72], [-2, 106], [50, 105], [130, 100], [350, 102], [455, 101], [492, 94], [503, 78], [503, 32]],
      cabin: [[104, 99], [142, 142], [166, 151], [288, 151], [312, 144], [348, 100]],
      glass: [[[128, 107], [152, 138], [170, 143], [206, 143], [206, 107]], [[214, 107], [214, 143], [286, 143], [304, 138], [328, 107]]] },
    wagon57: { len: 515, wheels: [106, 412], r: 34, white: 1, roof: 'white', doors: [128, 218, 318], trim: 76, sweep: 1,
      body: [[4, 32], [-4, 72], [-4, 108], [60, 103], [350, 102], [462, 101], [500, 94], [513, 78], [512, 32]],
      cabin: [[14, 102], [30, 146], [46, 153], [298, 153], [320, 145], [352, 100]],
      glass: [[[34, 109], [42, 141], [52, 145], [120, 145], [120, 109]], [[128, 109], [128, 145], [212, 145], [212, 109]], [[220, 109], [220, 145], [296, 145], [312, 140], [334, 109]]] },
    hotrod34: { len: 400, wheels: [72, 346], r: 39, rf: 32, open: 1, doors: [128, 212], trim: 0, headers: 1,
      body: [[24, 46], [12, 72], [22, 96], [60, 108], [122, 112], [238, 110], [372, 100], [384, 92], [384, 48]],
      cabin: [[62, 106], [84, 142], [104, 151], [208, 151], [220, 145], [232, 108]],
      glass: [[[92, 114], [102, 140], [124, 143], [124, 114]], [[134, 114], [134, 143], [204, 143], [217, 114]]] },
    fins59: { len: 565, wheels: [122, 446], r: 34, white: 1, doors: [232, 372], trim: 66, finLamp: 1,
      body: [[6, 32], [-10, 74], [-34, 124], [-6, 121], [140, 105], [390, 100], [525, 99], [556, 90], [564, 66], [562, 32]],
      cabin: [[150, 102], [188, 137], [208, 142], [332, 142], [352, 137], [398, 99]],
      glass: [[[176, 107], [198, 131], [212, 135], [252, 135], [252, 107]], [[258, 107], [258, 135], [330, 135], [344, 131], [376, 106]]] },
    compact62: { len: 460, wheels: [92, 366], r: 32, doors: [178, 298], trim: 70,
      body: [[4, 32], [-4, 80], [4, 95], [130, 98], [320, 97], [438, 94], [456, 86], [460, 32]],
      cabin: [[92, 96], [128, 136], [144, 141], [262, 141], [280, 135], [316, 95]],
      glass: [[[118, 103], [138, 131], [150, 134], [182, 134], [182, 103]], [[190, 103], [190, 134], [260, 134], [272, 130], [298, 103]]] },
    muscle64: { len: 515, wheels: [108, 410], r: 34, doors: [205, 335], trim: 44, scoop: [388, 440, 8],
      body: [[6, 32], [-6, 78], [6, 95], [90, 99], [150, 102], [345, 98], [486, 95], [514, 88], [508, 32]],
      cabin: [[104, 97], [162, 134], [178, 139], [286, 139], [304, 133], [348, 96]],
      glass: [[[138, 105], [170, 129], [184, 132], [212, 132], [212, 105]], [[220, 105], [220, 132], [284, 132], [296, 128], [328, 104]]] },
    pony66: { len: 465, wheels: [92, 372], r: 33, doors: [165, 275], trim: 0, crease: 1, stripe: 'white',
      body: [[6, 32], [-3, 76], [4, 94], [90, 99], [140, 100], [285, 97], [442, 93], [464, 84], [456, 32]],
      cabin: [[14, 93], [128, 132], [150, 136], [226, 136], [242, 130], [288, 95]],
      glass: [[[98, 104], [138, 126], [156, 129], [160, 104]], [[168, 104], [166, 129], [224, 129], [235, 126], [266, 103]]] },
    muscle68: { len: 520, wheels: [108, 412], r: 35, doors: [200, 332], trim: 0, scoop: [380, 442, 10], tailStripe: 'white',
      body: [[6, 32], [-3, 80], [8, 93], [82, 102], [134, 102], [214, 95], [342, 98], [490, 94], [518, 84], [512, 32]],
      cabin: [[52, 98], [170, 132], [188, 135], [284, 135], [300, 130], [346, 95]],
      glass: [[[134, 105], [178, 126], [192, 128], [206, 128], [206, 102]], [[214, 101], [214, 128], [282, 128], [294, 124], [326, 101]]] },
    fast69: { len: 530, wheels: [110, 418], r: 36, doors: [205, 335], trim: 0, scoop: [380, 430, 13], wing: 1, tailStripe: 'black',
      body: [[6, 30], [-3, 78], [6, 94], [90, 102], [140, 102], [215, 94], [345, 96], [505, 90], [532, 72], [520, 30]],
      cabin: [[60, 97], [172, 129], [190, 132], [284, 132], [300, 127], [350, 93]],
      glass: [[[140, 103], [180, 123], [194, 125], [206, 125], [206, 100]], [[214, 99], [214, 125], [282, 125], [294, 121], [328, 99]]] },
    fang70: { len: 505, wheels: [96, 402], r: 37, rf: 33, doors: [140, 252], trim: 0, blower: 344, flames: 1, headers: 1,
      body: [[6, 30], [-4, 82], [4, 98], [80, 104], [130, 100], [260, 95], [480, 90], [506, 76], [498, 30]],
      cabin: [[26, 98], [104, 129], [124, 132], [202, 132], [218, 127], [264, 92]],
      glass: [[[84, 105], [112, 123], [130, 125], [134, 101]], [[142, 101], [140, 125], [200, 125], [212, 121], [244, 98]]] }
  };

  const cache = new Map();

  function build(bodyId, color, s) {
    const B = BODIES[bodyId], paint = G.PAINT[color], roof = B.roof ? G.PAINT[B.roof] : paint;
    const padL = Math.ceil(40 * s) + 2, padR = Math.ceil(16 * s) + 2, top = Math.ceil(172 * s) + 2;
    const w = Math.ceil(B.len * s) + padL + padR, h = top + 2;
    const cv = G.makeCanvas(w, h), g = new G.Surface(cv);
    const X = x => padL + x * s, Y = y => top - y * s;
    const P = pts => pts.map(p => [X(p[0]), Y(p[1])]);
    const R = (x0, y0, x1, y1, c) => g.rect(X(x0), Y(y1), Math.max(1, Math.round((x1 - x0) * s)), Math.max(1, Math.round((y1 - y0) * s)), c);

    const metal = (pts, tones, belt) => {
      const topOf = {};
      G.spans(P(pts), (y, a, b) => { for (let x = a; x < b; x++) if (!(x in topOf)) topOf[x] = y; });
      G.spans(P(pts), (y, a, b) => {
        for (let x = a; x < b; x++) {
          const cm = (top - y) / s, d = (y - topOf[x]) / s;
          let t = d < 3.5 ? 0 : d < 11 ? 1 : 2;
          if (belt && d >= 11) {
            const f = (72 - cm) / 40 * 2.4;            // escurece rumo ao assoalho
            t = 2 + Math.max(0, Math.min(2, Math.floor(f + G.BAYER[(y & 3) * 4 + (x & 3)] / 16)));
          }
          g.ctx.fillStyle = tones[t];
          g.ctx.fillRect(x, y, 1, 1);
        }
      });
    };

    if (B.wing) { R(6, 96, 12, 118, 'black'); R(-6, 116, 40, 121, paint[2]); }
    metal(B.cabin, roof, false);
    for (const gl of B.glass) {
      g.poly(P(gl), 'night');
      const ys = gl.map(p => p[1]), hi = Math.max(...ys), lo = Math.min(...ys);
      G.spans(P(gl), (y, a, b) => {
        const cm = (top - y) / s;
        if (cm > lo + (hi - lo) * .55) g.rect(a, y, b - a, 1, 'sky');
        const gx = a + Math.floor((b - a) * .25 + (y - Y(hi)) * -.6 + 5 * s * 4);
        if (gx > a && gx + 1 < b) g.rect(gx, y, Math.max(1, 5 * s), 1, 'cyan');
      });
    }
    /* motorista */
    const fg = B.glass[B.glass.length - 1], hx = fg.reduce((a, p) => a + p[0], 0) / fg.length - 8;
    const lowG = Math.min(...fg.map(p => p[1]));
    g.circle(X(hx), Y(lowG + 16), 9 * s, 'black');
    R(hx - 12, lowG, hx + 14, lowG + 8, 'black');

    if (B.scoop) g.poly(P([[B.scoop[0], 92], [B.scoop[0] + 14, 97 + B.scoop[2]], [B.scoop[1], 96 + B.scoop[2]], [B.scoop[1] + 2, 90]]), paint[1]);
    if (B.blower) {
      R(B.blower - 22, 92, B.blower + 22, 108, 'gray');
      R(B.blower - 16, 108, B.blower + 16, 122, 'lgray');
      R(B.blower + 10, 111, B.blower + 18, 120, 'black');
    }
    metal(B.body, paint, true);

    /* detalhes */
    if (B.sweep) { g.poly(P([[2, 76], [6, 98], [120, 92], [215, 78], [215, 72]]), 'white'); }
    if (B.trim) R(14, B.trim, B.len - 22, B.trim + 3, 'lgray');
    if (B.crease) { g.line(X(60), Y(62), X(300), Y(68), paint[0]); g.line(X(60), Y(62), X(74), Y(80), paint[3]); }
    if (B.stripe) R(14, 38, B.len - 24, 43, B.stripe);
    if (B.tailStripe) { R(26, 34, 40, 96, B.tailStripe); R(46, 34, 52, 96, B.tailStripe); }
    if (B.flames) {
      g.poly(P([[500, 82], [420, 86], [330, 74], [390, 74], [290, 60], [380, 62], [310, 48], [440, 56], [498, 52]]), 'orange');
      g.poly(P([[500, 76], [420, 78], [370, 68], [430, 64], [498, 60]]), 'yellow');
    }
    if (B.bed) { R(B.bed[0], 92, B.bed[1], 98, paint[0]); R(B.bed[1], 36, B.bed[1] + 5, 100, 'black'); R(20, 66, 185, 69, paint[4]); }
    for (const d of B.doors) g.line(X(d), Y(90), X(d), Y(40), paint[4]);
    R(B.doors[0] + 8, 82, B.doors[0] + 26, 86, 'lgray');
    if (B.headers) {
      const e = B.open ? 260 : 300;
      for (let i = 0; i < 3; i++) R(e + i * 20, 52, e + 8 + i * 20, 74, 'lgray');
      R(150, 46, e + 52, 54, 'lgray'); R(150, 46, e + 52, 48, 'gray');
    }
    if (!B.open) {
      R(B.len - 12, 38, B.len + 9, 52, 'lgray'); R(B.len - 12, 38, B.len + 9, 42, 'gray');
      R(-10, 38, 14, 52, 'lgray'); R(-10, 38, 14, 42, 'gray');
    }
    if (B.finLamp) { R(-26, 100, -10, 112, 'red'); R(-4, 76, 8, 88, 'red'); } else R(B.open ? 14 : -3, 70, B.open ? 22 : 9, 86, 'red');
    if (B.open) { g.circle(X(388), Y(88), 9 * s, 'lgray'); R(388, 82, 397, 95, 'yellow'); }
    else R(B.len - 14, 66, B.len - 2, 82, 'yellow');

    /* caixas de roda */
    B.wheels.forEach((wx, i) => {
      const r = i && B.rf || B.r;
      if (!B.open) g.circle(X(wx), Y(r), (r + 5) * s, 'black');
    });
    g.ctx.clearRect(0, Math.round(Y(26)), w, h);
    if (!B.open) R(30, 26, B.len - 30, 33, 'black');

    /* quatro posições das rodas */
    const tires = B.wheels.map((wx, i) => {
      const r = i && B.rf || B.r, n = Math.ceil(r * s) * 2 + 3, c = (n - 1) / 2;
      const frames = [0, 1, 2, 3].map(k => {
        const wc = G.makeCanvas(n, n), wg = new G.Surface(wc);
        wg.circle(c, c, r * s, 'black');
        wg.circle(c, c, r * s * .86, 'char');
        if (B.white) wg.circle(c, c, r * s * .76, 'white');
        wg.circle(c, c, r * s * .58, 'gray');
        const a = k * Math.PI / 8, q = r * s * .5;
        for (let j = 0; j < 4; j++) {
          const b = a + j * Math.PI / 2;
          wg.line(c, c, c + Math.cos(b) * q, c + Math.sin(b) * q, 'white');
        }
        wg.circle(c, c, r * s * .16, 'dgray');
        return wc;
      });
      return { x: X(wx), r: r * s, c, frames };
    });
    return { cv, padL, top, tires, len: B.len * s };
  }

  function sprite(modelId, color, s) {
    const body = SR.data.cars[modelId].body, key = body + color + s;
    if (!cache.has(key)) cache.set(key, build(body, color, s));
    return cache.get(key);
  }

  /* x: traseira do carro, ground: linha do chão.
     opt.roll: distância rodada em px; opt.pitch: empinada em px; opt.flip */
  function draw(g, modelId, color, x, ground, s, opt) {
    opt = opt || {};
    const sp = sprite(modelId, color, s), ctx = g.ctx;
    x = Math.round(x); ground = Math.round(ground);
    ctx.save();
    if (opt.flip) { ctx.translate(2 * x + Math.round(sp.len), 0); ctx.scale(-1, 1); }
    ctx.fillStyle = G.PAL.black;
    ctx.fillRect(x, ground, Math.round(sp.len), 1);
    ctx.fillRect(x + 4, ground + 1, Math.round(sp.len) - 8, 1);
    const pitch = Math.round(opt.pitch || 0);
    if (pitch) {
      // sobe a frente em degraus de um pixel
      const n = Math.abs(pitch) + 1, cw = sp.cv.width / n;
      for (let i = 0; i < n; i++) {
        const sx = Math.floor(i * cw), ww = Math.floor((i + 1) * cw) - sx;
        ctx.drawImage(sp.cv, sx, 0, ww, sp.cv.height, x - sp.padL + sx, ground - sp.top - i * Math.sign(pitch), ww, sp.cv.height);
      }
    } else ctx.drawImage(sp.cv, x - sp.padL, ground - sp.top);
    for (const t of sp.tires) {
      const k = Math.floor((opt.roll || 0) / t.r / (Math.PI / 8)) & 3;
      ctx.drawImage(t.frames[k], Math.round(x - sp.padL + t.x - t.c), Math.round(ground - t.r - t.c));
    }
    ctx.restore();
  }

  SR.carArt = { draw, lengthPx: (m, s) => BODIES[SR.data.cars[m].body].len * s };
})(window.SR = window.SR || {});
