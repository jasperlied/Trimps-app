() => {
  const S = (k, v) => setPageSetting(k, v, 1);
  S('gatherType', 1); S('upgradeType', 1); S('autoMaps', 1); S('autoStance', 2); S('autoFight', 1);
  S('jobType', 1); S('buildingsType', true); S('equipOn', true); S('autoPerks', true);
  S('magmiteSpending', 2); S('magmiteAutoFuel', true); S('autoNature', true); S('trapTrimps', true);
  S('autoGoldenSettings', [
    {active: true, priority: 1, golden: 'v-1', runType: 'All', challenge: 'All', challenge3: 'All', challengeOneOff: 'All', row: 0},
    {active: true, priority: 2, golden: 'b-1', runType: 'All', challenge: 'All', challenge3: 'All', challengeOneOff: 'All', row: 1}
  ]);
  S('geneAssist', true); S('geneAssistTimer', -1); S('geneAssistTimerSpire', 45); S('geneAssistTimerHard', 8);
  S('spireHitsSurvived', 10); S('spireMapBonus', true); S('spireNurseries', 0);
  S('autoPortal', window.__PORTAL || 'Off');
  saveSettings && saveSettings();
  const g = k => getPageSetting(k, 1);
  return ['gatherType','upgradeType','autoMaps','autoStance','jobType','buildingsType','equipOn','autoPerks','magmiteSpending','autoNature','autoPortal'].map(k => k + '=' + JSON.stringify(g(k)));
}
