// Trimps app: cloud save in a private GitHub Gist.
// One-time setup: paste a GitHub token with only the "gist" scope. It is kept on this device only.
// Uploads the game save + AutoTrimps settings every 10 minutes and whenever the app goes to the background.
// On start, if the cloud copy is newer than this device's save, it offers to load it.
(function () {
	var KEY = 'trimpsAppCloud';
	var DESC = 'Trimps app save (do not edit)';
	var FILE_SAVE = 'trimps-save.txt';
	var FILE_AT = 'autotrimps-settings.json';
	var FILE_META = 'meta.json';
	var API = 'https://api.github.com';

	function cfg() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
	function setCfg(c) { localStorage.setItem(KEY, JSON.stringify(c)); }
	function headers(token) {
		return { 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' };
	}
	function gh(method, path, body, token, keepalive) {
		return fetch(API + path, { method: method, headers: headers(token), body: body ? JSON.stringify(body) : undefined, keepalive: !!keepalive })
			.then(function (r) {
				if (!r.ok) return r.text().then(function (t) { throw new Error(r.status + ' ' + t.slice(0, 120)); });
				return r.status === 204 ? null : r.json();
			});
	}

	function localMeta() {
		return { savedAt: Date.now(), world: game.global.world, portals: game.global.totalPortals, he: game.global.totalHeliumEarned };
	}

	function findOrCreateGist(token) {
		return gh('GET', '/gists?per_page=100', null, token).then(function (list) {
			var hit = list.filter(function (g) { return g.description === DESC && g.files[FILE_SAVE]; })[0];
			if (hit) return hit.id;
			var files = {};
			files[FILE_SAVE] = { content: save(true) };
			files[FILE_AT] = { content: localStorage.getItem('atSettings') || '{}' };
			files[FILE_META] = { content: JSON.stringify(localMeta()) };
			return gh('POST', '/gists', { description: DESC, public: false, files: files }, token).then(function (g) {
				var c = cfg(); c.lastUpload = Date.now(); c.lastLocal = c.lastUpload; setCfg(c);
				return g.id;
			});
		});
	}

	var lastUploadedSave = null;
	var applying = false;
	function upload(opts) {
		opts = opts || {};
		var c = cfg();
		if (!c.token || !c.gistId) return Promise.resolve('not set up');
		var s = save(true);
		if (!opts.force && s === lastUploadedSave) return Promise.resolve('unchanged');
		var files = {};
		files[FILE_SAVE] = { content: s };
		// keepalive requests are capped at 64 KB, so only the game save goes along when leaving the app
		if (!opts.keepalive) files[FILE_AT] = { content: localStorage.getItem('atSettings') || '{}' };
		files[FILE_META] = { content: JSON.stringify(localMeta()) };
		return gh('PATCH', '/gists/' + c.gistId, { files: files }, c.token, opts.keepalive).then(function () {
			lastUploadedSave = s;
			c = cfg(); c.lastUpload = Date.now(); c.lastLocal = c.lastUpload; c.pending = false; c.lastError = ''; setCfg(c);
			status('Uploaded ' + new Date().toLocaleTimeString());
			return 'ok';
		}).catch(function (e) {
			var c2 = cfg(); c2.pending = true; c2.lastError = new Date().toLocaleString() + ': ' + e.message; setCfg(c2);
			status('Upload failed: ' + e.message); throw e;
		});
	}

	function fetchCloud() {
		var c = cfg();
		return gh('GET', '/gists/' + c.gistId, null, c.token).then(function (g) {
			var f = g.files[FILE_SAVE], a = g.files[FILE_AT], m = g.files[FILE_META];
			var meta = {};
			try { meta = JSON.parse(m ? m.content : '{}'); } catch (e) {}
			var get = function (file) {
				if (!file) return Promise.resolve(null);
				if (!file.truncated) return Promise.resolve(file.content);
				return fetch(file.raw_url).then(function (r) { return r.text(); });
			};
			return Promise.all([get(f), get(a)]).then(function (x) { return { save: x[0], at: x[1], meta: meta }; });
		});
	}

	function applyCloud(cloud) {
		if (!cloud.save) return;
		// keep a local backup of what is being replaced
		try { localStorage.setItem('trimpSaveBackup', save(true)); } catch (e) {}
		// stop this session from overwriting the loaded save while the page reloads
		applying = true;
		game.options.menu.autoSave.enabled = 0;
		window.save = function () { return ''; };
		localStorage.setItem('trimpSave1', cloud.save);
		if (cloud.at && cloud.at.length > 2) localStorage.setItem('atSettings', cloud.at);
		location.reload();
	}

	// ---------- UI ----------
	var panel, statusEl;
	function status(t) { if (statusEl) statusEl.textContent = t; }
	function btn(label, color, fn) {
		var b = document.createElement('button');
		b.textContent = label;
		b.style.cssText = 'margin:4px;padding:6px 10px;border:0;border-radius:4px;color:#fff;font-size:13px;background:' + color;
		b.onclick = fn;
		return b;
	}
	function openPanel() {
		if (panel) { panel.remove(); panel = null; return; }
		var c = cfg();
		panel = document.createElement('div');
		panel.style.cssText = 'position:fixed;z-index:100000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,440px);background:#222;color:#eee;border:2px solid #aaa;border-radius:8px;padding:12px;font-size:13px;line-height:1.4;font-family:sans-serif';
		var h = document.createElement('div');
		h.innerHTML = '<b style="font-size:15px">Cloud save (GitHub Gist)</b>';
		panel.appendChild(h);
		if (!c.token) {
			var p = document.createElement('div');
			p.innerHTML = 'Paste a GitHub token that only has the <b>gist</b> scope. It stays on this device.<br>' +
				'<a href="https://github.com/settings/tokens/new?scopes=gist&description=Trimps%20app%20save" target="_blank" style="color:#8cf">Create token (scope: gist, no expiration)</a>';
			panel.appendChild(p);
			var inp = document.createElement('input');
			inp.type = 'password'; inp.placeholder = 'ghp_...';
			inp.style.cssText = 'width:100%;margin:8px 0;padding:6px;font-size:13px;color:#000';
			panel.appendChild(inp);
			panel.appendChild(btn('Connect', '#2a7', function () {
				var token = inp.value.trim();
				if (!token) return;
				status('Connecting...');
				findOrCreateGist(token).then(function (id) {
					var prev = cfg();
					setCfg({ token: token, gistId: id, auto: true, lastUpload: prev.lastUpload, lastLocal: prev.lastLocal });
					status('Connected.');
					panel.remove(); panel = null;
					checkCloudNewer(true);
				}).catch(function (e) { status('Failed: ' + e.message); });
			}));
		} else {
			var info = document.createElement('div');
			info.innerHTML = 'Connected. Uploads every 10 min while open, when you leave the app, and when you come back.<br>Last upload: ' + (c.lastUpload ? new Date(c.lastUpload).toLocaleString() : 'never') +
				(c.lastError ? '<br><span style="color:#f99">Last error: ' + c.lastError.replace(/</g, '&lt;') + '</span>' : '');
			panel.appendChild(info);
			panel.appendChild(btn('Upload now', '#27a', function () { status('Uploading...'); upload({ force: true }); }));
			panel.appendChild(btn('Load from cloud', '#a72', function () {
				status('Downloading...');
				fetchCloud().then(function (cloud) {
					var when = cloud.meta.savedAt ? new Date(cloud.meta.savedAt).toLocaleString() : '?';
					if (confirmBox('Replace this device\'s game with the cloud save from ' + when + ' (zone ' + (cloud.meta.world || '?') + ')?', function () { applyCloud(cloud); })) {}
				}).catch(function (e) { status('Failed: ' + e.message); });
			}));
			panel.appendChild(btn('Disconnect', '#555', function () { localStorage.removeItem(KEY); panel.remove(); panel = null; }));
		}
		statusEl = document.createElement('div');
		statusEl.style.cssText = 'margin-top:6px;color:#bbb;min-height:1.2em';
		panel.appendChild(statusEl);
		panel.appendChild(btn('Close', '#444', function () { panel.remove(); panel = null; }));
		document.body.appendChild(panel);
	}
	function confirmBox(text, onYes) {
		var d = document.createElement('div');
		d.style.cssText = 'position:fixed;z-index:100001;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,400px);background:#333;color:#fff;border:2px solid #fc6;border-radius:8px;padding:12px;font-size:14px;font-family:sans-serif';
		d.textContent = text;
		var row = document.createElement('div');
		row.style.marginTop = '8px';
		row.appendChild(btn('Yes, load it', '#a72', function () { d.remove(); onYes(); }));
		row.appendChild(btn('No', '#555', function () { d.remove(); }));
		d.appendChild(row);
		document.body.appendChild(d);
		return true;
	}

	function addButton() {
		var row = document.querySelector('#settingsTable tr');
		if (!row || document.getElementById('cloudSaveBtn')) return;
		var td = document.createElement('td');
		td.id = 'cloudSaveBtn';
		td.className = 'btn btn-primary';
		td.textContent = 'Cloud';
		td.onclick = openPanel;
		row.insertBefore(td, row.children[1] || null);
	}

	// On start: offer the cloud save if it is newer than this device's
	function checkCloudNewer(justConnected) {
		var c = cfg();
		if (!c.token || !c.gistId) return;
		fetchCloud().then(function (cloud) {
			if (!cloud.save || !cloud.meta.savedAt) return;
			var localCfg = cfg();
			var newerThanLocal = cloud.meta.savedAt > Math.max(localCfg.lastUpload || 0, localCfg.lastLocal || 0) + 60000;
			if (newerThanLocal && cloud.save !== save(true)) {
				confirmBox('There is a newer cloud save (zone ' + (cloud.meta.world || '?') + ', ' + new Date(cloud.meta.savedAt).toLocaleString() + '). Load it on this device?', function () { applyCloud(cloud); });
			} else if (justConnected || cfg().pending) {
				upload({ force: true }).catch(function () {});
			}
		}).catch(function (e) { console.warn('Cloud check failed', e); });
	}

	function start() {
		addButton();
		setTimeout(function () { checkCloudNewer(false); }, 4000);
		setInterval(function () { if (cfg().auto && !usingRealTimeOffline) upload().catch(function () {}); }, 10 * 60 * 1000);
		document.addEventListener('visibilitychange', function () {
			if (document.visibilityState === 'hidden' && cfg().auto && !applying) {
				try { save(false, true); } catch (e) {}
				var c = cfg(); c.lastLocal = Date.now(); c.pending = true; setCfg(c);
				upload({ keepalive: true, force: true }).catch(function () {});
			} else if (document.visibilityState === 'visible' && cfg().pending && !applying) {
				// the upload while leaving may have been cut off by the phone: send it now
				setTimeout(function () { upload({ force: true }).catch(function () {}); }, 3000);
			}
		});
	}
	if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
	window.trimpsCloud = { upload: upload, open: openPanel };
})();
