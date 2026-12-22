// 파티 게임 공통: 이름 칸, 난수, 동물 말, 소리
import { $, el, store } from "/assets/kit/kit.js";
export function rint(n) { const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; }
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const T = "office-animal chat-style travel-type spending-type investor-type fight-style dessert-love sleep-type delay-type friend-role burnout-test homebody-test".split(" ");
export const pet = (i) => `/assets/quiz/pets/${T[i % T.length]}-${1 + Math.floor(i / T.length) % 4}.jpg`;
export const COLORS = ["#ff4b33", "#2aa9e0", "#16b892", "#ffb81c", "#ff8fa8", "#8fd14f", "#f27b21", "#17384a"];
/** 이름 입력. 뽑기 놀이와 같은 이름 목록을 함께 쓴다. */
export function names(sel, { max = 20, onChange, def = "민지, 현우, 서연, 준호" } = {}) {
  const t = $(sel), KEY = "ff-play-names", raw = () => { try { return localStorage.getItem(KEY); } catch { return null; } }; t.value = raw() || def.split(", ").join("\n");
  const get = () => t.value.split(/[\n,]/).map((s) => s.trim().slice(0, 12)).filter(Boolean).slice(0, max), note = el("small", { "aria-live": "polite" }); t.after(note);
  const paint = () => { const n = get().length; note.textContent = `${n}명. 한 줄에 한 명씩, ${max}명까지. 이 기기에만 저장돼요.`; };
  t.addEventListener("input", () => { try { localStorage.setItem(KEY, t.value); } catch {} paint(); onChange?.(get()); }); paint(); return get;
}
let ac; const muted = () => store.get("ff-party-mute", false);
export function beep(f = 660, d = .1, v = .12, when = 0, type = "triangle") { if (muted()) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch {} }
export const win = () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .25, .12, i * .09)), buzz = () => beep(170, .5, .16, 0, "sawtooth");
export function muteBtn(sel) { const b = $(sel), p = () => { b.textContent = muted() ? "소리 꺼짐" : "소리 켜짐"; b.setAttribute("aria-pressed", !muted()); }; p(); b.onclick = () => { store.set("ff-party-mute", !muted()); p(); }; }
