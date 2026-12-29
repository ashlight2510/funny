// 게임 공통 틀: 시작/일시정지/끝 화면, 소리 버튼, 최고 기록, 공유, 이어하기 도장
import { $, $$, el, share, copy, toast, store, today, calm } from "../../../public/assets/kit/kit.js";
import { sound } from "./games-sound.js";
export { $, $$, el, share, copy, toast, store, today, calm, sound };
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const num = (n) => Math.round(n).toLocaleString("ko-KR");
/** 같은 씨앗이면 어느 기기에서나 같은 순서 */
export function rng(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffle(a, r = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const vibrate = (p) => { try { if (sound.on) navigator.vibrate?.(p); } catch {} };
/** 옛 앱은 숫자를 그대로 저장했다. 옛 열쇠도 함께 읽어 큰 값을 쓴다. */
export function bestOf(key, old = []) { let b = +store.get(key, 0) || 0; for (const k of old) { const v = Number(store.get(k, 0)); if (v > b) b = v; } return { get v() { return b; }, put(n) { if (n > b) { b = n; store.set(key, n); return true; } return false; } }; }
/** 매일 한 번 이상 하면 이어지는 도장 */
export function days(slug) {
  const key = `ff-days-${slug}`, list = () => store.get(key, []) || [], back = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return today(d); };
  const run = () => { const s = new Set(list()); let n = 0, i = s.has(today()) ? 0 : 1; while (s.has(back(i))) { n++; i++; } return n; };
  return { mark() { const l = list(); if (!l.includes(today())) store.set(key, [...l, today()].slice(-120)); return run(); }, run, has: (d) => list().includes(d),
    row() { const n = run(), s = new Set(list()); return el("div", { class: "stamps", role: "img", "aria-label": `${n}일째 이어서 했어요` }, ...Array.from({ length: 7 }, (_, i) => { const d = back(6 - i); return el("span", { class: s.has(d) ? "on" : "" }, String(+d.slice(8))); })); } };
}
/** 친구가 보낸 링크(#beat=1284&m=daily&d=2026-12-22)의 기록. 링크에 적힌 값일 뿐이라 화면에서도 "친구가 보낸 기록"이라고만 쓴다. */
export function challenge() { const h = new URLSearchParams(location.hash.slice(1)), n = Math.floor(Number(h.get("beat"))); return n > 0 && n < 1e8 ? { n, mode: h.get("m"), day: h.get("d") } : null; }
export const beatUrl = (n, mode) => `${location.origin}${location.pathname}#beat=${Math.floor(n)}${mode ? `&m=${mode}${mode === "daily" ? `&d=${today()}` : ""}` : ""}`;
export function muteButton() { const b = $("#mute"); if (!b) return; const p = () => { b.textContent = sound.on ? "소리 켜짐" : "소리 꺼짐"; b.setAttribute("aria-pressed", String(sound.on)); }; p(); b.addEventListener("click", () => { sound.toggle(); p(); }); }
/**
 * o: {slug, start(mode), pause(), resume(), song, keys:{code: fn(down)}}
 * 화면: #stage 안에 #ov(덮개), .hud 는 게임이 직접 만든다.
 */
export function createGame(o) {
  const host = $("#stage"), ov = $("#ov"), pb = $("#pause"); let state = "idle", mode = null; const rival = challenge();
  muteButton();
  const show = (...kids) => { ov.replaceChildren(el("div", { class: "sheet" }, ...kids)); ov.hidden = false; };
  const set = (s) => { state = s; host.classList.toggle("on", s === "play"); host.dataset.state = s; if (pb) { pb.disabled = s !== "play" && s !== "pause"; pb.textContent = s === "pause" ? "계속하기" : "잠깐 멈춤"; } };
  // 화면 아래 붙는 광고가 게임 판을 덮으면 잘못 누르게 된다. 판 아래쪽이 광고 위로 올라오게 스크롤을 맞춘다(광고가 늦게 뜨면 그때 한 번 더).
  let watch = 0; const floor = () => { const q = $('ins.adsbygoogle[data-anchor-status="displayed"]')?.getBoundingClientRect(); return q && q.height && q.top > innerHeight / 2 ? q.top : innerHeight; };
  const seat = () => { const r = host.getBoundingClientRect(), f = floor(); if (r.top >= 0 && r.bottom <= f + 4) return; const h = ($(".gt") || host).getBoundingClientRect(); scrollBy({ top: r.bottom - h.top + 8 <= f ? h.top : Math.min(r.top - 4, Math.max(h.top, r.bottom - f + 8)), behavior: "instant" }); };
  const g = {
    host, sound, get state() { return state; }, get playing() { return state === "play"; }, get mode() { return mode; },
    show, hide() { ov.hidden = true; ov.replaceChildren(); },
    start(m = mode) { mode = m; g.passed = false; sound.unlock(); g.hide(); set("play"); if (o.song) sound.play(o.song); seat(); clearInterval(watch); if (floor() === innerHeight) watch = setInterval(() => { if (floor() < innerHeight) { clearInterval(watch); if (state === "play") seat(); } }, 700); document.activeElement?.blur?.(); o.start(m); },
    pause(auto) { if (state !== "play") return; set("pause"); sound.halt(); o.pause?.(); show(el("h2", {}, "잠깐 멈췄어요"), auto ? el("p", {}, "화면을 벗어나서 자동으로 멈췄어요.") : null, el("button", { class: "btn main huge wide", type: "button", onclick: g.resume }, "계속하기"), el("button", { class: "btn wide", type: "button", onclick: () => g.start(mode) }, "처음부터 다시")); $("button", ov).focus({ preventScroll: true }); },
    resume() { if (state !== "pause") return; g.hide(); set("play"); if (o.song) sound.play(o.song); o.resume?.(); },
    /** 결과 화면. text 는 공유할 문장 */
    over(kids, text, { score, url = score ? beatUrl(score, mode) : undefined, again = "다시 하기", delay = 500, send = share } = {}) {
      set("over"); sound.stop(); const guard = performance.now() + delay;
      setTimeout(() => { if (state !== "over") return; show(...kids, el("div", { class: "row" }, el("button", { class: "btn main huge", type: "button", id: "again", onclick: () => performance.now() > guard + 250 && g.start(mode) }, again)), el("div", { class: "row" }, el("button", { class: "btn", type: "button", onclick: () => send(text, url) }, "결과 공유하기"), el("button", { class: "btn", type: "button", onclick: () => { set("idle"); home(); } }, "처음 화면"))); }, delay);
    },
    home() { set("idle"); home(); },
    /** 점수가 바뀔 때마다 부르면 친구 기록을 넘는 순간을 알려 준다 */
    score(n) { if (rival && !g.passed && n > rival.n) { g.passed = true; return true; } return false; }, get rival() { return rival; },
  };
  const tpl = $("#home"), home = () => { ov.replaceChildren(tpl.content.cloneNode(true)); ov.hidden = false; $$("[data-start]", ov).forEach((b) => b.addEventListener("click", () => g.start(b.dataset.start || null))); if (rival) $(".sheet", ov).prepend(el("p", { class: "rival" }, rival.mode === "daily" && rival.day !== today() ? "지난 날의 오늘 코스 링크예요. 오늘 코스로 겨뤄 보세요." : `친구가 보낸 기록 ${num(rival.n)}${o.unit || "점"}, 넘을 수 있어요?`)); o.home?.(ov); };
  g.ready = () => { set("idle"); home(); host.classList.add("ready"); };
  pb?.addEventListener("click", () => (state === "pause" ? g.resume() : g.pause()));
  document.addEventListener("visibilitychange", () => document.hidden && g.pause(true)); addEventListener("blur", () => !document.hasFocus() && state === "play" && o.blur !== false && g.pause(true));
  const typing = (t) => /INPUT|TEXTAREA|SELECT/.test(t.tagName);
  addEventListener("keydown", (e) => {
    if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.code === "KeyP" || e.code === "Escape") && (state === "play" || state === "pause")) { e.preventDefault(); if (!e.repeat) state === "play" ? g.pause() : g.resume(); return; }
    if (state === "play") { const f = o.keys?.[e.code]; if (f) { e.preventDefault(); if (!e.repeat || f.repeat) f(true, e); } return; }
    if ((e.code === "Space" || e.code === "Enter") && !e.repeat && !/BUTTON|A|SUMMARY/.test(e.target.tagName)) { const b = $(".btn.main", ov); if (b && !ov.hidden) { e.preventDefault(); b.click(); } }
  });
  addEventListener("keyup", (e) => { const f = o.keys?.[e.code]; if (f?.up) f(false, e); });
  window.__g = g; return g;
}
/** 누르고 있는 동안을 알려 주는 키: hold((down)=>...) */
export const hold = (f) => Object.assign((d) => f(d), { up: true }), rep = (f) => Object.assign((d) => d && f(), { repeat: true }), tap = (f) => (d) => d && f();
export const noGL = () => { $("#ov").replaceChildren(el("div", { class: "sheet" }, el("p", {}, "이 브라우저에서는 3D 화면을 켤 수 없어요. 크롬이나 사파리 최신 버전에서 열어 주세요."))); };
