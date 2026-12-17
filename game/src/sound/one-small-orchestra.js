// All sound is made here from oscillators and noise; there are no recordings.
let ctx, out;

export const sound = { mute: false };

export function wakeSound() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    const squeeze = ctx.createDynamicsCompressor();
    out.connect(squeeze).connect(ctx.destination);
  }
  ctx.resume();
  out.gain.value = sound.mute ? 0 : 0.7;
}

export const setMute = (m) => {
  sound.mute = m;
  if (out) out.gain.value = m ? 0 : 0.7;
};

export const now = () => ctx?.currentTime ?? 0;

/** Places a sound left or right by where it happens in the square. */
function panned(x) {
  const p = ctx.createStereoPanner();
  p.pan.value = Math.max(-0.9, Math.min(0.9, (x - 10) / 10));
  p.connect(out);
  return p;
}

export function tone({ hz, to = hz, secs = 0.2, loud = 0.2, wave = 'triangle', at = 0, x = 10, soft = 0.005 }) {
  if (!ctx || sound.mute) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + secs);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(loud, t + soft);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(panned(x));
  o.start(t);
  o.stop(t + secs + 0.02);
}

let hiss;
export function brush({ hz = 1200, q = 1, secs = 0.08, loud = 0.2, at = 0, x = 10, kind = 'bandpass' }) {
  if (!ctx || sound.mute) return;
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss;
  f.type = kind;
  f.frequency.value = hz;
  f.Q.value = q;
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  s.connect(f).connect(g).connect(panned(x));
  s.start(t, Math.random() * 0.8, secs + 0.02);
}
