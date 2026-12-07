/* scene.js — the painted room. Everything is drawn on the canvas: the
 * dusk sea in the window, the brass lamp, the sea-chest, the keeper.
 * One focal point (the lamp), one readable silhouette (Bram), warm light
 * against cold dusk. t is seconds, for the beam, rain and flame. */

import { keeperHotspotRect } from './puzzle.js';

const W = 1280;
const H = 720;
const FLOOR_Y = 564;

export function drawScene(ctx, puzzle, keeper, t, hoverId) {
  paintWall(ctx, t);
  paintWindow(ctx, puzzle, t);
  paintWallDressing(ctx, t);
  paintFloor(ctx);
  paintRug(ctx);
  paintCat(ctx, t);
  paintShelf(ctx);
  paintKeyHook(ctx, puzzle);
  paintTableLamp(ctx, puzzle, t);
  paintChest(ctx, puzzle, t);
  paintKeeper(ctx, keeper.x, keeper.phase, keeper.facing, t);
  paintHotspotGlints(ctx, puzzle, keeper, t, hoverId);
  if (puzzle.lampLit) paintLampGlow(ctx, t);
  paintTopBar(ctx, puzzle);
}

/* ---------- the room ---------- */

function paintWall(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, '#7a5a38');
  g.addColorStop(0.55, '#8a6a45');
  g.addColorStop(1, '#6b4e31');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 522);
  // plaster texture: soft darker strokes
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.10)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const y = 30 + ((i * 67) % 470);
    ctx.beginPath();
    ctx.moveTo((i * 173) % 1280, y);
    ctx.bezierCurveTo(300 + (i * 61) % 500, y + 8, 700, y - 6, 1280, y + 4);
    ctx.stroke();
  }
  // ceiling beam
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 0, W, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 26, W, 4);
  // wainscot line
  ctx.fillStyle = '#54371f';
  ctx.fillRect(0, 500, W, 22);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.12)';
  ctx.fillRect(0, 500, W, 2);
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 522, 0, 578);
  g.addColorStop(0, '#6b4526');
  g.addColorStop(1, '#4a2d17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 522, W, 56);
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 522);
    ctx.lineTo(x - 18, 578);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 550);
  ctx.lineTo(W, 550);
  ctx.stroke();
}

function paintRug(ctx) {
  ctx.save();
  ctx.translate(640, 552);
  ctx.scale(1, 0.32);
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.arc(0, 0, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 225, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#a8874f';
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ---------- the window and the sea ---------- */

function paintWindow(ctx, puzzle, t) {
  const x = 92;
  const y = 62;
  const w = 306;
  const h = 396;
  ctx.save();
  // arch clip
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  // dusk sky
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#141a38');
  sky.addColorStop(0.45, '#3a2a55');
  sky.addColorStop(0.72, '#8a4432');
  sky.addColorStop(0.86, '#d97a2e');
  sky.addColorStop(1, '#2a3a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // stars
  ctx.fillStyle = 'rgba(255, 255, 230, 0.85)';
  for (let i = 0; i < 22; i++) {
    const sx = x + ((i * 97) % w);
    const sy = y + 8 + ((i * 53) % 120);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // low sun glow
  const sun = ctx.createRadialGradient(x + w * 0.62, y + 300, 4, x + w * 0.62, y + 300, 120);
  sun.addColorStop(0, 'rgba(255, 190, 90, 0.9)');
  sun.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(x, y + 170, w, 180);
  // sea
  const sea = ctx.createLinearGradient(0, y + 300, 0, y + h);
  sea.addColorStop(0, '#c96a2e');
  sea.addColorStop(0.25, '#4a3a55');
  sea.addColorStop(1, '#16223e');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + 300, w, h - 300);
  // wave lines
  ctx.strokeStyle = 'rgba(230, 180, 120, 0.35)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const wy = y + 318 + r * 18;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 14) {
      const yy = wy + Math.sin(wx * 0.05 + t * 1.4 + r * 2) * 2.5;
      if (wx === x) ctx.moveTo(wx, yy);
      else ctx.lineTo(wx, yy);
    }
    ctx.stroke();
  }
  // distant lighthouse on its rock, beam sweeping
  const lx = x + 52;
  const ly = y + 300;
  ctx.fillStyle = '#0e1226';
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly);
  ctx.lineTo(lx - 14, ly - 16);
  ctx.lineTo(lx + 14, ly - 16);
  ctx.lineTo(lx + 26, ly);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(lx - 7, ly - 62, 14, 46);
  ctx.fillStyle = '#0e1226';
  ctx.fillRect(lx - 9, ly - 70, 18, 9);
  const beamAngle = -0.5 + 0.55 * Math.sin(t * 0.45);
  ctx.save();
  ctx.translate(lx, ly - 66);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -190, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-190, -26);
  ctx.lineTo(-190, 26);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // fishing boats, lanterns on the water
  drawBoat(ctx, x + 190 + Math.sin(t * 0.25) * 8, y + 338, 1, t);
  drawBoat(ctx, x + 268 - Math.sin(t * 0.2 + 1) * 6, y + 368, 0.7, t + 2);
  // rain
  ctx.strokeStyle = 'rgba(200, 215, 255, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 137 + t * 260) % (w + 40)) - 20;
    const ry = y + ((i * 89 + t * 520) % (h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 20);
    ctx.stroke();
  }
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 14);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 240);
  ctx.lineTo(x + w, y + 240);
  ctx.stroke();
  // sill
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(x - 12, y + h, w + 24, 14);
}

function drawBoat(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.1) * 1.5);
  ctx.scale(s, s);
  ctx.fillStyle = '#0d1020';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(14, 9);
  ctx.lineTo(-14, 9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0d1020';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -22);
  ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.arc(0, -6, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ---------- furniture ---------- */

/* ---------- wall dressing: the room must feel lived in ---------- */

function paintWallDressing(ctx, t) {
  // framed nautical chart, centre wall
  ctx.save();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(468, 88, 196, 142);
  ctx.fillStyle = '#e8d9ac';
  ctx.fillRect(476, 96, 180, 126);
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(486, 200);
  ctx.bezierCurveTo(540, 150, 580, 180, 620, 130);
  ctx.bezierCurveTo(640, 110, 650, 150, 646, 210);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(486, 130);
  ctx.bezierCurveTo(540, 170, 600, 140, 646, 170);
  ctx.stroke();
  // compass rose
  ctx.strokeStyle = '#8a2e2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(566, 138);
  ctx.lineTo(566, 178);
  ctx.moveTo(546, 158);
  ctx.lineTo(586, 158);
  ctx.stroke();
  ctx.fillStyle = '#8a2e2e';
  ctx.beginPath();
  ctx.arc(566, 158, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE POINT', 566, 214);
  ctx.restore();

  // ship's wheel, right of the chart
  ctx.save();
  ctx.translate(736, 150);
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // hanging lantern, warm and swaying by the hook
  ctx.save();
  const sway = Math.sin(t * 0.7) * 0.03;
  ctx.translate(1062, 190);
  ctx.rotate(sway);
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, -34);
  ctx.stroke();
  const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  lg.addColorStop(0, 'rgba(255, 200, 110, 0.5)');
  lg.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1f12';
  ctx.beginPath();
  ctx.moveTo(-13, -30);
  ctx.lineTo(13, -30);
  ctx.lineTo(17, 22);
  ctx.lineTo(-17, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 205, 110, 0.9)';
  ctx.fillRect(-10, -22, 20, 38);
  ctx.fillStyle = '#2e1f12';
  ctx.fillRect(-14, 22, 28, 5);
  ctx.fillRect(-11, -36, 22, 7);
  ctx.restore();
}

/** Miri the cat, asleep on the rug. She wakes when the lamp is lit. */
function paintCat(ctx, t) {
  const x = 830;
  const y = 548;
  ctx.save();
  ctx.translate(x, y);
  // curled body
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // head tucked on paws
  ctx.beginPath();
  ctx.arc(-26, -4, 12, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(-34, -12);
  ctx.lineTo(-30, -22);
  ctx.lineTo(-25, -13);
  ctx.closePath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(-18, -23);
  ctx.lineTo(-14, -13);
  ctx.closePath();
  ctx.fill();
  // tail curled round
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(18, 2, 14, -0.6, 1.8);
  ctx.stroke();
  // breathing
  const br = 1 + 0.04 * Math.sin(t * 1.2);
  ctx.scale(br, 1);
  ctx.fillStyle = '#4a3828';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintShelf(ctx) {
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(1010, 148, 196, 12);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1024, 160, 8, 22);
  ctx.fillRect(1180, 160, 8, 22);
  // a book and a mug, for the room to feel lived in
  ctx.fillStyle = '#5e2f2f';
  ctx.fillRect(1040, 118, 34, 30);
  ctx.fillStyle = '#7a3a3a';
  ctx.fillRect(1040, 118, 34, 7);
  ctx.fillStyle = '#2e4a5e';
  ctx.beginPath();
  ctx.arc(1112, 132, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1122, 124, 10, 12);
  // a coiled rope
  ctx.strokeStyle = '#a8874f';
  ctx.lineWidth = 4;
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    ctx.arc(1168, 138, 8 + r * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintKeyHook(ctx, puzzle) {
  const hx = 1156;
  const hy = 268;
  ctx.fillStyle = '#2e1f12';
  ctx.beginPath();
  ctx.arc(hx, hy - 22, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx, hy - 22);
  ctx.lineTo(hx, hy - 6);
  ctx.stroke();
  if (!puzzle.keyTaken) {
    ctx.save();
    ctx.translate(hx, hy + 6);
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(9, 20);
    ctx.moveTo(0, 28);
    ctx.lineTo(9, 28);
    ctx.stroke();
    ctx.restore();
  }
}

function paintTableLamp(ctx, puzzle, t) {
  // round table
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.ellipse(916, 470, 108, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(906, 470, 20, 52);
  ctx.beginPath();
  ctx.ellipse(916, 524, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // the great lamp: brass base, glass chimney, crown
  const cx = 916;
  const baseY = 468;
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(cx - 16, baseY - 46, 32, 48);
  ctx.fillStyle = '#f7d774';
  ctx.fillRect(cx - 16, baseY - 46, 6, 48);
  // oil level
  if (puzzle.lampFilled || puzzle.lampLit) {
    ctx.fillStyle = '#c98a1e';
    ctx.fillRect(cx - 12, baseY - 30, 24, 28);
  }
  // glass chimney
  const glass = ctx.createLinearGradient(cx - 20, 0, cx + 20, 0);
  if (puzzle.lampLit) {
    glass.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    glass.addColorStop(0.5, 'rgba(255, 240, 180, 0.9)');
    glass.addColorStop(1, 'rgba(255, 220, 130, 0.55)');
  } else {
    glass.addColorStop(0, 'rgba(200, 210, 220, 0.28)');
    glass.addColorStop(0.5, 'rgba(230, 238, 245, 0.45)');
    glass.addColorStop(1, 'rgba(200, 210, 220, 0.28)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 46);
  ctx.quadraticCurveTo(cx - 26, baseY - 110, cx - 12, baseY - 132);
  ctx.lineTo(cx + 12, baseY - 132);
  ctx.quadraticCurveTo(cx + 26, baseY - 110, cx + 18, baseY - 46);
  ctx.closePath();
  ctx.fill();
  // flame
  if (puzzle.lampLit) {
    const flick = Math.sin(t * 9) * 2 + Math.sin(t * 23) * 1.2;
    const fg = ctx.createRadialGradient(cx, baseY - 92, 2, cx, baseY - 92, 34);
    fg.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
    fg.addColorStop(0.5, 'rgba(255, 180, 60, 0.75)');
    fg.addColorStop(1, 'rgba(255, 120, 20, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 92 + flick * 0.4, 20, 30 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 88, 7, 13 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // crown + handle
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(cx - 14, baseY - 140, 28, 10);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx + 30, baseY - 92, 16, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
}

function paintChest(ctx, puzzle, t) {
  const x = 118;
  const y = 478;
  const w = 224;
  const h = 86;
  // body
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#6b4526');
  g.addColorStop(1, '#4a2d17');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 26);
  ctx.quadraticCurveTo(x, y, x + 40, y);
  ctx.lineTo(x + w - 40, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 26);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // lid open: hinged at the back edge, swung up to stand behind the chest
  if (puzzle.chestOpen) {
    ctx.save();
    ctx.translate(x + w / 2, y + 6);
    ctx.rotate(-0.16);
    ctx.fillStyle = '#5a3a20';
    roundRect(ctx, -w / 2 + 10, -62, w - 20, 60, 10);
    ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-w / 2 + 10, -62, w - 20, 5);
    ctx.fillRect(-34, -62, 10, 60);
    ctx.fillRect(24, -62, 10, 60);
    ctx.restore();
    // dark inside + the oil glow
    ctx.fillStyle = '#1a0f06';
    ctx.fillRect(x + 16, y + 22, w - 32, 30);
    if (!puzzle.oilTaken) {
      const gl = ctx.createRadialGradient(x + w / 2, y + 34, 2, x + w / 2, y + 34, 44);
      gl.addColorStop(0, 'rgba(255, 200, 90, 0.5)');
      gl.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(x + w / 2 - 44, y - 10, 88, 88);
      ctx.fillStyle = '#d99a2b';
      ctx.fillRect(x + w / 2 - 9, y + 8, 18, 34);
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(x + w / 2 - 7, y + 2, 14, 8);
    }
  } else {
    // brass bands + lock
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(x + 34, y, 12, h);
    ctx.fillRect(x + w - 46, y, 12, h);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 34, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 3, y + 34, 6, 12);
  }
  // feet
  ctx.fillStyle = '#2e1f12';
  ctx.fillRect(x + 8, y + h, 18, 8);
  ctx.fillRect(x + w - 26, y + h, 18, 8);
}

/* ---------- Bram ---------- */

export function paintKeeper(ctx, x, phase, facing, t) {
  const feetY = FLOOR_Y;
  const bob = Math.abs(Math.sin(phase)) * 3;
  const swing = Math.sin(phase) * 7;
  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.scale(facing, 1);
  // legs
  ctx.strokeStyle = '#1c2438';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -62);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.ellipse(-6 + swing, -2, 11, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - swing, -2, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // oilskin coat
  const coat = ctx.createLinearGradient(0, -160, 0, -58);
  coat.addColorStop(0, '#2e4a44');
  coat.addColorStop(1, '#1e322e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -62);
  ctx.quadraticCurveTo(-30, -120, -20, -152);
  ctx.lineTo(20, -152);
  ctx.quadraticCurveTo(30, -120, 24, -62);
  ctx.quadraticCurveTo(0, -54, -24, -62);
  ctx.closePath();
  ctx.fill();
  // coat buttons + belt
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -138 + i * 16, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(-24, -72, 48, 7);
  // tinderbox on the belt
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(12, -72, 10, 9);
  // arms
  ctx.strokeStyle = '#243d38';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-20, -146);
  ctx.lineTo(-26 - swing * 0.4, -96);
  ctx.moveTo(20, -146);
  ctx.lineTo(26 + swing * 0.4, -96);
  ctx.stroke();
  // head + beard
  ctx.fillStyle = '#d9a67c';
  ctx.beginPath();
  ctx.arc(2, -168, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(-11, -162);
  ctx.quadraticCurveTo(2, -138, 15, -162);
  ctx.quadraticCurveTo(14, -146, 2, -144);
  ctx.quadraticCurveTo(-10, -146, -11, -162);
  ctx.closePath();
  ctx.fill();
  // nose
  ctx.fillStyle = '#c98a62';
  ctx.beginPath();
  ctx.arc(14, -166, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1a120a';
  ctx.beginPath();
  ctx.arc(8, -172, 2, 0, Math.PI * 2);
  ctx.fill();
  // flat cap
  ctx.fillStyle = '#22303a';
  ctx.beginPath();
  ctx.ellipse(2, -180, 17, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -182, 32, 4);
  ctx.restore();
}

/* ---------- glints, glow, top bar ---------- */

function paintHotspotGlints(ctx, puzzle, keeper, t, hoverId) {
  const spots = [
    { id: 'window', x: 245, y: 250 },
    { id: 'key', x: 1156, y: 282 },
    { id: 'chest', x: 230, y: 520 },
    { id: 'lamp', x: 916, y: 360 },
  ];
  if (!puzzle.keyTaken) spots.push({ id: 'key', x: 1156, y: 282 });
  for (const s of spots) {
    if (s.id === 'key' && puzzle.keyTaken) continue;
    if (s.id === 'chest' && puzzle.chestOpen && puzzle.oilTaken) continue;
    const a = 0.35 + 0.35 * Math.sin(t * 2.4 + s.x);
    const isHover = hoverId === s.id;
    const r = isHover ? 12 : 7;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : a;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - r);
    ctx.lineTo(s.x + r * 0.32, s.y - r * 0.32);
    ctx.lineTo(s.x + r, s.y);
    ctx.lineTo(s.x + r * 0.32, s.y + r * 0.32);
    ctx.lineTo(s.x, s.y + r);
    ctx.lineTo(s.x - r * 0.32, s.y + r * 0.32);
    ctx.lineTo(s.x - r, s.y);
    ctx.lineTo(s.x - r * 0.32, s.y - r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // hover ring on the keeper
  if (hoverId === 'keeper') {
    const rect = keeperHotspotRect(keeper.x);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8);
    ctx.restore();
  }
}

function paintLampGlow(ctx, t) {
  const flick = 0.9 + 0.1 * Math.sin(t * 7) + 0.05 * Math.sin(t * 17);
  const g = ctx.createRadialGradient(916, 380, 30, 916, 380, 560);
  g.addColorStop(0, `rgba(255, 200, 100, ${0.34 * flick})`);
  g.addColorStop(0.55, `rgba(255, 170, 70, ${0.14 * flick})`);
  g.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 578);
  // beam out of the window, joining the distant light
  ctx.save();
  ctx.globalAlpha = 0.5 * flick;
  ctx.translate(245, 250);
  ctx.rotate(-0.35 + 0.06 * Math.sin(t * 0.8));
  const beam = ctx.createLinearGradient(0, 0, -320, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.7)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-320, -60);
  ctx.lineTo(-320, 60);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintTopBar(ctx, puzzle) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 16, 0.55)';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LAST LAMP', 18, 18);
  ctx.fillStyle = '#b9a06a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objectiveText(puzzle), W - 18, 18);
  ctx.restore();
}

function objectiveText(puzzle) {
  switch (puzzle.step) {
    case 0: return 'Light the great lamp before the boats come home.';
    case 1: return 'The chest by the door — unlock it.';
    case 2: return 'Take the lamp oil from the chest.';
    case 3: return 'Fill the lamp with oil.';
    case 4: return 'Light the lamp.';
    default: return 'The light is lit.';
  }
}

/* ---------- the ending ---------- */

export function drawEnding(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 8, 18, 0.45)';
  ctx.fillRect(0, 0, W, 578);
  const panel = ctx.createLinearGradient(0, 150, 0, 420);
  panel.addColorStop(0, '#2a2118');
  panel.addColorStop(1, '#171208');
  ctx.fillStyle = panel;
  roundRect(ctx, 290, 150, 700, 260, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', 640, 225);
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Out on the black water, the boats turn for home,', 640, 285);
  ctx.fillText('every one of them following the light.', 640, 318);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Bram smiles into his beard. The storm can come now.', 640, 360);
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 448);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
