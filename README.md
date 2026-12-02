# Lumen Orbit

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/banglento/lumen-orbit/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/banglento/lumen-orbit/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A small arcade game I built in an afternoon: you pilot a little comet-ship
around a living star, riding three orbit rings. Catch the ember shards that
drift along the rings, dodge the void spikes, and chain catches into a
combo multiplier. Gold shards only ride the outer ring — the richest catch
is also the longest trip through spike territory. Every twelve catches the
wave turns up, and every fourth wave brings a meteor storm.

## How to play

- **← →** or mouse — steer around the star
- **↑ ↓**, mouse wheel, or click — hop between rings
- **P** pause, **M** mute, **Enter** launch / restart instantly

Three lives. Lose one to a spike, lose your combo with it. The score sits
at the top, your lives are hearts in the corner, and the wave number is
top-left. Game over shows your final score and the wave you reached.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no libraries — plain HTML, CSS and vanilla
JavaScript canvas under `game/`. Sound is synthesised with the Web Audio
API, so there are no audio files either.

## Entry

This repository is an entry for the make.fun "best arcade game" bounty.
`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library. The screenshots in `screenshots/` are
real renders of this game's own code, taken in Chrome.
