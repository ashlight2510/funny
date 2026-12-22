import { views as money, render, renderTable, korean, sane } from "./views.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const form = $("#m-form"), out = $("#m-out"), slug = form.dataset.tool, KEY = "ff-money-carry";
const raw = (s) => { const n = parseFloat(String(s).replace(/[^\d.]/g, "")); return Number.isFinite(n) ? n : 0; };
const views = form.dataset.set === "calc" ? (await import("./calc.js")).calc : money;
const fields = $$("input,select", form);
const mini = $("#m-mini");
const SAVE = "ff-money-in:" + slug, first = {};
let last = null, started = Date.now();

function read() {
  const v = {};
  for (const e of fields) {
    if (e.type === "radio") { if (e.checked) v[e.name] = e.value; }
    else v[e.name] = e.type === "date" || e.type === "time" || e.tagName === "SELECT" ? e.value : raw(e.value);
  }
  return v;
}
function set(name, value) {
  for (const e of fields.filter((x) => x.name === name)) {
    if (e.type === "radio") e.checked = e.value === value;
    else if (e.dataset.money !== undefined) e.value = raw(value).toLocaleString("ko-KR");
    else if (e.tagName !== "SELECT" || [...e.options].some((o) => o.value === value)) e.value = value;
  }
}
function update() {
  const v = read();
  for (const e of $$("[data-show]", form)) { const [k, list] = e.dataset.show.split("="); e.hidden = !list.split("|").includes(v[k]); }
  for (const e of fields) if (e.dataset.money !== undefined) { const h = $("#h-" + e.id); if (h) h.textContent = korean(raw(e.value)) || "0원"; }
  last = sane(views[slug](v));
  out.innerHTML = render(last);
  mini.textContent = last ? `${last.label} ` : ""; if (last) mini.append(Object.assign(document.createElement("b"), { textContent: last.value }));
  const live = $("#m-schedule"); if (live) live.innerHTML = last?.table ? renderTable(last.table) : "";
  const t = $("#m-ticker"); if (t) t.hidden = !last?.ticker;
}
form.addEventListener("input", (ev) => {
  const e = ev.target;
  if (e.dataset.money !== undefined) {
    const digits = e.value.slice(0, e.selectionStart).replace(/\D/g, "").length, s = e.value.replace(/\D/g, "").slice(0, 13);
    e.value = s ? Number(s).toLocaleString("ko-KR") : "";
    let p = 0, c = 0; while (c < digits && p < e.value.length) if (/\d/.test(e.value[p++])) c++;
    e.setSelectionRange(p, p);
  }
  update(); keep();
});
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-add]"); if (!b) return;
  const e = document.getElementById(b.dataset.for);
  e.value = b.dataset.add === "0" ? "" : (raw(e.value) + Number(b.dataset.add)).toLocaleString("ko-KR"); update(); keep();
});

// 다음 계산기로 월급·시급을 이어준다. 이 탭 안에서만 쓰고 서버로 보내지 않는다.
$$("a[data-next]").forEach((a) => a.addEventListener("click", () => {
  try { if (last?.carry) sessionStorage.setItem(KEY, JSON.stringify(last.carry)); } catch {}
  window.amplitude?.track?.("service_click", { service: a.dataset.next, section: "money_next", href: a.href });
}));

// 넣은 값은 이 기기에만 남겨 두었다가 다음에 다시 채운다. 오늘 날짜 칸은 늘 오늘로 둔다.
Object.assign(first, read());
function keep() { try { const v = read(); for (const e of fields) if (e.dataset.today !== undefined) delete v[e.name]; localStorage.setItem(SAVE, JSON.stringify(v)); } catch {} }
function note(text) { const n = $("#m-carried"); n.textContent = text; n.hidden = false; return n; }
function recall() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE)); } catch {}
  if (!s || typeof s !== "object" || !Object.keys(s).some((k) => k in first && String(s[k]) !== String(first[k]))) return;
  for (const [k, v] of Object.entries(s)) if (k in first) set(k, String(v));
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: "처음 값으로" });
  b.addEventListener("click", () => { for (const [k, v] of Object.entries(first)) if (!fields.some((e) => e.name === k && e.dataset.today !== undefined)) set(k, String(v)); try { localStorage.removeItem(SAVE); } catch {} update(); note("처음 값으로 되돌리고 저장한 값을 지웠어요."); });
  note("지난번에 넣은 값을 불러왔어요. 이 기기에만 남아 있어요. ").append(b);
}
const p = new URLSearchParams(location.hash.slice(1));
if ([...p].length) for (const [k, v] of p) set(k, v);
else {
  recall();
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null"), used = [];
    for (const [k, v] of Object.entries(c || {})) if (v > 0 && fields.some((e) => e.name === k)) { set(k, String(v)); used.push(k); }
    if (used.length) { note("앞 계산기에서 입력한 급여를 이어서 넣었어요."); }
  } catch {}
  const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  fields.filter((e) => e.dataset.today !== undefined).forEach((e) => { e.value = today; });
}
async function copy(text, msg) {
  const t = $("#m-toast");
  try { await navigator.clipboard.writeText(text); t.textContent = msg; } catch { t.textContent = "복사하지 못했어요. 주소창의 링크를 복사해 주세요."; }
  setTimeout(() => { t.textContent = ""; }, 2500);
}
const base = location.origin + location.pathname;
$("#m-share").addEventListener("click", async () => {
  window.amplitude?.track?.("share_click", { method: navigator.share ? "native" : "copy", tool: slug });
  if (navigator.share) { try { await navigator.share({ title: document.title, url: base }); return; } catch (e) { if (e.name === "AbortError") return; } }
  copy(base, "계산기 링크를 복사했어요.");
});
$("#m-share-result").addEventListener("click", () => copy(base + "#" + new URLSearchParams(read()), "입력한 금액이 담긴 링크를 복사했어요."));

const tick = $("#m-ticker b");
if (tick) setInterval(() => { if (last?.ticker) tick.textContent = ((Date.now() - started) / 1000 * last.ticker).toFixed(1) + "원"; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 2000 : 200);
update();

// 모바일: 결과가 화면 아래에 있는 동안 위쪽에 한 줄로 보여준다.
new IntersectionObserver(([e]) => { mini.hidden = e.isIntersecting || e.boundingClientRect.top < 0; }).observe(out);
