import { $, el, copy, store, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { save, shareButton, canvas, encode, free } from "/tools/file/shared.js?v=cdbb9a25";
const KEY = "charcount-draft", t = $("#t"), sg = new Intl.Segmenter("ko", { granularity: "grapheme" }), blank = () => ({ text: "", lim: "", unit: "all" }), saved = store.get(KEY);
let qs = Array.isArray(saved?.qs) && saved.qs.length ? saved.qs.map((q) => ({ ...blank(), ...q })) : [blank()], cur = 0, hist = [];
$("#keep").checked = !!saved; if (saved?.nl) $("#nl").value = saved.nl;
// 한글만 있으면 빠른 길, 이모지나 조합 글자가 있으면 정확한 길
const split = (s) => /^[\x00-\x7f\u3000-\u303f\u3130-\u318f\uac00-\ud7a3\u2010-\u2027\uff00-\uffef]*$/.test(s) ? s.split("") : [...sg.segment(s)].map((x) => x.segment), enc = new TextEncoder();
const cost = { all: (c, nl) => c === "\n" ? (nl ? 1 : 0) : 1, no: (c) => /\s/.test(c) ? 0 : 1, euc: (c, nl) => c === "\n" ? nl : c.charCodeAt(0) < 128 ? 1 : 2, utf: (c, nl) => c === "\n" ? nl : enc.encode(c).length };
const sum = (cs, u, nl) => { const f = cost[u]; let n = 0; for (const c of cs) n += f(c, nl); return n; }, F = (n) => n.toLocaleString("ko-KR");
function tabs() { $("#qs").replaceChildren(...qs.map((q, i) => el("button", { type: "button", "aria-current": String(i === cur), onclick: () => { cur = i; load(); } }, `문항 ${i + 1}`)), qs.length < 12 ? el("button", { type: "button", onclick: () => { qs.push(blank()); cur = qs.length - 1; load(); t.focus(); } }, "+ 문항 추가") : "", ...(qs.length > 1 ? [el("button", { type: "button", onclick: () => { if (qs[cur].text && !confirm(`문항 ${cur + 1}을 지울까요?`)) return; qs.splice(cur, 1); cur = Math.max(0, cur - 1); load(); } }, "이 문항 빼기")] : [])); }
function load() { const q = qs[cur]; t.value = q.text; $("#lim").value = q.lim; $("#unit").value = q.unit; hist = []; $("#undo").disabled = true; tabs(); count(); }
$("#quick").append(...[500, 700, 1000, 1500].map((n) => el("button", { type: "button", class: "btn", onclick: () => { $("#lim").value = n; count(); } }, F(n))));
let gt; function count() {
  const s = t.value.replace(/\r\n?/g, "\n"), nl = +$("#nl").value, u = $("#unit").value, lim = Math.max(0, +$("#lim").value || 0), cs = split(s); Object.assign(qs[cur], { text: s, lim: $("#lim").value, unit: u });
  const words = s.trim() ? s.trim().split(/\s+/).length : 0, rows = [["공백 포함", sum(cs, "all", nl), 1], ["공백 제외", sum(cs, "no", nl), 1], ["한글 2바이트 기준", sum(cs, "euc", nl)], ["한글 3바이트 기준", sum(cs, "utf", nl)], ["단어 수", words], ["줄 수", s ? s.split("\n").length : 0]];
  $("#nums").replaceChildren(...rows.map(([n, v, hot]) => el("div", { class: hot ? "hot" : "sm" }, el("small", {}, n), el("b", {}, F(v)))));
  $("#mini").replaceChildren(...rows.slice(0, 3).map(([n, v], i) => el("span", {}, ["공백 포함", "제외", "바이트"][i], el("b", {}, F(v)))));
  const used = sum(cs, u, nl), over = lim && used > lim, un = /euc|utf/.test(u) ? "바이트" : "자"; $("#goalOut").hidden = !lim; $("#goal").classList.toggle("over", !!over); $("#gb").style.width = `${lim ? Math.min(100, used / lim * 100) : 0}%`; $("#left").textContent = over ? `${F(used - lim)}${un} 넘쳤어요` : `${F(lim - used)}${un} 더 쓸 수 있어요`; $("#cut").hidden = !over;
  if (over) { let n = 0, i = 0; const f = cost[u]; while (i < cs.length && n + f(cs[i], nl) <= lim) n += f(cs[i++], nl); $("#cut").replaceChildren(`${i > 24 ? "…" : ""}${cs.slice(Math.max(0, i - 24), i).join("")}`, el("mark", {}, cs.slice(i, i + 1500).join(""))); }
  if ($("#keep").checked) store.set(KEY, { qs, nl: $("#nl").value }); clearTimeout(gt); gt = setTimeout(() => { genko(s); habits(s); }, 250);
}
/* 200자 원고지 (20칸 10줄) */
const PAGE = 200, EX = "바람이 분다. 창가에 앉아 첫 문장을 적는다.\n원고지 한 칸에 한 글자씩, 24칸을 채우고 나면 이야기가 시작된다."; let cells = [], used = 1;
function lay(s) {
  const out = []; const col = () => out.length % 20, closing = /^[.,!?…:;)\]}”’"'」』》〉、。]$/;
  for (const line of s.split("\n")) { if (!line.trim()) { if (out.length) { while (col()) out.push(""); } continue; } while (col()) out.push(""); out.push(""); const cs = split(line.trim()); for (let i = 0; i < cs.length; i++) { let c = cs[i]; if (/^\s$/.test(c)) { if (col()) out.push(""); continue; } if (/^[a-z0-9]$/.test(c) && /^[a-z0-9]$/.test(cs[i + 1] || "")) c += cs[++i]; if (closing.test(c) && !col() && out.length > 1) out[out.length - 1] += c; else out.push(c); } }
  return out;
}
function drawPage(n, k = 1) {
  const S = 44 * k, G = 16 * k, M = 40 * k, c = canvas(M * 2 + S * 20, M * 2 + (S + G) * 10 + 30 * k), x = c.getContext("2d"); x.fillStyle = "#fffdf6"; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = "#d4604d"; x.lineWidth = 1.3 * k; x.strokeRect(M - 8 * k, M - 8 * k, S * 20 + 16 * k, (S + G) * 10 + 16 * k - G); x.textAlign = "center"; x.textBaseline = "middle";
  for (let r = 0; r < 10; r++) for (let i = 0; i < 20; i++) { const a = M + i * S, b = M + r * (S + G); x.strokeRect(a, b, S, S); const g = cells[n * PAGE + r * 20 + i]; if (g) { x.fillStyle = "#0e2230"; const small = g.length > 1 && !/\p{Extended_Pictographic}/u.test(g); x.font = `${(small ? 20 : 27) * k}px 'Gowun Dodum',sans-serif`; if (!small && /^[.,]$/.test(g)) x.fillText(g, a + S * .28, b + S * .66); else x.fillText(g, a + S / 2, b + S / 2 + k); } }
  x.fillStyle = "#a33d2b"; x.font = `${15 * k}px 'Gowun Dodum',sans-serif`; x.textAlign = "right"; x.fillText("20 × 10", M + S * 20, c.height - 20 * k); x.textAlign = "left"; x.fillText(`${n + 1}쪽`, M, c.height - 20 * k); return c;
}
function genko(s) { const ex = !s.trim(); cells = lay(ex ? EX : s); used = Math.max(1, Math.ceil(cells.length / PAGE)); const box = $("#gk"); [...box.children].forEach(free); box.replaceChildren(...Array.from({ length: Math.min(used, 8) }, (_, i) => { const c = drawPage(i); c.setAttribute("role", "img"); c.setAttribute("aria-label", `원고지 ${i + 1}쪽`); return c; })); $("#gkNote").textContent = ex ? "지금 보이는 글은 예시예요. 위에 글을 쓰면 여기에 옮겨 적어요." : `200자 원고지 ${F(used)}장 분량이에요.${used > 8 ? " 화면에는 8장까지만 보여 드려요." : ""}`; }
function habits(s) {
  const m = new Map(); for (const w of s.split(/\s+/)) { const k = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""); if ([...k].length > 1) m.set(k, (m.get(k) || 0) + 1); } const top = [...m].filter((x) => x[1] > 2).sort((a, b) => b[1] - a[1]).slice(0, 10); $("#rep").hidden = !top.length; $("#words").replaceChildren(...top.map(([w, n]) => el("span", {}, `${w} ${n}번`)));
  const long = s.split(/(?<=[.!?])\s+|\n/).filter((x) => x.length > 100); $("#long").hidden = !long.length; if (long.length) $("#long").textContent = `100자가 넘는 문장이 ${long.length}개 있어요. "${long[0].slice(0, 24)}…"부터 둘로 나누면 읽기 쉬워져요.`;
}
const change = (f) => { hist.push(t.value); $("#undo").disabled = false; const a = t.value.length; t.value = f(t.value); count(); return a - t.value.length; };
$("#tidy").onclick = () => { const n = change((s) => s.replace(/[ \t\u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim()); toast(n ? `빈칸 ${F(n)}개를 정리했어요.` : "정리할 빈칸이 없어요."); }; $("#undo").onclick = () => { t.value = hist.pop() ?? t.value; $("#undo").disabled = !hist.length; count(); }; $("#wipe").onclick = () => { if (t.value) { change(() => ""); toast("지웠어요. 되돌리기를 누르면 다시 나와요."); } }; $("#copy").onclick = () => t.value ? copy(t.value, "글을 복사했어요.") : toast("복사할 글이 없어요.");
$("#keep").onchange = (e) => { if (e.target.checked) { count(); toast("이 브라우저에 저장할게요."); } else { store.del(KEY); toast("저장한 글을 이 브라우저에서 지웠어요."); } };
const png = async () => { await document.fonts.load("27px 'Gowun Dodum'", "가"); const n = Math.min(used, 5), one = Array.from({ length: n }, (_, i) => drawPage(i, 1.4)), c = canvas(one[0].width, one[0].height * n), x = c.getContext("2d"); one.forEach((p, i) => { x.drawImage(p, 0, p.height * i); }); one.forEach(free); const b = await encode(c, "image/png"); free(c); return { blob: b, name: "원고지.png" }; };
$("#gkSave").onclick = async () => { const r = await png(); save(r.blob, r.name); if (used > 5) toast("앞에서부터 5장을 저장했어요."); }; shareButton($("#gkSend"), async () => [await png()]);
t.addEventListener("input", count); for (const i of ["lim", "unit", "nl"]) $("#" + i).addEventListener("input", count); load(); document.fonts.load("27px 'Gowun Dodum'", "바람이분다").then(() => count()).catch(() => {});
