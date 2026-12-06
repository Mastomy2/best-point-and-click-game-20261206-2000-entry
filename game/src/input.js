// The Lantern Keeper's Last Night — input.
// One job: turn pointer events into game actions. The whole game is played
// with the mouse (keyboard: M mute, R restart, Esc close dialogue), and
// every click goes through here so the other modules never touch the DOM.

import { INVENTORY_H, INVENTORY_Y, VIEW_H, VIEW_W } from './config.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

// Inventory slots: five boxes in a row at the bottom of the screen.
export function inventorySlots(state) {
  const slots = [];
  const w = 92;
  const gap = 14;
  const total = 5 * w + 4 * gap;
  const x0 = (VIEW_W - total) / 2;
  for (let i = 0; i < 5; i++) {
    slots.push({ x: x0 + i * (w + gap), y: INVENTORY_Y + 14, w, h: INVENTORY_H - 28, item: state.inventory[i] || null });
  }
  return slots;
}

export function inventorySlotAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

// The title screen's Begin button, and the win screen's Play Again button.
export function titleButton() {
  return { x: 490, y: 600, w: 300, h: 64 };
}

export function winButton() {
  return { x: 490, y: 640, w: 300, h: 64 };
}

export function pointInBox(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

// Small canvas icons for the inventory, drawn with shapes so no image
// files are needed. Each one reads at a glance in the strip.
export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-8, -8, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 1);
    ctx.lineTo(24, 24);
    ctx.moveTo(16, 16);
    ctx.lineTo(24, 8);
    ctx.moveTo(21, 21);
    ctx.lineTo(28, 14);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(-18, 20);
    ctx.lineTo(-18, -6);
    ctx.quadraticCurveTo(-18, -18, -4, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(20, -30);
    ctx.lineTo(20, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-22, -2, 8, 8);
    ctx.fillStyle = '#f2cd7a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 12);
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f4e6c2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-20, 22);
    ctx.quadraticCurveTo(0, -28, 20, -20);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(20, -22, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a34a52';
    ctx.fillRect(-20, -16, 40, 32);
    ctx.fillStyle = '#f4e6c2';
    ctx.fillRect(-20, -16, 40, 7);
    ctx.strokeStyle = '#f4e6c2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 22);
    ctx.lineTo(-12, 2);
    ctx.moveTo(0, 24);
    ctx.lineTo(0, 4);
    ctx.moveTo(12, 22);
    ctx.lineTo(12, 2);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(-12, 0, 3, 0, Math.PI * 2);
    ctx.arc(0, 2, 3, 0, Math.PI * 2);
    ctx.arc(12, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#7fa3c9';
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.quadraticCurveTo(0, -26, 22, -14);
    ctx.lineTo(18, 18);
    ctx.quadraticCurveTo(0, 26, -18, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f4e6c2';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(-16, -10, 32, 24);
    ctx.setLineDash([]);
  }
  ctx.restore();
}
