// 사다리타기. node scripts/apps/ladder.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["사다리 결과는 공정한가요?", "네. 먼저 모든 연결 방법 가운데 하나를 똑같은 확률로 고르고, 그 결과가 나오도록 가로줄을 놓아요. 그래서 어느 자리에서 출발해도 유리하거나 불리하지 않아요."],
  ["가로줄을 미리 볼 수 없나요?", "출발하기 전에는 가려 둬요. 한 명이라도 출발하면 가림막이 열려요."],
  ["몇 명까지 할 수 있나요?", "2명부터 12명까지 할 수 있어요. 결과 칸이 모자라면 '통과'로 채워 드려요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#bd{position:relative;border:2px solid var(--ink);border-radius:14px;background:#bfe6d3;overflow-x:auto}#bd svg{display:block;width:100%;min-width:var(--w)}#bd text{font:400 15px var(--font-play);fill:var(--ink);text-anchor:middle}
#bd .who{cursor:pointer}#bd .who:focus-visible circle{stroke:#ff4b33;stroke-width:5}#cover{transition:opacity .4s}#cover.off{opacity:0;pointer-events:none}
#out{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0 18px}#out li{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}#out strong{font:400 18px var(--font-play)}
</style>`;
const body = `<div class="head"><div><h1>사다리타기</h1><p>내 동물을 누르면 사다리를 타고 내려가요.</p></div><button type="button" id="mute"></button></div>
<div id="bd"></div>
<div class="row" style="margin-top:14px"><button type="button" id="all" class="btn main huge">모두 출발</button><button type="button" id="new" class="btn">새 사다리</button></div>
<ul id="out" aria-live="polite" style="margin-top:16px"></ul><button type="button" id="share" class="btn wide" hidden style="margin-top:14px">결과 보내기</button>
<div class="cols" style="margin-top:28px"><div class="f"><label for="nm">타는 사람</label><textarea id="nm" rows="6" spellcheck="false"></textarea></div><div class="f"><label for="rs">도착하는 곳</label><textarea id="rs" rows="6" spellcheck="false"></textarea><div class="row" id="sets" style="margin-top:10px"></div></div></div>
${AD}
${nextList([["order-random", "🏁 구슬 레이스", "구슬이 달려 순서를 정해요"], ["team-split", "🧢 팀 나누기", "이름만 넣으면 공평하게 나눠요"], ["spin-wheel", "🎡 3D 돌림판", "바늘이 하나를 골라요"]])}
<section class="prose"><h2>이럴 때 써 보세요</h2><p>커피 내기라면 도착하는 곳에 '커피 사기'를 하나 적고 나머지는 '통과'로 두세요. 청소 당번을 정할 때는 구역 이름을 적으면 한 번에 나뉘어요.</p><p>한 명씩 눌러서 내려가면 마지막 사람까지 긴장이 이어지고, 시간이 없으면 모두 출발을 누르세요.</p></section>
${faqList(faq)}`;
const js = `<script type="module">
import { $, el, share, calm, store } from "/assets/kit/kit.js"; import { names, rint, shuffle, pet, COLORS, beep, win, muteBtn } from "${ver("/assets/party/party.js")}";
const NS = "http://www.w3.org/2000/svg", S = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [x, v] of Object.entries(a)) e.setAttribute(x, v); e.append(...k); return e; };
const SETS = [["커피 내기", ["커피 사기"]], ["순서 정하기", "num"], ["간식 심부름", ["편의점 다녀오기", "돈 내기"]], ["집안일", ["설거지", "빨래", "청소기", "분리수거"]]];
const get = names("#nm", { max: 12, onChange: () => build() }), rs = $("#rs"); rs.value = store.get("ff-ladder-r", "커피 사기\\n통과\\n통과\\n통과"); rs.oninput = () => { store.set("ff-ladder-r", rs.value); build(); };
$("#sets").append(...SETS.map(([n, v]) => el("button", { type: "button", class: "btn", onclick: () => { const c = get().length; rs.value = (v === "num" ? Array.from({ length: c }, (_, i) => i + 1 + "번") : v).join("\\n"); rs.oninput(); } }, n)));
let P = [], G = [], rungs = [], done = new Set(), busy = 0, gen = 0; const W = 92, TOP = 96, H = 380, RUN = () => ++gen;
/* 도착 순열을 먼저 고르고, 이웃 자리 바꾸기로 풀어 가로줄을 만든다 */
export function make(n) {
  const target = shuffle([...Array(n).keys()]), cur = [...Array(n).keys()], sw = [], pos = target.map((_, i) => target.indexOf(i)); // pos[i] = i번이 도착할 자리
  for (let k = 0; k < n * 2; k++) { const a = rint(n - 1); sw.push(a); [cur[a], cur[a + 1]] = [cur[a + 1], cur[a]]; }
  for (;;) { const bad = []; for (let i = 0; i < n - 1; i++) if (pos[cur[i]] > pos[cur[i + 1]]) bad.push(i); if (!bad.length) break; const a = bad[rint(bad.length)]; sw.push(a); [cur[a], cur[a + 1]] = [cur[a + 1], cur[a]]; }
  const lv = Array(n).fill(-1), out = sw.map((a) => { const l = Math.max(lv[a], lv[a + 1]) + 1; lv[a] = lv[a + 1] = l; return { a, l }; }), L = Math.max(...out.map((r) => r.l)) + 1;
  return { rungs: out.map((r) => ({ a: r.a, y: (r.l + .5 + (rint(100) / 100 - .5) * .5) / L })).sort((x, y) => x.y - y.y), pos };
}
export function trace(rungs, i) { const pts = [[i, 0]]; for (const r of rungs) if (r.a === i || r.a + 1 === i) { pts.push([i, r.y]); i = r.a === i ? i + 1 : i - 1; pts.push([i, r.y]); } pts.push([i, 1]); return { pts, end: i }; }
window.__ladder = { make, trace };
const X = (i) => W / 2 + i * W, Y = (y) => TOP + 16 + y * H;
function build() {
  RUN(); P = get(); const n = P.length, list = rs.value.split("\\n").map((s) => s.trim().slice(0, 14)).filter(Boolean); $("#all").disabled = n < 2; $("#out").replaceChildren(); $("#share").hidden = true; done = new Set(); busy = 0; if (n < 2) { $("#bd").replaceChildren(el("p", { style: "padding:60px 20px;margin:0;text-align:center" }, "두 명 이상 적어 주세요.")); return; }
  G = shuffle(Array.from({ length: n }, (_, i) => list[i] || "통과")); rungs = make(n).rungs; const w = n * W, h = TOP + H + 92, svg = S("svg", { viewBox: \`0 0 \${w} \${h}\`, role: "group", "aria-label": "사다리" }); $("#bd").style.setProperty("--w", Math.min(w, 74 * n) + "px"); svg.style.maxHeight = "620px";
  for (let i = 0; i < n; i++) svg.append(S("line", { x1: X(i), x2: X(i), y1: Y(-.02), y2: Y(1.02), stroke: "#0e2230", "stroke-width": 5, "stroke-linecap": "round" }));
  for (const r of rungs) svg.append(S("line", { x1: X(r.a), x2: X(r.a + 1), y1: Y(r.y), y2: Y(r.y), stroke: "#0e2230", "stroke-width": 5 }));
  svg.append(S("g", { id: "paths", fill: "none", "stroke-width": 9, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  const cov = S("g", { id: "cover" }, S("rect", { x: 0, y: Y(.07), width: w, height: H * .86, fill: "#0e2230" }), (() => { const t = S("text", { x: w / 2, y: Y(.5) }, "출발하면 열려요"); t.style.cssText = "fill:#fff6de;font-size:22px"; return t; })()); svg.append(cov);
  G.forEach((g, i) => { svg.append(S("rect", { x: X(i) - 42, y: Y(1) + 12, width: 84, height: 48, rx: 8, fill: "#fffdf6", stroke: "#0e2230", "stroke-width": 2, "data-g": i })); const words = g.length > 6 ? [g.slice(0, Math.ceil(g.length / 2)), g.slice(Math.ceil(g.length / 2))] : [g], k = g.includes(" ") && g.length > 6 ? [g.slice(0, g.indexOf(" ")), g.slice(g.indexOf(" ") + 1)] : words; k.forEach((t, j) => svg.append(S("text", { x: X(i), y: Y(1) + (k.length > 1 ? 31 + j * 19 : 41) }, t))); });
  P.forEach((name, i) => { const id = "cp" + i, g = S("g", { class: "who", tabindex: 0, role: "button", "aria-label": name + " 출발", "data-i": i }, S("clipPath", { id }, S("circle", { r: 26 })), S("circle", { r: 27, fill: "#fff", stroke: COLORS[i % 8], "stroke-width": 5 }), S("image", { href: pet(i), x: -26, y: -26, width: 52, height: 52, "clip-path": \`url(#\${id})\` })); g.setAttribute("transform", \`translate(\${X(i)} 62)\`); g.onclick = () => go(i); g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); } }; svg.append(S("text", { x: X(i), y: 22 }, name.length > 6 ? name.slice(0, 6) + "…" : name), g); });
  $("#bd").replaceChildren(svg);
}
async function go(i, fast) {
  if (done.has(i)) return; done.add(i); const my = gen; busy++; $("#cover").classList.add("off"); const { pts, end } = trace(rungs, i), g = $(\`.who[data-i="\${i}"]\`), c = COLORS[i % 8], off = (i % 5 - 2) * 3; let d = [[X(i), 62], ...pts.map(([a, y]) => [X(a), Y(y)])]; const path = S("polyline", { stroke: c, opacity: .9 }); path.setAttribute("transform", \`translate(\${off} 0)\`); $("#paths").append(path); g.parentNode.append(g);
  const seg = d.slice(1).map((p, k) => Math.hypot(p[0] - d[k][0], p[1] - d[k][1])), total = seg.reduce((a, b) => a + b, 0), ms = calm ? 1 : Math.min(fast ? 2600 : 4200, total * (fast ? 2.2 : 3.6)); let last = 0;
  await new Promise((res) => { const t0 = performance.now(); (function f(now) { if (my !== gen) return res(); let s = Math.min(1, Math.max(0, now - t0) / ms) * total, k = 0; while (k < seg.length - 1 && s > seg[k]) s -= seg[k++]; const u = seg[k] ? Math.min(1, s / seg[k]) : 1, x = d[k][0] + (d[k + 1][0] - d[k][0]) * u, y = d[k][1] + (d[k + 1][1] - d[k][1]) * u; if (k !== last) { last = k; if (k % 2) beep(500 + k * 25, .06, .05); } g.setAttribute("transform", \`translate(\${x} \${y})\`); path.setAttribute("points", [...d.slice(0, k + 1), [x, y]].map((p) => p.join()).join(" ")); if (now - t0 >= ms) res(); else requestAnimationFrame(f); })(t0); });
  if (my !== gen) return; busy--; $(\`rect[data-g="\${end}"]\`).setAttribute("fill", G[end] === "통과" ? "#fff6de" : "#ffb81c"); $("#out").append(el("li", { class: "pop" }, el("img", { class: "av", src: pet(i), alt: "" }), el("span", {}, P[i], el("br"), el("strong", {}, G[end])))); G[end] === "통과" ? beep(700, .15) : win(); if (done.size === P.length && !busy) $("#share").hidden = false;
}
$("#all").onclick = async () => { const my = gen; for (let i = 0; i < P.length; i++) { if (my !== gen) return; go(i, true); await new Promise((r) => setTimeout(r, calm ? 0 : 280)); } }; $("#new").onclick = build;
$("#share").onclick = () => share("사다리 결과\\n" + [...$("#out").children].map((l) => l.querySelector("span").childNodes[0].textContent + ": " + l.querySelector("strong").textContent).join("\\n")); muteBtn("#mute"); build();
</script>`;
write("ladder", page({ slug: "ladder", name: "사다리타기", cat: "GameApplication", title: "사다리타기 게임 | 온라인 사다리 뽑기·커피 내기", desc: "이름과 결과를 적으면 동물 친구가 사다리를 타고 내려가는 무료 온라인 사다리타기입니다. 커피 내기, 순서 정하기, 청소 당번을 2명부터 12명까지 공평하게 정하세요.", faq, head: css, body, script: js }));
console.log("built ladder");
