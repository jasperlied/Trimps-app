# Changelog

What changed in the app, newest first. Technical details for agents and developers are in `AGENTS.md`.

## v1.0.4 — 2026-12-06
- The save gets what a z310 player has collected on the way. These are added automatically on the next open:
  - Completed Decay, Frugal and Slow challenges. That means Megabooks at 60%, and the **Arbalest** and **Gambeson** equipment.
  - **RoboTrimp level 10**, with the Bionic Wonderland rewards (Foremany, Geneticistassist and so on) and the next Bionic Wonderland map at z275.
  - **Your own Spire**: 7 floors, Poison and Condenser unlocked, upgraded traps, a ready-made layout, 1.5M Runestones and 160 Spirestones.

## v1.0.3 — 2026-12-06
- Fix: the player-owned Spire (Spire tab) is unlocked. The starter save marked Spire I as cleared without running the game's first-clear reward, so it was never built. Existing players get it automatically on the next open, with 20 Spirestones and 200 Runestones.

## v1.0.2 — 2026-12-06
- Cloud save: if the upload when you leave the app gets cut off by the phone, it is retried as soon as you come back or reopen the app. The Cloud window shows the last error, if there was one.

## v1.0.1 — 2026-12-06
- Fix: Warpstations and Auto Gigastations are now on in the Light and Full AutoTrimps profiles. AutoTrimps has them off by default, so v1.0.0 never bought Warpstations or Gigastations. This only affects new installs; existing players switch it on in AutoTrimps → Buildings.

## v1.0.0 — 2026-12-04 (Trimps 5.10.1, AutoTrimps SadAugust 7.2.8)
- Added `AGENTS.md` (complete list of customizations, update procedure, tests) and the tools under `dev/`.
- Update fix: the app always loads the newest page when online, and updates never cache stale files.
- **Cloud save** to a secret GitHub Gist (Cloud button in the bottom bar).
- Phone layout: Check Traps and the breeding rate are back, and the Science amount is visible again.
- Phone layout: smaller top row, the build area shows only the Build button, no empty line in the battle header, the maps list fits on screen.
- The app is locked to landscape.
- First release: installable offline app, Trimps 5.10.1, AutoTrimps (SadAugust 7.2.8) built in with Light and Full profiles, zone-301 starter save with all bone rewards, offline progress through Time Warp.
