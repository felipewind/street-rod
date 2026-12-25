/* A arrancada: semáforo, dois carros lado a lado, painel e resultado. */
(function (SR) {
  'use strict';
  const R = SR.racing, S = .19, PXM = 19, LANE = { opp: 96, me: 124 };
  const W = 320;
  let st, menu;

  const num = (n, d) => n.toFixed(d).replace('.', ',');

  function start(p) {
    const car = SR.state.car(), me = new R.Racer(R.spec(car)), m = R.measure(car);
    st = {
      p, car, me, ideal: m, phase: 'stage', t: 0, clock: 0, acc: 0, lamp: 0, hold: 1.8 + Math.random() * 1.6,
      gas: 0, cam: 0, off: 0, smoke: [], msg: '', msgT: 0, reaction: null, foul: null, done: null
    };
    menu = null;
    st.engines = [new SR.audio.Engine(me.s.cyl, .5)];
    if (!p.practice) {
      st.opp = SR.opponents.get(p.opp);
      st.oppCar = SR.opponents.status(st.opp).car;
      st.him = new R.Racer(R.spec(st.oppCar));
      st.ai = R.makeAI(st.opp, st.oppCar);
      st.engines.push(new SR.audio.Engine(st.him.s.cyl, .18));
    }
  }

  const note = (s, t) => { st.msg = s; st.msgT = t || 1.4; };

  function clutch() {
    if (st.done || st.phase === 'foul') return;
    const me = st.me;
    if (me.staged) {
      if (st.phase === 'stage' && !st.lamp) return note('Espere o semáforo');
      if (st.phase === 'stage') return foul('me');
      me.launch();
      st.reaction = st.clock;
      note(st.clock < .25 ? 'LARGADA PERFEITA!' : st.clock < .45 ? 'Boa largada' : 'Largou tarde');
      st.launchRpm = me.rpm;
    } else if (me.shift(1)) {
      SR.audio.play('shift');
      const d = st.preRpm - st.ideal.shiftRpm;
      note(Math.abs(d) < 220 ? 'TROCA PERFEITA!' : d < -900 ? 'Cedo demais' : d < 0 ? 'Um pouco cedo' : 'Passou do ponto', .9);
    }
  }

  function foul(who) {
    st.foul = who; st.phase = 'foul'; st.t = 0;
    SR.audio.play('foul');
    note(who === 'me' ? 'VOCÊ QUEIMOU A LARGADA!' : st.opp.name + ' queimou a largada!', 3);
  }

  function stepSim(dt) {
    const { me, him, ai } = st;
    // acelerador progressivo
    const want = SR.game.held.gas && !me.finish ? 1 : 0;
    st.gas += Math.max(-dt * 9, Math.min(dt * 6, want - st.gas));
    me.throttle = me.finish ? 0 : st.gas;
    me.brakes = !!me.finish;
    st.preRpm = me.rpm;
    if (him) {
      if (him.staged) {
        him.throttle = him.rpm < ai.launchRpm ? .7 : 0;
        if (st.phase === 'go' && st.clock >= ai.reaction) him.launch();
      } else if (him.finish) { him.throttle = 0; him.brakes = true; } else R.drive(him, ai);
      him.step(dt);
    }
    me.step(dt);
    if (st.phase === 'go') {
      st.clock += dt;
      if (!me.finish && me.x >= R.TRACK) { me.finish = st.clock; me.trap = me.kmh; }
      if (him && !him.finish && him.x >= R.TRACK) { him.finish = st.clock; him.trap = him.kmh; }
    }
  }

  function end() {
    const { me, him, p } = st;
    const won = him ? st.foul === 'him' || (!st.foul && me.finish !== null && (him.finish === null || me.finish <= him.finish)) : false;
    st.engines.forEach(e => e.stop());
    st.phase = 'over';
    const et = me.finish ? me.finish - st.reaction : null;
    st.done = { won, et };
    if (p.practice) {
      menu = new SR.ui.Menu({ x: 92, y: 134, w: 136, rowH: 14, items: [
        { label: 'Treinar de novo', action: () => SR.game.go('race', { practice: true }) },
        { label: 'Voltar ao mapa', action: () => { SR.state.data.location = 'strip'; SR.state.save(); SR.game.go('map'); } }] });
      return;
    }
    st.done.out = SR.economy.settle(won, { et });
    SR.audio.play(won ? 'win' : 'lose');
    if (won) SR.audio.play('crowd');
    menu = new SR.ui.Menu({ x: 92, y: 168, w: 136, rowH: 14, items: [{ label: 'Continuar', action: after }] });
  }

  function after() {
    const d = SR.state.data, out = st.done.out;
    const next = () => { d.location = 'drivein'; if (SR.state.car()) SR.game.go('drivein'); else { d.location = 'garage'; SR.game.go('garage', { newDay: true }); SR.night = false; } };
    if (out.crowned) return SR.ui.message('O Duque estende a chave da cidade: a rua agora é sua! Você saiu de uma lata velha para o topo de Vale Cromado. Continue correndo para defender a coroa.', next, 'NOVO REI DA RUA');
    if (out.pink && !out.won && !SR.state.car()) return SR.ui.message('Você entrega a chave e volta para casa a pé. Tio Nilo talvez tenha outra lata velha para vender.', next, 'SEM CARRO');
    next();
  }

  function quit() {
    if (st.done) return;
    if (st.p.practice) { st.engines.forEach(e => e.stop()); SR.state.data.location = 'strip'; return SR.game.go('map'); }
    SR.ui.confirm('Desistir agora conta como derrota e você perde a aposta.', 'Desistir', () => { st.foul = 'quit'; end(); }, 'DESISTIR?');
  }

  function update(dt, paused) {
    if (paused && !st.done) { st.engines.forEach(e => e.update(R.IDLE, 0, false)); return; }
    if (st.done) return;
    const { me, him } = st;
    st.t += dt; st.msgT -= dt;
    if (st.phase === 'stage') {
      // três âmbares a cada meio segundo, depois verde
      const n = Math.min(4, Math.max(0, Math.floor((st.t - st.hold) / .5) + 1));
      if (n > st.lamp) {
        st.lamp = n;
        SR.audio.play(n === 4 ? 'green' : 'amber');
        if (n === 4) { st.phase = 'go'; st.clock = 0; }
        else if (n === 3 && st.ai && st.ai.foul) return foul('him');
      }
    }
    st.acc += dt;
    while (st.acc >= R.DT) { stepSim(R.DT); st.acc -= R.DT; }
    st.engines[0].update(me.rpm, me.throttle, me.spinning);
    if (him) st.engines[1].update(him.rpm, him.throttle, him.spinning);

    for (const [r, y] of [[me, LANE.me], [him, LANE.opp]]) if (r && r.spinning && Math.random() < .7) st.smoke.push({ x: r.x * PXM + 18 + Math.random() * 6, y: y - 2, r: 1, life: .7 });
    for (const s of st.smoke) { s.life -= dt; s.r += dt * 9; s.y -= dt * 9; }
    st.smoke = st.smoke.filter(s => s.life > 0);

    // a câmera acompanha o jogador e abre espaço para quem está na frente
    const gap = him ? (him.x - me.x) * PXM : 0;
    const want = 26 + Math.max(0, Math.min(150, -gap)) + Math.min(24, me.v * .6);
    st.off += (want - st.off) * Math.min(1, dt * 2.5);
    st.cam = me.x * PXM - st.off;

    if (st.phase === 'foul' && st.t > 2) end();
    else if (st.phase === 'go') {
      if (me.finish && (!him || him.finish) && st.clock > Math.max(me.finish, him ? him.finish : 0) + 1.2) end();
      else if (me.finish && st.clock > me.finish + 3.5) end();
      else if (him && him.finish && !me.finish && st.clock > him.finish + (me.staged ? 1.5 : 6)) end();
      else if (st.clock > 60) end();
    }
  }

  const tile = (g, img, shift, y) => { const o = -(((Math.round(shift) % img.width) + img.width) % img.width); g.image(img, o, y); g.image(img, o + img.width, y); };

  function drawTrack(g) {
    const { me, him, cam } = st;
    const front = m => m * PXM + SR.carArt.lengthPx(st.car.model, S) - cam;       // posição na tela da frente do carro
    g.image(SR.scenes.get('raceSky', 320, 60), 0, 0);
    tile(g, SR.scenes.get('raceCity', 320, 22), cam * .04, 24);
    g.rect(0, 46, W, 30, 'dgreen');
    tile(g, SR.scenes.get('raceStands', 320, 30), cam * .45, 36);
    g.rect(0, 66, W, 1, 'white'); g.rect(0, 71, W, 1, 'gray');
    for (let i = 0, o = -(((cam * .8) % 24) + 24) % 24; i < 15; i++) g.rect(o + i * 24, 64, 2, 10, 'lgray');
    g.rect(0, 74, W, 3, 'green');
    g.rect(0, 77, W, 55, 'dgray'); g.rect(0, 77, W, 1, 'lgray'); g.rect(0, 129, W, 2, 'lgray');
    // granulado do asfalto vira risco com a velocidade
    const len = 1 + Math.min(26, me.v * .55);
    for (let i = 0; i < 46; i++) {
      const x = ((i * 97.3 - cam) % 340 + 340) % 340 - 10;
      g.rect(x, 80 + (i * 29) % 47, len, 1, i % 3 ? 'char' : 'gray');
    }
    for (let i = 0, o = -(((cam % 40) + 40) % 40); i < 10; i++) g.rect(o + i * 40, 102, 22, 1, 'yellow');
    // borracha queimada na largada
    const sx = front(0); g.rect(sx - 86, LANE.me - 1, 60, 2, 'char'); g.rect(sx - 86, LANE.opp - 1, 60, 2, 'char');
    g.rect(sx + 3, 78, 2, 51, 'white');
    for (const m of [100, 200, 300]) {
      const x = front(m);
      if (x > -30 && x < 350) { g.rect(x, 58, 1, 18, 'lgray'); g.rect(x - 10, 52, 21, 11, 'white'); g.box(x - 10, 52, 21, 11, 'black'); g.text(m, x + 1, 54, 'black', { align: 'center' }); }
    }
    const fx = front(R.TRACK);
    if (fx > -60 && fx < 380) {
      for (let y = 0; y < 17; y++) for (let k = 0; k < 4; k++) g.rect(fx + k * 3, 78 + y * 3, 3, 3, (y + k) & 1 ? 'white' : 'black');
      g.rect(fx + 2, 20, 3, 58, 'lgray'); g.rect(fx - 26, 20, 60, 14, 'red'); g.box(fx - 26, 20, 60, 14, 'white'); g.text('CHEGADA', fx + 4, 24, 'white', { align: 'center' });
    }
    const pitch = r => Math.max(-1, Math.min(3, r.a * .45));
    if (him) {
      const dl = SR.carArt.lengthPx(st.car.model, S) - SR.carArt.lengthPx(st.oppCar.model, S);   // alinha pela frente
      const x = him.x * PXM - cam + dl;
      SR.carArt.draw(g, st.oppCar.model, st.oppCar.color, x, LANE.opp, S, { roll: him.x * PXM, pitch: pitch(him) });
      if (x > 325) { g.poly([[308, 86], [316, 91], [308, 96]], 'yellow'); g.text(Math.round(him.x - me.x) + ' m', 304, 88, 'yellow', { align: 'right', shadow: 'black' }); }
      if (x < -110) { g.poly([[12, 86], [4, 91], [12, 96]], 'lime'); g.text(Math.round(me.x - him.x) + ' m', 16, 88, 'lime', { shadow: 'black' }); }
    }
    // semáforo ("árvore de Natal")
    const tx = sx + 34;
    if (tx > -20) {
      g.rect(tx + 6, 40, 3, 62, 'gray'); g.rect(tx, 36, 15, 48, 'black'); g.box(tx, 36, 15, 48, 'dgray');
      for (let i = 0; i < 3; i++) g.circle(tx + 7, 43 + i * 9, 3, st.lamp > i && st.lamp < 4 ? 'amber' : 'dbrown');
      g.circle(tx + 7, 69, 3, st.lamp === 4 && !st.foul ? 'lime' : 'dgreen');
      g.circle(tx + 7, 78, 3, st.foul === 'me' || st.foul === 'him' ? 'red' : 'dred');
    }
    SR.carArt.draw(g, st.car.model, st.car.color, me.x * PXM - cam, LANE.me, S, { roll: me.x * PXM, pitch: pitch(me) });
    for (const s of st.smoke) { const x = s.x - cam; if (s.life > .3) g.circle(x, s.y, s.r, 'lgray'); else { g.rect(x - 2, s.y - 1, 2, 2, 'lgray'); g.rect(x + 2, s.y + 1, 2, 1, 'lgray'); } }
  }

  function drawDash(g) {
    const { me, him, ideal } = st, s = me.s;
    g.rect(0, 132, W, 68, 'char'); g.rect(0, 132, W, 2, 'dbrown'); g.rect(0, 134, W, 1, 'tan');
    // conta-giros
    const cx = 46, cy = 167, max = Math.ceil((s.limit + 300) / 1000) * 1000;
    const ang = r => (225 - r / max * 270) * Math.PI / 180;
    const pt = (r, q) => [cx + Math.cos(ang(r)) * q, cy - Math.sin(ang(r)) * q];
    g.circle(cx, cy, 32, 'lgray'); g.circle(cx, cy, 30, 'black');
    const target = me.staged ? ideal.launchRpm : ideal.shiftRpm;
    for (let r = 0; r <= max; r += max / 90) {
      const c = Math.abs(r - target) < 230 ? 'lime' : r >= s.red ? 'red' : null;
      if (c) for (const q of [26, 27, 28]) { const a = pt(r, q); g.rect(a[0], a[1], 1, 1, c); }
    }
    for (let r = 0; r <= max; r += 500) { const a = pt(r, 28), b = pt(r, r % 1000 ? 26 : 23); g.line(a[0], a[1], b[0], b[1], 'white'); }
    for (let r = 0; r <= max; r += 1000) { const a = pt(r, 18); g.text(r / 1000, a[0] + 1, a[1] - 3, 'lgray', { align: 'center' }); }
    const n = pt(me.rpm, 25); g.line(cx, cy, n[0], n[1], 'orange'); g.line(cx + 1, cy, n[0], n[1], 'red'); g.circle(cx, cy, 3, 'lgray');
    g.text('rpm', cx, 184, 'gray', { align: 'center' });

    // marcha, luz de troca e velocidade
    const flash = !me.staged && !me.shifting && !me.finish && me.gear < s.gears.length - 1 && me.rpm > ideal.shiftRpm - 180 && !me.spinning;
    g.rect(88, 140, 34, 13, flash ? 'red' : 'dred'); g.box(88, 140, 34, 13, 'black'); g.text('TROCA', 105, 143, flash ? 'white' : 'brown', { align: 'center' });
    g.rect(88, 156, 34, 36, 'black'); g.box(88, 156, 34, 36, 'gray');
    g.text(me.staged ? 'N' : me.gear + 1, 106, 162, me.shifting ? 'gray' : 'amber', { align: 'center', scale: 3 });
    g.rect(128, 140, 70, 30, 'black'); g.box(128, 140, 70, 30, 'gray');
    g.text(Math.round(me.kmh), 172, 148, 'lime', { align: 'right', scale: 2 }); g.text('km/h', 175, 155, 'green');
    g.rect(128, 173, 70, 19, 'black'); g.box(128, 173, 70, 19, 'gray');
    g.text(num(me.finish || st.clock, 2) + ' s', 163, 179, 'cyan', { align: 'center' });
    // pedal
    g.rect(202, 140, 7, 52, 'black'); g.rect(203, 191 - st.gas * 50, 5, st.gas * 50, 'orange');

    // progresso na pista
    g.text(him ? st.opp.name : 'Treino livre', 216, 139, 'white');
    g.rect(216, 156, 96, 1, 'gray'); g.rect(216, 164, 96, 1, 'gray');
    for (let i = 0; i < 4; i++) g.rect(311, 152 + i * 4, 2, 2, i & 1 ? 'white' : 'lgray');
    const bar = (r, y, c) => g.rect(214 + Math.min(1, r.x / R.TRACK) * 94, y, 6, 4, SR.gfx.PAINT[c][1]);
    if (him) bar(him, 153, st.oppCar.color);
    bar(me, 161, st.car.color);
    const key = document.body.classList.contains('touch') ? 'azul' : 'espaço';
    const tip = me.staged ? (st.phase === 'go' ? 'SOLTE! (' + key + ')' : 'Giro no verde...') : me.spinning ? 'Patinando! Alivie' : st.p.practice ? 'Aposta: nada' : st.p.bet.pink ? 'Vale o carro!' : 'Vale ' + SR.ui.fmt(st.p.bet.cash);
    g.text(tip, 216, 172, me.spinning ? 'orange' : 'yellow');
    g.text(me.staged ? 'Acelere aos toques' : 'Marcha: ' + key, 216, 184, 'gray');
  }

  function drawResult(g) {
    const { me, him, done, opp } = st;
    g.shade(0, 0, 320, 200);
    if (!him) {
      g.panel(60, 40, 200, 126); g.rect(62, 42, 196, 13, 'dred'); g.text('TREINO', 160, 45, 'yellow', { align: 'center' });
      if (st.foul) g.text('Queimou a largada.', 160, 90, 'white', { align: 'center' });
      else if (!me.finish) g.text('Não completou.', 160, 90, 'white', { align: 'center' });
      else [['Reação', num(st.reaction, 2) + ' s'], ['402 metros', num(done.et, 2) + ' s'], ['Ideal do carro', num(st.ideal.et, 2) + ' s'], ['Velocidade na chegada', num(me.trap, 0) + ' km/h'], ['Giro na largada', num(st.launchRpm, 0) + ' rpm']].forEach(([a, b], i) => { g.text(a, 72, 64 + i * 14, 'cyan'); g.text(b, 248, 64 + i * 14, 'white', { align: 'right' }); });
      menu.draw(g);
      return;
    }
    const o = done.out;
    g.panel(16, 12, 288, 176);
    g.rect(18, 14, 284, 22, done.won ? 'dgreen' : 'dred');
    g.text(done.won ? 'VITÓRIA' : 'DERROTA', 160, 19, done.won ? 'yellow' : 'white', { align: 'center', scale: 2, shadow: 'black' });
    SR.portraits.draw(g, opp, 26, 44);
    g.paragraph('"' + (done.won ? opp.lose : opp.win) + '"', 92, 44, 204, 'cream');
    g.text('Você', 208, 80, 'amber', { align: 'right' }); g.text(opp.name.split(' ')[0] === 'Dr.' ? 'Otávio' : opp.name.split(' ')[0], 292, 80, 'amber', { align: 'right' });
    const v = (x, d, u) => x === null || x === undefined ? '-' : num(x, d) + u;
    [['Reação', v(st.foul ? null : st.reaction, 2, ' s'), v(st.foul || him.staged ? null : st.ai.reaction, 2, ' s')],
      ['402 metros', v(done.et, 2, ' s'), v(him.finish ? him.finish - st.ai.reaction : null, 2, ' s')],
      ['Total', v(me.finish, 2, ' s'), v(him.finish, 2, ' s')]].forEach(([a, b, c], i) => {
      const y = 92 + i * 11; g.text(a, 92, y, 'cyan'); g.text(b, 208, y, 'white', { align: 'right' }); g.text(c, 292, y, 'white', { align: 'right' });
    });
    if (st.foul) g.text(st.foul === 'me' ? 'Você queimou a largada.' : st.foul === 'him' ? 'O adversário queimou a largada.' : 'Você desistiu.', 160, 128, 'pink', { align: 'center' });
    g.text(o.pink ? (o.won ? 'Ganhou o ' : 'Perdeu o ') + SR.opponents.carName(o.car) : (o.won ? 'Ganhou ' : 'Perdeu ') + SR.ui.fmt(o.cash), 160, 140, o.won ? 'lime' : 'pink', { align: 'center' });
    g.text(`Reputação ${o.rep >= 0 ? '+' : ''}${o.rep}   (${SR.state.data.rep}, ${SR.state.rank()})`, 160, 153, 'white', { align: 'center' });
    menu.draw(g);
  }

  SR.game.screens.race = {
    touch: 'race',
    get menu() { return menu; },
    get debug() { return st; },
    enter(p) { SR.audio.music.stop(); start(p); },
    exit() { st.engines.forEach(e => e.stop()); },
    update(dt, paused) { const was = st.done; update(dt, paused); if (st.done && !was) document.body.dataset.mode = 'menu'; },
    key(k) {
      if (st.done) { menu.key(k === 'clutch' ? 'ok' : k === 'gas' ? 'up' : k); return; }
      if (k === 'clutch' || k === 'ok') clutch();
      else if (k === 'down') { if (st.me.shift(-1)) SR.audio.play('shift'); } else if (k === 'back') quit();
    },
    draw(g) {
      drawTrack(g); drawDash(g);
      if (st.msgT > 0) g.text(st.msg, 160, 10, 'yellow', { align: 'center', shadow: 'black', scale: SR.gfx.textWidth(st.msg) < 120 ? 2 : 1 });
      if (st.done) drawResult(g);
    }
  };
})(window.SR = window.SR || {});
