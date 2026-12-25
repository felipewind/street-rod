/* Instalação no celular, tela cheia e funcionamento offline. */
(function (SR) {
  'use strict';
  let prompt = null;
  const installed = () => ['fullscreen', 'standalone'].some(m => window.matchMedia(`(display-mode: ${m})`).matches);
  const refresh = () => { if (SR.game.name === 'title' && !SR.game.modal) SR.game.screens.title.enter(); };

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; refresh(); });
  window.addEventListener('appinstalled', () => { prompt = null; refresh(); });
  // service worker não existe em file://
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* No toque, tela cheia e instalação só são aceitas ao levantar o dedo. */
  const gesture = fn => SR.touch ? window.addEventListener('pointerup', fn, { once: true }) : fn();

  async function fullscreen() {
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');   // só alguns celulares permitem
    } catch (e) { /* sem suporte: segue como está */ }
  }

  /* ---------- versão nova ---------- */
  let checked = 0;
  /* devolve a versão publicada, ou null sem internet */
  async function published() {
    try {
      const txt = await (await fetch('js/version.js?t=' + Date.now(), { cache: 'no-store' })).text();
      return (/VERSION = '([^']+)'/.exec(txt) || [])[1] || null;
    } catch (e) { return null; }
  }
  async function check() {
    if (!location.protocol.startsWith('http') || Date.now() - checked < 30000) return;
    checked = Date.now();
    const v = await published();
    SR.pwa.fresh = !!v && v !== SR.VERSION;
  }
  async function update() {
    const v = await published();
    if (v && v !== SR.VERSION) return location.reload();
    if (SR.game.name === 'title' && !SR.game.modal) SR.ui.message(v ? `Você já está na versão mais nova, a v${v}.` : 'Não consegui verificar. Confira a internet e tente de novo.', null, 'ATUALIZAR');
  }
  // o jogo instalado fica aberto por dias: confere ao voltar para ele
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });

  /* ---------- botão voltar do celular ---------- */
  /* Uma entrada extra no histórico absorve o "voltar" e vira a tecla de voltar
     do jogo. Na tela inicial ela não é reposta, e o próximo "voltar" sai. */
  let guard = false;
  const atHome = () => SR.game.name === 'title' && !SR.game.modal;
  window.addEventListener('pointerup', () => setTimeout(() => {
    if (!guard && SR.touch && !atHome()) { history.pushState({ game: 1 }, ''); guard = true; }
  }));
  window.addEventListener('popstate', () => {
    guard = false;
    if (atHome()) history.back(); else SR.game.back();
  });

  async function quit() {
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    if (!installed()) return refresh();
    window.close();
    // o Android nem sempre deixa o jogo se fechar sozinho
    setTimeout(() => SR.ui.message('Sua partida está salva. Para fechar, use o botão ou gesto de início do celular.', null, 'SAIR'), 300);
  }
  document.addEventListener('fullscreenchange', refresh);

  SR.pwa = {
    fresh: false, check, update,
    /* no celular, começar a partida já esconde a barra do navegador */
    auto() { if (SR.touch && document.fullscreenEnabled && !document.fullscreenElement && !installed()) gesture(fullscreen); },
    menuItem() {
      if (prompt) return { label: 'Instalar o jogo', action: () => gesture(() => { if (prompt) prompt.prompt(); prompt = null; refresh(); }) };
      if (document.fullscreenElement || installed()) return { label: 'Sair', action: quit };
      return document.fullscreenEnabled ? { label: 'Tela cheia', action: () => gesture(fullscreen) } : null;
    }
  };
})(window.SR = window.SR || {});
