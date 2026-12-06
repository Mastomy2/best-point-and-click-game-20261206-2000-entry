// The Lantern Keeper's Last Night — the renderer.
// One job: paint one frame. It reads the state and draws the painted scene
// for the current room, the keeper, the hotspots, the dialogue bar, the
// inventory strip and the objectives — the four things the screenshots must
// show: a painted scene with a character, three hotspots that look usable,
// a dialogue line, and an inventory strip with two objects in it.

import {
  DIALOGUE_H, DIALOGUE_Y, INVENTORY_H, INVENTORY_Y, PALETTE, SCENES, SCENE_H, VIEW_H, VIEW_W,
} from './config.js';
import {
  drawCat, drawCliff, drawHotspotRing, drawLabel, drawLighthouse, drawMira, drawSea, drawSky,
} from './art.js';
import { drawItemIcon, inventorySlots, titleButton, winButton } from './input.js';
import { ITEMS, hotspotsFor, objectives } from './world.js';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// Word-wrap for the dialogue bar.
function wrapText(ctx, str, maxW) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawRoomInterior(ctx, state, t) {
  const f = state.flags;
  // Warm plaster walls and a wooden floor.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#3a2f52');
  g.addColorStop(0.6, '#54455f');
  g.addColorStop(1, '#2c2138');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Round window on the storm.
  ctx.fillStyle = '#0e1a33';
  ctx.beginPath();
  ctx.arc(120, 180, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,220,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120 - 40, 180 + Math.sin(t) * 6);
  ctx.lineTo(120 + 40, 180 - Math.sin(t) * 6);
  ctx.moveTo(120 - 30, 200);
  ctx.lineTo(120 + 30, 160);
  ctx.stroke();
  // Floorboards.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 480, VIEW_W, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x, SCENE_H);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(VIEW_W, 520);
  ctx.stroke();
  // The great lamp's base: brass and glass, dark until lit.
  const lampX = 880;
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(lampX - 70, 380, 140, 100);
  ctx.fillStyle = f.lampFilled ? '#8a6a2b' : '#3a3152';
  ctx.fillRect(lampX - 46, 300, 92, 86);
  ctx.fillStyle = f.lampLit ? PALETTE.lampCore : '#6a5f80';
  ctx.beginPath();
  ctx.arc(lampX, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lampX - 58, 384, 116, 10);
  if (f.lampFilled) {
    text(ctx, 'OIL', lampX, 350, 'bold 13px Georgia, serif', '#f2cd7a', 'center');
  }
  // The oil cabinet.
  ctx.fillStyle = f.cabinetOpen ? '#7a5a38' : '#6e4a2f';
  ctx.fillRect(430, 250, 100, 160);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 4;
  ctx.strokeRect(430, 250, 100, 160);
  if (f.cabinetOpen) {
    ctx.fillStyle = '#2c2138';
    ctx.fillRect(440, 260, 80, 140);
    ctx.fillStyle = '#d9a441';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL + WICK', 480, 300);
  } else {
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(480, 330, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // The key hook and the key.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(240, 260, 20, 8);
  if (!f.keyTaken) {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(250, 292, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(250, 301);
    ctx.lineTo(250, 322);
    ctx.stroke();
  }
  // The journal on its lectern.
  ctx.fillStyle = '#6e4a2f';
  ctx.beginPath();
  ctx.moveTo(980, 470);
  ctx.lineTo(1040, 470);
  ctx.lineTo(1030, 410);
  ctx.lineTo(990, 410);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(1010, 420);
  ctx.rotate(-0.06);
  ctx.fillRect(-24, -14, 48, 28);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-18, -6 + i * 8);
    ctx.lineTo(18, -6 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
  // Stair arch up, door arch down.
  ctx.fillStyle = '#1d1830';
  ctx.beginPath();
  ctx.arc(1150, 480, 44, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1106, 480, 88, 80);
  ctx.fillStyle = '#1d1830';
  ctx.beginPath();
  ctx.arc(640, 500, 44, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(596, 500, 88, 60);
  // Rug.
  ctx.fillStyle = '#7d3a4a';
  ctx.beginPath();
  ctx.ellipse(640, 530, 150, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 530, 130, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCottage(ctx, state, t) {
  // A low, warm room: firelight, a cat, a chest of charts.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#4a2f28');
  g.addColorStop(0.6, '#6e4a35');
  g.addColorStop(1, '#33241e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Window on the night.
  ctx.fillStyle = '#0e1a33';
  ctx.fillRect(120, 120, 150, 150);
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 8;
  ctx.strokeRect(120, 120, 150, 150);
  ctx.fillStyle = '#fdf3c8';
  ctx.beginPath();
  ctx.arc(230, 170, 20, 0, Math.PI * 2);
  ctx.fill();
  // Floorboards.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 480, VIEW_W, 80);
  // The stove, warm and ticking.
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(470, 320, 110, 160);
  ctx.fillStyle = '#1d1830';
  ctx.fillRect(490, 360, 70, 50);
  const flick = 0.7 + Math.sin(t * 7) * 0.15 + Math.sin(t * 11) * 0.1;
  const fg = ctx.createRadialGradient(525, 385, 4, 525, 385, 46);
  fg.addColorStop(0, `rgba(255, 190, 80, ${0.9 * flick})`);
  fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = fg;
  ctx.fillRect(480, 340, 90, 80);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.ellipse(525, 385, 16, 22 + Math.sin(t * 9) * 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mantel above the stove, where the matches live.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(440, 300, 170, 16);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#a34a52';
    ctx.fillRect(280, 232, 44, 34);
    ctx.fillStyle = '#f4e6c2';
    ctx.fillRect(280, 232, 44, 8);
  }
  // Workbench with tools.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(110, 420, 150, 60);
  ctx.fillStyle = '#8a7a55';
  ctx.fillRect(130, 400, 40, 20);
  ctx.fillRect(190, 405, 50, 14);
  // Sea chest.
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(940, 400, 120, 80);
  ctx.fillStyle = state.flags.clothTaken ? '#3a2a18' : '#7a5a38';
  ctx.beginPath();
  ctx.arc(1000, 400, 60, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(995, 420, 10, 26);
  // The cat, asleep by the stove.
  drawCat(ctx, 760, 486, 1.5, t * 1.2);
  // Door back to the lighthouse.
  ctx.fillStyle = '#1d1830';
  ctx.beginPath();
  ctx.arc(640, 510, 44, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(596, 510, 88, 50);
  // Rug.
  ctx.fillStyle = '#7d3a4a';
  ctx.beginPath();
  ctx.ellipse(640, 540, 130, 15, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBeacon(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, state.dawn, state.stars);
  drawSea(ctx, t, state.dawn);
  drawCliff(ctx, state.dawn);
  // The gallery floor and railing.
  ctx.fillStyle = '#5d5470';
  ctx.fillRect(0, 470, VIEW_W, 90);
  ctx.strokeStyle = '#2c2440';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(VIEW_W, 470);
  ctx.stroke();
  for (let x = 40; x < VIEW_W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 440);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.lineTo(VIEW_W, 440);
  ctx.stroke();
  // The great lens on its pedestal, centre stage.
  const lx = 640;
  const ly = 300;
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 260);
    glow.addColorStop(0, 'rgba(255, 243, 196, 0.95)');
    glow.addColorStop(0.4, 'rgba(255, 217, 122, 0.4)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 270, ly - 270, 540, 540);
    const ang = Math.sin(t * 0.3) * 0.45;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#3a3152';
  ctx.fillRect(lx - 70, 380, 140, 90);
  ctx.fillStyle = f.lensPolished ? '#bcd6e8' : '#7d90a8';
  ctx.beginPath();
  ctx.arc(lx, ly, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lx - 14, ly - 18, 34, Math.PI * 0.9, Math.PI * 1.5);
  ctx.stroke();
  if (f.lampLit) {
    ctx.fillStyle = PALETTE.lampCore;
    ctx.beginPath();
    ctx.arc(lx, ly, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // The crank, right of the lens.
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(950, 380, 60, 90);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(980, 400, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(980, 400);
  ctx.lineTo(980 + Math.cos(f.crankTurned ? 2.2 : 0.6) * 30, 400 + Math.sin(f.crankTurned ? 2.2 : 0.6) * 30);
  ctx.stroke();
  // Stair arch down.
  ctx.fillStyle = '#1d1830';
  ctx.beginPath();
  ctx.arc(1150, 500, 44, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1106, 500, 88, 60);
  // The ship's light, far out, when the lamp burns.
  if (f.lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(150, 430, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitle(ctx, state, t) {
  drawSky(ctx, 0.05, state.stars);
  drawSea(ctx, t, 0.05);
  drawCliff(ctx, 0.05);
  drawLighthouse(ctx, 900, SCENE_H, 330, false, 0.05, t);
  drawMira(ctx, 330, 500, 1.15, {});
  // Title card.
  panel(ctx, 240, 90, 800, 210, 'rgba(12, 10, 30, 0.82)');
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(248, 98, 784, 194, 8);
  ctx.stroke();
  text(ctx, 'THE LANTERN KEEPER\u2019S', 640, 160, '600 34px Georgia, serif', '#ffe9b0', 'center');
  text(ctx, 'LAST NIGHT', 640, 212, '700 58px Georgia, serif', '#ffd97a', 'center');
  text(ctx, 'A point and click adventure in one stormy night', 640, 252, 'italic 20px Georgia, serif', '#c9bde0', 'center');
  text(ctx, 'Click to explore. Click objects to use them. Mind the ship.', 640, 282, '16px Georgia, serif', '#9a8fc0', 'center');
  const b = titleButton();
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  panel(ctx, b.x, b.y, b.w, b.h, '#a34a52');
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  text(ctx, 'BEGIN THE NIGHT', b.x + b.w / 2, b.y + 40, '700 24px Georgia, serif', '#fff3c4', 'center');
  text(ctx, 'Best played with sound on  ·  M mutes  ·  R restarts', 640, 700, '15px Georgia, serif', '#8d84a3', 'center');
}

function drawWin(ctx, state, t) {
  drawSky(ctx, 1, state.stars);
  drawSea(ctx, t, 1);
  drawCliff(ctx, 1);
  drawLighthouse(ctx, 900, SCENE_H, 330, true, 1, t);
  drawMira(ctx, 330, 500, 1.15, {});
  panel(ctx, 240, 90, 800, 230, 'rgba(12, 10, 30, 0.85)');
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(248, 98, 784, 214, 8);
  ctx.stroke();
  text(ctx, 'THE LAMP BURNS', 640, 165, '700 52px Georgia, serif', '#ffd97a', 'center');
  text(ctx, 'The beam sweeps the black water — and far out, the ship turns', 640, 210, 'italic 21px Georgia, serif', '#ffe9b0', 'center');
  text(ctx, 'for the safe channel. Dawn breaks over the rocks. Mira', 640, 242, '20px Georgia, serif', '#c9bde0', 'center');
  text(ctx, 'leans on the rail, and for the first time all night, breathes.', 640, 272, '20px Georgia, serif', '#c9bde0', 'center');
  text(ctx, `Finished in ${state.moves} moves · ${Math.round(state.playSeconds)}s · all ${objectives(state).filter((o) => o.done).length} tasks done`, 640, 308, '16px Georgia, serif', '#9a8fc0', 'center');
  const b = winButton();
  panel(ctx, b.x, b.y, b.w, b.h, '#a34a52');
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  text(ctx, 'PLAY AGAIN', b.x + b.w / 2, b.y + 40, '700 24px Georgia, serif', '#fff3c4', 'center');
  text(ctx, 'The ship is safe. The night is done. — Thank you for playing.', 640, 740, 'italic 16px Georgia, serif', '#8d84a3', 'center');
}

function drawDialogue(ctx, state) {
  panel(ctx, 40, DIALOGUE_Y, VIEW_W - 80, DIALOGUE_H, PALETTE.dialogueBg);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, DIALOGUE_Y, VIEW_W - 80, DIALOGUE_H, 10);
  ctx.stroke();
  const line = state.dialogue[0];
  if (!line) {
    text(ctx, 'Click something in the scene — a glowing ring marks what Mira can use.', 70, DIALOGUE_Y + 48, 'italic 19px Georgia, serif', '#9a8fc0');
    text(ctx, 'Tip: select an item below, then click where it belongs.', 70, DIALOGUE_Y + 84, '15px Georgia, serif', '#6a6a80');
    return;
  }
  if (line.speaker) {
    text(ctx, line.speaker === 'mira' ? 'Mira, the keeper' : line.speaker === 'cat' ? 'Brine the cat' : line.speaker, 70, DIALOGUE_Y + 34, '700 16px Georgia, serif', '#ffd97a');
  }
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#f4e6c2';
  const lines = wrapText(ctx, line.text, VIEW_W - 160);
  lines.forEach((ln, i) => {
    ctx.fillText(ln, 70, DIALOGUE_Y + 62 + i * 26);
  });
  if (state.dialogue.length > 1) {
    text(ctx, `click to continue (${state.dialogue.length - 1} more)`, VIEW_W - 70, DIALOGUE_Y + DIALOGUE_H - 14, '14px Georgia, serif', '#8d84a3', 'right');
  }
}

function drawInventory(ctx, state) {
  panel(ctx, 0, INVENTORY_Y, VIEW_W, INVENTORY_H, '#17122a');
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 3);
  text(ctx, 'INVENTORY', 40, INVENTORY_Y + 34, '700 15px Georgia, serif', '#8d84a3');
  text(ctx, 'click an item, then click where it belongs', 40, INVENTORY_Y + 58, '13px Georgia, serif', '#5d5470');
  const slots = inventorySlots(state);
  for (const slot of slots) {
    const selected = state.selectedItem === slot.item;
    ctx.fillStyle = selected ? '#3a2f52' : '#241d3d';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassLight : '#3a3152';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (slot.item) {
      drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 36, 56);
      text(ctx, ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + slot.h - 12, '13px Georgia, serif', '#ffe9b0', 'center');
    } else {
      text(ctx, '—', slot.x + slot.w / 2, slot.y + 52, '18px Georgia, serif', '#3a3152', 'center');
    }
  }
  // Objectives on the right of the strip: the count, the next honest step,
  // and the dawn clock — three short lines, so they always fit the strip.
  const objs = objectives(state);
  const done = objs.filter((o) => o.done).length;
  const next = objs.find((o) => !o.done);
  text(ctx, `TASKS  ${done}/${objs.length}`, 1000, INVENTORY_Y + 34, '700 15px Georgia, serif', '#8d84a3');
  if (next) {
    text(ctx, `Next: ${next.text}`, 1000, INVENTORY_Y + 58, '13px Georgia, serif', '#c9bde0');
  } else {
    text(ctx, 'All tasks done — light the lamp!', 1000, INVENTORY_Y + 58, '13px Georgia, serif', '#7fae7a');
  }
  // Dawn clock.
  const mins = Math.max(0, state.minutesLeft);
  text(ctx, `DAWN IN ${mins} MIN`, 1000, INVENTORY_Y + 84, '700 13px Georgia, serif', mins <= 10 ? '#e08a7a' : '#8d84a3');
}

function drawHotspots(ctx, state, t) {
  const spots = hotspotsFor(state);
  for (const h of spots) {
    const active = state.hoverHotspot === h.id;
    drawHotspotRing(ctx, h.x, h.y, h.r, t, active);
    if (active) drawLabel(ctx, h.x, h.y - h.r - 16, h.label);
  }
}

function drawSceneName(ctx, state) {
  const names = {
    lantern: 'The Lamp Room',
    cottage: 'The Keeper\u2019s Cottage',
    beacon: 'The Gallery — the Great Lens',
  };
  text(ctx, names[state.scene], 40, 44, '700 20px Georgia, serif', 'rgba(255, 233, 176, 0.9)');
  text(ctx, 'The Lantern Keeper\u2019s Last Night', VIEW_W - 40, 44, '15px Georgia, serif', 'rgba(180, 170, 210, 0.75)', 'right');
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.title) {
    drawTitle(ctx, state, t);
    return;
  }
  if (state.won) {
    drawWin(ctx, state, t);
    return;
  }
  if (state.scene === SCENES.lantern) {
    drawRoomInterior(ctx, state, t);
  } else if (state.scene === SCENES.cottage) {
    drawCottage(ctx, state, t);
  } else {
    drawBeacon(ctx, state, t);
  }
  // Mira walks toward her target, then stands in the scene.
  drawMira(ctx, state.miraX, state.scene === SCENES.beacon ? 470 : 500, 1.0, {
    walking: state.walking,
    walkPhase: state.walkPhase,
  });
  drawHotspots(ctx, state, t);
  drawSceneName(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
}
