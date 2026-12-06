# The Lantern Keeper's Last Night — Point and Click

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Mastomy2/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Mastomy2/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point and click adventure for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): Mira, keeper of a cliff lighthouse, has one stormy night to relight the great lamp before the supply ship reaches the rocks at dawn.

## The story

The lamp is out, the storm is in, and a ship is coming in blind. Explore three painted scenes — the lamp room, the keeper's cottage, and the open gallery around the great lens — find what the lamp needs, and light it before first light.

## How to play

Open `game/index.html` from any static server (or run `node serve.ts` and open http://localhost:8080). Mouse only, no network, no build step.

| Action | How |
|---|---|
| Walk / examine / take / use | Click in the scene |
| Use an item somewhere | Click the item in the inventory strip, then click the hotspot |
| Step through dialogue | Click anywhere |
| Mute | M |
| Restart | R |
| Close dialogue | Esc |

A glowing ring marks everything Mira can use. Her to-do list and the dawn clock sit in the inventory strip, so the next step is always visible.

## The puzzle chain

1. Take the **brass key** from its hook and unlock the **oil cabinet**.
2. Fill the **great lamp** with oil and fit a **fresh wick**.
3. Fetch **matches** from the cottage mantel (mind Brine the cat) and the **lens cloth** from the sea chest.
4. On the gallery: **polish the lens**, **crank it up**, then **strike a match** and light the lamp.

Every step answers the journal's own order — oil, wick, match, crank — and a dirty lens throws a dirty light, so the cloth matters.

## What is in the game

- **Three painted scenes**, all drawn in code: the lamp room, the cottage, the gallery — night sea, moon-road, cliff flowers, a sweeping beam.
- **A character in every scene**: Mira with her hand lantern, and Brine the cat, who has opinions.
- **Three or more hotspots per scene**, each with a hover ring and a label.
- **Dialogue** with typewriter pacing, a journal to read, and a cat to argue with.
- **An inventory strip** with five real objects (key, oil can, wick, matches, lens cloth) and a tasks list.
- **Procedural sound**: a music-box lullaby, waves, and a match strike — all synthesized, no audio files.
- **A dawn clock**: the sky warms from deep night to first light as the story runs.

## Files

- `game/index.html` — the page; `game/src/` — one module per job (`config`, `art`, `world`, `input`, `render`, `audio`, `shots`, `main`).
- `main.ts` — hands the game and screenshots in with the kit's `vendor/makefun-game.ts`.
- `shots.json` — the four screenshot states (`?shot=start|play|puzzle|end`).
- `screenshots/` — four real renders of the game's own code, 1280×800.
