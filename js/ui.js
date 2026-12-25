/* Componentes de interface: menu, barra de status e janelas. */
(function (SR) {
  'use strict';
  const fmt = n => SR.economy.fmt(n);

  class Menu {
    /* items: [{ label, action, off }]; cols > 1 usa as setas laterais também */
    constructor(o) {
      this.x = o.x; this.y = o.y; this.w = o.w; this.rowH = o.rowH || 14; this.cols = o.cols || 1;
      this.items = o.items; this.sel = o.sel || 0;
      this.rows = Math.ceil(this.items.length / this.cols);
      this.h = this.rows * this.rowH;
    }
    rectOf(i) {
      const cw = Math.floor(this.w / this.cols);
      return [this.x + Math.floor(i / this.rows) * cw, this.y + (i % this.rows) * this.rowH, cw - (this.cols > 1 ? 2 : 0), this.rowH - 1];
    }
    draw(g) {
      this.items.forEach((it, i) => {
        const [x, y, w, h] = this.rectOf(i), on = i === this.sel;
        if (on) { g.rect(x, y, w, h, 'red'); g.rect(x, y, w, 1, 'pink'); g.rect(x, y + h - 1, w, 1, 'dred'); }
        g.text(it.label, x + 6, y + ((h - 7) >> 1), it.off ? 'gray' : on ? 'yellow' : 'white');
      });
    }
    move(d) {
      const n = this.items.length;
      this.sel = (this.sel + d + n) % n;
      SR.audio.play('move');
    }
    choose() {
      const it = this.items[this.sel];
      if (it.off) { SR.audio.play('deny'); if (typeof it.off === 'string') SR.ui.message(it.off); return; }
      SR.audio.play(it.sound || 'ok');
      it.action();
    }
    key(k) {
      if (k === 'up') this.move(-1);
      else if (k === 'down') this.move(1);
      else if (this.cols > 1 && (k === 'left' || k === 'right')) {
        const t = this.sel + (k === 'right' ? this.rows : -this.rows);
        if (t >= 0 && t < this.items.length) this.move(t - this.sel);
      } else if (k === 'ok') this.choose();
      else return false;
      return true;
    }
    hit(x, y) {
      return this.items.findIndex((_, i) => { const r = this.rectOf(i); return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; });
    }
    hover(x, y) { const i = this.hit(x, y); if (i >= 0) this.sel = i; }
    tap(x, y) { const i = this.hit(x, y); if (i < 0) return false; this.sel = i; this.choose(); return true; }
  }

  /* Janela com texto e, opcionalmente, opções. */
  function dialog(o) {
    const w = o.w || 230, lines = SR.gfx.wrap(o.text, w - 24);
    const items = o.items || [{ label: 'Continuar', action: () => {} }];
    const h = (o.title ? 18 : 6) + lines.length * 11 + 12 + items.length * 14 + 4;
    const x = (320 - w) >> 1, y = Math.max(4, (200 - h) >> 1);
    const menu = new Menu({ x: x + 8, y: y + h - items.length * 14 - 7, w: w - 16, sel: o.sel, items: items.map(it => ({
      label: it.label, off: it.off, sound: it.sound, action: () => { SR.game.closeModal(m); it.action(); }
    })) });
    const m = {
      menu,
      draw(g) {
        g.shade(0, 0, 320, 200);
        g.rect(x + 3, y + 3, w, h, 'black');
        g.panel(x, y, w, h);
        let ty = y + 8;
        if (o.title) { g.rect(x + 2, y + 2, w - 4, 13, 'dred'); g.text(o.title, 160, y + 5, 'yellow', { align: 'center' }); ty = y + 21; }
        lines.forEach((l, i) => g.text(l, x + 12, ty + i * 11, 'white'));
        menu.draw(g);
      },
      key(k) {
        if (k === 'back') { const last = items[items.length - 1]; SR.audio.play('back'); SR.game.closeModal(m); last.action(); return; }
        menu.key(k);
      }
    };
    SR.game.openModal(m);
  }

  function soundDialog() {
    const c = SR.audio.cfg;
    const items = () => [
      { label: 'Música   ' + (c.music || 'desligada'), k: 'music' },
      { label: 'Efeitos   ' + (c.sfx || 'desligados'), k: 'sfx' },
      { label: 'Áudio: ' + (c.mute ? 'mudo' : 'ligado'), k: 'mute' },
      { label: 'Pronto', k: null }
    ];
    const menu = new Menu({ x: 66, y: 74, w: 188, rowH: 18, items: items() });
    const change = d => {
      const k = menu.items[menu.sel].k;
      if (!k) return;
      if (k === 'mute') SR.audio.change('mute', !c.mute);
      else SR.audio.change(k, d === 0 ? (c[k] >= 10 ? 0 : c[k] + 1) : c[k] + d);
      menu.items = items();
      SR.audio.play('move');
    };
    menu.choose = () => { if (menu.items[menu.sel].k) change(0); else { SR.audio.play('ok'); SR.game.closeModal(m); } };
    const m = {
      menu,
      draw(g) {
        g.shade(0, 0, 320, 200);
        g.panel(58, 46, 204, 106);
        g.rect(60, 48, 200, 13, 'dred'); g.text('SOM', 160, 51, 'yellow', { align: 'center' });
        menu.draw(g);
        ['music', 'sfx'].forEach((k, r) => { for (let i = 0; i < 10; i++) g.rect(172 + i * 7, 78 + r * 18, 5, 8, i < c[k] ? 'amber' : 'dgray'); });
      },
      key(k) {
        if (k === 'left') change(-1); else if (k === 'right') change(1);
        else if (k === 'back') { SR.audio.play('back'); SR.game.closeModal(m); } else menu.key(k);
      }
    };
    SR.game.openModal(m);
  }

  function statusBar(g, place) {
    const d = SR.state.data, car = SR.state.car();
    g.rect(0, 0, 320, 24, 'black'); g.rect(0, 23, 320, 1, 'amber');
    g.text(place, 5, 3, 'amber');
    g.text(fmt(d.money), 160, 3, 'lime', { align: 'center' });
    g.text('Dia ' + d.day, 315, 3, 'lgray', { align: 'right' });
    g.text(car ? SR.opponents.carName(car) : 'Sem carro', 5, 13, 'white');
    g.text(SR.state.rank(), 262, 13, 'white', { align: 'right' });
    for (let i = 0; i < 10; i++) g.rect(266 + i * 5, 13, 4, 7, d.rep >= i * 10 + 5 ? 'red' : 'char');
  }

  SR.ui = {
    Menu, dialog, soundDialog, statusBar, fmt,
    message: (text, then, title) => dialog({ text, title, items: [{ label: 'Continuar', action: then || (() => {}) }] }),
    confirm: (text, yes, then, title) => dialog({ text, title, sel: 1, items: [{ label: yes, action: then }, { label: 'Cancelar', action: () => {}, sound: 'back' }] })
  };
})(window.SR = window.SR || {});
