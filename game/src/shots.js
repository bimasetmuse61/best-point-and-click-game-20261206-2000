// Emberwick's staged screenshots. Each shot plays the real rules forward
// from a fresh world — the same clicks a player would make, driven by the
// same functions — so the frame is what a short game really looks like, and
// the same seed always gives the same frame.
import { examine, useItemOn, maybeShowEnding, createState } from './state.js';
import { LINES } from './dialogue.js';

/**
 * Set `state` to the named scene and return the fixed clock time the frame
 * is painted at. Names: start (the opening), drawer (key in drawer),
 * clock (crank wound, chart found), ending (the night saved).
 */
export function stageShot(name, state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  if (name === 'drawer') {
    useItemOn(state, 'key', 'drawer');
    return 1.4;
  }
  if (name === 'clock') {
    useItemOn(state, 'key', 'drawer');
    useItemOn(state, 'crank', 'clock');
    return 2.6;
  }
  if (name === 'ending') {
    useItemOn(state, 'key', 'drawer');
    useItemOn(state, 'crank', 'clock');
    maybeShowEnding(state);
    state.dialogue = { ...LINES.ending };
    return 3.1;
  }
  // The opening: Wren has just spoken to Miso once, so the dialogue box
  // shows the cat's first hint and the scene is fully dressed.
  examine(state, 'cat');
  return 1.0;
}
