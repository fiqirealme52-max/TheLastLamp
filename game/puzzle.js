/* puzzle.js — the tale in five steps, and the room's hotspots.
 * Step 0: take the brass key. 1: unlock the chest. 2: take the oil.
 * 3: fill the lamp. 4: light it. 5: the light is lit — the ending.
 * A hotspot's verb and label change with the state, so the room answers
 * differently as the story moves. */

export function createPuzzle() {
  return {
    step: 0,
    keyTaken: false,
    chestOpen: false,
    oilTaken: false,
    lampFilled: false,
    lampLit: false,
    won: false,
  };
}

export function objectiveFor(puzzle) {
  switch (puzzle.step) {
    case 0: return 'Find a way to light the great lamp.';
    case 1: return 'Unlock the old sea-chest.';
    case 2: return 'Take the lamp oil from the chest.';
    case 3: return 'Fill the lamp with oil.';
    case 4: return 'Light the lamp.';
    default: return 'The light is lit. The boats are coming home.';
  }
}

/** Hotspots in draw order. x/y/w/h are canvas pixels. walkX is where
 * Bram stops to use it. label/verb read the current puzzle state. */
export function hotspots(puzzle) {
  return [
    {
      id: 'window',
      x: 92, y: 62, w: 306, h: 396, walkX: 250,
      label: () => 'Look out to sea',
      verb: () => 'Look out',
    },
    {
      id: 'key',
      x: 1108, y: 238, w: 96, h: 92, walkX: 1120,
      label: () => (puzzle.keyTaken ? 'An empty hook' : 'A brass key on its hook'),
      verb: () => (puzzle.keyTaken ? 'Look at the hook' : 'Take the brass key'),
    },
    {
      id: 'chest',
      x: 118, y: 478, w: 224, h: 88, walkX: 235,
      label: () => {
        if (!puzzle.chestOpen) return puzzle.keyTaken ? 'The locked sea-chest' : 'A locked sea-chest';
        return puzzle.oilTaken ? 'The open chest, empty now' : 'The open chest — something inside';
      },
      verb: () => {
        if (!puzzle.chestOpen) return puzzle.keyTaken ? 'Unlock the chest' : 'Try the chest (locked)';
        return puzzle.oilTaken ? 'Look inside' : 'Take the lamp oil';
      },
    },
    {
      id: 'lamp',
      x: 812, y: 268, w: 208, h: 190, walkX: 905,
      label: () => {
        if (puzzle.lampLit) return 'The great lamp, burning bright';
        if (puzzle.lampFilled) return 'The lamp, full of oil — it needs a flame';
        return 'The great lamp, cold and dark';
      },
      verb: () => {
        if (puzzle.lampLit) return 'Watch the lamp burn';
        if (puzzle.lampFilled) return 'Light the lamp';
        return puzzle.oilTaken ? 'Fill the lamp with oil' : 'Look at the lamp';
      },
    },
    {
      id: 'keeper',
      x: 0, y: 0, w: 0, h: 0, walkX: 0, // positioned by the keeper's x at runtime
      label: () => 'Bram, the lighthouse keeper',
      verb: () => 'Talk to Bram',
      followsKeeper: true,
    },
  ];
}

/** What happens when Bram reaches a hotspot and uses it.
 * Returns { event, sound } for the caller to speak and play. */
export function interact(puzzle, id, inv) {
  switch (id) {
    case 'key': {
      if (puzzle.keyTaken) return { event: 'keyGone', sound: null };
      puzzle.keyTaken = true;
      puzzle.step = 1;
      return { event: 'tookKey', sound: 'pickup', take: 'key' };
    }
    case 'chest': {
      if (!puzzle.chestOpen) {
        if (!puzzle.keyTaken) return { event: 'chestLocked', sound: null };
        puzzle.chestOpen = true;
        puzzle.step = 2;
        return { event: 'unlocked', sound: 'unlock' };
      }
      if (!puzzle.oilTaken) {
        puzzle.oilTaken = true;
        puzzle.step = 3;
        return { event: 'tookOil', sound: 'pickup', take: 'oil' };
      }
      return { event: 'chestOpen', sound: null };
    }
    case 'lamp': {
      if (puzzle.lampLit) return { event: 'alreadyLit', sound: null };
      if (puzzle.lampFilled) {
        puzzle.lampLit = true;
        puzzle.step = 5;
        puzzle.won = true;
        return { event: 'lit', sound: 'ignite' };
      }
      if (puzzle.oilTaken) {
        puzzle.lampFilled = true;
        puzzle.step = 4;
        return { event: 'filled', sound: 'pour' };
      }
      return { event: 'lampDry', sound: null };
    }
    case 'window':
      return { event: 'window', sound: null };
    case 'keeper':
      return { event: 'keeperHint', sound: null };
    default:
      return { event: null, sound: null };
  }
}

export function keeperHotspotRect(keeperX) {
  return { x: keeperX - 42, y: 392, w: 84, h: 172 };
}
