if ('serviceWorker' in navigator) {
	window.addEventListener('load', function () {
		navigator.serviceWorker.register('sw.js').then(function (reg) { reg.update(); }).catch(function (e) { console.warn('SW registration failed', e); });
	});
	// When an app update has been downloaded and taken over, reload once so it shows straight away
	var hadController = !!navigator.serviceWorker.controller;
	navigator.serviceWorker.addEventListener('controllerchange', function () {
		if (!hadController) { hadController = true; return; }
		if (sessionStorage.getItem('appUpdated')) return;
		sessionStorage.setItem('appUpdated', '1');
		try { if (typeof save === 'function') save(false, true); } catch (e) {}
		location.reload();
	});
}
