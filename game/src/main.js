// The Lantern Keeper's Last Night — the entry point.
// One job: run the game. It owns the canvas, the clock, the pointer, and
// the keyboard; the world decides what clicks do and the renderer paints
// the result. Nothing here knows a puzzle answer — those live in world.js.

import { DAWN_MINUTES } from './config.js';
import {
  clickSound, errorSound, lampLitSound, meowSound, pickupSound,
  pourSound, startMusic, strikeSound, toggleMute, unlockSound, winSound,
} from './audio.js';
import {
  canvasPoint, inventorySlotAt, pointInBox, titleButton, winButton,
} from './input.js';
import { render } from './render.js';
import { applyShot, makeStars, shotFromUrl } from './shots.js';
import {
  clickAt, freshState, hotspotsFor, openingLines, say,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = freshState();
state.stars = makeStars(7);

const SOUNDS = {
  click: clickSound,
  pickup: pickupSound,
  unlock: unlockSound,
  error: errorSound,
  pour: pourSound,
  meow: meowSound,
  strike: strikeSound,
  win: winSound,
};

function playSound(key) {
  if (!key) return;
  if (key === 'win') {
    lampLitSound();
    window.setTimeout(winSound, 900);
    return;
  }
  const fn = SOUNDS[key];
  if (fn) fn();
}

function advanceDialogue() {
  if (state.dialogue.length > 1) {
    state.dialogue.shift();
    clickSound();
    return true;
  }
  return false;
}

function onPointerDown(event) {
  const p = canvasPoint(canvas, event);
  startMusic();
  if (state.title) {
    if (pointInBox(p, titleButton())) {
      state.title = false;
      openingLines(state);
      clickSound();
    }
    return;
  }
  if (state.won) {
    if (pointInBox(p, winButton())) {
      state = freshState();
      state.stars = makeStars(7);
      state.title = true;
    }
    return;
  }
  // A click anywhere first steps through queued dialogue.
  if (state.dialogue.length > 1) {
    advanceDialogue();
    return;
  }
  if (state.dialogue.length === 1) {
    state.dialogue.shift();
  }
  // Inventory: select or deselect an item.
  const slot = inventorySlotAt(state, p.x, p.y);
  if (slot && slot.item) {
    state.selectedItem = state.selectedItem === slot.item ? null : slot.item;
    clickSound();
    return;
  }
  // Scene: walk, take, use, open, light.
  const sound = clickAt(state, p.x, p.y);
  playSound(sound);
}

function onPointerMove(event) {
  const p = canvasPoint(canvas, event);
  if (state.title || state.won) {
    state.hoverHotspot = null;
    return;
  }
  let found = null;
  for (const h of hotspotsFor(state)) {
    const dx = p.x - h.x;
    const dy = p.y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) {
      found = h.id;
      break;
    }
  }
  state.hoverHotspot = found;
  canvas.style.cursor = found || inventorySlotAt(state, p.x, p.y)?.item ? 'pointer' : 'default';
}

function onKeyDown(event) {
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    say(state, '', muted ? 'Sound off. The storm will have to grumble to itself.' : 'Sound on. The music box winds up again.');
  }
  if (event.key === 'r' || event.key === 'R') {
    state = freshState();
    state.stars = makeStars(7);
    state.title = true;
  }
  if (event.key === 'Escape' && state.dialogue.length > 0) {
    state.dialogue = [];
  }
}

// The dawn clock: 45 minutes of story time across the whole game, ticking
// only while the player plays. It never ends the game — it only warms the
// sky, so the screenshots can show both deep night and first light.
let lastTick = performance.now();
function tickClock(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.title || state.won) return dt;
  state.playSeconds += dt;
  const total = DAWN_MINUTES * 60;
  const elapsed = Math.min(total, state.playSeconds * 3); // story time runs 3x
  state.minutesLeft = Math.max(0, Math.ceil(DAWN_MINUTES - elapsed / 60));
  state.dawn = Math.min(1, elapsed / total);
  return dt;
}

function frame(now) {
  const dt = tickClock(now);
  // Mira walks toward her target at a storybook amble.
  const dx = state.miraTargetX - state.miraX;
  if (Math.abs(dx) > 4) {
    state.walking = true;
    state.walkPhase += dt * 9;
    state.miraX += Math.sign(dx) * 180 * dt;
  } else {
    state.walking = false;
  }
  const t = now / 1000;
  render(ctx, state, t);
  requestAnimationFrame(frame);
}

function boot() {
  // Screenshot mode: a fixed state, no clock, no title — the shot is the game.
  const shot = shotFromUrl();
  if (shot) {
    state = applyShot(state, shot.shot, shot.seed);
    render(ctx, state, 1.6);
    return;
  }
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  requestAnimationFrame(frame);
}

boot();
