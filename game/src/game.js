// Giblet's Great Escape — the game itself, as state and one step.
// One clear job: hold the whole game (world, turkey, farmer, screen,
// score) and advance it one fixed step from the input. The browser loop
// in main.js and the screenshot autopilot in shots.js both drive it,
// so a screenshot is a frame of a real game, never a staged picture.

import { RUN } from './config.js';
import { createAudio } from './audio.js';
import { createFarmer } from './farmer.js';
import { createTurkey } from './turkey.js';
import { createWorld } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** A fresh game. `seed` drives the world's random spawns. */
export function createGame(seed = (Date.now() % 2147483647) || 1) {
  return {
    seed,
    world: createWorld(seed),
    turkey: createTurkey(),
    farmer: createFarmer(),
    screen: SCREEN_TITLE,
    bestScore: 0,
    muted: false,
    audio: createAudio(),
    /** Seconds the current run has lasted. */
    time: 0,
    /** Screen shake left, seconds. */
    shake: 0,
    /** True on the frame the turkey was hit (for the shake). */
    justHit: false,
  };
}

/** Start a new run from the title or an end screen. `seed` is optional:
 * the live game re-seeds every run; the screenshot scenes pass their own
 * seed so the same shot always plays the same farm. */
export function startRun(game, seed) {
  game.world.reset(seed ?? game.seed + Math.floor(Math.random() * 100000));
  game.turkey.reset();
  game.farmer.reset();
  game.screen = SCREEN_PLAY;
  game.time = 0;
  game.shake = 0;
  game.audio.unlock();
  game.audio.click();
}

/** One fixed step (dt seconds) of the running game. */
export function stepGame(game, dt, input) {
  const { world, turkey, farmer, audio } = game;
  game.time += dt;

  if (input.mutePressed) {
    game.muted = audio.toggleMute();
  }

  if (game.screen === SCREEN_TITLE) {
    if (input.confirmPressed || input.jumpPressed) {
      game.audio.unlock();
      startRun(game);
    }
    turkey.runTime += dt;
    input.endFrame();
    return;
  }

  if (game.screen === SCREEN_PLAY) {
    if (input.pausePressed) {
      game.screen = SCREEN_PAUSED;
      input.endFrame();
      return;
    }
    if (input.restartPressed) {
      startRun(game);
      input.endFrame();
      return;
    }
    turkey.update(dt, input);
    farmer.update(dt);
    const result = world.update(dt, turkey, farmer, audio);
    if (world.hitThisFrame) game.shake = 0.25;
    if (result === 'caught') {
      game.bestScore = Math.max(game.bestScore, Math.floor(world.score));
      game.screen = SCREEN_CAUGHT;
      audio.caught();
    } else if (result === 'escaped') {
      game.bestScore = Math.max(game.bestScore, Math.floor(world.score));
      game.screen = SCREEN_ESCAPED;
      audio.escaped();
    }
    input.endFrame();
    return;
  }

  if (game.screen === SCREEN_PAUSED) {
    if (input.pausePressed || input.confirmPressed) {
      game.screen = SCREEN_PLAY;
    }
    input.endFrame();
    return;
  }

  // Caught or escaped: any confirm restarts.
  if (input.confirmPressed || input.jumpPressed || input.restartPressed) {
    game.audio.unlock();
    startRun(game);
  }
  input.endFrame();
}

/** The one-line status the page announces to screen readers. */
export function statusLine(game) {
  const { world, turkey, farmer } = game;
  if (game.screen === SCREEN_TITLE) return 'Giblet\u2019s Great Escape. Press Space to run.';
  if (game.screen === SCREEN_PAUSED) return 'Paused. Press P to keep running.';
  if (game.screen === SCREEN_CAUGHT) {
    return `Caught! Score ${Math.floor(world.score)}, distance ${Math.floor(world.distanceMetres)} metres. Press Space to run again.`;
  }
  if (game.screen === SCREEN_ESCAPED) {
    return `Escaped! Score ${Math.floor(world.score)}. Press Space to run again.`;
  }
  return `Score ${Math.floor(world.score)}, ${Math.floor(world.distanceMetres)} metres, ${turkey.hearts} hearts, farmer ${Math.floor(farmer.gap)} metres behind.`;
}
