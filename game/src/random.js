// Seeded randomness for Lumen Orbit. Gameplay uses Math.random; the
// screenshot presets pass a seed so a staged scene looks the same
// every time it is rendered.

// mulberry32: a tiny, fast seeded generator with a decent spread.
export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A number in [min, max) from the given random source.
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}

// One element of an array, picked by the given random source.
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}

// True with the given probability, from the given random source.
export function randomChance(random, probability) {
  return random() < probability;
}
