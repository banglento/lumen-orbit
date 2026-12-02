// The moving things in Lumen Orbit: ember shards to catch, void spikes
// to dodge, and the spark particles they burst into. Each factory makes
// a plain object; each updater moves one object one step.

// Shortest signed difference between two angles, in (-PI, PI].
export function angleDelta(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

// A shard glows on one ring and drifts slowly along it.
export function makeShard(ring, angle, kind, drift) {
  return {
    ring,
    angle,
    kind, // 'ember' or 'gold'
    drift,
    pulse: Math.random() * Math.PI * 2,
    spin: 0,
  };
}

// A spike is a jagged rock drifting along its ring. Touching one hurts.
export function makeSpike(ring, angle, drift, size) {
  const points = [];
  const count = 7;
  for (let i = 0; i < count; i++) {
    points.push(0.72 + Math.random() * 0.5);
  }
  return {
    ring,
    angle,
    drift,
    size,
    points,
    rotation: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 1.6,
  };
}

// One spark of a burst: a position, a velocity, a fading life.
export function makeParticle(x, y, vx, vy, life, color, size) {
  return { x, y, vx, vy, life, maxLife: life, color, size };
}

// Fill `list` with a burst of sparks flying out of (x, y).
export function burst(list, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    list.push(makeParticle(
      x, y,
      Math.cos(a) * v, Math.sin(a) * v,
      0.45 + Math.random() * 0.5,
      color,
      1.5 + Math.random() * 2.5,
    ));
  }
}

export function updateShard(shard, dt) {
  shard.angle += shard.drift * dt;
  shard.pulse += dt * 4;
}

export function updateSpike(spike, dt) {
  spike.angle += spike.drift * dt;
  spike.rotation += spike.spinSpeed * dt;
}

export function updateParticle(particle, dt) {
  particle.x += particle.vx * dt;
  particle.y += particle.vy * dt;
  particle.vx *= 0.985;
  particle.vy *= 0.985;
  particle.life -= dt;
}
