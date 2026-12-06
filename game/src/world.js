// The Lantern Keeper's Last Night — the world.
// One job: what exists in each scene, what the player carries, and what
// happens when they click. The puzzle is a short, honest chain a first-time
// player can finish in a few minutes: key -> cabinet -> oil and wick ->
// matches and cloth -> fill the lamp -> polish the lens -> crank it up ->
// light it before the ship reaches the rocks.

import { SCENES } from './config.js';

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Cold, heavy, and cut for the oil cabinet.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Whale oil, half a can left. Enough for one long night.' },
  wick: { id: 'wick', name: 'Fresh Wick', blurb: 'Trimmed and dry. A lamp is only a lamp with one.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of long storm matches, kept dry by the stove.' },
  cloth: { id: 'cloth', name: 'Lens Cloth', blurb: 'Soft, lint-free, smelling faintly of vinegar.' },
};

export function freshState() {
  return {
    scene: SCENES.lantern,
    title: true,
    won: false,
    dawn: 0, // 0 = deep night, 1 = first light
    minutesLeft: 45,
    miraX: 640,
    miraTargetX: 640,
    walking: false,
    walkPhase: 0,
    selectedItem: null,
    inventory: [],
    flags: {
      keyTaken: false,
      cabinetOpen: false,
      oilTaken: false,
      wickTaken: false,
      lampFilled: false,
      wickFitted: false,
      matchesTaken: false,
      clothTaken: false,
      lensPolished: false,
      crankTurned: false,
      lampLit: false,
      readJournal: false,
      metCat: false,
      sawShip: false,
    },
    dialogue: [],
    hoverHotspot: null,
    message: '',
    messageUntil: 0,
    playSeconds: 0,
    moves: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
}

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
}

// The keeper's to-do list, shown in the corner so the player always knows
// the next honest step. Each line is done when its flag is set.
export function objectives(state) {
  const f = state.flags;
  return [
    { text: 'Find the cabinet key', done: f.keyTaken },
    { text: 'Open the oil cabinet', done: f.cabinetOpen },
    { text: 'Fill the lamp with oil', done: f.lampFilled },
    { text: 'Fit a fresh wick', done: f.wickFitted },
    { text: 'Fetch matches and a lens cloth', done: f.matchesTaken && f.clothTaken },
    { text: 'Polish the lens, crank it up', done: f.lensPolished && f.crankTurned },
    { text: 'Light the lamp before dawn', done: f.lampLit },
  ];
}

// ---- Hotspots -----------------------------------------------------------
// Each hotspot: id, x, y, radius, label, and what a click does. `use` runs
// when the player clicks it with an inventory item selected; `act` runs on
// a plain click. Both may queue dialogue and set flags.

function hotspot(id, x, y, r, label, act, use) {
  return { id, x, y, r, label, act, use };
}

export function hotspotsFor(state) {
  const f = state.flags;
  if (state.scene === SCENES.lantern) {
    return [
      hotspot('key', 250, 300, 34, f.keyTaken ? 'Empty hook' : 'Brass Key', (s) => {
        if (f.keyTaken) {
          say(s, 'mira', 'The hook is empty. The key is in my pocket, where it belongs.');
        } else {
          f.keyTaken = true;
          giveItem(s, 'key');
          say(s, 'mira', 'The brass key. Cold as the sea, but it turns — I checked it a hundred times.');
        }
        return 'pickup';
      }),
      hotspot('cabinet', 480, 330, 52, f.cabinetOpen ? 'Oil Cabinet (open)' : 'Oil Cabinet (locked)', (s) => {
        if (f.cabinetOpen) {
          say(s, 'mira', 'Oil and a fresh wick, both inside. The cabinet smells of whale oil and rain.');
        } else if (hasItem(s, 'key')) {
          f.cabinetOpen = true;
          giveItem(s, 'oil');
          giveItem(s, 'wick');
          say(s, 'mira', 'There. Oil, and a fresh wick — everything the lamp needs, except a light.');
        } else {
          say(s, 'mira', 'Locked. The key hangs on its hook by the door. It always has.');
        }
        return f.cabinetOpen ? 'unlock' : 'error';
      }),
      hotspot('lamp', 880, 300, 58, f.lampFilled ? 'Great Lamp (filled)' : 'Great Lamp (empty)', (s) => {
        if (!f.lampFilled && hasItem(s, 'oil')) {
          f.lampFilled = true;
          takeItem(s, 'oil');
          say(s, 'mira', 'Oil glugs into the reservoir. One lamp, full and waiting. Now it needs a wick.');
        } else if (!f.lampFilled) {
          say(s, 'mira', 'The great lamp stands dark and empty. No oil, no light — and a ship out there in the storm.');
        } else if (!f.wickFitted && hasItem(s, 'wick')) {
          f.wickFitted = true;
          takeItem(s, 'wick');
          say(s, 'mira', 'Wick fitted, trimmed neat. The lamp is ready — it only wants a flame now.');
        } else if (!f.wickFitted) {
          say(s, 'mira', 'The lamp is full of oil, but the old wick is a drowned stump. The cabinet holds a fresh one.');
        } else {
          say(s, 'mira', 'Filled, wicked, waiting. The flame has to be struck up on the gallery, at the lens itself.');
        }
        return f.lampFilled ? 'pour' : 'error';
      }),
      hotspot('journal', 1010, 430, 34, 'Keeper\u2019s Journal', (s) => {
        f.readJournal = true;
        say(s, 'journal', '\u201CStorm night. Lamp out. Ship due at dawn. Oil, wick, match, crank — in that order, and mind the lens: a dirty lens throws a dirty light.\u201D');
        return 'click';
      }),
      hotspot('window', 120, 180, 46, 'Storm Window', (s) => {
        f.sawShip = true;
        say(s, 'mira', 'Through the glass: black water, white breakers — and far out, a running light. The supply ship, coming in blind.');
        return 'click';
      }),
      hotspot('stairs', 1150, 480, 40, 'Stairs to the Gallery', (s) => {
        s.scene = SCENES.beacon;
        s.miraX = 300;
        s.miraTargetX = 300;
        say(s, 'mira', 'Up the winding stair, where the wind gets in through the cracks and the lens waits.');
        return 'click';
      }),
      hotspot('door', 640, 500, 40, 'Door to the Cottage', (s) => {
        s.scene = SCENES.cottage;
        s.miraX = 640;
        s.miraTargetX = 640;
        say(s, 'mira', 'Down the cliff path to the cottage. Matches by the stove, if Brine hasn\u2019t hidden them again.');
        return 'click';
      }),
    ];
  }
  if (state.scene === SCENES.cottage) {
    return [
      hotspot('mantel', 300, 250, 40, f.matchesTaken ? 'Empty Mantel' : 'Box of Matches', (s) => {
        if (f.matchesTaken) {
          say(s, 'mira', 'The mantel is bare now. The matches are in my pocket.');
        } else {
          f.matchesTaken = true;
          giveItem(s, 'matches');
          say(s, 'mira', 'Long storm matches, dry as bone. One of these will wake the lamp.');
        }
        return 'pickup';
      }),
      hotspot('cat', 760, 470, 44, 'Brine the Cat', (s) => {
        f.metCat = true;
        const lines = [
          'Brine opens one eye. \u201CMrrp.\u201D Translation: the lens cloth is in the chest, and you are slow.',
          'Brine kneads the rug, unimpressed. \u201CMrrp.\u201D The ship will not wait for you to admire the storm.',
          'Brine yawns, showing every tooth. Even the cat knows: light the lamp, then sleep.',
        ];
        say(s, 'cat', lines[s.moves % lines.length]);
        return 'meow';
      }),
      hotspot('chest', 1000, 440, 46, f.clothTaken ? 'Open Chest' : 'Sea Chest', (s) => {
        if (f.clothTaken) {
          say(s, 'mira', 'The chest holds old charts and a spare wick. The cloth is already in my pocket.');
        } else {
          f.clothTaken = true;
          giveItem(s, 'cloth');
          say(s, 'mira', 'The lens cloth, folded neat under the charts. A dirty lens throws a dirty light — the journal was right.');
        }
        return 'pickup';
      }),
      hotspot('stove', 520, 420, 52, 'Warm Stove', (s) => {
        say(s, 'mira', 'The stove ticks as it cools. Its warmth kept the matches dry all winter — small mercies.');
        return 'click';
      }),
      hotspot('workbench', 180, 460, 44, 'Workbench', (s) => {
        say(s, 'mira', 'Pliers, spare glass, a coil of wick. Everything in its place. A keeper\u2019s bench, not a museum.');
        return 'click';
      }),
      hotspot('door', 640, 510, 40, 'Path to the Lighthouse', (s) => {
        s.scene = SCENES.lantern;
        s.miraX = 640;
        s.miraTargetX = 640;
        say(s, 'mira', 'Back up the path, into the tower. The lamp will not light itself.');
        return 'click';
      }),
    ];
  }
  // Beacon gallery.
  return [
    hotspot('lens', 640, 240, 60, f.lensPolished ? 'Great Lens (polished)' : 'Great Lens (salt-dulled)', (s) => {
      if (f.lensPolished) {
        say(s, 'mira', 'The lens shines like a held moon. Whatever light we give it, the sea will see.');
      } else if (hasItem(s, 'cloth')) {
        f.lensPolished = true;
        takeItem(s, 'cloth');
        say(s, 'mira', 'Salt and soot come away in grey streaks. There — the lens is clear as spring water.');
      } else {
        say(s, 'mira', 'The lens is dulled with salt. Rubbing it with my sleeve would only scratch it. I need the lens cloth.');
      }
      return f.lensPolished ? 'click' : 'error';
    }),
    hotspot('crank', 980, 420, 44, f.crankTurned ? 'Crank (lens raised)' : 'Lens Crank', (s) => {
      if (f.crankTurned) {
        say(s, 'mira', 'The lens sits high and true, ready to throw its light to the horizon.');
      } else {
        f.crankTurned = true;
        say(s, 'mira', 'The crank complains, then gives. The lens rises into its cradle with a clunk that shakes the gallery.');
      }
      return 'unlock';
    }),
    hotspot('housing', 640, 420, 56, f.lampLit ? 'The Lamp — BURNING' : 'Lamp Housing', (s) => {
      if (f.lampLit) {
        say(s, 'mira', 'It burns. It burns! The beam is out over the water, and the ship will see it.');
        return 'click';
      }
      const missing = [];
      if (!f.lampFilled) missing.push('oil in the lamp');
      if (!f.wickFitted) missing.push('a fresh wick');
      if (!f.lensPolished) missing.push('a polished lens');
      if (!f.crankTurned) missing.push('the lens cranked up');
      if (!hasItem(s, 'matches')) missing.push('matches');
      if (missing.length > 0) {
        say(s, 'mira', `Not yet. Still missing: ${missing.join(', ')}.`);
        return 'error';
      }
      f.lampLit = true;
      takeItem(s, 'matches');
      s.won = true;
      s.dawn = 1;
      say(s, 'mira', 'The match flares — the wick catches — and the great lamp wakes. Light pours out over the black water.');
      return 'win';
    }),
    hotspot('ship', 150, 200, 46, 'The Sea Below', (s) => {
      say(s, 'mira', 'Far below, the breakers chew the rocks. The ship\u2019s running light bobs in the dark — closer now.');
      return 'click';
    }),
    hotspot('stairs', 1150, 500, 40, 'Stairs Down', (s) => {
      s.scene = SCENES.lantern;
      s.miraX = 900;
      s.miraTargetX = 900;
      say(s, 'mira', 'Down the winding stair, back to the lamp room.');
      return 'click';
    }),
  ];
}

// Clicking empty floor walks Mira there; clicking a hotspot acts on it.
// Returns a sound key for audio.js: click, pickup, unlock, error, pour,
// meow, strike, win, or null.
export function clickAt(state, x, y) {
  if (state.title || state.won) return null;
  const spots = hotspotsFor(state);
  for (const h of spots) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) {
      state.moves += 1;
      state.miraTargetX = Math.max(90, Math.min(1190, h.x));
      const fn = state.selectedItem && h.use ? h.use : h.act;
      const sound = fn(state);
      state.selectedItem = null;
      return sound;
    }
  }
  // Empty floor: walk there.
  state.miraTargetX = Math.max(90, Math.min(1190, x));
  return 'click';
}

// The opening lines, spoken the moment the player presses Begin.
export function openingLines(state) {
  state.dialogue = [];
  say(state, 'mira', 'The lamp is out, the storm is in, and the supply ship reaches the rocks by dawn. One keeper, one lamp, one long night.');
  say(state, 'mira', 'Oil, wick, match, crank — the journal has the order. Start with the key on its hook.');
}
