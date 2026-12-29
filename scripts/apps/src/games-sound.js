// 게임 공통 소리. 음소거 값은 3D 놀이들과 같은 열쇠를 쓴다.
const KEY = "ff-play-mute";
let ac, master, on = true, song = null, timer = 0, step = 0, nextT = 0;
try { on = localStorage.getItem(KEY) !== "1"; } catch {}
const ctx = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createDynamicsCompressor(); master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); return ac; };
export function tone(f, d = .12, type = "triangle", v = .15, to = f, when = 0) {
  if (!on || !f) return; try { const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); } catch {}
}
export function noise(d = .15, v = .2, f = 1200, type = "lowpass", when = 0) {
  if (!on) return; try { const a = ctx(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); q.type = type; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(master); s.start(a.currentTime + when); } catch {}
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
/** 녹음한 소리: 한 파일에 이어 붙인 것을 받아 두고 [시작, 길이]만큼 튼다 */
const bufs = new Map(); let talk = null;
export const loadClip = (url) => { if (!bufs.has(url)) bufs.set(url, fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => ctx().decodeAudioData(b)).catch(() => { bufs.delete(url); return null; })); return bufs.get(url); };
export async function playClip(url, [from, dur], v = 1) { if (!on) return; const t0 = performance.now(), b = await loadClip(url); if (!b || !on || performance.now() - t0 > 900) return; try { talk?.stop(); } catch {} try { const a = ctx(), s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(master); s.start(0, from, dur); talk = s; } catch {} }
export const sound = {
  get on() { return on; },
  toggle() { on = !on; try { localStorage.setItem(KEY, on ? "0" : "1"); } catch {} if (!on) this.halt(); else if (song) this.play(song); return on; },
  unlock() { if (on) try { ctx(); } catch {} },
  tick: (p = 1) => tone(900 * p, .04, "square", .04), knock: (v = .2) => noise(.07, v, 1800), pop: (p = 1) => tone(300 * p, .12, "sine", .22, 900 * p), whoosh: () => noise(.3, .12, 800),
  ding: (p = 1) => { tone(1320 * p, .4, "sine", .12); tone(1980 * p, .4, "sine", .06); }, crack: () => { noise(.12, .4, 3500); noise(.08, .25, 2500, "lowpass", .06); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, "triangle", .15, f, i * .09)), lose: () => [330, 262, 196].forEach((f, i) => tone(f, .3, "triangle", .15, f, i * .14)),
  boom: () => { noise(.7, .6, 500); tone(110, .5, "sine", .4, 30); }, jump: () => tone(280, .16, "triangle", .16, 620), hit: () => { noise(.18, .45, 900); tone(180, .22, "square", .08, 60); },
  /** song: {bpm, lead:[미디 번호 또는 0], bass:[...], drum:"x.o."}  8분음표 한 칸 */
  play(s) { song = s; this.halt(); if (!on) return; try { ctx(); } catch { return; } step = 0; nextT = ac.currentTime + .05; timer = setInterval(() => { const L = 30 / (song.bpm * (song.rate || 1)); while (nextT < ac.currentTime + .18) { const w = nextT - ac.currentTime, a = song.lead[step % song.lead.length], b = song.bass[step % song.bass.length], d = (song.drum || "")[step % (song.drum?.length || 1)]; if (a) tone(hz(a), L * 1.5, song.wave || "triangle", .045, hz(a), Math.max(0, w)); if (b) tone(hz(b), L * 1.7, "sine", .085, hz(b), Math.max(0, w)); if (d === "x") tone(120, .09, "sine", .13, 45, Math.max(0, w)); if (d === "o") noise(.05, .045, 5000, "highpass", Math.max(0, w)); step++; nextT += L; } }, 60); },
  halt() { clearInterval(timer); timer = 0; }, stop() { this.halt(); song = null; },
};
