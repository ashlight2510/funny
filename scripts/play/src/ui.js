import { sound } from "./sound.js";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
export function createUI() {
  const go = $("#go"), res = $("#res"), host = $("#stage"), slug = host.dataset.game, ta = $("#names"), hist = $("#hist");
  let busy = false, log = [];
  const parse = (s) => s.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
  const hash = new URLSearchParams(location.hash.slice(1)), store = ta?.dataset.store, cb = [];
  if (ta) { ta.value = hash.get("n") || localStorage.getItem(store) || ta.value; }
  const ui = {
    $, $$, host, go, sound, get busy() { return busy; },
    names: () => (ta ? parse(ta.value).slice(0, +ta.dataset.max || 30) : []),
    setNames(a) { ta.value = a.join("\n"); localStorage.setItem(store, ta.value); $("#ncount").textContent = `${a.length}${ta.dataset.unit}`; }, // 결과를 지우지 않게 onNames 는 부르지 않는다
    onNames: (f) => cb.push(f),
    opt: (n) => $(`input[name=${n}]:checked`)?.value, onOpt: (n, f) => $$(`input[name=${n}]`).forEach((e) => e.addEventListener("change", () => f(e.value))),
    lock(v, text) { busy = v; go.setAttribute("aria-disabled", v); if (text) go.textContent = text; $$("[data-lock]").forEach((e) => { e.disabled = v; }); },
    clear() { res.hidden = true; res.textContent = ""; },
    result(big, small = "", { log: keep = true, mood = "win" } = {}) {
      res.replaceChildren(Object.assign(document.createElement("b"), { textContent: big }), Object.assign(document.createElement("span"), { textContent: small })); res.hidden = false; res.classList.remove("in"); void res.offsetWidth; res.classList.add("in");
      if (mood) sound[mood]?.();
      if (keep && hist) { log = [small && keep !== "big" ? `${big} · ${small}` : big, ...log].slice(0, 10); hist.replaceChildren(...log.map((x) => Object.assign(document.createElement("li"), { textContent: x }))); $("#histbox").hidden = false; }
    },
    onGo(f) { const run = async () => { if (busy) return; sound.unlock(); try { await f(); } catch (e) { console.error(e); ui.lock(false); } }; go.addEventListener("click", run); ui.run = run; addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat && !/INPUT|TEXTAREA|BUTTON|A|SUMMARY|SELECT/.test(e.target.tagName)) { e.preventDefault(); run(); } }); },
    hint(t) { $("#hint").textContent = t; },
  };
  if (ta) { const count = () => { $("#ncount").textContent = `${ui.names().length}${ta.dataset.unit}`; }; count(); ta.addEventListener("input", () => { localStorage.setItem(store, ta.value); count(); clearTimeout(ta._t); ta._t = setTimeout(() => cb.forEach((f) => f(ui.names())), 250); }); }
  const mute = $("#mute"), paint = () => { mute.textContent = sound.on ? "소리 켜짐" : "소리 꺼짐"; mute.setAttribute("aria-pressed", sound.on); }; paint(); mute.addEventListener("click", () => { sound.toggle(); paint(); });
  const toast = (t) => { $("#toast").textContent = t; setTimeout(() => { $("#toast").textContent = ""; }, 2500); };
  $("#share").addEventListener("click", async () => {
    const r = res.hidden ? "" : res.querySelector("b").textContent, url = location.origin + location.pathname + (ta && $("#withnames")?.checked ? "#n=" + encodeURIComponent(ui.names().join(",")) : ""), text = r ? `${document.querySelector("h1").textContent} 결과: ${r}` : document.querySelector("h1").textContent;
    window.amplitude?.track?.("share_click", { method: navigator.share ? "native" : "copy", tool: slug });
    if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("결과와 링크를 복사했어요."); } catch { toast("복사하지 못했어요. 주소창의 링크를 복사해 주세요."); }
  });
  return ui;
}
export async function boot(setup, stageOpts, createStage) {
  const ui = createUI(); try { await Promise.race([document.fonts.load('40px "Jua"', "가A1"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  let st; try { st = createStage(ui.host, stageOpts); } catch (e) { console.error(e); $("#nogl").hidden = false; ui.go.disabled = true; return; }
  await setup(st, ui); ui.host.classList.add("ready"); window.__play = { st, ui };
}
