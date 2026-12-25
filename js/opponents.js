/* População de pilotos: quem está na rua, o que aceitam e como respondem. */
(function (SR) {
  'use strict';
  const list = SR.data.opponents;
  const status = o => SR.state.data.opponents[o.id];
  const carName = c => { const m = SR.data.cars[c.model]; return `${m.make} ${m.model} ${m.year}`; };
  const value = c => SR.economy.carValue(c);

  SR.opponents = {
    get: id => list.find(o => o.id === id),
    status, carName,

    /* Sorteia até 3 pilotos presentes. Garante ao menos um que aceite correr. */
    gather(exclude) {
      const rep = SR.state.data.rep, here = list.filter(o => status(o).car && !status(o).away);
      const near = here.filter(o => o.rep <= rep + 14);
      const weight = o => (o.rep <= rep ? 1 + Math.max(0, 3 - (rep - o.rep) / 12) : .8) * (exclude && exclude.includes(o.id) ? .15 : 1);
      const picks = [], pool = near.slice();
      const take = from => {
        let r = Math.random() * from.reduce((s, o) => s + weight(o), 0);
        const o = from.find(p => (r -= weight(p)) <= 0) || from[from.length - 1];
        picks.push(o.id); pool.splice(pool.indexOf(o), 1);
      };
      const willing = pool.filter(o => o.rep <= rep);
      if (willing.length) take(willing);
      while (picks.length < 3 && pool.length) take(pool);
      return picks.sort(() => Math.random() - .5);
    },

    snubs: o => SR.state.data.rep < o.rep,

    cashLimits(o) {
      const s = status(o), d = SR.state.data, top = Math.min(o.bet[1], s.money);
      const step = o.bet[1] <= 100 ? 10 : o.bet[1] <= 600 ? 25 : 100;
      const min = Math.min(o.bet[0], Math.max(step, s.money));
      return { min, max: Math.min(top, d.money), step, broke: s.money < o.bet[0], poor: d.money < min };
    },

    /* Aposta pelo documento: null se aceita, ou a frase de recusa. */
    pinkRefusal(o, car) {
      const s = status(o), ratio = value(car) / value(s.car);
      if (s.beaten + s.lostTo === 0) return 'Documento? Primeiro uma por dinheiro. Depois a gente conversa.';
      if (ratio < .42) return 'Meu carro contra essa lata? Nem de brincadeira.';
      if (o.aggr < .6 && s.beaten === 0) return 'Já ganhei de você uma vez. Para que arriscar meu carro?';
      return null;
    },

    /* Quem perdeu o carro volta dias depois com o modelo logo abaixo. */
    replacementCar(o) {
      const byPrice = Object.values(SR.data.cars).sort((a, b) => a.price - b.price);
      const i = byPrice.findIndex(c => c.id === o.car);
      return { model: byPrice[Math.max(0, i - 1)].id, color: o.color, cond: 80 };
    },

    describe(o) {
      const m = SR.data.cars[status(o).car.model];
      return `${o.brag} ${m.cyl === 8 ? 'V8' : 'Seis em linha'}, ${(m.cc / 1000).toFixed(1).replace('.', ',')} litros, ${m.gears.length} marchas.`;
    }
  };
})(window.SR = window.SR || {});
