import { $, $$, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { bytes, stem, ext, intake, openImage, thumb, encode, draw, free, canvas, safeScale, save, shareButton, samplePhoto, makePdf, errText, EXT, tick } from "/tools/file/shared.js?v=cdbb9a25";
import { libScript } from "/tools/file/libs.js?v=1240d178";
const form = $("#opt"); let items = [], seq = 0, fresh;
const fail = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; };
const turned = (src, r) => { if (!r) return src; const odd = r % 2, c = canvas(odd ? src.height : src.width, odd ? src.width : src.height), x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(r * Math.PI / 2); x.drawImage(src, -src.width / 2, -src.height / 2); return c; };
const W = (i) => i.rot % 2 ? i.h : i.w, H = (i) => i.rot % 2 ? i.w : i.h;
async function add(files) {
  const html = files.find((f) => /^html?$/.test(ext(f.name))); if (html) return web(html, files.filter((f) => f !== html)); fail(""); const bad = [];
  if (items.length + files.length > 60) { toast("60장까지만 넣을 수 있어요."); files = files.slice(0, 60 - items.length); }
  let n = 0; for (const file of files) {
    $("#info").textContent = `${++n} / ${files.length}장 여는 중`;
    try { const b = await openImage(file), k = Math.min(1, 1000 / Math.max(b.width, b.height)), sh = Math.min(b.height, 12000), s = canvas(32, sh), x = s.getContext("2d", { willReadFrequently: true }); x.drawImage(b, 0, 0, 32, sh); const d = x.getImageData(0, 0, 32, sh).data, sig = new Uint8Array(32 * sh); for (let i = 0; i < sig.length; i++) sig[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10; free(s); items.push({ id: ++seq, file, w: b.width, h: b.height, sig, sh, rot: 0, thumb: await thumb(b), prev: draw(b, b.width * k, b.height * k) }); free(b); }
    catch (e) { bad.push(`${file.name}: ${errText(e)}`); }
    list();
  }
  if (bad.length) fail(bad.join(" ")); if (items.length > 1 && items.every((i) => i.w === items[0].w && i.h / i.w > 1.5) && cuts(items).some((c) => c.top)) { $("#cap").checked = true; toast("겹친 캡처를 찾아서 긴 캡처로 이었어요."); } update();
}
/** 앞뒤 캡처에서 똑같은 부분을 찾는다. 위아래 고정된 막대는 빼고 비교한다 */
function overlap(a, b) {
  if (a.w !== b.w || a.rot || b.rot || a.sh !== a.h || b.sh !== b.h) return null;
  const A = a.sig, B = b.sig, diff = (i, j) => { let s = 0; for (let x = 0; x < 32; x++) s += Math.abs(A[i * 32 + x] - B[j * 32 + x]); return s / 32; }, rich = (j) => { let lo = 255, hi = 0; for (let x = 0; x < 32; x++) { const v = B[j * 32 + x]; if (v < lo) lo = v; if (v > hi) hi = v; } return hi - lo > 14; };
  const n = Math.min(a.h, b.h), fixed = (row) => { let best = 0, ok = 0; for (let k = 0; k < n * .25; k++) { if (row(k) < 5) ok++; if (ok / (k + 1) > .85) best = k + 1; } return best; }, top = fixed((k) => diff(k, k)), foot = fixed((k) => diff(a.h - 1 - k, b.h - 1 - k));
  const end = a.h - foot; let hit = null;
  for (let d = 4; d < end - top - 24; d++) { let s = 0, m = 0; const last = Math.min(end - d, b.h - foot), step = Math.max(1, (last - top) >> 7); for (let y = top; y < last; y += step) if (rich(y)) { s += diff(y + d, y); m++; if (m === 12 && s / m > 9) break; } if (m >= 8 && s / m < 5 && (!hit || s / m < hit.s - .3)) hit = { d, s: s / m }; }
  return hit ? { foot, from: end - hit.d } : null;
}
const cuts = (list) => { const c = list.map(() => ({ top: 0, bottom: 0 })); for (let i = 1; i < list.length; i++) { const o = (list[i].ov ||= {})[list[i - 1].id + ":" + list[i - 1].rot + list[i].rot] ??= overlap(list[i - 1], list[i]) || 0; if (o) { c[i - 1].bottom = o.foot; c[i].top = o.from; } } return c; };
/** 완성 크기와 각 사진의 자리 */
function plan() {
  const dir = form.dir.value, gap = +$("#gap").value, pad = +$("#pad").value, cap = dir === "v" && $("#cap").checked, cut = cap ? cuts(items) : items.map(() => ({ top: 0, bottom: 0 })), rects = []; let w, h;
  if (dir === "v") { w = Math.max(...items.map(W)); let y = pad; items.forEach((i, n) => { const k = w / W(i), t = cut[n].top, sh = Math.max(1, H(i) - t - cut[n].bottom); rects.push({ i, x: pad, y, w, h: sh * k, t, sh }); y += sh * k + (cap && cut[n + 1]?.top ? 0 : gap); }); h = rects.at(-1).y + rects.at(-1).h + pad; w += pad * 2; }
  else if (dir === "h") { h = Math.max(...items.map(H)); let x = pad; items.forEach((i) => { const k = h / H(i); rects.push({ i, x, y: pad, w: W(i) * k, h, t: 0, sh: H(i) }); x += W(i) * k + gap; }); w = x - gap + pad; h += pad * 2; }
  else { const n = Math.min(+$("#cols").value, items.length), cw = Math.max(...items.map(W)), rows = Math.ceil(items.length / n); let y = pad; for (let r = 0; r < rows; r++) { const row = items.slice(r * n, r * n + n), rh = Math.max(...row.map((i) => H(i) * Math.min(1, cw / W(i)))); row.forEach((i, c) => { const k = Math.min(cw / W(i), rh / H(i)), iw = W(i) * k, ih = H(i) * k; rects.push({ i, x: pad + c * (cw + gap) + (cw - iw) / 2, y: y + (rh - ih) / 2, w: iw, h: ih, t: 0, sh: H(i) }); }); y += rh + gap; } w = pad * 2 + n * cw + (n - 1) * gap; h = y - gap + pad; }
  return { w, h, rects, joined: cut.filter((c) => c.top).length };
}
async function paint(p, k, full) {
  const c = canvas(p.w * k, p.h * k), x = c.getContext("2d"); x.fillStyle = $("#bg").value; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; let n = 0;
  for (const r of p.rects) { if (full) { $("#info").textContent = `${++n} / ${p.rects.length}장 붙이는 중`; await tick(); } const raw = full ? await openImage(r.i.file) : r.i.prev, s = turned(raw, r.i.rot), f = s.height / H(r.i), y0 = Math.round(r.y * k), y1 = Math.round((r.y + r.h) * k); x.drawImage(s, 0, r.t * f, s.width, r.sh * f, r.x * k, y0, r.w * k, y1 - y0); if (s !== raw) free(s); if (full) free(raw); }
  return c;
}
function sheets() {
  const per = +$("#per").value, m = +$("#mar").value, fit = $("#paper").value === "fit", o = $("#ori").value, out = [];
  for (let i = 0; i < items.length; i += per) {
    const g = items.slice(i, i + per), wide = o === "l" || (o === "auto" && (per === 2 ? H(g[0]) > W(g[0]) : W(g[0]) > H(g[0]))); let w = wide ? 842 : 595, h = wide ? 595 : 842;
    if (fit && per === 1) { const k = Math.min(1, 1400 / Math.max(W(g[0]), H(g[0]))) * .75; w = W(g[0]) * k + m * 2; h = H(g[0]) * k + m * 2; }
    const nx = per === 4 ? 2 : per === 2 && wide ? 2 : 1, ny = per === 1 ? 1 : per === 4 ? 2 : 3 - nx, gp = per > 1 ? 12 : 0, cw = (w - m * 2 - gp * (nx - 1)) / nx, ch = (h - m * 2 - gp * (ny - 1)) / ny;
    out.push({ w, h, cells: g.map((it, n) => { const k = Math.min(cw / W(it), ch / H(it)), iw = W(it) * k, ih = H(it) * k; return { it, w: iw, h: ih, x: m + (n % nx) * (cw + gp) + (cw - iw) / 2, y: m + Math.floor(n / nx) * (ch + gp) + (ch - ih) / 2 }; }) });
  }
  return out;
}
let turn = 0;
async function update() {
  const t = ++turn; fresh?.(); $("#work").hidden = !items.length; $("#empty").hidden = items.length > 0; $("#start").classList.toggle("cols", !items.length); $("#drop").classList.toggle("small", items.length > 0); if (!items.length) return;
  const pdf = form.mode.value === "pdf", st = $("#stage"); $$("[data-m]").forEach((d) => { d.hidden = d.dataset.m !== form.mode.value; }); $("#colBox").hidden = form.dir.value !== "g"; $("#capRow").hidden = form.dir.value !== "v"; st.classList.toggle("pdf", pdf); $("#go").textContent = pdf ? "PDF로 저장" : "사진 한 장으로 저장"; $("#info").className = "hint";
  if (pdf) { const s = sheets(); st.replaceChildren(...s.slice(0, 30).map((p) => { const k = 260 / p.w, c = canvas(260, p.h * k), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 260, c.height); p.cells.forEach((e) => { const im = turned(e.it.prev, e.it.rot); x.drawImage(im, e.x * k, e.y * k, e.w * k, e.h * k); }); return c; })); $("#info").textContent = `${s.length}쪽짜리 PDF가 돼요.`; return; }
  const p = plan(), k = safeScale(p.w, p.h), c = await paint(p, Math.min(900 / p.w, 6000 / p.h, 1), false); if (t !== turn) return; st.replaceChildren(c);
  const cap = form.dir.value === "v" && $("#cap").checked; $("#info").textContent = `완성 크기 ${Math.round(p.w * k).toLocaleString()}×${Math.round(p.h * k).toLocaleString()}픽셀${k < 1 ? " (너무 커서 크기를 줄여 저장해요)" : ""}${cap ? p.joined ? `. 겹친 곳 ${p.joined}군데를 찾아 지웠어요.` : ". 겹친 부분을 찾지 못해 그대로 이었어요." : ""}`; if (p.joined) $("#info").classList.add("good");
}
async function make() {
  const name = stem(items[0].file.name);
  if (form.mode.value === "join") { const p = plan(), fmt = $("#fmt").value, c = await paint(p, safeScale(p.w, p.h), true), blob = await encode(c, fmt, .92); free(c); return { blob, name: `${name}_이어붙임.${EXT[fmt]}` }; }
  const out = [], s = sheets(); let n = 0; for (const p of s) { const images = []; for (const e of p.cells) { $("#info").textContent = `${++n} / ${items.length}장 담는 중`; await tick(); const raw = await openImage(e.it.file), r = turned(raw, e.it.rot), k = Math.min(1, e.w / 72 * 250 / r.width, safeScale(r.width, r.height)), c = draw(r, r.width * k, r.height * k, "#fff"); images.push({ jpeg: await encode(c, "image/jpeg", .9), pw: c.width, ph: c.height, x: e.x, y: e.y, w: e.w, h: e.h }); free(c); if (r !== raw) free(r); free(raw); } out.push({ w: p.w, h: p.h, images }); }
  return { blob: await makePdf(out, name), name: `${name}.pdf` };
}
async function run() { $("#go").disabled = $("#send").disabled = true; fail(""); try { const r = await make(); $("#info").textContent = `완성했어요. ${bytes(r.blob.size)}`; return r; } catch (e) { fail(errText(e)); return null; } finally { $("#go").disabled = $("#send").disabled = false; } }
$("#go").onclick = async () => { const r = await run(); if (r) save(r.blob, r.name); }; fresh = shareButton($("#send"), async () => { const r = await run(); return r && [r]; });
function list() {
  $("#work").hidden = !items.length;
  $("#ord").replaceChildren(...items.map((it, n) => { const mv = (d) => { items.splice(n, 1); items.splice(n + d, 0, it); list(); update(); }, b = (t, l, f, dis) => el("button", { type: "button", "aria-label": `${n + 1}번 사진 ${l}`, title: l, onclick: f, disabled: dis }, t);
    return el("li", { "data-id": it.id }, el("button", { type: "button", class: "gr", "aria-label": `${n + 1}번 ${it.file.name}, 끌어서 순서 바꾸기`, onpointerdown: grab }, el("img", { src: it.thumb, alt: "", draggable: "false", style: `transform:rotate(${it.rot * 90}deg)` })), el("span", { class: "num", "aria-hidden": "true" }, n + 1), el("div", { class: "tl" }, b("◀", "앞으로", () => mv(-1), !n), b("▶", "뒤로", () => mv(1), n === items.length - 1), b("↻", "돌리기", () => { it.rot = (it.rot + 1) % 4; list(); update(); }), b("✕", "빼기", () => { URL.revokeObjectURL(it.thumb); free(it.prev); items = items.filter((x) => x !== it); list(); update(); }))); }));
}
function grab(e) {
  const g = e.currentTarget, li = g.closest("li"); g.setPointerCapture(e.pointerId); let moved = false;
  g.onpointermove = (m) => { if (!moved && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 8) return; moved = true; li.classList.add("drag"); const o = document.elementsFromPoint(m.clientX, m.clientY).map((x) => x.closest?.("#ord li")).find((x) => x && x !== li); if (o) { const r = o.getBoundingClientRect(), after = m.clientX > r.left + r.width / 2; if ((after ? o.nextSibling : o) !== li && (after ? o : o.previousSibling) !== li) o[after ? "after" : "before"](li); } };
  g.onpointerup = g.onpointercancel = () => { g.onpointermove = g.onpointerup = g.onpointercancel = null; li.classList.remove("drag"); if (moved) { const ids = $$("#ord li").map((x) => +x.dataset.id); items.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); list(); update(); } };
}
let ut; form.addEventListener("input", () => { clearTimeout(ut); ut = setTimeout(update, 60); }); form.addEventListener("submit", (e) => e.preventDefault());
$("#clear").onclick = () => { items.forEach((i) => { URL.revokeObjectURL(i.thumb); free(i.prev); }); items = []; $("#cap").checked = false; list(); update(); fail(""); };
$("#demo").onclick = async () => add([await samplePhoto("바다 1.jpg", 1600, 1000, "image/jpeg", 0), await samplePhoto("바다 2.jpg", 1600, 1000, "image/jpeg", 1), await samplePhoto("바다 3.jpg", 1600, 1000, "image/jpeg", 2)]);

/* HTML → PDF */
let wn = "", urls = []; const frame = $("#frame");
async function web(file, assets) {
  if (file.size > 20 * 1048576) return fail("HTML 파일이 20MB를 넘어서 열 수 없어요."); fail(""); urls.forEach(URL.revokeObjectURL); urls = [];
  const doc = new DOMParser().parseFromString(await file.text(), "text/html"), map = new Map(assets.map((a) => { const u = URL.createObjectURL(a); urls.push(u); return [a.name, u]; }));
  $$("script", doc).forEach((s) => s.remove()); $$("img[src]", doc).forEach((i) => { const n = decodeURIComponent(i.getAttribute("src").split(/[?#]/)[0].split("/").pop()); if (map.has(n)) i.src = map.get(n); });
  wn = stem(file.name); $("#webName").textContent = file.name; frame.srcdoc = "<!DOCTYPE html>" + doc.documentElement.outerHTML; $("#web").hidden = false; $("#start").hidden = $("#work").hidden = true;
}
$("#webClose").onclick = () => { $("#web").hidden = true; $("#start").hidden = false; frame.srcdoc = ""; urls.forEach(URL.revokeObjectURL); urls = []; update(); };
$("#webPrint").onclick = () => frame.contentWindow.print();
$("#webPdf").onclick = async (e) => {
  const b = e.currentTarget, info = $("#webInfo"), ww = +$("#ww").value; b.disabled = true; info.textContent = "PDF로 바꾸는 중이에요."; const old = frame.style.cssText;
  try {
    const h2c = await libScript("html2canvas", "html2canvas"); frame.style.cssText = `position:absolute;left:-9999px;width:${ww}px;height:1100px`; await new Promise((r) => setTimeout(r, 150));
    const root = frame.contentDocument.documentElement, full = root.scrollHeight, ph = Math.floor(ww * 842 / 595), pages = [], k = ww > 1000 ? 1.5 : 2; if (full > ph * 100) throw new Error("100쪽이 넘는 문서예요. 인쇄 창에서 저장해 주세요.");
    for (let y = 0; y < full - 2; y += ph) { info.textContent = `${pages.length + 1}쪽을 만드는 중이에요.`; const h = Math.min(ph, full - y), c = await h2c(root, { x: 0, y, width: ww, height: h, windowWidth: ww, windowHeight: 1100, scale: k, backgroundColor: "#ffffff", useCORS: true, logging: false }); pages.push({ w: 595, h: 842, images: [{ jpeg: await encode(c, "image/jpeg", .92), pw: c.width, ph: c.height, x: 0, y: 0, w: 595, h: 595 * h / ww }] }); free(c); }
    save(await makePdf(pages, wn), `${wn}.pdf`); info.textContent = `${pages.length}쪽짜리 PDF로 저장했어요.`;
  } catch (x) { info.textContent = /[가-힣]/.test(x.message) ? x.message : "바꾸지 못했어요. 인쇄 창에서 저장해 보세요."; } frame.style.cssText = old; b.disabled = false;
};
intake(add);
