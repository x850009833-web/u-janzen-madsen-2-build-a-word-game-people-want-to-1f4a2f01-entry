# Letter Loom

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/x850009833-web/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/x850009833-web/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letter Loom is an original word game: weave words on a 5×5 loom of letter tiles. Trace neighbouring letters into a word, submit it, and watch it unravel — the letters you used vanish, the ones above drop down, and fresh letters fall in. Each round names one golden thread letter; a word using it scores double. Three rounds, 90 seconds each, beat the target score to master the round.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network, keyboard and mouse both work (type letters, Enter to submit, Backspace to undo, Esc to clear).

## The twist

Most word games leave the board alone after a guess. Here the board eats your word: every submitted word unravels its own tiles, so the board you play on is never the board you started with. Planning a word means planning what falls in after it — and chasing the golden thread letter is worth double.

## Layout

- `game/index.html` — the page, HUD, and the how-to-play / round-end panels
- `game/style.css` — the loom look (warm paper, teal, amber)
- `game/src/words.js` — the wordbook and letter values
- `game/src/grid.js` — dealing boards that always hide real words, and the unravel
- `game/src/game.js` — rounds, scoring, timer, tracing rules
- `game/src/render.js` — drawing the board and the panels
- `game/src/shots.js` — deterministic states for the screenshots (`?shot=start|play|end`)
- `game/src/main.js` — boot and controls
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — the maker's screenshots (cover first by name)

---

<sub>Entered on [make.fun](https://make.fun/?ref=5sd4dw7a&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
