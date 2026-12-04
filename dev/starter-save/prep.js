() => {
  const s = localStorage.getItem('gen_pre299'); if (!s) return 'no snapshot';
  load(s);
  // re-apply shield fix (snapshot predates it)
  const h = game.global.ShieldEquipped; const r = h.rarity;
  const mk = (name) => { const st = (game.heirlooms.Shield[name].steps || game.heirlooms.defaultSteps)[r]; return [name, st[1], 0, 0, Math.floor(Math.random()*1000)]; };
  for (let i = 0; i < h.mods.length; i++) {
    if (h.mods[i][0] === 'empty' && !h.mods.some(m => m[0] === 'trimpAttack')) h.mods[i] = mk('trimpAttack');
    else if (h.mods[i][0] === 'trainerEfficiency' && !h.mods.some(m => m[0] === 'trimpHealth')) { game.heirlooms.Shield.trainerEfficiency.currentBonus = 0; h.mods[i] = mk('trimpHealth'); }
  }
  for (const m of h.mods) if (game.heirlooms.Shield[m[0]]) game.heirlooms.Shield[m[0]].currentBonus = m[1];
  return {w: game.global.world, charges: game.permaBoneBonuses.boosts.charges, canRespec: game.global.canRespecPerks, shield: h.mods.map(m=>m[0])};
}
