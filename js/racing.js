/* Física simplificada da arrancada e o piloto automático dos adversários.
   Sem dependência de tela: tudo aqui pode rodar isolado. */
(function (SR) {
  'use strict';
  const DT = 1 / 120, TRACK = 402.3, IDLE = 800;
  const G = 9.81, AIR = .55, ROLL = .015, EFF = .84, INERTIA = .32;
  const RPM = 60 / (2 * Math.PI);

  /* Junta modelo e estado de conservação na ficha que a física usa. */
  function spec(car) {
    const m = SR.data.cars[car.model];
    const wear = .85 + .15 * (car.cond === undefined ? 100 : car.cond) / 100;
    const s = Object.assign({}, m, { cv: m.cv * wear, kgfm: m.kgfm * wear, cond: car.cond });
    s.radius = .33;
    s.tMax = s.kgfm * 9.807 * .92;                                     // N·m
    s.tPow = Math.min(s.tMax * .97, s.cv * 735.5 * .92 / (s.rpmP / RPM));
    s.limit = s.red + 250;
    return s;
  }

  function torque(s, rpm) {
    if (rpm > s.limit) return 0;
    if (rpm < s.rpmT) { const d = (s.rpmT - rpm) / s.rpmT; return s.tMax * (1 - .7 * d * d); }
    const k = (rpm - s.rpmT) / (s.rpmP - s.rpmT);
    return Math.max(0, s.tMax - (s.tMax - s.tPow) * k * k);
  }

  class Racer {
    constructor(s) {
      this.s = s;
      this.x = 0; this.v = 0; this.a = 0; this.gear = 0;
      this.w = IDLE / RPM; this.throttle = 0;
      this.staged = true; this.slipping = true; this.spinning = false;
      this.shiftT = 0; this.vMax = 0; this.finish = null;
    }
    get rpm() { return this.w * RPM; }
    get kmh() { return this.v * 3.6; }
    get shifting() { return this.shiftT > 0; }
    ratio() { return this.s.gears[this.gear] * this.s.final; }

    launch() { if (this.staged) { this.staged = false; this.slipping = true; return true; } return false; }

    shift(dir) {
      const g = this.gear + dir;
      // no meio de uma troca só vale voltar atrás
      if (this.staged || (this.shifting && dir === this.lastDir) || g < 0 || g >= this.s.gears.length) return false;
      if (dir < 0 && this.v / this.s.radius * this.s.gears[g] * this.s.final * RPM > this.s.limit) return false;
      this.gear = g; this.lastDir = dir;
      this.shiftT = this.s.shift;
      this.spinning = false;
      return true;
    }

    step(dt) {
      const s = this.s, k = this.ratio(), R = s.radius, wWheel = this.v / R * k, thr = this.throttle;
      let F = 0, mass = s.kg + 75;
      const brake = s.tMax * (.08 + .22 * this.rpm / s.red) * (1 - thr);
      // acoplado e além do limite, o corte de giro tira a força
      const cut = !this.staged && !this.slipping && this.shiftT <= 0 && wWheel * RPM > s.limit;
      const te = (cut ? 0 : torque(s, this.rpm) * thr) - brake;
      this.spinning = false;

      if (this.staged) {
        this.w += te * .32 / INERTIA * dt;
      } else if (this.shiftT > 0) {
        this.shiftT -= dt;
        const goal = Math.max(wWheel, IDLE / RPM), max = 900 * dt;
        this.w += Math.max(-max, Math.min(max, goal - this.w));
        this.slipping = true;
      } else {
        const N = s.kg * G * (.5 + .2 * Math.max(0, this.a) / G);
        const grip = s.grip * N;
        // quanto mais giro sobrando na largada, menos o pneu e a embreagem seguram
        const over = Math.min(1, Math.max(0, this.w - wWheel) * RPM / 4500);
        const slide = grip * (.92 - .20 * over);
        if (this.slipping) {
          // com giro baixo o piloto queima embreagem em vez de deixar o motor afogar
          const bite = Math.max(0, Math.min(1, (this.rpm - IDLE) / 1500));
          const clutch = s.tMax * (1.75 - .60 * over) * bite * k * EFF / R;
          F = Math.min(clutch, slide) * (.65 + .35 * bite);
          this.w += (te - F * R / (k * EFF)) / INERTIA * dt;
          this.spinning = this.w > wWheel * 1.1 && slide <= clutch;
          if (this.w * RPM < IDLE) {                                   // quase apagou
            this.w = IDLE / RPM;
            F = Math.min(F, torque(s, IDLE) * thr * .7 * k * EFF / R);
            this.spinning = false;
          }
          if (this.w <= wWheel) { this.w = wWheel; this.slipping = false; }
        } else {
          this.w = wWheel;
          F = te * k * EFF / R;
          mass += INERTIA * (k / R) * (k / R);
          if (F > grip) { this.slipping = true; this.w = wWheel * 1.03; F = slide; }
          else if (this.w * RPM < IDLE) { this.slipping = true; this.w = IDLE / RPM; }
        }
      }
      if (this.w * RPM > s.limit) this.w = (s.limit - 90) / RPM;       // corte de giro
      if (this.w * RPM < IDLE * .9) this.w = IDLE * .9 / RPM;

      const drag = this.v > 0 ? AIR * this.v * this.v + ROLL * s.kg * G : 0;
      this.a = (F - drag) / mass;
      if (this.brakes) this.a = Math.min(this.a, -6);
      this.v = Math.max(0, this.v + this.a * dt);
      this.x += this.v * dt;
      this.vMax = Math.max(this.vMax, this.v);
    }
  }

  /* Giro ideal de largada e números da ficha, medidos na própria física. */
  const memo = {};
  function runPerfect(s, launchRpm, dist) {
    const r = new Racer(s), ai = { launchRpm, shiftRpm: Math.min(s.red - 60, s.rpmP * 1.07), ease: 1, thr: 1 };
    r.w = launchRpm / RPM; r.throttle = 1; r.launch();
    let t = 0, to100 = null, et = null;
    while (t < 90) {
      drive(r, ai);
      r.step(DT); t += DT;
      if (to100 === null && r.kmh >= 100) to100 = t;
      if (et === null && r.x >= TRACK) { et = t; if (dist) break; }
      if (et !== null && r.gear === s.gears.length - 1 && !r.shifting && !r.slipping && r.a < .02) break;
    }
    return { et, to100, top: r.vMax * 3.6 };
  }
  function measure(car) {
    const key = car.model + ':' + (car.cond === undefined ? 100 : Math.round(car.cond));
    if (memo[key]) return memo[key];
    const s = spec(car);
    let best = null, at = 0;
    for (let r = 1200; r <= s.red; r += 200) {
      const m = runPerfect(s, r, true);
      if (!best || m.et < best.et) { best = m; at = r; }
    }
    return (memo[key] = Object.assign(runPerfect(s, at), { launchRpm: at, shiftRpm: Math.min(s.red - 60, s.rpmP * 1.07) }));
  }

  function drive(r, ai) {
    if (r.spinning && ai.ease) ai.thr = Math.max(1 - .55 * ai.ease, ai.thr - .06); else ai.thr = Math.min(1, ai.thr + .03);
    r.throttle = ai.thr * (ai.push || 1);
    if (!r.shifting && !r.slipping && r.rpm >= ai.shiftRpm + (ai.err ? ai.err[r.gear] || 0 : 0)) r.shift(1);
    // patinou até o corte de giro: troca assim mesmo
    if (!r.shifting && r.slipping && r.rpm > r.s.limit - 100 && r.v > 9) r.shift(1);
  }

  /* Níveis de dificuldade. pace: quanto os adversários aceleram; rise:
     quanto os mais fortes escapam desse alívio; late: atraso extra na largada
     deles; help: o carro sobe a marcha sozinho no fim do giro e tocar antes do verde só avisa, sem queimar a largada. */
  const LEVELS = [
    { name: 'Fácil', pace: .85, rise: .1, late: .18, help: true },
    { name: 'Normal', pace: .95, late: .06, help: false },
    { name: 'Difícil', pace: 1, late: 0, help: false }
  ];
  const level = () => LEVELS[SR.audio.cfg.level] || LEVELS[0];

  const gauss = rnd => (rnd() + rnd() + rnd() - 1.5) / .75;

  /* Decide como o adversário vai guiar nesta corrida. */
  function makeAI(opp, car, rnd) {
    rnd = rnd || Math.random;
    const L = level(), m = measure(car), miss = 1 - opp.skill, s = spec(car);
    return {
      foul: rnd() < .015 + .05 * opp.aggr * miss,
      reaction: L.late + Math.max(.09, .17 + .70 * miss + gauss(rnd) * (.05 + .12 * miss)),
      launchRpm: Math.max(1000, Math.min(s.red, m.launchRpm + gauss(rnd) * 1300 * miss + 700 * miss * (opp.aggr - .4))),
      shiftRpm: m.shiftRpm,
      err: s.gears.map(() => Math.min(s.limit - 40 - m.shiftRpm, gauss(rnd) * 600 * miss - 1100 * miss)),
      ease: opp.skill, thr: 1, push: opp.push * (L.pace + (L.rise || 0) * opp.skill)
    };
  }

  SR.racing = { DT, TRACK, IDLE, Racer, spec, torque, measure, makeAI, drive, LEVELS, level };
})(window.SR = window.SR || {});
