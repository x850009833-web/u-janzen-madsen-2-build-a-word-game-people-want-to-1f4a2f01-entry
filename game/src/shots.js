// shots.js — deterministic states for the maker's screenshots.
// ?shot=start  → the how-to-play screen.
// ?shot=play   → a round in progress: a word traced, a few words already woven.
// ?shot=end    → the round-end panel with a finished score.
// The play and end states use a fixed seed so the screenshots are repeatable.
import { ROUNDS, createGame, currentWord } from './game.js';
import { findHiddenWords } from './grid.js';

function seedGame(seed) {
  const game = createGame(seed);
  game.phase = 'play';
  game.timeLeft = 47;
  return game;
}

// Trace the longest hidden word on the board so the shot shows a real trace.
function traceLongestWord(game) {
  const hidden = findHiddenWords(game.grid, 6);
  let best = null;
  for (const [word, path] of hidden) {
    if (!best || word.length > best.word.length) best = { word, path };
  }
  if (best) game.path = best.path;
  return best;
}

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (shot === 'play') {
    const demo = seedGame(20261203);
    demo.found = [
      { word: 'WEAVE', points: 18, golden: true },
      { word: 'LOOM', points: 9, golden: false },
      { word: 'GOLD', points: 8, golden: false },
    ];
    demo.score = 35;
    demo.total = 35;
    demo.best = { word: 'WEAVE', points: 18 };
    demo.message = '+18 — "WEAVE" used the golden thread E! Doubled!';
    demo.messageKind = 'good';
    traceLongestWord(demo);
    return demo;
  }
  if (shot === 'end') {
    const demo = seedGame(20261203);
    demo.phase = 'roundEnd';
    demo.score = 74;
    demo.total = 74;
    demo.timeLeft = 0;
    demo.found = [
      { word: 'WEAVE', points: 18, golden: true },
      { word: 'GOLDEN', points: 16, golden: true },
      { word: 'LOOM', points: 9, golden: false },
      { word: 'THREAD', points: 15, golden: false },
      { word: 'CRAFT', points: 16, golden: false },
    ];
    demo.best = { word: 'WEAVE', points: 18 };
    return demo;
  }
  return game; // start: the how-to-play screen, as dealt.
}

export function demoWord(game) {
  return currentWord(game);
}

export { ROUNDS };
