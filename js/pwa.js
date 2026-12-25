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

  async function fullscreen() {
    try {
      if (document.fullscreenElement) return void await document.exitFullscreen();
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('landscape');   // só alguns celulares permitem
    } catch (e) { /* sem suporte: segue como está */ }
  }

  SR.pwa = {
    menuItem() {
      if (prompt) return { label: 'Instalar o jogo', action: () => { prompt.prompt(); prompt = null; refresh(); } };
      if (document.fullscreenEnabled && (document.fullscreenElement || !installed())) return { label: 'Tela cheia', action: fullscreen };
      return null;
    }
  };
})(window.SR = window.SR || {});
