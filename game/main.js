/* main.js — The Last Lamp. Boot, loop, input and the walk-to-use flow.
 * Click a hotspot: Bram walks there first, then uses it. Hovering a
 * hotspot shows its verb and changes the cursor. Tab cycles hotspots,
 * Enter uses the focused one, 1/2 pick a pocket item, M mutes, R restarts.
 * ?shot=start|mid|lit|end stages a state for the maker's screenshots. */

import { drawScene, drawEnding } from './scene.js';
import { createInventory, inventoryAdd, inventoryHas, drawInventory, inventorySlots, ITEMS } from './inventory.js';
import { createDialogue, say, updateDialogue, skipDialogue, dialogueDone, keeperHintLine, introLine, lineFor, drawDialogue, SPEAKER } from './dialogue.js';
import { createPuzzle, objectiveFor, hotspots, interact, keeperHotspotRect } from './puzzle.js';
import { unlockAudio, toggleMute, playClick, playPickup, playUnlock, playPour, playIgnite, playWinChord, playStep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle();
const inv = createInventory();
const dialogue = createDialogue();
const keeper = { x: 560, targetX: null, phase: 0, facing: 1, walking: false, pendingHotspot: null };
let hoverId = null;
let hoverSlot = -1;
let hoverLabel = '';
let focusIndex = -1;
let lastTime = 0;
let elapsed = 0;
let stepSoundAt = 0;

/* ---------- staging for screenshots (?shot=) ---------- */

function applyShot() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return;
  if (shot === 'mid') {
    puzzle.keyTaken = true;
    puzzle.chestOpen = true;
    puzzle.oilTaken = true;
    puzzle.step = 3;
    inventoryAdd(inv, 'key');
    inventoryAdd(inv, 'oil');
    keeper.x = 760;
    say(dialogue, SPEAKER, lineFor('tookOil'));
  } else if (shot === 'chest') {
    puzzle.keyTaken = true;
    puzzle.chestOpen = true;
    puzzle.step = 2;
    inventoryAdd(inv, 'key');
    keeper.x = 380;
    say(dialogue, SPEAKER, lineFor('unlocked'));
  } else if (shot === 'lit') {
    // lamp burning, but the ending panel stays down for this shot
    puzzle.keyTaken = true;
    puzzle.chestOpen = true;
    puzzle.oilTaken = true;
    puzzle.lampFilled = true;
    puzzle.lampLit = true;
    puzzle.step = 5;
    inventoryAdd(inv, 'key');
    inventoryAdd(inv, 'oil');
    keeper.x = 760;
    say(dialogue, SPEAKER, lineFor('lit'));
  } else if (shot === 'end') {
    puzzle.keyTaken = true;
    puzzle.chestOpen = true;
    puzzle.oilTaken = true;
    puzzle.lampFilled = true;
    puzzle.lampLit = true;
    puzzle.step = 5;
    puzzle.won = true;
    inventoryAdd(inv, 'key');
    inventoryAdd(inv, 'oil');
    keeper.x = 760;
    dialogue.text = '';
  }
}

/* ---------- input ---------- */

function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - r.left) * (1280 / r.width),
    y: (evt.clientY - r.top) * (720 / r.height),
  };
}

function hotspotAt(x, y) {
  for (const h of hotspots(puzzle)) {
    if (h.followsKeeper) {
      const rect = keeperHotspotRect(keeper.x);
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

function slotAt(x, y) {
  const slots = inventorySlots();
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}

canvas.addEventListener('pointermove', (evt) => {
  const p = canvasPos(evt);
  const h = hotspotAt(p.x, p.y);
  hoverId = h ? h.id : null;
  hoverLabel = h ? h.verb() : '';
  hoverSlot = slotAt(p.x, p.y);
  canvas.style.cursor = h ? 'pointer' : hoverSlot >= 0 && inv.items[hoverSlot] ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (evt) => {
  unlockAudio();
  const p = canvasPos(evt);
  if (puzzle.won) {
    restart();
    return;
  }
  if (!dialogueDone(dialogue) && dialogue.text) {
    skipDialogue(dialogue);
    return;
  }
  const slot = slotAt(p.x, p.y);
  if (slot >= 0 && inv.items[slot]) {
    inv.selected = inv.items[slot] === inv.selected ? null : inv.items[slot];
    playClick();
    return;
  }
  const h = hotspotAt(p.x, p.y);
  if (h) useHotspot(h);
});

document.addEventListener('keydown', (evt) => {
  unlockAudio();
  if (evt.key === 'm' || evt.key === 'M') {
    toggleMute();
    return;
  }
  if (evt.key === 'r' || evt.key === 'R') {
    restart();
    return;
  }
  if (puzzle.won) {
    if (evt.key === 'Enter' || evt.key === ' ') restart();
    return;
  }
  if (evt.key === 'Tab') {
    evt.preventDefault();
    const list = hotspots(puzzle);
    focusIndex = (focusIndex + 1) % list.length;
    const h = list[focusIndex];
    hoverId = h.id;
    hoverLabel = h.verb();
    return;
  }
  if (evt.key === 'Enter' && focusIndex >= 0) {
    useHotspot(hotspots(puzzle)[focusIndex]);
    return;
  }
  if (evt.key === '1' && inv.items[0]) {
    inv.selected = inv.items[0] === inv.selected ? null : inv.items[0];
    return;
  }
  if (evt.key === '2' && inv.items[1]) {
    inv.selected = inv.items[1] === inv.selected ? null : inv.items[1];
  }
});

/* ---------- the walk-to-use flow ---------- */

function useHotspot(h) {
  if (!dialogueDone(dialogue) && dialogue.text) skipDialogue(dialogue);
  playClick();
  keeper.pendingHotspot = h;
  keeper.targetX = h.followsKeeper ? keeper.x : h.walkX;
  keeper.facing = keeper.targetX >= keeper.x ? 1 : -1;
  keeper.walking = keeper.targetX !== keeper.x;
  if (!keeper.walking) arriveAtHotspot();
}

function arriveAtHotspot() {
  const h = keeper.pendingHotspot;
  keeper.pendingHotspot = null;
  keeper.walking = false;
  if (!h) return;
  const res = interact(puzzle, h.id, inv);
  if (res.take) inventoryAdd(inv, res.take);
  if (res.sound === 'pickup') playPickup();
  else if (res.sound === 'unlock') playUnlock();
  else if (res.sound === 'pour') playPour();
  else if (res.sound === 'ignite') {
    playIgnite();
    setTimeout(playWinChord, 500);
  }
  if (res.event === 'keeperHint') {
    say(dialogue, SPEAKER, keeperHintLine(puzzle.step));
  } else if (res.event) {
    say(dialogue, SPEAKER, lineFor(res.event, puzzle.step));
  }
  if (puzzle.won) {
    setTimeout(() => { dialogue.text = ''; }, 2600);
  }
}

function restart() {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh);
  inv.items = [];
  inv.selected = null;
  keeper.x = 560;
  keeper.targetX = null;
  keeper.pendingHotspot = null;
  keeper.walking = false;
  keeper.facing = 1;
  focusIndex = -1;
  say(dialogue, SPEAKER, introLine());
}

/* ---------- loop ---------- */

function update(dt) {
  elapsed += dt;
  updateDialogue(dialogue, dt);
  refreshHoverLabel();
  if (keeper.walking && keeper.targetX !== null) {
    const speed = 190;
    const dx = keeper.targetX - keeper.x;
    const step = Math.sign(dx) * speed * dt;
    keeper.phase += dt * 9;
    if (Math.abs(dx) <= Math.abs(step)) {
      keeper.x = keeper.targetX;
      arriveAtHotspot();
    } else {
      keeper.x += step;
      if (elapsed - stepSoundAt > 0.34) {
        stepSoundAt = elapsed;
        playStep();
      }
    }
  }
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, puzzle, keeper, elapsed, hoverId);
  if (!puzzle.won) {
    drawDialogue(ctx, dialogue);
    if (hoverLabel) drawHoverLabel();
  }
  drawInventory(ctx, inv, hoverSlot);
  if (puzzle.won) drawEnding(ctx, elapsed);
}

function drawHoverLabel() {
  const p = lastPointer;
  if (!p) return;
  ctx.save();
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(hoverLabel).width + 22;
  const x = Math.min(Math.max(p.x - w / 2, 8), 1280 - w - 8);
  const y = Math.max(p.y - 44, 40);
  ctx.fillStyle = 'rgba(16, 12, 6, 0.88)';
  ctx.strokeStyle = '#a8874f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hoverLabel, x + w / 2, y + 15);
  ctx.restore();
}

let lastPointer = null;
canvas.addEventListener('pointermove', (evt) => {
  lastPointer = canvasPos(evt);
});

/* The verb over a hotspot must track the story: after Bram takes the oil,
 * the chest under a still mouse must stop saying "Take the lamp oil". */
function refreshHoverLabel() {
  if (!lastPointer || puzzle.won) return;
  const h = hotspotAt(lastPointer.x, lastPointer.y);
  hoverId = h ? h.id : null;
  hoverLabel = h ? h.verb() : '';
  hoverSlot = slotAt(lastPointer.x, lastPointer.y);
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
  lastTime = ts;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

/* ---------- boot ---------- */

applyShot();
if (!new URLSearchParams(location.search).get('shot')) {
  say(dialogue, SPEAKER, introLine());
}
requestAnimationFrame(frame);

// A handle for the maker's play-through tests: state, and the pieces a
// test needs to drive the game (hotspot positions, inventory, puzzle).
window.__lamp = {
  puzzle,
  inv,
  dialogue,
  keeper,
  hotspots: () => hotspots(puzzle),
  useHotspot,
  restart,
  objective: () => objectiveFor(puzzle),
};
