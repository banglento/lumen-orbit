// Lumen Orbit — everything the player sees, drawn on one canvas.
// The HUD is drawn here too, so a screenshot always shows the score
// at the top, the lives in a corner and the wave number.

import { VIEW, CENTER, RING_RADII } from './config.js';
import { multiplier } from './game.js';
import { makeSeededRandom } from './random.js';

// A fixed starfield, seeded once so the sky never rearranges itself.
const skyRandom = makeSeededRandom(20261201);
const STARS = [];
for (let i = 0; i < 150; i++) {
  STARS.push({
    x: skyRandom() * VIEW.width,
    y: skyRandom() * VIEW.height,
    size: 0.6 + skyRandom() * 1.7,
    phase: skyRandom() * Math.PI * 2,
    speed: 0.6 + skyRandom() * 1.8,
  });
}
const NEBULAE = [
  { x: 150, y: 130, radius: 260, color: 'rgba(88, 60, 180, 0.20)' },
  { x: 820, y: 580, radius: 300, color: 'rgba(16, 120, 140, 0.18)' },
  { x: 830, y: 110, radius: 200, color: 'rgba(200, 90, 40, 0.10)' },
];

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function padScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(6, '0');
}

function drawSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, '#0a0e24');
  gradient.addColorStop(0.55, '#070a18');
  gradient.addColorStop(1, '#04050c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const nebula of NEBULAE) {
    const glow = ctx.createRadialGradient(
      nebula.x, nebula.y, 0, nebula.x, nebula.y, nebula.radius,
    );
    glow.addColorStop(0, nebula.color);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(nebula.x - nebula.radius, nebula.y - nebula.radius, nebula.radius * 2, nebula.radius * 2);
  }
  for (const star of STARS) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * star.speed + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, time) {
  // The living sun at the middle: a hot core, a wide glow, slow rays.
  const pulse = 1 + 0.04 * Math.sin(time * 1.4);
  const glow = ctx.createRadialGradient(CENTER.x, CENTER.y, 0, CENTER.x, CENTER.y, 95 * pulse);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  glow.addColorStop(0.25, 'rgba(255, 150, 60, 0.55)');
  glow.addColorStop(0.6, 'rgba(255, 90, 40, 0.16)');
  glow.addColorStop(1, 'rgba(255, 90, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 95 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // Twelve slow-turning rays, faint, so the eye stays on the rings.
  ctx.save();
  ctx.translate(CENTER.x, CENTER.y);
  ctx.rotate(time * 0.05);
  ctx.strokeStyle = 'rgba(255, 190, 90, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(34, 0);
    ctx.lineTo(52 + (i % 2) * 12, 0);
    ctx.stroke();
  }
  ctx.restore();
  const core = ctx.createRadialGradient(CENTER.x - 6, CENTER.y - 6, 0, CENTER.x, CENTER.y, 34);
  core.addColorStop(0, '#fff6d8');
  core.addColorStop(0.6, '#ffd34d');
  core.addColorStop(1, '#ff8c2e');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawRings(ctx, game) {
  for (let i = 0; i < RING_RADII.length; i++) {
    const active = game.status === 'playing' && game.ship.ring === i;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, RING_RADII[i], 0, Math.PI * 2);
    ctx.strokeStyle = active ? 'rgba(125, 249, 255, 0.55)' : 'rgba(160, 180, 255, 0.16)';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.setLineDash(active ? [] : [4, 10]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawShard(ctx, shard, time) {
  const x = CENTER.x + Math.cos(shard.angle) * RING_RADII[shard.ring];
  const y = CENTER.y + Math.sin(shard.angle) * RING_RADII[shard.ring];
  const gold = shard.kind === 'gold';
  const breathe = 1 + 0.18 * Math.sin(shard.pulse);
  const radius = (gold ? 13 : 9) * breathe;
  ctx.save();
  ctx.shadowColor = gold ? '#ffd34d' : '#46e0ff';
  ctx.shadowBlur = gold ? 22 : 16;
  ctx.fillStyle = gold ? '#ffd34d' : '#7df9ff';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.25, y - radius * 0.25, radius * 0.38, 0, Math.PI * 2);
  ctx.fill();
  if (gold) {
    ctx.strokeStyle = 'rgba(255, 211, 77, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius + 7 + 3 * Math.sin(time * 3 + shard.pulse), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpike(ctx, spike) {
  const x = CENTER.x + Math.cos(spike.angle) * RING_RADII[spike.ring];
  const y = CENTER.y + Math.sin(spike.angle) * RING_RADII[spike.ring];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spike.rotation);
  ctx.shadowColor = '#ff2e4d';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i < spike.points.length; i++) {
    const a = (i / spike.points.length) * Math.PI * 2;
    const r = spike.size * spike.points[i];
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = '#2a0a18';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ff8fa3';
  ctx.beginPath();
  ctx.arc(-spike.size * 0.2, -spike.size * 0.2, spike.size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShip(ctx, game, time) {
  const ship = game.ship;
  const x = CENTER.x + Math.cos(ship.angle) * ship.radius;
  const y = CENTER.y + Math.sin(ship.angle) * ship.radius;
  // Comet trail: the last positions, fading away.
  for (let i = ship.trail.length - 1; i >= 1; i--) {
    const p = ship.trail[i];
    const alpha = (1 - i / ship.trail.length) * 0.5;
    ctx.strokeStyle = `rgba(125, 249, 255, ${alpha})`;
    ctx.lineWidth = 1 + (1 - i / ship.trail.length) * 3;
    ctx.beginPath();
    ctx.moveTo(ship.trail[i - 1].x, ship.trail[i - 1].y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  // Blink while invulnerable so a hit is never a mystery.
  if (ship.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle + Math.PI / 2);
  ctx.shadowColor = '#7df9ff';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(10, 10);
  ctx.lineTo(0, 5);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.arc(0, 2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, game) {
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPopups(ctx, game) {
  ctx.textAlign = 'center';
  ctx.font = `bold 17px ${FONT}`;
  for (const popup of game.popups) {
    ctx.globalAlpha = Math.min(1, popup.life * 2);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, popup.x, popup.y);
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-7, -4, -3, -9, 0, -4);
  ctx.bezierCurveTo(3, -9, 7, -4, 0, 3);
  ctx.closePath();
  if (filled) {
    ctx.shadowColor = '#ff4d6d';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ff4d6d';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 77, 109, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, game) {
  // Score, dead centre at the top, big enough to read at a glance.
  ctx.textAlign = 'center';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(125, 249, 255, 0.7)';
  ctx.shadowBlur = 10;
  ctx.fillText(padScore(game.score), VIEW.width / 2, 44);
  ctx.shadowBlur = 0;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillStyle = 'rgba(200, 215, 255, 0.85)';
  ctx.fillText('SCORE', VIEW.width / 2, 20);
  // Best, small, just under the score.
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = 'rgba(160, 175, 220, 0.7)';
  ctx.fillText(`BEST ${padScore(game.best)}`, VIEW.width / 2, 64);

  // Wave, top left.
  ctx.textAlign = 'left';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText(`WAVE ${game.wave}`, 22, 40);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = 'rgba(200, 215, 255, 0.85)';
  ctx.fillText(game.storm > 0 ? 'METEOR STORM!' : 'RIDE THE RINGS', 22, 60);

  // Lives, top right, as hearts.
  ctx.textAlign = 'right';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillStyle = 'rgba(200, 215, 255, 0.85)';
  ctx.fillText('LIVES', VIEW.width - 22, 20);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, VIEW.width - 32 - i * 26, 40, 11, i < game.lives);
  }

  // Combo meter, under the score, only while a streak is alive.
  const mult = multiplier(game);
  if (game.combo >= 2) {
    ctx.textAlign = 'center';
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillStyle = mult >= 4 ? '#ffd34d' : '#7df9ff';
    ctx.fillText(`COMBO x${mult}  ·  ${game.combo} IN A ROW`, VIEW.width / 2, 92);
  }

  // Wave banner, centre screen, fading.
  if (game.banner && game.bannerTime > 0) {
    ctx.globalAlpha = Math.min(1, game.bannerTime);
    ctx.textAlign = 'center';
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(255, 211, 77, 0.8)';
    ctx.shadowBlur = 16;
    ctx.fillText(game.banner, VIEW.width / 2, VIEW.height / 2 - 130);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(4, 6, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(125, 249, 255, 0.9)';
  ctx.shadowBlur = 24;
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('LUMEN ORBIT', VIEW.width / 2, 250);
  ctx.shadowBlur = 0;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText('Ride the rings. Catch the light. Dodge the dark.', VIEW.width / 2, 292);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = '#dfe8ff';
  ctx.fillText('← → or mouse — steer around the star', VIEW.width / 2, 360);
  ctx.fillText('↑ ↓ · wheel · click — hop between rings', VIEW.width / 2, 388);
  ctx.fillText('Catch embers to build your combo · gold rides the outer ring', VIEW.width / 2, 416);
  ctx.fillText('Spikes cost a life — three lives, then the signal is lost', VIEW.width / 2, 444);
  const blink = 0.55 + 0.45 * Math.sin(game.time * 4);
  ctx.globalAlpha = blink;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillStyle = '#7df9ff';
  ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', VIEW.width / 2, 520);
  ctx.globalAlpha = 1;
  if (game.best > 0) {
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = 'rgba(200, 215, 255, 0.85)';
    ctx.fillText(`BEST ${padScore(game.best)}`, VIEW.width / 2, 560);
  }
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = 'rgba(160, 175, 220, 0.6)';
  ctx.fillText('P pause · M mute · an original arcade game, built for make.fun', VIEW.width / 2, 690);
}

function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(4, 6, 14, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('PAUSED', VIEW.width / 2, 340);
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = '#dfe8ff';
  ctx.fillText('P or Enter to keep flying', VIEW.width / 2, 380);
  ctx.fillText(`SCORE ${padScore(game.score)}  ·  WAVE ${game.wave}`, VIEW.width / 2, 414);
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(6, 2, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d6d';
  ctx.shadowColor = 'rgba(255, 46, 77, 0.8)';
  ctx.shadowBlur = 22;
  ctx.font = `bold 56px ${FONT}`;
  ctx.fillText('SIGNAL LOST', VIEW.width / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 300);
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText(padScore(game.score), VIEW.width / 2, 360);
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = '#dfe8ff';
  ctx.fillText(`You reached WAVE ${game.wave}  ·  BEST ${padScore(game.best)}`, VIEW.width / 2, 402);
  if (game.newBest) {
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillStyle = '#7df9ff';
    ctx.fillText('★ NEW BEST SCORE ★', VIEW.width / 2, 440);
  }
  const blink = 0.55 + 0.45 * Math.sin(game.time * 4);
  ctx.globalAlpha = blink;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillStyle = '#7df9ff';
  ctx.fillText('PRESS ENTER TO FLY AGAIN — INSTANT RESTART', VIEW.width / 2, 500);
  ctx.globalAlpha = 1;
}

// Draw one frame of the game, in whatever state it is in.
export function drawGame(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    const strength = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * strength, (Math.random() - 0.5) * strength);
  }
  drawSky(ctx, game.time);
  drawStar(ctx, game.time);
  drawRings(ctx, game);
  for (const shard of game.shards) drawShard(ctx, shard, game.time);
  for (const spike of game.spikes) drawSpike(ctx, spike);
  if (game.status !== 'title') drawShip(ctx, game, game.time);
  else drawShip(ctx, game, game.time);
  drawParticles(ctx, game);
  drawPopups(ctx, game);
  ctx.restore();
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255, 46, 77, ${game.flash * 0.5})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (game.status === 'title') {
    drawTitle(ctx, game);
    return;
  }
  drawHud(ctx, game);
  if (game.status === 'paused') drawPaused(ctx, game);
  if (game.status === 'over') drawGameOver(ctx, game);
}
