let ac, on = localStorage.getItem("ff-play-mute") !== "1";
const ctx = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
function tone(f, d = .12, type = "triangle", v = .15, to = f, when = 0) {
  if (!on) return; try { const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d); } catch {}
}
function noise(d = .15, v = .2, f = 1200) {
  if (!on) return; try { const a = ctx(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); q.type = "lowpass"; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(a.destination); s.start(); } catch {}
}
export const sound = {
  get on() { return on; }, toggle() { on = !on; localStorage.setItem("ff-play-mute", on ? "0" : "1"); return on; }, unlock: () => on && ctx(),
  tick: (p = 1) => tone(900 * p, .04, "square", .05), knock: (v = .2) => noise(.07, v, 1800), pop: () => tone(300, .12, "sine", .25, 900), whoosh: () => noise(.35, .12, 700),
  ding: () => { tone(1320, .5, "sine", .16); tone(1980, .5, "sine", .08); }, crack: () => { noise(.12, .5, 3500); setTimeout(() => noise(.08, .3, 2500), 60); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, "triangle", .15, f, i * .09)), lose: () => [330, 262, 196].forEach((f, i) => tone(f, .3, "triangle", .15, f, i * .14)),
  boom: () => { noise(1.1, .9, 500); tone(110, .8, "sine", .5, 30); }, motor: () => tone(160, .08, "sawtooth", .025, 150), glass: () => tone(2300, .15, "sine", .06, 1900),
};
