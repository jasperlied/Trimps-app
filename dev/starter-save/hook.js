() => {
  if (window.__hooked) return 'already';
  window.__hooked = true;
  const orig = window.nextWorld;
  window.nextWorld = function () {
    const r = orig.apply(this, arguments);
    try {
      if (game.global.world === 299 && !localStorage.getItem('gen_pre299')) localStorage.setItem('gen_pre299', save(true));
      if (!window.__SAVE301 && game.global.world >= 301 && game.global.spiresCompleted >= 2) {
        window.__SAVE301 = save(true);
        window.__AT301 = serializeSettings();
        window.__T301 = (getGameTime() - game.global.portalTime);
        localStorage.setItem('gen_save301', window.__SAVE301);
      }
    } catch (e) { window.__hookErr = String(e); }
    return r;
  };
  return 'hooked';
}
