import { $, el, copy } from "/assets/kit/kit.js?v=8a978e3a";
import { bytes, stem, ext, intake, save, makeZip, makePdf, canvas, encode, free, safeScale } from "/tools/file/shared.js?v=cdbb9a25";
let w, seq = 0, docs = [], cur = null, busy = false; const waits = new Map();
function ask(cmd, args = {}, transfer = []) {
  if (!w) { w = new Worker("/tools/hwp/worker.js?v=cdd220e9", { type: "module" }); w.onmessage = ({ data }) => { const p = waits.get(data.no); waits.delete(data.no); data.error ? p?.[1](Object.assign(new Error(data.error), { kind: data.kind })) : p?.[0](data.ok); }; w.onerror = () => { waits.forEach(([, no]) => no(new Error("crash"))); waits.clear(); w.terminate(); w = null; }; }
  return new Promise((ok, no) => { const n = ++seq; waits.set(n, [ok, no]); w.postMessage({ no_: n, do: cmd, ...args }, transfer); });
}
const err = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; };
function why(e, name) { const s = e.message; if (e.kind === "lib") return s; if (/DRM|배포/.test(s)) return `${name}: 배포용이나 DRM으로 보호된 문서라 열 수 없어요.`; if (/UNSUPPORTED|지원하지 않는/.test(s)) return `${name}: 한글 문서가 아니거나 지원하지 않는 옛 형식이에요.`; return `${name}: 문서를 열 수 없어요. 파일이 손상됐거나 지원하지 않는 형식일 수 있어요. 한글에서 HWPX로 다시 저장하면 열릴 수 있습니다.`; }
async function add(files) {
  err(""); const bad = [];
  for (const file of files.slice(0, 20)) {
    if (!/^(hwpx?|hml)$/.test(ext(file.name))) { bad.push(`${file.name}: HWP나 HWPX 파일만 열 수 있어요.`); continue; } if (file.size > 150 * 1048576) { bad.push(`${file.name}: 150MB가 넘어서 열 수 없어요.`); continue; } if (!file.size) { bad.push(`${file.name}: 내용이 비어 있는 파일이에요.`); continue; }
    const d = { id: ++seq, file, urls: [] }; $("#load").hidden = false; $("#load").textContent = docs.length ? `${file.name}을 열고 있어요` : `뷰어를 준비하고 ${file.name}을 열고 있어요`;
    try { await open(d); docs.push(d); show(d); } catch (e) { if (e.message !== "cancel") bad.push(why(e, file.name)); } $("#load").hidden = true;
  }
  if (bad.length) err(bad.join(" "));
}
async function open(d, password) {
  try { const buf = await d.file.arrayBuffer(), r = await ask("open", { id: d.id, buf, password }, [buf]); Object.assign(d, r); d.urls = []; }
  catch (e) { if (!/비밀번호|암호/.test(e.message) || /DRM/.test(e.message)) throw e; $("#load").hidden = true; const p = await secret(password != null, d.file.name); return open(d, p); }
}
function secret(wrong, name) { const f = $("#lock"); f.hidden = false; $("#pwBad").hidden = !wrong; f.querySelector("label").textContent = `${name}에 비밀번호가 걸려 있어요`; $("#pw").value = ""; $("#pw").focus(); return new Promise((ok, no) => { f.onsubmit = (e) => { e.preventDefault(); f.hidden = true; ok($("#pw").value); $("#pw").value = ""; }; $("#pwNo").onclick = () => { f.hidden = true; no(new Error("cancel")); }; }); }
const page = (d, no) => d.urls[no] ||= ask("page", { id: d.id, no }).then((s) => URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }))).catch((e) => { d.urls[no] = null; throw e; });
const wipe = (d) => { d.urls.forEach((u) => u?.then((x) => URL.revokeObjectURL(x), () => {})); d.urls = []; };
let io;
function show(d, keep) {
  cur = d; $("#work").hidden = !d; $("#empty").hidden = !!d; $("#start").classList.toggle("cols", !d); $("#drop").classList.toggle("small", !!d); if (!d) return;
  $("#name").textContent = d.file.name; $("#meta").textContent = `${d.pages}쪽 · ${bytes(d.file.size)}`; $("#tabs").hidden = docs.length < 2;
  $("#tabs").replaceChildren(...docs.map((x) => el("button", { class: "btn", type: "button", "aria-current": String(x === d), onclick: () => show(x) }, el("span", {}, x.file.name)))); $("#allPdf").hidden = docs.length < 2; $("#allPdf").textContent = `문서 ${docs.length}개 모두 PDF로 (ZIP)`;
  io?.disconnect(); const desk = $("#desk"), top = desk.scrollTop; io = new IntersectionObserver((es) => es.forEach(async (e) => { if (!e.isIntersecting) return; io.unobserve(e.target); try { e.target.querySelector("img").src = await page(d, +e.target.dataset.no); } catch { e.target.querySelector("figcaption").textContent = "이 쪽은 그리지 못했어요"; } }), { root: desk, rootMargin: "900px 0px" });
  desk.replaceChildren(...d.sizes.map(([w, h], i) => el("figure", { "data-no": i, style: `--w:${Math.round(w)}px` }, el("img", { alt: `${i + 1}쪽`, width: Math.round(w), height: Math.round(h) }), el("figcaption", {}, `${i + 1} / ${d.pages}`)))); desk.scrollTop = keep ? top : 0; desk.querySelectorAll("figure").forEach((f) => io.observe(f));
}
async function job(fn) { if (busy) return; busy = true; err(""); $("#pbox").hidden = false; $("#pb").style.width = "0"; const bs = document.querySelectorAll(".acts .btn"); bs.forEach((b) => { b.disabled = true; }); try { await fn(); } catch (e) { err(e.message === "crash" ? "문서를 처리하다가 멈췄어요. 새로고침한 뒤 다시 해 보세요." : /[가-힣]/.test(e.message) && !/오류|유효/.test(e.message) ? e.message : "저장하지 못했어요. 문서가 너무 크거나 지원하지 않는 내용이 있을 수 있어요."); $("#pt").textContent = ""; } bs.forEach((b) => { b.disabled = false; }); busy = false; }
const say = (t, p = 1) => { $("#pt").textContent = t; $("#pb").style.width = `${p * 100}%`; };
async function toPdf(d, head = "") {
  const pages = []; for (let i = 0; i < d.pages; i++) { say(`${head}${i + 1} / ${d.pages}쪽을 PDF에 담는 중`, i / d.pages); const [w, h] = d.sizes[i], k = 2.1 * safeScale(w * 2.1, h * 2.1), im = new Image(); im.src = await page(d, i); await im.decode(); const c = canvas(w * k, h * k), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); const pw = w * .75, ph = h * .75; pages.push({ w: pw, h: ph, images: [{ jpeg: await encode(c, "image/jpeg", .82), pw: c.width, ph: c.height, x: 0, y: 0, w: pw, h: ph }] }); free(c); }
  return makePdf(pages, stem(d.file.name));
}
$("#pdf").onclick = () => job(async () => { const b = await toPdf(cur); save(b, `${stem(cur.file.name)}.pdf`); say(`PDF로 저장했어요. ${cur.pages}쪽, ${bytes(b.size)}`); });
$("#allPdf").onclick = () => job(async () => { const out = []; for (const d of docs) out.push({ blob: await toPdf(d, `${d.file.name} `), name: `${stem(d.file.name)}.pdf` }); save(await makeZip(out), "한글문서_PDF.zip"); say("모두 저장했어요."); });
const text = async () => { const t = await ask("text", { id: cur.id }); if (!t.trim()) throw new Error("이 문서에는 뽑을 글자가 없어요. 그림으로만 된 문서일 수 있어요."); return t; };
$("#copyT").onclick = () => job(async () => { const t = await text(); await copy(t); say(`${[...t].length.toLocaleString()}자를 복사했어요.`); }); $("#txt").onclick = () => job(async () => { save(new Blob(["\ufeff" + await text()], { type: "text/plain" }), `${stem(cur.file.name)}.txt`); say("TXT로 저장했어요."); });
$("#hwpx").onclick = () => job(async () => { const u = await ask("hwpx", { id: cur.id }); save(new Blob([u], { type: "application/hwp+zip" }), `${stem(cur.file.name)}${ext(cur.file.name) === "hwpx" ? "_수정" : ""}.hwpx`); say("HWPX로 저장했어요. 한글에서 모양을 한 번 확인해 주세요."); });
$("#docx").onclick = () => job(async () => { const x = (s) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;"), f = (name, s) => ({ name, blob: new Blob(['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + s]) }), W = "http://schemas.openxmlformats.org/", body = (await text()).split("\n").map((l) => `<w:p><w:r>${x(l).split("\t").map((t) => `<w:t xml:space="preserve">${t}</w:t>`).join("<w:tab/>")}</w:r></w:p>`).join("");
  const z = await makeZip([f("[Content_Types].xml", `<Types xmlns="${W}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`), f("_rels/.rels", `<Relationships xmlns="${W}package/2006/relationships"><Relationship Id="rId1" Type="${W}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`), f("word/document.xml", `<w:document xmlns:w="${W}wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>`)]); save(new Blob([z], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), `${stem(cur.file.name)}.docx`); say("글자만 담은 워드 문서로 저장했어요. 표와 그림은 빠져요."); });
$("#prt").onclick = () => job(async () => { const box = $("#print"), ims = []; for (let i = 0; i < cur.pages; i++) { say(`${i + 1} / ${cur.pages}쪽 인쇄 준비 중`, i / cur.pages); const im = new Image(); im.src = await page(cur, i); await im.decode(); ims.push(im); } const [w, h] = cur.sizes[0], st = el("style", {}, `@page{size:${(w / 96 * 25.4).toFixed(1)}mm ${(h / 96 * 25.4).toFixed(1)}mm;margin:0}`); box.replaceChildren(st, ...ims); say("인쇄 창을 열었어요."); addEventListener("afterprint", () => box.replaceChildren(), { once: true }); print(); });
$("#rep").onsubmit = (e) => { e.preventDefault(); const from = $("#from").value, to = $("#to").value; if (!from) return; job(async () => { const r = await ask("replace", { id: cur.id, from, to }); $("#repOut").textContent = r.count ? `${r.count}곳을 바꿨어요. HWPX나 PDF로 저장하세요.` : "찾는 말이 문서에 없어요. 띄어쓰기를 확인해 주세요."; if (r.count) { wipe(cur); cur.pages = r.pages; cur.sizes = r.sizes; show(cur, true); } say(""); }); };
intake(add);
