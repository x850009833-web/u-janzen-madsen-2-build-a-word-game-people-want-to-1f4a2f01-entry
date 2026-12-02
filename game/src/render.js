// render.js — draws the loom: tiles, HUD, found words, and the overlays.
import { SIZE } from './grid.js';
import { LETTER_VALUES } from './words.js';
import { ROUNDS, currentPoints, currentWord, isInPath } from './game.js';

const $ = (id) => document.getElementById(id);

export function buildTiles(onTap) {
  const gridEl = $('grid');
  gridEl.innerHTML = '';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.setAttribute('role', 'gridcell');
      tile.dataset.row = String(r);
      tile.dataset.col = String(c);
      tile.addEventListener('click', () => onTap(r, c));
      gridEl.appendChild(tile);
    }
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function render(game) {
  const round = ROUNDS[game.round - 1];
  $('roundPill').textContent = `Round ${game.round} / ${ROUNDS.length}`;
  $('goldPill').textContent = `Golden thread: ${round.golden}`;
  $('scoreValue').textContent = String(game.score);
  $('totalValue').textContent = String(game.total);
  $('targetValue').textContent = String(round.target);
  $('timeValue').textContent = formatTime(Math.max(0, game.timeLeft));
  $('meterFill').style.width = `${Math.min(100, (game.score / round.target) * 100)}%`;

  const word = currentWord(game);
  $('currentWord').textContent = word === '' ? '—' : word;
  const points = currentPoints(game);
  $('currentPoints').textContent = points > 0 ? `worth ${points} pts${word.includes(round.golden) ? ' (golden ×2)' : ''}` : '';

  const tiles = document.querySelectorAll('#grid .tile');
  tiles.forEach((tile) => {
    const r = Number(tile.dataset.row);
    const c = Number(tile.dataset.col);
    const letter = game.grid[r][c];
    const order = game.path.findIndex(([pr, pc]) => pr === r && pc === c);
    tile.classList.toggle('selected', order >= 0);
    tile.classList.toggle('golden', letter === round.golden);
    tile.innerHTML = '';
    if (order >= 0) {
      const ord = document.createElement('span');
      ord.className = 'ord';
      ord.textContent = String(order + 1);
      tile.appendChild(ord);
    }
    tile.appendChild(document.createTextNode(letter));
    const val = document.createElement('span');
    val.className = 'val';
    val.textContent = String(LETTER_VALUES[letter] ?? 1);
    tile.appendChild(val);
  });

  const hint = $('hintLine');
  hint.textContent = game.message || 'Click neighbouring letters to trace a word, then press Submit. Words need 3+ letters.';
  hint.className = `hint${game.messageKind ? ` ${game.messageKind}` : ''}`;

  const list = $('foundList');
  list.innerHTML = '';
  if (game.found.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Nothing woven yet — trace your first word!';
    list.appendChild(li);
  } else {
    for (const entry of game.found) {
      const li = document.createElement('li');
      li.textContent = `${entry.word} — ${entry.points} pts`;
      if (entry.golden) {
        const star = document.createElement('b');
        star.textContent = ' ◆ golden';
        li.appendChild(star);
      }
      list.appendChild(li);
    }
  }
  $('bestWordLine').textContent = game.best
    ? `Best word yet: ${game.best.word} (${game.best.points} pts)`
    : 'Best word yet: —';

  $('submitBtn').disabled = game.phase !== 'play' || game.path.length < 3;
  $('clearBtn').disabled = game.phase !== 'play';
  $('shuffleBtn').disabled = game.phase !== 'play';
}

export function showStart() {
  $('startOverlay').classList.remove('hidden');
  $('endOverlay').classList.add('hidden');
}

export function showEnd(game) {
  $('startOverlay').classList.add('hidden');
  const overlay = $('endOverlay');
  overlay.classList.remove('hidden');
  const isFinal = game.phase === 'gameEnd';
  const hit = game.score >= ROUNDS[game.round - 1].target;
  $('endTitle').textContent = isFinal ? 'The loom rests' : `Round ${game.round} complete`;
  $('endSub').textContent = isFinal
    ? 'Three rounds woven. Here is how your cloth turned out.'
    : `Target was ${ROUNDS[game.round - 1].target} points.`;
  $('endScore').textContent = String(game.score);
  $('endWords').textContent = String(game.found.length);
  $('endBest').textContent = game.best ? `${game.best.word} (${game.best.points})` : '—';
  $('endTotal').textContent = String(game.total);
  const rating = game.total >= 320 ? 'Master Weaver'
    : game.total >= 220 ? 'Journeyman Weaver'
    : game.total >= 120 ? 'Apprentice Weaver'
    : 'First Threads';
  $('endVerdict').textContent = isFinal
    ? `Final verdict: ${rating} — ${game.total} points across three rounds.`
    : hit
      ? `Target smashed — ${game.score} points. The loom is pleased.`
      : `Target missed by ${ROUNDS[game.round - 1].target - game.score} points — the next round is a fresh cloth.`;
  $('nextBtn').textContent = isFinal ? 'Weave again ↻' : 'Next round ▶';
}
