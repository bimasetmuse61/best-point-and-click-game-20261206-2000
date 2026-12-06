// A tiny deterministic random source (mulberry32) so the dust motes and
// rain always fall the same way for the same seed, and a staged screenshot
// is the same frame every time it is taken.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build `count` motes with fixed positions and drift for one seed. */
export function makeMotes(seed, count, width, height) {
  const rand = mulberry32(seed);
  const motes = [];
  for (let i = 0; i < count; i += 1) {
    motes.push({
      x: rand() * width,
      y: rand() * height,
      r: 0.8 + rand() * 1.8,
      speed: 3 + rand() * 9,
      phase: rand() * Math.PI * 2,
    });
  }
  return motes;
}

/** Build `count` rain streaks outside the window for one seed. */
export function makeRain(seed, count) {
  const rand = mulberry32(seed + 977);
  const drops = [];
  for (let i = 0; i < count; i += 1) {
    drops.push({
      x: rand() * 220,
      y: rand() * 220,
      len: 8 + rand() * 10,
      speed: 90 + rand() * 120,
    });
  }
  return drops;
}
