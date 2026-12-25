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

  SR.pwa = {
    /* no celular, começar a partida já esconde a barra do navegador */
    auto() { if (SR.touch && document.fullscreenEnabled && !document.fullscreenElement && !installed()) gesture(fullscreen); },
    menuItem() {
      if (prompt) return { label: 'Instalar o jogo', action: () => gesture(() => { if (prompt) prompt.prompt(); prompt = null; refresh(); }) };
      if (document.fullscreenEnabled && (document.fullscreenElement || !installed())) return { label: 'Tela cheia', action: () => gesture(fullscreen) };
      return null;
    }
  };
})(window.SR = window.SR || {});
