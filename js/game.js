/* Laço principal, troca de telas com dissolução, janelas e entrada. */
(function (SR) {
  'use strict';
  const { Surface, makeCanvas } = SR.gfx, view = SR.view;
  const screens = {}, modals = [], held = {};
  let g, current = null, currentName = '', prev, trans = 1, last = 0;

  function go(name, params) {
    prev.ctx.drawImage(g.canvas, 0, 0);
    trans = 0;
    if (current && current.exit) current.exit();
    modals.length = 0;
    current = screens[name]; currentName = name;
    if (current.enter) current.enter(params || {});
  }

  function draw() {
    g.ctx.setTransform(1, 0, 0, 1, 0, 0);
    current.draw(g);
    for (const m of modals) m.draw(g);
    if (trans < 1) {
      for (let y = 0; y < view.h; y += 20) for (let x = 0; x < view.w; x += 20) {
        if (((x * 7 + y * 13 + (x * y) / 20) % 97) / 97 >= trans) g.ctx.drawImage(prev.canvas, x, y, 20, 20, x, y, 20, 20);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);          // primeiro: um erro isolado não congela o jogo
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    if (trans < 1) trans = Math.min(1, trans + dt * 3.5);
    if (current.update) current.update(dt, modals.length > 0);
    draw();
  }

  function press(k) {
    SR.audio.init();
    if (held[k]) return;
    held[k] = true;
    if (trans < .5) return;
    if (modals.length) modals[modals.length - 1].key(k); else if (current.key) current.key(k);
  }
  const release = k => { held[k] = false; };

  /* Na corrida, a tela vira pedal: devolve a tecla da região tocada. */
  const zone = (x, y) => !modals.length && current.zone ? current.zone(x, y) : null;

  const target = () => modals.length ? modals[modals.length - 1] : current;
  function pointer(type, x, y) {
    const t = target();
    if (type === 'move') { if (t.menu) t.menu.hover(x, y); return; }
    SR.audio.init();
    if (trans < .5) return;
    // VOLTAR da barra de status, sempre no mesmo canto
    if (!modals.length && current.bar && x < 52 && y < 24) return current.key('back');
    if (t.menu && t.menu.tap(x, y)) return;
    if (t.tap) t.tap(x, y);
  }

  SR.game = {
    screens, held, go, press, release, pointer, zone,
    get name() { return currentName; },
    get modal() { return modals[modals.length - 1] || null; },
    back() { press('back'); release('back'); },
    openModal: m => modals.push(m),
    closeModal(m) { const i = modals.indexOf(m); if (i >= 0) modals.splice(i, 1); },
    /* Girou ou redimensionou: ajusta a largura e encerra a transição. */
    resize(w) {
      trans = 1;
      if (w === view.w) return;
      view.w = w;
      for (const c of g ? [g, prev] : []) { c.canvas.width = w; c.ctx.imageSmoothingEnabled = false; }
    },
    start(canvas) {
      canvas.width = view.w; canvas.height = view.h;
      g = new Surface(canvas);
      prev = new Surface(makeCanvas(view.w, view.h));
      go('title');
      requestAnimationFrame(frame);
    }
  };
})(window.SR = window.SR || {});
