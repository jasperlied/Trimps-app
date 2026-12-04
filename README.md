# Trimps app

A personal, installable copy of [Trimps](https://trimps.github.io) for an Android phone:

- **Installable app (PWA):** home-screen icon, full screen, works offline after the first load.
- **AutoTrimps built in:** the [SadAugust fork](https://github.com/SadAugust/AutoTrimps) loads automatically from local files, no userscript needed. Its settings button sits in the game's top bar.
- **Offline progress:** Trimps' own Time Warp replays up to 24 hours of play when you reopen the app (AutoTrimps keeps running during it). Longer gaps are paid out as resources.
- **Starter save:** on first launch, on a device with no save yet, the game starts at **zone 301, just after clearing Spire II**. That save is a realistic veteran (around 50B helium, Spire I cleared before, typical Masteries/C2s/Generator) with **every Bone Trader reward**: all 10 Exotic Imports, all 4 permanent Bone upgrades at level 10, a full Bone Shrine, and spare bones.

## Install on Android

1. Open the GitHub Pages link in **Chrome**.
2. Wait until the game has loaded once, so it is cached for offline use.
3. Tap **⋮ → Add to Home screen → Install**.

## Cloud save (GitHub Gist)

Tap **Cloud** in the bottom bar and paste a GitHub token that has only the `gist` scope ([create one](https://github.com/settings/tokens/new?scopes=gist&description=Trimps%20app%20save)). The app keeps your save and AutoTrimps settings in a secret gist. It uploads every 10 minutes and whenever you leave the app. On another device, connect with the same token and it offers to load the newer save. The token stays on the device and is never in this repo.

## Good to know

- Your progress lives in the app's storage on the phone. Use the game's **Export** button now and then to keep a backup.
- To start over from the starter save, import `starter-save.txt` from this repo through the game's **Import** button.
- To turn AutoTrimps off, run `localStorage.setItem('trimpsAppDisableAT','1')`. Removing that key turns it back on.

## Credits and licences

- Trimps © GreenSatellite, GPL-3.0 (see `license.txt`).
- AutoTrimps (SadAugust fork), GPL-3.0 (see `at/LICENSE`). Includes Quiaaaa's Graphs and stellar-demesne's Void Map Clarifier.
- This repo adds only the app wrapper: `manifest.webmanifest`, `sw.js`, `boot-*.js`, the icons and the starter save.
