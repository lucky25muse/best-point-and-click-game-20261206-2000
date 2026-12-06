// The painted room: wall, moonlit window, hanging lamp, workbench, bookshelf and the tall clock,
// with Mara seated at the centre. Everything is drawn from primitives so the scene ships no art
// files; the same seed always paints the same frame.

import { PALETTE, ROOM, VIEW, HOTSPOTS } from './config.js';
import { roundRect, vertical, glow, woodGrain, dust, clockFace, character } from './art.js';

/** A small deterministic PRNG so book colours and motes never change between runs. */
function makeRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BOOK_COLORS = ['#7a3b33', '#4a5a3a', '#3d4a63', '#6a5330', '#5b3550', '#2f4a44'];

/** Build the drifting motes once per seed and re-use them. */
const moteCache = new Map();
function motesFor(seed) {
  if (moteCache.has(seed)) return moteCache.get(seed);
  const rnd = makeRandom(seed * 7919 + 13);
  const motes = [];
  for (let i = 0; i < 46; i += 1) {
    motes.push({ x: 220 + rnd() * 900, y: 120 + rnd() * 380, r: 0.8 + rnd() * 1.8, phase: rnd() * 6.28 });
  }
  moteCache.set(seed, motes);
  return motes;
}

function drawWall(ctx) {
  vertical(ctx, 0, ROOM.wallTop, VIEW.width, ROOM.wallBottom - ROOM.wallTop, PALETTE.wallHi, PALETTE.wallLo);
  // painted wallpaper stripes
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#d9b98a';
  ctx.lineWidth = 2;
  for (let x = 24; x < VIEW.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, ROOM.wallTop);
    ctx.lineTo(x, ROOM.wallBottom);
    ctx.stroke();
  }
  ctx.restore();
  // dado rail and floor
  vertical(ctx, 0, ROOM.wallBottom - 10, VIEW.width, 10, PALETTE.dado, '#241811');
  vertical(ctx, 0, ROOM.floorTop, VIEW.width, ROOM.floorBottom - ROOM.floorTop, PALETTE.floorHi, PALETTE.floorLo);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1;
  for (let y = ROOM.floorTop + 30; y < ROOM.floorBottom; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx) {
  const x = 150;
  const y = 116;
  const w = 210;
  const h = 214;
  ctx.save();
  // night sky
  vertical(ctx, x, y, w, h, '#101a30', '#182a44');
  // stars
  const rnd = makeRandom(99);
  for (let i = 0; i < 22; i += 1) {
    ctx.fillStyle = 'rgba(200,220,255,0.6)';
    ctx.beginPath();
    ctx.arc(x + rnd() * w, y + rnd() * h, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon
  glow(ctx, x + w * 0.66, y + h * 0.34, 60, 'rgba(200,222,255,0.5)', 'rgba(200,222,255,0)');
  ctx.fillStyle = '#e9f1ff';
  ctx.beginPath();
  ctx.arc(x + w * 0.66, y + h * 0.34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,200,235,0.5)';
  ctx.beginPath();
  ctx.arc(x + w * 0.6, y + h * 0.3, 5, 0, Math.PI * 2);
  ctx.arc(x + w * 0.72, y + h * 0.4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // muntins
  ctx.strokeStyle = '#2b1d13';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // sill
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(x - 10, y + h, w + 20, 12);
  ctx.restore();
}

function drawLamp(ctx) {
  const cx = 560;
  ctx.save();
  // cord
  ctx.strokeStyle = '#1a120c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, 96);
  ctx.stroke();
  // warm pool of light, drawn before the shade
  glow(ctx, cx, 210, 360, 'rgba(255,201,120,0.22)', 'rgba(255,201,120,0)');
  // shade
  ctx.fillStyle = '#2c1d12';
  ctx.beginPath();
  ctx.moveTo(cx - 46, 96);
  ctx.lineTo(cx + 46, 96);
  ctx.lineTo(cx + 30, 132);
  ctx.lineTo(cx - 30, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,210,140,0.9)';
  ctx.beginPath();
  ctx.ellipse(cx, 132, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, cx, 132, 44, 'rgba(255,224,160,0.9)', 'rgba(255,224,160,0)');
  ctx.restore();
}

function drawBench(ctx, state) {
  const x = 96;
  const y = 436;
  const w = 340;
  const h = 104;
  // top
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, w, 26, 5);
  ctx.fill();
  woodGrain(ctx, x, y, w, 26, 3);
  // legs
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 14, y + 26, 16, h - 26);
  ctx.fillRect(x + w - 30, y + 26, 16, h - 26);
  // clutter: gears
  ctx.save();
  ctx.translate(x + 70, y + 6);
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = '#caa25a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(i * 20, i * -4, 9 + i * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // a small work lamp
  glow(ctx, x + w - 60, y - 6, 40, 'rgba(255,214,150,0.5)', 'rgba(255,214,150,0)');
  // the pocket watch glint before it is taken
  if (!state.flags.gotWatch) {
    ctx.fillStyle = 'rgba(244,212,137,0.95)';
    ctx.beginPath();
    ctx.arc(x + 210, y + 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5322';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 210, y + 8, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  // key glint on the floor before it is taken
  if (!state.flags.gotKey) {
    ctx.fillStyle = 'rgba(244,212,137,0.9)';
    ctx.fillRect(x + 150, y + 62, 22, 5);
    ctx.beginPath();
    ctx.arc(x + 150, y + 64, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#7a5322';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawShelf(ctx, state) {
  const x = 690;
  const y = 150;
  const w = 292;
  const h = 300;
  // case
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#241812';
  roundRect(ctx, x + 12, y + 12, w - 24, h - 24, 4);
  ctx.fill();
  const rows = 4;
  const rowH = (h - 24) / rows;
  const rnd = makeRandom(7);
  for (let r = 0; r < rows; r += 1) {
    const sy = y + 12 + r * rowH + rowH - 14;
    // shelf plank
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x + 12, sy, w - 24, 6);
    // books on this row
    let bx = x + 26;
    const count = 5 + Math.floor(rnd() * 4);
    for (let b = 0; b < count && bx < x + w - 40; b += 1) {
      const bw = 12 + rnd() * 10;
      const bh = rowH - 22 - rnd() * 14;
      ctx.fillStyle = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
      ctx.fillRect(bx, sy - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,220,160,0.16)';
      ctx.fillRect(bx + 2, sy - bh + 4, 2, bh - 8);
      bx += bw + 4;
    }
  }
  // the diary: a ribboned book on the second shelf, with a soft pull of light
  glow(ctx, x + 150, y + 118, 44, 'rgba(255,214,150,0.35)', 'rgba(255,214,150,0)');
  ctx.fillStyle = '#8a2f2b';
  ctx.fillRect(x + 120, y + 96, 56, 34);
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(x + 124, y + 100, 48, 26);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 170, y + 96);
  ctx.lineTo(x + 176, y + 132);
  ctx.stroke();
}

function drawGrandClock(ctx, state) {
  const x = 1032;
  const y = 118;
  const w = 176;
  const h = 402;
  // case
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 6);
  ctx.fill();
  woodGrain(ctx, x + 10, y + 10, w - 20, h - 20, 14);
  // face
  const minutes = state.flags.handsSet ? 10 : 705; // 11:45 until wound
  clockFace(ctx, x + w / 2, y + 96, 58, minutes, state.flags.handsSet);
  // glass shine
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 96, 58, -2.4, -1.6);
  ctx.stroke();
  // pendulum window
  ctx.fillStyle = '#1a110b';
  roundRect(ctx, x + 30, y + 180, w - 60, 180, 6);
  ctx.fill();
  const swing = Math.sin(state.t * 2.2) * 0.22;
  ctx.save();
  ctx.translate(x + w / 2, y + 180);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 150);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 150, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A pulsing marker and label over a hotspot, brighter while hovered or aimed at with an item. */
function drawHotspot(ctx, hot, hovered, t) {
  const cx = hot.rect.x + hot.rect.w / 2;
  const cy = hot.rect.y + hot.rect.h * 0.32;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  const r = 13 + pulse * 3;
  ctx.save();
  ctx.globalAlpha = hovered ? 1 : 0.82;
  glow(ctx, cx, cy, 34, `rgba(255,214,150,${0.28 + pulse * 0.18})`, 'rgba(255,214,150,0)');
  ctx.strokeStyle = hovered ? '#ffe6b0' : 'rgba(255,220,160,0.85)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe6b0';
  ctx.fill();
  // label chip
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  const text = hot.label;
  const tw = ctx.measureText(text).width;
  const padX = 9;
  const chipW = tw + padX * 2;
  const chipX = cx - chipW / 2;
  const chipY = cy + r + 8;
  ctx.fillStyle = hovered ? 'rgba(30,20,14,0.92)' : 'rgba(30,20,14,0.6)';
  roundRect(ctx, chipX, chipY, chipW, 22, 6);
  ctx.fill();
  ctx.fillStyle = hovered ? '#ffe6b0' : '#d9c6a4';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, chipX + padX, chipY + 12);
  ctx.restore();
}

/** Draw the whole room for the current state. */
export function drawScene(ctx, state) {
  drawWall(ctx);
  drawWindow(ctx);
  drawLamp(ctx);
  drawGrandClock(ctx, state);
  drawShelf(ctx, state);
  drawBench(ctx, state);
  character(ctx, 560, 330, 1.12);
  dust(ctx, motesFor(state.seed), state.t);
  // hotspots only in play (not on the title card or the ending)
  if (state.view === 'play') {
    for (const hot of HOTSPOTS) {
      const hovered = state.hover === hot.id;
      drawHotspot(ctx, hot, hovered, state.t);
    }
  }
}
