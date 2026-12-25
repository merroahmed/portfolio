import timings from './data/timings.json';
import { lang } from './i18n.js';

// One audio graph for the voice and the small synthesized sound effects.
const RATE = 1.06; // lifts the recording slightly: Zeebo is a small drop
const url = (l, id) => `${import.meta.env.BASE_URL}voice/${l}/${id}.mp3`;
let ctx, master, analyser, wave, current;
const clips = new Map();

export const sound = {
  on: localStorage.getItem('sound') !== 'off',
  get ready() { return !!ctx && ctx.state === 'running'; },
  set(on) {
    this.on = on;
    localStorage.setItem('sound', on ? 'on' : 'off');
    if (on) this.unlock();
    if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03);
    document.documentElement.dataset.sound = on ? 'on' : 'off';
    dispatchEvent(new CustomEvent('sound'));
  },
  // Browsers only allow audio after a click or key press.
  unlock() {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = this.on ? 1 : 0;
      master.connect(ctx.destination);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.connect(master);
      wave = new Uint8Array(analyser.fftSize);
    }
    if (ctx.state === 'suspended') ctx.resume();
  },
};
document.documentElement.dataset.sound = sound.on ? 'on' : 'off';
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sound.on && sound.unlock(), { passive: true });

export function mouthLevel() {
  if (!current?.node) return 0;
  analyser.getByteTimeDomainData(wave);
  let s = 0;
  for (const v of wave) s += (v - 128) ** 2;
  return Math.min(1, Math.sqrt(s / wave.length) / 22);
}

async function clip(l, id) {
  const key = l + id;
  if (!clips.has(key)) clips.set(key, fetch(url(l, id)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => { clips.delete(key); return null; }));
  return clips.get(key);
}

// Speaks a line. With sound off (or not allowed yet) it runs silently on the same timings.
export function say(id, { onWord, onEnd } = {}) {
  stop();
  const l = lang(), t = timings[l]?.[id];
  if (!t) return null;
  const me = (current = { id, at: 0, paused: false, word: -1, node: null, onEnd });
  let last = performance.now(), raf;
  const loop = (now) => {
    if (current !== me) return;
    if (!me.paused) me.at += ((now - last) / 1000) * RATE;
    last = now;
    while (me.word + 1 < t.w.length && me.at >= t.w[me.word + 1] - 0.05) onWord?.(++me.word);
    if (me.at > t.end + 0.25) { finish(me); return; }
    raf = requestAnimationFrame(loop);
  };
  const start = (buf) => {
    if (current !== me) return;
    if (buf) {
      me.buf = buf;
      play(me);
    }
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  me.cancel = () => { cancelAnimationFrame(raf); silence(me); };
  if (sound.on && sound.ready) clip(l, id).then(start);
  else start(null);
  return me;
}
function play(me) {
  me.node = ctx.createBufferSource();
  me.node.buffer = me.buf;
  me.node.playbackRate.value = RATE;
  me.node.connect(analyser);
  me.node.start(0, Math.min(me.at, me.buf.duration));
}
function silence(me) { try { me.node?.stop(); } catch {} me.node = null; }
function finish(me) { current = null; silence(me); me.onEnd?.(true); }
export function stop() { const me = current; if (!me) return; current = null; me.cancel?.(); me.onEnd?.(false); }
export function togglePause() {
  const me = current;
  if (!me) return false;
  me.paused = !me.paused;
  if (me.paused) silence(me); else if (me.buf) play(me);
  return me.paused;
}
export const speaking = () => !!current && !current.paused;

// Sound effects -------------------------------------------------------------
function tone(from, to, dur, vol, type = 'sine', delay = 0) {
  if (!sound.on || !sound.ready) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function noise(dur, vol, from, to, q = 1) {
  if (!sound.on || !sound.ready) return;
  const t = ctx.currentTime, n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.buffer = b;
  n.connect(f).connect(g).connect(master);
  n.start();
}
export const sfx = {
  key: () => noise(0.035, 0.10 + Math.random() * 0.05, 1900 + Math.random() * 900, 900, 1.4),
  enter: () => { noise(0.07, 0.2, 1100, 420, 1); tone(150, 90, 0.08, 0.08); },
  line: () => tone(620, 760, 0.05, 0.02),
  melt: () => { noise(1.1, 0.10, 240, 1700, 2.5); tone(70, 210, 1.0, 0.13); },
  plop: () => { tone(210, 640, 0.13, 0.16); tone(420, 980, 0.09, 0.05, 'sine', 0.05); },
  hop: () => tone(300, 560, 0.1, 0.07),
  poke: () => tone(520, 190, 0.16, 0.12),
  tick: () => tone(1500, 1100, 0.018, 0.02, 'triangle'),
  slide: () => noise(0.22, 0.035, 500, 1500, 1.2),
};
