() => {
  const out = {};
  // all single-run Bone Trader bonuses active for this run
  for (const k in game.singleRunBonuses) { const b = game.singleRunBonuses[k]; if (!b.owned) { b.owned = true; try { b.fire && b.fire(); } catch (e) {} } }
  game.options.menu.offlineProgress.enabled = 1; // Time Warp
  // Perky preset for pushing
  try { fillPresetPerky('z280'); } catch (e) { out.perkyErr = String(e); }
  const S = (k, v) => setPageSetting(k, v, 1);
  // ---- LIGHT ----
  S('autoPortal', 'Helium Per Hour'); S('heliumHrPortal', 1); S('heliumHrDontPortalBefore', 310); S('heliumHrBuffer', 10);
  S('autoPerks', true); S('presetSwap', true);
  S('dailyPortal', 0); S('c2RunnerStart', false);
  S('autoHeirlooms', false); S('heirloomAuto', false); S('fluffyEvolve', false);
  S('spireHitsSurvived', -1); S('spireMapBonus', true);
  const hd = getPageSetting('hdFarmSettings'); hd[0].active = false; S('hdFarmSettings', hd);
  const vm = getPageSetting('voidMapSettings'); vm[0].active = false; S('voidMapSettings', vm);
  const bs = getPageSetting('boneShrineSettings'); bs[0].active = false; S('boneShrineSettings', bs);
  saveSettings();
  const light = serializeSettings();
  // ---- FULL ----
  hd[0].active = true; S('hdFarmSettings', hd);
  S('heirloomAuto', true); S('spireHitsSurvived', 5); S('fluffyEvolve', true);
  const full = serializeSettings();
  // back to light
  localStorage.setItem('atSettings', light);
  localStorage.setItem('atSettingsProfiles', JSON.stringify({Light: light, Full: full}));
  out.hasProfileSetting = typeof autoTrimpSettings.ATprofile;
  save(false, true);
  window.__FINAL = {save: save(true), light, full};
  out.single = Object.keys(game.singleRunBonuses).map(k => k + ':' + game.singleRunBonuses[k].owned);
  out.w = game.global.world;
  return out;
}
