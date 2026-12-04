() => {
  game.global.nullifium = Math.max(game.global.nullifium, window.__NU || 60000);
  const pri = {Shield: ['trimpHealth','trimpAttack','critDamage','critChance','plaguebringer','voidMaps','trimpBlock'], Staff: ['MinerSpeed','metalDrop','FarmerSpeed','LumberjackSpeed','fragmentsDrop','ExplorerSpeed','DragimpSpeed','ScientistSpeed']};
  const out = {};
  for (const type of ['Shield','Staff']) {
    selectHeirloom(-1, type + 'Equipped', true);
    const h = getSelectedHeirloom();
    let guard = 0, bought = 0;
    while (guard++ < 5000) {
      // pick cheapest-in-priority affordable mod, round robin weighting
      let best = -1, bestScore = Infinity;
      h.mods.forEach((m, i) => {
        const p = pri[type].indexOf(m[0]); if (p < 0) return;
        const c = getModUpgradeCost(h, i, 1); if (!isFinite(c)) return;
        const score = c * (1 + p * 0.35);
        if (score < bestScore) { bestScore = score; best = i; }
      });
      if (best < 0) break;
      const before = h.mods[best][3];
      selectedMod = best; upgradeMod(true, 1);
      if (h.mods[best][3] === before) break;
      bought++;
    }
    out[type] = h.mods.map(m => m[0] + '=' + Math.round(m[1]) + ' (+' + m[3] + ')').join(', ');
  }
  try { cancelTooltip(); } catch(e) {}
  return out;
}
