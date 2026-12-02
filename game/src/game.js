// game.js — Letter Loom rules and round state.
// Three rounds, 90 seconds each. Trace adjacent letters into a word, submit it,
// watch it unravel, and beat the round's target score. A word that uses the
// round's golden thread letter scores double.
import { isWord, wordValue } from './words.js';
import { SIZE, dealBoard, mulberry32, unravel } from './grid.js';

export const ROUND_SECONDS = 90;
export const ROUNDS = [
  { golden: 'E', target: 60 },
  { golden: 'A', target: 90 },
  { golden: 'T', target: 130 },
];

export function createGame(seed) {
  const rng = mulberry32(seed ?? ((Date.now() % 2147483647) + 1));
  return {
    rng,
    phase: 'start', // start | play | roundEnd | gameEnd
    round: 1,
    grid: dealBoard(rng, ROUNDS[0].golden),
    path: [], // [[row, col], ...] in trace order
    score: 0,
    total: 0,
    timeLeft: ROUND_SECONDS,
    found: [], // { word, points, golden }
    best: null, // { word, points }
    message: '',
    messageKind: '',
    timerId: null,
    targetHit: false,
  };
}

export function currentWord(game) {
  return game.path.map(([r, c]) => game.grid[r][c]).join('');
}

export function currentPoints(game) {
  const word = currentWord(game);
  if (word.length < 3) return 0;
  let points = wordValue(word);
  if (word.includes(ROUNDS[game.round - 1].golden)) points *= 2;
  return points;
}

export function isAdjacentToPath(game, r, c) {
  if (game.path.length === 0) return true;
  const [lr, lc] = game.path[game.path.length - 1];
  return Math.abs(lr - r) <= 1 && Math.abs(lc - c) <= 1;
}

export function isInPath(game, r, c) {
  return game.path.some(([pr, pc]) => pr === r && pc === c);
}

// Click a tile: extend the trace, tap the last tile to undo it, or start over.
export function tapTile(game, r, c) {
  if (game.phase !== 'play') return;
  const last = game.path[game.path.length - 1];
  if (last && last[0] === r && last[1] === c) {
    game.path.pop();
    return;
  }
  if (isInPath(game, r, c)) return;
  if (!isAdjacentToPath(game, r, c)) {
    game.path = [[r, c]];
    return;
  }
  game.path.push([r, c]);
}

// Type a letter: take the first neighbouring tile that carries it.
export function typeLetter(game, letter) {
  if (game.phase !== 'play') return;
  const upper = letter.toUpperCase();
  const last = game.path[game.path.length - 1];
  const candidates = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (game.grid[r][c] !== upper || isInPath(game, r, c)) continue;
      if (!last || (Math.abs(last[0] - r) <= 1 && Math.abs(last[1] - c) <= 1)) candidates.push([r, c]);
    }
  }
  if (candidates.length > 0) game.path.push(candidates[0]);
}

export function clearPath(game) {
  game.path = [];
  game.message = '';
  game.messageKind = '';
}

export function submitWord(game) {
  if (game.phase !== 'play') return false;
  const word = currentWord(game);
  if (word.length < 3) {
    game.message = 'Too short — weave at least 3 letters.';
    game.messageKind = 'bad';
    return false;
  }
  if (game.found.some((f) => f.word === word)) {
    game.message = `"${word}" is already woven this round.`;
    game.messageKind = 'bad';
    return false;
  }
  if (!isWord(word)) {
    game.message = `"${word}" is not in the loom's wordbook.`;
    game.messageKind = 'bad';
    return false;
  }
  const golden = ROUNDS[game.round - 1].golden;
  const usesGolden = word.includes(golden);
  const points = wordValue(word) * (usesGolden ? 2 : 1);
  game.score += points;
  game.total += points;
  const entry = { word, points, golden: usesGolden };
  game.found.push(entry);
  if (!game.best || points > game.best.points) game.best = entry;
  game.message = usesGolden
    ? `+${points} — "${word}" used the golden thread ${golden}! Doubled!`
    : `+${points} — "${word}" woven!`;
  game.messageKind = 'good';
  game.grid = unravel(game.grid, game.path, game.rng);
  game.path = [];
  if (game.score >= ROUNDS[game.round - 1].target) game.targetHit = true;
  return true;
}

export function shuffleBoard(game) {
  if (game.phase !== 'play') return;
  game.grid = dealBoard(game.rng, ROUNDS[game.round - 1].golden);
  game.path = [];
  game.message = 'The loom re-dealt the letters.';
  game.messageKind = '';
}

export function startRound(game, round, onTick, onEnd) {
  game.round = round;
  game.phase = 'play';
  game.grid = dealBoard(game.rng, ROUNDS[round - 1].golden);
  game.path = [];
  game.score = 0;
  game.timeLeft = ROUND_SECONDS;
  game.found = [];
  game.best = null;
  game.message = '';
  game.messageKind = '';
  game.targetHit = false;
  armTimer(game, onTick, onEnd);
}

// Restart the countdown without touching score, found words or the grid:
// used when resuming a round paused by the how-to-play panel.
export function resumeTimer(game, onTick, onEnd) {
  game.phase = 'play';
  armTimer(game, onTick, onEnd);
}

function armTimer(game, onTick, onEnd) {
  if (game.timerId) clearInterval(game.timerId);
  game.timerId = setInterval(() => {
    game.timeLeft -= 1;
    onTick();
    if (game.timeLeft <= 0) {
      clearInterval(game.timerId);
      game.timerId = null;
      endRound(game);
      onEnd();
    }
  }, 1000);
}

export function endRound(game) {
  if (game.timerId) { clearInterval(game.timerId); game.timerId = null; }
  game.phase = game.round >= ROUNDS.length ? 'gameEnd' : 'roundEnd';
}

export function stopTimer(game) {
  if (game.timerId) { clearInterval(game.timerId); game.timerId = null; }
}
