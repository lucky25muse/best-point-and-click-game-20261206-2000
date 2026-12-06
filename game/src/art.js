// Low-level drawing helpers: shapes, textures and small objects reused across the scene.
// Everything is vector-drawn on the canvas, so the game ships no image or font files.

import { PALETTE } from './config.js';

/** A rounded rectangle path, filled or stroked by the caller. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Fill a vertical gradient between two colours inside a rectangle. */
export function vertical(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial glow centred at (cx, cy). */
export function glow(ctx, cx, cy, radius, inner, outer) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Horizontal wood-grain strokes, so panels read as planks rather than flat colour. */
export function woodGrain(ctx, x, y, w, h, rows) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < rows; i += 1) {
    const yy = y + (h / rows) * i;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.bezierCurveTo(x + w * 0.3, yy - 2, x + w * 0.6, yy + 2, x + w, yy);
    ctx.stroke();
  }
  ctx.restore();
}

/** A darkening vignette at the frame's edges to focus the lamp-lit middle. */
export function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Drifting dust motes in the lamplight. `t` is seconds; deterministic for a fixed seed. */
export function dust(ctx, motes, t) {
  ctx.save();
  for (const m of motes) {
    const x = m.x + Math.sin((t * 0.25) + m.phase) * 14;
    const y = m.y - ((t * 6 + m.phase * 20) % 120);
    const a = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.8 + m.phase));
    ctx.fillStyle = `rgba(255,214,150,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A clock face with hands: `minutes` after midnight sets the hand angles. */
export function clockFace(ctx, cx, cy, r, minutes, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = lit ? '#f3e6c4' : '#d9c9a3';
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.06);
  ctx.strokeStyle = PALETTE.brass;
  ctx.stroke();
  // hour ticks
  ctx.strokeStyle = 'rgba(40,28,18,0.7)';
  ctx.lineWidth = Math.max(1, r * 0.03);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = r * 0.82;
    const r2 = r * 0.92;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
    ctx.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2);
    ctx.stroke();
  }
  const minuteAngle = (minutes % 60) / 60 * Math.PI * 2;
  const hourAngle = ((minutes / 60) % 12) / 12 * Math.PI * 2;
  ctx.strokeStyle = '#2a1d12';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, r * 0.07);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourAngle) * r * 0.5, cy - Math.cos(hourAngle) * r * 0.5);
  ctx.stroke();
  ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minuteAngle) * r * 0.78, cy - Math.cos(minuteAngle) * r * 0.78);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2, r * 0.06), 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.restore();
}

/** A seated clockmaker: a dark silhouette with a warm rim light so it reads by shape alone. */
export function character(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // chair back
  ctx.fillStyle = '#2b1d13';
  roundRect(ctx, -46, -20, 92, 150, 12);
  ctx.fill();
  // torso / coat
  ctx.fillStyle = '#1d140e';
  ctx.beginPath();
  ctx.moveTo(-42, 40);
  ctx.quadraticCurveTo(-52, 120, -40, 190);
  ctx.lineTo(40, 190);
  ctx.quadraticCurveTo(52, 120, 42, 40);
  ctx.quadraticCurveTo(0, 18, -42, 40);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(0, 6, 30, 0, Math.PI * 2);
  ctx.fill();
  // warm rim light down the right edge of the silhouette
  const rim = ctx.createLinearGradient(20, -30, 60, 170);
  rim.addColorStop(0, 'rgba(255,196,120,0.55)');
  rim.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(6, 6, 30, -Math.PI * 0.55, Math.PI * 0.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, 46);
  ctx.quadraticCurveTo(50, 120, 40, 190);
  ctx.stroke();
  // a faint face highlight so the head is not a flat disc
  ctx.fillStyle = 'rgba(255,206,150,0.12)';
  ctx.beginPath();
  ctx.arc(-6, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one inventory object's icon centred in a box. */
export function itemIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = PALETTE.brassHi;
  ctx.fillStyle = PALETTE.brass;
  if (kind === 'key') {
    ctx.beginPath();
    ctx.arc(-s * 0.35, 0, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, 0);
    ctx.lineTo(s * 0.55, 0);
    ctx.moveTo(s * 0.45, 0);
    ctx.lineTo(s * 0.45, s * 0.28);
    ctx.moveTo(s * 0.28, 0);
    ctx.lineTo(s * 0.28, s * 0.22);
    ctx.stroke();
  } else if (kind === 'watch') {
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5322';
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, s * 0.05);
    ctx.lineTo(0, -s * 0.22);
    ctx.moveTo(0, s * 0.05);
    ctx.lineTo(s * 0.16, s * 0.1);
    ctx.strokeStyle = '#2a1d12';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -s * 0.5, s * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.brassHi;
    ctx.fill();
  } else {
    // sealed letter
    ctx.beginPath();
    ctx.rect(-s * 0.45, -s * 0.32, s * 0.9, s * 0.64);
    ctx.fillStyle = '#e9dcc0';
    ctx.fill();
    ctx.strokeStyle = '#b9a077';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.45, -s * 0.32);
    ctx.lineTo(0, s * 0.02);
    ctx.lineTo(s * 0.45, -s * 0.32);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, s * 0.02, s * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#a83f3a';
    ctx.fill();
  }
  ctx.restore();
}
