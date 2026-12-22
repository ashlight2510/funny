// 색감 테스트. node scripts/apps/color-random.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["색각 검사인가요?", "아니에요. 눈 건강이나 색각 이상을 알려 주는 검사가 아니라 재미로 하는 게임이에요. 색이 예전과 다르게 보인다면 안과에서 확인해 보세요."],
  ["단계마다 뭐가 달라져요?", "칸이 늘어나고 색 차이가 줄어들어요. 밝기, 진하기, 색조 가운데 하나가 조금 다른 칸을 찾으면 돼요."],
  ["화면 설정이 영향을 주나요?", "네. 야간 모드나 눈 보호 필터가 켜져 있으면 색이 누렇게 보여서 어려워져요. 끄고 밝기를 높이면 더 잘 보여요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#top{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;font:700 18px var(--font-latin);min-height:44px}#top .bar{background:rgba(14,34,48,.14)}#top .bar i{background:var(--coral);transition:width .1s linear}
#shelf{display:grid;gap:clamp(6px,1.8vw,12px);width:min(100%,520px);aspect-ratio:1;margin:10px auto 0;padding:clamp(10px,3vw,18px);border:2px solid var(--ink);border-radius:16px;background:var(--paper-2)}#shelf button{border:0;border-radius:22%;background:var(--c);cursor:pointer;padding:0;min-width:0;transition:transform .1s}#shelf button:active{transform:scale(.94)}#shelf.show button{opacity:.25}#shelf.show .ans{opacity:1;outline:4px solid var(--ink);outline-offset:2px}#shelf.no{animation:sh .25s}@keyframes sh{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.k #ov{grid-column:1/-1;grid-row:1/-1;display:grid;align-content:center;justify-items:center;text-align:center;gap:12px;padding:12px}#ov .sw{display:flex}#ov .sw i{width:46px;height:46px;border-radius:50%;margin-left:-10px;border:3px solid var(--paper-2)}#ov p{margin:0}
#pair{display:grid;grid-template-columns:1fr 1fr;height:92px;border:2px solid var(--ink);border-radius:12px;overflow:hidden}
</style>`;
const body = `<div class="head"><div><h1>색감 테스트</h1><p>하나만 색이 다른 칸을 찾으세요.</p></div><button type="button" id="mute"></button></div>
<div id="top"><span id="lv">1단계</span><div class="bar"><i id="tb" style="width:100%"></i></div><span id="tl">15초</span></div><div id="shelf"></div>
<div id="res" class="stack" style="max-width:520px;margin:18px auto 0" hidden><div class="dark" aria-live="polite"><p style="margin:0" id="rn"></p><p class="big" id="rs"></p><p style="margin:0" id="rl"></p></div><div><p style="margin:0 0 6px">마지막에 놓친 두 색이에요. 차이가 보이나요?</p><div id="pair"><i></i><i></i></div></div><div class="row"><button type="button" id="again" class="btn main">다시 하기</button><button type="button" id="share" class="btn">친구에게 보내기</button></div></div>
${AD}
<section class="prose"><h2>점점 어려워지는 이유</h2><p>1단계에서는 색 차이가 뚜렷하지만 단계가 오를수록 밝기나 진하기 차이가 1%대까지 줄어요. 화면 한가운데를 멍하니 보면 다른 칸이 먼저 튀어 보일 때가 많으니, 한 칸씩 훑기보다 전체를 먼저 보세요.</p></section>
${nextList([["reaction-test", "🤠 반응속도 결투", "빨개지는 순간 누르세요"], ["first-letter", "ㄱㄴ 초성 퀴즈", "첫소리만 보고 맞혀요"], ["mental", "⚡ 두뇌 준비운동", "네 가지 놀이로 2분"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, el, share, store } from "/assets/kit/kit.js"; import { rint, beep, win, buzz, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const KEY = "ff-color-best", S = $("#shelf"), TIME = 15; let lv = 0, ans = 0, end = 0, tk, on = false, pair = [];
const RANK = [[5, "흑백 사진 애호가", "오늘은 눈이 좀 쉬고 싶은가 봐요."], [10, "크레파스 12색", "큰 차이는 놓치지 않아요."], [16, "크레파스 48색", "연두와 초록을 구별해 부르는 사람이에요."], [22, "페인트 가게 사장님", "견본만 보고 벽 색을 맞힐 수준이에요."], [30, "인쇄소 감리관", "남들이 똑같다고 할 때 고개를 젓는 사람이에요."], [999, "매의 눈", "화면이 먼저 항복했어요."]];
/* 단계별 색 차이. 밝기(l) 진하기(s) 색조(h) 중 하나만 바꾼다 */
export function make(lv) { const n = Math.min(7, 2 + Math.floor(lv / 3)), h = rint(360), s = 45 + rint(35), l = 45 + rint(20), d = Math.max(1.6, 17 * Math.pow(.89, lv)), k = lv < 4 ? 0 : rint(3), sg = rint(2) ? 1 : -1, b = [h, s, l]; if (k === 0) b[2] += d * sg * .8; if (k === 1) b[1] += d * 1.9 * (s + d * 1.9 > 100 ? -1 : sg); if (k === 2) b[0] = (h + d * 1.7 * sg + 360) % 360; const c = (a) => \`hsl(\${a[0].toFixed(1)} \${a[1].toFixed(1)}% \${a[2].toFixed(1)}%)\`; return { n, a: c([h, s, l]), b: c(b), at: rint(n * n) }; } window.__col = { make, get ans() { return ans; }, get lv() { return lv; } };
function next() { const q = make(lv); ans = q.at; pair = [q.a, q.b]; S.className = ""; S.style.gridTemplateColumns = \`repeat(\${q.n},1fr)\`; S.replaceChildren(...Array.from({ length: q.n * q.n }, (_, i) => el("button", { type: "button", "aria-label": (Math.floor(i / q.n) + 1) + "줄 " + (i % q.n + 1) + "번째", class: i === ans ? "ans" : "", style: "--c:" + (i === ans ? q.b : q.a), onclick: () => tap(i) }))); $("#lv").textContent = lv + 1 + "단계"; end = performance.now() + TIME * 1000; }
function tap(i) { if (!on) return; if (i === ans) { lv++; beep(500 + Math.min(lv, 30) * 25, .1); next(); } else { end -= 3000; buzz(); S.classList.remove("no"); void S.offsetWidth; S.classList.add("no"); } }
function tick() { if (!on) return; const r = Math.max(0, end - performance.now()); $("#tb").style.width = r / TIME / 10 + "%"; $("#tl").textContent = Math.ceil(r / 1000) + "초"; if (r <= 0) over(); }
function start() { lv = 0; on = true; $("#res").hidden = true; next(); clearInterval(tk); tk = setInterval(tick, 80); }
function over() { on = false; clearInterval(tk); S.classList.add("show"); const best = store.get(KEY, 0), r = RANK.find((x) => lv < x[0]); if (lv > best) store.set(KEY, lv); $("#rn").textContent = r[1]; $("#rs").textContent = lv + "단계 통과"; $("#rl").textContent = r[2] + (lv > best && best ? " 최고 기록이에요!" : best ? " 내 최고 기록은 " + Math.max(best, lv) + "단계." : ""); const [a, b] = $("#pair").children; a.style.background = pair[0]; b.style.background = pair[1]; $("#res").hidden = false; win(); $("#res").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
$("#again").onclick = () => { start(); $("#top").scrollIntoView({ block: "center" }); }; $("#share").onclick = () => share("색감 테스트 " + lv + "단계, 나는 " + $("#rn").textContent + "! 어디까지 볼 수 있어?");
const b = store.get(KEY, 0); S.append(el("div", { id: "ov" }, el("div", { class: "sw" }, ...["#ff4b33", "#ff6a55", "#ffb81c", "#16b892", "#2aa9e0"].map((c) => el("i", { style: "background:" + c }))), el("p", {}, "한 단계에 15초. 틀리면 3초가 줄어요."), b > 0 && el("p", {}, "내 최고 기록 " + b + "단계"), el("button", { type: "button", id: "go", class: "btn main huge", style: "background:#ffb81c;border:2px solid #0e2230;border-radius:12px;padding:8px 30px", onclick: start }, "시작")));
</script>`;
write("color-random", page({ slug: "color-random", name: "색감 테스트", cat: "GameApplication", title: "색감 테스트 | 다른 색 하나 찾기, 나는 몇 단계?", desc: "똑같아 보이는 칸들 가운데 하나만 색이 다른 칸을 찾는 무료 색감 테스트입니다. 단계가 오를수록 차이가 1%대까지 줄어요. 내 눈은 크레파스 몇 색인지 확인해 보세요.", faq, head: css, body, script: js }));
console.log("built color-random");
