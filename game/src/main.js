// Lumen Orbit — bootstrap: canvas setup, the frame loop, and the
// screenshot hook (?shot=play|storm|title|over, ?seed= for the demo).

import { VIEW } from './config.js';
import { createInput, endFrame, keyPressed } from './input.js';
import { createSoundBank } from './audio.js';
import { createGame, updateGame, toggleMute } from './game.js';
import { drawGame } from './render.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const soundBank = createSoundBank();
const input = createInput(canvas);
const game = createGame(soundBank);

// Exposed for playtesting from the browser console.
window.__lumen = game;

// Fit the 960x720 view inside the window, keeping its aspect ratio.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// A screenshot scene stages the game before the first frame renders,
// and the staged frame stays frozen: the shot is exactly the scene,
// not a second of gameplay later.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const frozen = applyShotPreset(game, shot ?? '');
if (frozen) {
  game.time = 12.4;
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (keyPressed(input, 'KeyM')) toggleMute(game);
  if (!frozen) updateGame(game, input, dt);
  drawGame(ctx, game);
  updateStatusLine();
  endFrame(input);
  requestAnimationFrame(frame);
}

// Keep the screen-reader line in step with the game.
function updateStatusLine() {
  const text = game.status === 'playing'
    ? `Score ${game.score}, wave ${game.wave}, ${game.lives} lives.`
    : game.status === 'over'
      ? `Game over. Final score ${game.score}, wave ${game.wave}.`
      : game.status === 'paused'
        ? 'Paused.'
        : 'Lumen Orbit. Press Enter to launch.';
  if (statusLine.textContent !== text) statusLine.textContent = text;
}

requestAnimationFrame(frame);
