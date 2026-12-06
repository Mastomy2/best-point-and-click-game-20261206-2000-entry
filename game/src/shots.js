// The Lantern Keeper's Last Night — screenshot states.
// One job: put the game into a fixed, photogenic state for each screenshot
// the entry hands in, driven by ?shot=<name>&seed=<n> in the page URL.
// The shots are real renders of the game's own code, never edited: the
// starter's shots.json names them, and this module sets them up.
//
//   ?shot=start   the title screen over the night sea and lighthouse
//   ?shot=play    the lamp room mid-game: key and oil in hand, dialogue up
//   ?shot=puzzle  the cottage: matches, cloth, and Brine holding court
//   ?shot=end     the lamp burning at dawn, the ship turning for safety

import { SCENES } from './config.js';
import { freshState, giveItem, say } from './world.js';

// A tiny deterministic random, so the stars and the sea never change
// between two runs of the same shot.
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeStars(seed, count = 130) {
  const rnd = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * 1280,
      y: rnd() * 380,
      r: 0.6 + rnd() * 1.6,
      a: 0.4 + rnd() * 0.6,
      tw: rnd() * Math.PI * 2,
    });
  }
  return stars;
}

function baseState(seed) {
  const state = freshState();
  state.stars = makeStars(seed);
  state.title = false;
  state.won = false;
  return state;
}

export function applyShot(state, shot, seed = 7) {
  state.stars = makeStars(seed);
  state.title = false;
  state.won = false;
  if (shot === 'start') {
    state.title = true;
    return state;
  }
  if (shot === 'play') {
    // Mid-game in the lamp room: the key is found, the cabinet is open,
    // the lamp is filled and wicked, the journal has been read.
    state.scene = SCENES.lantern;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.oilTaken = true;
    state.flags.wickTaken = true;
    state.flags.lampFilled = true;
    state.flags.wickFitted = true;
    state.flags.readJournal = true;
    giveItem(state, 'key');
    giveItem(state, 'oil');
    state.inventory = ['key', 'oil'];
    state.miraX = 700;
    state.miraTargetX = 700;
    say(state, 'mira', 'Filled, wicked, waiting. Now: matches from the cottage, a cloth for the lens — and then the gallery, before dawn.');
    state.hoverHotspot = 'lamp';
    return state;
  }
  if (shot === 'puzzle') {
    // The cottage: matches and cloth in hand, Brine mid-opinion.
    state.scene = SCENES.cottage;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.lampFilled = true;
    state.flags.wickFitted = true;
    state.flags.matchesTaken = true;
    state.flags.clothTaken = true;
    state.flags.metCat = true;
    state.inventory = ['matches', 'cloth'];
    state.miraX = 600;
    state.miraTargetX = 600;
    say(state, 'cat', '\u201CMrrp.\u201D Translation: the lens cloth is in the chest, and you are slow.');
    state.hoverHotspot = 'cat';
    return state;
  }
  if (shot === 'end') {
    // The win: every task done, the lamp burning, dawn breaking.
    state.scene = SCENES.beacon;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.lampFilled = true;
    state.flags.wickFitted = true;
    state.flags.matchesTaken = true;
    state.flags.clothTaken = true;
    state.flags.lensPolished = true;
    state.flags.crankTurned = true;
    state.flags.lampLit = true;
    state.won = true;
    state.dawn = 1;
    state.moves = 24;
    state.playSeconds = 312;
    return state;
  }
  return baseState(seed);
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 7);
  if (!shot) return null;
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}
