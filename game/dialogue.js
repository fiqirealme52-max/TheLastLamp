/* dialogue.js — what Bram says, and what he remembers.
 * The keeper's lines change with the puzzle step, so he answers like a man
 * who has watched you work, not a signpost. A line types itself out. */

export const SPEAKER = 'BRAM';

export function createDialogue() {
  return { speaker: '', text: '', shown: '', done: false, t: 0 };
}

export function say(dialogue, speaker, text) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.shown = '';
  dialogue.done = false;
  dialogue.t = 0;
}

export function dialogueDone(dialogue) {
  return dialogue.done;
}

/** Advance the typewriter; call once per frame with dt in seconds. */
export function updateDialogue(dialogue, dt) {
  if (dialogue.done || !dialogue.text) return;
  dialogue.t += dt;
  const chars = Math.floor(dialogue.t / 0.018);
  if (chars >= dialogue.text.length) {
    dialogue.shown = dialogue.text;
    dialogue.done = true;
  } else {
    dialogue.shown = dialogue.text.slice(0, chars);
  }
}

export function skipDialogue(dialogue) {
  if (!dialogue.text) return;
  dialogue.shown = dialogue.text;
  dialogue.done = true;
}

/** Bram's line for the current step, when you click on him. He remembers. */
export function keeperHintLine(step) {
  switch (step) {
    case 0:
      return 'The boats are out past the point, and the storm is coming in fast. That lamp has to burn tonight, or they will never find the shore.';
    case 1:
      return 'Aye, the brass key. The chest by the door has not been opened since my father\'s day. What is inside is yours now — take it.';
    case 2:
      return 'Open it, then. If the oil is still in there, we have a chance. A lamp with no oil is only a pretty piece of brass.';
    case 3:
      return 'There it is — the oil. Pour it in the lamp, careful now. Not a drop on the floor, mind. Then we light her.';
    case 4:
      return 'She is full. My tinderbox is on my belt, and my hands still remember the strike. Light her, lad. Light her.';
    default:
      return 'Look at her burn. That light is every boat that ever came home.';
  }
}

export function introLine() {
  return 'Evening, traveller. I am Bram, keeper of this light — and tonight the light is dark. The boats are out, the storm is coming, and the lamp has no oil in her.';
}

export function lineFor(event, step) {
  switch (event) {
    case 'tookKey':
      return 'The brass key, heavy as a promise. It fits the old sea-chest, if the lock has not rusted shut.';
    case 'chestLocked':
      return 'Locked fast. The key on the hook will open it — if you have taken it.';
    case 'unlocked':
      return 'The lock gives with a sound like a sigh. Inside, wrapped in oilcloth — a bottle of lamp oil, still full after all these years.';
    case 'tookOil':
      return 'Lamp oil, clear as gin. Now the lamp can drink. Pour it in, and mind the wick.';
    case 'lampDry':
      return 'Dry as a bone. She needs oil first — the bottle is somewhere in this room.';
    case 'filled':
      return 'There. She drinks it down. Now a flame, and the dark can do its worst.';
    case 'lit':
      return 'She catches! Oh, she catches — look at her burn.';
    case 'window':
      if (step >= 5) return 'There they are — the boats, turning for home, every one of them following the light.';
      if (step >= 3) return 'The sea is black as ink and the rain is coming sideways. The boats will be looking for our light.';
      return 'Out past the point, the boats are only lanterns on the water. They cannot see the shore without our lamp.';
    case 'lampEmpty':
      return 'The great lamp, cold and dark. A lighthouse with no light is only a tower.';
    case 'alreadyLit':
      return 'She burns steady now. Let her burn.';
    case 'chestOpen':
      return 'The chest stands open, empty but for the smell of oil and old rope.';
    case 'keyGone':
      return 'The hook is empty. The key is in your pocket now.';
    default:
      return 'The wind is getting up. Best not stand about.';
  }
}

/** The parchment dialogue box, drawn when a line is showing. */
export function drawDialogue(ctx, dialogue) {
  if (!dialogue.text) return;
  const x = 60;
  const y = 578;
  const w = 1160;
  const h = 76;
  ctx.save();
  // parchment: light, so the line reads at a glance even shrunk
  const pg = ctx.createLinearGradient(0, y, 0, y + h);
  pg.addColorStop(0, '#f5e6bb');
  pg.addColorStop(1, '#e3cd96');
  ctx.fillStyle = pg;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138, 106, 58, 0.5)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 7);
  ctx.stroke();
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(dialogue.speaker, x + 22, y + 26);
  ctx.fillStyle = '#2a1a0e';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, dialogue.shown + (dialogue.done ? '' : '▌'), x + 22, y + 52, w - 44, 22);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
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
