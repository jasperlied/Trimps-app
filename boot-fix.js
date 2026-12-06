// Repairs for the starter save (runs once per device, after the game has loaded).
(function () {
	try {
		// v1.0.0 starter save: Spire I was marked as cleared without running the game's first-clear reward,
		// so the player-owned Spire (Spire tab) was never built. Same fix the game uses for older saves.
		if (game.global.spiresCompleted >= 1 && !playerSpire.initialized) {
			playerSpire.init();
			playerSpire.spirestones += 20;
			playerSpire.updateSpirestoneText();
			message('Your own Spire is now unlocked: see the Spire tab next to Mastery and Nature. You found 20 Spirestones.', 'Story');
		}
	} catch (e) { console.error('boot-fix failed', e); }
})();
