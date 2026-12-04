() => { const T = (window.__H || 24) * 3600000; game.global.start -= T; game.global.lastOnline -= T; return 'ok' }
