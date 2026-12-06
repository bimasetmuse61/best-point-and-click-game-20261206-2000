// Emberwick's pointer: hover labels, the cursor that answers back, and
// click routing — inventory slots, hotspots, the ending's Play again button.
import { HOTSPOTS, INVENTORY_TOP, ITEMS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { clickInventory, examine, maybeShowEnding, resetState, useItemOn } from './state.js';

const SLOT = 56;
const SLOT_GAP = 10;

function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function inventoryAt(state, x, y) {
  if (y < INVENTORY_TOP + 4 || y > INVENTORY_TOP + SLOT - 4) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 130 + i * (SLOT + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT) return state.inventory[i];
  }
  return null;
}

/**
 * Wire the canvas up. `sound` plays the little blips; `onChange` runs after
 * every click so the caller can redraw. Returns a `hoverId` reader for the
 * renderer, so the hovered hotspot can glow.
 */
export function attachInput(canvas, state, sound, onChange) {
  const tip = document.getElementById('tip');
  let hoverId = null;

  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toGame(event);
    const spot = hotspotAt(x, y);
    const item = spot === null ? inventoryAt(state, x, y) : null;
    hoverId = spot === null ? null : spot.id;
    canvas.style.cursor = spot !== null || item !== null ? 'pointer' : 'default';
    if (tip !== null) {
      if (spot !== null) {
        const label = state.selected !== null ? `Use ${state.selected} on ${spot.label}` : `${spot.verb} ${spot.label}`;
        tip.textContent = label;
        tip.style.display = 'block';
        tip.style.left = `${event.clientX - canvas.getBoundingClientRect().left + 14}px`;
        tip.style.top = `${event.clientY - canvas.getBoundingClientRect().top + 12}px`;
      } else if (item !== null) {
        tip.textContent = item === state.selected ? 'Click again to read it' : `Hold the ${ITEMS[item].name}`;
        tip.style.display = 'block';
        tip.style.left = `${event.clientX - canvas.getBoundingClientRect().left + 14}px`;
        tip.style.top = `${event.clientY - canvas.getBoundingClientRect().top + 12}px`;
      } else {
        tip.style.display = 'none';
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoverId = null;
    if (tip !== null) tip.style.display = 'none';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGame(event);
    if (state.endingShown) {
      if (x >= 540 && x <= 740 && y >= 480 && y <= 528) {
        resetState(state);
        sound.blip(660);
      }
      onChange();
      return;
    }
    const item = inventoryAt(state, x, y);
    if (item !== null) {
      clickInventory(state, item);
      sound.blip(520);
      onChange();
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot === null) {
      onChange();
      return;
    }
    if (state.selected !== null) {
      const worked = useItemOn(state, state.selected, spot.id);
      sound.play(worked ? 'success' : 'wrong');
    } else {
      examine(state, spot.id);
      sound.blip(440);
    }
    if (spot.id === 'clock' && state.chartFound) maybeShowEnding(state);
    onChange();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      resetState(state);
      onChange();
    }
    if (event.key === 'Escape') {
      state.selected = null;
      onChange();
    }
  });

  return { hover: () => hoverId };
}
