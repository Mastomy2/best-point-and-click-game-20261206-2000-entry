// The Lantern Keeper's Last Night — shared constants for every module.
// One job: names, sizes, colours and the fixed layout the whole game agrees on.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Layout: the painted scene fills the top, the dialogue bar sits above the
// inventory strip at the bottom, exactly as a classic point and click does.
export const SCENE_H = 560;
export const DIALOGUE_Y = 560;
export const DIALOGUE_H = 120;
export const INVENTORY_Y = 680;
export const INVENTORY_H = 120;

export const SCENES = {
  lantern: 'lantern', // the lamp room at the top of the lighthouse
  cottage: 'cottage', // the keeper's cottage at the foot of the cliff
  beacon: 'beacon', // the open gallery around the great lamp
};

export const PALETTE = {
  nightSkyTop: '#0b1026',
  nightSkyMid: '#1c2a52',
  nightSkyLow: '#3a4a7d',
  dawnSkyTop: '#2c3a6e',
  dawnSkyMid: '#c96f4a',
  dawnSkyLow: '#f2c078',
  seaDark: '#0e1a33',
  seaLight: '#274b73',
  cliff: '#3d3350',
  cliffEdge: '#6b5a86',
  stone: '#8d84a3',
  stoneDark: '#5d5470',
  wood: '#6e4a2f',
  woodLight: '#9a6b42',
  brass: '#d9a441',
  brassLight: '#f2cd7a',
  lampGlow: '#ffd97a',
  lampCore: '#fff3c4',
  ink: '#1d1830',
  parchment: '#f4e6c2',
  parchmentDark: '#d9c08a',
  dialogueBg: 'rgba(12, 10, 30, 0.88)',
  hotspotGlow: 'rgba(255, 217, 122, 0.55)',
};

export const DIALOGUE_SPEAKERS = {
  mira: 'Mira',
  cat: 'Brine the cat',
  journal: 'Keeper\u2019s journal',
  narrator: '',
};

// The dawn clock: the ship arrives at first light. It is a gentle timer —
// it never ends the game, it only changes the sky and the keeper's lines.
export const DAWN_MINUTES = 45;
