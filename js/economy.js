/* Dinheiro, apostas, reputação e bicos. */
(function (SR) {
  'use strict';
  const JUNK_PRICE = 150;
  const fmt = n => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');

  const JOBS = [
    ['Você lavou carros o dia inteiro no posto.', 35],
    ['Você entregou jornais antes do sol nascer.', 25],
    ['Você descarregou um caminhão de melancias.', 45],
    ['Você trocou pneus na borracharia da esquina.', 40]
  ];

  SR.economy = {
    fmt, JUNK_PRICE,
    carValue: c => Math.round(SR.data.cars[c.model].price * (.4 + .6 * c.cond / 100) / 5) * 5,

    work() {
      const d = SR.state.data, job = JOBS[Math.floor(Math.random() * JOBS.length)];
      d.money += job[1];
      SR.state.nextDay();
      return `${job[0]}\nGanhou ${fmt(job[1])}. O dia acabou.`;
    },

    buyJunk() {
      const d = SR.state.data;
      if (d.money < JUNK_PRICE) return false;
      d.money -= JUNK_PRICE;
      SR.state.addCar({ model: 'pioneer', color: 'gray', cond: 70 });
      SR.state.save();
      return true;
    },

    /* A aposta sai do bolso antes da largada: fechar a página no meio da
       corrida conta como derrota. */
    stake(opp, bet) {
      const d = SR.state.data;
      d.pending = { opp: opp.id, bet: bet.cash, pink: bet.pink, car: d.current };
      SR.state.save();
    },

    settle(won, info) {
      const d = SR.state.data, p = d.pending, o = SR.opponents.get(p.opp), s = d.opponents[p.opp];
      const mine = d.cars.find(c => c.id === p.car), out = { won, cash: p.bet, pink: p.pink, repBefore: d.rep, crowned: false };
      d.pending = null;
      if (won) {
        const fresh = s.beaten === 0;
        let gain = fresh ? 4 : s.beaten < 3 ? 2 : 1;
        if (p.pink) gain += 3;
        if (o.rep >= d.rep) gain += 2;
        d.rep = Math.min(100, d.rep + gain);
        s.beaten++; d.wins++;
        d.money += p.bet; s.money -= p.bet;
        if (p.pink) {
          out.car = SR.state.addCar(s.car);
          s.car = null; s.away = d.day + 3;
        }
        if (o.id === 'duque' && !d.crowned) { d.crowned = true; out.crowned = true; }
      } else {
        d.rep = Math.max(0, d.rep - (p.pink ? 3 : 1));
        s.lostTo++; d.losses++;
        d.money -= p.bet; s.money += p.bet;
        if (p.pink && mine) { out.car = mine; SR.state.removeCar(mine.id); }
      }
      out.rep = d.rep - out.repBefore;
      if (info && info.et && (!d.bestEt || info.et < d.bestEt)) d.bestEt = info.et;
      d.history.unshift({ day: d.day, opp: o.id, won, cash: p.bet, pink: p.pink, et: info && info.et || null });
      d.history.length = Math.min(d.history.length, 50);
      SR.state.save();
      return out;
    }
  };
})(window.SR = window.SR || {});
