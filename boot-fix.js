// One-time repairs for the starter save, run after the game has loaded and before AutoTrimps.
// The starter save faked a veteran's history (highest zone 300, Spire I done) without the first-time
// rewards a real player collects on the way. Each block checks the save itself, so it only runs once
// and is harmless on a save that already has it.
(function () {
	var fixed = [];
	function safe(name, fn) { try { if (fn()) fixed.push(name); } catch (e) { console.error('boot-fix ' + name, e); } }

	// Challenges every z300 player has done: Decay (Gardens), Frugal (Megabooks 60%), Slow (Arbalest + Gambeson)
	safe('challenges', function () {
		if (game.global.highestLevelCleared < 200) return false;
		var changed = false;
		if (!game.global.decayDone) { game.global.decayDone = true; game.challenges.Decay.completed = true; changed = true; }
		if (!game.global.frugalDone) { game.global.frugalDone = true; changed = true; }
		if (!game.global.slowDone) {
			game.global.slowDone = true;
			if (game.equipment.Arbalest.locked) unlockEquipment('Arbalest');
			if (game.equipment.Gambeson.locked) unlockEquipment('Gambeson');
			changed = true;
		}
		return changed;
	});

	// RoboTrimp + Bionic Wonderland rewards (BW 125..260 cleared, next BW map is 275)
	safe('robotrimp', function () {
		if (game.global.highestLevelCleared < 260 || game.global.roboTrimpLevel >= 10) return false;
		var oldBw = game.global.roboTrimpLevel ? 125 + (game.global.roboTrimpLevel - 1) * 15 : 0;
		game.global.roboTrimpLevel = 10;
		if (oldBw < 125) game.global.autoCraftModifier += 12500; // Foremany
		toggleAutoJobs(true);
		toggleAutoStructure(true);
		if (!game.global.Geneticistassist) {
			game.global.Geneticistassist = true;
			unlockJob('Geneticist');
			addNewSetting('GeneticistassistTarget');
			addNewSetting('geneSend');
		}
		if (game.global.bionicOwned < 11) {
			game.global.bionicOwned = 10;
			game.mapUnlocks.roboTrimp.createMap(10); // Bionic Wonderland XI (z275)
		}
		var chain = document.getElementById('chainHolder');
		if (chain) chain.style.visibility = 'visible';
		if (typeof updateForemenCount === 'function') updateForemenCount();
		return true;
	});

	// Player-owned Spire, built like a z310 player's: 7 floors, Poison/Condenser unlocked, upgraded traps
	safe('playerSpire', function () {
		if (game.global.spiresCompleted < 1) return false;
		var ps = playerSpire;
		if (!ps.initialized) { ps.init(); ps.spirestones += 20; }
		if (ps.rowsAllowed > 2) return false; // already built by the player
		['Fire', 'Frost', 'Strength', 'Poison', 'Condenser'].forEach(function (t) { playerSpireTraps[t].locked = false; });
		while (ps.rowsAllowed < 7) ps.addRow(true);
		for (var c = 0; c < ps.layout.length; c++) if (ps.layout[c].trap && ps.layout[c].trap.name) ps.sellTrap(c);
		ps.runestones = 1e9;
		// Upgrades a z310 player has: Frost 3 (z230, z275), Fire 3 (z250, z300), Strength 2, Condenser 2 (+5% helium each)
		['Frost', 'Frost', 'Fire', 'Fire', 'Strength', 'Condenser'].forEach(function (t) { ps.buyUpgrade(t, true); });
		// Enemies enter bottom-left and walk right, floor by floor: slow them, stack poison, then burn
		var layout = [
			'Frost', 'Poison', 'Poison', 'Poison', 'Condenser',
			'Frost', 'Poison', 'Poison', 'Poison', 'Poison',
			'Frost', 'Poison', 'Poison', 'Poison', 'Condenser',
			'Frost', 'Fire', 'Fire', 'Fire', 'Strength',
			'Frost', 'Fire', 'Fire', 'Fire', 'Strength',
			'Frost', 'Fire', 'Fire', 'Fire', 'Fire',
			'Frost', 'Fire', 'Fire', 'Fire', 'Fire'
		];
		for (var i = 0; i < layout.length; i++) ps.buildTrap(i, layout[i]);
		ps.runestones = 1.5e6;
		ps.spirestones = 160;
		ps.tutorialStep = 6;
		ps.difficulty = ps.difficultyHidden = 760;
		ps.peakThreat = Math.max(ps.peakThreat, 830);
		ps.enemiesKilled = Math.max(ps.enemiesKilled, 60000);
		ps.drawSpire(); ps.drawInfo(); ps.updateSpirestoneText();
		return true;
	});

	if (fixed.length) {
		message('Save repaired (' + fixed.join(', ') + '): Arbalest, Gambeson, RoboTrimp and your own Spire are now as a z310 player would have them.', 'Story');
		try { save(false, true); } catch (e) {}
	}
})();
