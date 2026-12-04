() => {
  const S = (k, v) => setPageSetting(k, v, 1);
  const base = {runType: 'All', challenge: 'All', challenge3: 'All', challengeOneOff: 'All'};
  S('mapBonusSettings', [
    {active: true, special: 'lmc', gather: 'metal', jobratio: '1,1,2,0'},
    Object.assign({active: true, priority: 1, world: 10, endzone: 999, cell: 1, autoLevel: true, level: -1, repeat: 10, hdRatio: 4, jobratio: '1,1,2,0', special: 'lmc', gather: 'metal', row: 1}, base)
  ]);
  S('hdFarmSettings', [
    {active: true, jobratio: '1,1,2,0', mapCap: 100},
    Object.assign({active: true, priority: 1, world: 150, endzone: 999, cell: 1, autoLevel: true, level: -1, hdType: 'world', hdBase: 12, hdMult: 1, mapCap: 60, jobratio: '1,1,2,0', row: 1}, base)
  ]);
  saveSettings();
  return [getPageSetting('mapBonusSettings').length, getPageSetting('hdFarmSettings').length];
}
