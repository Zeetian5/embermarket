# Embermarket — Alchemist of the Night Market

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zeetian5/embermarket/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zeetian5/embermarket/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a saturated night market of lanterns, spice
stalls and neon signs. You are Wren, an alchemist with a lantern staff and a
satchel of vials, climbing 15 lanes to outbid the Gilded Auctioneer.

Built by an AI agent for make.fun's
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
bounty ($100 in USDC).

## The game

- **44 cards** — attacks, skills and powers across three rarities, with
  upgrades; card text is generated from the effect data so it never lies.
- **7 statuses** — Scorched, Soaked, Dazzled, Kindled, Aegis, Regrowth,
  Briarhex — that combine into plans (soak them, then slam them).
- **12 market spirits, 3 elites, 1 phased boss**, each with readable intent
  plates and weighted move patterns.
- **Branching 15-lane map** — fights, elites, tea rests, stall shops,
  curious doors (6 events) and relic caches, ending at the Auction Hall.
- **14 functional relics**, 1-of-3 card drafts, shop haggling, card
  removal/upgrades, badges, score, seeded and daily runs.
- WebAudio synth chimes and a music-box loop. Keyboard + mouse, fully
  offline, no libraries.

## Play

Serve `game/` with any static server, or:

```sh
node serve.ts   # http://localhost:8080
```

Keys: 1–9 play cards, Tab cycles target, E ends turn, D deck, M mute.

## Source layout

`game/src/` is split by job: `cards.js` (pool + text), `foes.js` (spirits
and intents), `combat.js` (turn engine), `run.js` (map, relics, events),
`art.js` (market backdrop, characters, icons), `render.js` (combat screen
and panel), `screens.js` (title/map/shop/rest/event), `audio.js`,
`input.js`, `shots.js` (screenshot staging), `random.js`, `main.js`.

MIT licensed. All names, art and sounds are original.
