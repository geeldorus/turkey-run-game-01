// Giblet's Great Escape — the screenshot scenes behind ?shot=.
// Each scene plays the real rules forward from a fresh world for a
// fixed number of steps, steered by a simple autopilot (jump the fences,
// slide through the hay, mind the swinging knife), so the frame is what
// a short game really looks like and the same seed always gives the same
// frame. The cover is the play scene: the run in full flight.

import { GROUND_Y, VIEW } from './config.js';
import { createGame, startRun, stepGame } from './game.js';
import { render, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;
/** Seconds each scene plays before its frame is taken. */
const SCENE_SECONDS = { title: 2, play: 14, caught: 30, escaped: 0 };

/** A fake input object shaped like the real one, driven by a policy. */
function fakeInput() {
  return {
    jumpHeld: false,
    slideHeld: false,
    jumpPressed: false,
    slidePressed: false,
    confirmPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    endFrame() {
      this.jumpPressed = false;
      this.slidePressed = false;
      this.confirmPressed = false;
      this.pausePressed = false;
      this.mutePressed = false;
      this.restartPressed = false;
    },
  };
}

/**
 * The autopilot: look at the nearest obstacle ahead and pick the move.
 * `skill` 0..1: how early it reacts (the caught scene is clumsy on
 * purpose, so a hurried player really is caught).
 */
function autopilot(game, skill) {
  const input = fakeInput();
  const { turkey, world } = game;
  const horizon = 150 + skill * 160;
  let nearest = null;
  for (const o of world.obstacles) {
    if (o.x + o.width < turkey.x) continue;
    const gap = o.x - (turkey.x + turkey.width);
    if (gap < horizon && (!nearest || gap < nearest.gap)) nearest = { ...o, gap };
  }
  if (!nearest) return input;
  // React late: the jump carries the turkey ~0.77 s, so jumping at ~130 px
  // puts the landing just past the obstacle, never on top of it.
  const reactAt = 110 + skill * 40;
  if (nearest.kind === 'hay' && nearest.gap < reactAt && turkey.onGround) {
    input.slidePressed = true;
    input.slideHeld = true;
    return input;
  }
  if (nearest.kind === 'knife') {
    // Jump only while the blade is high, so the turkey passes under it.
    const high = Math.abs(Math.sin(nearest.swing)) > 0.55;
    if (nearest.gap < 120 && high && turkey.onGround) input.jumpPressed = true;
    return input;
  }
  if (nearest.gap < reactAt && turkey.onGround) input.jumpPressed = true;
  return input;
}

/** Step a fresh game forward `seconds` with the autopilot, then return it.
 * `farmerGap` starts the farmer closer than usual, so the cover shows the
 * chase instead of an empty field behind the turkey. */
function playForward(seed, seconds, skill, startMetres = 0, farmerGap = null) {
  const game = createGame(seed);
  const input = fakeInput();
  input.confirmPressed = true;
  startRun(game, seed);
  if (farmerGap !== null) game.farmer.gap = farmerGap;
  if (startMetres > 0) {
    // Skip to the final stretch: the escaped scene is the last 80 metres.
    game.world.distancePx = startMetres * 50;
    game.world.nextSpawnX = game.world.distancePx + VIEW.width + 120;
    game.world.updateStage();
    // The score is points per metre run, so the skipped metres count too.
    game.world.score = startMetres;
  }
  let steps = Math.round(seconds / STEP);
  while (steps > 0 && game.screen === SCREEN_PLAY) {
    stepGame(game, STEP, autopilot(game, skill));
    steps -= 1;
  }
  return game;
}

/** Render one named scene into the canvas. Returns the game's screen. */
export function renderShot(ctx, shot, seed = 7) {
  let game;
  if (shot === 'title') {
    game = createGame(seed);
    game.screen = SCREEN_TITLE;
    for (let i = 0; i < 120; i += 1) game.turkey.runTime += STEP;
    render(ctx, game, 2);
    return SCREEN_TITLE;
  }
  if (shot === 'play') {
    // The farmer starts 28 m back, so the cover shows the chase.
    game = playForward(seed, SCENE_SECONDS.play, 0.85, 0, 28);
    render(ctx, game, SCENE_SECONDS.play);
    return game.screen;
  }
  if (shot === 'caught') {
    // A turkey that never jumps or slides: it runs straight into the first
    // fence, loses its hearts in a few seconds, and is caught. No skill
    // setting is needed — standing still is the surest way to be dinner.
    game = createGame(seed);
    const input = fakeInput();
    input.confirmPressed = true;
    startRun(game, seed);
    let steps = 0;
    while (game.screen === SCREEN_PLAY && steps < 3600) {
      stepGame(game, STEP, fakeInput());
      steps += 1;
    }
    render(ctx, game, SCENE_SECONDS.caught);
    return game.screen;
  }
  if (shot === 'escaped') {
    game = playForward(seed + 3, 60, 0.9, 1420);
    render(ctx, game, 60);
    return game.screen;
  }
  game = createGame(seed);
  render(ctx, game, 0);
  return SCREEN_TITLE;
}

/** The turkey's ground line, for the autopilot's jump timing. */
export function groundLine() {
  return GROUND_Y;
}

/** What the play scene promises: a run in full flight, never a still. */
export const PLAY_SCENE_NOTE = 'play: 14 seconds of autopilot, skill 0.85';
