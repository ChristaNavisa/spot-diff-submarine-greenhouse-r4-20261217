# The Submarine Greenhouse — 10 Depths, 80 Differences

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ChristaNavisa/spot-diff-submarine-greenhouse-r4-20261217/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ChristaNavisa/spot-diff-submarine-greenhouse-r4-20261217/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game aboard a submarine that grows a greenhouse.
Ten depths — Seed Vault, Kelp Gallery, Coral Nursery, Engine Garden,
Observatory Dome, Tide Kitchen, Chart Room, Bubble Conservatory,
Lantern Reef, Captain's Greenhouse — each with 8 differences, 80 in all.
Deeper depths hide subtler changes: near-color swaps and small shifts
replace the bold vanish-and-grow tricks of the shallows.

Play: open `game/index.html`. Click either picture where it differs.
H spends a hint, M toggles the magnifier lens, arrow keys move the twin
cursor mirrored on both panels, Enter marks it, 1–0 jump between depths,
D cycles Cruise / Dive / Abyss difficulty. Streaks raise the score,
wrong clicks shake the hull and break the streak.

Structure: `game/scenes.js` (depths, props, differences), `game/draw.js`
(every picture), `game/game.js` (state, input, frame), `game/style.css`.
No network, no build step, no dependencies.
