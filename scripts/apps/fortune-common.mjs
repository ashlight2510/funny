// 운세·위로·속담 앱 10개(fortune hwatu saju hand wisdom temple motivate heal joke today)가 함께 쓰는 조각
import fs from "node:fs"; import path from "node:path"; import { ROOT, SITE, ver, page, write } from "../kit/shell.mjs";
/** 브라우저에서 도는 도우미. 글자로 옮겨 각 페이지에 들어간다. */
function helpers(K) {
  const { el, today, toast } = K;
  /** 같은 씨앗이면 언제나 같은 순서 */
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
  const dayNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const back = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return today(d); };
  /** 날마다 하나씩, 목록이 다 돌 때까지 겹치지 않게 */
  const daily = (list, seed, no = dayNo()) => { const n = list.length, r = Math.floor(no / n); return list[shuffle([...list.keys()], rng(seed + ":" + r))[no % n]]; };
  /** 한번 커진 자리는 줄이지 않는다. 아래 광고가 누르던 자리로 올라오지 않게 */
  const held = new Map(); function hold(e) { e.style.alignContent = "start"; const w = innerWidth; let o = held.get(e); if (!o) { held.set(e, o = { w, h: 0 }); new ResizeObserver(() => hold(e)).observe(e); } if (o.w !== w) { o.w = w; o.h = 0; e.style.minHeight = ""; } const h = e.offsetHeight; if (h > o.h) { o.h = h; e.style.minHeight = h + "px"; } }
  const hash = () => new URLSearchParams(location.hash.slice(1));
  const link = (o) => location.origin + location.pathname + "#" + new URLSearchParams(o);
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  /** 줄바꿈하며 쓰기. 쓴 줄 수만큼 내려간 y 를 돌려준다 */
  function text(g, s, x, y, w, px, { font = "Gowun Dodum", lh = 1.45, color = "#0e2230", align = "left", max = 9, bold = "400" } = {}) {
    g.font = `${bold} ${px}px "${font}", sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "alphabetic"; const lines = []; let cur = "";
    for (const word of String(s).split(/(\s+|\n)/)) { if (word === "\n") { lines.push(cur); cur = ""; continue; } if (g.measureText(cur + word).width <= w) { cur += word; continue; } if (cur.trim()) lines.push(cur); cur = word.trimStart(); while (g.measureText(cur).width > w) { let n = cur.length; while (n > 1 && g.measureText(cur.slice(0, n)).width > w) n--; lines.push(cur.slice(0, n)); cur = cur.slice(n); } }
    if (cur.trim()) lines.push(cur); lines.slice(0, max).forEach((l) => { y += px * lh; g.fillText(l.trim(), x, y - px * (lh - 1) * .5); }); return y;
  }
  /** 그림 한 장 만들기. 휴대폰은 공유 창, 컴퓨터는 저장 */
  async function poster(name, draw, w = 1080, h = 1350, extra = "") {
    const chars = [...new Set(document.querySelector("main").textContent + extra)].join("");
    await Promise.all(["Black Han Sans", "Jua", "Gowun Dodum"].map((f) => document.fonts.load(`40px "${f}"`, chars))).catch(() => {});
    const c = el("canvas", { width: w, height: h }), g = c.getContext("2d"); await draw(g, w, h); if (window.__poster) return window.__poster(c);
    const b = await new Promise((r) => c.toBlob(r, "image/png")); if (!b) return toast("그림을 만들지 못했어요."); const f = new File([b], `${name}.png`, { type: "image/png" });
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = el("a", { href: URL.createObjectURL(b), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("그림을 저장했어요.");
  }
  let ac; const snd = { on: K.store.get("ff-play-mute", 0) != 1,
    tone(f, d = .3, v = .15, type = "sine", to = f, at = 0) { if (!snd.on) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch {} },
    button(b) { const p = () => { b.textContent = snd.on ? "소리 켜짐" : "소리 꺼짐"; b.setAttribute("aria-pressed", String(snd.on)); }; p(); b.addEventListener("click", () => { snd.on = !snd.on; K.store.set("ff-play-mute", snd.on ? 0 : 1); p(); }); } };
  return { rng, shuffle, pick, dayNo, back, daily, hold, hash, link, josa, text, poster, snd };
}
/** 페이지 안에 넣을 스크립트 */
export const run = (app, data = {}) => `<script type="module">import * as K from "${ver("/assets/kit/kit.js")}";\nconst H = (${helpers})(K);\n(${app})(K, H, ${JSON.stringify(data).replace(/</g, "\\u003c")});</script>`;
export const TOAST = `<p id="toast" class="toast" role="status"></p>`;
/** 옛 하위 페이지를 앱 첫 화면으로 */
export function moved(slug, files) {
  const u = `${SITE}/tools/${slug}/`;
  for (const f of files) fs.writeFileSync(path.join(ROOT, "public/tools", slug, f), `<!DOCTYPE html>\n<html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>새 주소로 옮겼어요 | FunnyFunny Cloud</title><meta name="description" content="새로 만든 페이지로 이동합니다." /><meta name="robots" content="noindex,follow" /><link rel="canonical" href="${u}" /><meta http-equiv="refresh" content="0;url=${u}" /></head><body><p><a href="${u}">새로 만든 페이지로 가기</a></p></body></html>\n`);
}
export const make = (o) => { const og = `/tools/${o.slug}/og.jpg`; write(o.slug, page({ ...o, image: fs.existsSync(path.join(ROOT, "public", og)) ? og : undefined })); console.log(o.slug, "ok"); };
