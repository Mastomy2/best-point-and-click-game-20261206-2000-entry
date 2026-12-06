// The Lantern Keeper's Last Night — the painter.
// One job: draw the painted world on the canvas. Every scene is drawn from
// code (gradients, shapes, light), so the game ships no image files and
// still looks like a painted storybook: a night sea, a cliff, a lighthouse,
// a warm cottage, and the keeper herself.

import { PALETTE, SCENE_H, VIEW_W } from './config.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  return [0, 1, 2].map((i) => Math.round(lerp(c1[i], c2[i], t)));
}

function hex(h) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function css(rgb) {
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

// Dawn progress 0 (deep night) to 1 (first light). The sky, sea and stars
// all answer to it, so the whole painting warms as the deadline nears.
export function skyColors(dawn) {
  const top = mix(hex(PALETTE.nightSkyTop), hex(PALETTE.dawnSkyTop), dawn);
  const mid = mix(hex(PALETTE.nightSkyMid), hex(PALETTE.dawnSkyMid), dawn);
  const low = mix(hex(PALETTE.nightSkyLow), hex(PALETTE.dawnSkyLow), dawn);
  return { top: css(top), mid: css(mid), low: css(low) };
}

export function drawSky(ctx, dawn, stars) {
  const c = skyColors(dawn);
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, c.top);
  g.addColorStop(0.55, c.mid);
  g.addColorStop(1, c.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  // Stars fade as dawn comes.
  for (const s of stars) {
    const a = Math.max(0, (1 - dawn * 1.6) * s.a * (0.7 + 0.3 * Math.sin(s.tw)));
    if (a <= 0.02) continue;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff8dd';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low over the water.
  const mx = 1050;
  const my = 110;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
  mg.addColorStop(0, 'rgba(255,244,200,0.85)');
  mg.addColorStop(0.25, 'rgba(255,244,200,0.28)');
  mg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(mx - 95, my - 95, 190, 190);
  ctx.fillStyle = '#fdf3c8';
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,180,140,0.5)';
  ctx.beginPath();
  ctx.arc(mx - 10, my - 6, 7, 0, Math.PI * 2);
  ctx.arc(mx + 12, my + 10, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSea(ctx, t, dawn) {
  const top = mix(hex(PALETTE.seaDark), hex('#274b73'), dawn * 0.7);
  const bot = mix(hex(PALETTE.seaLight), hex('#7d90b8'), dawn * 0.7);
  const g = ctx.createLinearGradient(0, 400, 0, SCENE_H);
  g.addColorStop(0, css(top));
  g.addColorStop(1, css(bot));
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, VIEW_W, SCENE_H - 400);
  // Slow moon-road shimmer on the water.
  ctx.fillStyle = 'rgba(255, 240, 190, 0.10)';
  for (let i = 0; i < 7; i++) {
    const y = 420 + i * 18;
    const w = 60 + i * 26 + Math.sin(t * 0.7 + i) * 14;
    ctx.fillRect(1050 - w / 2, y, w, 5);
  }
  // Wave lines drifting left.
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 425 + i * 15;
    const off = (t * 22 + i * 137) % 260;
    ctx.beginPath();
    for (let x = -20; x < VIEW_W + 20; x += 20) {
      const yy = y + Math.sin((x + off) * 0.02 + i) * 3;
      if (x === -20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function drawCliff(ctx, dawn) {
  const base = mix(hex(PALETTE.cliff), hex('#6e5570'), dawn * 0.6);
  const edge = mix(hex(PALETTE.cliffEdge), hex('#a8897a'), dawn * 0.6);
  ctx.fillStyle = css(base);
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  ctx.lineTo(0, 470);
  ctx.bezierCurveTo(180, 430, 300, 500, 430, 480);
  ctx.bezierCurveTo(560, 462, 640, 520, 760, 500);
  ctx.lineTo(760, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Grassy cliff edge catching the light.
  ctx.strokeStyle = css(edge);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.bezierCurveTo(180, 430, 300, 500, 430, 480);
  ctx.bezierCurveTo(560, 462, 640, 520, 760, 500);
  ctx.stroke();
  // A few stubborn cliff flowers.
  ctx.fillStyle = '#c98bb0';
  for (const [x, y] of [[120, 462], [210, 452], [330, 488], [520, 478], [660, 500]]) {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The lighthouse tower, drawn once and reused by the lantern and beacon
// scenes. `lit` decides whether its lamp room burns.
export function drawLighthouse(ctx, x, baseY, h, lit, dawn, t) {
  const top = baseY - h;
  // Tower: pale stone with warm windows.
  const g = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
  g.addColorStop(0, '#7d7390');
  g.addColorStop(0.5, '#cfc6dd');
  g.addColorStop(1, '#6a5f80');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY);
  ctx.lineTo(x - 34, top + 70);
  ctx.lineTo(x + 34, top + 70);
  ctx.lineTo(x + 52, baseY);
  ctx.closePath();
  ctx.fill();
  // Red bands, the way sailors remember her.
  ctx.fillStyle = '#a34a52';
  ctx.fillRect(x - 46, baseY - h * 0.42, 92, 22);
  ctx.fillRect(x - 40, baseY - h * 0.72, 80, 22);
  // Little windows, one lit where Mira keeps her kettle.
  for (let i = 0; i < 3; i++) {
    const wy = baseY - h * (0.2 + i * 0.22);
    ctx.fillStyle = i === 1 ? '#ffd97a' : '#2c2440';
    ctx.beginPath();
    ctx.arc(x, wy, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(x - 58, top + 46, 116, 10);
  ctx.fillStyle = '#3a3152';
  ctx.fillRect(x - 40, top, 80, 48);
  if (lit) {
    const flick = 0.85 + Math.sin(t * 6) * 0.06 + Math.sin(t * 13) * 0.04;
    const glow = ctx.createRadialGradient(x, top + 24, 4, x, top + 24, 190 * flick);
    glow.addColorStop(0, 'rgba(255, 243, 196, 0.95)');
    glow.addColorStop(0.35, 'rgba(255, 217, 122, 0.45)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 200, top - 170, 400, 380);
    // The beam, sweeping the sea.
    const ang = Math.sin(t * 0.25) * 0.5;
    ctx.save();
    ctx.translate(x, top + 24);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 520, 0);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.5)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(520, -70);
    ctx.lineTo(520, 70);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.lampCore;
    ctx.beginPath();
    ctx.arc(x, top + 24, 17, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a4266';
    ctx.beginPath();
    ctx.arc(x, top + 24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c2440';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Roof cap.
  ctx.fillStyle = '#a34a52';
  ctx.beginPath();
  ctx.moveTo(x - 46, top);
  ctx.lineTo(x, top - 34);
  ctx.lineTo(x + 46, top);
  ctx.closePath();
  ctx.fill();
}

// Mira, the keeper: oilskin coat, brass lantern in hand, hair tied back.
// She is drawn standing, facing the player, so the screenshots always show
// a character in the painted scene.
export function drawMira(ctx, x, y, scale, opts = {}) {
  const s = scale;
  const walking = opts.walking ? Math.sin(opts.walkPhase || 0) * 4 * s : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Boots and legs.
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(-14 + walking, -34, 11, 34);
  ctx.fillRect(3 - walking, -34, 11, 34);
  // Oilskin coat, deep teal with brass buttons.
  ctx.fillStyle = '#1f5f5b';
  ctx.beginPath();
  ctx.moveTo(-26, -92);
  ctx.quadraticCurveTo(0, -102, 26, -92);
  ctx.lineTo(32, -30);
  ctx.lineTo(-32, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -82 + i * 16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms: one holds the lantern out to the side.
  ctx.strokeStyle = '#1f5f5b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -84);
  ctx.lineTo(-38, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -84);
  ctx.lineTo(46, -62);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c1e';
  ctx.beginPath();
  ctx.arc(0, -116, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-17, -116, 8, 26);
  ctx.fillRect(9, -116, 8, 26);
  // Eyes, looking at the player.
  ctx.fillStyle = '#1d1830';
  ctx.beginPath();
  ctx.arc(-6, -110, 2, 0, Math.PI * 2);
  ctx.arc(6, -110, 2, 0, Math.PI * 2);
  ctx.fill();
  // Her hand lantern, glowing warm.
  const lg = ctx.createRadialGradient(52, -52, 2, 52, -52, 26);
  lg.addColorStop(0, 'rgba(255, 243, 196, 0.95)');
  lg.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(52, -52, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2440';
  ctx.fillRect(46, -66, 12, 26);
  ctx.fillStyle = PALETTE.lampCore;
  ctx.fillRect(48, -62, 8, 18);
  ctx.restore();
}

// Brine, the lighthouse cat: grey, unimpressed, always in the warmest spot.
export function drawCat(ctx, x, y, scale, tailPhase) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#6a6a80';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-34, -14, -30, -28 + Math.sin(tailPhase) * 5);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = '#8d8da3';
  ctx.beginPath();
  ctx.ellipse(0, -12, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with ears.
  ctx.beginPath();
  ctx.arc(22, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -34);
  ctx.lineTo(15, -46);
  ctx.lineTo(21, -36);
  ctx.closePath();
  ctx.moveTo(24, -36);
  ctx.lineTo(29, -46);
  ctx.lineTo(33, -34);
  ctx.closePath();
  ctx.fill();
  // Closed, content eyes.
  ctx.strokeStyle = '#2c2440';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(18, -27, 3, Math.PI, 0);
  ctx.arc(26, -27, 3, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

// A soft pulsing ring that says "click me" without saying a word.
export function drawHotspotRing(ctx, x, y, r, t, active) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  ctx.save();
  ctx.globalAlpha = active ? 0.9 : 0.45 + pulse * 0.3;
  ctx.strokeStyle = PALETTE.hotspotGlow;
  ctx.lineWidth = active ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.arc(x, y, r + (active ? 4 : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (active) {
    ctx.fillStyle = 'rgba(255, 217, 122, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawLabel(ctx, x, y, text) {
  ctx.save();
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(text).width + 18;
  const bx = Math.max(8, Math.min(VIEW_W - w - 8, x - w / 2));
  ctx.fillStyle = 'rgba(12, 10, 30, 0.85)';
  ctx.beginPath();
  ctx.roundRect(bx, y - 13, w, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, y + 1);
  ctx.restore();
}
