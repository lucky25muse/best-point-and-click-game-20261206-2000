// Pointer input: map the browser's click to logical canvas coordinates, hit-test the hotspots and
// the satchel, and drive small cursor and hover feedback so the scene answers at once.

import { VIEW, HOTSPOTS } from './config.js';
import { INVENTORY, SLOT } from './ui.js';
import { clickHotspot, selectItem } from './state.js';

function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  return { x, y };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** The hotspot under a point, or null. */
function hotspotAt(state, x, y) {
  if (state.view !== 'play') return null;
  for (const hot of HOTSPOTS) {
    if (inside(hot.rect, x, y)) return hot;
  }
  return null;
}

/** The inventory item index under a point, or -1. */
function itemAt(state, x, y) {
  if (state.view !== 'play') return -1;
  const startX = INVENTORY.x + 92;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const boxX = startX + i * (SLOT.size + 14);
    const boxY = INVENTORY.y + (INVENTORY.h - SLOT.size) / 2;
    if (inside({ x: boxX, y: boxY, w: SLOT.size, h: SLOT.size }, x, y)) return i;
  }
  return -1;
}

/**
 * Attach pointer handling. `redraw` is called after any state change so the frame updates even
 * when the render loop is otherwise idle.
 */
export function createInput(canvas, state, redraw) {
  function updateHover(event) {
    const { x, y } = toLogical(canvas, event);
    const hot = hotspotAt(state, x, y);
    const item = itemAt(state, x, y);
    state.hover = hot ? hot.id : null;
    canvas.style.cursor = hot || item >= 0 ? 'pointer' : 'default';
  }

  function onClick(event) {
    const { x, y } = toLogical(canvas, event);
    if (state.view === 'title') {
      state.view = 'play';
      state.line = '';
      redraw();
      return;
    }
    if (state.view === 'ending') return;
    const item = itemAt(state, x, y);
    if (item >= 0) {
      selectItem(state, state.inventory[item]);
      redraw();
      return;
    }
    const hot = hotspotAt(state, x, y);
    if (hot) {
      state.line = clickHotspot(state, hot.id);
      if (state.flags.handsSet) state.view = 'ending';
      redraw();
    }
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', onClick);
}
