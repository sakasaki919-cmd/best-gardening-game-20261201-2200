# Moonpetal Garden

[![make.fun competition](https://img.shields.io/badge/make.fun-best--gardening--game-7c5cff)](https://make.fun/c/best-gardening-game-20261201-2200)
[![owner](https://img.shields.io/badge/owner-syafira-2ea44f)](https://github.com/sakasaki919-cmd)
[![repo](https://img.shields.io/badge/repo-best--gardening--game--20261201--2200-0969da)](https://github.com/sakasaki919-cmd/best-gardening-game-20261201-2200)

A moonlit gardening game for the [make.fun](https://make.fun/c/best-gardening-game-20261201-2200) best-gardening-game competition. Plant seeds, water them each day, harvest ripe crops for coins, and squash pests before nightfall — across 21 days and three seasons, each doubling the payout of one featured crop.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` statically). No network, no build step.

- **Plant**: buy a seed from the shop (keys 1–5), click an empty plot.
- **Water**: select the watering can (W), click a planted plot. Watered crops grow one stage each night.
- **Harvest**: select harvest (H), click a ripe crop. Ripe crops glow and say READY.
- **Squash pests**: click a pest (or Q, then click). A pest left alive overnight eats a crop and costs a heart.
- **End Day**: Enter (or the button). The game ends after day 21, or when all three hearts are lost.

Five crops — Moonpetal, Starberry, Ember Carrot, Dusk Melon, Frost Turnip — with different grow times and payouts. Spring doubles Moonpetal, Summer doubles Dusk Melon, Autumn doubles Frost Turnip.

## Screenshots

Deterministic states from query parameters (seed 1):

- `?shot=start&seed=1` — title overlay on a fresh day-1 garden
- `?shot=play&seed=1` — mid-game Summer day 9, crops at several stages, one pest, watering can in hand
- `?shot=end&seed=1` — game-over overlay with the final score

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
