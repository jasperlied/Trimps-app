// Load bundled AutoTrimps (SadAugust fork) — same as the official userscript, but from local files
(function () {
	try {
		if (localStorage.getItem('trimpsAppDisableAT') === '1') return;
	} catch (e) {}
	window.offlineTimeSpeed = game.global.timeWarpLimit;
	game.global.timeWarpLimit = 0;
	var s = document.createElement('script');
	s.id = 'AutoTrimps-SadAugust';
	s.src = 'at/AutoTrimps2.js';
	document.head.appendChild(s);
})();
