/* Mapa de Vale Cromado: escolha do destino e o trajeto até lá.
   Coordenadas na base de 320; ox centraliza em telas largas. */
(function (SR) {
  'use strict';
  /* x, y: centro do quarteirão na tela; sign: altura do letreiro;
     at: parada no anel de ruas em volta do drive-in */
  const PLACES = [
    { id: 'garage', name: 'GARAGEM', x: 48, y: 61, sign: 28, at: 392, neon: 'orange', info: 'Seu carro, suas contas e sua cama.' },
    { id: 'drivein', name: 'DRIVE-IN', x: 160, y: 113, sign: 62, at: 250, neon: 'pink', info: 'Batata frita, neon e gente querendo correr.' },
    { id: 'shop', name: 'OFICINA', x: 272, y: 61, sign: 28, at: 56, neon: 'cyan', closed: 'FECHADA', info: 'Fechada: abre na Fase 2.' },
    { id: 'strip', name: 'PISTA', x: 48, y: 165, sign: 116, at: 290, neon: 'lime', info: 'Treino livre: marque tempo sem apostar.' },
    { id: 'lot', name: 'USADOS', x: 272, y: 165, sign: 116, at: 168, neon: 'yellow', closed: 'FECHADO', info: 'Fechado: abre na Fase 2.' }
  ];
  const MOVES = { left: [0, 0, 1, 3, 3], right: [2, 2, 2, 4, 4], up: [0, 0, 2, 0, 2], down: [3, 3, 4, 3, 4] };
  const C = SR.city, LAP = C.SIDE;
  let sel, pos, goal = null, dir = 1, t = 0;

  const index = id => PLACES.findIndex(p => p.id === id);
  function drive() {
    const p = PLACES[sel];
    if (p.closed) { SR.audio.play('deny'); SR.ui.message(p.name[0] + p.name.slice(1).toLowerCase() + ' ' + p.closed.toLowerCase() + ' por enquanto. A placa diz: "Abrimos na Fase 2".'); return; }
    SR.audio.play('leave');
    const ahead = ((p.at - pos) % LAP + LAP) % LAP;
    dir = ahead <= LAP / 2 ? 1 : -1;                       // pelo lado mais curto
    goal = dir > 0 ? ahead : LAP - ahead;
  }
  function arrive() {
    const p = PLACES[sel];
    goal = null;
    SR.state.data.location = p.id;
    if (p.id === 'garage') { SR.game.go('garage', { newDay: SR.night }); SR.night = false; }
    if (p.id === 'drivein') { SR.night = true; SR.game.go('drivein', { arrive: true }); }
    if (p.id === 'strip') SR.game.go('race', { practice: true });
  }

  function drawCar(g, u, v, along, d, color, own) {
    const paint = SR.gfx.PAINT[color], a = along === 'u' ? [10, 5] : [5, 10], b = along === 'u' ? [5, 4] : [4, 5];
    const box = (h, z0, z1, top, left, right) => {
      const p = (du, dv, z) => C.P(u + du, v + dv, z), [x, y] = h;
      g.poly([p(-x, y, z0), p(x, y, z0), p(x, y, z1), p(-x, y, z1)], left);
      g.poly([p(x, -y, z0), p(x, y, z0), p(x, y, z1), p(x, -y, z1)], right);
      g.poly([p(-x, -y, z1), p(x, -y, z1), p(x, y, z1), p(-x, y, z1)], top);
    };
    // facho dos faróis
    const f = n => along === 'u' ? [d * n, 0] : [0, d * n], w = k => along === 'u' ? [0, k] : [k, 0];
    for (let n = 12; n < 34; n += 1) for (let k = -n / 4; k <= n / 4; k += 1) {
      const q = C.P(u + f(n)[0] + w(k)[0], v + f(n)[1] + w(k)[1]), X = Math.round(q[0]), Y = Math.round(q[1]);
      if (((X + Y) & 1) === 0) g.rect(X, Y, 1, 1, n < 20 ? 'yellow' : 'tan');
    }
    box(a, 1, 6, paint[1], paint[2], paint[3]); box(b, 6, 10, paint[1], 'sky', 'night');
    if (own && Math.floor(t * 3) % 2) { const [x, y] = C.P(u, v, 15); g.poly([[x - 4, y - 6], [x + 5, y - 6], [x, y]], 'yellow'); }
  }

  SR.night = false;   // já saiu para correr hoje? voltar para casa encerra o dia
  SR.game.screens.map = {
    bar: true,
    enter() {
      SR.audio.music.play();
      const from = Math.max(0, index(SR.state.data.location));
      goal = null; pos = PLACES[from].at; dir = 1;
      sel = from === 0 ? 1 : 0;
    },
    key(k) {
      if (goal !== null) return;
      if (k === 'ok') return drive();
      if (k === 'back') { sel = 0; return drive(); }
      if (MOVES[k]) { sel = MOVES[k][sel]; SR.audio.play('move'); }
    },
    tap(x, y) {
      if (goal !== null || y < 24) return;
      x -= SR.view.w - 320 >> 1;
      const near = p => Math.hypot(p.x - x, (p.y - y) * 1.6);
      const p = PLACES.slice().sort((a, b) => near(a) - near(b))[0];
      if (near(p) < 85) { sel = PLACES.indexOf(p); drive(); }
    },
    update(dt) {
      t += dt;
      if (goal === null) return;
      const step = Math.min(goal, 190 * dt);
      pos += step * dir; goal -= step;
      if (goal <= 0) arrive();
    },
    draw(g) {
      const W = SR.view.w, car = SR.state.car();
      g.image(SR.scenes.get('map'), 0, 0);
      g.ctx.save(); g.ctx.translate(W - 320 >> 1, 0);
      // trânsito nas avenidas de fora
      const far = (t * 34) % 900 - 450;
      drawCar(g, far, -C.R + 5, 'u', 1, 'blue'); drawCar(g, C.R - 5, 300 - (t * 27) % 700, 'v', -1, 'orange');
      const at = C.ring(pos), side = pos % LAP;
      // no anel, metade dos trechos corre no sentido contrário do eixo
      drawCar(g, at.u, at.v, at.along, ((side + LAP) % LAP < LAP / 2 ? 1 : -1) * dir, car ? car.color : 'gray', true);
      PLACES.forEach((p, i) => {
        const w = SR.gfx.textWidth(p.name) + 10, x = p.x - (w >> 1), on = i === sel, dim = p.closed || Math.floor(t * 9 + i * 5) % 37 === 0;
        g.rect(p.x - w / 2 + 6, p.sign + 13, 1, 7, 'gray'); g.rect(p.x + w / 2 - 7, p.sign + 13, 1, 7, 'gray');
        g.rect(x, p.sign, w, 13, on ? 'red' : 'black'); g.box(x, p.sign, w, 13, on ? 'yellow' : dim ? 'dgray' : p.neon);
        g.text(p.name, x + 5, p.sign + 3, on ? 'white' : dim ? 'gray' : p.neon);
        if (p.closed) { const cw = SR.gfx.textWidth(p.closed) + 8; g.rect(p.x - cw / 2, p.y + 6, cw, 11, 'cream'); g.box(Math.round(p.x - cw / 2), p.y + 6, cw, 11, 'dred'); g.text(p.closed, p.x, p.y + 8, 'dred', { align: 'center' }); }
      });
      g.ctx.restore();
      g.rect(0, 186, W, 14, 'black'); g.rect(0, 186, W, 1, 'amber');
      g.text(PLACES[sel].info, W / 2, 190, 'white', { align: 'center' });
      SR.ui.statusBar(g, 'VALE CROMADO');
    }
  };
})(window.SR = window.SR || {});
