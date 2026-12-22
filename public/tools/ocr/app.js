import { $, el, copy } from "/assets/kit/kit.js?v=8a978e3a";
import { stem, intake, openImage, thumb, encode, draw, free, canvas, save, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { recognize, LANGS } from "/tools/ocr/engine.js?v=1f75e0d7";
const NS = "http://www.w3.org/2000/svg", form = $("#opt"), ov = $("#ov"); let items = [], cur = null, busy = false, picking = false;
const textOf = (it) => { let out = "", last = null; for (const l of it.lines) { if (last) out += last.para !== l.para ? "\n\n" : $("#join").checked ? " " : "\n"; out += l.text; last = l; } return out; };
async function add(files) {
  $("#work").hidden = false; $("#empty").hidden = true; $("#top").classList.remove("cols"); $("#drop").classList.add("small"); err(""); const bad = [], fresh = [];
  for (const file of files.slice(0, 30)) try { const b = await openImage(file), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = draw(b, b.width * k, b.height * k, "#fff"), it = { file, w: b.width, h: b.height, thumb: await thumb(b, 160), view: URL.createObjectURL(await encode(c, "image/jpeg", .85)), lines: [], text: "", state: "wait" }; free(c); free(b); items.push(it); fresh.push(it); } catch (e) { bad.push(`${file.name}: ${errText(e)}`); }
  if (bad.length) err(bad.join(" ")); if (!items.length) return; if (fresh[0]) show(fresh[0]); run();
}
const err = (m) => { $("#err").hidden = !m; $("#err").textContent = m || ""; };
async function run() { if (busy) return; busy = true; for (let it; (it = items.find((i) => i.state === "wait"));) { it.state = "work"; await read(it); } busy = false; }
async function read(it, region) {
  $("#prog").hidden = false; const n = items.indexOf(it) + 1, step = (t, p) => { $("#pt").textContent = `${items.length > 1 ? `${n} / ${items.length}장. ` : ""}${t}`; $("#pb").style.width = `${p * 100}%`; }; step("사진을 준비하고 있어요", 0);
  try {
    const b = await openImage(it.file), k = Math.min(1, 4000 / Math.max(b.width, b.height)), src = k < 1 ? draw(b, b.width * k, b.height * k) : b, sc = (r, f) => ({ ...r, x: r.x * f, y: r.y * f, w: r.w * f, h: r.h * f });
    const lines = (await recognize(src, LANGS[form.lang.value], step, region && sc(region, k))).map((l) => sc(l, 1 / k)); if (src !== b) free(src); free(b);
    it.lines = lines; it.text = textOf(it); it.state = "done"; if (it === cur) show(it); if (!lines.length) err(region ? "고른 부분에서 글자를 찾지 못했어요. 조금 넓게 잡아 보세요." : `${it.file.name}: 글자를 찾지 못했어요. 더 크고 선명한 사진으로 해 보세요.`);
  } catch (e) { it.state = "error"; err(errText(e)); }
  $("#prog").hidden = true;
}
function show(it) {
  cur = it; $("#img").src = it.view; ov.setAttribute("viewBox", `0 0 ${it.w} ${it.h}`);
  ov.replaceChildren(...it.lines.map((l) => { const r = document.createElementNS(NS, "rect"); for (const [k, v] of Object.entries({ x: l.x - 3, y: l.y - 3, width: l.w + 6, height: l.h + 6, class: "l" + (l.conf < 65 ? " low" : ""), tabindex: 0, role: "button", "aria-label": `복사: ${l.text}` })) r.setAttribute(k, v); const go = () => copy(l.text, `복사했어요: ${l.text.slice(0, 24)}`); r.addEventListener("click", go); r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); return r; }));
  $("#tabs").hidden = items.length < 2; $("#tabs").replaceChildren(...items.map((i, n) => el("button", { type: "button", "aria-current": String(i === it), "aria-label": `${n + 1}번째 사진`, onclick: () => show(i) }, el("img", { src: i.thumb, alt: "" })))); $("#allTxt").hidden = items.length < 2; $("#text").value = it.text; meta();
}
function meta() {
  const t = $("#text").value; if (cur) cur.text = t; $("#cnt").textContent = t ? `${[...t].length.toLocaleString()}자` : "";
  const s = new Set(), take = (re, f = (x) => x) => (t.match(re) || []).forEach((m) => { const v = f(m.trim()); if (v && ![...s].some((o) => o.includes(v))) s.add(v); });
  take(/https?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+/gi); take(/[\w.+-]+@[\w-]+\.[\w.-]+/g); take(/\b\d{2,6}(?: ?- ?\d{2,7}){2,3}\b/g, (x) => x.replace(/ /g, "")); take(/\b1\d{3}-\d{4}\b/g); take(/\b\d{10,16}\b/g);
  $("#foundBox").hidden = !s.size; $("#found").replaceChildren(...[...s].slice(0, 12).map((v) => el("button", { type: "button", class: "btn", onclick: () => copy(v, `복사했어요: ${v}`) }, v)));
}
$("#text").addEventListener("input", meta); $("#join").onchange = () => { items.forEach((i) => { i.text = textOf(i); }); if (cur) show(cur); };
$("#copy").onclick = () => copy($("#text").value); $("#txt").onclick = () => save(new Blob(["\ufeff" + $("#text").value], { type: "text/plain" }), `${stem(cur.file.name)}.txt`);
$("#allTxt").onclick = () => save(new Blob(["\ufeff" + items.map((i) => `[${i.file.name}]\n${i.text}`).join("\n\n")], { type: "text/plain" }), "사진 글자.txt");
$("#whole").onclick = () => again(); async function again(region) { if (busy || !cur) return; busy = true; err(""); await read(cur, region); busy = false; run(); }
form.addEventListener("change", () => { if (items.length) { items.forEach((i) => { i.state = "wait"; }); run(); } });
$("#part").onclick = () => mode(!picking); function mode(v) { picking = v; ov.classList.toggle("pick", v); $("#part").setAttribute("aria-pressed", v); $("#part").textContent = v ? "그만두기" : "필요한 부분만 읽기"; $("#tip").textContent = v ? "사진 위에서 읽을 부분을 드래그하세요." : "줄을 누르면 그 줄만 복사돼요. 빨간 줄은 틀렸을 수 있으니 확인해 주세요."; }
ov.addEventListener("pointerdown", (e) => { if (!picking || busy) return; e.preventDefault(); ov.setPointerCapture(e.pointerId); const b = ov.getBoundingClientRect(), at = (m) => [Math.max(0, Math.min(1, (m.clientX - b.left) / b.width)) * cur.w, Math.max(0, Math.min(1, (m.clientY - b.top) / b.height)) * cur.h], [x0, y0] = at(e), r = document.createElementNS(NS, "rect"); r.setAttribute("class", "rg"); ov.append(r); let g = null;
  ov.onpointermove = (m) => { const [x, y] = at(m); g = { x: Math.min(x, x0), y: Math.min(y, y0), w: Math.abs(x - x0), h: Math.abs(y - y0) }; r.setAttribute("x", g.x); r.setAttribute("y", g.y); r.setAttribute("width", g.w); r.setAttribute("height", g.h); };
  ov.onpointerup = ov.onpointercancel = () => { ov.onpointermove = ov.onpointerup = ov.onpointercancel = null; if (g && g.w > cur.w * .02 && g.h > cur.h * .01) { mode(false); again(g); } else r.remove(); }; });
intake(add);
$("#demo").onclick = async () => { await document.fonts.load("40px Jua", "가"); const c = canvas(1000, 760), x = c.getContext("2d"); x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 1000, 760); x.fillStyle = "#ffb81c"; x.fillRect(0, 0, 1000, 130); x.fillStyle = "#0e2230"; x.font = "700 56px sans-serif"; x.fillText("동네 책 모임 안내", 60, 86); x.font = "38px sans-serif"; ["매달 첫째 토요일 오후 두 시에 만나요.", "장소는 도서관 2층 작은 방입니다.", "회비 10,000원은 아래 계좌로 보내 주세요.", "가나은행 000-1234-567890", "문의 book@example.com", "Bring your favorite book!"].forEach((t, i) => x.fillText(t, 60, 220 + i * 90)); add([new File([await encode(c, "image/png")], "예시 안내문.png", { type: "image/png" })]); free(c); };
