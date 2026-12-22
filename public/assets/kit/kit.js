// 리뉴얼 앱 공통 도우미 (ES 모듈)
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** 안전하게 요소 만들기: el("p", { class: "hint", onclick }, "글자", 자식) */
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k === "style" && typeof v === "object") Object.assign(e.style, v); else e.setAttribute(k, v === true ? "" : v); }
  e.append(...kids.flat().filter((x) => x != null && x !== false)); return e;
}
export const won = (n) => Math.round(n).toLocaleString("ko-KR") + "원";
export function korean(n) { n = Math.round(n); if (!n) return "0원"; const s = n < 0 ? "-" : ""; n = Math.abs(n); const e = Math.floor(n / 1e8), m = Math.floor(n % 1e8 / 1e4), r = n % 1e4; return s + [e && e.toLocaleString("ko-KR") + "억", m && m.toLocaleString("ko-KR") + "만", r && r.toLocaleString("ko-KR")].filter(Boolean).join(" ") + "원"; }
export function toast(msg) { let t = $("#toast"); if (!t) { t = el("p", { id: "toast", class: "toast", role: "status" }); $(".k")?.append(t); } t.textContent = msg; clearTimeout(t._t); t._t = setTimeout(() => { t.textContent = ""; }, 2500); }
export async function copy(text, msg = "복사했어요.") { try { await navigator.clipboard.writeText(text); toast(msg); return true; } catch { toast("복사하지 못했어요. 직접 선택해서 복사해 주세요."); return false; } }
/** 휴대폰에서는 공유 창, 컴퓨터에서는 복사 */
export async function share(text = document.title, url = location.origin + location.pathname) {
  window.amplitude?.track?.("share_click", { method: navigator.share ? "native" : "copy", tool: location.pathname.split("/").filter(Boolean).pop() });
  if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  await copy(`${text}\n${url}`, "결과와 링크를 복사했어요.");
}
/** 이 기기에만 저장. 저장 공간이 막혀 있어도 앱은 계속 동작한다. */
export const store = { get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
