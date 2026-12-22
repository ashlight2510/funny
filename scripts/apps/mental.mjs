import fs from "node:fs"; import path from "node:path";
// 두뇌 준비운동: 반응, 숫자 기억, 글자 색, 숫자 찾기를 실제로 재고 내 기록과만 비교한다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
// [키, 이름, 단위, 설명, 별명, 별명 설명] low 는 낮을수록 좋은 기록
export const GAMES = [
  { k: "r", n: "번개 버튼", u: "ms", low: 1, i: "⚡", how: "화면이 노란색으로 바뀌면 바로 누르세요. 다섯 번 해서 가운데 값을 기록해요.", a: "번개 손끝", b: "눈으로 본 걸 손이 바로 받아 냈어요. 엘리베이터 닫힘 버튼의 주인입니다.", lo: 480, hi: 210 },
  { k: "d", n: "숫자 금고", u: "자리", i: "🔐", how: "숫자가 하나씩 지나가요. 끝나면 순서대로 누르세요. 맞히면 한 자리씩 늘고, 같은 길이에서 두 번 틀리면 끝나요.", a: "숫자 금고", b: "스쳐 간 숫자를 꽉 붙잡았어요. 인증번호를 앱 안 넘기고 외우는 쪽이네요.", lo: 3, hi: 9 },
  { k: "c", n: "글자 말고 색", u: "개", i: "🎨", how: "글자를 읽지 말고 글자의 색을 고르세요. 20초 동안 몇 개 맞히나 봅니다.", a: "색깔 탐정", b: "글자가 거짓말을 해도 색만 봤어요. 말보다 표정을 먼저 읽는 사람 같아요.", lo: 6, hi: 24 },
  { k: "f", n: "1부터 16까지", u: "초", low: 1, i: "🔎", how: "흩어진 숫자를 1부터 16까지 차례로 누르세요. 걸린 시간을 잽니다.", a: "매의 눈", b: "흩어진 숫자를 순식간에 정리했어요. 마트에서 새로 옮긴 두부를 제일 먼저 찾습니다.", lo: 36, hi: 11 },
];
export const pct = (g, v) => Math.max(0, Math.min(100, Math.round((v - g.lo) / (g.hi - g.lo) * 100)));
const faq = [
  ["지능이나 치매를 검사하는 건가요?", "아니요. 지능 검사도 치매 검사도 아니고, 의학적인 의미도 없어요. 네 가지 짧은 놀이의 기록을 그대로 보여 주고 내 지난 기록과 비교합니다. 기억력이 걱정된다면 보건소나 병원에서 상담받으세요."],
  ["반응 속도가 기기마다 다른가요?", "네. 화면 주사율, 터치 지연, 무선 마우스에 따라 수십 ms까지 차이가 날 수 있어요. 같은 기기로 잰 기록끼리 비교하는 게 맞습니다."],
  ["기록은 어디에 남나요?", "이 기기 브라우저에만 남고 서버로 보내지 않아요. 브라우저 기록을 지우면 함께 사라집니다. 도전장 링크에는 네 가지 점수만 들어가요."],
  ["매일 하면 머리가 좋아지나요?", "이 놀이에는 익숙해지겠지만 다른 능력까지 좋아진다고 말할 근거는 없어요. 잠을 잘 잔 날과 못 잔 날의 차이를 보는 재미로 해 보세요."],
];
write("mental", page({
  slug: "mental", image: "/tools/mental/og.jpg", name: "두뇌 준비운동", title: "오늘 두뇌 컨디션 테스트: 반응속도, 숫자 기억, 집중력 2분 측정", desc: "반응속도, 숫자 기억, 글자 색 맞히기, 1부터 16까지 찾기. 2분 동안 네 가지를 직접 재서 오늘 기록을 보여 드려요. 어제의 나와 비교하고 친구에게 도전장도 보낼 수 있습니다.", cat: "GameApplication", faq,
  head: `<style>
.mt h1{font-size:clamp(27px,6vw,42px);margin-bottom:4px}.mt .lede{margin-bottom:14px}
.mt .steps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 12px;padding:0;list-style:none}.mt .steps li{height:8px;border-radius:3px;background:rgba(14,34,48,.16)}.mt .steps li.on{background:var(--sun)}.mt .steps li.ok{background:var(--mint)}
.mt #st{min-height:clamp(430px,60vh,520px);border-radius:16px;background:var(--ink);color:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px 16px;gap:14px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.mt #st h2{font-size:32px;margin:0;color:var(--sun)}.mt #st p{margin:0;max-width:26em}.mt #st .ic{font-size:54px;line-height:1.1}
.mt #st .btn{min-width:210px}.mt .skip{background:none!important;border:0!important;color:var(--paper)!important;text-decoration:underline;font-size:15px!important}
.mt .hit{width:100%;flex:1;min-height:370px;border:0;border-radius:12px;background:#17384a;color:var(--paper);font:400 26px/1.4 var(--font-play);cursor:pointer;touch-action:manipulation}.mt .hit.go{background:var(--sun);color:var(--ink);font-size:44px}.mt .hit.bad{background:#8f1f10}
.mt .digit{font:800 130px/1 var(--font-latin);height:1.1em}.mt .slots{display:flex;gap:6px;min-height:46px}.mt .slots i{font:800 26px/42px var(--font-latin);width:32px;height:44px;border-bottom:3px solid var(--sun)}
.mt .pad{display:grid;grid-template-columns:repeat(3,76px);gap:8px}.mt .pad button{height:58px;border:0;border-radius:12px;background:#17384a;color:var(--paper);font:800 25px var(--font-latin);cursor:pointer;touch-action:manipulation}.mt .pad button:active{background:var(--sun);color:var(--ink)}
.mt .word{font:400 78px/1.2 var(--font-display)}.mt .four{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:340px}.mt .four button{height:66px;border:0;border-radius:12px;background:var(--paper);color:var(--ink);font:400 23px var(--font-play);cursor:pointer;touch-action:manipulation}
.mt .tb{width:100%;max-width:340px;height:10px;border-radius:3px;background:#17384a;overflow:hidden}.mt .tb i{display:block;height:100%;background:var(--sun)}
.mt .g16{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:350px}.mt .g16 button{aspect-ratio:1;border:0;border-radius:12px;background:var(--paper);color:var(--ink);font:800 27px var(--font-latin);cursor:pointer;touch-action:manipulation}.mt .g16 button.ok{background:#17384a;color:#7f98a4}.mt .g16 button.no{background:#ff9d8a}
.mt .hero{background:var(--sun);border-radius:14px;padding:20px}.mt .hero h2{font-size:34px;margin:0 0 4px}.mt .hero p{margin:0}
.mt .rec{list-style:none;padding:0;margin:0;display:grid;gap:14px}.mt .rec li{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:end}.mt .rec strong{font:400 18px var(--font-play)}.mt .rec b{font:800 26px/1 var(--font-latin)}.mt .rec b small{font-size:15px;margin-left:3px}.mt .rec .bar{grid-column:1/3}.mt .rec p{grid-column:1/3;margin:2px 0 0;font-size:14px;color:var(--muted-on-paper)}.mt .rec .btn{min-height:44px;padding:4px 14px;font-size:15px}
.mt .vs{padding:10px 14px;border-radius:9px;background:#cfeefb;font:400 17px/1.45 var(--font-play)}
@media(min-width:900px){.mt.play{max-width:720px;margin:0 auto}}
</style>`,
  body: `<div class="mt play" id="mt"><h1>오늘 두뇌 컨디션</h1><p class="lede" id="lead">질문 대신 직접 재 봅니다. 네 가지 놀이, 2분이면 끝나요.</p><p class="vs" id="vs" hidden></p><ol class="steps" id="steps" aria-hidden="true"><li></li><li></li><li></li><li></li></ol><div id="st"></div><div id="res" hidden></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["dice", "🎲 3D 주사위", "머리 썼으니 이번엔 운에 맡겨 볼까요"], ["energy", "🪴 물 스무 컵", "하루 기운을 화분 여섯 개에 나눠 부어요"], ["rest", "📝 휴식 신청서", "기록이 안 나오는 날엔 결재부터 받으세요"]])}
<section class="prose"><h2>네 놀이가 재는 것</h2><p><strong>번개 버튼</strong>은 본 뒤 누르기까지 걸린 시간이에요. <strong>숫자 금고</strong>는 잠깐 붙들 수 있는 숫자의 길이, <strong>글자 말고 색</strong>은 자동으로 읽히는 글자를 참는 힘을 봅니다. 1935년 심리학자 스트룹이 소개한 실험에서 따왔어요. <strong>1부터 16까지</strong>는 흩어진 것을 차례로 찾는 속도예요.</p></section>
<section class="prose"><h2>기록이 들쭉날쭉한 이유</h2><p>잠, 시간대, 주변 소리, 손에 쥔 기기가 모두 영향을 줍니다. 한 번의 기록보다 같은 시간, 같은 기기로 며칠 재 본 흐름이 더 재밌어요. 오늘 낮게 나왔다고 걱정할 일은 아니에요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, today, calm } from "${ver("/assets/kit/kit.js")}";
const G = ${JSON.stringify(GAMES)}, KEY = "mental-log-v1", pct = ${pct}; const st = $("#st"), wait = (t) => new Promise((r) => setTimeout(r, t)), rnd = (n) => Math.floor(Math.random() * n), mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let got = {}, log = store.get(KEY); if (!Array.isArray(log)) log = [];
const ch = (new URLSearchParams(location.search).get("c") || "").split("-").map(Number), foe = ch.length === 4 && ch.every((x) => Number.isFinite(x) && x >= 0 && x < 5000) && ch.some(Boolean) ? ch : null; const fmt = (g, v) => g.k === "f" ? v.toFixed(1) : String(v), better = (g, a, b) => g.low ? a < b : a > b;
if (foe) { $("#vs").hidden = false; $("#vs").textContent = "친구의 도전장: " + G.map((g, i) => foe[i] ? g.i + " " + fmt(g, foe[i]) + g.u : "").filter(Boolean).join(", "); }
function mark(i) { [...$("#steps").children].forEach((l, k) => { l.className = k < i ? "ok" : k === i ? "on" : ""; }); }
const show = (...k) => st.replaceChildren(...k.filter(Boolean));
const intro = (g, i) => new Promise((ok) => { const b = el("button", { type: "button", class: "btn main huge", onclick: () => ok(true) }, i ? "시작" : "2분 재기 시작"); show(el("div", { class: "ic", "aria-hidden": "true" }, g.i), el("h2", {}, g.n), el("p", {}, g.how), b, el("button", { type: "button", class: "btn skip", onclick: () => ok(false) }, "이건 건너뛰기")); if (i) b.focus({ preventScroll: true }); });
const play = {
  r: () => new Promise((ok) => {
    const t = []; let state = "", t0 = 0, tm = 0; const b = el("button", { type: "button", class: "hit" });
    const arm = () => { state = "wait"; b.className = "hit"; b.textContent = (t.length + 1) + "번째, 노란색을 기다리세요"; tm = setTimeout(() => { requestAnimationFrame(() => { b.className = "hit go"; b.textContent = "지금!"; t0 = performance.now(); state = "go"; }); }, 1200 + Math.random() * 2300); };
    const hit = (e) => { if (e.type === "keydown") { if (e.key !== " " && e.key !== "Enter" || e.repeat) return; } e.preventDefault(); if (state === "wait") { clearTimeout(tm); state = "bad"; b.className = "hit bad"; b.textContent = "너무 빨랐어요. 누르면 다시 해요"; } else if (state === "go") { t.push(performance.now() - t0); state = "bad"; b.className = "hit"; b.textContent = Math.round(t.at(-1)) + "ms"; if (t.length === 5) { state = "end"; setTimeout(() => ok(Math.round([...t].sort((x, y) => x - y)[2])), 700); } else { state = "pause"; setTimeout(arm, 750); } } else if (state === "bad") arm(); };
    b.addEventListener("pointerdown", hit); b.addEventListener("keydown", hit); show(b); b.focus({ preventScroll: true }); arm();
  }),
  async d() {
    let len = 3, miss = 0, best = 0; while (miss < 2 && len <= 12) {
      const seq = []; while (seq.length < len) { const x = rnd(10); if (x !== seq.at(-1)) seq.push(x); } const box = el("div", { class: "digit" }); show(el("p", {}, len + "자리"), box); await wait(700); for (const x of seq) { box.textContent = x; await wait(650); box.textContent = ""; await wait(170); }
      const r = await new Promise((ok) => { let a = []; const slots = el("div", { class: "slots" }, seq.slice(0, 12).map(() => el("i"))), key = (x) => { x < 0 ? a.pop() : a.push(x); [...slots.children].forEach((s, i) => { s.textContent = a[i] ?? ""; }); if (a.length === len) { removeEventListener("keydown", kd); setTimeout(() => ok(a.every((v, i) => v === seq[i])), 160); } }, kd = (e) => { if (/^\\d$/.test(e.key)) key(+e.key); else if (e.key === "Backspace") key(-1); }; addEventListener("keydown", kd); show(el("p", {}, "본 순서대로 누르세요"), slots, el("div", { class: "pad" }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => el("button", { type: "button", onclick: () => key(x) }, String(x))), el("span"), el("button", { type: "button", onclick: () => key(0) }, "0"), el("button", { type: "button", "aria-label": "지우기", onclick: () => key(-1) }, "←"))); });
      show(el("h2", {}, r ? "맞았어요" : "아쉬워요"), el("p", {}, r ? "" : "정답은 " + seq.join(" ") + (miss ? "" : ". 한 번 더 기회가 있어요."))); if (r) { best = len; len++; miss = 0; } else miss++; await wait(r ? 600 : 1500);
    } return best || 2;
  },
  c: () => new Promise((ok) => {
    const C = [["빨강", "#ff6f5c"], ["노랑", "#ffcb3d"], ["초록", "#3ddc97"], ["파랑", "#58b9ff"]]; let n = 0, cur = -1, lock = false; const w = el("div", { class: "word", role: "status" }), bar = el("i"), end = performance.now() + 20000;
    const next = () => { let c; do c = rnd(4); while (c === cur); cur = c; let t = c; if (Math.random() < .75) do t = rnd(4); while (t === c); w.textContent = C[t][0]; w.style.color = C[c][1]; };
    const pick = (i) => { if (lock) return; if (i === cur) { n++; next(); } else { lock = true; w.style.opacity = .25; setTimeout(() => { lock = false; w.style.opacity = 1; next(); }, 500); } };
    show(el("div", { class: "tb" }, bar), w, el("p", {}, "글자의 색은?"), el("div", { class: "four" }, C.map((c, i) => el("button", { type: "button", onclick: () => pick(i) }, c[0])))); next();
    const iv = setInterval(() => { const l = end - performance.now(); bar.style.width = Math.max(0, l / 200) + "%"; if (l <= 0) { clearInterval(iv); lock = true; ok(n); } }, 60);
  }),
  f: () => new Promise((ok) => { let n = 1; const t0 = performance.now(), p = el("p", {}, "다음 숫자: 1"); show(p, el("div", { class: "g16" }, mix([...Array(16)].map((_, i) => i + 1)).map((x) => el("button", { type: "button", onclick: (e) => { const b = e.currentTarget; if (x === n) { b.className = "ok"; n++; p.textContent = "다음 숫자: " + n; if (n > 16) ok(Math.round((performance.now() - t0) / 100) / 10); } else if (x > n) { b.className = "no"; setTimeout(() => { if (b.className === "no") b.className = ""; }, 250); } } }, String(x))))); }),
};
async function run(only) {
  $("#mt").classList.add("play"); $("#res").hidden = true; st.hidden = $("#steps").hidden = $("#lead").hidden = false; if (!only) got = {};
  for (const [i, g] of G.entries()) { if (only && g !== only) continue; mark(i); if (await intro(g, only ? 1 : i)) { scrollTo({ top: Math.max(0, st.getBoundingClientRect().top + scrollY - 40), behavior: calm ? "auto" : "smooth" }); got[g.k] = await play[g.k](); } }
  finish(only);
}
function finish() {
  const past = log.filter((x) => x && x.v), done = G.filter((g) => got[g.k] != null); st.hidden = $("#steps").hidden = $("#lead").hidden = true; $("#mt").classList.remove("play");
  const best = (g) => past.map((x) => x.v[g.k]).filter(Number.isFinite).reduce((a, b) => a == null || better(g, b, a) ? b : a, null), last = past.filter((x) => x.d !== today()).at(-1), top = [...done].sort((a, b) => pct(b, got[b.k]) - pct(a, got[a.k]))[0];
  const wins = foe ? done.filter((g) => { const f = foe[G.indexOf(g)]; return f && better(g, got[g.k], f); }).length : 0, foes = foe ? done.filter((g) => foe[G.indexOf(g)]).length : 0;
  const li = G.map((g, i) => { const v = got[g.k], b = best(g); return el("li", {}, el("strong", {}, g.i + " " + g.n), v != null ? el("b", {}, fmt(g, v), el("small", {}, g.u)) : el("button", { type: "button", class: "btn", onclick: () => run(g) }, "지금 재기"), v != null ? el("div", { class: "bar", "aria-hidden": "true" }, el("i", { style: { width: Math.max(3, pct(g, v)) + "%" } })) : null, v != null ? el("p", {}, [b == null ? "첫 기록이에요" : better(g, v, b) ? "최고 기록을 새로 썼어요 (전에는 " + fmt(g, b) + g.u + ")" : "내 최고 " + fmt(g, b) + g.u, last && last.v[g.k] != null ? "지난번 " + fmt(g, last.v[g.k]) + g.u : "", foe && foe[i] ? "친구 " + fmt(g, foe[i]) + g.u + (better(g, v, foe[i]) ? ", 이겼어요" : v === foe[i] ? ", 비겼어요" : ", 졌어요") : ""].filter(Boolean).join(" · ")) : null); });
  if (done.length) { log = log.filter((x) => x.d !== today() || !x.v).concat({ d: today(), v: Object.fromEntries(G.map((g) => { const t = past.find((x) => x.d === today())?.v[g.k], v = got[g.k]; return [g.k, v == null ? t : t == null || better(g, v, t) ? v : t]; }).filter((x) => x[1] != null)) }).slice(-60); store.set(KEY, log); }
  const link = location.origin + location.pathname + "?c=" + G.map((g) => got[g.k] ?? 0).join("-"), days = new Set(log.map((x) => x.d)).size;
  $("#res").replaceChildren(el("div", { class: "cols" }, el("div", { class: "stack" }, top ? el("div", { class: "hero" }, el("p", {}, foes ? "친구와 " + foes + "판 중 " + wins + "판 승리. 오늘 제일 빛난 종목은" : "오늘 제일 빛난 종목"), el("h2", {}, top.i + " " + top.a), el("p", {}, top.b)) : el("p", {}, "모두 건너뛰었어요. 하나만 해 봐도 좋아요."), el("p", {}, days > 1 ? "이 기기에서 " + days + "일째 재고 있어요." : "내일 같은 시간에 또 재면 오늘과 비교해 드려요."), done.length ? el("button", { type: "button", class: "btn main wide", onclick: () => share("오늘 내 두뇌 컨디션\\n" + done.map((g) => g.i + " " + g.n + " " + fmt(g, got[g.k]) + g.u).join("\\n") + "\\n이겨 볼래?", link) }, "친구에게 도전장 보내기") : null, el("button", { type: "button", class: "btn wide", onclick: () => run() }, "처음부터 다시 재기")), el("div", { class: "panel" }, el("h2", {}, "오늘 기록"), el("ul", { class: "rec" }, li), el("p", { class: "hint", style: "margin:14px 0 0" }, "막대 길이는 이 페이지가 재미로 정한 눈금이에요. 다른 사람 평균과 비교한 값이 아닙니다."))));
  $("#res").hidden = false; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
run();
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/mental", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/mental/"><meta http-equiv="refresh" content="0;url=/tools/mental/"></head><body><p><a href="/tools/mental/">새 페이지로 이동하기</a></p></body></html>\n`);
