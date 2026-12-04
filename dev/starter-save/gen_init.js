() => {
  const H = window.__HE || 1e11;
  const G = game.global;
  // --- veteran meta: HZE 300, Spire I cleared, Spire II not yet ---
  G.highestLevelCleared = 299;
  G.totalPortals = 180;
  game.stats.totalPortals.valueTotal = 180;
  G.spiresCompleted = 1;
  G.sLevel = 4;
  ['Looting_II','Carpentry_II','Motivation_II','Power_II','Toughness_II','Overkill','Resourceful','Coordinated','Siphonology','Anticipation','Resilience','Meditation','Relentlessness','Carpentry','Artisanistry','Range','Agility','Bait','Trumps','Pheromones','Packrat','Motivation','Power','Toughness','Looting'].forEach(p => game.portal[p].locked = false);
  const c2 = {Discipline:115, Metal:110, Size:105, Balance:105, Meditate:110, Trimp:75, Trapper:60, Electricity:95, Coordinate:85, Slow:110, Nom:95, Mapology:90, Toxicity:90, Watch:105, Lead:85};
  for (const k in c2) game.c2[k] = Math.round(c2[k] * 2.2);
  try { countChallengeSquaredReward(); } catch (e) {}
  // Masteries tiers 1-5
  let spent = 0;
  for (const k in game.talents) { const t = game.talents[k]; if (t.tier <= 5) { t.purchased = true; } }
  G.spentEssence = 5e9; G.essence = 2e8;
  // Nature
  ['Poison','Wind','Ice'].forEach(e => { game.empowerments[e].level = 9; });
  // --- ALL bone rewards ---
  for (const k in game.unlocks.imps) game.unlocks.imps[k] = true;
  for (const k in game.permaBoneBonuses) game.permaBoneBonuses[k].owned = 10;
  game.permaBoneBonuses.boosts.charges = 10;
  G.b = 300;
  // Nullifium for heirlooms
  G.nullifium = 60000;
  // --- Heirlooms: roll many at z299, keep best shield + staff ---
  const shieldPref = {trimpAttack:6, critDamage:5, critChance:5, trimpHealth:6, voidMaps:4, plaguebringer:3, trimpHealth:2, trimpBlock:1};
  const staffPref = {MinerSpeed:9, metalDrop:9, FarmerSpeed:3, LumberjackSpeed:3, fragmentsDrop:3, DragimpSpeed:2, ExplorerSpeed:2, FluffyExp:1};
  for (let i = 0; i < 120; i++) createHeirloom(299);
  const score = (h, pref) => h.rarity * 10 + h.mods.reduce((s, m) => s + (pref[m[0]] || 0), 0);
  const best = (type, pref) => G.heirloomsExtra.map((h,i)=>[h,i]).filter(([h]) => h.type === type).sort((a,b)=>score(b[0],pref)-score(a[0],pref))[0];
  const res = {};
  for (const [type, pref] of [['Shield', shieldPref], ['Staff', staffPref]]) {
    const b = best(type, pref);
    if (b) { selectHeirloom(G.heirloomsExtra.indexOf(b[0]), 'heirloomsExtra', true); equipHeirloom(true); res[type] = b[0].name + ' ' + b[0].mods.map(m=>m[0]).join(','); }
  }
  G.heirloomsExtra = [];
  // Dimensional Generator (veteran levels)
  ['Hybridization','Storage','Shielding','Slowburn'].forEach(k => game.permanentGeneratorUpgrades[k].owned = true);
  game.generatorUpgrades.Efficiency.upgrades = 25; game.generatorUpgrades.Capacity.upgrades = 25;
  game.generatorUpgrades.Supply.upgrades = 12; game.generatorUpgrades.Overclocker.upgrades = 1;
  G.magmite = 100; game.options.menu.generatorStart.enabled = 3;
  // Achievements a z300 veteran typically has
  const A = {blockTimed:3, wallTimed:3, angerTimed:3, doomTimed:3, prisonTimed:5, bionicTimed:4, starTimed:4, spireTimed:4, humaneRun:5, totalMaps:6, totalZones:7, portals:6, heliumHour:8, totalHeirlooms:5};
  for (const k in A) if (game.achievements[k] && typeof game.achievements[k].finished === 'number') game.achievements[k].finished = Math.max(game.achievements[k].finished, A[k]);
  calculateAchievementBonus();
  res.ach = G.achievementBonus;
  // --- Helium ---
  G.heliumLeftover = H; G.totalHeliumEarned = H; game.resources.helium.owned = 0;
  G.portalActive = true;
  return res;
}
