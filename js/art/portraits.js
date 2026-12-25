/* Retratos dos pilotos, montados por camadas (56 x 64). */
(function (SR) {
  'use strict';
  const cache = {};

  function build(f) {
    const cv = SR.gfx.makeCanvas(56, 64), g = new SR.gfx.Surface(cv);
    const skin = 'skin' + f.skin, dark = ['', 'skin2', 'brown', 'dbrown'][f.skin];
    g.gradient(0, 0, 56, 64, ['purple', 'magenta', 'orange']);
    for (let y = 6; y < 64; y += 8) g.rect(0, y, 56, 1, 'purple');

    if (f.style === 'long') g.poly([[13, 16], [20, 6], [36, 6], [43, 16], [46, 50], [38, 54], [18, 54], [10, 50]], f.hair);
    if (f.style === 'curly') for (let i = 0; i < 9; i++) g.circle(13 + (i % 9) * 3.8, 14 + Math.abs(4 - i) * 1.6, 6, f.hair);
    if (f.style === 'bun') { g.circle(28, 5, 6, f.hair); g.circle(28, 5, 3, 'gray'); }

    g.poly([[2, 64], [6, 53], [20, 48], [36, 48], [50, 53], [54, 64]], f.top);          // ombros
    g.poly([[22, 42], [34, 42], [35, 51], [28, 57], [21, 51]], dark);                    // pescoço
    g.poly([[18, 49], [22, 47], [28, 57], [24, 62]], 'white');                           // gola
    g.poly([[38, 49], [34, 47], [28, 57], [32, 62]], 'white');
    g.poly([[15, 15], [20, 9], [36, 9], [41, 15], [41, 34], [36, 43], [31, 46], [25, 46], [20, 43], [15, 34]], skin);
    g.poly([[36, 9], [41, 15], [41, 34], [36, 43], [31, 46], [36, 36], [37, 18]], dark); // lado em sombra
    g.rect(12, 24, 3, 7, skin); g.rect(41, 24, 3, 7, dark);

    // olhos, nariz, boca
    for (const x of [19, 30]) {
      g.rect(x, 21, 7, 2, f.hair === 'lgray' ? 'gray' : f.style === 'cap' ? 'brown' : 'dbrown');
      g.rect(x, 25, 7, 3, 'white'); g.rect(x + 3, 25, 3, 3, 'black');
    }
    g.rect(27, 26, 2, 7, dark); g.rect(26, 32, 5, 2, dark);
    if (f.extra === 'lips') { g.rect(23, 37, 10, 3, 'red'); g.rect(24, 38, 8, 1, 'dred'); }
    else { g.rect(23, 38, 10, 1, 'dbrown'); g.rect(25, 39, 6, 1, dark); g.rect(33, 37, 1, 1, 'dbrown'); }

    // cabelo
    const h = f.hair;
    if (f.style === 'pomp') { g.poly([[12, 24], [11, 10], [18, 2], [38, 0], [46, 6], [44, 14], [40, 13], [18, 14], [15, 24]], h); g.line(18, 5, 38, 3, 'gray'); g.line(17, 8, 40, 6, 'gray'); }
    if (f.style === 'flat') { g.rect(14, 5, 28, 8, h); g.rect(13, 9, 3, 15, h); g.rect(40, 9, 3, 15, h); }
    if (f.style === 'short') { g.poly([[12, 28], [11, 12], [19, 4], [38, 4], [45, 12], [44, 28], [40, 24], [39, 14], [24, 15], [16, 20], [15, 28]], h); g.line(20, 7, 36, 7, 'orange'); }
    if (f.style === 'long') { g.poly([[13, 30], [13, 14], [20, 5], [36, 5], [43, 14], [43, 30], [39, 20], [30, 12], [18, 18]], h); }
    if (f.style === 'curly') for (let i = 0; i < 7; i++) g.circle(16 + i * 4, 10 - (i % 2) * 2, 4, h);
    if (f.style === 'bun') g.poly([[13, 22], [14, 12], [20, 7], [36, 7], [42, 12], [43, 22], [38, 15], [28, 12], [18, 15]], h);
    if (f.style === 'bald') { g.rect(12, 18, 3, 10, h); g.rect(41, 18, 3, 10, h); g.rect(22, 12, 6, 2, 'white'); }
    if (f.style === 'cap') { g.poly([[13, 17], [14, 9], [20, 4], [36, 4], [42, 9], [43, 17]], 'red'); g.rect(13, 15, 36, 3, 'dred'); g.rect(24, 7, 8, 5, 'white'); g.rect(12, 18, 3, 8, h); g.rect(41, 18, 3, 8, h); }

    if (f.extra === 'glasses') { g.box(17, 23, 10, 8, 'black'); g.box(29, 23, 10, 8, 'black'); g.rect(27, 25, 2, 1, 'black'); }
    if (f.extra === 'shades') { g.rect(16, 23, 11, 7, 'black'); g.rect(29, 23, 11, 7, 'black'); g.rect(14, 23, 28, 2, 'black'); g.line(18, 27, 21, 24, 'sky'); g.line(31, 27, 34, 24, 'sky'); }
    if (f.extra === 'mustache') g.poly([[20, 38], [24, 34], [32, 34], [36, 38], [34, 38], [28, 36], [22, 38]], h);
    if (f.extra === 'beard') { g.poly([[15, 30], [18, 34], [23, 35], [33, 35], [38, 34], [41, 30], [40, 42], [34, 50], [22, 50], [16, 42]], h); g.rect(24, 39, 8, 2, 'dred'); }
    if (f.extra === 'freckles') for (const p of [[18, 32], [21, 33], [20, 30], [34, 32], [36, 30], [32, 33]]) g.rect(p[0], p[1], 1, 1, 'orange');
    return cv;
  }

  SR.portraits = {
    draw(g, opp, x, y) {
      g.image(cache[opp.id] || (cache[opp.id] = build(opp.face)), x, y);
      g.box(x - 1, y - 1, 58, 66, 'black');
      g.box(x - 2, y - 2, 60, 68, 'amber');
    }
  };
})(window.SR = window.SR || {});
