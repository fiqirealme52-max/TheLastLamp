/* inventory.js — the keeper's pockets. Two objects at most in this tale:
 * the brass key and the bottle of lamp oil. The strip is drawn at the
 * bottom of the screen; slots highlight when selected or hovered. */

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', hint: 'A heavy brass key, warm from the hook.' },
  oil: { id: 'oil', name: 'Lamp oil', hint: 'A bottle of clear lamp oil, half full.' },
};

export function createInventory() {
  return { items: [], selected: null };
}

export function inventoryAdd(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
}

export function inventoryHas(inv, id) {
  return inv.items.includes(id);
}

export function inventoryRemove(inv, id) {
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
}

/** Draw one item's icon inside a box of size s at (x, y). */
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.lineCap = 'round';
    // bow
    ctx.beginPath();
    ctx.arc(s * 0.28, s * 0.5, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    // shaft
    ctx.beginPath();
    ctx.moveTo(s * 0.48, s * 0.5);
    ctx.lineTo(s * 0.86, s * 0.5);
    ctx.stroke();
    // teeth
    ctx.beginPath();
    ctx.moveTo(s * 0.72, s * 0.5);
    ctx.lineTo(s * 0.72, s * 0.68);
    ctx.moveTo(s * 0.84, s * 0.5);
    ctx.lineTo(s * 0.84, s * 0.68);
    ctx.stroke();
    ctx.fillStyle = '#f7d774';
    ctx.beginPath();
    ctx.arc(s * 0.28, s * 0.5, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil') {
    // amber bottle
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#7a4d12');
    g.addColorStop(0.45, '#d99a2b');
    g.addColorStop(1, '#8a5a16');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, s * 0.14);
    ctx.lineTo(s * 0.66, s * 0.14);
    ctx.lineTo(s * 0.66, s * 0.3);
    ctx.lineTo(s * 0.78, s * 0.42);
    ctx.lineTo(s * 0.78, s * 0.88);
    ctx.quadraticCurveTo(s * 0.78, s * 0.94, s * 0.7, s * 0.94);
    ctx.lineTo(s * 0.3, s * 0.94);
    ctx.quadraticCurveTo(s * 0.22, s * 0.94, s * 0.22, s * 0.88);
    ctx.lineTo(s * 0.22, s * 0.42);
    ctx.lineTo(s * 0.34, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(s * 0.36, s * 0.06, s * 0.28, s * 0.1);
    ctx.fillStyle = 'rgba(255, 230, 150, 0.75)';
    ctx.fillRect(s * 0.3, s * 0.48, s * 0.1, s * 0.32);
    ctx.fillStyle = '#f3e2b8';
    ctx.font = `bold ${Math.round(s * 0.16)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', s * 0.52, s * 0.68);
  }
  ctx.restore();
}

/** The inventory strip: two slots on the left, the selected item's hint. */
export function drawInventory(ctx, inv, hoverSlot) {
  const W = 1280;
  const y = 662;
  const h = 52;
  // wooden bar, light enough to read at a glance
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#7a5a34');
  g.addColorStop(0.5, '#8a6a3e');
  g.addColorStop(1, '#5d4028');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, h);
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(0, y, W, 3);
  ctx.fillStyle = '#2e1f12';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Pockets', 18, y + h / 2);

  const slots = inventorySlots();
  slots.forEach((slot, i) => {
    const id = inv.items[i] || null;
    const isHover = hoverSlot === i;
    const isSel = inv.selected === id && id !== null;
    ctx.fillStyle = isSel ? '#8a6a28' : isHover ? '#6b4c2a' : '#43301a';
    ctx.strokeStyle = isSel ? '#f2c14e' : '#c9a86a';
    ctx.lineWidth = isSel ? 2.5 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, slot.x + 5, slot.y + 4, slot.h - 8);
      ctx.fillStyle = '#f3e2b8';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(ITEMS[id].name, slot.x + slot.h + 2, slot.y + slot.h / 2);
    } else {
      ctx.fillStyle = '#a8874f';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('— empty —', slot.x + 12, slot.y + slot.h / 2);
    }
  });

  // selected item hint, right side
  const sel = inv.selected ? ITEMS[inv.selected] : null;
  ctx.fillStyle = sel ? '#f3e2b8' : '#d8c9a3';
  ctx.font = sel ? 'italic 15px Georgia, serif' : 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    sel ? sel.hint : 'Click a thing in the room to walk to it and use it.',
    W - 18,
    y + h / 2,
  );
  ctx.textAlign = 'left';
}

export function inventorySlots() {
  return [
    { x: 96, y: 668, w: 150, h: 40 },
    { x: 256, y: 668, w: 150, h: 40 },
  ];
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
