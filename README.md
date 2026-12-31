# Last Stone — a curling game

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/xiake-0978/last-stone-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/xiake-0978/last-stone-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Built for the [make.fun curling bounty](https://make.fun/bounty/best-curling-game-20261228-2125).


A complete, original curling match in the browser: four ends, four stones
per team, hammer and last-stone advantage, guards, draws and take-outs
against a rival skip who reads the house and calls its shots.

**Play:** `node serve.ts`, then open http://localhost:8080
(Node 22.18+, no build step, no network — everything is static files.)

- Aim with the mouse (or ←/→), set weight with the wheel or ↑/↓
- Q / E picks the handle — the stone curls as it slows
- Click or SPACE throws; hold click/SPACE while it runs to sweep:
  sweeping stretches the run and holds the line, leaving a brush trail
- Closest stone to the button scores; only one team scores per end,
  and the scoring team gives up the hammer
- Tip: sweep early on a light draw to stretch it into the house, and
  stop sweeping once the stone is on line — late sweeping mostly
  holds the line rather than adding distance

Physics is honest: pebbled-ice friction, late-biting curl, granite
collisions, hog-line and back-line rules. Sound is synthesized with
WebAudio — no audio files.

Entry for the make.fun bounty "Make the best curling game".
`main.ts` hands in `game/`, `screenshots/` and the dossier.
MIT licensed.
