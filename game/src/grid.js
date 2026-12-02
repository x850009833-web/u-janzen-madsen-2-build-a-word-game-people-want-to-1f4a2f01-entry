// grid.js — the loom itself: a 5x5 board of letter tiles.
// Builds boards that always hide real words, and unravels a submitted word
// (its tiles vanish, the letters above drop down, fresh letters fall in).
import { WORDS } from './words.js';

export const SIZE = 5;

// Small deterministic RNG so a screenshot seed always deals the same board.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Weighted letter bag: common letters show up more often.
const BAG = 'EEEEEEEEAAAAIIIIOOOOUUUULLLLNNNSSSSTTTTRRDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

function randomLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

function neighbours(r, c) {
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push([nr, nc]);
    }
  }
  return out;
}

// Walk a random path of `length` cells that never revisits a cell.
function randomWalk(rng, length, blocked) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const startR = Math.floor(rng() * SIZE);
    const startC = Math.floor(rng() * SIZE);
    const path = [[startR, startC]];
    const used = new Set([`${startR},${startC}`]);
    let ok = true;
    while (path.length < length) {
      const [r, c] = path[path.length - 1];
      const options = neighbours(r, c).filter(([nr, nc]) => {
        const key = `${nr},${nc}`;
        return !used.has(key) && !(blocked && blocked.has(key));
      });
      if (options.length === 0) { ok = false; break; }
      const [nr, nc] = options[Math.floor(rng() * options.length)];
      path.push([nr, nc]);
      used.add(`${nr},${nc}`);
    }
    if (ok) return path;
  }
  return null;
}

// Deal a fresh board. Seeds 3 real words along random paths so the player
// can always find something, and makes sure the golden letter appears.
export function dealBoard(rng, golden) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(''));
  const blocked = new Set();
  const wordPool = [...WORDS].filter((w) => w.length >= 4 && w.length <= 6);
  let seeded = 0;
  for (let tries = 0; tries < 40 && seeded < 3; tries++) {
    const word = wordPool[Math.floor(rng() * wordPool.length)].toUpperCase();
    const path = randomWalk(rng, word.length, blocked);
    if (!path) continue;
    path.forEach(([r, c], i) => {
      grid[r][c] = word[i];
      blocked.add(`${r},${c}`);
    });
    seeded++;
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === '') grid[r][c] = randomLetter(rng);
    }
  }
  // Guarantee the golden thread letter is on the board at least twice.
  let goldenCount = 0;
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (grid[r][c] === golden) goldenCount++;
  while (goldenCount < 2) {
    const r = Math.floor(rng() * SIZE);
    const c = Math.floor(rng() * SIZE);
    if (grid[r][c] !== golden) { grid[r][c] = golden; goldenCount++; }
  }
  return grid;
}

// Remove the cells of a submitted word: letters above drop down, fresh
// letters fall in from the top. Returns the new grid.
export function unravel(grid, path, rng) {
  const next = grid.map((row) => row.slice());
  const taken = new Set(path.map(([r, c]) => `${r},${c}`));
  for (let c = 0; c < SIZE; c++) {
    const kept = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      if (!taken.has(`${r},${c}`)) kept.push(next[r][c]);
    }
    let r = SIZE - 1;
    for (const letter of kept) { next[r][c] = letter; r--; }
    while (r >= 0) { next[r][c] = randomLetter(rng); r--; }
  }
  return next;
}

// All real words hidden on the board along a single path (for the demo shots).
export function findHiddenWords(grid, maxLen = 6) {
  const found = new Map();
  const dfs = (r, c, path, letters) => {
    const word = letters.join('');
    if (word.length >= 3 && WORDS.has(word.toLowerCase())) found.set(word, path.slice());
    if (word.length >= maxLen) return;
    for (const [nr, nc] of neighbours(r, c)) {
      if (path.some(([pr, pc]) => pr === nr && pc === nc)) continue;
      path.push([nr, nc]);
      letters.push(grid[nr][nc]);
      dfs(nr, nc, path, letters);
      path.pop();
      letters.pop();
    }
  };
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) dfs(r, c, [[r, c]], [grid[r][c]]);
  }
  return found;
}
