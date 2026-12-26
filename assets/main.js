/* ============================================================
   Bootstrap for ХРОНИКИ ПАВШЕГО КОРОЛЕВСТВА
   Keeps the game shell alive: UI startup, offline support and
   a final autosave when the mobile browser suspends the page.
   ============================================================ */
(function () {
  'use strict';
  const GR = window.GR = window.GR || {};
  let started = false;

  function saveNow() {
    if (!GR.state || !GR.state.current || !GR.save) return;
    try { GR.save.save('auto', GR.state.current, function () {}); } catch (_) { /* storage may be unavailable */ }
  }

  function start() {
    if (started) return;
    started = true;
    try {
      if (!GR.ui || typeof GR.ui.init !== 'function') throw new Error('UI module did not load');
      GR.ui.init();
    } catch (err) {
      started = false;
      console.error('Game bootstrap failed:', err);
      const boot = document.getElementById('boot');
      if (boot) {
        boot.style.display = 'flex';
        const message = document.createElement('div');
        message.className = 'bs';
        message.style.maxWidth = '90%';
        message.style.textAlign = 'center';
        message.textContent = 'Не удалось запустить игру. Обновите страницу.';
        boot.appendChild(message);
      }
      return;
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') saveNow();
    });
    window.addEventListener('pagehide', saveNow);
    window.addEventListener('beforeunload', saveNow);
  }

  GR.main = { start: start, saveNow: saveNow };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function (err) {
        console.warn('Offline mode could not be enabled:', err);
      });
    });
  }
})();
