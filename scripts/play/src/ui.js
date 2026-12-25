import { sound } from "./sound.js";
import { L } from "./util.js";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
export function createUI() {
  const go = $("#go"), res = $("#res"), host = $("#stage"), slug = host.dataset.game, ta = $("#names"), hist = $("#hist");
  const KEY = "ff-play-rec:" + slug, load = () => { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && Array.isArray(r.last) && r.c ? r : null; } catch { return null; } };
  let busy = false, streak = 0, rec = load() || { n: 0, last: [], c: {} }, book = null;
  const li = (t, c = "") => Object.assign(document.createElement("li"), { textContent: t, className: c });
  /** 지난 기록. 이 기기에만 남고, 다시 와도 이어진다 */
  function paintRec() {
    if (!hist) return; $("#histbox").hidden = !rec.n && !book; hist.replaceChildren(...rec.last.map((x) => li(x)));
    const top = Object.entries(rec.c).sort((a, b) => b[1] - a[1])[0]; $("#rec").textContent = rec.n ? L(`지금까지 ${rec.n}번${top && top[1] > 1 ? `, 가장 많이 나온 건 ‘${top[0]}’ ${top[1]}번` : ""}${rec.best ? `, 맞히기 최고 ${rec.best}연속` : ""}`, `${rec.n} so far${top && top[1] > 1 ? `. Most often: ${top[0]} (${top[1]} times)` : ""}${rec.best ? `. Best guessing streak: ${rec.best}` : ""}`) : L("아직 기록이 없어요.", "Nothing yet."); $("#recdel").hidden = !rec.n;
    if (book) { const got = new Set(rec.got || []); $("#bookt").textContent = `${book.name} ${got.size} / ${book.all.length}`; $("#book").replaceChildren(...book.all.map((x, i) => li(got.has(i) ? x : "?", got.has(i) ? "on" : ""))); $("#bookbox").hidden = false; }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch {} };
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
      if (keep && hist) { rec.n++; rec.last = [small && keep !== "big" ? `${big} · ${small}` : big, ...rec.last].slice(0, 10); if (rec.c[big] || Object.keys(rec.c).length < 80) rec.c[big] = (rec.c[big] || 0) + 1; save(); paintRec(); }
    },
    onGo(f) { const run = async () => { if (busy) return; sound.unlock(); try { await f(); } catch (e) { console.error(e); ui.lock(false); } }; go.addEventListener("click", run); ui.run = run; addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat && !/INPUT|TEXTAREA|BUTTON|A|SUMMARY|SELECT/.test(e.target.tagName)) { e.preventDefault(); run(); } }); },
    /** 모으기 판: 나온 번호를 채운다. 처음 나온 것이 있으면 true */
    book(name, all) { book = { name, all }; paintRec(); },
    collect(ids) { const got = new Set(rec.got || []), n = got.size; ids.forEach((i) => got.add(i)); rec.got = [...got]; save(); paintRec(); return got.size > n; },
    /** 맞히기 놀이: 연속으로 맞힌 수를 센다. ok 가 null 이면 비긴 것 */
    guess(ok) {
      if (ok === null) return L("비겼어요. 연속 기록은 그대로예요.", "Tie. Your streak is safe."); const old = rec.best || 0; streak = ok ? streak + 1 : 0; if (streak > old) { rec.best = streak; save(); paintRec(); }
      return ok ? L(`맞혔어요! ${streak}연속${streak > old && old ? ", 최고 기록" : ""}`, `Called it! ${streak} in a row${streak > old && old ? ", a new best" : ""}`) : L(`빗나갔어요. 최고 기록은 ${rec.best || 0}연속`, `Not this time. Best streak: ${rec.best || 0}`);
    },
    hint(t) { $("#hint").textContent = t; },
  };
  if (ta) { const count = () => { $("#ncount").textContent = `${ui.names().length}${ta.dataset.unit}`; }; count(); ta.addEventListener("input", () => { localStorage.setItem(store, ta.value); count(); clearTimeout(ta._t); ta._t = setTimeout(() => cb.forEach((f) => f(ui.names())), 250); }); }
  $$("[data-preset]").forEach((b) => b.addEventListener("click", () => { if (busy) return; const a = parse(b.dataset.preset); ui.setNames(a); cb.forEach((f) => f(a)); }));
  const mute = $("#mute"), paint = () => { mute.textContent = sound.on ? L("소리 켜짐", "Sound on") : L("소리 꺼짐", "Sound off"); mute.setAttribute("aria-pressed", sound.on); }; paint(); mute.addEventListener("click", () => { sound.toggle(); paint(); });
  const toast = (t) => { $("#toast").textContent = t; setTimeout(() => { $("#toast").textContent = ""; }, 2500); };
  $("#share").addEventListener("click", async () => {
    const r = res.hidden ? "" : res.querySelector("b").textContent, url = location.origin + location.pathname + (ta && $("#withnames")?.checked ? "#n=" + encodeURIComponent(ui.names().join(",")) : ""), text = r ? `${document.querySelector("h1").textContent}${L(" 결과", "")}: ${r}` : document.querySelector("h1").textContent;
    window.amplitude?.track?.("share_click", { method: navigator.share ? "native" : "copy", tool: slug });
    if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(L("결과와 링크를 복사했어요.", "Result and link copied.")); } catch { toast(L("복사하지 못했어요. 주소창의 링크를 복사해 주세요.", "Could not copy. Please copy the address bar link.")); }
  });
  if (hist) { paintRec(); $("#recdel").addEventListener("click", (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L("한 번 더 누르면 지워요", "Tap again to delete"); setTimeout(() => { delete b.dataset.sure; b.textContent = L("기록 지우기", "Clear history"); }, 3000); return; } rec = { n: 0, last: [], c: {} }; try { localStorage.removeItem(KEY); } catch {} paintRec(); }); }
  return ui;
}
export async function boot(setup, stageOpts, createStage) {
  const ui = createUI(); try { await Promise.race([document.fonts.load('40px "Jua"', "가A1"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  let st; try { st = createStage(ui.host, stageOpts); } catch (e) { console.error(e); $("#nogl").hidden = false; ui.go.disabled = true; return; }
  await setup(st, ui); ui.host.classList.add("ready"); window.__play = { st, ui };
}
