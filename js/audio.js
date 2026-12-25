/* Som sintetizado com Web Audio: motores, efeitos e uma música original
   em doze compassos. Nenhum arquivo de áudio é carregado. */
(function (SR) {
  'use strict';
  let ctx = null, sfxBus, musicBus, noiseBuf;
  const cfg = SR.storage.loadConfig();

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); musicBus = ctx.createGain();
    sfxBus.connect(comp); musicBus.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    volumes();
    music.resume();
  }
  function volumes() {
    if (!ctx) return;
    sfxBus.gain.value = cfg.mute ? 0 : cfg.sfx / 10 * .8;
    musicBus.gain.value = cfg.mute ? 0 : cfg.music / 10 * .4;
  }

  function tone(freq, at, dur, type, vol, bus, slide) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + dur);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(.001, at + dur);
    o.connect(g); g.connect(bus);
    o.start(at); o.stop(at + dur + .02);
  }
  function noise(at, dur, vol, freq, bus) {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + dur);
    n.connect(f); f.connect(g); g.connect(bus);
    n.start(at, Math.random() * .5); n.stop(at + dur + .02);
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  const FX = {
    move: t => tone(520, t, .04, 'square', .12, sfxBus),
    ok: t => { tone(520, t, .05, 'square', .15, sfxBus); tone(780, t + .05, .08, 'square', .15, sfxBus); },
    back: t => tone(330, t, .09, 'square', .14, sfxBus, 220),
    deny: t => { tone(150, t, .12, 'square', .2, sfxBus); tone(110, t + .1, .16, 'square', .2, sfxBus); },
    cash: t => { noise(t, .08, .5, 5000, sfxBus); [1568, 2093].forEach((f, i) => tone(f, t + .06 + i * .07, .22, 'square', .14, sfxBus)); },
    amber: t => tone(440, t, .14, 'square', .25, sfxBus),
    green: t => tone(880, t, .4, 'square', .28, sfxBus),
    foul: t => tone(120, t, .8, 'sawtooth', .4, sfxBus),
    shift: t => { noise(t, .06, .8, 1800, sfxBus); tone(90, t, .08, 'square', .4, sfxBus, 50); },
    win: t => [67, 72, 76, 79, 76, 79, 84].forEach((n, i) => tone(hz(n), t + i * .12, i === 6 ? .7 : .16, 'square', .22, sfxBus)),
    lose: t => [60, 59, 58, 57].forEach((n, i) => tone(hz(n), t + i * .24, i === 3 ? .9 : .26, 'sawtooth', .2, sfxBus)),
    leave: t => tone(60, t, .9, 'sawtooth', .22, sfxBus, 170),
    crowd: t => noise(t, 1.6, .35, 900, sfxBus)
  };

  /* Motor: dentes de serra na frequência de ignição mais um sub-harmônico irregular. */
  class Engine {
    constructor(cyl, vol) {
      this.cyl = cyl; this.vol = vol;
      if (!ctx) return;
      this.out = ctx.createGain(); this.out.gain.value = 0;
      this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = 2;
      this.osc = [['sawtooth', .5], ['square', .3], ['sawtooth', .25]].map(([type, g]) => {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.type = type; a.gain.value = g; o.connect(a); a.connect(this.lp); o.start();
        return o;
      });
      this.skid = ctx.createBufferSource(); this.skid.buffer = noiseBuf; this.skid.loop = true;
      this.skidF = ctx.createBiquadFilter(); this.skidF.type = 'bandpass'; this.skidF.frequency.value = 1500; this.skidF.Q.value = 5;
      this.skidG = ctx.createGain(); this.skidG.gain.value = 0;
      this.skid.connect(this.skidF); this.skidF.connect(this.skidG); this.skidG.connect(sfxBus); this.skid.start();
      this.lp.connect(this.out); this.out.connect(sfxBus);
    }
    update(rpm, throttle, spin) {
      if (!this.osc) return;
      const t = ctx.currentTime, f = rpm / 60 * this.cyl / 4;
      this.osc[0].frequency.setTargetAtTime(f, t, .015);
      this.osc[1].frequency.setTargetAtTime(f / 2, t, .015);
      this.osc[2].frequency.setTargetAtTime(f * 1.503, t, .015);
      this.lp.frequency.setTargetAtTime(250 + rpm * (.12 + .3 * throttle), t, .03);
      this.out.gain.setTargetAtTime(this.vol * (.35 + .65 * throttle), t, .03);
      this.skidG.gain.setTargetAtTime(spin ? this.vol * 1.6 : 0, t, .04);
    }
    stop() {
      if (!this.osc) return;
      const t = ctx.currentTime;
      this.out.gain.setTargetAtTime(0, t, .08); this.skidG.gain.setTargetAtTime(0, t, .03);
      this.osc.concat(this.skid).forEach(o => o.stop(t + .5));
      this.osc = null;
    }
  }

  /* Música: shuffle de doze compassos em lá, composto para o jogo. */
  const CHORDS = [45, 45, 45, 45, 50, 50, 45, 45, 52, 50, 45, 52];
  const WALK = [0, 0, 4, 4, 7, 7, 9, 9, 10, 10, 9, 9, 7, 7, 4, 4];
  const LEAD = [
    '6..7..9.7.......', '..4.7...4.2.0...', '6..7..9.12...9..', '7...4...........',
    '..9.9..12.9.7...', '7..5..4.........', '6..7..9.7...4...', '2..4..0.........',
    '7...7..9.7......', '5...5..7.5......', '0..2..3.4...7...', '9...8...7.......'
  ].map(l => { const out = []; for (let i = 0, s = 0; s < 16 && i < l.length; s++) { const m = /^(1\d|\d)/.exec(l.slice(i)); if (m) { out[s] = +m[0]; i += m[0].length; } else i++; } return out; });
  const music = {
    want: false, timer: null, step: 0, next: 0,
    play() { this.want = true; this.resume(); },
    resume() {
      if (!this.want || !ctx || this.timer) return;
      this.step = 0; this.next = ctx.currentTime + .1;
      this.timer = setInterval(() => this.tick(), 50);
    },
    stop() { this.want = false; clearInterval(this.timer); this.timer = null; },
    tick() {
      if (this.next < ctx.currentTime - .5) this.next = ctx.currentTime + .05;
      while (this.next < ctx.currentTime + .2) {
        const s = this.step % 192, bar = s >> 4, i = s & 15, t = this.next, root = CHORDS[bar];
        const len = (i & 1) ? .085 : .165;                                          // balanço
        tone(hz(root - 12 + WALK[i]), t, len * 1.3, 'triangle', .75, musicBus);
        if (i % 4 === 2) [0, 4, 10].forEach(n => tone(hz(root + 12 + n), t, .07, 'square', .10, musicBus));
        const chorus = Math.floor(this.step / 192) % 3;
        const l = LEAD[bar][i];
        if (l !== undefined && chorus !== 2) tone(hz(root + 24 + l), t, .2, 'square', chorus ? .17 : .13, musicBus);
        if (i % 8 === 4) noise(t, .1, .35, 1900, musicBus);
        if (!(i & 1)) noise(t, .03, .14, 7000, musicBus);
        if (i % 8 === 0) tone(110, t, .1, 'sine', .8, musicBus, 45);
        this.next += len; this.step++;
      }
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
  });

  SR.audio = {
    init, cfg, music, Engine,
    play(name) { if (ctx) FX[name](ctx.currentTime + .005); },
    change(key, val) {
      cfg[key] = key === 'mute' ? val : Math.max(0, Math.min(10, val));
      volumes(); SR.storage.saveConfig(cfg);
    }
  };
})(window.SR = window.SR || {});
