// The interface over the scene: the dialogue panel, the inventory strip, and the title and ending
// cards. Kept apart from the room art so each file has one clear job.

import { PALETTE, VIEW, ITEMS } from './config.js';
import { roundRect, itemIcon } from './art.js';
import { itemDef, maraLines } from './state.js';

export const DIALOGUE = { x: 40, y: 556, w: 1200, h: 80 };
export const INVENTORY = { x: 40, y: 648, w: 1200, h: 60 };
export const SLOT = { size: 52 };

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The speaker name and the current line, on a warm parchment panel. */
export function drawDialogue(ctx, state) {
  const { x, y, w, h } = DIALOGUE;
  ctx.save();
  ctx.fillStyle = 'rgba(20,13,9,0.86)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,180,90,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  // speaker tag
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, x + 22, y + 30);
  // the line, wrapped to two rows
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '400 18px "Segoe UI", Georgia, serif';
  const lines = wrap(ctx, state.line, w - 44).slice(0, 2);
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], x + 22, y + 56 + i * 22);
  }
  ctx.restore();
}

/** The satchel: one chip per item, the held one ringed in brass. */
export function drawInventory(ctx, state) {
  const { x, y, w, h } = INVENTORY;
  ctx.save();
  ctx.fillStyle = 'rgba(20,13,9,0.72)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,180,90,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', x + 16, y + h / 2);
  const startX = x + 92;
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(185,169,140,0.6)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('empty — pick up what the light falls on', startX, y + h / 2);
  }
  for (let i = 0; i < state.inventory.length; i += 1) {
    const id = state.inventory[i];
    const cx = startX + i * (SLOT.size + 14);
    const boxX = cx;
    const boxY = y + (h - SLOT.size) / 2;
    const heldNow = state.selected === id;
    ctx.fillStyle = heldNow ? 'rgba(232,180,90,0.22)' : 'rgba(60,42,28,0.8)';
    roundRect(ctx, boxX, boxY, SLOT.size, SLOT.size, 8);
    ctx.fill();
    ctx.strokeStyle = heldNow ? PALETTE.brassHi : 'rgba(232,180,90,0.4)';
    ctx.lineWidth = heldNow ? 3 : 1.5;
    roundRect(ctx, boxX, boxY, SLOT.size, SLOT.size, 8);
    ctx.stroke();
    itemIcon(ctx, itemDef(id).icon, boxX + SLOT.size / 2, boxY + SLOT.size / 2 - 4, SLOT.size * 0.62);
    ctx.fillStyle = heldNow ? PALETTE.ink : PALETTE.inkDim;
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(itemDef(id).name, boxX + SLOT.size / 2, boxY + SLOT.size - 7);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

/** A title card over a dimmed scene. */
export function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,5,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d489';
  ctx.font = '700 64px Georgia, "Times New Roman", serif';
  ctx.fillText('The Clockmaker’s Confession', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('a point-and-click mystery in one lamplit room', VIEW.width / 2, 296);
  ctx.fillStyle = 'rgba(240,228,207,0.9)';
  ctx.font = '500 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Click to begin', VIEW.width / 2, 420);
  // a soft underline glow
  ctx.strokeStyle = 'rgba(232,180,90,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW.width / 2 - 90, 440);
  ctx.lineTo(VIEW.width / 2 + 90, 440);
  ctx.stroke();
  ctx.restore();
}

/** The closing card once the watch has chimed. */
export function drawEnding(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,5,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d489';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('The watch remembers her.', VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText('A sealed letter slides from the bench — addressed, at last, to someone who stayed.', VIEW.width / 2, 306);
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('— THE END —', VIEW.width / 2, 400);
  ctx.restore();
}

/** Draw the interface for the current view. */
export function drawHUD(ctx, state) {
  if (state.view === 'title') {
    drawTitle(ctx, state);
    return;
  }
  if (state.view === 'ending') {
    drawEnding(ctx, state);
    return;
  }
  // play: the NPC line, then the satchel
  if (!state.line) state.line = maraLines(state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.selected) {
    ctx.save();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Holding: ${itemDef(state.selected).name} — click a spot to use it`, VIEW.width - 52, 544);
    ctx.restore();
  }
}

export { ITEMS };
