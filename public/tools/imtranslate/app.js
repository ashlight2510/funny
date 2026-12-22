import { $, el, copy } from "/assets/kit/kit.js?v=8a978e3a";
import { intake, openImage, draw, free, canvas, encode, save, shareButton, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { recognize, LANGS } from "/tools/ocr/engine.js?v=1f75e0d7";
const NAME = { ko: "한국어", en: "영어", ja: "일본어", zh: "중국어", vi: "베트남어", th: "태국어", fr: "프랑스어", es: "스페인어" }, CODE = { zh: "zh-CN" }, memo = new Map(), bytes = (s) => new TextEncoder().encode(s).length;
let pic = null, blocks = [], orig = false, busy = false, fresh;
const err = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; }, step = (t, p) => { $("#prog").hidden = false; $("#pt").textContent = t; $("#pb").style.width = `${p * 100}%`; }, done = () => { $("#prog").hidden = true; };
const opened = (photo) => { $("#work").hidden = false; $("#empty").hidden = true; $("#top").classList.remove("cols"); $("#drop").classList.add("small"); $("#picSide").hidden = !photo; $("#work").classList.toggle("cols", photo); };
async function read(file) {
  if (busy) return; busy = true; err("");
  try { step("사진을 준비하고 있어요", 0); if (file) { const b = await openImage(file), k = Math.min(1, 2600 / Math.max(b.width, b.height)); free(pic); pic = draw(b, b.width * k, b.height * k, "#fff"); free(b); } blocks = []; orig = false; opened(true); list(); paint(); const lines = await recognize(pic, LANGS[$("#from").value], step); blocks = group(lines); if (!blocks.length) err(`${NAME[$("#from").value]} 글자를 찾지 못했어요. 사진 속 언어를 맞게 골랐는지 확인하고, 더 크고 선명한 사진으로 해 보세요.`); }
  catch (e) { err(errText(e)); } busy = false; done(); list(); paint(); if (blocks.length && innerWidth < 820) $("#work").scrollIntoView({ behavior: "smooth" });
}
/** 이어지는 문장은 한 덩어리로, 메뉴처럼 짧은 줄은 줄마다 따로 */
function group(lines) {
  const out = [], cjk = /ja|zh/.test($("#from").value); let last = null; for (const l of lines) { const b = out.at(-1); if (b && last.para === l.para && last.w > b.w * .8 && last.w > pic.width * .35 && l.y - (last.y + last.h) < last.h * .75 && !(!cjk && /^[A-Z0-9]/.test(l.text) && last.w < b.w * .92) && !/[.!?。！？:]$/.test(last.text) && Math.abs(l.h - last.h) < last.h * .5) { b.text += (cjk ? "" : " ") + l.text; const x1 = Math.max(b.x + b.w, l.x + l.w), y1 = Math.max(b.y + b.h, l.y + l.h); b.x = Math.min(b.x, l.x); b.y = Math.min(b.y, l.y); b.w = x1 - b.x; b.h = y1 - b.y; b.n++; } else out.push({ text: l.text, x: l.x, y: l.y, w: l.w, h: l.h, n: 1, lh: l.h, tr: "" }); last = l; } return out;
}
const key = (t) => `${$("#from").value}|${$("#to").value}|${t}`, todo = () => blocks.filter((b) => b.text.trim() && !memo.has(key(b.text.trim())));
function list() {
  $("#bl").replaceChildren(...blocks.map((b, i) => el("li", {}, (() => { const t = el("textarea", { rows: 1, "aria-label": `${i + 1}번째 원문`, spellcheck: "false" }); t.value = b.text; t.addEventListener("input", () => { b.text = t.value; b.tr = memo.get(key(b.text.trim())) || ""; b.p.textContent = b.tr || "다시 번역해 주세요"; notice(); }); t.addEventListener("change", paint); return t; })(), b.p = el("p", b.tr ? { contenteditable: "true", role: "textbox", "aria-label": `${i + 1}번째 번역, 고칠 수 있어요`, spellcheck: "false", oninput: () => { b.tr = b.p.textContent; memo.set(key(b.text.trim()), b.tr); paint(); } } : {}, b.tr || "아직 번역하지 않았어요"), el("div", { class: "b" }, el("button", { type: "button", class: "link", onclick: () => copy(b.tr || b.text) }, "복사"), el("button", { type: "button", class: "link", "aria-label": `${i + 1}번째 글 빼기`, onclick: () => { blocks.splice(i, 1); list(); paint(); } }, "빼기"))))); notice();
}
function notice() {
  const t = todo(), n = t.reduce((s, b) => s + [...b.text.trim()].length, 0), any = blocks.some((b) => b.tr); $("#tell").hidden = !blocks.length; $("#tell").replaceChildren(...(n ? [el("b", {}, `아래 글자 ${n.toLocaleString()}자를 번역 서비스 MyMemory(이탈리아)로 보내요.`), " 사진은 보내지 않아요. 이름이나 전화번호, 계좌번호가 보이면 지운 뒤 번역하세요."] : ["번역이 끝났어요. 어색한 번역은 눌러서 바로 고칠 수 있고, 사진에도 반영돼요."])); $("#go").hidden = !blocks.length || !n; $("#go").textContent = any ? "고친 줄 번역하기" : `${NAME[$("#to").value]}로 번역하기`; for (const id of ["flip", "save", "send", "cp"]) $("#" + id).disabled = !any; fresh?.();
}
const chop = (t) => { const out = []; let s = ""; for (const w of t.split(/(?<=[.!?。！？\n])\s*|(?<=\s)/)) { for (const p of bytes(w) > 440 ? w.match(/[\s\S]{1,140}/gu) : [w]) { if (bytes(s + p) > 440) { out.push(s); s = ""; } s += p; } } if (s.trim()) out.push(s); return out; };
// 이용자가 올린 번역이 섞여 있어 첫 결과가 엉뚱할 때가 있다. 기계 번역과 번역가 도구에서 온 결과를 먼저 고른다
function best(d, q) { const score = (m) => { const t = m.translation || ""; return ({ "MT!": 4, MateCat: 3 }[m["created-by"]] || (/wiki|web/i.test(m["created-by"]) ? 0 : 1)) + (+m.quality || 0) / 100 - (/[()]/.test(t) && !/[()]/.test(q) ? 3 : 0) - (t.length > q.length * 3 + 12 ? 2 : 0); }; return (d.matches || []).filter((m) => m.translation && +m.match >= .85 && (m.segment || "").trim().toLowerCase() === q.toLowerCase() || m["created-by"] === "MT!").sort((a, b) => score(b) - score(a))[0]?.translation; }
class Limit extends Error {}
async function call(q) {
  const f = $("#from").value, t = $("#to").value; let r, d; const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  try { r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q.trim())}&langpair=${CODE[f] || f}|${CODE[t] || t}`, { signal: ctl.signal, referrerPolicy: "no-referrer", credentials: "omit" }); d = await r.json().catch(() => null); } catch { throw new Error("번역 서비스에 연결하지 못했어요. 인터넷을 확인하고 잠시 뒤 다시 해 보세요."); } finally { clearTimeout(tm); }
  const s = d?.responseData?.translatedText || ""; if (r.status === 429 || +d?.responseStatus === 429 || d?.quotaFinished === true || /MYMEMORY WARNING|ALL AVAILABLE FREE TRANSLATIONS/i.test(s)) throw new Limit("오늘 이 인터넷 주소에서 쓸 수 있는 무료 번역을 다 썼어요. 내일 다시 하거나, 원문을 복사해 다른 번역기에 붙여넣어 주세요.");
  if (!r.ok || +d?.responseStatus !== 200 || !s) throw new Error("번역 서비스가 이 글을 번역하지 못했어요. 글을 짧게 나누거나 잠시 뒤 다시 해 보세요."); return new DOMParser().parseFromString(best(d, q.trim()) || s, "text/html").body.textContent;
}
async function translate() {
  if (busy) return; if ($("#from").value === $("#to").value) return err("두 언어가 같아요. 번역할 언어를 바꿔 주세요."); busy = true; err(""); $("#go").disabled = true; const t = todo(); let n = 0;
  try { for (const b of t) { step(`${++n} / ${t.length}줄 번역하는 중`, n / t.length); const src = b.text.trim(), k = key(src); if (!memo.has(k)) { const out = []; for (const c of chop(src)) out.push(await call(c)); memo.set(k, out.join(" ")); } b.tr = memo.get(k); b.p.textContent = b.tr; paint(); } } catch (e) { err(e.message); }
  blocks.forEach((b) => { b.tr = memo.get(key(b.text.trim())) || ""; }); busy = false; $("#go").disabled = false; done(); orig = false; list(); paint();
}
const mid = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1] || 0; };
/** 글자 둘레의 바탕색으로 덮고 번역문을 그 자리에 맞춰 쓴다 */
function paint() {
  if (!pic || $("#picSide").hidden) return; const c = $("#cv"); c.width = pic.width; c.height = pic.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(pic, 0, 0); $("#flip").textContent = orig ? "번역 보기" : "원본 보기"; if (orig) return;
  for (const b of blocks) {
    const pad = b.lh * .18, X = Math.max(0, Math.floor(b.x - pad)), Y = Math.max(0, Math.floor(b.y - pad)), w = Math.min(c.width - X, Math.ceil(b.w + pad * 2)), h = Math.min(c.height - Y, Math.ceil(b.h + pad * 2)); if (w < 4 || h < 4) continue; if (!b.tr) { x.strokeStyle = "#ff4b33"; x.lineWidth = Math.max(2, pic.width / 500); x.strokeRect(X, Y, w, h); continue; }
    const px = [], d1 = x.getImageData(X, Y, w, 1).data, d2 = x.getImageData(X, Y + h - 1, w, 1).data; for (const d of [d1, d2]) for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]); const bg = [0, 1, 2].map((k) => mid(px.map((p) => p[k]))); const dark = bg[0] * .3 + bg[1] * .59 + bg[2] * .11 < 140;
    const room = Math.max(w, Math.min(c.width - X - pad, w * 1.5)); let size = Math.min(b.lh * 1.05, h), L; for (; size > 9; size -= Math.max(1, size * .06)) { x.font = `${size}px 'Gowun Dodum','Noto Sans KR',sans-serif`; L = fold(x, b.tr, b.n > 1 ? w : room); if (L.length * size * 1.3 <= Math.max(h, size * 1.35) + 1) break; } const tw = Math.min(room, Math.max(...L.map((s) => x.measureText(s).width)) + pad * 2);
    x.fillStyle = `rgb(${bg})`; x.fillRect(X, Y, Math.max(w, tw), h); x.fillStyle = dark ? "#fff" : "#0e2230"; x.textBaseline = "middle"; const lh = Math.max(size * 1.3, h / Math.max(L.length, b.n)); L.forEach((s, i) => x.fillText(s, X + pad, Y + h / 2 + (i - (L.length - 1) / 2) * Math.min(lh, h / L.length)));
  }
}
function fold(x, t, max) { const out = []; let l = ""; for (const w of t.split(/(?<=\s)/)) { if (x.measureText(l + w).width <= max) { l += w; continue; } if (l) out.push(l.trim()); l = ""; for (const ch of w) { if (x.measureText(l + ch).width > max && l) { out.push(l); l = ""; } l += ch; } } if (l) out.push(l.trim()); return out; }
const png = async () => { orig = false; paint(); return { blob: await encode($("#cv"), "image/jpeg", .92), name: "번역한 사진.jpg" }; };
$("#go").onclick = translate; $("#flip").onclick = () => { orig = !orig; paint(); }; $("#save").onclick = async () => { const r = await png(); save(r.blob, r.name); }; fresh = shareButton($("#send"), async () => [await png()]); $("#cp").onclick = () => copy(blocks.map((b) => b.tr).filter(Boolean).join("\n"));
$("#freeGo").onclick = () => { const t = $("#free").value.trim(); if (!t) return err("번역할 글을 먼저 써 주세요."); err(""); blocks = t.split(/\n+/).filter((s) => s.trim()).slice(0, 100).map((s) => ({ text: s.trim(), x: 0, y: 0, w: 0, h: 0, n: 1, lh: 0, tr: memo.get(key(s.trim())) || "" })); free(pic); pic = null; opened(false); list(); $("#go").focus(); };
const relang = () => { blocks.forEach((b) => { b.tr = memo.get(key(b.text.trim())) || ""; }); list(); paint(); }; $("#to").onchange = relang; $("#from").onchange = () => { if ($("#from").value === $("#to").value) $("#to").value = $("#from").value === "ko" ? "en" : "ko"; pic ? read() : relang(); };
$("#swap").onclick = () => { const f = $("#from"), t = $("#to"), a = f.value; if (![...f.options].some((o) => o.value === t.value)) return err("이 언어는 사진에서 읽을 수 없어서 서로 바꿀 수 없어요."); err(""); f.value = t.value; t.value = a; pic ? read() : relang(); };
intake((f) => read(f[0]));
$("#demo").onclick = async () => { if (busy) return; $("#from").value = "en"; $("#to").value = "ko"; const c = canvas(1100, 1000), x = c.getContext("2d"); x.fillStyle = "#17384a"; x.fillRect(0, 0, 1100, 1000); x.fillStyle = "#fff6de"; x.fillRect(50, 50, 1000, 900); x.fillStyle = "#0e2230"; x.textAlign = "center"; x.font = "700 76px Georgia,serif"; x.fillText("Lunch Menu", 550, 180); x.textAlign = "left"; x.font = "44px Georgia,serif"; ["Grilled fish with lemon", "Mushroom soup of the day", "Fried rice with vegetables", "Homemade apple pie", "Please tell us about any allergies."].forEach((t, i) => x.fillText(t, 130, 330 + i * 120)); const b = await encode(c, "image/png"); free(c); read(new File([b], "menu.png", { type: "image/png" })); };
