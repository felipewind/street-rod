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
    ['NA LARGADA', 'Dê toques no acelerador (seta para cima ou lado direito da tela) para manter o giro na faixa verde. No VERDE do semáforo, toque em ARRANCAR (espaço ou lado esquerdo da tela). Antes disso é queimada. Giro demais patina, de menos afoga.'],
    ['NA PISTA', 'Continue acelerando. Quando a luz TROCA acender, use o mesmo comando para subir a marcha. Trocou cedo demais? Volte com seta para baixo ou o pedal MARCHA -. No nível Fácil, o carro troca sozinho se você esquecer. O nível fica no botão Opções.']
  ];
  const help = i => SR.ui.dialog({
    title: HELP[i][0], text: HELP[i][1],
    items: (i + 1 < HELP.length ? [{ label: 'Próxima', action: () => help(i + 1) }] : []).concat({ label: 'Fechar', action: () => {}, sound: 'back' })
  });

  SR.showHelp = () => help(0);
  SR.game.screens.title = {
    get menu() { return menu; },
    enter() {
      logo = logo || buildLogo();
      SR.audio.music.play();
      const has = !!SR.storage.load();
      const start = () => SR.ui.nameDialog(name => { SR.pwa.auto(); SR.state.newGame(name); SR.game.go('garage', { intro: true }); }, () => {});
      menu = new SR.ui.Menu({ x: 0, y: 135, w: 270, rowH: 31, cols: 3, sel: has ? 0 : 1, items: [
        { label: 'Continuar', off: !has, action: () => { SR.pwa.auto(); SR.state.load(); SR.game.go('garage', { resumed: true }); } },
        { label: 'Nova partida', action: () => has ? SR.ui.confirm('Isto apaga a partida salva. Começar do zero?', 'Começar de novo', start, 'NOVA PARTIDA') : start() },
        { label: 'Como jogar', action: SR.showHelp },
        { label: 'Opções', action: SR.ui.optionsDialog },
        { label: 'Atualizar', action: SR.pwa.update }
      ].concat(SR.pwa.menuItem() || []) });
      SR.pwa.check();
    },
    update(dt) { t += dt; },
    key(k) { menu.key(k); },
    draw(g) {
      g.image(SR.scenes.get('title'), 0, 0);
      const W = SR.view.w, x = W + 20 - (t * 40) % (W + 240), c = W / 2;
      SR.carArt.draw(g, 'baroness', 'pink', x, 131, .12, { flip: true, roll: -x });
      g.image(logo[0], c - 108, 8); g.image(logo[1], c - 98, 58);
      SR.carArt.draw(g, 'fang', 'black', 4, 190, .19); SR.carArt.draw(g, 'skyway', 'red', W - 100, 190, .19, { flip: true });
      g.rect(c - 138, 132, 276, 67, 'black'); g.box(c - 138, 131, 276, 68, 'amber');
      menu.place(c - 134, 135, 270);
      menu.draw(g);
      if (SR.pwa.fresh && Math.floor(t * 2) % 2) { const r = menu.rectOf(4); g.box(...r, 'lime'); g.text('NOVA', r[0] + r[2] / 2, r[1] + 3, 'lime', { align: 'center' }); }
      g.text('v' + SR.VERSION, W - 4, 4, 'lgray', { align: 'right', shadow: 'black' });
    }
  };
})(window.SR = window.SR || {});
