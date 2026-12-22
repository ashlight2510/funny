import fs from "node:fs"; import path from "node:path";
// 물 스무 컵: 하루의 기운을 화분 여섯 개에 두 번(지금, 바라는 대로) 부어 차이를 본다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
export const POTS = [
  ["일·공부", "#2aa9e0", "끝낼 시간을 먼저 정하고 시작하기", "제일 하고 싶은 일 하나에만 25분 쓰기"],
  ["잠", "#17384a", "주말 늦잠은 한 시간만 더", "오늘 밤 30분 먼저 불 끄기"],
  ["몸", "#ff4b33", "운동 하루 쉬고 스트레칭만", "점심 먹고 10분 걷기"],
  ["사람", "#ffb81c", "이번 주 약속 하나를 다음 달로", "보고 싶던 한 명에게 먼저 연락하기"],
  ["놀기", "#16b892", "영상은 볼 것을 정하고 켜기", "아무 쓸모 없는 재밌는 일 하나 하기"],
  ["혼자 있기", "#c2447a", "산책은 친구와 같이 가 보기", "휴대폰 없이 혼자 20분 보내기"],
];
export const TYPES = [
  ["책상 정글", "일·공부 화분만 천장까지 자랐어요. 잘 크고 있지만 옆 화분에 그늘이 졌네요. 결과가 나오는 날과 쉬는 날을 달력에 같이 적어 보세요."],
  ["이불 숲", "잠에 물을 듬뿍 줬어요. 몸이 필요해서 그런 시기라면 잘하고 있는 거예요. 충분히 자도 계속 졸리면 병원에 물어보는 것도 방법이에요."],
  ["땀나는 온실", "몸을 움직이는 데 가장 많이 썼어요. 몸은 튼튼한데 쉬는 날에도 뭔가 해야 할 것 같다면 화분도 가끔 말려야 산다는 걸 떠올려 주세요."],
  ["사랑방 덩굴", "사람 쪽으로 덩굴이 뻗었어요. 초대도 부탁도 당신에게 모입니다. 마지막으로 나를 위해 약속을 비운 날이 언제였는지 생각해 보세요."],
  ["놀이터 선인장", "재밌는 데 물을 아끼지 않아요. 즐겁게 사는 재능이 있네요. 놀고 나서 더 피곤하다면 노는 게 아니라 버티는 시간일 수 있어요."],
  ["비밀 정원", "혼자 있는 시간에 가장 많이 부었어요. 고요해야 힘이 나는 편이네요. 문을 닫아 두더라도 열쇠 하나쯤은 친한 사람에게 주세요."],
  ["고른 화단", "어느 하나 치우치지 않고 부었어요. 화려하진 않아도 시든 화분이 없는 게 이 정원의 자랑이에요."],
  ["두 그루 정원", "화분 두 개가 나란히 키가 커요. 둘 사이를 오가며 바쁘게 사는 중이네요. 하나가 힘든 날 다른 하나가 받쳐 줍니다."],
];
export function shape(v) { const m = Math.max(...v), a = v.indexOf(m), s = [...v].sort((x, y) => y - x); return s[0] - s[5] <= 3 && s[5] > 0 ? 6 : s[0] - s[1] <= 1 && s[1] - s[2] >= 2 ? 7 : a; }
const faq = [
  ["정답인 비율이 있나요?", "없어요. 시험 기간이면 공부에 많이 쏠리는 게 자연스럽고, 아픈 날에는 잠이 전부여도 됩니다. 지금과 바라는 모습의 차이만 보세요."],
  ["왜 스무 컵인가요?", "한 컵이 5%라서 고민하기 딱 좋은 크기예요. 100칸으로 나누면 계산이 되고, 10칸이면 너무 뭉뚱그려지더라고요."],
  ["지난번 결과와 비교할 수 있나요?", "네. 마지막 결과 하나가 이 기기 브라우저에만 저장되고, 다음에 하면 무엇이 늘고 줄었는지 보여 드려요. 서버로는 보내지 않아요."],
];
write("energy", page({
  slug: "energy", image: "/tools/energy/og.jpg", name: "물 스무 컵", title: "내 에너지 배분 테스트: 물 스무 컵을 어디에 부을까", desc: "하루의 기운이 물 스무 컵이라면 일, 잠, 몸, 사람, 놀기, 혼자 있기에 몇 컵씩 부을까요? 지금 모습과 바라는 모습을 나란히 심어 보고 이번 주에 옮길 한 컵을 찾는 에너지 밸런스 테스트입니다.", cat: "LifestyleApplication", faq,
  head: `<style>
.en h1{font-size:clamp(27px,6vw,42px);margin-bottom:2px}.en .lede{margin-bottom:12px;min-height:2.6em}
.en .can{display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:10px 14px;border-radius:12px;background:#cfeefb}.en .can b{font:800 34px/1 var(--font-latin);min-width:1.3em;text-align:right;font-variant-numeric:tabular-nums}.en .drops{display:flex;flex-wrap:wrap;gap:4px;flex:1}.en .drops i{width:13px;height:17px;border-radius:50% 50% 50% 50%/65% 65% 38% 38%;background:#1789bd;clip-path:path("M6.5 0C9 5 13 7 13 11.5a6.5 5.5 0 0 1-13 0C0 7 4 5 6.5 0Z");transition:opacity .2s}.en .drops i.x{opacity:.16}
.en .garden{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(min-width:760px){.en .garden{grid-template-columns:repeat(6,1fr)}}
.en .pot{position:relative;border:2px solid var(--ink);border-radius:12px;background:var(--paper);overflow:hidden;text-align:center}
.en .pour{display:block;width:100%;border:0;background:none;padding:6px 0 0;cursor:pointer;color:var(--ink);touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.en .pour svg{display:block;width:100%;height:clamp(120px,18vh,190px)}.en .pour strong{display:block;font:400 17px/1.3 var(--font-play)}.en .pour:focus-visible{outline:4px solid var(--sun);outline-offset:-4px}
.en .plant{transition:transform .35s cubic-bezier(.3,1.6,.5,1);transform-origin:60px 128px}
.en .minus{display:flex;align-items:center;justify-content:space-between}.en .minus b{font:800 22px var(--font-latin);padding-left:14px}.en .minus button{width:48px;height:46px;border:0;background:none;font:800 24px var(--font-latin);cursor:pointer;color:var(--ink)}.en .minus button:disabled{opacity:.25}
.en .act{position:sticky;bottom:0;background:var(--paper-2);padding:12px 0;z-index:2}
.en .res{background:var(--sun);border-radius:14px;padding:20px}.en .res h2{font-size:34px;margin:0 0 4px}.en .res p{margin:0}
.en .gap{display:grid;gap:12px;margin:0;padding:0;list-style:none}.en .gap li{display:grid;grid-template-columns:84px 1fr;gap:10px;align-items:center;font:400 16px var(--font-play)}.en .gap .b{display:grid;gap:3px}.en .gap .b span{display:flex;align-items:center;gap:7px;font:700 14px var(--font-latin)}.en .gap .b i{height:12px;border-radius:3px;min-width:3px}.en .gap .b span+span i{background:repeating-linear-gradient(90deg,var(--c) 0 6px,transparent 6px 9px)!important;outline:1.5px solid var(--c);outline-offset:-1.5px}
.en .swap{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;background:var(--ink);color:var(--paper);border-radius:14px;padding:18px}.en .swap small{font-size:14px}.en .swap b{display:block;font:400 21px var(--font-play);color:var(--sun)}.en .swap>span{font-size:28px}
</style>`,
  body: `<div class="en"><h1 id="h">물 스무 컵</h1><p class="lede" id="lead" aria-live="polite"></p><div id="work"><div class="can"><b id="left">20</b><span>컵</span><div class="drops" id="drops" aria-hidden="true"></div></div><div class="garden" id="garden"></div><div class="act"><button type="button" class="btn main wide" id="next" disabled></button></div></div><div id="res" hidden></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["drain", "🔋 내 배터리 사용량", "하루를 보내며 기운이 어디서 새는지 봐요"], ["life", "⏳ 인생 시간 대시보드", "남은 시간을 주말과 여름으로 세어 봐요"], ["rest", "📝 휴식 신청서", "쉴 이유를 적으면 결재가 나요"]])}
<section class="prose"><h2>한 컵만 옮기면 돼요</h2><p>바라는 모습과 지금이 많이 달라도 한 번에 다 바꾸지 마세요. 한 컵은 하루 기운의 5%예요. 이번 주에 한 컵만 옮기고, 다음 주에 다시 부어 보세요. 옮기는 동안 시드는 화분이 있으면 되돌려도 됩니다.</p></section>
<section><h2>여덟 가지 정원</h2><ul class="next">${TYPES.map((t) => `<li class="panel" style="padding:14px 16px"><h3>${t[0]}</h3>${t[1].split(". ")[0].replace(/\.$/, "")}.</li>`).join("")}</ul></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, store, calm } from "${ver("/assets/kit/kit.js")}";
const P = ${JSON.stringify(POTS)}, T = ${JSON.stringify(TYPES)}, KEY = "energy-cups-v1", N = 20;
${shape}
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);
let step = 0, now = null, v = [0, 0, 0, 0, 0, 0]; const sum = () => v.reduce((a, b) => a + b, 0), old = store.get(KEY), prev = Array.isArray(old) && old.length === 6 && old.every(Number.isFinite) ? old : null;
function svg(i) {
  const c = P[i][1], leaf = (y, s) => '<path d="M60 ' + y + 'q' + 26 * s + ' -20 ' + 34 * s + ' -2q' + -14 * s + ' 14 ' + -34 * s + ' 2" fill="' + (s > 0 ? "#16b892" : "#0f8f70") + '"/>';
  const head = [ '<rect x="42" y="16" width="36" height="30" rx="4" fill="' + c + '"/><path d="M48 25h24M48 33h16" stroke="#fff6de" stroke-width="3"/>', '<path d="M72 12a20 20 0 1 0 8 28 17 17 0 0 1-8-28z" fill="' + c + '"/>', '<path d="M60 48C34 32 40 10 60 22c20-12 26 10 0 26z" fill="' + c + '"/>', '<circle cx="48" cy="28" r="13" fill="' + c + '"/><circle cx="73" cy="28" r="13" fill="' + c + '"/><path d="M43 30q5 5 10 0M68 30q5 5 10 0" stroke="#0e2230" stroke-width="2.5" fill="none"/>', [0, 72, 144, 216, 288].map((a) => '<circle cx="60" cy="17" r="9" fill="' + c + '" transform="rotate(' + a + ' 60 29)"/>').join("") + '<circle cx="60" cy="29" r="7" fill="#fff6de"/>', '<path d="M42 48q-4-34 18-36 22 2 18 36-18-9-36 0z" fill="' + c + '"/><circle cx="60" cy="29" r="5" fill="#fff6de"/>' ][i];
  return '<svg viewBox="0 0 120 170" aria-hidden="true"><g class="plant"><path d="M60 128V44" stroke="#0f8f70" stroke-width="6" stroke-linecap="round"/>' + leaf(104, 1) + leaf(88, -1) + leaf(70, 1) + head + '</g><path d="M30 124h60v12H30z" fill="#6d4426"/><path d="M35 136h50l-7 30H42z" fill="#8a5a34"/></svg>';
}
P.forEach((p, i) => { const b = el("button", { type: "button", class: "pour" }, el("strong", {}, p[0])); b.insertAdjacentHTML("afterbegin", svg(i));
  let hold = 0; const stop = () => { clearInterval(hold); hold = 0; };
  b.addEventListener("pointerdown", () => { stop(); hold = setInterval(() => pour(i, 1), 260); }); for (const e of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(e, stop); b.addEventListener("contextmenu", (e) => e.preventDefault()); b.onclick = () => pour(i, 1);
  $("#garden").append(el("div", { class: "pot" }, b, el("div", { class: "minus" }, el("b", {}, "0"), el("button", { type: "button", "aria-label": p[0] + "에서 한 컵 빼기", onclick: () => pour(i, -1) }, "−")))); });
$("#drops").append(...Array(N).fill().map(() => el("i")));
function pour(i, d) { if (d > 0 && sum() >= N || v[i] + d < 0) return; v[i] += d; paint(); }
function paint() {
  const left = N - sum(); $("#left").textContent = left; $$("#drops i").forEach((d, k) => d.classList.toggle("x", k >= left));
  $$(".pot").forEach((p, i) => { p.querySelector("b").textContent = v[i]; p.querySelector(".minus button").disabled = !v[i]; p.querySelector(".pour").setAttribute("aria-label", P[i][0] + "에 한 컵 붓기, 지금 " + v[i] + "컵"); const s = v[i] ? .34 + Math.min(v[i], 10) * .068 : .22; p.querySelector(".plant").style.transform = "scale(" + s + ")" + (v[i] ? "" : " rotate(28deg)"); });
  const n = $("#next"); n.disabled = left > 0; n.textContent = left ? left + "컵 더 부어 주세요" : step ? "내 정원 보기" : "다음: 바라는 정원";
}
function begin(s) { step = s; $("#h").textContent = s ? "이번엔 바라는 대로" : "물 스무 컵"; $("#lead").textContent = s ? "방금 부은 대로 시작해요. 줄이고 싶은 곳에서 빼서 늘리고 싶은 곳에 부으세요." : "요즘 내 기운이 물 스무 컵이라면 어디에 쓰고 있나요? 화분을 누르거나 꾹 눌러 부으세요."; $("#work").hidden = false; $("#res").hidden = true; paint(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); }
$("#next").onclick = () => { if (!step) { now = [...v]; begin(1); } else finish(); };
function finish() {
  const want = [...v], t = T[shape(now)], d = want.map((w, i) => w - now[i]), up = d.indexOf(Math.max(...d)), down = d.indexOf(Math.min(...d)), same = !d.some(Boolean), diff = d.reduce((a, b) => a + Math.abs(b), 0) / 2; store.set(KEY, now);
  $("#h").textContent = "내 정원"; $("#lead").textContent = same ? "바라는 대로 살고 있네요. 흔치 않은 일이에요." : "바라는 모습까지 " + diff + "컵을 옮기면 돼요.";
  const ch = prev && prev.map((p, i) => [P[i][0], now[i] - p]).filter((x) => x[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
  const mx = Math.max(...now, ...want), bar = (n, i) => el("span", {}, el("i", { style: { width: n / mx * 82 + "%", background: P[i][1] } }), String(n));
  $("#res").replaceChildren(el("div", { class: "cols" }, el("div", { class: "stack" }, el("div", { class: "res" }, el("p", {}, "지금 나는"), el("h2", {}, t[0]), el("p", {}, t[1])), ch ? el("p", {}, el("strong", {}, "지난번보다: "), ch.length ? ch.map(([n, x]) => n + " " + (x > 0 ? "+" : "−") + Math.abs(x) + "컵").join(", ") : "똑같이 부었어요.") : null,
    same ? null : el("div", { class: "swap" }, el("div", {}, el("small", {}, "여기서 한 컵 빼고"), el("b", {}, P[down][0]), P[down][2]), el("span", { "aria-hidden": "true" }, "→"), el("div", {}, el("small", {}, "여기에 붓기"), el("b", {}, P[up][0]), P[up][3])),
    el("button", { type: "button", class: "btn main wide", onclick: () => share("내 하루 물 스무 컵은 ‘" + t[0] + "’.\\n" + P.map((p, i) => p[0] + " " + now[i]).join(" · ") + (same ? "" : "\\n바라는 건 " + josa(P[up][0], "을", "를") + " " + want[up] + "컵으로 늘리기.") + "\\n너는 어디에 부어?") }, "내 정원 보여 주기"), el("button", { type: "button", class: "btn wide", onclick: () => { v = [0, 0, 0, 0, 0, 0]; now = null; begin(0); } }, "처음부터 다시 붓기")),
    el("div", { class: "panel" }, el("h2", {}, "지금과 바라는 모습"), el("p", { class: "hint", style: "margin:0 0 14px" }, "색이 찬 막대는 지금, 점선 막대는 바라는 컵 수예요."), el("ul", { class: "gap" }, P.map((p, i) => el("li", { style: "--c:" + p[1] }, el("span", {}, p[0]), el("div", { class: "b" }, bar(now[i], i), bar(want[i], i))))))));
  $("#work").hidden = true; $("#res").hidden = false; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
begin(0);
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/energy", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/energy/"><meta http-equiv="refresh" content="0;url=/tools/energy/"></head><body><p><a href="/tools/energy/">새 페이지로 이동하기</a></p></body></html>\n`);
