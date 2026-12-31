// Tiny synthesized rink sounds: granite clack, brush swish, crowd murmur.
// No audio files, everything is WebAudio so the game stays offline.
let ctx = null, master = null;
export function unlockAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}
function noiseBurst(dur, freq, gain, type = 'bandpass') {
  if (!ctx) return;
  const len = Math.max(1, ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master); src.start();
}
export const clack = (strength) => { noiseBurst(0.09, 2400, 0.25 + strength * 0.6); noiseBurst(0.05, 5200, strength * 0.3); };
export const release = () => noiseBurst(0.25, 700, 0.12, 'lowpass');
export const sweepSound = () => noiseBurst(0.16, 1600, 0.07);
export function cheer(big) {
  if (!ctx) return;
  for (let i = 0; i < (big ? 14 : 6); i++) setTimeout(() => noiseBurst(0.35, 900 + Math.random() * 700, 0.05), i * 90);
}
