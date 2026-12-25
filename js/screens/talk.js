/* Conversa com um piloto e negociação da aposta. */
(function (SR) {
  'use strict';
  const O = SR.opponents, fmt = SR.economy.fmt;
  let opp, line, shown, menu, bet = null;

  const say = s => { line = s; shown = 0; };
  const bye = () => { SR.audio.play('back'); SR.game.go('drivein'); };

  function main(sel) {
    bet = null;
    const snub = O.snubs(opp), lim = O.cashLimits(opp);
    menu = new SR.ui.Menu({ x: 74, y: 137, w: 244, rowH: 31, cols: 2, sel: sel || 0, items: [
      { label: 'Apostar dinheiro', action: () => {
        if (snub) return say(`Quem é você mesmo? Volte quando for alguém. (reputação ${opp.rep}, você tem ${SR.state.data.rep})`);
        if (lim.broke) return say('Hoje estou sem um tostão. Me procura outro dia.');
        if (lim.poor) return say(`Aqui é de ${fmt(lim.min)} para cima. Junta um troco e volta.`);
        bet = { value: lim.min, lim }; negotiate();
      } },
      { label: 'Apostar o carro', action: () => {
        if (snub) return say('Você ainda nem tem nome na rua e quer meu carro? Boa piada.');
        const no = O.pinkRefusal(opp, SR.state.car());
        if (no) return say(no);
        const car = SR.state.car();
        SR.ui.confirm(`Seu ${O.carName(car)} contra o ${O.carName(O.status(opp).car)}. Quem perder volta a pé.` + (SR.state.data.cars.length === 1 ? ' É o seu único carro!' : ''), 'Apostar o carro', () => race({ cash: 0, pink: true }), 'VALENDO DOCUMENTO');
      } },
      { label: 'Fala do teu carro', action: () => say(O.describe(opp)) },
      { label: 'Até mais', action: bye }
    ] });
  }

  function negotiate() {
    const accept = { label: '', action: () => race({ cash: bet.value, pink: false }) };
    menu = new SR.ui.Menu({ x: 74, y: 170, w: 244, rowH: 28, cols: 2, items: [accept, { label: 'Pensando bem...', sound: 'back', action: () => main() }] });
    const refresh = () => {
      accept.label = `Fechado, ${fmt(bet.value)}`;
      const f = (bet.value - opp.bet[0]) / (opp.bet[1] - opp.bet[0]);
      say(f < .2 ? 'Só isso? Tudo bem, para aquecer.' : f < .7 ? 'Agora estamos conversando.' : 'Gostei da coragem. Espero que tenha ônibus para casa.');
    };
    bet.add = d => {
      const v = Math.max(bet.lim.min, Math.min(bet.lim.max, bet.value + d * bet.lim.step));
      SR.audio.play(v === bet.value ? 'deny' : 'move');
      bet.value = v; refresh();
    };
    say('Quanto você tem coragem de colocar na mesa?');
    accept.label = `Fechado, ${fmt(bet.value)}`;
  }

  function race(b) {
    SR.economy.stake(opp, b);
    SR.game.go('race', { opp: opp.id, bet: b });
  }

  SR.game.screens.talk = {
    bar: true,
    get menu() { return menu; },
    enter(p) {
      opp = O.get(p.opp);
      const s = O.status(opp);
      const again = s.beaten > s.lostTo ? `${SR.state.data.name}! Eu estava esperando minha revanche.` : s.lostTo ? `${SR.state.data.name} voltou para perder mais um pouco?` : opp.hi;
      main();
      say(O.snubs(opp) ? opp.hi + ' ...espera, eu te conheço?' : again);
    },
    update(dt) { shown = Math.min(line.length, shown + dt * 55); },
    key(k) {
      if (bet && (k === 'left' || k === 'right')) bet.add(k === 'right' ? 1 : -1);
      else if (k === 'back') { if (bet) { SR.audio.play('back'); main(); } else bye(); } else menu.key(k);
    },
    tap(x, y) { if (bet && y >= 132 && y < 168) { if (x > 72 && x < 150) bet.add(-1); if (x > SR.view.w - 80) bet.add(1); } },
    draw(g) {
      g.image(SR.scenes.get('drivein'), 0, 0);
      const W = SR.view.w, mid = (74 + W) / 2;
      g.shade(0, 24, W, 128);
      const s = O.status(opp);
      if (s.car) SR.carArt.draw(g, s.car.model, s.car.color, W - 8 - SR.carArt.lengthPx(s.car.model, .34), 128, .34);
      // balão
      const lines = SR.gfx.wrap(line, W - 104), h = lines.length * 11 + 9;
      g.rect(84, 28, W - 90, h, 'cream'); g.box(84, 28, W - 90, h, 'black'); g.poly([[84, 38], [74, 44], [84, 46]], 'cream');
      let left = Math.floor(shown);
      lines.forEach((l, i) => { g.text(l.slice(0, Math.max(0, left)), 91, 34 + i * 11, 'black'); left -= l.length; });
      SR.portraits.draw(g, opp, 9, 33);
      g.rect(0, 132, W, 68, 'navy'); g.rect(0, 132, W, 1, 'amber'); g.rect(70, 136, 1, 60, 'blue');
      const nm = opp.name.split(' ');
      g.text(nm[0], 35, 137, 'yellow', { align: 'center' }); g.text(nm.slice(1).join(' '), 35, 147, 'yellow', { align: 'center' });
      g.text(`${opp.record[0] + s.lostTo} V  ${opp.record[1] + s.beaten} D`, 35, 160, 'white', { align: 'center' });
      g.text('Contra você', 35, 173, 'gray', { align: 'center' }); g.text(`${s.lostTo} V  ${s.beaten} D`, 35, 184, 'gray', { align: 'center' });
      if (bet) {
        const btn = (x, sign, on) => { g.rect(x, 136, 74, 30, on ? 'dgreen' : 'char'); g.box(x, 136, 74, 30, on ? 'green' : 'dgray'); g.text(sign, x + 38, 145, on ? 'white' : 'gray', { align: 'center', scale: 2 }); };
        btn(74, '-', bet.value > bet.lim.min); btn(W - 78, '+', bet.value < bet.lim.max);
        g.text(fmt(bet.value), mid, 138, 'lime', { align: 'center', scale: 2 });
        g.text('até ' + fmt(bet.lim.max), mid, 157, 'gray', { align: 'center' });
      }
      menu.place(74, menu.y, W - 76).draw(g);
      SR.ui.statusBar(g, 'DRIVE-IN BIG LU');
    }
  };
})(window.SR = window.SR || {});
