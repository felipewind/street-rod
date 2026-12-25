(function (SR) {
  'use strict';
  let t = 0, menu, logo;

  function buildLogo() {
    const { Surface, makeCanvas, textWidth, PAL } = SR.gfx;
    const make = (str, s) => {
      const w = textWidth(str) * s + s * 5 + 8, h = 8 * s + 8, src = new Surface(makeCanvas(w, h)), out = new Surface(makeCanvas(w, h));
      src.text(str, 2, 3, 'white', { scale: s });
      src.ctx.globalCompositeOperation = 'source-atop';
      const chrome = ['white', 'cyan', 'sky', 'blue', 'night', 'dred', 'orange', 'amber', 'yellow'];
      for (let y = 0; y < 7 * s; y++) src.rect(0, 3 + y, w, 1, chrome[Math.min(chrome.length - 1, Math.floor(y / (7 * s) * chrome.length))]);
      // inclina e contorna
      const mask = makeCanvas(w, h), mc = mask.getContext('2d', SR.CANVAS);
      mc.drawImage(src.canvas, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = PAL.black; mc.fillRect(0, 0, w, h);
      for (const [img, off] of [[mask, [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 2], [3, 3]]], [src.canvas, [[0, 0]]]])
        for (const [dx, dy] of off) for (let y = 0; y < h; y++) out.ctx.drawImage(img, 0, y, w, 1, Math.floor((h - y) / 5) + dx, y + dy, w, 1);
      return out.canvas;
    };
    return [make('STREET', 6), make('RACING', 6)];
  }

  const HELP = [
    ['COMO JOGAR', 'Você tem um carro velho e pouco dinheiro. Vá ao drive-in, converse com os pilotos e combine um racha. Quem vence leva a aposta. Com alguma intimidade, dá para apostar o documento do carro.'],
    ['NA LARGADA', 'Dê toques no acelerador (seta para cima ou botão vermelho) para manter o giro na faixa verde. No VERDE do semáforo, solte a embreagem (espaço ou botão azul). Antes disso é queimada. Giro demais patina, de menos afoga.'],
    ['NA PISTA', 'Continue acelerando. Quando a luz TROCA acender, use o mesmo botão para subir a marcha. Se o pneu patinar, alivie o acelerador um instante. Seta para baixo reduz a marcha, Esc desiste.']
  ];
  const help = i => SR.ui.message(HELP[i][1], () => { if (i + 1 < HELP.length) help(i + 1); }, HELP[i][0]);

  SR.showHelp = () => help(0);
  SR.game.screens.title = {
    get menu() { return menu; },
    enter() {
      logo = logo || buildLogo();
      SR.audio.music.play();
      const has = !!SR.storage.load();
      const start = () => { SR.state.newGame(); SR.game.go('garage', { intro: true }); };
      menu = new SR.ui.Menu({ x: 104, y: 135, w: 112, rowH: 12, sel: has ? 0 : 1, items: [
        { label: 'Continuar', off: !has, action: () => { SR.state.load(); SR.game.go('garage', { resumed: true }); } },
        { label: 'Nova partida', action: () => has ? SR.ui.confirm('Isto apaga a partida salva. Começar do zero?', 'Começar de novo', start, 'NOVA PARTIDA') : start() },
        { label: 'Como jogar', action: SR.showHelp },
        { label: 'Som', action: SR.ui.soundDialog }
      ].concat(SR.pwa.menuItem() || []) });
    },
    update(dt) { t += dt; },
    key(k) { menu.key(k); },
    draw(g) {
      g.image(SR.scenes.get('title'), 0, 0);
      const x = 340 - (t * 40) % 560;
      SR.carArt.draw(g, 'baroness', 'pink', x, 131, .12, { flip: true, roll: -x });
      g.image(logo[0], 52, 8); g.image(logo[1], 62, 58);
      SR.carArt.draw(g, 'fang', 'black', 4, 190, .19); SR.carArt.draw(g, 'skyway', 'red', 220, 190, .19, { flip: true });
      g.rect(102, 132, 116, 66, 'black'); g.box(101, 131, 118, 67, 'amber');
      menu.draw(g);
      g.text('v' + SR.VERSION, 316, 190, 'gray', { align: 'right' });
    }
  };
})(window.SR = window.SR || {});
