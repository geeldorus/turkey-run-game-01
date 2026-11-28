// Giblet's Great Escape — the turkey itself.
// One clear job: the turkey's body, its jump and slide, its hearts and
// its brief invulnerability after a hit. It knows nothing about the
// world; the world tells it when it is hit or hidden.

import { GROUND_Y, PHYSICS, PLAYER_X } from './config.js';

/** The turkey's standing size, in logical pixels. */
export const TURKEY = { width: 58, height: 52, slideHeight: 30 };

export function createTurkey() {
  return {
    x: PLAYER_X,
    y: GROUND_Y - TURKEY.height,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    coyoteTimer: 0,
    jumpHoldTimer: 0,
    jumpHeld: false,
    hearts: 3,
    /** Seconds of invulnerability left after a hit. */
    invulnerable: 0,
    /** Seconds since the run started, for the leg animation. */
    runTime: 0,
    /** True while the turkey is inside a hay bale, unseen. */
    hidden: false,

    get bottom() { return this.y + this.height; },
    get centreX() { return this.x + this.width / 2; },

    /** Start a jump, if the turkey is on the ground (or just left it). */
    jump() {
      if (!this.onGround && this.coyoteTimer <= 0) return false;
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpHoldTimer = PHYSICS.jumpHoldSeconds;
      this.jumpHeld = true;
      this.sliding = false;
      return true;
    },

    /** Duck low. While sliding the turkey is half as tall. */
    slide() {
      if (!this.onGround) return;
      this.sliding = true;
      this.slideTimer = PHYSICS.slideSeconds;
      this.height = TURKEY.slideHeight;
      this.y = GROUND_Y - this.height;
    },

    /** A hit costs one heart and buys a short safe window. */
    takeHit() {
      if (this.invulnerable > 0) return false;
      this.hearts -= 1;
      this.invulnerable = 1.6;
      return true;
    },

    heal() {
      this.hearts = Math.min(3, this.hearts + 1);
    },

    /** Step the physics one fixed step. `dt` is seconds. */
    update(dt, input) {
      this.runTime += dt;
      if (this.invulnerable > 0) this.invulnerable -= dt;
      if (this.coyoteTimer > 0) this.coyoteTimer -= dt;

      if (input.jumpPressed) this.jump();
      if (input.slidePressed) this.slide();
      if (!input.jumpHeld) this.jumpHoldTimer = 0;

      if (this.jumpHoldTimer > 0) {
        // Holding jump lifts a little higher, no more than ~15 px extra.
        this.vy += PHYSICS.jumpHoldBoost * dt;
        this.jumpHoldTimer -= dt;
      }

      this.vy += PHYSICS.gravity * dt;
      this.y += this.vy * dt;

      if (this.y + this.height >= GROUND_Y) {
        this.y = GROUND_Y - this.height;
        this.vy = 0;
        if (!this.onGround) this.coyoteTimer = PHYSICS.coyoteSeconds;
        this.onGround = true;
      } else {
        this.onGround = false;
      }

      if (this.sliding) {
        this.slideTimer -= dt;
        if (this.slideTimer <= 0 || !input.slideHeld) {
          this.sliding = false;
          this.height = TURKEY.height;
          this.y = GROUND_Y - this.height;
        }
      }
    },

    reset() {
      this.y = GROUND_Y - TURKEY.height;
      this.vy = 0;
      this.height = TURKEY.height;
      this.onGround = true;
      this.sliding = false;
      this.invulnerable = 0;
      this.hearts = 3;
      this.runTime = 0;
      this.hidden = false;
    },
  };
}
