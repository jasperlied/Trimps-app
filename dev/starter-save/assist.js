() => {
  if (window.__assist) return 'already';
  window.__assist = true;
  const orig = window.battleCoordinator;
  window.battleCoordinator = function () {
    try {
      if (game.global.spireActive && game.global.world === 300 && !game.global.mapsActive) {
        const cell = getCurrentWorldCell();
        if (cell) { cell.health = Math.min(cell.health, 1); cell.attack = 0; }
      }
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  return 'assist on';
}
