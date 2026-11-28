// Giblet's Great Escape — tuning and stage definitions.
// One clear job: every number that shapes how the game feels lives here,
// so the rest of the code reads as rules, not magic numbers.

/** Logical canvas size. The page scales the canvas to fit the window. */
export const VIEW = { width: 960, height: 540 };

/** Ground: the turkey runs on this line. */
export const GROUND_Y = 452;
export const GROUND_HEIGHT = 88;

/** The turkey's horizontal anchor; the world scrolls past it. */
export const PLAYER_X = 170;

/** Physics, in logical pixels and seconds. */
export const PHYSICS = {
  // A long, forgiving jump: ~0.95 s in the air, ~226 px high. The turkey
  // must still be above a fence when the fence's back edge clears the
  // turkey's tail, so a short hop lands on the fence instead of over it.
  gravity: 2000,
  jumpVelocity: -950,
  /** A jump only counts while the turkey is on the ground. */
  coyoteSeconds: 0.09,
  /** Holding jump a little longer lifts a little higher. */
  jumpHoldBoost: -260,
  jumpHoldSeconds: 0.16,
  slideSeconds: 0.5,
};

/** Speed curve: metres are world pixels / 50. */
export const SPEED = {
  start: 265,
  perMetre: 0.16,
  max: 540,
};

/** The run's shape: stages, the escape distance and the lives. */
export const RUN = {
  escapeMetres: 1500,
  hearts: 3,
  /** How far behind the turkey the farmer starts, in metres. */
  farmerStartGap: 95,
  /** The farmer closes this many metres a second on his own. */
  farmerCreep: 0.7,
  /** Metres the farmer gains when the turkey is hit. */
  farmerGainOnHit: 26,
  /** Metres the farmer loses when the turkey is caught by him. */
  farmerResetGap: 42,
  /** The farmer never starts closer than this after a reset. */
  farmerMinGap: 30,
  /** Metres the farmer loses per corn cob eaten. */
  farmerPushPerCorn: 3,
  /** Metres the farmer loses per golden feather. */
  farmerPushPerFeather: 26,
  /** Metres the farmer loses when the turkey hides in a hay bale. */
  farmerPushPerHide: 16,
};

/** Scoring. */
export const SCORE = {
  corn: 10,
  pumpkin: 25,
  feather: 50,
  hide: 15,
  perMetre: 1,
  /** Consecutive pickups without a hit multiply the next pickup. */
  comboAt: 5,
  comboMultiplier: 2,
};

/** Four stages, each with its own palette, scenery and hazards. */
export const STAGES = [
  {
    key: 'farmyard',
    name: 'Farmyard',
    fromMetres: 0,
    sky: ['#ffd98a', '#ff9d5c'],
    hill: '#8a9a4b',
    hillFar: '#a8b06a',
    ground: '#c98f4e',
    groundDark: '#a8743a',
    accent: '#e07840',
    obstacles: ['fence', 'hay', 'puddle', 'crate'],
    pickups: ['corn', 'corn', 'pumpkin', 'feather'],
  },
  {
    key: 'barn',
    name: 'The Barn',
    fromMetres: 400,
    sky: ['#e8a06a', '#b4643c'],
    hill: '#6d5a33',
    hillFar: '#8a744a',
    ground: '#8a6a42',
    groundDark: '#6d5233',
    accent: '#d9a441',
    obstacles: ['crate', 'pitchfork', 'hay', 'fence'],
    pickups: ['corn', 'pumpkin', 'corn', 'feather'],
  },
  {
    key: 'kitchen',
    name: 'The Kitchen',
    fromMetres: 900,
    sky: ['#f7c873', '#e08a4c'],
    hill: '#7a4a30',
    hillFar: '#96603e',
    ground: '#a8623f',
    groundDark: '#87502f',
    accent: '#e8572a',
    obstacles: ['oven', 'knife', 'pot', 'crate'],
    pickups: ['corn', 'pumpkin', 'feather', 'corn'],
  },
  {
    key: 'woods',
    name: 'The Woods',
    fromMetres: 1400,
    sky: ['#cfe8a8', '#7fb069'],
    hill: '#4c7a3f',
    hillFar: '#6a9a55',
    ground: '#7a5a33',
    groundDark: '#5f4526',
    accent: '#e07840',
    obstacles: ['fence', 'hay', 'crate'],
    pickups: ['corn', 'feather', 'pumpkin'],
  },
];

/** Obstacle shapes: width, height and whether the turkey must jump or slide. */
export const OBSTACLES = {
  fence: { width: 26, height: 66, pass: 'jump', score: 0 },
  crate: { width: 52, height: 58, pass: 'jump', score: 0 },
  hay: { width: 74, height: 62, pass: 'jump-or-hide', score: 0 },
  puddle: { width: 96, height: 14, pass: 'jump', score: 0, slows: true },
  pitchfork: { width: 30, height: 84, pass: 'jump', score: 0 },
  oven: { width: 84, height: 108, pass: 'jump', score: 0, hot: true },
  pot: { width: 66, height: 44, pass: 'jump', score: 0 },
  knife: { width: 22, height: 92, pass: 'timed', score: 0, swings: true },
};

/** Pickups: radius and points. */
export const PICKUPS = {
  corn: { radius: 15, points: SCORE.corn },
  pumpkin: { radius: 19, points: SCORE.pumpkin },
  feather: { radius: 16, points: SCORE.feather },
};
