# Trot to Freedom 🦃

A turkey escape game for the make.fun bounty [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01): run the turkey from the farmyard through the barn to Grandma's kitchen door and escape becoming Thanksgiving dinner.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/satriapertala/trot-to-freedom/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/satriapertala/trot-to-freedom/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## Play

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network: the game is plain static files under `game/`.

## How it plays

- **Space / click** — flap (twice: double jump). **S** — slide under hanging carving knives. **Shift** — sprint (burns stamina, keeps the farmer off).
- The farmer chases from the left; every hazard hit lets him close in. Three hits or too small a gap and you're **caught**.
- Grab corn for points and berries for stamina. Reach **1600 m** and the turkey slips out the kitchen door: **escaped**.
- Three stages: The Farmyard → The Barn → Grandma's Kitchen, each with its own palette and hazards (pitchforks, hay, swinging carving knives, rolling ovens).
- Score, distance, lives, stamina and a farmer panic meter on the HUD; title screen, end screen for caught/escaped with restart; every sound is synthesized with WebAudio — no asset files.

## Layout

| path | job |
| --- | --- |
| `main.ts` | hands the entry in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` via `vendor/makefun-game.ts` |
| `game/index.html` | the page a browser opens |
| `game/src/config.js` | every tuning constant (speeds, farmer pursuit, stages, hazards) |
| `game/src/random.js` | seeded xorshift so runs are replayable |
| `game/src/world.js` | the simulation: turkey physics, spawning, collisions, farmer pursuit |
| `game/src/input.js` | keyboard + mouse, latched actions |
| `game/src/render.js` | all painting: parallax stages, sprites, HUD, screens |
| `game/src/audio.js` | WebAudio synthesis: flap, pickup, hit, jingles |
| `game/src/shots.js` | deterministic screenshot scenes behind `?shot=` with a kind-aware autopilot |
| `game/src/main.js` | boot, fixed-step loop, screen state machine |

## Screenshots

Real renders of the game's own code, taken headless from `?shot=` scenes with a fixed seed.

## License

MIT (see [LICENSE](LICENSE)).
