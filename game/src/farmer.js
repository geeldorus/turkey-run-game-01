// Giblet's Great Escape — Farmer Bram, the chaser.
// One clear job: how far behind the turkey the farmer is, and how that
// gap opens and closes. He never catches the turkey by walking into it:
// when the gap closes to nothing, the turkey loses a heart and he is
// pushed back for another run at it.

import { RUN } from './config.js';

export function createFarmer() {
  return {
    /** Metres behind the turkey. */
    gap: RUN.farmerStartGap,
    /** 0..1: how hard he is running right now, for the drawing. */
    effort: 0.5,
    /** Seconds since the run started, for the leg animation. */
    runTime: 0,

    /** He creeps closer on his own, always. */
    update(dt) {
      this.runTime += dt;
      this.gap -= RUN.farmerCreep * dt;
      this.effort = Math.min(1, Math.max(0.25, 1 - this.gap / 120));
    },

    /** The turkey was hit: he lunges closer. */
    gainOnHit() {
      this.gap = Math.max(0, this.gap - RUN.farmerGainOnHit);
    },

    /** The turkey was caught: he starts again from behind, never closer
     * than the minimum gap, so the player always gets a breath. */
    resetGap() {
      this.gap = Math.max(RUN.farmerMinGap, RUN.farmerResetGap);
    },

    /** The turkey ate or hid: he falls behind. */
    pushBack(metres) {
      this.gap += metres;
    },

    /** True when he has run the turkey down. */
    hasCaught() {
      return this.gap <= 0;
    },

    reset() {
      this.gap = RUN.farmerStartGap;
      this.effort = 0.5;
      this.runTime = 0;
    },
  };
}
