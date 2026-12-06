# AGENTS.md — Trimps app (read this first)

Instructions and memory for any AI agent or developer working on this repo. If you change how the app works, update this file and `CHANGELOG.md` in the same commit.

## What this repo is

Jasper's personal, installable (PWA) copy of the idle game **Trimps**, with **AutoTrimps** built in, hosted on GitHub Pages at `https://jasperlied.github.io/Trimps-app/` and installed on an Android phone (landscape only).

It is **not** a GitHub fork. It is a new repo made of copies of upstream projects plus our own additions. All upstream code is GPL, and the licence files are kept (`license.txt`, `at/LICENSE`).

| Upstream | Version / commit bundled | Where it lives here |
|---|---|---|
| Trimps — github.com/Trimps/Trimps.github.io | 5.10.1, commit `b9edb1d` (2025-03-12) | repo root (`index.html`, `main.js`, `config.js`, `css/`, ...) |
| AutoTrimps, SadAugust fork — github.com/SadAugust/AutoTrimps | 7.2.8, commit `0cf73d4` (2026-11-14) | `at/` |
| Graphs (Quiaaaa) — github.com/Quiaaaa/AutoTrimps | commit `1a6a322` | `at/ext/Graphs.js`, `at/ext/highcharts/`, `at/ext/dark-graph.css` |
| Void Map Clarifier — github.com/stellar-demesne/Trimps-VoidMapClarifier | commit `6ed3360` | `at/ext/VoidMapClarifier.js` |
| jQuery 3.7.1, Select2 4.1.0-rc.0 (npm) | — | `at/ext/jquery.min.js`, `at/ext/select2.min.js`, `at/ext/select2.min.css` |

Everything is served locally (no CDNs), so the app works offline.

## Our customizations (the complete list)

### Files we added (ours, safe to edit)
- `manifest.webmanifest`: PWA manifest. `display: fullscreen`, **`orientation: landscape`** (the game layout is built for wide screens; portrait was unusable).
- `icon-192.png`, `icon-512.png`: upscaled game favicon on a dark background.
- `sw.js`: **generated, do not hand-edit.** Run `python3 gen-sw.py` after changing any file. It precaches every app file (bypassing the HTTP cache), serves the page network-first and everything else cache-first. Cache name = content hash.
- `gen-sw.py`: generator for `sw.js` (skips `dev/` and the docs).
- `boot-seed.js`: first launch only, when there is no `trimpSave1` in localStorage. Loads `STARTER_SAVE`, shifts its timers to "now" so the first launch doesn't Time Warp, forces autosave on, and seeds the AutoTrimps settings plus profiles.
- `starter-save.js`: defines `STARTER_SAVE`, `STARTER_AT` (Light profile settings) and `STARTER_AT_PROFILES` (`{Light, Full}`). `starter-save.txt` is the same save as an importable string.
- `boot-at.js`: loads `at/AutoTrimps2.js` from local files, like the official userscript (it sets `timeWarpLimit` to 0 until AT has loaded). Setting `localStorage.trimpsAppDisableAT = '1'` disables it.
- `boot-fix.js`: save repairs after `main.js` loads. Each block checks the save state, so it is idempotent. (1) `challenges`: decayDone/frugalDone/slowDone plus unlocking Arbalest and Gambeson, if HZE ≥ 200. (2) `robotrimp`: roboTrimpLevel 10, Foremany (+12500 autoCraftModifier), AutoJobs/AutoStructure buttons, Geneticistassist, bionicOwned → 11 plus a BW XI (z275) map, if HZE ≥ 260 and robo < 10. (3) `playerSpire`: init if needed (+20 Spirestones); if rowsAllowed ≤ 2, build it like a z310 player: 7 floors, traps unlocked, upgrades Frost 3/Fire 3/Strength 2/Condenser 2, a fixed 35-cell layout (Frost first column, 3 poison rows with 2 Condensers, 4 fire rows with 2 Strength), 1.5M Rs, 160 Ss, tutorialStep 6, threat 760. Needed because `gen_init.js` faked the history (HZE 300, Spire I done) without these first-time rewards.
- `boot-sw.js`: registers the service worker; reloads once when an update takes control.
- `cloud-sync.js`: cloud save in a **secret GitHub Gist**. Adds a **Cloud** button to the bottom bar. The token (gist scope only) is stored in `localStorage.trimpsAppCloud` and **never in the repo**. Gist description `Trimps app save (do not edit)`, files `trimps-save.txt`, `autotrimps-settings.json`, `meta.json`. Uploads every 10 min and on `visibilitychange` (hidden; keepalive, save file only because of the 64 KB limit). On start it offers to load a newer cloud save. A `pending` flag is set before the leave-upload and cleared on success; a pending upload is retried on `visible` and on start. `lastError` is shown in the panel. Before loading it backs up to `localStorage.trimpSaveBackup`.
- `app-mobile.css`: compact layout, active only under `@media (orientation: landscape) and (max-height: 600px)`. Smaller top row (`9vw`), build queue shows only the AutoTraps and Build buttons, no empty line in the battle header, smaller Void Map Clarifier badge so the Science amount stays visible, maps list fits inside the battle panel, smaller bottom bar. Check Traps and the breeding rate are deliberately **visible**: Jasper asked for them back. The AT "V: x/10 | AL" line is hidden by overflow (accepted).
- `README.md`, `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`, `.nojekyll`.
- `dev/`: tools that are not served to the app (see below).

### Upstream files we patched (re-apply these after every update)
1. **`index.html`** (Trimps)
   - In `<head>`, after the favicon link: `<link rel="manifest" href="manifest.webmanifest">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<meta name="theme-color" content="#121212">`, `<link rel="apple-touch-icon" href="icon-192.png">`.
   - After `css/style.css`: `<link rel="stylesheet" href="app-mobile.css">` (it must come after style.css).
   - After `lz-string.js`: `starter-save.js`, then `boot-seed.js`.
   - After `main.js`: `boot-fix.js`, `boot-at.js`, `boot-sw.js`, `cloud-sync.js`.
2. **`at/AutoTrimps2.js`** (AutoTrimps)
   - `basepath: 'https://SadAugust.github.io/AutoTrimps/'` → `basepath: new URL('at/', document.baseURI).href`.
   - `installedExternal: [...CDN urls...]` → local `new URL('at/ext/jquery.min.js', document.baseURI).href`, plus the same for `select2.min.js`, `Graphs.js` and `VoidMapClarifier.js`.
   - The select2 CSS CDN url → `` `${atConfig.initialise.basepath}ext/select2.min.css` ``.
3. **`at/ext/Graphs.js`**: the highcharts base url and `graphsBasePath` → `new URL('at/ext/', document.baseURI).href`.
4. Removed from Trimps: `Kongregate_Game_Shell.html`, `indexKong.html`. The Trimps README was replaced by ours.

## AutoTrimps profiles (Jasper's preference)

Jasper wants to make the strategic calls himself, without feeling like a passenger. **Light is the default.**
- **Light:** auto fight, stance, buildings, jobs, upgrades, gather, equipment, Gene Assist (timer 30s, Spire 45s), map bonus and prestige maps, golden upgrades (Void until 72%, then Battle), Nature, magmite/generator, Auto Perks (Perky) with Preset Swap per challenge (z280 preset for pushing), **Warpstations + Auto Gigastations on** (AT's default is off — this was missing in v1.0.0), **auto portal = Helium Per Hour, "Portal: After Voids", don't portal before z310**. Off: HD farming, auto heirlooms, Fluffy evolve, dailies, C2 runner, bone shrine automation, Spire farming.
- **Full:** Light plus HD farming, auto heirlooms, Fluffy evolve, Spire hits-survived 5.
- Profiles live in `localStorage.atSettingsProfiles` and the AT `profileSettings` rows.

## The starter save (honest notes)

Zone 301, just after Spire II. It was generated by running the real game headless with AutoTrimps (scripts in `dev/starter-save/`). The veteran meta set before the run: HZE 300, 181 portals, Spire I cleared, U1 perks unlocked, Scientist IV, C2 values (sum ≈ 809% reward), Masteries tiers 1–5, Nature lvl 9, generator upgrades, timed achievements, 120k Nullifium spent on a Magmatic shield and staff, about 200B total helium (perks allocated by Perky z280).
- **All Bone Trader rewards:** all 10 Exotic Imports, the 4 permanent bone upgrades at level 10, 10 Bone Shrine charges, all 4 single-run bonuses active, 327 bones.
- **Spire II was assisted:** AutoTrimps failed it repeatedly, so its 100 cells were cleared with enemy health set to 1 (`dev/starter-save/assist.js`). The game's own reward code ran normally, but it granted the "Invincible" achievement as a side effect.
- The perk respec is unused. 2e8 Dark Essence is unspent.
- Known gaps (fixed by `boot-fix.js`): player Spire, Frugal/Slow/Decay, RoboTrimp/BW rewards were missing because the history was set directly. Lesson: when faking progress, check the side effects of first-time rewards (Spire I: player Spire + Spirestones; carried-heirloom slots are computed from `spiresCompleted`).

## How to update to a new upstream version

1. Create a branch (`update-trimps-x.y` or `update-at-x.y.z`).
2. Clone the new upstream release and copy its files over the matching folder here (Trimps → root, AT → `at/`, Graphs/VMC → `at/ext/`). Don't overwrite our own files (list above).
3. Re-apply the "Upstream files we patched" list. Check that AT's `installedExternal` didn't gain new CDN entries; if it did, vendor them into `at/ext/`.
4. If `index.html` changed structure, check the element ids used by `app-mobile.css` and `cloud-sync.js` (`#topRow`, `#resourceColumn`, `#miscColumn`, `#trimps`, `#queueContainer`, `#buildingsQueue`, `#buyContainer`, `#settingsTable`, `#mapsHere`, `#rightCol`, `#goodGuyName`, `#science`).
5. `python3 gen-sw.py`.
6. Test (see below) at a phone landscape viewport (about 891×411, dpr 2.6).
7. Open a PR, Jasper merges it, Pages redeploys, and phones update on their next open.

Saves stay compatible: Trimps migrates old saves itself.

## Testing

Serve locally with `python3 -m http.server 8765` from the repo root, then:
- `dev/tests/apptest.py`: first launch (starter save, AT loaded, Light profile), reload, offline, Time Warp after time away.
- `dev/tests/swtest.py`: the service worker controls the page, the Cloud button shows online and offline.
- `dev/tests/cloudtest.py`: two simulated devices against a mocked GitHub API (upload, newer-save prompt, load).
- `dev/tests/m.py <ids> [screenshot.png]`: prints element bounding boxes at the phone viewport (for layout work).

## Rules
- Never commit tokens, saves or personal data. Cloud saves go to the gist only.
- Keep changes minimal and practical. Jasper dislikes over-engineering and is on mobile.
- After any change: `python3 gen-sw.py`, commit, push. Commit messages end with the attribution lines if the session requires them.
- Update `CHANGELOG.md` (human-readable) and this file (technical) with every change.
- Versions: tag releases `vMAJOR.MINOR.PATCH` (patch = fix, minor = feature, major = new upstream Trimps version or another big change), add a matching heading to `CHANGELOG.md`, and push the tag (`git push origin vX.Y.Z`). Current: v1.0.4.
