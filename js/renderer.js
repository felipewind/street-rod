/* Camada gráfica: paleta fixa, primitivas sem suavização, texto bitmap. */
(function (SR) {
  'use strict';
  const H = 200;
  /* Altura fixa de 200; a largura acompanha a tela, de 320 (como no DOS) a 620. */
  const view = SR.view = { w: 320, h: H, MIN: 320, MAX: 620 };
  /* As telas são minúsculas: desenhar na memória comum é rápido e evita que
     celulares acumulem fila na placa de vídeo e congelem a imagem. */
  SR.CANVAS = { willReadFrequently: true };

  const PAL = {
    black: '#0b0b14', char: '#2c2c38', dgray: '#4c4c58', gray: '#80808a', lgray: '#b8b8b0', white: '#f4f0e0',
    navy: '#14183a', night: '#1f2560', blue: '#2f4fa8', sky: '#4f8fd8', cyan: '#6fd8e8', teal: '#207878',
    dred: '#7c1420', red: '#c8282c', pink: '#f06890', magenta: '#b0308c', purple: '#542878',
    orange: '#f07828', amber: '#f8b030', yellow: '#f8e060', cream: '#f0dca0', tan: '#c89058',
    brown: '#7c4820', dbrown: '#4a2a18', dgreen: '#1c5c38', green: '#38a048', lime: '#98e050',
    skin1: '#f0b890', skin2: '#d89868', skin3: '#9c6040'
  };

  /* Pinturas de carro: do brilho à sombra */
  const PAINT = {
    red:    ['#ffb0a0', '#f04838', '#c8282c', '#98182a', '#5c1020'],
    blue:   ['#b8dcff', '#4f8fd8', '#2f5fb8', '#24408c', '#14183a'],
    green:  ['#d0f0a0', '#5cb858', '#2f8848', '#1c5c38', '#103424'],
    yellow: ['#fff8c0', '#f8e060', '#e8b830', '#b07c20', '#6c4818'],
    orange: ['#ffe0a0', '#f8a040', '#e87020', '#a84418', '#642410'],
    purple: ['#e8b0f0', '#9c50b8', '#6c3094', '#482068', '#281440'],
    pink:   ['#fff0f0', '#f8a8b8', '#f08098', '#b85070', '#703048'],
    teal:   ['#c8f8f0', '#50b8b0', '#288888', '#1c5c64', '#103440'],
    white:  ['#ffffff', '#f4f0e0', '#d8d4c8', '#a0a0a0', '#5c5c68'],
    gray:   ['#d8d8d0', '#a0a0a0', '#80808a', '#585864', '#30303c'],
    black:  ['#a0a8c0', '#50546c', '#2c2c38', '#1c1c28', '#0b0b14']
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* ---------- fonte ---------- */
  const glyphs = {};
  function buildFont() {
    for (const [chars, sheet] of SR.data.fontSheets) {
      const rows = sheet.trim().split('\n').map(r => r.split(' '));
      [...chars].forEach((ch, i) => {
        const cells = rows.map(r => r[i]);
        let w = 1;
        cells.forEach(c => { w = Math.max(w, c.lastIndexOf('#') + 1); });
        const pts = [];
        cells.forEach((c, y) => { for (let x = 0; x < w; x++) if (c[x] === '#') pts.push([x, y]); });
        glyphs[ch] = { w, pts };
      });
    }
    glyphs[' '] = { w: 3, pts: [] };
    const marks = {
      acute: [[1, 0], [0, 1]], grave: [[0, 0], [1, 1]], circ: [[1, 0], [0, 1], [2, 1]],
      tilde: [[1, 0], [3, 0], [0, 1], [2, 1]]
    };
    const combos = {
      acute: 'aáeéiíoóuúAÁEÉIÍOÓUÚ', grave: 'aàAÀ', circ: 'aâeêoôAÂEÊOÔ', tilde: 'aãoõAÃOÕnñ'
    };
    for (const m in combos) {
      const s = combos[m];
      for (let i = 0; i < s.length; i += 2) {
        const base = glyphs[s[i]], upper = s[i] < 'a';
        const mw = Math.max(...marks[m].map(p => p[0])) + 1;
        const w = Math.max(base.w, mw);
        const bx = (w - base.w) >> 1, mx = (w - mw + 1) >> 1;
        const pts = base.pts.filter(p => s[i] !== 'i' || p[1] > 1).map(p => [p[0] + bx, p[1]])
          .concat(marks[m].map(p => [p[0] + mx, p[1] - (upper ? 3 : 1)]));
        glyphs[s[i + 1]] = { w, pts };
      }
    }
    glyphs['ç'] = { w: glyphs.c.w, pts: glyphs.c.pts.concat([[2, 7], [1, 8]]) };
    glyphs['Ç'] = { w: 5, pts: glyphs.C.pts.concat([[3, 7], [2, 8]]) };
  }

  function textWidth(str, scale) {
    let w = 0;
    for (const ch of String(str)) w += (glyphs[ch] || glyphs['?']).w + 1;
    return Math.max(0, w - 1) * (scale || 1);
  }

  function wrap(str, width) {
    const lines = [];
    for (const para of String(str).split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (line && textWidth(next) > width) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  const textCache = new Map();
  function textSprite(str, color, scale) {
    const key = scale + color + str;
    let c = textCache.get(key);
    if (c) return c;
    if (textCache.size > 500) textCache.clear();
    c = makeCanvas(Math.max(1, textWidth(str, scale)), 13 * scale);
    const ctx = c.getContext('2d', SR.CANVAS);
    ctx.fillStyle = PAL[color] || color;
    let x = 0;
    for (const ch of str) {
      const gl = glyphs[ch] || glyphs['?'];
      for (const p of gl.pts) ctx.fillRect((x + p[0]) * scale, (p[1] + 3) * scale, scale, scale);
      x += gl.w + 1;
    }
    textCache.set(key, c);
    return c;
  }

  /* ---------- superfície de desenho ---------- */
  class Surface {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', SR.CANVAS);
      this.ctx.imageSmoothingEnabled = false;
    }
    rect(x, y, w, h, c) {
      this.ctx.fillStyle = PAL[c] || c;
      this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    box(x, y, w, h, c) {
      this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c);
      this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c);
    }
    line(x0, y0, x1, y1, c) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      this.ctx.fillStyle = PAL[c] || c;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (;;) {
        this.ctx.fillRect(x0, y0, 1, 1);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) { e += dy; x0 += sx; }
        if (e2 <= dx) { e += dx; y0 += sy; }
      }
    }
    circle(cx, cy, r, c) {
      this.ctx.fillStyle = PAL[c] || c;
      cx = Math.round(cx); cy = Math.round(cy);
      for (let y = -Math.floor(r); y <= r; y++) {
        const w = Math.floor(Math.sqrt(r * r - y * y + r * .6));
        this.ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1);
      }
    }
    poly(pts, c) {
      this.ctx.fillStyle = PAL[c] || c;
      spans(pts, (y, a, b) => this.ctx.fillRect(a, y, b - a, 1));
    }
    /* degradê vertical com pontilhado ordenado, à moda VGA */
    gradient(x, y, w, h, stops) {
      const n = stops.length - 1;
      for (let j = 0; j < h; j++) {
        const t = j / h * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
        this.rect(x, y + j, w, 1, stops[i]);
        this.ctx.fillStyle = PAL[stops[i + 1]] || stops[i + 1];
        for (let k = 0; k < w; k++) {
          if (f * 16 > BAYER[((y + j) & 3) * 4 + ((x + k) & 3)] + .5) this.ctx.fillRect(x + k, y + j, 1, 1);
        }
      }
    }
    /* véu quadriculado: um padrão 2x2 repetido, para custar uma só operação */
    shade(x, y, w, h, c) {
      c = c || 'black';
      if (!this.veils) this.veils = {};
      if (!this.veils[c]) {
        const t = makeCanvas(2, 2), tc = t.getContext('2d', SR.CANVAS);
        tc.fillStyle = PAL[c];
        tc.fillRect(0, 0, 1, 1); tc.fillRect(1, 1, 1, 1);
        this.veils[c] = this.ctx.createPattern(t, 'repeat');
      }
      this.ctx.fillStyle = this.veils[c];
      this.ctx.fillRect(x, y, w, h);
    }
    text(str, x, y, color, opt) {
      str = String(str); opt = opt || {};
      const s = opt.scale || 1;
      if (opt.align === 'center') x -= textWidth(str, s) / 2;
      if (opt.align === 'right') x -= textWidth(str, s);
      x = Math.round(x); y = Math.round(y) - 3 * s;
      if (opt.shadow) this.ctx.drawImage(textSprite(str, opt.shadow, s), x + s, y + s);
      this.ctx.drawImage(textSprite(str, color || 'white', s), x, y);
    }
    paragraph(str, x, y, w, color, lineH) {
      const lines = wrap(str, w);
      lines.forEach((l, i) => this.text(l, x, y + i * (lineH || 11), color));
      return lines.length * (lineH || 11);
    }
    image(img, x, y) { this.ctx.drawImage(img, Math.round(x), Math.round(y)); }
    panel(x, y, w, h, fill) {
      this.rect(x, y, w, h, fill || 'navy');
      this.box(x, y, w, h, 'black');
      this.box(x + 1, y + 1, w - 2, h - 2, 'sky');
      this.rect(x + 1, y + h - 2, w - 2, 1, 'blue');
      this.rect(x + w - 2, y + 1, 1, h - 2, 'blue');
    }
  }

  /* Preenche um polígono por varredura; chama fn(y, xInicial, xFinal). */
  function spans(pts, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const yc = y + .5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
        if (b > a) fn(y, a, b);
      }
    }
  }

  buildFont();
  SR.gfx = { PAL, PAINT, BAYER, Surface, spans, wrap, textWidth, makeCanvas, hasGlyph: ch => ch in glyphs };
})(window.SR = window.SR || {});
