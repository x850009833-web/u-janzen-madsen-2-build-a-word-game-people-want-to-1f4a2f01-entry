// main.js — boots Letter Loom and wires the controls.
import { clearPath, createGame, resumeTimer, startRound, stopTimer, submitWord, shuffleBoard, tapTile, typeLetter } from './game.js';
import { buildTiles, render, showEnd, showStart } from './render.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam ? Number(seedParam) : undefined;

let game = createGame(seed);
game = applyShot(game, params);

buildTiles((r, c) => {
  tapTile(game, r, c);
  render(game);
});

document.getElementById('submitBtn').addEventListener('click', () => {
  submitWord(game);
  render(game);
});
document.getElementById('clearBtn').addEventListener('click', () => {
  clearPath(game);
  render(game);
});
document.getElementById('shuffleBtn').addEventListener('click', () => {
  shuffleBoard(game);
  render(game);
});
document.getElementById('helpBtn').addEventListener('click', () => {
  if (game.phase === 'play') game.phase = 'paused';
  stopTimer(game);
  showStart();
  render(game);
});
document.getElementById('startBtn').addEventListener('click', () => {
  document.getElementById('startOverlay').classList.add('hidden');
  if (game.phase === 'paused' && game.timeLeft > 0) {
    // Resume the round in progress: keep score, found words, grid, time.
    resumeTimer(game, () => render(game), () => {
      showEnd(game);
      render(game);
    });
  } else {
    startRound(game, 1, () => render(game), () => {
      showEnd(game);
      render(game);
    });
  }
  render(game);
});
document.getElementById('nextBtn').addEventListener('click', () => {
  document.getElementById('endOverlay').classList.add('hidden');
  if (game.phase === 'gameEnd') {
    game = createGame(seed);
    game = applyShot(game, params);
    showStart();
  } else {
    startRound(game, game.round + 1, () => render(game), () => {
      showEnd(game);
      render(game);
    });
  }
  render(game);
});

document.addEventListener('keydown', (event) => {
  if (game.phase !== 'play') return;
  if (event.key === 'Enter') {
    submitWord(game);
    render(game);
  } else if (event.key === 'Backspace') {
    game.path.pop();
    render(game);
  } else if (event.key === 'Escape') {
    clearPath(game);
    render(game);
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    typeLetter(game, event.key);
    render(game);
  }
});

// Screenshot states: the play shot shows a round already running, the end
// shot shows the round-end panel, and anything else shows how-to-play.
if (params.get('shot') === 'play') {
  document.getElementById('startOverlay').classList.add('hidden');
} else if (params.get('shot') === 'end') {
  document.getElementById('startOverlay').classList.add('hidden');
  showEnd(game);
} else {
  showStart();
  // Keep the dealt board visible behind the how-to-play panel.
  game.phase = 'start';
  endRoundNoTimer();
}

function endRoundNoTimer() {
  // The start screen must not run the clock; endRound only stops it.
  stopTimer(game);
}

render(game);
