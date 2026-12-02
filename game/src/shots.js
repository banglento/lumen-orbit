// Screenshot presets for Lumen Orbit. The game reads ?shot=<name> from
// the page URL and stages that exact scene — the same code path the
// player sees, with a fixed seed so the frame is repeatable. These are
// for taking the entry's screenshots, nothing else.

import { CENTER, RING_RADII } from './config.js';
import { makeSeededRandom, randomRange } from './random.js';
import { makeShard, makeSpike } from './entities.js';

// A short comet trail behind the ship, as if it just flew in.
function seedTrail(game) {
  const ship = game.ship;
  for (let i = 1; i <= 10; i++) {
    const a = ship.angle - i * 0.03;
    game.ship.trail.push({
      x: CENTER.x + Math.cos(a) * ship.radius,
      y: CENTER.y + Math.sin(a) * ship.radius,
    });
  }
}

function placeShard(game, random, ring, angle, kind) {
  const drift = randomRange(random, -0.1, 0.1);
  game.shards.push(makeShard(ring, angle, kind, drift));
}

function placeSpike(game, random, ring, angle) {
  const drift = randomRange(random, -0.2, 0.2);
  game.spikes.push(makeSpike(ring, angle, drift, randomRange(random, 15, 21)));
}

// A busy mid-game frame: score, wave, lives and combo all on screen.
function stagePlay(game) {
  game.status = 'playing';
  game.score = 1250;
  game.best = 3420;
  game.lives = 3;
  game.wave = 3;
  game.combo = 12;
  game.collected = 26;
  game.ship.angle = -0.7;
  game.ship.ring = 1;
  game.ship.radius = RING_RADII[1];
  game.ship.invulnerable = 0;
  const random = makeSeededRandom(7);
  game.shards.length = 0;
  game.spikes.length = 0;
  placeShard(game, random, 1, -0.55, 'ember');
  placeShard(game, random, 1, -0.95, 'ember');
  placeShard(game, random, 0, -1.7, 'ember');
  placeShard(game, random, 0, 0.4, 'ember');
  placeShard(game, random, 2, -2.4, 'gold');
  placeShard(game, random, 2, 1.1, 'ember');
  placeShard(game, random, 2, 2.2, 'ember');
  placeShard(game, random, 1, 1.8, 'ember');
  placeShard(game, random, 0, 2.8, 'ember');
  placeSpike(game, random, 1, 0.35);
  placeSpike(game, random, 0, -0.3);
  placeSpike(game, random, 2, -1.2);
  placeSpike(game, random, 2, 0.2);
  placeSpike(game, random, 1, 2.5);
  seedTrail(game);
  game.popups.push({ x: 560, y: 300, text: '+40', life: 0.9, color: '#7df9ff' });
}

// A meteor storm frame: wave 4, spikes everywhere, combo burning hot.
function stageStorm(game) {
  game.status = 'playing';
  game.score = 2380;
  game.best = 3420;
  game.lives = 2;
  game.wave = 4;
  game.combo = 20;
  game.collected = 38;
  game.storm = 4.5;
  game.ship.angle = 0.9;
  game.ship.ring = 2;
  game.ship.radius = RING_RADII[2];
  game.ship.invulnerable = 0;
  const random = makeSeededRandom(21);
  game.shards.length = 0;
  game.spikes.length = 0;
  placeShard(game, random, 2, 1.05, 'gold');
  placeShard(game, random, 2, 0.7, 'ember');
  placeShard(game, random, 1, 1.6, 'ember');
  placeShard(game, random, 0, -2.2, 'ember');
  placeShard(game, random, 1, -1.4, 'ember');
  placeSpike(game, random, 2, 1.9);
  placeSpike(game, random, 2, 0.1);
  placeSpike(game, random, 1, 0.4);
  placeSpike(game, random, 1, 2.4);
  placeSpike(game, random, 0, -0.8);
  placeSpike(game, random, 0, 1.3);
  placeSpike(game, random, 2, -1.6);
  game.banner = 'WAVE 4 — METEOR STORM!';
  game.bannerTime = 2.2;
  seedTrail(game);
}

// The title screen, with a best score on record.
function stageTitle(game) {
  game.status = 'title';
  game.best = 3420;
  game.ship.angle = -Math.PI / 2;
  game.ship.ring = 1;
  game.ship.radius = RING_RADII[1];
}

// The end of a run: game over, final score, wave reached, new best.
function stageOver(game) {
  game.status = 'over';
  game.score = 3420;
  game.best = 3420;
  game.newBest = true;
  game.lives = 0;
  game.wave = 7;
  game.combo = 0;
  game.ship.angle = 0.5;
  game.ship.ring = 1;
  game.ship.radius = RING_RADII[1];
  const random = makeSeededRandom(99);
  game.shards.length = 0;
  game.spikes.length = 0;
  placeShard(game, random, 0, -2.0, 'ember');
  placeShard(game, random, 2, 2.6, 'gold');
  placeSpike(game, random, 1, -1.1);
  placeSpike(game, random, 2, 0.9);
}

const STAGES = { play: stagePlay, storm: stageStorm, title: stageTitle, over: stageOver };

// Stage a named scene, if one matches. Returns true when staged.
export function applyShotPreset(game, name) {
  const stage = STAGES[name];
  if (!stage) return false;
  stage(game);
  return true;
}
