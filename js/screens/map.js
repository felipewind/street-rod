/* Mapa de Vale Cromado: escolha do destino e o trajeto até lá.
   Coordenadas na base de 320; ox centraliza em telas largas. */
(function (SR) {
  'use strict';
  /* x, y: centro do lote na tela; sign: altura da placa; door: entrada na avenida */
  const PLACES = [
    { id: 'garage', name: 'GARAGEM', x: 48, y: 62, sign: 29, door: 66, stop: 85, info: 'Seu carro, suas contas e sua cama.' },
    { id: 'drivein', name: 'DRIVE-IN', x: 160, y: 62, sign: 29, door: 160, stop: 80, info: 'Batata frita, neon e gente querendo correr.' },
    { id: 'shop', name: 'OFICINA', x: 264, y: 62, sign: 29, door: 262, stop: 80, closed: 'FECHADA', info: 'Oficina fechada: abre na Fase 2.' },
    { id: 'strip', name: 'PISTA', x: 102, y: 152, sign: 170, door: 102, stop: 134, info: 'Treino livre: marque tempo sem apostar.' },
    { id: 'lot', name: 'USADOS', x: 262, y: 152, sign: 171, door: 262, stop: 134, closed: 'FECHADO', info: 'Usados fechado: abre na Fase 2.' }
  ];
  const MOVES = { left: [0, 0, 1, 3, 3], right: [2, 2, 2, 4, 4], up: [0, 0, 2, 0, 2], down: [3, 3, 4, 3, 4] };
  const T = SR.town, LANE = [T.ROAD.mid + 5, T.ROAD.mid - 5];   // mão direita: indo para a direita, e voltando
  let sel, at, path = null, dir = 3, t = 0;

  const index = id => PLACES.findIndex(p => p.id === id);
  function drive() {
    const p = PLACES[sel];
    if (p.closed) { SR.audio.play('deny'); SR.ui.message(p.name[0] + p.name.slice(1).toLowerCase() + ' ' + p.closed.toLowerCase() + ' por enquanto. A placa diz: "Abrimos na Fase 2".'); return; }
    SR.audio.play('leave');
    // sai do lote, segue pela mão certa da avenida e entra no destino
    const y = LANE[p.door >= at.x ? 0 : 1];
    path = p.door === at.x ? [[p.door, p.stop]] : [[at.x, y], [p.door, y], [p.door, p.stop]];
  }
  function arrive() {
    const p = PLACES[sel];
    path = null;
    SR.state.data.location = p.id;
    if (p.id === 'garage') { SR.game.go('garage', { newDay: SR.night }); SR.night = false; }
    if (p.id === 'drivein') { SR.night = true; SR.game.go('drivein', { arrive: true }); }
    if (p.id === 'strip') SR.game.go('race', { practice: true });
  }

  SR.night = false;   // já saiu para correr hoje? voltar para casa encerra o dia
  SR.game.screens.map = {
    bar: true,
    enter() {
      SR.audio.music.play();
      const from = Math.max(0, index(SR.state.data.location));
      const p = PLACES[from];
      path = null; at = { x: p.door, y: p.stop }; dir = p.y < T.ROAD.mid ? 1 : 3;
      sel = from === 0 ? 1 : 0;
    },
    key(k) {
      if (path) return;
      if (k === 'ok') return drive();
      if (k === 'back') { sel = 0; return drive(); }
      if (MOVES[k]) { sel = MOVES[k][sel]; SR.audio.play('move'); }
    },
    tap(x, y) {
      if (path || y < 24) return;
      x -= SR.view.w - 320 >> 1;
      const near = p => Math.hypot(p.x - x, (p.y - y) * 1.6);
      const p = PLACES.slice().sort((a, b) => near(a) - near(b))[0];
      if (near(p) < 85) { sel = PLACES.indexOf(p); drive(); }
    },
    update(dt) {
      t += dt;
      let step = 170 * dt;
      while (path && step > 0) {
        const [x, y] = path[0], dx = x - at.x, dy = y - at.y, d = Math.abs(dx) + Math.abs(dy);
        if (d) dir = dx > 0 ? 0 : dx < 0 ? 2 : dy > 0 ? 1 : 3;
        const k = d ? Math.min(1, step / d) : 1;
        at.x += dx * k; at.y += dy * k; step -= d;
        if (k === 1) { path.shift(); if (!path.length) return arrive(); }
      }
    },
    draw(g) {
      const W = SR.view.w, car = SR.state.car();
      g.image(SR.scenes.get('map'), 0, 0);
      g.ctx.save(); g.ctx.translate(W - 320 >> 1, 0);
      // trânsito da avenida
      const run = (v, k) => (((t * v + k) % 760) + 760) % 760 - 220;
      T.car(g, run(46, 330), LANE[0], 0, 'yellow'); T.car(g, 320 - run(38, 120), LANE[1], 2, 'purple');
      T.car(g, at.x, at.y, dir, car ? car.color : 'gray');
      if (!path && Math.floor(t * 2.5) % 2) { const x = Math.round(at.x), y = Math.round(at.y) - 12; g.poly([[x - 5, y - 7], [x + 6, y - 7], [x + 1, y]], 'black'); g.poly([[x - 3, y - 6], [x + 4, y - 6], [x + 1, y - 1]], 'yellow'); }
      PLACES.forEach((p, i) => {
        const w = SR.gfx.textWidth(p.name) + 12, x = p.x - (w >> 1), on = i === sel;
        g.rect(x + 2, p.sign + 2, w, 13, 'rgba(8,10,28,.45)');
        g.rect(x, p.sign, w, 13, on ? 'red' : p.closed ? 'dgray' : 'cream'); g.box(x, p.sign, w, 13, on ? 'yellow' : 'black');
        g.text(p.name, x + 6, p.sign + 3, on ? 'white' : p.closed ? 'lgray' : 'black');
      });
      g.ctx.restore();
      g.rect(0, 186, W, 14, 'black'); g.rect(0, 186, W, 1, 'amber');
      g.text(PLACES[sel].info, W / 2, 190, 'white', { align: 'center' });
      SR.ui.statusBar(g, 'VALE CROMADO');
    }
  };
})(window.SR = window.SR || {});
