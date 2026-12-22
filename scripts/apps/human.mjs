// 나를 지치게 하는 사람: 카드를 넘기며 답하면 그 '행동'에 맞는 말과 거리 두는 법이 나온다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
export const TYPES = {
  vent: { n: "하소연 직배송", i: "📦", d: "만날 때마다 감정을 한 상자씩 놓고 가요. 그 사람은 후련해지고 당신 방에만 상자가 쌓입니다. 당신이 잘 들어 줘서 생긴 일이지, 다 받아야 할 의무는 아니에요.", say: ["“나 지금 30분만 들을 수 있어. 그 뒤엔 가 봐야 해.”", "“들어 주기만 하면 돼, 아니면 같이 방법 찾을까?”", "“오늘은 나도 힘이 없어서 다음에 듣고 싶어.”"], far: "통화보다 톡으로, 밤보다 낮에. 시작할 때 끝나는 시간을 먼저 말하세요.", no: "해결책을 열 개 찾아 주기. 다음에도 당신이 상담 창구가 돼요." },
  fixed: { n: "답은 정해져 있음", i: "🎯", d: "의견을 묻지만 원하는 답이 이미 있어요. 다른 말을 하면 같은 질문이 표현만 바뀌어 돌아옵니다. 당신이 설득력이 없는 게 아니에요.", say: ["“이미 마음 정한 것 같은데, 응원만 해도 될까?”", "“내 생각은 아까 말한 그대로야.”", "“결정은 네가 하는 게 맞을 것 같아.”"], far: "같은 질문이 두 번째 오면 새 의견을 내지 말고 처음 답을 그대로 반복하세요.", no: "이길 때까지 근거 모으기. 상대는 토론 중이 아니에요." },
  dig: { n: "은근한 깎아내리기", i: "🪚", d: "칭찬 같은데 집에 오면 기분이 나빠요. “농담인데 왜 그래”가 따라붙어서 따지기도 애매하죠. 여러 번 찜찜했다면 예민한 게 아니라 패턴일 수 있어요.", say: ["“방금 그 말, 무슨 뜻이야?”", "“농담이어도 나는 별로 안 재밌었어.”", "(웃지 않고 2초 쉬기)"], far: "자랑거리와 고민은 그 사람에게 먼저 꺼내지 마세요. 재료가 줄면 말도 줄어요.", no: "분위기 때문에 같이 웃어 주기. 괜찮다는 신호로 읽혀요." },
  late: { n: "마감 직전 폭탄", i: "💣", d: "조용하다가 끝나기 직전에 던져요. 급한 건 그쪽인데 밤을 새우는 건 당신입니다. 매번 해냈기 때문에 다음에도 당신에게 와요.", say: ["“지금 받으면 내일 오후에 드릴 수 있어요.”", "“이걸 하면 저건 미뤄야 하는데, 뭐가 먼저일까요?”", "“다음부터는 이틀 전에 주시면 맞출 수 있어요.”"], far: "부탁은 말로 듣고 글로 다시 남기세요. 날짜가 적히면 급한 일이 줄어들어요.", no: "말없이 야근해서 맞추기. 그 마감이 새 기준이 돼요." },
  nosy: { n: "선 없는 질문", i: "🔎", d: "연봉, 연애, 결혼, 몸무게까지 궁금한 게 많아요. 걱정이라는 포장지에 싸여 있지만 대답은 꼭 어딘가로 퍼집니다. 모든 질문에 답할 필요는 없어요.", say: ["“그건 비밀이에요. 요즘 뭐 보세요?”", "“정해지면 제가 먼저 말할게요.”", "“그 얘기는 안 하고 싶어요.”"], far: "짧고 심심한 답을 준비해 두세요. 재미없는 대답에는 다음 질문이 안 붙어요.", no: "이유까지 설명하기. 설명마다 질문이 하나씩 더 생겨요." },
  steal: { n: "숟가락 얹기", i: "🥄", d: "일할 때는 안 보이다가 발표할 때 나타나요. “우리가 했죠”의 우리에 당신 이름은 없습니다. 억울한 게 당연해요.", say: ["“제가 맡은 부분은 여기부터 여기까지예요.”", "“이 자료 제가 만들었으니 설명도 제가 할게요.”", "“같이 한 걸로 하려면 이 부분을 맡아 주세요.”"], far: "중간 과정을 여러 사람이 보는 곳에 남기세요. 기록이 대신 말해 줘요.", no: "언젠가 알아주겠지 하고 기다리기. 조용한 공은 주인이 바뀌어요." },
  chase: { n: "답장 재촉", i: "⏰", d: "10분만 늦어도 물음표가 와요. 바쁘다고 하면 서운해하고, 답하면 또 이어집니다. 답장 속도는 애정의 크기와 다른 이야기예요.", say: ["“일할 땐 못 봐. 저녁에 몰아서 답할게.”", "“답이 늦어도 화난 거 아니야.”", "“급하면 전화해 줘. 톡은 천천히 볼게.”"], far: "늘 답하는 시간을 정해서 알려 주세요. 예상할 수 있으면 재촉이 줄기도 해요.", no: "미안하다며 매번 바로 답하기. 기다리는 연습을 할 기회가 없어져요." },
  mood: { n: "기분 날씨 예보 필수", i: "🌪️", d: "그 사람 기분에 따라 하루 공기가 바뀌어요. 문 닫는 소리로 오늘 날씨를 짐작하게 됩니다. 남의 기분을 맞추는 건 당신의 일이 아니에요.", say: ["“지금은 얘기하기 어려워 보여서 이따 올게요.”", "“제가 잘못한 게 있으면 말로 해 주세요.”", "“목소리가 커지면 저는 자리를 비울게요.”"], far: "기분이 나빠 보일 때 이유를 찾지 말고 하던 일을 계속하세요.", no: "내 탓을 찾아 먼저 사과하기. 비가 오는 건 당신 때문이 아니에요." },
};
// 유형당 두 장. warn 카드는 점수 없이 안전 안내만 켠다.
export const CARDS = [["전화를 받으면 한 시간은 기본, 내 얘기는 1분이다", "vent"], ["“어떤 게 나아?” 해 놓고 고른 걸 듣자마자 아쉬워한다", "fixed"], ["“생각보다 잘했네” 같은 말을 자주 한다", "dig"], ["금요일 오후 5시에 “급한 건데”로 시작한다", "late"], ["말 안 한 내 사생활을 어디서 듣고 와서 묻는다", "nosy"], ["내가 한 일을 말할 때 “우리가”로 바꾼다", "steal"], ["답이 늦으면 “?” 하나가 먼저 도착한다", "chase"], ["들어오는 표정만 보고 오늘 분위기를 짐작하게 된다", "mood"], ["만나고 오면 나까지 우울해져서 노래를 크게 튼다", "vent"], ["같은 질문을 내 답이 바뀔 때까지 한다", "fixed"], ["기분 나쁘다고 하면 “농담도 못 해?”가 돌아온다", "dig"], ["내 일정은 묻지 않고 마감부터 말한다", "late"], ["“다 널 걱정해서 그래”로 끝나는 질문을 한다", "nosy"], ["힘든 일엔 없고 사진 찍을 땐 가운데 있다", "steal"], ["내가 접속 중인 걸 보고 “왜 안 읽어?”라고 한다", "chase"], ["어제는 다정했는데 오늘은 이유 없이 차갑다", "mood"], ["그 사람이 화낼까 봐 무서워서 말을 못 할 때가 있다", "warn"]];
// 비기면 답 전체에서 만든 번호로 순서를 돌린다. 앞뒤 카드가 유리해지지 않고, 같은 답이면 늘 같은 결과다.
export function score(ans, CARDS) { const s = {}, ks = [...new Set(CARDS.map((c) => c[1]))].filter((k) => k !== "warn"); let h = 0; ans.forEach((v, i) => { const k = CARDS[i][1]; h = (h * 3 + v) % 9973; if (k !== "warn") s[k] = (s[k] || 0) + v; }); const o = (k) => (ks.indexOf(k) + h) % ks.length; return Object.entries(s).filter((x) => x[1]).sort((a, b) => b[1] - a[1] || o(a[0]) - o(b[0])); }
const faq = [
  ["그 사람이 나쁜 사람이라는 뜻인가요?", "아니에요. 이 앱은 사람이 아니라 되풀이되는 행동을 봅니다. 같은 사람도 다른 자리에서는 다르게 행동할 수 있어요. 결과로 상대를 부르거나 판단하지는 말아 주세요."],
  ["혹시 내가 그런 사람이면 어쩌죠?", "누구나 지친 날엔 몇 장쯤 해당돼요. 떠오르는 카드가 있었다면 그 행동 하나만 이번 주에 줄여 보세요."],
  ["답이 저장되나요?", "아니요. 누구를 떠올렸는지 묻지 않고, 답은 저장하지도 보내지도 않아요. 화면을 닫으면 사라집니다."],
];
write("human", page({
  slug: "human", image: "/tools/human/og.jpg", name: "나를 지치게 하는 사람", title: "나를 지치게 하는 사람 유형 테스트: 그 사람에게 쓸 한마디", desc: "만나고 오면 기운이 쭉 빠지는 그 사람을 떠올리며 카드를 넘겨 보세요. 하소연 직배송, 마감 직전 폭탄 등 여덟 가지 행동 중 무엇에 지쳤는지 찾고, 바로 쓸 수 있는 말 세 가지를 드려요.", cat: "LifestyleApplication", faq,
  head: `<style>
.hm{overflow-x:clip}.hm h1{font-size:clamp(25px,6vw,42px);margin-bottom:4px}.hm .lede{margin-bottom:14px}
.hm .deck{position:relative;height:300px;max-width:360px;margin:0 auto 18px;touch-action:pan-y}
.hm .c{position:absolute;inset:0;border:2px solid var(--ink);border-radius:20px;background:var(--paper);display:flex;flex-direction:column;justify-content:space-between;padding:20px;cursor:grab;user-select:none;-webkit-user-select:none;transition:transform .32s,opacity .32s}.hm .c.drag{transition:none;cursor:grabbing}
.hm .c:nth-last-child(2){transform:rotate(3deg) translateY(6px);background:#ffe6a3}.hm .c:nth-last-child(3){transform:rotate(-4deg) translateY(8px);background:#ffd3c9}
.hm .c p{margin:0;font:400 25px/1.45 var(--font-play)}.hm .c small{font:700 15px var(--font-latin)}
.hm .c .mark{position:absolute;top:18px;padding:3px 12px;border:3px solid;border-radius:8px;font:400 22px var(--font-display);opacity:0;background:var(--paper)}.hm .mark.y{left:20px;color:#b52d1b;transform:rotate(-9deg)}.hm .mark.n{right:20px;color:#0c7a60;transform:rotate(9deg)}
.hm .ans{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;max-width:420px;margin:0 auto}.hm .ans .btn{min-height:60px;padding:6px}.hm .ans .n{background:#d6f3ea}.hm .ans .y{background:#ffd3c9}
.hm .tip{text-align:center;font-size:15px;margin:10px 0 0;color:var(--muted-on-paper)}.hm #undo{display:block;margin:4px auto 0;border:0;background:none;text-decoration:underline;font-size:15px}
.hm .hero{background:var(--coral);color:var(--ink);border-radius:14px;padding:22px}.hm .hero h2{font-size:33px;margin:0 0 8px}.hm .hero p{margin:0}
.hm .say{list-style:none;margin:0;padding:0;display:grid;gap:8px}.hm .say button{width:100%;text-align:left;border:0;background:#ffe27a;border-radius:16px 16px 16px 4px;padding:13px 16px;min-height:50px;font:400 18px/1.4 var(--font-play);color:var(--ink);cursor:pointer}.hm .say button:hover{background:#ffd23f}
.hm .safe{background:#fffdf6;border:3px solid #b52d1b;border-radius:14px;padding:18px 20px;margin-bottom:20px}.hm .safe p{margin:0 0 8px}.hm .safe p:last-child{margin:0}.hm a[href^=tel]{white-space:nowrap;color:#8f1f10;font-weight:700}
</style>`,
  body: `<div class="hm"><h1>나를 지치게 하는 사람</h1><p class="lede" id="lead">만나고 오면 기운이 빠지는 한 사람만 떠올리세요. 이름은 묻지 않아요.</p>
<div id="play"><div class="deck" id="deck"></div><div class="ans"><button type="button" class="btn n" data-v="0">아니요</button><button type="button" class="btn" data-v="1">가끔</button><button type="button" class="btn y" data-v="2">맨날 그래</button></div><p class="tip">카드를 왼쪽(아니요), 오른쪽(맨날)으로 밀어도 돼요</p><button type="button" class="btn" id="undo" hidden>앞 카드로</button></div><div id="res" hidden></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["ego", "🪟 친구가 보는 나", "이번엔 나를 좋아하는 사람 눈으로 나를 봐요"], ["drain", "🔋 내 배터리 사용량", "사람 말고 또 뭐가 기운을 쓰는지 봐요"], ["rest", "📝 휴식 신청서", "오늘 만난 사람 때문에 지쳤다면 결재부터"]])}
<section><h2>여덟 가지 행동과 첫마디</h2><div class="scroll"><table><thead><tr><th scope="col">행동</th><th scope="col">이렇게 말해 보세요</th></tr></thead><tbody>${Object.values(TYPES).map((t) => `<tr><th scope="row">${t.i} ${t.n}</th><td>${t.say[0]}</td></tr>`).join("")}</tbody></table></div></section>
<section class="prose"><h2>거리를 두는 건 벌이 아니에요</h2><p>관계를 끊거나 참는 것 말고도 중간이 많아요. 만나는 횟수를 줄이고, 시간을 정하고, 둘이 보던 걸 여럿이 보는 것도 거리입니다. 한 번 말해서 바뀌지 않는 게 보통이니 같은 문장을 세 번쯤 쓸 생각으로 고르세요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, copy, calm } from "${ver("/assets/kit/kit.js")}";
const T = ${JSON.stringify(TYPES)}, C = ${JSON.stringify(CARDS)};
${score}
let ans = [], busy = false;
function deck() { const i = ans.length; $("#undo").hidden = !i; $("#deck").replaceChildren(...[2, 1, 0].filter((k) => i + k < C.length).map((k) => el("div", { class: "c", "aria-hidden": k ? "true" : null }, el("span", { class: "mark y", "aria-hidden": "true" }, "맨날"), el("span", { class: "mark n", "aria-hidden": "true" }, "아니"), el("small", {}, (i + k + 1) + " / " + C.length), k ? "" : el("p", { role: "status" }, C[i + k][0]), el("small", {}, k ? "" : "그 사람은 보통")))); grab($("#deck").lastElementChild); }
function put(v) { if (busy) return; busy = true; ans.push(v); const c = $("#deck").lastElementChild; c.classList.remove("drag"); c.style.transform = v === 1 ? "translateY(-420px)" : "translateX(" + (v ? 480 : -480) + "px) rotate(" + (v ? 18 : -18) + "deg)"; c.style.opacity = 0; setTimeout(() => { busy = false; ans.length < C.length ? deck() : done(); }, calm ? 30 : 240); }
function grab(c) { let x0 = null, dx = 0; c.onpointerdown = (e) => { x0 = e.clientX; c.setPointerCapture(e.pointerId); c.classList.add("drag"); }; c.onpointermove = (e) => { if (x0 == null) return; dx = e.clientX - x0; c.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)"; c.querySelector(".y").style.opacity = Math.min(1, Math.max(0, dx / 90)); c.querySelector(".n").style.opacity = Math.min(1, Math.max(0, -dx / 90)); }; c.onpointerup = c.onpointercancel = (e) => { if (x0 == null) return; x0 = null; c.classList.remove("drag"); if (e.type === "pointerup" && Math.abs(dx) > 80) put(dx > 0 ? 2 : 0); else { c.style.transform = ""; $$(".mark", c).forEach((m) => { m.style.opacity = 0; }); } dx = 0; }; }
$$(".ans button").forEach((b) => { b.onclick = () => put(+b.dataset.v); }); $("#undo").onclick = () => { if (!busy) { ans.pop(); deck(); } };
addEventListener("keydown", (e) => { if ($("#play").hidden || e.target.closest?.("input,textarea,summary,a")) return; const v = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2 }[e.key]; if (v != null) { e.preventDefault(); put(v); } });
function done() {
  const r = score(ans, C), warn = ans[C.findIndex((c) => c[1] === "warn")], safe = warn ? el("div", { class: "safe" }, el("h3", {}, "무서워서 말을 못 한다면, 이건 요령으로 풀 일이 아니에요"), el("p", {}, "혼자 맞서거나 설득하려 하지 말고 믿을 만한 사람에게 먼저 알리세요. 아래의 말하기 문장은 안전하다고 느낄 때만 쓰세요."), el("p", {}, "지금 위험하면 ", el("a", { href: "tel:112" }, "112"), ", 가정폭력·교제폭력·스토킹 상담은 ", el("a", { href: "tel:1366" }, "1366"), "(24시간), 마음이 위태로우면 ", el("a", { href: "tel:109" }, "109"), "(자살예방 상담전화)나 ", el("a", { href: "tel:15770199" }, "1577-0199"), "(정신건강 위기상담전화).")) : null;
  const again = el("button", { type: "button", class: "btn wide", onclick: () => { ans = []; $("#play").hidden = false; $("#res").hidden = true; $("#lead").hidden = false; deck(); scrollTo(0, 0); } }, "다른 사람으로 다시 하기");
  $("#play").hidden = true; $("#lead").hidden = true; $("#res").hidden = false; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  if (!r.length || r[0][1] < 2) { $("#res").replaceChildren(...[safe, el("div", { class: "stack" }, el("div", { class: "hero", style: "background:var(--mint)" }, el("h2", {}, "☁️ 그 사람 탓만은 아닌 날"), el("p", {}, "뚜렷하게 되풀이되는 행동이 없어요. 요즘 내가 지쳐서 평범한 말도 무겁게 들리는지 살펴보세요. 하루 쉬고 다시 만나면 다르게 느껴질 수도 있어요.")), again)].filter(Boolean)); return; }
  const t = T[r[0][0]], s = r[1] && r[1][1] >= 2 && T[r[1][0]];
  $("#res").replaceChildren(...[safe, el("div", { class: "cols" }, el("div", { class: "stack" }, el("div", { class: "hero" }, el("p", {}, "나를 지치게 한 건"), el("h2", {}, t.i + " " + t.n), el("p", {}, t.d)), s ? el("p", {}, el("strong", {}, "같이 섞여 있는 행동: "), s.i + " " + s.n + ". 이렇게 말해 볼 수 있어요. " + s.say[0]) : null, el("p", {}, el("strong", {}, "거리 두는 법: "), t.far), el("p", {}, el("strong", {}, "안 해도 되는 것: "), t.no)),
    el("div", { class: "stack" }, el("h2", {}, "바로 쓸 수 있는 말"), el("ul", { class: "say" }, t.say.map((x) => el("li", {}, el("button", { type: "button", onclick: () => copy(x.replace(/[“”]/g, ""), "문장을 복사했어요.") }, x)))), el("p", { class: "hint" }, "누르면 복사돼요. 내 말투로 바꿔서 쓰세요."), el("button", { type: "button", class: "btn main wide", onclick: () => share("요즘 나를 지치게 하는 건 " + t.i + " " + t.n + ".\\n이렇게 말해 보래: " + t.say[0] + "\\n너도 떠오르는 사람 있어?") }, "친구에게 하소연 대신 보내기"), again))].filter(Boolean));
}
deck();
</script>` }));
