/* Estado da partida e operações básicas sobre ele. */
(function (SR) {
  'use strict';
  const START_MONEY = 350;
  let data = null;

  const RANKS = [[0, 'Anônimo'], [8, 'Novato'], [20, 'Conhecido'], [38, 'Respeitado'], [60, 'Temido'], [85, 'Lenda']];

  function fresh() {
    const d = {
      version: SR.storage.VERSION, money: START_MONEY, day: 1, rep: 0, location: 'garage', crowned: false,
      cars: [], current: null, nextId: 1, opponents: {}, history: [], wins: 0, losses: 0, bestEt: null, pending: null
    };
    for (const o of SR.data.opponents) {
      d.opponents[o.id] = { car: { model: o.car, color: o.color, cond: 90 }, money: o.money, beaten: 0, lostTo: 0, away: 0 };
    }
    return d;
  }

  SR.state = {
    get data() { return data; },
    newGame(name) {
      data = fresh();
      data.name = name || 'Piloto';
      this.addCar({ model: 'pioneer', color: 'gray', cond: 84 });
      this.save();
    },
    load() {
      const d = SR.storage.load();
      if (!d) return false;
      data = d;
      return true;
    },
    save: () => SR.storage.save(data),
    addCar(car) {
      const c = { id: data.nextId++, model: car.model, color: car.color, cond: car.cond };
      data.cars.push(c);
      if (data.current === null) data.current = c.id;
      return c;
    },
    removeCar(id) {
      data.cars = data.cars.filter(c => c.id !== id);
      if (data.current === id) data.current = data.cars.length ? data.cars[0].id : null;
    },
    car: () => data.cars.find(c => c.id === data.current) || null,
    rank: () => data.crowned ? 'Rei da rua' : RANKS.filter(r => data.rep >= r[0]).pop()[1],
    /* passa um dia: os adversários recuperam dinheiro e quem estava fora volta */
    nextDay() {
      data.day++;
      for (const o of SR.data.opponents) {
        const s = data.opponents[o.id];
        if (s.money < o.money) s.money = Math.min(o.money, s.money + Math.ceil(o.money * .25));
        if (s.away && data.day >= s.away) { s.away = 0; if (!s.car) s.car = SR.opponents.replacementCar(o); }
      }
      this.save();
    }
  };
})(window.SR = window.SR || {});
