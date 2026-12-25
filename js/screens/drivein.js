/* Drive-in: carros chegam, estacionam e o jogador escolhe com quem falar. */
(function (SR) {
  'use strict';
  const S = .172, GROUND = 143;
  const stall = i => Math.round(i * (SR.view.w - 8) / 3 + (SR.view.w - 320) / 6 + 8);
  let slots = [], sel = 0, menu, t = 0, cruiser = null;
  const O = SR.opponents;

  function arrive(ids) {
    slots = ids.map((id, i) => ({ id, i, x: -130 - (2 - i) * 125, to: stall(i), leaving: false }));
    sel = Math.min(sel, slots.length - 1);
  }
  const settled = () => slots.length && slots.every(s => !s.leaving && Math.abs(s.x - s.to) < 1);

  function wait() {
    const old = slots.map(s => s.id);
    slots.forEach(s => { s.leaving = true; s.to = 9999; });
    SR.audio.play('leave');
    slots.next = O.gather(old);
  }
  function talk() {
    const s = slots[sel];
    if (!s || s.leaving || s.to - s.x > 40) return;
    SR.game.go('talk', { opp: slots[sel].id });
  }
  const leave = () => { SR.audio.play('leave'); SR.game.go('map'); };

  SR.game.screens.drivein = {
    bar: true,
    get menu() { return menu; },
    enter(p) {
      SR.audio.music.play();
      SR.state.data.location = 'drivein';
      SR.state.save();
      menu = new SR.ui.Menu({ x: 0, y: 153, w: 150, rowH: 24, items: [
        { label: 'Conversar', action: talk },
        { label: 'Esperar', action: () => { if (settled()) wait(); } },
        { label: 'Ir embora', action: leave }
      ] });
      // conversar ocupa a linha de cima; as outras duas opções dividem a de baixo
      menu.rectOf = i => i ? [menu.x + (i - 1) * 76, menu.y + 23, 74, 22] : [menu.x, menu.y, 150, 21];
      const gone = slots.some(s => !O.status(O.get(s.id)).car);
      if (p.arrive || !slots.length || gone) { sel = 0; arrive(O.gather()); }
      cruiser = null;
    },
    key(k) {
      if (k === 'left' || k === 'right') { sel = (sel + (k === 'right' ? 1 : slots.length - 1)) % slots.length; SR.audio.play('move'); }
      else if (k === 'back') leave(); else menu.key(k);
    },
    tap(x, y) {
      if (y < 90 || y > 150) return;
      const i = slots.findIndex(s => x >= s.x - 6 && x < s.x + 102);
      if (i < 0) return;
      if (i === sel) { SR.audio.play('ok'); talk(); } else { sel = i; SR.audio.play('move'); }
    },
    update(dt) {
      t += dt;
      for (const s of slots) {
        if (!s.leaving && s.to !== stall(s.i)) { s.to = stall(s.i); s.x = Math.min(s.x, s.to); }      // tela mudou de largura
        if (s.leaving) s.x += (120 + Math.max(0, s.x) * .8) * dt;
        else s.x += Math.min((s.to - s.x) * 3.2 * dt, 380 * dt);
        if (!s.leaving && s.to - s.x < .8) s.x = s.to;
      }
      if (slots.length && slots.every(s => s.leaving && s.x > SR.view.w + 10)) arrive(slots.next);
      if (!cruiser && Math.random() < dt * .12) {
        const ids = Object.keys(SR.data.cars), cols = Object.keys(SR.gfx.PAINT);
        cruiser = { m: ids[Math.floor(Math.random() * ids.length)], c: cols[Math.floor(Math.random() * cols.length)], x: SR.view.w + 10 };
      }
      if (cruiser && (cruiser.x -= 46 * dt) < -90) cruiser = null;
    },
    draw(g) {
      g.image(SR.scenes.get('drivein'), 0, 0);
      const W = SR.view.w, ox = W - 320 >> 1;
      const flick = Math.floor(t * 7) % 23 !== 0, on = Math.floor(t * 2) % 6;
      g.rect(ox + 150, 40, 90, 19, 'black'); g.box(ox + 150, 40, 90, 19, flick ? 'magenta' : 'purple');
      g.text('DRIVE-IN', ox + 195, 43, flick ? 'pink' : 'purple', { align: 'center', scale: 1, shadow: flick ? 'dred' : null });
      for (let i = 0; i < 14; i++) g.rect(ox + 153 + i * 6, 54, 3, 2, i % 6 === on ? 'yellow' : 'orange');
      if (cruiser) SR.carArt.draw(g, cruiser.m, cruiser.c, cruiser.x, 113, .12, { flip: true, roll: -cruiser.x });
      slots.forEach((s, i) => {
        const o = O.get(s.id), car = O.status(o).car;
        if (i === sel && settled()) g.rect(s.x - 4, GROUND + 3, 100, 2, 'yellow');
        if (car) SR.carArt.draw(g, car.model, car.color, s.x, GROUND, S, { roll: s.x });
        if (i === sel && settled()) { const y = 106 + Math.round(Math.sin(t * 6)); g.poly([[s.x + 42, y], [s.x + 52, y], [s.x + 47, y + 6]], 'yellow'); }
      });
      g.rect(0, 150, W, 50, 'navy'); g.rect(0, 150, W, 1, 'amber'); menu.x = W - 154;
      if (settled()) {
        const o = O.get(slots[sel].id), st = O.status(o);
        g.text(o.name, 8, 155, 'yellow'); g.text(o.kind, 8, 166, 'white'); g.text(O.carName(st.car), 8, 177, 'cyan');
        g.text(O.snubs(o) ? 'Só corre com famosos' : `Aposta de ${SR.ui.fmt(o.bet[0])} a ${SR.ui.fmt(o.bet[1])}`, 8, 188, O.snubs(o) ? 'pink' : 'lime');
      } else g.text(slots.some(s => s.leaving) ? 'A turma foi dar uma volta...' : 'Faróis entrando no pátio...', 8, 171, 'lgray');
      menu.draw(g);
      SR.ui.statusBar(g, 'DRIVE-IN BIG LU');
    }
  };
})(window.SR = window.SR || {});
