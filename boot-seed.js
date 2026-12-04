// First launch: load the bundled starter save (zone 301, just after Spire II) + AutoTrimps settings.
// Only runs when there is no existing save on this device.
(function () {
	try {
		if (localStorage.getItem('trimpSave1') !== null) return;
		if (typeof STARTER_SAVE === 'undefined') return;
		var g = JSON.parse(LZString.decompressFromBase64(STARTER_SAVE));
		var now = Date.now();
		// Start the clock now, so the first launch doesn't time-warp
		var shift = now - (g.global.start + g.global.time);
		g.global.lastOnline = now;
		g.global.start = now;
		g.global.time = 0;
		['portalTime', 'zoneStarted', 'mapStarted', 'lastSoldierSentAt', 'lastSkeletimp', 'lastBonePresimpt'].forEach(function (k) {
			if (g.global[k] > 0) g.global[k] += shift;
		});
		if (g.global.lastOfflineProgress) g.global.lastOfflineProgress = now;
		// the snapshot was taken during a Time Warp, when AutoTrimps pauses autosave
		g.options.menu.autoSave.enabled = 1;
		if (g.permaBoneBonuses && g.permaBoneBonuses.boosts) g.permaBoneBonuses.boosts.lastChargeAt = -1;
		localStorage.setItem('trimpSave1', LZString.compressToBase64(JSON.stringify(g)));
		if (typeof STARTER_AT !== 'undefined' && localStorage.getItem('atSettings') === null) localStorage.setItem('atSettings', STARTER_AT);
		if (typeof STARTER_AT_PROFILES !== 'undefined' && localStorage.getItem('atSettingsProfiles') === null) localStorage.setItem('atSettingsProfiles', STARTER_AT_PROFILES);
	} catch (e) {
		console.error('Starter save failed', e);
	}
})();
