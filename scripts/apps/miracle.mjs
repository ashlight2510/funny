// 다시 태어나기: 실제 나라별 출생아 수에 비례해 새로 태어날 곳을 뽑는 지구본. node scripts/apps/miracle.mjs
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs"; import { redirects, HOLD } from "./testb-common.mjs";
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/apps/src", f), "utf8")), NAME = { CD: "콩고민주공화국", CG: "콩고공화국", HK: "홍콩", MO: "마카오", PS: "팔레스타인", MM: "미얀마" };
// [두 글자 부호, 이름, 2023년 출생아, 2023년 기대수명, 위도, 경도]
export const D = read("miracle-births.json").map((r) => [r[0], NAME[r[0]] || r[1].replace(/\(.*\)/, "").trim(), ...r.slice(2)]);
const TOT = D.reduce((a, r) => a + r[2], 0), KR = D.find((r) => r[0] === "KR"), AVG = Math.round(TOT / KR[2]), pct = (f) => 100 * D.filter(f).reduce((a, r) => a + r[2], 0) / TOT, longer = D.filter((r) => r[3] > KR[3]), big = (n) => Math.round(n / 1e4).toLocaleString("ko-KR") + "만 명";
/** r은 0 이상 1 미만 */
export function born(D, tot, r) { let x = r * tot; for (const d of D) if ((x -= d[2]) < 0) return d; return D[0]; }
const OW = "https://ourworldindata.org/grapher/number-of-births-per-year", OL = "https://ourworldindata.org/grapher/life-expectancy";
const faq = [
  ["한국에 태어날 확률은 얼마인가요?", `2023년에 태어난 아기 약 ${big(TOT).replace("만 명", "만")} 명 가운데 한국에서 태어난 아기는 약 23만 6천 명이에요. 무작위로 한 명을 고르면 ${AVG}번에 한 번꼴, 약 ${(100 * KR[2] / TOT).toFixed(2)}%입니다.`],
  ["한국보다 조건이 좋은 곳에 태어날 확률은요?", `무엇을 조건으로 보느냐에 따라 달라요. 기대수명 하나만 보면 2023년에 한국(${KR[3]}세)보다 긴 곳은 ${longer.map((r) => r[1]).join(", ")}이고, 그곳에서 태어난 아기는 전체의 ${pct((r) => r[3] > KR[3]).toFixed(1)}%예요. 기대수명이 나라의 좋고 나쁨을 정하지는 않습니다.`],
  ["정말 무작위인가요?", "네. 나라마다 그해 태어난 아기 수만큼 칸을 주고 난수로 한 칸을 골라요. 인도가 자주 나오는 건 실제로 가장 많은 아기가 인도에서 태어나기 때문이에요."],
];
write("miracle", (() => { const r = createRequire(path.join(ROOT, "scripts/play/build.mjs"))("esbuild"); r.buildSync({ entryPoints: [path.join(ROOT, "scripts/apps/src/miracle-globe.js")], bundle: true, format: "esm", minify: true, target: "es2022", legalComments: "none", nodePaths: [path.join(ROOT, "scripts/play/node_modules")], outfile: path.join(ROOT, "public/tools/miracle/globe.js"), banner: { js: "/* three.js r188, MIT License, https://threejs.org/license */" } }); fs.writeFileSync(path.join(ROOT, "public/tools/miracle/world.json"), JSON.stringify({ d: D, land: read("miracle-land.json") }));
  return page({
  slug: "miracle", image: "/tools/miracle/og.jpg", name: "다시 태어나기", title: "다시 태어난다면 어느 나라? 한국에 태어날 확률 뽑기", desc: `전 세계에서 태어나는 아기 수에 맞춰 다음 생의 나라를 뽑아 보세요. 한국에 태어날 확률은 ${AVG}번에 한 번꼴이에요. 다시 한국에 태어날 때까지 몇 번 걸리는지 돌려 보고 다녀온 나라를 지구본에 모읍니다.`, cat: "GameApplication", faq,
  head: `<style>
.mr h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.mr .lede{margin-bottom:12px}
.mr .stage{position:relative;height:min(46vh,400px);min-height:300px;border-radius:14px;overflow:hidden;background:#17384a}.mr .stage canvas{display:block;width:100%;height:100%;cursor:grab}.mr .cnt{position:absolute;left:0;right:0;bottom:12px;text-align:center;color:var(--paper);font:800 34px var(--font-latin);pointer-events:none;font-variant-numeric:tabular-nums}
@media(min-width:820px){.mr .stage{height:520px}}
.mr .life{background:var(--sun);border-radius:14px;padding:18px 20px;min-height:196px}.mr .life h2{font-size:32px;margin:0 0 4px}.mr .life p{margin:0 0 4px}.mr .life.kr{background:#a9e6d2}
.mr .st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.mr .st div{border:2px solid var(--ink);border-radius:12px;padding:10px 4px;background:var(--paper);font-size:14px;line-height:1.4}.mr .st b{display:block;font:800 24px var(--font-latin)}
.mr .been{display:flex;flex-wrap:wrap;gap:6px;max-height:210px;overflow:auto;padding:0;margin:0;list-style:none}.mr .been li{padding:4px 10px;border-radius:7px;background:rgba(14,34,48,.08);font-size:15px}
</style>`,
  body: `<div class="mr"><h1>다시 태어나기</h1><p class="lede" id="lead">지금 이 순간 세상에 태어난다면, 어디일까요?</p>
<div class="cols"><div class="stack"><div class="stage" id="stage"><div class="cnt" id="cnt" aria-hidden="true"></div></div><button type="button" class="btn main wide huge" id="go">다시 태어나기</button><button type="button" class="btn wide" id="till">한국이 나올 때까지 돌리기</button></div>
<div class="stack"><div class="life" id="life" aria-live="polite"><h2>첫 번째 생을 기다리는 중</h2><p>인도에는 여섯 번에 한 번, 한국에는 ${AVG}번에 한 번꼴로 태어나요.</p></div><div class="st" id="st"></div><div class="row"><button type="button" class="btn" id="sh">내 환생 기록 보내기</button><button type="button" class="btn" id="rs">처음부터</button></div><div id="beenBox" hidden><h3>태어나 본 곳</h3><ul class="been" id="been"></ul></div></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["baby", "👶 출생아 수 그래프", "우리나라 출생아 수, 손으로 그려 보세요"], ["travel-type", "🥚 여행 유형 테스트", "이번 생에 가 볼 곳은 직접 고르세요"], ["average", "📏 한국 평균 vs 나", "이번엔 숫자로 나와 평균을 견줘요"]])}
<section class="prose"><h2>아기 100명 가운데</h2><p>2023년에 태어난 아기를 100명으로 줄이면 인도 ${pct((r) => r[0] === "IN").toFixed(0)}명, 중국 ${pct((r) => r[0] === "CN").toFixed(0)}명, 나이지리아 ${pct((r) => r[0] === "NG").toFixed(0)}명, 파키스탄 ${pct((r) => r[0] === "PK").toFixed(0)}명이에요. 한국은 아기를 ${Math.round(AVG / 100) * 100}명쯤 모아야 한 명이 나옵니다. 기대수명이 80세를 넘는 곳에서 태어나는 아기는 100명 중 ${pct((r) => r[3] >= 80).toFixed(0)}명쯤이에요.</p><p>태어날 곳은 아무도 고르지 못해요. 이 앱은 어느 나라가 더 낫다고 순위를 매기지 않습니다. 다만 지금 누리는 것 가운데 내가 정하지 않은 것이 꽤 많다는 걸 숫자로 느껴 볼 수 있어요.</p>
<p class="src">출생아 수: 유엔 세계인구전망 2024의 2023년 추정값(<a href="${OW}" target="_blank" rel="noopener">Our World in Data</a>). 한국 값은 통계청이 발표한 출생아 수와 조금 달라요. 기대수명: 2023년(<a href="${OL}" target="_blank" rel="noopener">Our World in Data</a>). 나라와 지역 ${D.length}곳을 유엔 구분대로 나눴고 표시 위치는 대략의 가운데예요. 위치: <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">mledoze/countries</a>(ODbL), 육지 윤곽: Natural Earth. 2026년 12월 22일에 확인했어요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, toast, calm } from "${ver("/assets/kit/kit.js")}";
const AVG = ${AVG}, KEY = "miracle-lives-v1", raw = store.get(KEY) || {};
${born}
${HOLD}
hold($(".mr"));
const { d: D, land } = await (await fetch("${ver("/tools/miracle/world.json")}")).json(), TOT = D.reduce((a, r) => a + r[2], 0), by = Object.fromEntries(D.map((r) => [r[0], r])), KR = by.KR;
const num = (x) => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0; let S = { n: num(raw.n), since: num(raw.since), best: num(raw.best), c: {} }; for (const [k, v] of Object.entries(raw.c || {})) if (by[k] && num(v)) S.c[k] = num(v);
let globe = null, busy = false; try { const m = await import("${ver("/tools/miracle/globe.js")}"); globe = m.createGlobe($("#stage"), land, D); } catch { $("#stage").append(el("p", { style: "color:#fff6de;text-align:center;padding:40px 20px" }, "이 기기에서는 지구본을 그릴 수 없지만 뽑기는 그대로 돼요.")); }
const rnd = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }, one = () => { const r = born(D, TOT, rnd()); S.n++; S.since++; S.c[r[0]] = (S.c[r[0]] || 0) + 1; return r; };
const oneIn = (r) => { const k = TOT / r[2]; return k < 10 ? k.toFixed(1).replace(".0", "") : Math.round(k).toLocaleString("ko-KR"); }, josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
function side() { const ks = Object.entries(S.c).sort((a, b) => b[1] - a[1]); $("#st").replaceChildren(...[[S.n.toLocaleString("ko-KR"), "번 태어남"], [ks.length + "/" + D.length, "가 본 곳"], [S.best ? S.best.toLocaleString("ko-KR") : "아직", "한국까지 최단"]].map(([b, t]) => el("div", {}, el("b", {}, b), t))); $("#beenBox").hidden = !ks.length; $("#been").replaceChildren(...ks.map(([k, n]) => el("li", {}, by[k][1] + (n > 1 ? " ×" + n.toLocaleString("ko-KR") : "")))); globe?.seen(ks.map(([k]) => by[k])); store.set(KEY, S); }
function card(r, till) { const kr = r[0] === "KR", took = S.since; if (kr) { S.best = S.best ? Math.min(S.best, took) : took; S.since = 0; }
  const gap = r[3] - KR[3], b = $("#life"); b.className = "life" + (kr ? " kr" : ""); $("#cnt").textContent = till ? took.toLocaleString("ko-KR") + "번째" : "";
  fill(b, el("p", {}, S.n.toLocaleString("ko-KR") + "번째 생"), el("h2", {}, r[1]), el("p", {}, oneIn(r) + "번에 한 번 나오는 곳이에요. 2023년에 아기 " + (r[2] >= 1e4 ? Math.round(r[2] / 1e4).toLocaleString("ko-KR") + "만 명이" : r[2].toLocaleString("ko-KR") + "명이") + " 태어났어요."), el("p", {}, "기대수명은 " + r[3] + "세" + (kr ? "예요." : ", 한국보다 " + (Math.abs(gap) < .05 ? "거의 같아요." : Math.abs(gap).toFixed(1) + "년 " + (gap > 0 ? "길어요." : "짧아요.")))), kr ? el("p", {}, el("strong", {}, took.toLocaleString("ko-KR") + "번 만에 다시 한국이에요. ")," 평균은 " + AVG + "번이에요." + (took < AVG / 4 ? " 아주 빨리 돌아왔네요." : took > AVG * 2 ? " 먼 길을 돌아왔네요." : "")) : null); if (kr) last = took; }
let last = 0; const lock = (on) => { busy = on; $("#go").disabled = $("#till").disabled = on; };
$("#go").onclick = async () => { if (busy) return; lock(true); const r = one(); $("#cnt").textContent = ""; if (globe) await globe.go(r[4], r[5], r[1]); card(r); side(); lock(false); $("#go").focus({ preventScroll: true }); };
$("#till").onclick = async () => { if (busy) return; lock(true); let r, k = S.since; do r = one(); while (r[0] !== "KR"); globe?.fly(true); const to = S.since, t0 = performance.now(), len = calm ? 1 : 1900; await new Promise((ok) => { const f = (t) => { const p = Math.min(1, (t - t0) / len); $("#cnt").textContent = Math.round(k + (to - k) * p).toLocaleString("ko-KR") + "번째"; p < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); setTimeout(ok, len + 400); }); globe?.fly(false); if (globe) await globe.go(r[4], r[5], r[1]); card(r, true); side(); lock(false); };
$("#sh").onclick = () => { const ks = Object.keys(S.c); share(!S.n ? "다시 태어난다면 어느 나라일까? 한국은 " + AVG + "번에 한 번이래." : last ? "나는 " + last.toLocaleString("ko-KR") + "번 만에 다시 한국에 태어났어. 평균은 " + AVG + "번이래.\\n너는 몇 번 만에 돌아올까?" : S.n + "번 태어나서 " + ks.length + "곳에 가 봤는데 아직 한국은 못 갔어.\\n평균 " + AVG + "번에 한 번이래. 너는 어디 나와?"); };
$("#rs").onclick = () => { if (S.n && !confirm("태어난 기록 " + S.n.toLocaleString("ko-KR") + "번을 지울까요?")) return; S = { n: 0, since: 0, best: 0, c: {} }; last = 0; side(); $("#cnt").textContent = ""; $("#life").className = "life"; fill($("#life"), el("h2", {}, "첫 번째 생을 기다리는 중"), el("p", {}, "버튼을 누르면 지구본이 돌아요.")); }; side();
</script>` }); })());
redirects("miracle", ["survey.html", "result.html", "result/why.html", "result/impact.html", "result/full.html", ...["what-if-different", "what-to-do", "why-so-low", "why-include-sperm", "how-to-live", "what-means", "is-accurate", "can-change", "how-calculated", "daily-life"].map((x) => `faq/${x}.html`)]);
