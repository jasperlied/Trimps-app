# Starter save generator

How `starter-save.js` was made (see AGENTS.md, "The starter save"). Rough order used:

1. `python3 driver.py &` keeps a headless Chrome on the game (profile in ./profile). `./run.sh file.js` evaluates a file in the page.
2. Clear localStorage, load the page, set `window.__HE` (total helium), then run `gen_init.js` (veteran meta + bone rewards), `nu.js` (spend Nullifium on heirlooms), `portal.js` (Perky allocation), `atset.js` and `atmaps.js` (AT settings), `ga.js` (Gene Assist), `act.js` (portal), `hook.js` (captures the save at z299/z301), `warp.js` (24h Time Warp; repeat as needed).
3. `prep.js` reloads the z299 snapshot and fixes the shield; `assist.js` makes Spire II enemies 1 HP so it clears with the game's own reward code.
4. Load the z301 save in the app, run `final.js` (single-run bone bonuses, Light/Full settings) and `prof.js` (profiles), then write `starter-save.js` / `starter-save.txt`.

These are working scripts, not a polished tool. Paths inside assume `/home/claude/tools` and a local server on port 8765.
