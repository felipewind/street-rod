/* Persistência em LocalStorage. Se o navegador bloquear, o jogo segue sem salvar. */
(function (SR) {
  'use strict';
  const SAVE = 'street-racing.save', CONFIG = 'street-racing.config', VERSION = 1;

  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  const write = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } };

  SR.storage = {
    VERSION,
    load() {
      const d = read(SAVE);
      return d && d.version === VERSION && Array.isArray(d.cars) && d.opponents ? d : null;
    },
    save: state => write(SAVE, state),
    clear() { try { localStorage.removeItem(SAVE); } catch (e) { /* sem armazenamento */ } },
    loadConfig: () => Object.assign({ music: 5, sfx: 7, mute: false, level: 0 }, read(CONFIG)),
    saveConfig: c => write(CONFIG, c)
  };
})(window.SR = window.SR || {});
