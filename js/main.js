/* Entrada do programa: escala da tela, teclado, mouse e toque. */
(function (SR) {
  'use strict';
  const canvas = document.getElementById('screen'), body = document.body, root = document.documentElement;
  const game = SR.game;

  function resize() {
    const pad = getComputedStyle(body), px = k => parseFloat(pad[k]) || 0, dpr = window.devicePixelRatio || 1;
    const w = (root.clientWidth - px('paddingLeft') - px('paddingRight')) * dpr;
    const h = (window.innerHeight - px('paddingTop') - px('paddingBottom')) * dpr;
    let s = Math.min(w / SR.view.MIN, h / SR.view.h);
    // pixels inteiros quando a perda de área é pequena
    if (s >= 1 && Math.floor(s) / s > .93) s = Math.floor(s);
    const wide = Math.max(SR.view.MIN, Math.min(SR.view.MAX, Math.floor(w / s / 4 + .01) * 4));
    game.resize(wide);
    canvas.style.width = wide * s / dpr + 'px';
    canvas.style.height = SR.view.h * s / dpr + 'px';
  }

  /* ---------- teclado ---------- */
  const KEYS = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Enter: 'ok', NumpadEnter: 'ok', Space: 'clutch', Escape: 'back', Backspace: 'back'
  };
  const translate = k => game.screens[game.name].racing && !game.modal ? ({ up: 'gas', right: 'clutch', left: 'down' }[k] || k) : (k === 'clutch' ? 'ok' : k);
  const down = {};
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM' && !e.repeat && !(game.modal && game.modal.type)) { SR.audio.init(); SR.audio.change('mute', !SR.audio.cfg.mute); return; }
    // enquanto se digita o nome, as letras vão para a janela
    if (game.modal && game.modal.type && game.modal.type(e.key)) { e.preventDefault(); return; }
    const k = KEYS[e.code];
    if (!k) return;
    e.preventDefault();
    if (e.repeat) {
      if (['up', 'down', 'left', 'right'].includes(k) && down[e.code] !== 'gas') { game.release(down[e.code]); game.press(down[e.code]); }
      return;
    }
    down[e.code] = translate(k);
    game.press(down[e.code]);
  });
  window.addEventListener('keyup', e => { if (down[e.code]) { game.release(down[e.code]); delete down[e.code]; } });
  window.addEventListener('blur', () => { for (const k in game.held) game.release(k); for (const c in down) delete down[c]; fingers.clear(); });

  /* ---------- mouse e toque: a janela inteira responde ---------- */
  const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SR.view.w, (e.clientY - r.top) / r.height * SR.view.h]; };
  const fingers = new Map();
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') game.pointer('move', ...pos(e)); });
  window.addEventListener('pointerdown', e => {
    SR.touch = e.pointerType !== 'mouse';
    const at = pos(e), k = game.zone(...at);
    if (!k) return game.pointer('down', ...at);
    game.release(k);
    fingers.set(e.pointerId, k);
    game.press(k);
  });
  ['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => {
    const k = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    if (k && ![...fingers.values()].includes(k)) game.release(k);
  }));
  // no toque, o navegador só libera o som ao levantar o dedo
  window.addEventListener('pointerup', SR.audio.init);
  window.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('resize', resize);
  SR.touch = window.matchMedia('(pointer: coarse)').matches;
  resize();
  game.start(canvas);
})(window.SR = window.SR || {});
