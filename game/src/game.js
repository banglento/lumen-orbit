// Lumen Orbit — the game itself: state, waves, scoring, collisions.
// Rendering lives in render.js; this file only decides what happens.

import {
  CENTER, RING_RADII, SHIP, SCORING, WAVES, LIVES_START, GOLD_CHANCE, TRAIL_LENGTH,
} from './config.js';
import { angleDelta, makeShard, makeSpike, burst, updateShard, updateSpike, updateParticle } from './entities.js';
import { randomRange, randomChance } from './random.js';
import { keyDown, keyPressed, eitherDown } from './input.js';
import {
  playCatch, playGold, playHit, playWave, playGameOver, playLaunch,
} from './audio.js';

export function createGame(soundBank) {
  const game = {
    status: 'title', // 'title' | 'playing' | 'paused' | 'over'
    time: 0,
    score: 0,
    best: loadBest(),
    lives: LIVES_START,
    wave: 1,
    combo: 0,
    collected: 0,
    ship: {
      angle: -Math.PI / 2,
      ring: 1,
      radius: RING_RADII[1],
      radiusFrom: RING_RADII[1],
      radiusTo: RING_RADII[1],
      hopProgress: 1,
      invulnerable: 0,
      trail: [],
    },
    shards: [],
    spikes: [],
    particles: [],
    popups: [],
    banner: null,
    bannerTime: 0,
    storm: 0,
    shardTimer: 0,
    spikeTimer: 0,
    shake: 0,
    newBest: false,
    sound: soundBank,
    flash: 0,
  };
  return game;
}

function loadBest() {
  try {
    const raw = window.localStorage.getItem('lumen-orbit-best');
    const value = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest(game) {
  try {
    window.localStorage.setItem('lumen-orbit-best', String(game.best));
  } catch {
    // Best score is a nicety; a browser that refuses storage still plays.
  }
}

// Multiplier from the current combo: +1 every comboStep catches, to a cap.
export function multiplier(game) {
  return Math.min(1 + Math.floor(game.combo / SCORING.comboStep), SCORING.maxMultiplier);
}

export function startGame(game) {
  game.status = 'playing';
  game.score = 0;
  game.lives = LIVES_START;
  game.wave = 1;
  game.combo = 0;
  game.collected = 0;
  game.ship.angle = -Math.PI / 2;
  game.ship.ring = 1;
  game.ship.radius = RING_RADII[1];
  game.ship.radiusFrom = RING_RADII[1];
  game.ship.radiusTo = RING_RADII[1];
  game.ship.hopProgress = 1;
  game.ship.invulnerable = 0;
  game.ship.trail.length = 0;
  game.shards.length = 0;
  game.spikes.length = 0;
  game.particles.length = 0;
  game.popups.length = 0;
  game.storm = 0;
  game.shardTimer = 0.4;
  game.spikeTimer = 1.8;
  game.shake = 0;
  game.flash = 0;
  game.newBest = false;
  showBanner(game, 'WAVE 1 — CATCH THE LIGHT');
  seedField(game, 5, 2);
  playLaunch(game.sound);
}

// A few shards and spikes already on the field when a run begins.
function seedField(game, shardCount, spikeCount) {
  for (let i = 0; i < shardCount; i++) spawnShard(game, true);
  for (let i = 0; i < spikeCount; i++) spawnSpike(game, true);
}

function showBanner(game, text) {
  game.banner = text;
  game.bannerTime = 2.2;
}

function shipPosition(game) {
  return {
    x: CENTER.x + Math.cos(game.ship.angle) * game.ship.radius,
    y: CENTER.y + Math.sin(game.ship.angle) * game.ship.radius,
  };
}

function driftForWave(game) {
  return WAVES.baseDrift + (game.wave - 1) * WAVES.driftPerWave;
}

function spawnShard(game, anywhere) {
  const ring = Math.floor(Math.random() * RING_RADII.length);
  let angle = Math.random() * Math.PI * 2;
  if (!anywhere) {
    // Keep new shards out of the ship's immediate neighbourhood, so a
    // catch always feels earned and never accidental.
    let tries = 0;
    while (tries < 8 && Math.abs(angleDelta(game.ship.angle, angle)) < 0.7 && ring === game.ship.ring) {
      angle = Math.random() * Math.PI * 2;
      tries++;
    }
  }
  // Gold only rides the outer ring: the richest catch is also the
  // longest trip through spike territory.
  const kind = ring === 2 && randomChance(Math.random, GOLD_CHANCE) ? 'gold' : 'ember';
  const drift = randomRange(Math.random, -driftForWave(game), driftForWave(game));
  game.shards.push(makeShard(ring, angle, kind, drift));
}

function spawnSpike(game, anywhere) {
  const ring = Math.floor(Math.random() * RING_RADII.length);
  let angle = Math.random() * Math.PI * 2;
  if (!anywhere) {
    let tries = 0;
    while (tries < 8 && Math.abs(angleDelta(game.ship.angle, angle)) < 0.9 && ring === game.ship.ring) {
      angle = Math.random() * Math.PI * 2;
      tries++;
    }
  }
  const drift = randomRange(Math.random, -driftForWave(game) * 1.6, driftForWave(game) * 1.6);
  game.spikes.push(makeSpike(ring, angle, drift, randomRange(Math.random, 15, 22)));
}

function collectShard(game, index) {
  const shard = game.shards[index];
  const pos = {
    x: CENTER.x + Math.cos(shard.angle) * RING_RADII[shard.ring],
    y: CENTER.y + Math.sin(shard.angle) * RING_RADII[shard.ring],
  };
  game.combo += 1;
  game.collected += 1;
  const mult = multiplier(game);
  const value = (shard.kind === 'gold' ? SCORING.gold : SCORING.ember) * mult;
  game.score += value;
  game.popups.push({ x: pos.x, y: pos.y - 14, text: `+${value}`, life: 0.9, color: shard.kind === 'gold' ? '#ffd34d' : '#7df9ff' });
  burst(game.particles, pos.x, pos.y, shard.kind === 'gold' ? '#ffd34d' : '#46e0ff', shard.kind === 'gold' ? 22 : 12, 170);
  if (shard.kind === 'gold') playGold(game.sound);
  else playCatch(game.sound, game.combo);
  game.shards.splice(index, 1);
  maybeNextWave(game);
}

function maybeNextWave(game) {
  if (game.collected % SCORING.shardsPerWave !== 0) return;
  game.wave += 1;
  const stormWave = game.wave % WAVES.stormEvery === 0;
  if (stormWave) {
    game.storm = WAVES.stormSeconds;
    showBanner(game, `WAVE ${game.wave} — METEOR STORM!`);
  } else {
    showBanner(game, `WAVE ${game.wave}`);
  }
  // A wave break is a breather: a little light, right where you are.
  spawnShard(game, true);
  spawnShard(game, true);
  playWave(game.sound);
}

function hitSpike(game, index) {
  const spike = game.spikes[index];
  const pos = {
    x: CENTER.x + Math.cos(spike.angle) * RING_RADII[spike.ring],
    y: CENTER.y + Math.sin(spike.angle) * RING_RADII[spike.ring],
  };
  game.spikes.splice(index, 1);
  game.lives -= 1;
  game.combo = 0;
  game.ship.invulnerable = SHIP.invulnerableSeconds;
  game.shake = 0.45;
  game.flash = 0.35;
  burst(game.particles, pos.x, pos.y, '#ff4d6d', 26, 240);
  burst(game.particles, pos.x, pos.y, '#ffffff', 10, 140);
  game.popups.push({ x: pos.x, y: pos.y - 18, text: 'HIT!', life: 1.0, color: '#ff4d6d' });
  playHit(game.sound);
  if (game.lives <= 0) endGame(game);
}

function endGame(game) {
  game.status = 'over';
  const isBest = game.score > game.best;
  if (isBest) {
    game.best = game.score;
    saveBest(game);
  }
  game.newBest = isBest;
  playGameOver(game.sound);
}

function hopRing(game, direction) {
  const next = game.ship.ring + direction;
  if (next < 0 || next >= RING_RADII.length) return;
  game.ship.ring = next;
  game.ship.radiusFrom = game.ship.radius;
  game.ship.radiusTo = RING_RADII[next];
  game.ship.hopProgress = 0;
}

function updateShip(game, input, dt) {
  const ship = game.ship;
  // Steering: arrow keys turn the ship; the mouse pointer pulls it.
  if (eitherDown(input, 'ArrowLeft', 'KeyA')) ship.angle -= SHIP.keySteerSpeed * dt;
  if (eitherDown(input, 'ArrowRight', 'KeyD')) ship.angle += SHIP.keySteerSpeed * dt;
  if (input.mouseActive && input.mouseAngle !== null) {
    const diff = angleDelta(ship.angle, input.mouseAngle);
    const step = Math.max(-SHIP.mouseEase * dt, Math.min(SHIP.mouseEase * dt, diff));
    ship.angle += step;
  }
  // Ring hops: W/S or arrows, wheel, or a click hopping outward.
  if (keyPressed(input, 'ArrowUp') || keyPressed(input, 'KeyW')) hopRing(game, -1);
  if (keyPressed(input, 'ArrowDown') || keyPressed(input, 'KeyS')) hopRing(game, 1);
  if (input.wheel !== 0) hopRing(game, input.wheel > 0 ? 1 : -1);
  for (const click of input.clicks) hopRing(game, click === 'right' ? -1 : 1);
  // Ease the radius toward the target ring.
  if (ship.hopProgress < 1) {
    ship.hopProgress = Math.min(1, ship.hopProgress + dt / SHIP.ringHopTime);
    const t = ship.hopProgress * ship.hopProgress * (3 - 2 * ship.hopProgress);
    ship.radius = ship.radiusFrom + (ship.radiusTo - ship.radiusFrom) * t;
  }
  if (ship.invulnerable > 0) ship.invulnerable -= dt;
  // Leave a comet trail behind the ship.
  const pos = shipPosition(game);
  ship.trail.unshift({ x: pos.x, y: pos.y });
  if (ship.trail.length > TRAIL_LENGTH) ship.trail.pop();
}

function updatePlaying(game, input, dt) {
  updateShip(game, input, dt);
  const ship = game.ship;

  // Spawning: shards drip in steadily; spikes quicken with the wave,
  // and a storm doubles their pace while it lasts.
  game.shardTimer -= dt;
  if (game.shardTimer <= 0) {
    spawnShard(game, false);
    const interval = Math.max(
      WAVES.minShardInterval,
      WAVES.baseShardInterval - (game.wave - 1) * 0.07,
    );
    game.shardTimer = interval * randomRange(Math.random, 0.8, 1.25);
  }
  game.spikeTimer -= dt;
  if (game.spikeTimer <= 0) {
    spawnSpike(game, false);
    const base = Math.max(
      WAVES.minSpikeInterval,
      WAVES.baseSpikeInterval - (game.wave - 1) * 0.16,
    );
    game.spikeTimer = (game.storm > 0 ? base * 0.45 : base) * randomRange(Math.random, 0.8, 1.2);
  }
  if (game.storm > 0) game.storm -= dt;

  // Cap the field so a long run never drowns the screen.
  if (game.shards.length > 26) game.shards.splice(0, game.shards.length - 26);
  if (game.spikes.length > 16) game.spikes.splice(0, game.spikes.length - 16);

  for (const shard of game.shards) updateShard(shard, dt);
  for (const spike of game.spikes) updateSpike(spike, dt);

  // Catches: same ring, close in angle.
  for (let i = game.shards.length - 1; i >= 0; i--) {
    const shard = game.shards[i];
    if (shard.ring !== ship.ring) continue;
    if (Math.abs(angleDelta(ship.angle, shard.angle)) < SHIP.collectArc) collectShard(game, i);
  }
  // Hits: same ring, close in angle — unless blinking from the last one.
  if (ship.invulnerable <= 0) {
    for (let i = game.spikes.length - 1; i >= 0; i--) {
      const spike = game.spikes[i];
      if (spike.ring !== ship.ring) continue;
      if (Math.abs(angleDelta(ship.angle, spike.angle)) < SHIP.hitArc) {
        hitSpike(game, i);
        if (game.status !== 'playing') return;
        break;
      }
    }
  }
  updateParticlesAndPopups(game, dt);
  if (keyPressed(input, 'KeyP') || keyPressed(input, 'Escape')) game.status = 'paused';
}

function updateParticlesAndPopups(game, dt) {
  for (let i = game.particles.length - 1; i >= 0; i--) {
    updateParticle(game.particles[i], dt);
    if (game.particles[i].life <= 0) game.particles.splice(i, 1);
  }
  for (let i = game.popups.length - 1; i >= 0; i--) {
    const popup = game.popups[i];
    popup.y -= 34 * dt;
    popup.life -= dt;
    if (popup.life <= 0) game.popups.splice(i, 1);
  }
  if (game.bannerTime > 0) game.bannerTime -= dt;
  if (game.shake > 0) game.shake -= dt;
  if (game.flash > 0) game.flash -= dt;
}

// One frame of the game, whatever state it is in.
export function updateGame(game, input, dt) {
  game.time += dt;
  if (game.status === 'title') {
    // The title screen idles over a slow demo orbit.
    game.ship.angle += 0.35 * dt;
    game.ship.radius = RING_RADII[1];
    const pos = shipPosition(game);
    game.ship.trail.unshift({ x: pos.x, y: pos.y });
    if (game.ship.trail.length > TRAIL_LENGTH) game.ship.trail.pop();
    updateParticlesAndPopups(game, dt);
    if (keyPressed(input, 'Enter') || keyPressed(input, 'Space') || input.clicks.length > 0) {
      startGame(game);
    }
    return;
  }
  if (game.status === 'playing') {
    updatePlaying(game, input, dt);
    return;
  }
  if (game.status === 'paused') {
    if (keyPressed(input, 'KeyP') || keyPressed(input, 'Escape') || keyPressed(input, 'Enter')) {
      game.status = 'playing';
    }
    return;
  }
  // Game over: Enter or a click restarts instantly — no waiting.
  if (keyPressed(input, 'Enter') || keyPressed(input, 'Space') || input.clicks.length > 0) {
    startGame(game);
  }
  updateParticlesAndPopups(game, dt);
}

// Mute toggle, handled outside the state machine.
export function toggleMute(game) {
  game.sound.muted = !game.sound.muted;
  return game.sound.muted;
}
