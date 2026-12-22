import fs from "node:fs"; import path from "node:path";
// 내 배터리 사용량: 하루를 지나며 배터리가 닳고, 끝나면 휴대폰 설정처럼 사용량이 나온다.
import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs";
export const APPS = {
  chat: ["단톡방 눈치", "💬", "#ffb81c", "읽음 숫자와 답장 타이밍을 계속 계산해요. 보낸 말은 짧은데 고민은 길었어요.", "단톡 알림 끄기, 하루 두 번만 확인", "“이모티콘 하나 보내는 데 3분 걸림”"],
  worry: ["내일 걱정", "🌀", "#2aa9e0", "화면이 꺼져도 돌아가는 앱이에요. 아직 안 온 일을 미리 세 번쯤 겪고 옵니다.", "걱정은 종이에 한 줄로 옮기고 덮기", "“누우면 자동 실행됨”"],
  yes: ["싫은데 “네”", "🙆", "#ff4b33", "입이 먼저 대답하고 몸이 나중에 후회해요. 부탁 하나에 하루의 끝이 밀립니다.", "“확인하고 말해 줄게”를 기본 답장으로", "“거절 버튼을 찾을 수 없음”"],
  scroll: ["무한 스크롤", "📱", "#16b892", "쉬려고 켰는데 쉬어지지 않아요. 엄지만 운동하고 눈은 더 뻑뻑해집니다.", "침대에서는 휴대폰을 손 안 닿는 곳에", "“딱 5분만 → 1시간 12분”"],
  compare: ["남이랑 비교", "🔍", "#f27b21", "남의 하이라이트와 내 평일을 나란히 놓고 봐요. 화면 속 사람은 모르는 경기예요.", "보고 나면 가라앉는 계정 하나 숨기기", "“동창 결혼 소식에 5% 급감”"],
  solo: ["혼자 다 하기", "🧱", "#8a5a34", "설명하느니 내가 하고 말지, 가 쌓였어요. 도와줄 사람은 옆에서 기다리는 중일 수도 있어요.", "작은 일 하나를 “이것만 해 줄래?”로 넘기기", "“권한 요청이 항상 거부됨”"],
  noise: ["사람과 소음", "🔊", "#c2447a", "말소리, 불빛, 붐비는 지하철이 전부 배터리를 써요. 아무 일 없었는데 지친 날의 범인이에요.", "이어폰이나 조용한 길로 하루 10분 확보", "“외출 후 무음 모드 필요”"],
  pick: ["고르기 피로", "🎛️", "#4f6d7a", "점심 메뉴부터 답장 말투까지 온종일 골라요. 저녁엔 볼 영화를 고르다 잠듭니다.", "아침, 옷, 점심 중 하나는 고정 메뉴로", "“장바구니 38개, 결제 0개”"],
};
// [시각, 상황, [[대답, 앱, 소모량] x4]] 앱이 없는 대답은 기본 사용(2%)
export const QS = [
  ["오전 7:10", "알람이 울렸어요. 제일 먼저 하는 건?", [["누운 채로 피드부터 내린다", "scroll", 8], ["오늘 있을 일을 떠올리고 한숨", "worry", 9], ["뭘 입을지 옷장 앞에서 멈춘다", "pick", 7], ["일단 물 한 잔", "", 2]]],
  ["오전 8:30", "출근길, 등굣길이에요", [["사람 틈에 끼어 이미 지쳤다", "noise", 9], ["어제 온 톡에 뭐라 답할지 고민", "chat", 7], ["친구 새 차 사진을 봐 버렸다", "compare", 8], ["창밖 보며 노래 한 곡", "", 2]]],
  ["오전 10:20", "“이것 좀 해 줄 수 있어?” 부탁이 왔어요", [["내 일도 많은데 “네!”", "yes", 10], ["설명 듣느니 전부 내가 한다", "solo", 9], ["거절하면 어떻게 될지 상상한다", "worry", 8], ["“오후에 보고 말해 줄게”", "", 2]]],
  ["낮 12:15", "점심시간이에요", [["“아무거나” 다섯 명 사이에서 내가 고른다", "pick", 8], ["먹고 싶지 않은 메뉴인데 “좋아요”", "yes", 7], ["식당이 너무 시끄러워 체할 것 같다", "noise", 8], ["먹고 싶은 걸 말하고 먹는다", "", 2]]],
  ["오후 2:40", "단톡방 알림이 47개 쌓였어요", [["처음부터 다 읽고 반응까지 단다", "chat", 9], ["누가 상 받았대. 나는 뭐 했지", "compare", 9], ["열었다가 옆 앱으로 새서 30분", "scroll", 8], ["나를 부른 것만 보고 닫는다", "", 2]]],
  ["오후 4:00", "같이 하던 일이 늦어지고 있어요", [["말없이 남은 걸 내가 떠안는다", "solo", 10], ["다 망하는 장면까지 그려 본다", "worry", 9], ["방법 세 개를 놓고 계속 비교만", "pick", 8], ["“여기까지 했어. 나눠 하자”", "", 2]]],
  ["오후 6:30", "갑자기 저녁 약속이 잡혔어요", [["쉬고 싶은데 “갈게!”", "yes", 10], ["북적이는 가게에서 말소리가 겹친다", "noise", 9], ["안 가면 서운해할까 계속 톡 확인", "chat", 8], ["오늘은 쉬고 다음 주에 보자고 한다", "", 2]]],
  ["오후 8:50", "집에 오니 할 일이 보여요", [["힘들다고 말하지 않고 다 치운다", "solo", 9], ["남들은 운동도 하던데, 하고 눕는다", "compare", 8], ["잠깐 앉았는데 영상 열 개째", "scroll", 9], ["하나만 하고 나머지는 내일", "", 2]]],
  ["오후 10:30", "이제 좀 쉬어 볼까요", [["보낸 말투가 이상했나 다시 읽는다", "chat", 8], ["볼 영화를 고르다 30분이 갔다", "pick", 8], ["윗집 소리와 냉장고 소리가 다 들린다", "noise", 8], ["씻고 불을 낮춘다", "", 2]]],
  ["오전 12:20", "불을 껐어요", [["내일이 벌써 시작된 기분이다", "worry", 9], ["동갑인 사람의 집 소개 영상을 본다", "compare", 8], ["“딱 하나만 더” 보고 있다", "scroll", 9], ["아까 “네”라고 한 게 떠올라 이불을 찬다", "yes", 8]]],
];
export function tally(picks, QS) { const u = {}; let left = 100, base = 0, last = {}; picks.forEach((p, i) => { const [, a, n] = QS[i][2][p]; left -= n; if (a) { u[a] = (u[a] || 0) + n; last[a] = i; } else base += n; }); return { left, base, list: Object.entries(u).sort((x, y) => y[1] - x[1] || last[y[0]] - last[x[0]]) }; }
const faq = [
  ["배터리 숫자는 실제 체력인가요?", "아니요. 대답마다 이 앱이 정해 둔 양만큼 줄어드는 재미용 숫자예요. 의학적인 피로 검사가 아닙니다."],
  ["매번 결과가 달라요", "하루가 다르면 다르게 나오는 게 맞아요. 평일과 주말에 한 번씩 해 보면 어디서 많이 닳는지 비교하기 좋습니다."],
  ["대답이 저장되나요?", "저장하지 않아요. 화면을 닫으면 사라지고 서버로도 보내지 않습니다."],
];
write("drain", page({
  slug: "drain", image: "/tools/drain/og.jpg", name: "내 배터리 사용량", title: "내 기운은 어디서 새고 있을까: 하루 배터리 사용량 테스트", desc: "아침 7시 100%로 시작해 하루를 보내면 배터리가 줄어들어요. 끝나면 휴대폰 설정 화면처럼 단톡방 눈치, 내일 걱정, 무한 스크롤이 각각 몇 %를 썼는지 보여 주는 에너지 누수 테스트입니다.", cat: "EntertainmentApplication", faq,
  head: `<style>
.dr{display:grid;gap:22px}.dr h1{font-size:clamp(26px,6vw,42px);margin-bottom:2px}.dr .lede{margin:0}
.dr .phone{width:100%;max-width:420px;margin:0 auto;border:9px solid var(--ink);border-radius:38px;background:#fffdf6;overflow:hidden;min-height:590px;display:flex;flex-direction:column}
.dr .st{display:flex;justify-content:space-between;align-items:center;padding:12px 22px 6px;font:700 16px var(--font-latin)}.dr .st .b{display:flex;gap:6px;align-items:center}.dr .st .b i{width:30px;height:15px;border:2px solid var(--ink);border-radius:4px;padding:1.5px;display:block}.dr .st .b i::before{content:"";display:block;height:100%;width:var(--p);background:var(--c);border-radius:1px;transition:width .5s}
.dr .cell{height:148px;margin:10px 20px 14px;border:4px solid var(--ink);border-radius:18px;position:relative;overflow:hidden;background:var(--paper)}
.dr .cell .j{position:absolute;inset:0;background:var(--c);transform-origin:left;transform:scaleX(var(--s));transition:transform .7s cubic-bezier(.3,1.4,.5,1),background .5s}
.dr .cell b{position:absolute;inset:0;display:grid;place-items:center;font:800 64px/1 var(--font-latin);font-variant-numeric:tabular-nums}
.dr .cell em{position:absolute;right:14px;top:8px;font:800 24px var(--font-latin);color:#8f1f10;animation:dr-d .9s both}@keyframes dr-d{0%{opacity:0;transform:translateY(-8px)}30%{opacity:1}100%{opacity:0;transform:translateY(26px)}}
.dr .body{padding:0 20px 18px;flex:1}.dr .body h2{font-size:22px;margin:0 0 10px}
.dr .opts{display:grid;gap:8px}.dr .opts .btn{justify-content:flex-start;text-align:left;min-height:54px;font-size:16px;background:var(--paper)}
.dr .use{list-style:none;padding:0;margin:0 0 16px;display:grid;gap:12px}.dr .use li{display:grid;grid-template-columns:42px 1fr auto;gap:2px 12px;align-items:center;font:400 17px/1.3 var(--font-play)}.dr .use .ic{grid-row:span 2;width:42px;height:42px;border-radius:11px;display:grid;place-items:center;font-size:22px}.dr .use b{font:700 17px var(--font-latin)}.dr .use .m{grid-column:2/4;height:7px;border-radius:3px;background:rgba(14,34,48,.12)}.dr .use .m i{display:block;height:100%;border-radius:3px}
.dr .use li.no{color:var(--muted-on-paper)}
.dr .sw{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid var(--line);cursor:pointer;min-height:56px;font-size:16px;line-height:1.4}.dr .sw input{appearance:none;flex:none;width:52px;height:30px;border-radius:15px;background:#aeb7bb;position:relative;margin:0;cursor:pointer;transition:background .2s}.dr .sw input::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s}.dr .sw input:checked{background:#0f8f70}.dr .sw input:checked::after{transform:translateX(22px)}.dr .sw input:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.dr .hero{background:var(--ink);color:var(--paper);border-radius:14px;padding:20px}.dr .hero h2{font-size:30px;color:var(--sun);margin:0 0 4px}.dr .hero p{margin:0}.dr .hero q{display:block;quotes:none;margin-top:10px;font:400 17px/1.45 var(--font-play)}
.dr .help{padding:14px 16px;border-radius:12px;background:#d6f3ea}.dr a[href^=tel]{white-space:nowrap;color:#8f1f10;font-weight:700}
@media(min-width:900px){.dr{grid-template-columns:1fr 440px;column-gap:50px}.dr .phone{grid-column:2;grid-row:1/4}.dr .out{grid-column:1}.dr .intro{align-self:end}}
@media(min-width:900px){.dr:not(.end) .intro{align-self:center;grid-row:1/4}}
@media(max-width:899px){.k:has(.dr){padding-top:18px}.dr{gap:12px}.dr .intro{order:-2}.dr.end .out{order:-1}}
</style>`,
  body: `<div class="dr" id="dr"><div class="intro"><h1>내 배터리 사용량</h1><p class="lede">아침 100%로 출발해요. 오늘 하루를 보내고 뭐가 기운을 썼는지 보세요.</p></div>
<div class="phone"><div class="st"><span id="time">오전 7:10</span><span class="b"><span id="pc">100%</span><i></i></span></div><div class="body" id="scr" style="padding:0"></div></div>
<div class="out stack" id="out" hidden></div></div>
${AD}
${nextList([["lazy", "🛏️ 기운만큼만", "남은 기운에 맞춰 할 일을 줄여 주는 도구"], ["energy", "🪴 물 스무 컵", "내 하루를 화분 여섯 개에 나눠 부어 보세요"], ["human", "🃏 나를 지치게 하는 사람", "카드를 넘기며 그 사람에게 쓸 말을 찾아요"]])}
<section class="prose"><h2>백그라운드 앱 여덟 개</h2>${Object.values(APPS).map((a) => `<p><strong>${a[1]} ${a[0]}</strong> ${a[3]}</p>`).join("")}</section>
<section class="prose"><h2>충전보다 먼저 할 일</h2><p>지친 날에는 뭘 더 해서 채우려고 하기 쉬워요. 먼저 새는 곳 하나를 막아 보세요. 위에서 1등으로 나온 앱의 설정 하나만 내일 켜 두면 됩니다. 셋을 한꺼번에 바꾸면 그것도 배터리를 써요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, calm } from "${ver("/assets/kit/kit.js")}";
const A = ${JSON.stringify(APPS)}, QS = ${JSON.stringify(QS)};
${tally}
let picks = [], busy = false; const col = (n) => n > 50 ? "#16b892" : n > 20 ? "#ffb81c" : "#ff7a66";
const cell = el("div", { class: "cell", role: "img" }, el("div", { class: "j" }), el("b", {}, "100")), num = cell.querySelector("b");
function power(n, d) { const r = document.querySelector(".phone").style; r.setProperty("--p", n + "%"); r.setProperty("--s", n / 100); r.setProperty("--c", col(n)); num.textContent = n; $("#pc").textContent = n + "%"; cell.setAttribute("aria-label", "배터리 " + n + "%"); if (d) { const e = el("em", {}, "-" + d); cell.append(e); setTimeout(() => e.remove(), 900); } }
function ask(focus) { const i = picks.length, [t, q, o] = QS[i]; $("#time").textContent = t; const h = el("h2", { tabindex: -1 }, q); $("#scr").replaceChildren(cell, el("div", { class: "body" }, h, el("div", { class: "opts" }, o.map((x, k) => el("button", { type: "button", class: "btn", onclick: () => go(k) }, x[0]))))); if (focus) h.focus({ preventScroll: true }); }
function go(k) { if (busy) return; busy = true; const d = QS[picks.length][2][k][2]; picks.push(k); power(tally(picks, QS).left, d); setTimeout(() => { busy = false; picks.length < QS.length ? ask(true) : end(); }, calm ? 60 : 520); }
function end() {
  const r = tally(picks, QS), used = 100 - r.left, top = r.list[0], T = top && A[top[0]], easy = r.base >= 12;
  $("#dr").classList.add("end"); $("#time").textContent = "오전 12:21"; let gain = 0; const plus = el("p", { style: "margin:10px 0 0;font:400 17px var(--font-play)", role: "status" }, "켜고 싶은 설정을 골라 보세요.");
  const row = (ic, bg, n, v) => el("li", {}, el("span", { class: "ic", style: { background: bg } }, ic), el("span", {}, n), el("b", {}, Math.round(v / used * 100) + "%"), el("span", { class: "m" }, el("i", { style: { width: v / used * 100 + "%", background: bg } })));
  $("#scr").replaceChildren(el("div", { class: "body" }, el("p", { style: "margin:8px 0 2px" }, "설정 > 배터리"), el("h2", { tabindex: -1 }, "오늘 쓴 " + used + "%의 사용 내역"), el("ul", { class: "use" }, r.list.map(([k, v]) => row(A[k][1], A[k][2], A[k][0], v)), r.base ? row("🌿", "#cfe8df", "나를 위해 쓴 것", r.base) : null), el("h2", {}, "내일 켤 설정"),
    (r.list.length ? r.list.slice(0, 3).map(([k, v]) => { const g = Math.round(v * .6); return el("label", { class: "sw" }, el("span", {}, A[k][4]), el("input", { type: "checkbox", role: "switch", onchange: (e) => { gain += e.target.checked ? g : -g; plus.textContent = gain ? "내일 밤엔 " + Math.min(100, r.left + gain) + "%쯤 남길 수 있겠어요." : "켜고 싶은 설정을 골라 보세요."; } })); }) : []), plus));
  const low = r.left <= 14;
  $("#out").replaceChildren(...[el("div", { class: "hero" }, el("p", {}, easy ? "배터리 " + r.left + "% 남기고 하루 끝" : "오늘 배터리를 가장 많이 쓴 앱"), el("h2", {}, easy ? "🌿 절전 모드 고수" : T[1] + " " + T[0]), el("p", {}, easy ? "넘길 건 넘기고, 쉴 땐 쉬었어요. 이런 하루가 흔하지 않다면 오늘 뭘 다르게 했는지 적어 두세요." : T[3]), easy ? null : el("q", {}, T[5])),
    low ? el("p", { class: "help" }, "오늘은 정말 많이 썼네요. 설정을 바꾸기 전에 먼저 주무세요. 지친 날이 몇 주째 이어지거나 마음이 위태로우면 ", el("a", { href: "tel:109" }, "109"), "(자살예방 상담전화), ", el("a", { href: "tel:15770199" }, "1577-0199"), "(정신건강 위기상담전화)에서 24시간 이야기할 수 있어요.") : null,
    el("button", { type: "button", class: "btn main wide", onclick: () => share("내 배터리 " + r.left + "% 남음.\\n" + r.list.slice(0, 3).map(([k, v]) => A[k][1] + " " + A[k][0] + " " + Math.round(v / used * 100) + "%").join("\\n") + "\\n너는 뭐가 제일 많이 써?") }, "사용량 보여 주기"),
    el("button", { type: "button", class: "btn wide", onclick: () => { picks = []; $("#dr").classList.remove("end"); $("#out").hidden = true; power(100); ask(true); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } }, "다른 날로 다시 하기"), el("p", { id: "toast", class: "toast", role: "status" })].filter(Boolean));
  $("#out").hidden = false; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
power(100); ask();
</script>` }));
// 옛 결과 하위 페이지는 본문으로 보낸다.
for (const f of ["result.html", "result/why.html", "result/impact.html"]) fs.writeFileSync(path.join(ROOT, "public/tools/drain", f), `<!DOCTYPE html><html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8"><title>페이지 이동 | FunnyFunny Cloud</title><meta name="robots" content="noindex"><link rel="canonical" href="https://funnyfunny.cloud/tools/drain/"><meta http-equiv="refresh" content="0;url=/tools/drain/"></head><body><p><a href="/tools/drain/">새 페이지로 이동하기</a></p></body></html>\n`);
