import { $, $$, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { bytes, stem, intake, encode, free, canvas, safeScale, save, saveAll, shareButton, samplePhoto, openImage, makePdf, sniff, tick, EXT, MAX_AREA, MAX_SIDE } from "/tools/file/shared.js?v=cdbb9a25";
import { libModule, libUrl, pdfAssets } from "/tools/file/libs.js?v=1240d178";
const form = $("#opt"); let fresh, docs = [], stop = false, busy = false;
if (!document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp")) form.querySelector("[value='image/webp']").disabled = true;
async function engine() { const [lib, w] = await Promise.all([libModule("pdf"), libUrl("pdfWorker")]); lib.GlobalWorkerOptions.workerSrc = w; return lib; }
function fail(msg) { const e = $("#err"); e.hidden = !msg; e.textContent = msg || ""; }
async function add(files) {
  fail(""); const bad = [];
  for (const f of files) {
    if (f.size > 300 * 1048576) { bad.push(`${f.name}: 300MB가 넘어서 열 수 없어요.`); continue; }
    if ((await sniff(f)) !== "application/pdf" && !/%PDF/.test(await f.slice(0, 1024).text())) { bad.push(`${f.name}: PDF 파일이 아니에요.`); continue; }
    const d = { file: f, box: el("section", { class: "doc" }, el("p", {}, `${f.name}을 열고 있어요`)) }; docs.push(d); $("#docs").append(d.box); layout();
    try { await open(d); } catch (e) { remove(d); bad.push(`${f.name}: ${/[가-힣]/.test(e.message) ? e.message : "PDF를 열 수 없어요. 파일이 손상됐을 수 있어요."}`); }
  }
  if (bad.length) fail(bad.join(" "));
}
function layout() { const on = docs.length > 0; $("#work").hidden = !on; $("#empty").hidden = on; $("#start").classList.toggle("cols", !on); $("#drop").classList.toggle("small", on); count(); }
function remove(d) { d.io?.disconnect(); d.pdf?.destroy(); d.box.remove(); docs = docs.filter((x) => x !== d); layout(); }
async function open(d, password) {
  const lib = await engine(), data = await d.file.arrayBuffer();
  try { d.pdf = await lib.getDocument({ data, password, cMapUrl: pdfAssets + "cmaps/", cMapPacked: true, standardFontDataUrl: pdfAssets + "standard_fonts/", isEvalSupported: false }).promise; }
  catch (e) {
    if (e.name !== "PasswordException") throw e;
    const i = el("input", { type: "password", id: "pw", autocomplete: "off" }), f = el("form", { class: "lock f" }, el("label", { for: "pw" }, `${d.file.name} 비밀번호`), i, e.code === 2 ? el("p", { class: "warn" }, "비밀번호가 맞지 않아요.") : null, el("div", { class: "row" }, el("button", { class: "btn main" }, "열기"), el("button", { class: "btn", type: "button", onclick: () => remove(d) }, "취소")));
    f.addEventListener("submit", (ev) => { ev.preventDefault(); open(d, i.value).catch((x) => { remove(d); fail(`${d.file.name}: 열 수 없었어요. ${/[가-힣]/.test(x.message) ? x.message : ""}`); }); }); d.box.replaceChildren(f); i.focus(); return;
  }
  const n = d.pdf.numPages, ul = el("ul", { class: "pages" });
  d.checks = Array.from({ length: n }, (_, i) => { const c = el("input", { type: "checkbox", checked: true, "aria-label": `${i + 1}쪽`, onchange: count }), s = el("span", { class: "sh", "data-p": i + 1 }); ul.append(el("li", {}, el("label", { class: "pg" }, c, s, el("span", { class: "no", "aria-hidden": "true" }, `${i + 1}쪽`, el("span", { class: "tk" }, "✓"))))); return c; });
  d.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { d.io.unobserve(e.target); d.thumbs = (d.thumbs || Promise.resolve()).then(() => preview(d, e.target)).catch(() => {}); } }), { rootMargin: "300px" });
  d.box.replaceChildren(el("header", {}, el("h2", {}, d.file.name), el("button", { class: "del", type: "button", "aria-label": `${d.file.name} 빼기`, onclick: () => remove(d) }, "✕")), el("p", { class: "hint" }, `${n}쪽 · ${bytes(d.file.size)}`), ul); $$(".sh", ul).forEach((s) => d.io.observe(s)); count();
}
async function render(d, no, scale) { const p = await d.pdf.getPage(no), v0 = p.getViewport({ scale }), k = safeScale(v0.width, v0.height), v = k < 1 ? p.getViewport({ scale: scale * k }) : v0, c = canvas(Math.floor(v.width), Math.floor(v.height)), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: x, viewport: v }).promise; p.cleanup(); return c; }
async function preview(d, s) { if (!d.pdf || !docs.includes(d)) return; const p = await d.pdf.getPage(+s.dataset.p), v = p.getViewport({ scale: 1 }); s.style.setProperty("--r", v.width / v.height); s.replaceChildren(await render(d, +s.dataset.p, 300 / v.width)); }
const chosen = () => docs.flatMap((d) => (d.checks || []).flatMap((c, i) => c.checked ? [[d, i + 1]] : []));
function count() { fresh?.(); const n = chosen().length, long = form.mode.value === "long"; $("#go").disabled = $("#send").disabled = $("#txt").disabled = busy || !n; $("#go").textContent = !n ? "쪽을 골라 주세요" : long ? `${n}쪽을 이어서 저장` : n > 1 ? `${n}쪽 ZIP으로 저장` : "1쪽 저장"; }
const nameOf = (d, no) => `${stem(d.file.name)}_${String(no).padStart(String(d.pdf.numPages).length, "0")}쪽`;
async function make() {
  const list = chosen(), fmt = form.fmt.value, scale = +$("#dpi").value / 72, long = form.mode.value === "long", out = []; let strip = [], sh = 0, sw = 0;
  const flush = async () => { if (!strip.length) return; const k = safeScale(sw, sh), c = canvas(sw * k, sh * k), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); let y = 0; for (const s of strip) { const h = s.height * sw / s.width; x.drawImage(s, 0, y * k, c.width, h * k); y += h; free(s); } out.push({ blob: await encode(c, fmt, .9), name: `${stem(list[0][0].file.name)}_이어붙임${out.length ? out.length + 1 : ""}.${EXT[fmt]}` }); free(c); strip = []; sh = 0; };
  for (let i = 0; i < list.length; i++) {
    if (stop) break; const [d, no] = list[i]; $("#pt").textContent = `${i + 1} / ${list.length}쪽 만드는 중`; $("#prog").style.width = `${i / list.length * 100}%`; await tick();
    const c = await render(d, no, scale); if (!long) { out.push({ blob: await encode(c, fmt, .9), name: `${nameOf(d, no)}.${EXT[fmt]}` }); free(c); continue; }
    sw ||= c.width; const h = c.height * sw / c.width; if (strip.length && (sh + h > MAX_SIDE || (sh + h) * sw > MAX_AREA)) await flush(); strip.push(c); sh += h;
  }
  if (stop) { strip.forEach(free); return null; } await flush(); $("#prog").style.width = "100%"; return out;
}
async function act(fn) { if (busy) return; busy = true; stop = false; fail(""); $("#pbox").hidden = false; count(); try { await fn(); } catch (e) { fail(/[가-힣]/.test(e.message) ? e.message : "만드는 중에 문제가 생겼어요. 선명도를 낮추거나 쪽을 나눠서 다시 해 보세요."); } busy = false; $("#pbox").hidden = true; count(); }
const zip = () => `${stem(docs[0].file.name)}_이미지.zip`;
$("#go").onclick = () => act(async () => { const o = await make(); if (o) { await saveAll(o, zip()); toast(o.length > 1 ? `${o.length}장을 저장했어요.` : "저장했어요."); } });
fresh = shareButton($("#send"), async () => { let o; await act(async () => { o = await make(); }); return o; });
$("#txt").onclick = () => act(async () => { let t = "", n = 0; const list = chosen(); for (const [d, no] of list) { if (stop) return; $("#pt").textContent = `${++n} / ${list.length}쪽 읽는 중`; const c = await (await d.pdf.getPage(no)).getTextContent(); t += c.items.map((i) => i.str + (i.hasEOL ? "\n" : "")).join("") + "\n\n"; } if (!t.trim()) throw new Error("뽑을 글자가 없어요. 스캔한 PDF라면 이미지로 저장한 뒤 글자 뽑기 도구를 써 보세요."); save(new Blob(["\ufeff" + t.trim() + "\n"], { type: "text/plain" }), `${stem(docs[0].file.name)}.txt`); });
$("#stop").onclick = () => { stop = true; }; $("#sAll").onclick = () => set(() => true); $("#sNo").onclick = () => set(() => false);
function set(f) { docs.forEach((d) => d.checks?.forEach((c, i) => { c.checked = f(i + 1); })); count(); }
$("#range").addEventListener("input", (e) => { const r = e.target.value.split(/[,\s]+/).map((s) => /^(\d+)(?:[-~](\d+))?$/.exec(s)).filter(Boolean).map((m) => [+m[1], +(m[2] || m[1])]); if (r.length) set((n) => r.some(([a, b]) => n >= Math.min(a, b) && n <= Math.max(a, b))); });
form.addEventListener("input", count); form.addEventListener("submit", (e) => e.preventDefault()); intake(add, { paste: true });
$("#demo").onclick = async () => { const pages = []; for (let i = 0; i < 4; i++) { const b = await openImage(await samplePhoto("a.jpg", 1000, 700, "image/jpeg", i)), c = canvas(1000, 1414), x = c.getContext("2d"); x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 1000, 1414); x.drawImage(b, 100, 420, 800, 560); x.fillStyle = "#0e2230"; x.font = "72px 'Black Han Sans',sans-serif"; x.fillText(["여름 바다 여행", "첫째 날", "둘째 날", "마지막 날"][i], 100, 260); x.font = "34px sans-serif"; x.fillText("이 문서는 써 보기용 예시예요.", 100, 330); pages.push({ w: 595, h: 842, images: [{ jpeg: await encode(c, "image/jpeg", .9), pw: 1000, ph: 1414, x: 0, y: 0, w: 595, h: 842 }] }); free(b); free(c); } add([new File([await makePdf(pages, "예시")], "여름 여행.pdf", { type: "application/pdf" })]); };
