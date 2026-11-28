// Giblet's Great Escape — the browser entry point.
// One clear job: own the canvas and the frame loop. It sizes the canvas,
// steps the game at a fixed 60 Hz, paints each frame, and answers the
// ?shot= scenes the screenshots come from. All rules live in game.js.

import { VIEW } from './config.js';
import { createGame, startRun, statusLine, stepGame } from './game.js';
import { createInput } from './input.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

/** Fit the 960x540 view into the window, keeping the aspect. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7') || 7;

const input = createInput(canvas);
const game = createGame(seed);

/** The test hook: play-tests and the screenshot scenes read the state. */
window.__turkeyGame = game;

/** Announce the run to screen readers, at most twice a second. */
let lastStatus = '';
let lastStatusAt = 0;
function announce(now) {
  if (now - lastStatusAt < 500) return;
  const line = statusLine(game);
  if (line !== lastStatus) {
    statusEl.textContent = line;
    lastStatus = line;
  }
  lastStatusAt = now;
}

if (shot) {
  // A screenshot scene: render one deterministic frame, then stop.
  const { renderShot } = await import('./shots.js');
  window.__shotScreen = renderShot(ctx, shot, seed);
  announce(performance.now());
  document.title = `Giblet's Great Escape — ${shot}`;
  window.__shotReady = true;
} else {
  // The live game: a fixed-step loop with an accumulator, so the run
  // plays the same on a fast screen and a slow one.
  const STEP = 1 / 60;
  let last = performance.now();
  let acc = 0;
  let shakeX = 0;
  let shakeY = 0;

  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    while (acc >= STEP) {
      stepGame(game, STEP, input);
      acc -= STEP;
    }
    if (game.shake > 0) {
      game.shake -= elapsed;
      // A short, decaying shake: the hit feels like a hit.
      shakeX = (Math.random() - 0.5) * 10;
      shakeY = (Math.random() - 0.5) * 8;
    } else {
      shakeX = 0;
      shakeY = 0;
    }
    ctx.save();
    ctx.translate(shakeX, shakeY);
    render(ctx, game, game.time);
    ctx.restore();
    announce(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
