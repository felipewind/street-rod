/* Mapa de Vale Cromado: escolha do destino e o trajeto até lá. */
(function (SR) {
  'use strict';
  const PLACES = [
    { id: 'garage', name: 'Garagem', x: 62, y: 66, label: 27, info: 'Seu carro, suas contas e sua cama.' },
    { id: 'drivein', name: 'Drive-in', x: 162, y: 66, label: 27, info: 'Batata frita, neon e gente querendo correr.' },
    { id: 'shop', name: 'Oficina', x: 262, y: 66, label: 29, closed: true, info: 'Fechada: abre na Fase 2.' },
    { id: 'strip', name: 'Pista', x: 102, y: 146, label: 171, info: 'Treino livre: marque tempo sem apostar.' },
    { id: 'lot', name: 'Usados', x: 222, y: 146, label: 173, closed: true, info: 'Fechado: abre na Fase 2.' }
  ];
  const ROAD = 111;
  let sel, from, path = null, px, py, t = 0;

  const at = id => PLACES.findIndex(p => p.id === id);
  function drive() {
    const p = PLACES[sel];
    if (p.closed) { SR.audio.play('deny'); SR.ui.message(p.name + (p.id === 'shop' ? ' fechada' : ' fechado') + ' por enquanto. A placa diz: "Abrimos na Fase 2".'); return; }
    SR.audio.play('leave');
    const a = PLACES[from];
    path = sel === from ? [] : [[a.x, ROAD], [p.x, ROAD], [p.x, p.y + (p.y < ROAD ? 12 : -4)]];
  }
  function arrive() {
    const p = PLACES[sel];
    path = null;
    SR.state.data.location = p.id;
    if (p.id === 'garage') SR.game.go('garage', { newDay: SR.night }), SR.night = false;
    if (p.id === 'drivein') SR.night = true, SR.game.go('drivein', { arrive: true });
    if (p.id === 'strip') SR.game.go('race', { practice: true });
  }

  SR.night = false;   // já saiu para correr hoje? voltar para casa encerra o dia
  SR.game.screens.map = {
    enter() {
      SR.audio.music.play();
      from = Math.max(0, at(SR.state.data.location)); path = null;
      sel = from === 0 ? 1 : 0;
      px = PLACES[from].x; py = PLACES[from].y + (PLACES[from].y < ROAD ? 12 : -4);
    },
    key(k) {
      if (path) return;
      if (k === 'ok') return drive();
      if (k === 'back') { sel = 0; return drive(); }
      if (k === 'left') sel = sel === 0 ? 2 : sel === 3 ? 4 : sel - 1;
      if (k === 'right') sel = sel === 2 ? 0 : sel === 4 ? 3 : sel + 1;
      if (k === 'down' && sel < 3) sel = sel === 0 ? 3 : 4; else if (k === 'up' && sel > 2) sel = sel === 3 ? 0 : 1; else if (k !== 'left' && k !== 'right') return;
      SR.audio.play('move');
    },
    tap(x, y) {
      if (path) return;
      x -= SR.view.w - 320 >> 1;
      const i = PLACES.findIndex(p => Math.abs(p.x - x) < 52 && (p.y < ROAD ? y > 24 && y < 90 : y > 134 && y < 184));
      if (i >= 0) { sel = i; drive(); }
    },
    update(dt) {
      t += dt;
      if (!path) return;
      let step = 190 * dt;
      while (path.length && step > 0) {
        const [tx, ty] = path[0], d = Math.hypot(tx - px, ty - py);
        if (d <= step) { px = tx; py = ty; step -= d; path.shift(); } else { px += (tx - px) / d * step; py += (ty - py) / d * step; step = 0; }
      }
      if (!path.length) arrive();
    },
    draw(g) {
      const W = SR.view.w;
      g.image(SR.scenes.get('map'), 0, 0);
      g.ctx.save(); g.ctx.translate(W - 320 >> 1, 0);
      PLACES.forEach((p, i) => {
        const w = SR.gfx.textWidth(p.name) + 8, on = i === sel;
        g.rect(p.x - w / 2, p.label, w, 11, on ? 'red' : 'black');
        g.text(p.name, p.x, p.label + 2, on ? 'yellow' : p.closed ? 'gray' : 'white', { align: 'center' });
        if (p.closed) { const y = p.y < ROAD ? 58 : 158; g.rect(p.x - 25, y, 50, 11, 'cream'); g.box(p.x - 25, y, 50, 11, 'dred'); g.text(p.id === 'shop' ? 'FECHADA' : 'FECHADO', p.x + 1, y + 2, 'dred', { align: 'center' }); }
      });
      if (!path && Math.floor(t * 3) % 2) { const p = PLACES[sel], y = p.y < ROAD ? 88 : 134; g.poly([[p.x - 5, y], [p.x + 5, y], [p.x, y + 6]].map(q => p.y < ROAD ? [q[0], 2 * y - q[1]] : q), 'yellow'); }
      const car = SR.state.car(), paint = SR.gfx.PAINT[car ? car.color : 'gray'], horiz = path && path.length && Math.abs(path[0][1] - py) < 1;
      const w = horiz ? 12 : 7, h = horiz ? 7 : 12;
      g.rect(px - w / 2, py - h / 2, w + 1, h + 1, 'black'); g.rect(px - w / 2, py - h / 2, w, h, paint[1]); g.rect(px - w / 2 + 2, py - h / 2 + 2, w - 4, h - 4, 'night');
      g.ctx.restore();
      g.rect(0, 186, W, 14, 'black'); g.rect(0, 186, W, 1, 'amber');
      g.text(PLACES[sel].info, W / 2, 190, 'white', { align: 'center' });
      SR.ui.statusBar(g, 'VALE CROMADO');
    }
  };
})(window.SR = window.SR || {});
