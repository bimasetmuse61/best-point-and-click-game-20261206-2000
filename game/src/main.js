// Emberwick: The Clockmaker's Last Letter — bootstrap. A point-and-click
// adventure in one canvas: Wren must wind the grandfather clock before the
// last star fades, with a brass key, a torn letter, a talking cat, and a
// hidden star chart. `?shot=start|drawer|clock|ending&seed=1` stages one
// fixed frame for screenshots; otherwise the game plays live.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { makeMotes, makeRain } from './random.js';
import { createState } from './state.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shotName = params.get('shot');
const state = createState();
const motes = makeMotes(seed, 42, VIEW_WIDTH, VIEW_HEIGHT);
const rain = makeRain(seed, 26);
const sound = createSound();

let fixedTime = null;
if (shotName !== null) {
  fixedTime = stageShot(shotName, state);
  // A staged frame never animates: the same shot is the same picture.
  drawScene(ctx, state, fixedTime, null, motes, rain);
} else {
  const input = attachInput(canvas, state, sound, () => {});
  const start = performance.now();
  const frame = (now) => {
    const time = (now - start) / 1000;
    drawScene(ctx, state, time, input.hover(), motes, rain);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
