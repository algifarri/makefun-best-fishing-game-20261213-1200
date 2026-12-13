# Tideline Ledger — one pier, one day, every fish written down

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/algifarri/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/algifarri/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An original fishing game for the [make.fun bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
You keep the harbour ledger: each day runs 06:00–20:00 across four spots
(Harbor Pier, Reed Marsh, Rocky Point, Lantern Cove), and every fish you land
is counted, weighed, priced and written into the day's log before the harbour
buys the whole page at dusk.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) — the game runs fully offline, no network requests,
no libraries.

| Action | Input |
|---|---|
| Aim the cast (deep water, bigger fish) | Mouse |
| Charge power, release in the gold band | Hold / release Space or mouse |
| Strike the bite (nibbles are lies) | Space / click when the bobber plunges |
| Reel in; ease off on the surge | Hold / release Space or mouse |
| Counter the sideways pull | A / D (or mouse) |
| Keep & log / release the catch | K / R |
| Change spot · change bait | 1–4 · Q |
| Shop · ledger & dex · help · pause | B · L · H · P |

Spots, time of day, weather and bait all decide which of the sixteen species
answers — from Silver Sprats and the occasional Old Boot to the glowing
Tideline Leviathan and the Koi of the Ledger. Tension kept in the amber zone
builds style, and style pays. Spend the day's worth on rods, line, coolers,
lanterns, bait and spot permits, chase the quest chalked up each morning,
and fill the species dex page by page.

## Layout

`game/src/` — one job per file: `config.js` spots/species/gear/quests,
`world.js` the day's rules (cast, bite, fight, log, shop, tally),
`render.js` sky/water/pier/line, `render-fish.js` every species drawn from
its config, `hud.js` the ledger sidebar and screens, `input.js`,
`audio.js` WebAudio synth, `shots.js` staged screenshot scenes,
`main.js` boot and loop. `main.ts` hands the game in with the vendored
make.fun dossier library.
