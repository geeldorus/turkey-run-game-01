# Giblet's Great Escape — a turkey escape game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/competitions/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/geeldorus/turkey-run-game-01/rank.svg)](https://make.fun/competitions/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/geeldorus/turkey-run-game-01/reward.svg)](https://make.fun/competitions/turkey-run-game-01)

Thanksgiving morning on Farmer Bram's farm, and Giblet the turkey is on the
menu. Run, jump and slide your way out — through the farmyard, the barn and
the kitchen — and reach the woods at 1500 m before the farmer runs you down.

## How to play

- **Jump:** Space, ↑, W, or tap the top of the screen
- **Slide / hide:** ↓, S, or tap the bottom of the screen
- **Pause:** P &nbsp;•&nbsp; **Sound:** M &nbsp;•&nbsp; **Restart:** R

Dodge fences, crates, pitchforks, ovens and swinging carving knives. Eat corn
to push the farmer back, grab golden feathers for a big shove, and slide
through hay bales to hide — a hidden turkey is a safe turkey. Three hearts;
lose them all and you are Thanksgiving dinner. Reach the woods at 1500 m
and you are home free.

## The game

- **Four stages:** Farmyard → The Barn → The Kitchen → The Woods, each with
  its own palette, scenery and hazards, growing faster as you run.
- **A farmer who chases:** he creeps closer the whole run, lunges when you
  are hit, and falls behind when you eat or hide. Watch the FARMER bar.
- **Real rules, real endings:** caught (0 hearts or run down) or escaped
  (1500 m), each with its own screen and a restart.
- **Sound, made by code:** jump chirps, pickup plucks, a walking tune — all
  WebAudio oscillators, no audio files.
- **Original art, drawn by code:** the turkey, the farmer, the farm and the
  kitchen are all canvas drawings in an autumn palette.

## Files

- `game/index.html` — the page; `game/src/main.js` — the frame loop
- `game/src/game.js` — the game state and one step
- `game/src/world.js` — spawning, stages, collisions and score
- `game/src/turkey.js` — the turkey's jump, slide and hearts
- `game/src/farmer.js` — the chaser's gap
- `game/src/render.js` — everything the player sees
- `game/src/audio.js` — synthesized sound
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/random.js` — the seeded generator
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=`)
- `main.ts` — hands game/ and screenshots/ in with the make.fun dossier

Play it locally: `node serve.ts`, then open http://localhost:8080.
