/* Entrada do programa: escala da tela, teclado, mouse e toque. */
(function (SR) {
  'use strict';
  const canvas = document.getElementById('screen'), body = document.body, root = document.documentElement;
  const game = SR.game;

  function setTouch() {
    if (body.classList.contains('touch')) return;
    body.classList.add('touch');
    resize();
  }

  function resize() {
    const w = root.clientWidth, h = window.innerHeight, dpr = window.devicePixelRatio || 1;
    const touch = body.classList.contains('touch'), portrait = h > w;
    body.classList.toggle('portrait', portrait);
    body.classList.toggle('landscape', !portrait);
    const availW = touch && !portrait ? w - 212 : w, availH = touch && portrait ? h * .6 : h;
    let s = Math.min(availW / 320, availH / 200) * dpr;
    // pixels inteiros quando a perda de área é pequena
    if (Math.floor(s) >= 1 && Math.floor(s) / s > .86) s = Math.floor(s);
    canvas.style.width = 320 * s / dpr + 'px';
    canvas.style.height = 200 * s / dpr + 'px';
  }

  /* ---------- teclado ---------- */
  const KEYS = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Enter: 'ok', NumpadEnter: 'ok', Space: 'clutch', Escape: 'back', Backspace: 'back'
  };
  const translate = k => game.screens[game.name].touch === 'race' && !game.modal ? (k === 'up' ? 'gas' : k) : (k === 'clutch' ? 'ok' : k);
  const down = {};
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM' && !e.repeat) { SR.audio.init(); SR.audio.change('mute', !SR.audio.cfg.mute); return; }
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
  window.addEventListener('blur', () => { for (const k in game.held) game.release(k); for (const c in down) delete down[c]; });

  /* ---------- mouse e toque na tela ---------- */
  const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 200]; };
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') game.pointer('move', ...pos(e)); });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') setTouch();
    game.pointer('down', ...pos(e));
  });
  window.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- botões de toque ---------- */
  document.querySelectorAll('.pad button').forEach(b => {
    const label = b.dataset.label, w = SR.gfx.textWidth(label), arrow = label.length === 1;
    const c = SR.gfx.makeCanvas(w + 2, 12), k = b.dataset.key, scale = arrow ? 3 : 2;
    new SR.gfx.Surface(c).text(label, 1, 3, 'white');
    c.style.width = (w + 2) * scale + 'px';
    b.appendChild(c);
    const off = () => { b.classList.remove('down'); game.release(k); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); game.press(k); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
  });

  window.addEventListener('resize', () => { resize(); game.settle(); });
  if (window.matchMedia('(pointer: coarse)').matches) body.classList.add('touch');
  resize();
  game.start(canvas);
})(window.SR = window.SR || {});
