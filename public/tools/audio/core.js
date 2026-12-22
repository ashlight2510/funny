// 소리·영상 도구가 함께 쓰는 부품: 열기, 듣기, 파형, WAV/MP3 저장. 모든 처리는 이 기기 안에서 한다.
import { $, el } from "/assets/kit/kit.js?v=8a978e3a";
/* 외부 라이브러리: 버전 고정 + SHA-384 확인. lamejs LGPL-3.0, mediabunny MPL-2.0, leaflet BSD-2 */
const CDN = ["https://cdn.jsdelivr.net/npm/", "https://unpkg.com/"], LIBS = {
  lame: ["@breezystack/lamejs@1.2.7/dist/lamejs.js", "hiBuvmpAI5CCrOR1ES1bQl4XU3Sva3B1gC3Dj536CHSwOIldRor8cgI4g+GhYQXF"],
  media: ["mediabunny@1.66.8/dist/bundles/mediabunny.min.mjs", "Beo3SiGBDl8fGofUYw5nV0txFpcr11jjfjtbG4ksUxkJfCNUCI1VfX7uirqYnvAt"],
};
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
export const libUrl = (name) => once("u:" + name, async () => {
  const [path, hash] = LIBS[name];
  for (const base of CDN) try { const r = await fetch(base + path, { integrity: "sha384-" + hash }); if (r.ok) return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "text/javascript" })); } catch {}
  throw new Error("저장에 필요한 프로그램을 내려받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.");
});
export const libModule = (name) => once("m:" + name, async () => import(await libUrl(name)));

export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
/** 3:07 또는 3:07.4 */
export const clock = (s, d = 0) => { s = Math.max(0, d ? Math.round(s * 10 ** d) / 10 ** d : Math.floor(s + 1e-6)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = (s % 60).toFixed(d).padStart(d ? 3 + d : 2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
/** "1:23.4", "83.4" → 초 */
export const unclock = (t) => { const p = String(t).trim().split(":").map(Number); return p.length && p.length < 4 && p.every((x) => Number.isFinite(x) && x >= 0) ? p.reduce((a, x) => a * 60 + x, 0) : NaN; };
export const spoken = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return [h && h + "시간", m && m + "분", (s % 60 || s < 60) && s % 60 + "초"].filter(Boolean).join(" "); };

/** 도구 영역이 갑자기 짧아져 아래 광고가 손가락 밑으로 올라오지 않게 가장 컸던 높이를 지킨다 */
export function hold(node = $("#tool")) { let w = 0, h = 0; new ResizeObserver(() => { if (node.clientWidth !== w) { w = node.clientWidth; h = 0; node.style.minHeight = ""; } const x = Math.ceil(node.getBoundingClientRect().height); if (x > h) { h = x; node.style.minHeight = h + "px"; } }).observe(node); }

let ac;
/** 소리를 내는 곳. 반드시 누른 순간에 처음 부른다 */
export function audio() { if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {} ac = new (window.AudioContext || window.webkitAudioContext)(); } if (ac.state !== "running") ac.resume(); return ac; }

const text = (u, a, b) => String.fromCharCode(...u.subarray(a, b));
/** 원본의 샘플레이트. 모르면 48000 */
export async function rateOf(file) {
  const u = new Uint8Array(await file.slice(0, 262144).arrayBuffer()), v = new DataView(u.buffer);
  try {
    if (text(u, 0, 4) === "RIFF") { for (let o = 12; o < u.length - 16; o += 8 + v.getUint32(o + 4, true)) if (text(u, o, o + 4) === "fmt ") return v.getUint32(o + 12, true); }
    if (text(u, 0, 4) === "fLaC") return (u[18] << 12) | (u[19] << 4) | (u[20] >> 4);
    if (text(u, 4, 8) === "ftyp") { const at = [...[u, new Uint8Array(await file.slice(Math.max(0, file.size - 1048576)).arrayBuffer())]]; for (const b of at) for (let i = 4; i < b.length - 32; i++) if (b[i] === 0x6d && b[i + 1] === 0x70 && b[i + 2] === 0x34 && b[i + 3] === 0x61) return (b[i + 28] << 8) | b[i + 29]; }
    let o = text(u, 0, 3) === "ID3" ? 10 + ((u[6] << 21) | (u[7] << 14) | (u[8] << 7) | u[9]) : 0; let b = u; if (o > u.length - 4000) { b = new Uint8Array(await file.slice(o, o + 4096).arrayBuffer()); o = 0; }
    for (; o < b.length - 4; o++) if (b[o] === 255 && (b[o + 1] & 0xe0) === 0xe0 && (b[o + 1] & 6) && (b[o + 2] >> 2 & 3) < 3) { const r = [44100, 48000, 32000][b[o + 2] >> 2 & 3]; return [r / 4, 0, r / 2, r][b[o + 1] >> 3 & 3] || 48000; }
  } catch {} return 48000;
}
const usable = (r) => r >= 32000 && r <= 48000 ? r : r === 88200 ? 44100 : r === 22050 || r === 11025 ? 44100 : 48000;
export const MAX_SECONDS = /Mobi|Android|iP(hone|ad)/.test(navigator.userAgent) ? 40 * 60 : 3 * 3600;
export class OpenError extends Error {}
/** 소리 파일(또는 영상 속 소리)을 AudioBuffer로 */
export async function decode(file) {
  if (!file.size) throw new Error("내용이 비어 있는 파일이에요.");
  if (file.size > 1.5e9) throw new Error("파일이 1.5GB를 넘어서 한 번에 열 수 없어요.");
  const rate = usable(await rateOf(file)), buf = await file.arrayBuffer(), C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  try { const b = await new C(2, 1, rate).decodeAudioData(buf); if (!b.length) throw 0; return b; } catch { throw new OpenError("이 브라우저가 열 수 없는 소리 파일이에요. 파일 변환 도구에서 MP3로 바꾼 뒤 다시 넣어 주세요."); }
}
export const ACCEPT = "audio/*,video/*,.mp3,.wav,.m4a,.aac,.flac,.ogg,.opus,.wma,.amr,.aif,.aiff,.mp4,.mov,.webm";

/** 파형용 최댓값 n개 */
export function peaks(chs, n, a = 0, b = chs[0].length) { const out = new Float32Array(n), step = (b - a) / n; for (let i = 0; i < n; i++) { const s = Math.floor(a + i * step), e = Math.max(s + 1, Math.floor(a + (i + 1) * step)), j = Math.max(1, Math.floor((e - s) / 400)); let m = 0; for (const c of chs) for (let k = s; k < e; k += j) { const x = Math.abs(c[k]); if (x > m) m = x; } out[i] = m; } return out; }
export const channels = (b) => Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
export function makeBuffer(chs, rate) { const b = new AudioBuffer({ numberOfChannels: chs.length, length: Math.max(1, chs[0].length), sampleRate: rate }); chs.forEach((c, i) => b.copyToChannel(c, i)); return b; }

/** 간단한 재생기. play(buffer, from, to), stop(), onmove(초), onend */
export class Player {
  constructor(o = {}) { Object.assign(this, { onmove() {}, onstate() {} }, o); this.on = false; }
  play(buffer, from = 0, to = buffer.duration, o = {}) {
    this.stop(true); const a = audio(), s = a.createBufferSource(); s.buffer = buffer; s.loop = !!o.loop; if (o.loop) { s.loopStart = from; s.loopEnd = to; } (o.wire ? o.wire(a, s) : s).connect(a.destination);
    const t0 = a.currentTime + .03; o.loop ? s.start(t0, from) : s.start(t0, from, Math.max(.01, to - from)); this.src = s; this.on = true; this.onstate(true);
    const move = () => { if (this.src !== s) return; const p = a.currentTime - t0; if (!o.loop && p >= to - from) { this.stop(); this.onmove(to, true); return; } this.onmove(from + Math.max(0, o.loop ? p % (to - from) : p)); this.raf = requestAnimationFrame(move); }; move();
    s.onended = () => { if (this.src === s) { this.stop(); this.onmove(to, true); } };
  }
  stop(quiet) { cancelAnimationFrame(this.raf); const s = this.src; this.src = null; if (s) { s.onended = null; try { s.stop(); } catch {} } if (this.on) { this.on = false; if (!quiet) this.onstate(false); } }
}

/* ---------- 저장 ---------- */
const head = (ch, rate, bytes) => { const v = new DataView(new ArrayBuffer(44)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, "RIFF"); v.setUint32(4, 36 + bytes, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, bytes, true); return v.buffer; };
export function pcm16(chs) { const n = chs[0].length, c = chs.length, o = new Int16Array(n * c); for (let k = 0; k < c; k++) { const x = chs[k]; for (let i = 0, j = k; i < n; i++, j += c) { const s = x[i]; o[j] = s >= 1 ? 32767 : s <= -1 ? -32768 : Math.round(s * 32767); } } return o; }
/** 덩어리로 나눠 읽기: {ch, rate, total, chunks} */
export function fromBuffer(b, mono) { const chs = channels(b).slice(0, 2), N = b.sampleRate * 8; return { ch: mono ? 1 : chs.length, rate: b.sampleRate, total: b.length, async *chunks() { for (let i = 0; i < b.length; i += N) { const part = chs.map((c) => c.slice(i, i + N)); yield mono ? [mix(part)] : part; } } }; }
const mix = (p) => { if (p.length === 1) return p[0]; const o = new Float32Array(p[0].length); for (let i = 0; i < o.length; i++) o[i] = (p[0][i] + p[1][i]) / 2; return o; };
/** 큰 WAV는 통째로 열지 않고 조금씩 읽는다. 읽을 수 없는 WAV면 null */
export async function fromWav(file, mono) {
  const h = await file.slice(0, 1048576).arrayBuffer(), v = new DataView(h), u = new Uint8Array(h); if (u.length < 44 || text(u, 0, 4) !== "RIFF" || text(u, 8, 12) !== "WAVE") return null; let f, at = 0, size = 0;
  for (let o = 12; o < u.length - 8;) { const id = text(u, o, o + 4), n = v.getUint32(o + 4, true); if (id === "fmt ") { let tag = v.getUint16(o + 8, true); if (tag === 0xfffe) tag = v.getUint16(o + 32, true); f = { tag, ch: v.getUint16(o + 10, true), rate: v.getUint32(o + 12, true), bits: v.getUint16(o + 22, true) }; } if (id === "data") { at = o + 8; size = Math.min(n || Infinity, file.size - at); break; } o += 8 + n + (n & 1); }
  if (!f || !at || ![32000, 44100, 48000].includes(f.rate) || f.ch < 1 || f.ch > 2 || !(f.tag === 1 && [16, 24, 32].includes(f.bits) || f.tag === 3 && f.bits === 32)) return null;
  const by = f.bits / 8, fr = by * f.ch, total = Math.floor(size / fr), N = f.rate * 8;
  return { ch: mono ? 1 : f.ch, rate: f.rate, total, async *chunks() { for (let i = 0; i < total; i += N) {
    const n = Math.min(N, total - i), d = new DataView(await file.slice(at + i * fr, at + (i + n) * fr).arrayBuffer()), out = Array.from({ length: f.ch }, () => new Float32Array(n));
    for (let k = 0, o = 0; k < n; k++) for (let c = 0; c < f.ch; c++, o += by) out[c][k] = f.tag === 3 ? d.getFloat32(o, true) : by === 2 ? d.getInt16(o, true) / 32768 : by === 3 ? (d.getInt16(o + 1, true) * 256 + d.getUint8(o)) / 8388608 : d.getInt32(o, true) / 2147483648;
    yield mono ? [mix(out)] : out; } } };
}
export async function toWav(src, onp = () => {}) { const parts = []; let done = 0; for await (const c of src.chunks()) { parts.push(pcm16(c)); done += c[0].length; onp(done / src.total); await new Promise((r) => setTimeout(r)); } const bytes = done * src.ch * 2; if (bytes > 4e9) throw new Error("WAV는 4GB를 넘을 수 없어요. MP3로 저장해 주세요."); return new Blob([head(src.ch, src.rate, bytes), ...parts], { type: "audio/wav" }); }
/** MP3 저장은 워커에서. stop.v 가 참이 되면 그만둔다 */
export async function toMp3(src, kbps = 192, onp = () => {}, stop = {}) {
  const url = await libUrl("lame"), w = new Worker("/tools/audio/mp3.js?v=2ef8c33f", { type: "module" }), parts = []; let wake, fail;
  w.onmessage = ({ data }) => { if (data.error) fail?.(new Error("MP3로 저장하지 못했어요. 다시 해 보세요.")); else { if (data.mp3?.length) parts.push(data.mp3); wake?.(); } }; w.onerror = () => fail?.(new Error("MP3로 저장하지 못했어요. 새로고침한 뒤 다시 해 보세요."));
  const ask = (m, tr = []) => new Promise((ok, no) => { wake = ok; fail = no; w.postMessage(m, tr); });
  try { await ask({ start: { url, ch: src.ch, rate: src.rate, kbps } }); let done = 0; for await (const c of src.chunks()) { if (stop.v) throw new Error("멈췄어요."); done += c[0].length; await ask({ pcm: c }, c.map((x) => x.buffer)); onp(done / src.total); } await ask({ end: 1 }); } finally { w.terminate(); }
  return new Blob(parts, { type: "audio/mpeg" });
}
/** 캔버스를 화면 배율에 맞춰 다시 그린다 */
export function fit(cv, draw) { const go = () => { const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!r.width) return; const w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, r.width, r.height); draw(g, r.width, r.height); }; new ResizeObserver(go).observe(cv); return go; }
export { $, el };
