// Keyboard and mouse input for Lumen Orbit. The game reads this one
// object every frame; edge-triggered actions (a key just pressed, a
// click, a wheel tick) are queued and cleared by endFrame().

import { CENTER } from './config.js';

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    justPressed: new Set(),
    // Angle of the mouse pointer around the star, or null when the
    // pointer has never moved over the canvas.
    mouseAngle: null,
    mouseActive: false,
    // Clicks queued since the last frame: 'left' hops outward a ring.
    clicks: [],
    // Wheel ticks queued since the last frame: +1 hops outward.
    wheel: 0,
    // Any pointer or key activity yet (used to wake the title screen).
    anyActivity: false,
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    // Canvas is square-scaled, so the angle survives the CSS scaling.
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const dx = px * 960 - CENTER.x;
    const dy = py * 720 - CENTER.y;
    return Math.atan2(dy, dx);
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) input.justPressed.add(event.code);
    input.keys.add(event.code);
    input.anyActivity = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  canvas.addEventListener('pointermove', (event) => {
    input.mouseAngle = pointerAngle(event);
    input.mouseActive = true;
    input.anyActivity = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    input.mouseAngle = pointerAngle(event);
    input.mouseActive = true;
    input.clicks.push(event.button === 2 ? 'right' : 'left');
    input.anyActivity = true;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    input.wheel += event.deltaY > 0 ? 1 : -1;
    input.anyActivity = true;
  }, { passive: false });

  return input;
}

// True while the named key is held down.
export function keyDown(input, code) {
  return input.keys.has(code);
}

// True only on the frame the named key went down.
export function keyPressed(input, code) {
  return input.justPressed.has(code);
}

// True while either of the two keys is held down.
export function eitherDown(input, a, b) {
  return input.keys.has(a) || input.keys.has(b);
}

// Clear the frame's edge-triggered queues. Called once per frame.
export function endFrame(input) {
  input.justPressed.clear();
  input.clicks.length = 0;
  input.wheel = 0;
}
