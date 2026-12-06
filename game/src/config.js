// Emberwick: shared constants — canvas size, palette, hotspot geometry and
// the items the player can carry. Nothing here reaches the network; every
// picture on screen is painted by render.js from these numbers.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const SCENE_BOTTOM = 556;
export const DIALOGUE_TOP = 556;
export const DIALOGUE_BOTTOM = 656;
export const INVENTORY_TOP = 664;

export const PALETTE = {
  wallTop: '#3a2b4d',
  wallBottom: '#241a2e',
  floorTop: '#6b4a2f',
  floorBottom: '#4a2f1d',
  woodDark: '#3d2716',
  wood: '#7a5230',
  woodLight: '#9c6f3f',
  brass: '#c9a35a',
  brassLight: '#f0d08a',
  parchment: '#f3e3bd',
  parchmentDark: '#d9c08a',
  ink: '#2e2118',
  teal: '#2f7f7a',
  tealDark: '#1f5a56',
  red: '#b03a2e',
  cream: '#ffe9b0',
  night: '#0e1a33',
  moon: '#f5eeda',
};

// One hotspot per thing the player can click in the room. `verb` is the
// cursor label; `shape` is a rectangle the pointer test uses.
export const HOTSPOTS = [
  { id: 'window', label: 'Rainy window', verb: 'Look', x: 70, y: 60, w: 220, h: 220 },
  { id: 'telescope', label: 'Brass telescope', verb: 'Look', x: 305, y: 195, w: 190, h: 215 },
  { id: 'portrait', label: 'Portrait of Grandmother', verb: 'Look', x: 560, y: 70, w: 140, h: 160 },
  { id: 'bookshelf', label: 'Bookshelf', verb: 'Look', x: 60, y: 320, w: 210, h: 230 },
  { id: 'drawer', label: 'Desk drawer', verb: 'Open', x: 560, y: 440, w: 160, h: 90 },
  { id: 'clock', label: 'Grandfather clock', verb: 'Wind', x: 950, y: 120, w: 190, h: 430 },
  { id: 'cat', label: 'Miso the cat', verb: 'Talk', x: 850, y: 470, w: 120, h: 85 },
];

// The things the player can hold. `icon` names the inventory drawing.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', icon: 'key' },
  letter: { id: 'letter', name: 'Torn Letter', icon: 'letter' },
  crank: { id: 'crank', name: 'Clock Crank', icon: 'crank' },
  chart: { id: 'chart', name: 'Star Chart', icon: 'chart' },
};

export const STARTING_ITEMS = ['key', 'letter'];
