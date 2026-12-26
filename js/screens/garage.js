/* Garagem: coleção de carros, ficha técnica, bicos e histórico. */
(function (SR) {
  'use strict';
  let menu, sheet = null;
  const fmt = SR.economy.fmt;
  const num = (n, d) => n.toFixed(d || 0).replace('.', ',');

  function build(sel) {
    const d = SR.state.data, car = SR.state.car(), many = d.cars.length > 1;
    const items = car ? [
      { label: 'Ir para a rua', action: () => { SR.audio.play('leave'); SR.game.go('map'); } },
      { label: 'Ficha técnica', action: () => { sheet = 'car'; } },
      { label: `Trocar (${d.cars.length})`, off: many ? null : 'Você só tem este carro. Ganhe outro apostando documentos.', action: swap }
    ] : [
      { label: 'Lata velha', off: d.money < SR.economy.JUNK_PRICE ? 'O Tio Nilo não vende fiado. Faça uns bicos.' : null,
        action: () => SR.ui.confirm(`Tio Nilo vende outro Paxley 1949 cansado por ${fmt(SR.economy.JUNK_PRICE)}.`, 'Comprar', () => { SR.economy.buyJunk(); SR.audio.play('cash'); build(); SR.ui.message('Tio Nilo entrega a chave: "Trata com carinho. E com chave de fenda."'); }) }
    ];
    items.push(
      { label: 'Fazer bico', action: () => { const msg = SR.economy.work(); SR.audio.play('cash'); build(menu.sel); SR.ui.message(msg, null, 'FIM DE EXPEDIENTE'); } },
      { label: 'Histórico', action: () => { sheet = 'history'; } },
      { label: 'Opções', action: SR.ui.optionsDialog },
      { label: 'Ajuda', action: SR.showHelp },
      { label: 'Salvar, sair', action: () => {
        const ok = SR.state.save();
        SR.ui.message(ok ? 'Partida salva neste navegador.' : 'O navegador bloqueou o armazenamento. O progresso não será guardado.', () => SR.game.go('title'));
      } }
    );
    menu = new SR.ui.Menu({ x: 4, y: 151, w: 316, rowH: 24, cols: 4, items, sel: Math.min(sel || 0, items.length - 1) });
  }

  function swap() {
    const d = SR.state.data, i = d.cars.findIndex(c => c.id === d.current);
    d.current = d.cars[(i + 1) % d.cars.length].id;
    SR.state.save();
    build(menu.sel);
  }

  function drawSheet(g) {
    g.shade(0, 24, SR.view.w, 176);
    g.ctx.save(); g.ctx.translate(SR.view.w - 320 >> 1, 0);
    g.panel(14, 30, 292, 164);
    if (sheet === 'car') {
      const car = SR.state.car(), m = SR.data.cars[car.model], s = SR.racing.spec(car), p = SR.racing.measure(car);
      g.rect(16, 32, 288, 13, 'dred'); g.text(SR.opponents.carName(car), 160, 35, 'yellow', { align: 'center' });
      const L = [['Potência', num(s.cv) + ' cv'], ['Torque', num(s.kgfm, 1) + ' kgfm'], ['Peso', m.kg + ' kg'], ['Cilindrada', SR.economy.fmt(m.cc).slice(1) + ' cc'], ['Câmbio', m.gears.length + ' marchas'], ['Troca ideal', num(p.shiftRpm) + ' rpm'], ['Largada ideal', num(p.launchRpm) + ' rpm']];
      const R = [['0 a 100', num(p.to100, 1) + ' s'], ['402 metros', num(p.et, 2) + ' s'], ['Máxima', num(p.top) + ' km/h'], ['Aderência', num(m.grip * 100) + '%'], ['Conservação', num(car.cond) + '%'], ['Valor novo', fmt(m.price)], ['Revenda', fmt(SR.economy.carValue(car))]];
      [L, R].forEach((col, c) => col.forEach(([k, v], i) => {
        const x = 24 + c * 142, y = 50 + i * 11;
        g.text(k, x, y, 'cyan'); g.text(v, x + 130, y, 'white', { align: 'right' });
      }));
      // curva de torque e potência
      g.rect(24, 129, 272, 50, 'black'); g.box(24, 129, 272, 50, 'blue');
      let pk = 0; for (let r = 800; r <= m.red; r += 100) pk = Math.max(pk, SR.racing.torque(s, r) * r);
      for (let i = 0; i < 268; i++) {
        const r = 800 + i / 268 * (m.red - 800), q = SR.racing.torque(s, r);
        g.rect(26 + i, 176 - q / s.tMax * 40, 1, 2, 'amber'); g.rect(26 + i, 176 - q * r / pk * 40, 1, 2, 'red');
      }
      g.text('torque', 30, 164, 'amber'); g.text('potência', 66, 164, 'red'); g.text(m.red + ' rpm', 291, 164, 'gray', { align: 'right' });
    } else {
      const d = SR.state.data;
      g.rect(16, 32, 288, 13, 'dred');
      g.text(`${d.wins} ${d.wins === 1 ? 'vitória' : 'vitórias'}, ${d.losses} ${d.losses === 1 ? 'derrota' : 'derrotas'}`, 160, 35, 'yellow', { align: 'center' });
      if (!d.history.length) g.text('Nenhum racha ainda. A rua espera.', 160, 90, 'white', { align: 'center' });
      d.history.slice(0, 11).forEach((h, i) => {
        const y = 50 + i * 11;
        g.text('Dia ' + h.day, 24, y, 'gray');
        g.text(SR.opponents.get(h.opp).name, 66, y, 'white');
        g.text(h.et ? num(h.et, 2) + ' s' : '-', 212, y, 'cyan', { align: 'right' });
        g.text(h.pink ? (h.won ? '+ carro' : '- carro') : (h.won ? '+' : '-') + fmt(h.cash), 294, y, h.won ? 'lime' : 'pink', { align: 'right' });
      });
      if (d.bestEt) g.text('Melhor tempo em racha: ' + num(d.bestEt, 2) + ' s', 24, 173, 'amber');
    }
    g.text('Toque ou tecle para fechar', 160, 182, 'gray', { align: 'center' });
    g.ctx.restore();
  }
  const close = () => { sheet = null; SR.audio.play('back'); };

  SR.game.screens.garage = {
    bar: true,
    get menu() { return sheet ? null : menu; },
    enter(p) {
      const d = SR.state.data;
      d.location = 'garage'; sheet = null;
      SR.audio.music.play();
      if (p.newDay) SR.state.nextDay(); else SR.state.save();
      build();
      // partidas antigas não tinham nome
      if (!d.name) SR.ui.nameDialog(name => { d.name = name; SR.state.save(); }, () => { d.name = 'Piloto'; SR.state.save(); });
      if (p.intro) SR.ui.message(`Verão, cidade de Vale Cromado. Seu Tio Nilo deixou para você um Paxley 1949 cansado e ${fmt(d.money)}. Toda noite, no drive-in Big Lu, alguém aposta que é mais rápido. Prove o contrário.`, null, 'STREET RACING');
      else if (d.pending) {
        const o = SR.opponents.get(d.pending.opp), pink = d.pending.pink;
        const r = SR.economy.settle(false, {});
        build();
        SR.ui.message(`Você abandonou o racha contra ${o.name}. ` + (pink ? 'O carro ficou com o adversário.' : `Lá se foram ${fmt(r.cash)}.`), null, 'DERROTA POR ABANDONO');
      }
    },
    key(k) {
      if (sheet) close();
      else if (k === 'back') { SR.audio.play('back'); SR.state.save(); SR.game.go('title'); } else menu.key(k);
    },
    tap() { if (sheet) close(); },
    draw(g) {
      g.image(SR.scenes.get('garage'), 0, 0);
      const W = SR.view.w, ox = W - 320 >> 1, side = W >= 420 ? 106 : 0, d = SR.state.data, car = SR.state.car();
      g.text(d.day, ox + 96, 53, 'black', { align: 'center' });
      SR.ui.statusBar(g, 'GARAGEM');
      if (car) SR.carArt.draw(g, car.model, car.color, W / 2 - SR.carArt.lengthPx(car.model, .37) / 2, 141, .37);
      else g.text('Só uma mancha de óleo no chão.', W / 2, 122, 'white', { align: 'center', shadow: 'black' });
      g.rect(0, 149, W, 51, 'navy'); g.rect(0, 149, W, 1, 'amber');
      menu.place(3, 151, W - 4 - side).draw(g);
      if (car && side) {
        const s = SR.racing.spec(car), p = SR.racing.measure(car);
        [['Potência', num(s.cv) + ' cv'], ['Peso', s.kg + ' kg'], ['402 m', num(p.et, 2) + ' s'], ['Estado', num(car.cond) + '%']].forEach(([a, b], i) => {
          g.text(a, W - 98, 155 + i * 11, 'cyan'); g.text(b, W - 6, 155 + i * 11, 'white', { align: 'right' });
        });
      }
      if (sheet) drawSheet(g);
    }
  };
})(window.SR = window.SR || {});
