// Lumen Orbit — every tuning number in one place, so balancing the game
// means editing this file and nowhere else.

export const VIEW = { width: 960, height: 720 };
export const CENTER = { x: VIEW.width / 2, y: VIEW.height / 2 };

// The three orbit rings the ship rides, in pixels from the star.
export const RING_RADII = [120, 195, 270];

export const SHIP = {
  // Radians per second when steering with the arrow keys.
  keySteerSpeed: 2.7,
  // How fast the ship eases toward the mouse pointer's angle.
  mouseEase: 7.0,
  // Seconds a hop between rings takes.
  ringHopTime: 0.18,
  // Angular distance (radians) inside which a shard counts as caught.
  collectArc: 0.17,
  // Angular distance inside which a spike counts as a hit.
  hitArc: 0.15,
  // Radial slack allowed when checking a hit or a catch.
  hitRadius: 34,
  // Seconds of blinking safety after taking a hit.
  invulnerableSeconds: 1.6,
};

export const SCORING = {
  ember: 10,
  gold: 50,
  // Every comboStep catches in a row raise the multiplier by one.
  comboStep: 4,
  maxMultiplier: 8,
  // Shards collected before the next wave begins.
  shardsPerWave: 12,
};

export const WAVES = {
  baseShardInterval: 1.15,
  minShardInterval: 0.42,
  baseSpikeInterval: 2.6,
  minSpikeInterval: 0.9,
  baseDrift: 0.12,
  driftPerWave: 0.02,
  // Every Nth wave is a meteor storm: spikes rain much faster.
  stormEvery: 4,
  stormSeconds: 7,
};

export const LIVES_START = 3;
export const GOLD_CHANCE = 0.09;
export const TRAIL_LENGTH = 14;
