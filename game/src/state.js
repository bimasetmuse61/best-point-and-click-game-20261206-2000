// Emberwick's game state and its puzzle rules: what happens when the player
// looks at, talks to, or uses an item on each hotspot. The story is a short
// chain — key opens drawer, crank winds clock, chart ends the night — and
// every step is told by the dialogue, never by combining everything with
// everything.
import { ITEMS, STARTING_ITEMS } from './config.js';
import { INTRO, LINES, catLine } from './dialogue.js';

/** A fresh game: Wren, her two starting items, and an untouched shop. */
export function createState() {
  return {
    inventory: [...STARTING_ITEMS],
    selected: null,
    dialogue: { ...INTRO },
    drawerUnlocked: false,
    clockWound: false,
    chartFound: false,
    endingShown: false,
    talkCount: 0,
    examined: {},
    moves: 0,
  };
}

/** Pick up an item, if it is not already carried. */
export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** The dialogue shown when an inventory item itself is clicked. */
function lookAtItem(state, id) {
  if (id === 'letter') return { ...LINES.letterRead };
  if (id === 'key') return { ...LINES.keyLook };
  if (id === 'crank') return { ...LINES.crankLook };
  if (id === 'chart') return { ...LINES.chartLook };
  return { speaker: 'Wren', text: `The ${ITEMS[id].name}.` };
}

/**
 * Use the selected inventory item on a hotspot. Returns true when the item
 * was spent on a real step of the puzzle; otherwise the game just answers.
 */
export function useItemOn(state, itemId, hotspotId) {
  state.moves += 1;
  if (hotspotId === 'drawer' && itemId === 'key' && !state.drawerUnlocked) {
    state.drawerUnlocked = true;
    giveItem(state, 'crank');
    state.selected = null;
    state.dialogue = { ...LINES.drawerUnlocked };
    return true;
  }
  if (hotspotId === 'clock' && itemId === 'crank' && !state.clockWound) {
    state.clockWound = true;
    state.chartFound = true;
    giveItem(state, 'chart');
    state.selected = null;
    state.dialogue = { ...LINES.clockWound };
    return true;
  }
  state.dialogue = { ...LINES.wrongItem };
  return false;
}

/** Look at (or open, or wind) a hotspot with no item selected. */
export function examine(state, hotspotId) {
  state.moves += 1;
  if (hotspotId === 'cat') {
    state.talkCount += 1;
    state.dialogue = catLine(state);
    return;
  }
  if (hotspotId === 'drawer') {
    state.dialogue = state.drawerUnlocked ? { ...LINES.drawerEmpty } : { ...LINES.drawerLocked };
    return;
  }
  if (hotspotId === 'clock') {
    state.dialogue = state.clockWound ? { ...LINES.clockDone } : { ...LINES.clockStopped };
    return;
  }
  state.examined[hotspotId] = true;
  state.dialogue = { ...LINES[hotspotId] };
}

/** Click an inventory slot: select the item, or read it when clicked twice. */
export function clickInventory(state, itemId) {
  state.moves += 1;
  if (state.selected === itemId) {
    state.selected = null;
    state.dialogue = lookAtItem(state, itemId);
    return;
  }
  state.selected = itemId;
  state.dialogue = { speaker: 'Wren', text: `Holding the ${ITEMS[itemId].name}. Click something in the room to use it.` };
}

/** The star chart, once found, ends the night when the player clicks the clock. */
export function maybeShowEnding(state) {
  if (state.chartFound && !state.endingShown) {
    state.endingShown = true;
    state.dialogue = { ...LINES.ending };
  }
}

/** Start over from a fresh shop. */
export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
