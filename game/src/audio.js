// Emberwick's sound: three tiny synthesized blips from the Web Audio API —
// no audio files, no network. The context is created on the first click, so
// a quiet page load never asks the browser for sound.
export function createSound() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext === undefined) return null;
    context = new AudioContext();
    return context;
  }

  function tone(freq, when, dur) {
    const ctx = ensure();
    if (ctx === null) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.05);
  }

  return {
    /** One short blip, for ordinary clicks. */
    blip(freq) {
      tone(freq, 0, 0.12);
    },
    /** A named cue: the chime when the clock is wound, a dull note when wrong. */
    play(name) {
      if (name === 'success') {
        tone(523, 0, 0.5);
        tone(659, 0.12, 0.5);
        tone(784, 0.24, 0.7);
      } else if (name === 'wrong') {
        tone(180, 0, 0.18);
      }
    },
  };
}
