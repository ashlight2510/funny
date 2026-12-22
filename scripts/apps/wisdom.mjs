// 속담 맞대결: 같은 고민에 정반대로 답하는 속담 둘. 하루 세 판을 고르면 오늘의 가훈 액자가 나온다.
import { AD, nextList, faqList } from "../kit/shell.mjs"; import { run, make, TOAST } from "./fortune-common.mjs";
// [고민, 속담A, A의 말, 속담B, B의 말, 갈래] 갈래(첫째 쪽/둘째 쪽, 빈칸은 취향 셈에서 제외): 속도(빨리/천천히) 사람(함께/혼자) 말(말한다/아낀다) 꿈(밀고 간다/알맞게)
const Q = [
  ["마음에 드는 일이 생겼다. 지금 바로 할까?", "쇠뿔도 단김에 빼라", "달아올랐을 때가 제일 쉬워요. 식으면 두 배로 힘들어요.", "돌다리도 두들겨 보고 건너라", "멀쩡해 보여도 확인은 공짜예요. 빠지면 옷값이 나가요.", "속도"],
  ["혼자 할까, 여럿이 할까?", "백지장도 맞들면 낫다", "종이 한 장도 같이 들면 덜 외로워요.", "사공이 많으면 배가 산으로 간다", "의견이 열 개면 회의만 열 번이에요. 노는 한 명이 잡아요.", "사람"],
  ["서운한 게 있다. 말할까, 넘어갈까?", "고기는 씹어야 맛이요 말은 해야 맛이라", "속으로만 끓이면 나만 데어요. 꺼내야 풀려요.", "가루는 칠수록 고와지고 말은 할수록 거칠어진다", "말이 길어지면 처음 하려던 말이 사라져요.", "말"],
  ["조금 어려워 보이는 시험, 도전할까?", "열 번 찍어 아니 넘어가는 나무 없다", "이번이 세 번째 도끼질일 수도 있어요. 나무는 몰라요.", "오르지 못할 나무는 쳐다보지도 마라", "옆에 딱 맞는 나무도 많아요. 힘은 거기에 써요.", "꿈"],
  ["예쁜데 비싸다. 살까?", "보기 좋은 떡이 먹기도 좋다", "볼 때마다 기분 좋으면 그 값도 쳐 줘야죠.", "빛 좋은 개살구", "겉을 벗기면 얘기가 달라져요. 후기 사진을 끝까지 내려 보세요.", ""],
  ["보너스가 생겼다. 쓸까, 모을까?", "아끼다 똥 된다", "아껴 둔 쿠폰의 유효기간을 떠올려 보세요.", "티끌 모아 태산", "오늘 안 쓴 만 원이 내년의 나를 웃게 해요.", "속도"],
  ["허름한 노포와 번듯한 새 식당, 어디로 갈까?", "뚝배기보다 장맛이 좋다", "간판이 낡은 건 손님이 끊이지 않아서일지도요.", "같은 값이면 다홍치마", "값이 같다면 의자가 편한 쪽이 이겨요.", ""],
  ["하던 일이 있는데 다른 것도 해 보고 싶다", "우물을 파도 한 우물을 파라", "물은 한 삽 더 아래에 있어요.", "토끼도 세 굴을 판다", "굴이 하나면 비 오는 날 곤란해요.", ""],
  ["이사 날 도와달라고 누구에게 부탁할까?", "먼 사촌보다 가까운 이웃이 낫다", "슬리퍼 신고 올 수 있는 사람이 제일 빨라요.", "팔은 안으로 굽는다", "힘든 부탁은 결국 식구가 들어줘요. 짜장면은 사야 해요.", ""],
  ["이 나이에 새 취미, 시작해도 될까?", "늦게 배운 도둑이 날 새는 줄 모른다", "늦게 만난 재미가 제일 오래 놀아요.", "뱁새가 황새를 따라가면 다리가 찢어진다", "장비부터 사지 말고 내 보폭으로 시작해요.", "꿈"],
  ["친구와 크게 다퉜다", "비 온 뒤에 땅이 굳어진다", "잘 말리면 전보다 단단해져요. 먼저 웃어 보세요.", "엎지른 물은 다시 담지 못한다", "이미 한 말은 못 주워요. 오늘은 더 쏟지 않는 게 먼저예요.", "말"],
  ["결과 발표를 기다리는 중", "감나무 밑에 누워서 홍시 떨어지기를 기다린다", "누워 있지 말고 장대라도 찾아봐요. 물어보면 빨라요.", "급히 먹는 밥이 목이 멘다", "재촉한다고 익지 않아요. 그동안 다른 밥상을 차려요.", "속도"],
  ["배운 지 일주일, 재능이 없는 것 같다", "첫술에 배부르랴", "겨우 한 숟갈 떴어요. 배고픈 게 당연해요.", "될성부른 나무는 떡잎부터 알아본다", "즐거운지 아닌지는 떡잎에서도 보여요. 안 즐거우면 다른 씨앗도 있어요.", "꿈"],
  ["예전에 데인 일을 다시 제안받았다", "구더기 무서워 장 못 담그랴", "무서운 건 구더기지 장이 아니에요. 뚜껑만 잘 덮어요.", "자라 보고 놀란 가슴 솥뚜껑 보고 놀란다", "놀란 데는 이유가 있어요. 솥뚜껑인지 확인될 때까지 천천히요.", "속도"],
  ["할 일은 많고 배가 고프다", "금강산도 식후경", "꼬르륵 소리에 집중이 되나요. 먹고 해요.", "시작이 반이다", "첫 줄만 쓰고 먹으면 밥맛이 달라요.", ""],
  ["친구들이 다 하는 것, 나도 할까?", "친구 따라 강남 간다", "혼자면 안 갔을 곳을 덕분에 가 봐요.", "남의 장단에 춤춘다", "내 노래가 아니면 금방 숨차요. 박자부터 들어 봐요.", "사람"],
  ["여행 간 김에 하루 더 있을까?", "떡 본 김에 제사 지낸다", "다시 오려면 차비가 또 들어요. 온 김에 해요.", "배보다 배꼽이 더 크다", "하루 숙박비로 다음 여행 표를 살 수도 있어요.", "속도"],
  ["사과, 길게 할까 짧게 할까?", "말 한마디에 천 냥 빚도 갚는다", "제대로 된 한마디면 돼요. 아끼지 말고 꺼내요.", "말 많은 집은 장맛도 쓰다", "변명이 붙으면 사과가 묽어져요. 짧게, 그리고 끝.", "말"],
  ["자신은 없지만 해 보고 싶은 자리가 났다", "호랑이 굴에 가야 호랑이 새끼를 잡는다", "문밖에서는 안이 안 보여요. 지원은 해 봐요.", "송충이는 솔잎을 먹어야 한다", "잘하는 자리에서 배부른 것도 실력이에요.", "꿈"],
  ["옮길까, 남을까?", "고인 물이 썩는다", "흐르면 맑아져요. 옮기는 건 배신이 아니라 물길이에요.", "남의 떡이 커 보인다", "저쪽 떡도 가까이서 보면 비슷해요. 크기를 재 보고 가요.", "꿈"],
  ["혼자 끙끙 앓는 고민, 털어놓을까?", "우는 아이 젖 준다", "말 안 하면 아무도 몰라요. 한 사람에게만 울어도 돼요.", "낮말은 새가 듣고 밤말은 쥐가 듣는다", "말할 사람은 골라요. 새와 쥐는 빼고요.", "말"],
  ["작은 게 거슬린다. 지금 고칠까?", "호미로 막을 것을 가래로 막는다", "지금은 5분이고 다음 달엔 하루예요.", "긁어 부스럼", "가만두면 저절로 낫는 것도 있어요. 손부터 떼요.", "속도"],
  ["작심삼일의 셋째 날", "천 리 길도 한 걸음부터", "사흘이면 세 걸음이에요. 네 번째 걸음만 떼요.", "가다가 중지하면 아니 간 것만 못하다", "끝까지 갈 길만 나서요. 욕심을 반으로 줄이는 것도 방법이에요.", "꿈"],
  ["얄미운 동료에게 간식을 나눠 줄까?", "미운 아이 떡 하나 더 준다", "떡을 물고 있으면 얄미운 말도 못 해요.", "가는 말이 고와야 오는 말이 곱다", "떡 말고 말부터 주고받아요. 고운 말이 먼저예요.", ""],
  ["잘한 일이 있다. 티를 낼까?", "구슬이 서 말이라도 꿰어야 보배", "안 보이면 없는 거예요. 목에 걸고 나가요.", "벼는 익을수록 고개를 숙인다", "가만히 있어도 무거운 이삭은 다들 알아봐요.", "말"],
  ["약속을 깜빡한 친구, 봐줄까?", "원숭이도 나무에서 떨어진다", "누구나 한 번은 미끄러져요. 나도 지난달에 그랬잖아요.", "바늘 도둑이 소도둑 된다", "그냥 넘기면 다음엔 한 시간이에요. 웃으면서 짚고 가요.", ""],
  ["일이 술술 풀리는 날, 더 밀어붙일까?", "물 들어올 때 노 저어라", "물때는 자주 안 와요. 팔이 아파도 조금만 더요.", "달도 차면 기운다", "제일 좋을 때 쉬어 두는 사람이 오래가요.", "속도"],
];
function app(K, H, D) {
  const { $, el, share, store, today, calm } = K, KEY = "ff-sokdam", s = Object.assign({ days: {}, dex: [], all: {} }, store.get(KEY, {})), Q = D.Q, SIDE = { 속도: ["바로 하는", "살피고 하는"], 사람: ["함께 가는", "내 길 가는"], 말: ["말하는", "말을 아끼는"], 꿈: ["부딪쳐 보는", "알맞게 고르는"] };
  const no = H.dayNo(), ids = (() => { const n = Math.floor(Q.length / 3), l = H.shuffle([...Q.keys()], H.rng("sokdam" + Math.floor(no / n))); return l.slice(no % n * 3, no % n * 3 + 3); })();
  let at = 0, pick = [], extra = false, list = ids; const fr = /^(\d+)-([ab])$/.exec(H.hash().get("m") || ""), friend = fr && Q[+fr[1]] ? { q: +fr[1], p: fr[2] === "a" ? 0 : 1 } : null;
  const say = (q, p) => q[1 + p * 2], why = (q, p) => q[2 + p * 2];
  function ask(focus) { const i = list[at], q = Q[i]; $("#rope").style.setProperty("--p", 0); $("#rope").className = "rope"; $("#num").textContent = friend && list.length === 1 ? "친구가 보낸 판" : extra ? "연습 판" : `오늘의 ${at + 1}번째 판 / 3`; $("#q").textContent = q[0]; $("#why").hidden = true; $("#sides").replaceChildren(...[0, 1].map((p) => el("button", { type: "button", class: "side s" + p, onclick: () => choose(p) }, el("b", {}, say(q, p)), el("span", {}, why(q, p))))); $("#play").hidden = false; $("#end").hidden = true; H.hold($("#area")); if (focus) $("#q").focus({ preventScroll: true }); }
  function choose(p) { if (!$("#why").hidden) return; const i = list[at], q = Q[i]; pick[at] = p; $("#rope").style.setProperty("--p", p ? 1 : -1); $("#rope").classList.add("win" + p); H.snd.tone(220, .18, .12, "triangle", 440); [...$("#sides").children].forEach((b, k) => { b.classList.add(k === p ? "won" : "lost"); b.setAttribute("aria-pressed", String(k === p)); b.disabled = true; });
    s.dex = [...new Set([...s.dex, i * 2 + p])]; if (q[5] && !extra && !friendOnly()) { (s.all[q[5]] ??= [0, 0])[p]++; } store.set(KEY, s); $("#verdict").textContent = friendOnly() ? (friend.p === p ? `친구도 “${say(q, p)}” 편이에요. 둘이 말이 통하네요.` : `친구는 “${say(q, 1 - p)}” 편이래요. 오늘 이걸로 한 시간은 얘기할 수 있어요.`) : `“${say(q, p)}” 쪽으로 줄이 넘어왔어요.`; $("#next").textContent = friendOnly() ? "오늘의 세 판 하러 가기" : at < list.length - 1 ? "다음 판" : extra ? "한 판 더" : "오늘의 가훈 받기"; $("#why").hidden = false; H.hold($("#area")); $("#next").focus({ preventScroll: true }); if (innerWidth < 820) $("#why").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); }
  const friendOnly = () => friend && list.length === 1 && !extra;
  $("#next").addEventListener("click", () => { if (friendOnly()) { history.replaceState(null, "", location.pathname); list = ids; at = 0; pick = []; return s.days[today()] ? end(true) : ask(true); } if (at < list.length - 1) { at++; return ask(true); } if (extra) return more(); s.days[today()] = pick; for (const k of Object.keys(s.days).sort().slice(0, -60)) delete s.days[k]; store.set(KEY, s); end(true); });
  $("#tell").addEventListener("click", () => { const i = list[at], q = Q[i]; share(`[속담 맞대결] ${q[0]}\nA. ${q[1]}\nB. ${q[3]}\n나는 골랐어. 너는 어느 편?`, H.link({ m: `${i}-${pick[at] ? "b" : "a"}` })); });
  let motto = 0; const mine = () => s.days[today()].map((p, k) => ({ say: say(Q[ids[k]], p), why: why(Q[ids[k]], p), q: Q[ids[k]][0] }));
  function frame() { const l = mine(); $("#motto").textContent = l[motto].say; $("#msub").textContent = l[motto].why; $("#cands").replaceChildren(...l.map((x, i) => el("button", { type: "button", class: "btn", "aria-pressed": String(i === motto), onclick: () => { motto = i; frame(); $("#cands").children[i].focus(); } }, x.say))); H.hold($("#area")); }
  function end(focus) { extra = false; $("#play").hidden = true; $("#end").hidden = false; frame(); lean(); if (focus) $("#eh").focus({ preventScroll: true }); }
  function lean() { const box = $("#lean"), t = Object.entries(s.all); $("#dexn").textContent = `모은 속담 ${s.dex.length} / ${Q.length * 2}`; if (!t.length) return box.replaceChildren(el("p", {}, "세 판을 고르면 내가 어느 쪽 속담에 마음이 가는지 쌓여요.")); box.replaceChildren(...t.map(([k, v]) => { const n = v[0] + v[1], w = v[0] >= v[1] ? 0 : 1; return el("div", { class: "ax" }, el("b", {}, k), el("span", {}, v[0] === v[1] ? "반반이에요" : `${SIDE[k][w]} 편 ${v[w]}번 / ${n}번`)); })); }
  function more() { extra = true; list = [H.pick([...Q.keys()].filter((i) => !ids.includes(i) && i !== list[at]))]; at = 0; pick = []; ask(true); }
  $("#more").addEventListener("click", more);
  $("#send").addEventListener("click", () => { const x = mine()[motto]; share(`오늘 우리 집 가훈: ${x.say}\n고민: ${x.q}`); });
  $("#save").addEventListener("click", () => H.poster("gahun", (g, W, h) => { const x = mine()[motto]; g.fillStyle = "#16b892"; g.fillRect(0, 0, W, h); g.fillStyle = "#8a5a34"; g.fillRect(90, 200, 900, 900); g.strokeStyle = "#0e2230"; g.lineWidth = 8; g.strokeRect(90, 200, 900, 900); g.fillStyle = "#fffdf6"; g.fillRect(140, 250, 800, 800); g.strokeRect(140, 250, 800, 800); H.text(g, "오늘의 가훈", W / 2, 60, W, 76, { font: "Black Han Sans", align: "center" }); g.save(); g.beginPath(); const y = H.text(g, x.say, W / 2, 360, 680, 96, { font: "Black Han Sans", align: "center", lh: 1.35, max: 5 }); g.restore(); H.text(g, x.why, W / 2, Math.max(y + 30, 800), 660, 40, { align: "center", max: 3 }); g.fillStyle = "#d8261c"; g.fillRect(830, 950, 74, 74); H.text(g, "지혜", 867, 966, 90, 32, { font: "Jua", align: "center", color: "#fff" }); H.text(g, "속담 맞대결  funnyfunny.cloud", W / 2, h - 150, W, 40, { font: "Jua", align: "center" }); }));
  lean(); if (friend) { list = [friend.q]; ask(); } else if (s.days[today()]) end(false); else ask();
}
const faq = [
  ["속담은 어디서 가져왔나요?", "오래전부터 쓰여 온 우리 속담이에요. 지은이가 따로 없고, 표기는 지역과 책마다 조금씩 달라요. 속담 아래 붙은 설명은 이 앱에서 새로 썼어요."],
  ["정답이 있나요?", "없어요. 같은 속담도 상황에 따라 맞기도 하고 틀리기도 해요. 오늘 내 마음이 어느 쪽인지 보는 놀이예요."],
  ["숙제로 쓸 가훈을 고르려면요?", "세 판을 마치면 고른 속담 세 개 중 하나를 액자로 만들 수 있어요. 가족끼리 같은 판을 골라 보고, 의견이 모인 속담을 쓰면 이야깃거리도 생겨요."],
];
make({ slug: "wisdom", name: "속담 맞대결", cat: "EntertainmentApplication", faq, title: "속담 맞대결 | 정반대 속담 고르고 오늘의 가훈 받기", desc: "쇠뿔도 단김에 빼라, 돌다리도 두들겨 보라. 같은 고민에 정반대로 답하는 속담 둘 중 내 편을 고르세요. 하루 세 판을 마치면 오늘의 가훈 액자를 만들어 드려요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:12px}#num{font:400 17px var(--font-play);margin:0}#q{font-size:clamp(25px,6.8vw,34px);margin:2px 0 8px;outline:0;min-height:2.6em;display:grid;align-items:center}
.rope{position:relative;height:64px;--p:0;overflow:hidden;margin-bottom:10px;background:#d3f2e8;border:2px solid var(--ink);border-radius:12px}.rope::after{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:3px dashed var(--ink)}.rope svg{position:absolute;left:50%;top:0;width:560px;height:60px;margin-left:-280px;transform:translateX(calc(var(--p)*70px));transition:transform .55s cubic-bezier(.3,1.5,.5,1);z-index:1}
#sides{display:grid;gap:10px;grid-template-columns:1fr 1fr}.side{appearance:none;border:2px solid var(--ink);border-radius:14px;padding:16px 12px;text-align:center;color:var(--ink);cursor:pointer;font:400 16px/1.5 var(--font-body);display:grid;gap:8px;align-content:start;word-break:keep-all}.side b{font:400 clamp(20px,5.4vw,27px)/1.3 var(--font-display)}.s0{background:#ffb0a3}.s1{background:#a9dcf5}.side:hover:enabled{outline:3px solid var(--ink);outline-offset:-5px}.side:focus-visible{outline:4px solid var(--sun);outline-offset:2px}.lost{background:var(--paper-2)}.won{box-shadow:inset 0 0 0 4px var(--ink)}
#why{margin-top:14px}#verdict{font:400 18px/1.5 var(--font-play)}#eh{outline:0}
.frame{background:var(--paper-2);border:18px solid #8a5a34;outline:2px solid var(--ink);box-shadow:inset 0 0 0 2px var(--ink);padding:34px 18px;text-align:center;margin:2px 2px 16px;position:relative}.frame p{margin:0}#motto{font:400 clamp(29px,7.8vw,44px)/1.35 var(--font-display);margin-bottom:12px}.frame i{position:absolute;right:12px;bottom:12px;background:#c4241a;color:#fff;font:400 15px/1 var(--font-play);padding:7px 5px;width:32px}
#cands{display:grid;gap:8px;margin-bottom:14px}#cands .btn[aria-pressed=true]{background:var(--ink);color:var(--paper)}.ax{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line)}.ax b{font:400 17px var(--font-play)}
</style>`,
  body: `<h1>속담 맞대결</h1><p class="lede">옛말은 늘 반대말이 있어요. 오늘은 어느 편인가요?</p>
<div id="area" class="cols"><div><div id="play"><p id="num"></p><h2 id="q" tabindex="-1"></h2><div id="rope" class="rope" aria-hidden="true"><svg viewBox="0 0 560 60"><path d="M20 34H540" stroke="#8a5a34" stroke-width="9"/><path d="M20 34H540" stroke="#d9a06b" stroke-width="3" stroke-dasharray="7 6"/><path d="M272 34h16v18l-8-6-8 6z" fill="#ffb81c" stroke="#0e2230" stroke-width="2"/>${[[150, "#ff4b33", 1], [190, "#ff4b33", 1], [370, "#2aa9e0", -1], [410, "#2aa9e0", -1]].map(([x, c, d]) => `<g transform="translate(${x} 0) scale(${d} 1)" stroke="#0e2230" stroke-width="2"><path d="M-8 24l-12 28M-8 40l8 12M-6 26l20 8" stroke-width="6" stroke-linecap="round"/><path d="M-14 20q8-6 12 2l-4 20q-8 2-12-3z" fill="${c}"/><circle cx="-4" cy="12" r="9" fill="#ffd9b8"/></g>`).join("")}</svg></div><div id="sides"></div><div id="why" hidden><p id="verdict" role="status"></p><div class="row"><button type="button" class="btn main" id="next"></button><button type="button" class="btn" id="tell">친구는 어느 편?</button></div></div></div>
<div id="end" hidden><h2 id="eh" tabindex="-1">오늘의 가훈</h2><div class="frame"><p id="motto"></p><p id="msub"></p></div><p class="lab">액자에 넣을 속담</p><div id="cands"></div><div class="row"><button type="button" class="btn main" id="send">가훈 보내기</button><button type="button" class="btn" id="save">액자 그림 저장</button><button type="button" class="btn" id="more">연습 판 더 하기</button></div></div></div>
<div class="stack"><div class="panel"><h2>내 속담 취향</h2><div id="lean"></div><p id="dexn" style="margin:12px 0 0;font-family:var(--font-play)"></p></div>${TOAST}<p class="hint">내일은 새로운 세 판이 열려요. 고른 기록은 이 기기에만 저장돼요.</p></div></div>
${AD}
<section><h2>뜻이 반대인 속담 짝</h2><div class="scroll"><table><thead><tr><th scope="col">이럴 땐 이 속담</th><th scope="col">저럴 땐 저 속담</th></tr></thead><tbody>${[0, 1, 2, 3, 13, 18].map((i) => `<tr><td>${Q[i][1]}</td><td>${Q[i][3]}</td></tr>`).join("")}</tbody></table></div></section>
<section class="prose"><h2>속담은 왜 서로 반대로 말할까요?</h2><p>속담은 법칙이 아니라 어떤 순간에 누군가 딱 맞게 던진 말이 남은 거예요. 서두르는 사람에게는 돌다리를, 망설이는 사람에게는 쇠뿔을 꺼냈겠죠. 그래서 속담을 잘 쓰는 사람은 많이 외운 사람보다 언제 꺼낼지 아는 사람이에요.</p></section>
${nextList([["joke", "아재개그 시험지", "속담으로 머리를 풀었다면 말장난 다섯 문제예요."], ["temple", "108 염주와 목탁", "생각이 많은 날에는 목탁을 톡톡 두드려요."], ["spelling-test", "맞춤법 테스트", "이번엔 우리말 맞춤법 실력을 알아봐요."]])}
${faqList(faq)}`, script: run(app, { Q }) });
