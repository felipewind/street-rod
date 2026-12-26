/* Componentes de interface: menu, barra de status e janelas. */
(function (SR) {
  'use strict';
  const fmt = n => SR.economy.fmt(n);

  class Menu {
    /* items: [{ label, action, off }]; cols > 1 usa as setas laterais também */
    constructor(o) {
      this.x = this.x0 = o.x; this.y = o.y; this.w = o.w; this.rowH = o.rowH || 14; this.cols = o.cols || 1;
      this.items = o.items; this.sel = o.sel || 0;
      this.rows = Math.ceil(this.items.length / this.cols);
      this.h = this.rows * this.rowH;
    }
    /* as telas reposicionam o menu a cada quadro, conforme SR.view.w */
    place(x, y, w) { this.x = Math.round(x); this.y = y; this.w = Math.round(w); return this; }
    rectOf(i) {
      const cw = Math.floor(this.w / this.cols);
      return [this.x + Math.floor(i / this.rows) * cw, this.y + (i % this.rows) * this.rowH, cw - (this.cols > 1 ? 2 : 0), this.rowH - 1];
    }
    draw(g) {
      this.items.forEach((it, i) => {
        const [x, y, w, h] = this.rectOf(i), on = i === this.sel;
        if (on) { g.rect(x, y, w, h, 'red'); g.rect(x, y, w, 1, 'pink'); g.rect(x, y + h - 1, w, 1, 'dred'); }
        else if (h > 16) { g.rect(x, y, w, h, 'night'); g.box(x, y, w, h, 'blue'); }
        const c = it.off ? 'gray' : on ? 'yellow' : 'white', ty = y + ((h - 7) >> 1);
        if (h > 16 && !this.left) g.text(it.label, x + w / 2, ty, c, { align: 'center' }); else g.text(it.label, x + 6, ty, c);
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
    const row = 21, w = o.w || 250, lines = SR.gfx.wrap(o.text, w - 24);
    const items = o.items || [{ label: 'Continuar', action: () => {} }];
    const h = (o.title ? 18 : 6) + lines.length * 11 + 12 + items.length * row + 2;
    const y = Math.max(4, (200 - h) >> 1);
    const menu = new Menu({ x: 0, y: y + h - items.length * row - 5, w: w - 16, rowH: row, sel: o.sel, items: items.map(it => ({
      label: it.label, off: it.off, sound: it.sound, action: () => { SR.game.closeModal(m); it.action(); }
    })) });
    const m = {
      menu,
      draw(g) {
        const x = (SR.view.w - w) >> 1;
        menu.x = x + 8;
        g.shade(0, 0, SR.view.w, 200);
        g.rect(x + 3, y + 3, w, h, 'black');
        g.panel(x, y, w, h);
        let ty = y + 8;
        if (o.title) { g.rect(x + 2, y + 2, w - 4, 13, 'dred'); g.text(o.title, x + w / 2, y + 5, 'yellow', { align: 'center' }); ty = y + 21; }
        lines.forEach((l, i) => g.text(l, x + 12, ty + i * 11, 'white'));
        menu.draw(g);
      },
      tap() { if (items.length === 1) menu.choose(); },     // aviso simples: qualquer toque fecha
      key(k) {
        if (k === 'back') { const last = items[items.length - 1]; SR.audio.play('back'); SR.game.closeModal(m); last.action(); return; }
        menu.key(k);
      }
    };
    SR.game.openModal(m);
  }

  function optionsDialog() {
    const c = SR.audio.cfg;
    const items = () => [
      { label: 'Dificuldade: ' + SR.racing.level().name, k: 'level' },
      { label: 'Música   ' + (c.music || 'desligada'), k: 'music' },
      { label: 'Efeitos   ' + (c.sfx || 'desligados'), k: 'sfx' },
      { label: 'Áudio: ' + (c.mute ? 'mudo' : 'ligado'), k: 'mute' },
      { label: 'Pronto', k: null }
    ];
    const menu = new Menu({ x: 0, y: 46, w: 188, rowH: 26, items: items() });
    const change = d => {
      const k = menu.items[menu.sel].k;
      if (!k) return;
      if (k === 'level') SR.audio.change(k, (c.level + (d || 1) + 3) % 3);
      else if (k === 'mute') SR.audio.change('mute', !c.mute);
      else SR.audio.change(k, d === 0 ? (c[k] >= 10 ? 0 : c[k] + 1) : c[k] + d);
      menu.items = items();
      SR.audio.play('move');
    };
    menu.left = true;
    menu.choose = () => { if (menu.items[menu.sel].k) change(0); else { SR.audio.play('ok'); SR.game.closeModal(m); } };
    // tocar sobre as barras escolhe o volume direto
    menu.tap = (px, py) => {
      const i = menu.hit(px, py);
      if (i < 0) return false;
      menu.sel = i;
      const k = menu.items[i].k, bar = px - menu.x - 104;
      if ((k === 'music' || k === 'sfx') && bar > -8) { SR.audio.change(k, Math.ceil(bar / 8)); menu.items = items(); SR.audio.play('move'); } else menu.choose();
      return true;
    };
    const m = {
      menu,
      draw(g) {
        const x = (SR.view.w - 204) >> 1;
        menu.x = x + 8;
        g.shade(0, 0, SR.view.w, 200);
        g.panel(x, 26, 204, 154);
        g.rect(x + 2, 28, 200, 13, 'dred'); g.text('OPÇÕES', x + 102, 31, 'yellow', { align: 'center' });
        menu.draw(g);
        ['music', 'sfx'].forEach((k, r) => { for (let i = 0; i < 10; i++) g.rect(x + 114 + i * 8, 80 + r * 26, 6, 10, i < c[k] ? 'amber' : 'dgray'); });
      },
      key(k) {
        if (k === 'left') change(-1); else if (k === 'right') change(1);
        else if (k === 'back') { SR.audio.play('back'); SR.game.closeModal(m); } else menu.key(k);
      }
    };
    SR.game.openModal(m);
  }

  /* Nome do piloto: teclado desenhado na tela, para não abrir o do celular por
     cima do jogo. No computador, também dá para digitar. */
  function nameDialog(done, cancel) {
    const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÃÉÓÇ'], MAX = 12, KW = 30, KH = 25;
    let name = '';
    const add = ch => {
      if (name.length >= MAX || (ch === ' ' && (!name || name.endsWith(' ')))) return SR.audio.play('deny');
      name += !name || name.endsWith(' ') ? ch.toUpperCase() : ch.toLowerCase();
      SR.audio.play('move');
    };
    const erase = () => { name = name.slice(0, -1); SR.audio.play('back'); };
    const finish = () => {
      if (!name.trim()) return SR.audio.play('deny');
      SR.audio.play('ok'); SR.game.closeModal(m); done(name.trim());
    };
    const menu = new Menu({ x: 0, y: 72, w: 300, items: [
      ...LETTERS.map(ch => ({ label: ch, action: () => add(ch) })),
      { label: 'Espaço', action: () => add(' ') }, { label: 'Apagar', action: erase }, { label: 'Voltar', action: () => m.key('back') }, { label: 'Pronto', action: finish }
    ] });
    menu.rectOf = i => i < 30
      ? [menu.x + (i % 10) * KW, menu.y + Math.floor(i / 10) * KH, KW - 2, KH - 2]
      : [menu.x + (i - 30) * 75, menu.y + 3 * KH + 4, 73, 27];
    menu.choose = () => menu.items[menu.sel].action();
    const m = {
      menu,
      draw(g) {
        const W = SR.view.w, x = (W - 316) >> 1;
        menu.x = x + 9;
        g.shade(0, 0, W, 200);
        g.panel(x, 6, 316, 188);
        g.rect(x + 2, 8, 312, 13, 'dred'); g.text('QUAL É O SEU NOME, PILOTO?', W / 2, 11, 'yellow', { align: 'center' });
        g.rect(W / 2 - 100, 30, 200, 30, 'black'); g.box(W / 2 - 100, 30, 200, 30, 'amber');
        const caret = Math.floor(performance.now() / 400) % 2 && name.length < MAX;
        g.text(name || ' ', W / 2, 39, 'white', { align: 'center', scale: 2 });
        if (caret) g.rect(W / 2 + SR.gfx.textWidth(name, 2) / 2 + 3, 38, 2, 15, 'amber');
        menu.draw(g);
      },
      type(ch) {
        if (ch === 'Backspace') erase(); else if (ch === 'Enter') finish(); else if (/^[\p{L} ]$/u.test(ch) && SR.gfx.hasGlyph(ch)) add(ch); else return false;
        return true;
      },
      key(k) {
        const s = menu.sel;
        if (k === 'back') { SR.audio.play('back'); SR.game.closeModal(m); cancel(); } else if (k === 'ok') menu.choose();
        else if (k === 'left' || k === 'right') menu.move(k === 'left' ? -1 : 1);
        else if (k === 'down') menu.move(s < 20 ? 10 : s < 30 ? 30 + Math.floor((s - 20) / 2.5) - s : 0);
        else if (k === 'up') menu.move(s >= 30 ? 21 + Math.floor((s - 30) * 2.5) - s : s >= 10 ? -10 : 0);
      }
    };
    SR.game.openModal(m);
  }

  function statusBar(g, place) {
    const W = SR.view.w, d = SR.state.data, car = SR.state.car();
    g.rect(0, 0, W, 24, 'black'); g.rect(0, 23, W, 1, 'amber');
    g.rect(2, 2, 46, 19, 'dred'); g.box(2, 2, 46, 19, 'red'); g.text('VOLTAR', 25, 8, 'white', { align: 'center' });
    g.text(place, 53, 3, 'amber');
    g.text(fmt(d.money), W / 2, 3, 'lime', { align: 'center' });
    g.text(`${d.name || 'Piloto'}, dia ${d.day}`, W - 5, 3, 'lgray', { align: 'right' });
    g.text(car ? SR.opponents.carName(car) : 'Sem carro', 53, 13, 'white');
    g.text(SR.state.rank(), W - 58, 13, 'white', { align: 'right' });
    if (W >= 380) g.text('Reputação:', W - 62 - SR.gfx.textWidth(SR.state.rank()), 13, 'gray', { align: 'right' });
    for (let i = 0; i < 10; i++) g.rect(W - 54 + i * 5, 13, 4, 7, d.rep >= i * 10 + 5 ? 'red' : 'char');
  }

  SR.ui = {
    Menu, dialog, optionsDialog, nameDialog, statusBar, fmt,
    message: (text, then, title) => dialog({ text, title, items: [{ label: 'Continuar', action: then || (() => {}) }] }),
    confirm: (text, yes, then, title) => dialog({ text, title, sel: 1, items: [{ label: yes, action: then }, { label: 'Cancelar', action: () => {}, sound: 'back' }] })
  };
})(window.SR = window.SR || {});
