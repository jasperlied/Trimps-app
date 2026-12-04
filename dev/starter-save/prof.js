() => {
  const F0 = window.__FINAL; if (!F0) return 'no final';
  const rows = [{active: true, priority: 1, profileName: 'Light', overwrite: false, row: 0}, {active: true, priority: 2, profileName: 'Full', overwrite: false, row: 1}];
  const L = JSON.parse(F0.light), F = JSON.parse(F0.full);
  for (const [o, name] of [[L, 'Light'], [F, 'Full']]) { if (o.profileSettings) { o.profileSettings.value = rows; } o.ATprofile = name; }
  const light = JSON.stringify(L), full = JSON.stringify(F);
  localStorage.setItem('atSettings', light);
  localStorage.setItem('atSettingsProfiles', JSON.stringify({Light: light, Full: full}));
  window.__FINAL2 = {save: F0.save, light, full};
  return {hasPS: !!L.profileSettings, lens: [light.length, full.length], heHr: L.heliumHrPortal, portal: L.autoPortal, hdL: L.hdFarmSettings.value[0].active, hdF: F.hdFarmSettings.value[0].active};
}
