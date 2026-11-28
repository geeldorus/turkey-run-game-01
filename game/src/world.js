// Giblet's Great Escape — the world the turkey runs through.
// One clear job: spawn obstacles and pickups ahead of the turkey,
// move them past, hand out the score, and say when the turkey is hit,
// hidden, fed, caught or home free. It owns distance, stage and score.

import { GROUND_Y, OBSTACLES, PICKUPS, RUN, SCORE, STAGES, SPEED, VIEW } from './config.js';
import { intIn, mulberry32, pickWeighted } from './random.js';

/** How far ahead of the screen the world spawns, in pixels. */
const SPAWN_AHEAD = VIEW.width + 240;

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    distancePx: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    obstacles: [],
    pickups: [],
    nextSpawnX: VIEW.width + 120,
    stageIndex: 0,
    /** Floating "+10" texts, for the drawing. */
    popups: [],
    /** True on the frame the turkey was just hit. */
    hitThisFrame: false,
    /** True on the frame the turkey just hid. */
    hidThisFrame: false,

    get distanceMetres() { return this.distancePx / 50; },
    get stage() { return STAGES[this.stageIndex]; },
    get speed() {
      return Math.min(SPEED.max, SPEED.start + this.distanceMetres * SPEED.perMetre);
    },

    /** Which stage the turkey is in, by distance. */
    updateStage() {
      let index = 0;
      for (let i = 0; i < STAGES.length; i += 1) {
        if (this.distanceMetres >= STAGES[i].fromMetres) index = i;
      }
      this.stageIndex = index;
    },

    /** Spawn one obstacle, or a line of pickups, just off screen right. */
    spawn(x) {
      const stage = this.stage;
      const roll = this.rng();
      if (roll < 0.62) {
        const kind = pickWeighted(this.rng, stage.obstacles.map((k) => ({ key: k, weight: 1 }))).key;
        const def = OBSTACLES[kind];
        const obstacle = {
          kind,
          x,
          y: GROUND_Y - def.height,
          width: def.width,
          height: def.height,
          passed: false,
          swing: 0,
        };
        // A swinging knife hangs from above and sweeps low.
        if (kind === 'knife') {
          obstacle.y = GROUND_Y - 190;
          obstacle.pivotY = GROUND_Y - 200;
        }
        // A puddle sits flat on the ground.
        if (kind === 'puddle') obstacle.y = GROUND_Y - def.height;
        this.obstacles.push(obstacle);
      } else {
        const kind = pickWeighted(this.rng, stage.pickups.map((k) => ({ key: k, weight: 1 }))).key;
        const count = kind === 'corn' ? intIn(this.rng, 3, 6) : 1;
        const baseY = GROUND_Y - intIn(this.rng, 60, 170);
        for (let i = 0; i < count; i += 1) {
          this.pickups.push({
            kind,
            x: x + i * 44,
            y: baseY + Math.sin(i * 0.9) * 18,
            radius: PICKUPS[kind].radius,
            taken: false,
          });
        }
      }
    },

    /** Overlap test between the turkey's box and an obstacle's box. */
    overlaps(turkey, box) {
      const shrink = 8;
      return (
        turkey.x + shrink < box.x + box.width &&
        turkey.x + turkey.width - shrink > box.x &&
        turkey.y + shrink < box.y + box.height &&
        turkey.y + turkey.height - shrink > box.y
      );
    },

    /** Step the world one fixed step. Returns 'hit' | 'caught' | 'escaped' | null. */
    update(dt, turkey, farmer, audio) {
      this.hitThisFrame = false;
      this.hidThisFrame = false;
      const speed = this.speed;
      this.distancePx += speed * dt;
      // One point per metre run, on top of the pickup points.
      this.score += (speed * dt / 50) * SCORE.perMetre;
      this.updateStage();

      // Spawn ahead as the turkey runs. The gap between things grows with
      // speed, so a faster run never asks for two jumps at once.
      while (this.nextSpawnX < this.distancePx + SPAWN_AHEAD) {
        this.spawn(this.nextSpawnX);
        this.nextSpawnX += intIn(this.rng, Math.round(300 + speed * 0.45), 640);
      }

      // Move everything left, drop what is gone.
      for (const o of this.obstacles) {
        o.x -= speed * dt;
        if (o.kind === 'knife') o.swing += dt * 3.2;
      }
      for (const p of this.pickups) p.x -= speed * dt;
      this.obstacles = this.obstacles.filter((o) => o.x + o.width > -80);
      this.pickups = this.pickups.filter((p) => p.x + p.radius > -80 && !p.taken);
      for (const popup of this.popups) {
        popup.y -= 34 * dt;
        popup.life -= dt;
      }
      this.popups = this.popups.filter((p) => p.life > 0);

      // The turkey reached the woods: home free.
      if (this.distanceMetres >= RUN.escapeMetres) return 'escaped';

      // Pickups: a circle against the turkey's box.
      for (const p of this.pickups) {
        if (p.taken) continue;
        const cx = Math.max(turkey.x, Math.min(p.x, turkey.x + turkey.width));
        const cy = Math.max(turkey.y, Math.min(p.y, turkey.y + turkey.height));
        const dx = p.x - cx;
        const dy = p.y - cy;
        if (dx * dx + dy * dy < p.radius * p.radius) {
          p.taken = true;
          this.combo += 1;
          this.bestCombo = Math.max(this.bestCombo, this.combo);
          const mult = this.combo >= SCORE.comboAt ? SCORE.comboMultiplier : 1;
          const points = PICKUPS[p.kind].points * mult;
          this.score += points;
          this.popups.push({ x: p.x, y: p.y - 18, text: `+${points}`, life: 0.9 });
          if (p.kind === 'feather') {
            farmer.pushBack(RUN.farmerPushPerFeather);
            audio?.feather();
          } else {
            farmer.pushBack(RUN.farmerPushPerCorn);
            audio?.pickup();
          }
          if (p.kind === 'pumpkin' && this.combo % 4 === 0) turkey.heal();
        }
      }

      // Obstacles: a hit costs a heart, unless the turkey is hiding in hay.
      for (const o of this.obstacles) {
        if (o.passed) continue;
        const box = { ...o };
        if (o.kind === 'knife') {
          // The blade sweeps: low at the swing's ends, high in the middle.
          // Standing under it at its lowest is a hit; at its highest the
          // turkey slides underneath. The box bottom is what matters.
          const swing = Math.sin(o.swing);
          box.height = 30 + (1 - Math.abs(swing)) * 62;
          box.y = GROUND_Y - box.height;
        }
        if (o.kind === 'puddle') {
          // A puddle is jumped or splashed through, never a hit.
          if (this.overlaps(turkey, box) && turkey.onGround) {
            o.passed = true;
            this.score = Math.max(0, this.score - 5);
            this.popups.push({ x: o.x, y: GROUND_Y - 40, text: 'SPLASH!', life: 0.7 });
          }
          continue;
        }
        if (this.overlaps(turkey, box)) {
          if (o.kind === 'hay' && turkey.sliding) {
            // Sliding through the hay bale: hidden from the farmer.
            o.passed = true;
            turkey.hidden = true;
            this.hidThisFrame = true;
            farmer.pushBack(RUN.farmerPushPerHide);
            this.score += SCORE.hide;
            this.popups.push({ x: o.x, y: GROUND_Y - 90, text: 'HIDDEN!', life: 1 });
            audio?.hide();
            continue;
          }
          if (turkey.takeHit()) {
            o.passed = true;
            this.hitThisFrame = true;
            this.combo = 0;
            farmer.gainOnHit();
            audio?.hit();
            if (turkey.hearts <= 0) return 'caught';
          }
        } else if (o.x + o.width < turkey.x) {
          o.passed = true;
        }
      }
      if (!this.obstacles.some((o) => o.kind === 'hay' && this.overlaps(turkey, o))) {
        turkey.hidden = false;
      }

      // The farmer ran the turkey down.
      if (farmer.hasCaught()) {
        if (turkey.takeHit()) {
          this.hitThisFrame = true;
          this.combo = 0;
          farmer.resetGap();
          audio?.hit();
          if (turkey.hearts <= 0) return 'caught';
        }
      }
      return null;
    },

    reset(seed) {
      this.rng = mulberry32(seed);
      this.distancePx = 0;
      this.score = 0;
      this.combo = 0;
      this.bestCombo = 0;
      this.obstacles = [];
      this.pickups = [];
      this.nextSpawnX = VIEW.width + 120;
      this.stageIndex = 0;
      this.popups = [];
    },
  };
}
