// Giblet's Great Escape — all sound, made by code.
// One clear job: every chirp, thud and tune is a WebAudio oscillator;
// no audio files are shipped, so the game stays silent on disk and
// only sings when the player lets it (browsers need a gesture first).

/** A tiny pentatonic walking tune, looped quietly under the run.
 * C major pentatonic, so no wrong notes whatever the timing. */
const TUNE = [
  [523, 0.16], [659, 0.16], [784, 0.16], [659, 0.16],
  [587, 0.16], [784, 0.16], [880, 0.24], [784, 0.16],
  [659, 0.16], [587, 0.16], [523, 0.16], [587, 0.32],
  [0, 0.16], [659, 0.16], [784, 0.16], [880, 0.32],
];

/** Make an AudioContext lazily, only after the player has pressed a key. */
export function createAudio() {
  const api = {
    ctx: null,
    muted: false,
    musicTimer: null,
    tuneStep: 0,
    /** Start the context (call from a user gesture). Safe to call twice. */
    unlock() {
      if (api.ctx) {
        if (api.ctx.state === 'suspended') void api.ctx.resume();
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        api.ctx = new AC();
        api.startMusic();
      } catch {
        api.ctx = null;
      }
    },
    /** Flip the mute; returns the new state. */
    toggleMute() {
      api.muted = !api.muted;
      return api.muted;
    },
    /** One oscillator note: frequency, seconds, shape, volume. */
    note(freq, seconds, type = 'sine', volume = 0.12, when = 0) {
      if (!api.ctx || api.muted || freq <= 0) return;
      const t0 = api.ctx.currentTime + when;
      const osc = api.ctx.createOscillator();
      const gain = api.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
      osc.connect(gain).connect(api.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.02);
    },
    /** A note that slides from one pitch to another. */
    slide(fromFreq, toFreq, seconds, type = 'triangle', volume = 0.14) {
      if (!api.ctx || api.muted) return;
      const t0 = api.ctx.currentTime;
      const osc = api.ctx.createOscillator();
      const gain = api.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fromFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, toFreq), t0 + seconds);
      gain.gain.setValueAtTime(volume, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
      osc.connect(gain).connect(api.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.02);
    },
    jump() { api.slide(420, 760, 0.14, 'sine', 0.1); },
    pickup() { api.note(880, 0.08, 'triangle', 0.1); api.note(1318, 0.1, 'triangle', 0.08, 0.06); },
    feather() { [1046, 1318, 1568].forEach((f, i) => api.note(f, 0.12, 'triangle', 0.1, i * 0.07)); },
    hide() { api.slide(700, 500, 0.12, 'sine', 0.07); },
    hit() { api.slide(220, 70, 0.22, 'sawtooth', 0.16); },
    caught() { [392, 370, 349, 330].forEach((f, i) => api.note(f, 0.28, 'sawtooth', 0.09, i * 0.22)); },
    escaped() { [523, 659, 784, 1046, 1318].forEach((f, i) => api.note(f, 0.22, 'triangle', 0.11, i * 0.11)); },
    click() { api.note(660, 0.06, 'square', 0.05); },
    /** The walking tune, one note at a time, scheduled ahead. */
    startMusic() {
      if (!api.ctx || api.musicTimer) return;
      const tick = () => {
        if (!api.ctx) return;
        const [freq, seconds] = TUNE[api.tuneStep % TUNE.length];
        api.tuneStep += 1;
        if (freq > 0) api.note(freq, seconds, 'triangle', 0.035);
        api.musicTimer = window.setTimeout(tick, seconds * 1000);
      };
      tick();
    },
    stopMusic() {
      if (api.musicTimer) window.clearTimeout(api.musicTimer);
      api.musicTimer = null;
    },
  };
  return api;
}
