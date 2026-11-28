// Giblet's Great Escape — deterministic randomness.
// One clear job: a small seeded generator, so a screenshot scene and a
// play-test can replay the exact same farm. The live game seeds it from
// the clock; the screenshot scenes seed it from their shot number.

/** mulberry32: a tiny fast generator with a 32-bit seed. Deterministic
 * across browsers, which is what the screenshot scenes rely on. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max). */
export function intIn(rng, min, max) {
  return min + Math.floor(rng() * (max - min));
}

/** One item of an array, weighted by how often it appears. */
export function pickWeighted(rng, items) {
  let total = 0;
  for (const item of items) total += item.weight ?? 1;
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight ?? 1;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}
