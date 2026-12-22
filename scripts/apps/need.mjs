// 한마디 자판기: 기분을 고르고 누구에게 들을지 캔을 누르면 한마디가 떨어진다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { HELPCSS, HOLD } from "./testb-common.mjs";
export const MOOD = ["지쳤어요", "망했어요", "화나요", "외로워요", "떨려요", "괜찮은 날"];
// [이름, 이모지, 캔 색, [기분마다 두 마디]]
export const WHO = [
  ["할머니", "👵", "#ff7a66", [["얼른 밥부터 먹어라. 세상일은 배부른 놈이 이긴다.", "오늘 고생한 거 할미가 안 봐도 다 안다. 발 씻고 자거라."], ["괜찮다, 솥도 태워 먹어 봐야 불을 안다.", "안 다쳤으면 됐다. 나머지는 다 물건이고 일이다."], ["속 끓이지 마라. 그놈은 두 다리 뻗고 잔다.", "욕은 여기다 하고 가. 할미는 귀가 어두워서 안 들린다."], ["문 안 잠갔다. 언제든 오너라.", "니 먹을 숟가락은 늘 하나 더 놓는다."], ["떨리면 잘하고 싶은 거지. 기특하다.", "가서 안 되면 그냥 와라. 국 데워 놓을게."], ["오늘 얼굴 좋다. 그대로만 다녀라.", "좋은 날은 아껴 먹지 말고 다 먹어라."]]],
  ["강아지", "🐶", "#ffb81c", [["누워! 나도 누울게! 이거 완전 좋은 생각이야!", "일은 모르겠고 네 냄새가 제일 좋아."], ["뭘 망했는데? 공은 멀쩡한데?", "네가 뭘 엎질러도 나는 핥을 준비가 됐어."], ["누구야? 내가 짖어 줄게. 멍.", "산책하자. 화는 전봇대 세 개쯤 지나면 줄어."], ["나 하루 종일 현관만 봤어. 너 기다리느라.", "옆에 앉아도 돼? 벌써 앉았지만."], ["너 문 열고 나가는 거 매일 봤어. 매번 잘하더라.", "무서우면 꼬리부터 흔들어 봐. 나는 그걸로 다 됐어."], ["오늘 최고의 날! 어제도 최고였지만 오늘이 더!", "웃는 거 봤다! 나 때문이지? 그치?"]]],
  ["고양이", "🐱", "#8fd8c4", [["하루 열여섯 시간 자는 내가 말한다. 더 자라.", "쓸모없이 누워 있기. 내 평생의 업적이다."], ["나는 어제 컵을 셋 떨어뜨렸다. 후회는 없다.", "실수한 척하지 말고 원래 그러려던 표정을 지어라."], ["상대하지 마라. 꼬리만 한 번 치고 돌아서라.", "상자에 들어가 있어라. 세상이 알아서 조용해진다."], ["부르지 않아도 같은 방에 있어 줄게. 그 이상은 바라지 마라.", "무릎을 빌려주마. 정확히는 네 무릎을 내가 빌린다."], ["높은 데서 내려다보면 다 작다. 올라가라.", "떨리는 게 아니라 뛰기 전에 엉덩이를 흔드는 중이다."], ["흠. 나쁘지 않군. 최고의 칭찬이다.", "햇빛 자리를 하나 내주마. 십 분만."]]],
  ["10년 뒤의 나", "🧓", "#2aa9e0", [["그때 쉬어도 안 무너지더라. 내가 살아 봤어.", "그 피곤, 기억나. 근데 이유는 기억 안 나."], ["그 일? 지금은 술자리에서 제일 웃긴 얘기야.", "거기서 한 번 틀린 덕에 여기까지 왔어."], ["그 사람 이름이 뭐였더라. 진짜 생각이 안 나네.", "보내기 전에 하룻밤만 묵혀. 그건 정말 잘한 일이었어."], ["너 앞으로 만날 사람 아직 반도 안 만났어.", "그 시간에 혼자 좋아하던 거, 지금도 나를 살려."], ["결과 알려 줄까? 재미없으니까 그냥 해 봐.", "떨렸던 날은 다 기억나는데 안 떨린 날은 하나도 기억 안 나."], ["그날 사진 좀 찍어 둬. 내가 보고 싶어서 그래.", "지금 그게 제일 좋았던 시절이라고 안 할게. 뒤에도 많아."]]],
  ["단골집 사장님", "👨‍🍳", "#f27b21", [["오늘은 말 시키지 않을게. 늘 먹던 걸로?", "계란 하나 더 얹었어. 이유는 없고."], ["나도 첫 달에 간장이랑 콜라를 헷갈렸어.", "장사 하루 망해도 내일 또 문 열어. 그게 다야."], ["그 자리에서 참은 거? 아무나 못 해.", "자, 양배추 썰래? 속이 좀 풀려."], ["혼자 온 손님 자리가 제일 좋은 자리야.", "한 잔 따라 줄 테니 천천히 있다 가."], ["나는 지금도 첫 손님 오면 떨려. 이십 년짼데.", "든든하게 먹고 가. 빈속이 제일 큰 적이야."], ["얼굴이 폈네! 오늘 서비스 나간다.", "좋은 일 있으면 또 와. 안 좋아도 오고."]]],
  ["냉장고", "🧊", "#b9c9d1", [["나는 24시간 일하는데 너는 그러지 마. 웅.", "문 열고 멍하니 서 있어도 돼. 삐 소리만 좀 날 거야."], ["유통기한 지난 후회는 버려. 냄새나.", "얼면 녹이면 돼. 내가 전문가야."], ["일단 넣어 둬. 식으면 다시 꺼내 보자.", "머리 식힐 곳 찾아? 여기 4도야."], ["밤에 불 켜 주는 건 나밖에 없지? 나도 너밖에 없어.", "네가 붙인 자석, 나 하나도 안 무거워."], ["긴장은 맨 아래 칸에. 신선하게 보관해 줄게.", "심호흡해. 웅, 하고. 나처럼."], ["맨 위 칸 푸딩, 오늘 먹어. 바로 오늘.", "속이 꽉 찼네. 너 말이야."]]],
  ["말 없는 친구", "🧍", "#c9b3e0", [["집 앞이야. 나오지 마. 문고리에 걸어 놨어.", "답장 안 해도 돼. 읽었으면 됐어."], ["ㅇㅇ 그럴 수 있음.", "수습할 거 있으면 불러. 말고 그냥도 불러."], ["그 사람이 잘못했네. 안 들어도 앎.", "나와. 걷자. 말은 하고 싶을 때."], ["나도 심심. 통화 켜 놓고 각자 할 일 하자.", "너 빠진 단톡방 재미없더라."], ["너 원래 하면 하잖아.", "끝나고 연락. 결과 말고 뭐 먹을지."], ["좋아 보인다. 좋네.", "이거 보고 네 생각 남. 끝."]]],
  ["축구 감독", "📣", "#16b892", [["교체다. 벤치에 앉아. 이건 벌이 아니라 작전이야!", "90분 내내 뛰는 선수는 없다. 물 마셔!"], ["실점했지? 아직 전반전이다!", "고개 들어! 공은 이미 가운데로 돌아갔다!"], ["카드 받지 마라! 네가 빠지면 우리 손해다!", "그 힘 그대로 다음 공에 써!"], ["뒤를 봐라. 네 편이 열 명이다!", "패스해! 혼자 드리블하라고 한 적 없다!"], ["연습한 것만 해라. 새 기술은 필요 없다!", "첫 터치만 집중해. 그다음은 몸이 안다!"], ["그거야! 방금 그거 한 번 더!", "이긴 날은 이긴 티를 내라!"]]],
];
const faq = [
  ["캔은 하루에 몇 개까지 뽑나요?", "마음껏 뽑으세요. 캔 여덟 종류에 기분이 여섯 가지, 기분마다 두 마디씩이라 모두 96마디예요."],
  ["친구에게 보내면 무엇이 전달되나요?", "어떤 캔인지 나타내는 숫자와, 적었다면 친구 이름만 링크에 들어가요. 내가 고른 기분이 글로 표시되지는 않지만 받은 말로 짐작할 수는 있습니다."],
  ["상담을 받을 수 있나요?", "여기 말들은 미리 적어 둔 짧은 응원이에요. 마음이 오래 무겁거나 위태롭다면 자살예방 상담전화 109, 정신건강 위기상담전화 1577-0199에서 24시간 사람과 이야기할 수 있습니다."],
];
write("need", page({
  slug: "need", image: "/tools/need/og.jpg", name: "한마디 자판기", title: "지금 필요한 한마디: 위로, 응원의 말을 캔으로 뽑는 자판기", desc: "지친 날엔 할머니 말, 화난 날엔 고양이 말, 떨리는 날엔 축구 감독 말. 기분을 고르고 캔을 누르면 지금 듣고 싶은 한마디가 떨어져요. 힘내라는 말 대신 캔 하나를 뽑아 친구에게 보내 보세요.", cat: "LifestyleApplication", faq,
  head: `<style>
.nd h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.nd .lede{margin-bottom:10px}.nd .seg{display:grid;grid-template-columns:repeat(3,1fr);margin-bottom:12px}.nd .seg span{padding:6px 4px}
.nd .vm{border:3px solid var(--ink);border-radius:18px;background:var(--coral);padding:14px 14px 16px;max-width:460px;margin:0 auto;width:100%}.nd .glass{background:#cfeefb;border:3px solid var(--ink);border-radius:10px;padding:10px 8px 0;display:grid;grid-template-columns:repeat(4,1fr);gap:0 6px}
.nd .can{border:0;background:none;padding:0 0 8px;cursor:pointer;min-width:0;font:400 14px/1.2 var(--font-play);color:var(--ink);touch-action:manipulation;border-bottom:5px solid var(--ink);margin-bottom:10px}.nd .can svg{display:block;width:100%;max-width:74px;margin:0 auto 4px;transition:transform .15s}.nd .can:hover svg{transform:translateY(-4px)}.nd .can:focus-visible{outline:3px solid var(--sun);outline-offset:1px;border-radius:8px}.nd .can.go svg{animation:nd-f .5s ease-in both}@keyframes nd-f{30%{transform:rotate(-9deg)}55%{transform:rotate(7deg)}100%{transform:translateY(170px) rotate(40deg);opacity:0}}
.nd .tray{margin-top:14px;height:78px;border:3px solid var(--ink);border-radius:10px;background:var(--ink);color:var(--paper);display:grid;place-items:center;text-align:center;font:400 16px var(--font-play);overflow:hidden}.nd .tray svg{height:66px;transform:rotate(90deg);animation:nd-t .4s}@keyframes nd-t{from{transform:translateY(-60px) rotate(20deg)}}
.nd .out{min-height:330px}.nd .big-can{border:3px solid var(--ink);border-radius:26px;overflow:hidden;max-width:460px;margin:0 auto;text-align:center}.nd .big-can::before,.nd .big-can::after{content:"";display:block;height:20px;background:#b9c9d1;border-bottom:3px solid var(--ink)}.nd .big-can::after{border:0;border-top:3px solid var(--ink)}.nd .big-can div{padding:18px 20px 20px}.nd .big-can .em{font-size:52px;line-height:1.1}.nd .big-can blockquote{margin:8px 0 0;font:400 25px/1.45 var(--font-play);background:var(--paper-2);border-radius:12px;padding:16px;min-height:104px;display:grid;place-items:center}
.nd .shelf{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin-top:8px;text-align:center;font-size:14px}.nd .shelf .n{opacity:.3}.nd .shelf b{display:block;font:700 14px var(--font-latin)}.nd .shelf svg{width:100%;max-width:40px}
${HELPCSS}
</style>`,
  body: `<div class="nd"><h1>한마디 자판기</h1><p class="lede" id="lead">기분을 고르고, 오늘 말해 줬으면 하는 캔을 누르세요.</p>
<div class="cols"><div><fieldset><legend class="sr">지금 기분</legend><div class="seg">${MOOD.map((m, i) => `<label><input type="radio" name="m" value="${i}"${i ? "" : " checked"}><span>${m}</span></label>`).join("")}</div></fieldset><div class="vm"><div class="glass" id="glass"></div><div class="tray" id="tray">캔을 누르면 여기로 떨어져요</div></div></div>
<div class="out stack" id="out"></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["dailycheck", "🙂 오늘 얼굴 도장", "오늘 기분을 얼굴로 만들어 찍어 두세요"], ["rest", "📝 휴식 신청서", "지쳤다면 고양이 부장에게 결재를 받아요"], ["inlaw", "🧅 속뜻 양파", "들은 말이 마음에 걸린다면 한 겹씩 벗겨 봐요"]])}
<section class="prose"><h2>누구의 말인지가 반이에요</h2><p>같은 “괜찮아”도 할머니가 하면 배가 부르고, 냉장고가 하면 웃음이 나요. 위로가 부담스러운 날에는 강아지나 고양이 캔을, 등을 떠밀어 줄 사람이 필요한 날에는 감독 캔을 눌러 보세요.</p><h2 style="margin-top:28px">힘든 친구에게 보낼 때</h2><p>“힘내”라고 하면 힘을 내야 할 것 같아 답장이 어려워져요. 답을 바라지 않는 말 한 줄이나, 문고리에 걸어 둔 간식 같은 말이 받기 편합니다. 캔 하나를 보내고 “답장 안 해도 돼”를 붙여 보세요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, store, calm } from "${ver("/assets/kit/kit.js")}";
const W = ${JSON.stringify(WHO)}, KEY = "need-cans-v1", raw = store.get(KEY, []), got = new Set(Array.isArray(raw) ? raw.filter((x) => typeof x === "string" && /^[0-7][0-5][01]$/.test(x)) : []);
${HOLD}
hold($(".nd"));
const can = (w, id) => '<svg viewBox="0 0 60 88" aria-hidden="true"><path d="M10 10h40l5 9v52l-5 9H10l-5-9V19z" fill="' + W[w][2] + '" stroke="#0e2230" stroke-width="3" stroke-linejoin="round"/><path d="M10 10h40l4 8H6zM6 72h48l-4 8H10z" fill="#e6edf0" stroke="#0e2230" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 24v42" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="45" r="17" fill="#fffdf6"/><text x="31" y="53" text-anchor="middle" font-size="22">' + W[w][1] + "</text></svg>";
let busy = false, last = ""; const mood = () => Number($("[name=m]:checked").value);
W.forEach((w, i) => { const b = el("button", { type: "button", class: "can", onclick: () => drop(i, b) }, w[0]); b.insertAdjacentHTML("afterbegin", can(i)); $("#glass").append(b); });
function drop(w, b) { if (busy) return; busy = true; const m = mood(); let k = Math.random() < .5 ? 0 : 1; if (last === "" + w + m + k || (got.has("" + w + m + k) && !got.has("" + w + m + (1 - k)))) k = 1 - k; last = "" + w + m + k;
  b.classList.add("go"); setTimeout(() => { $("#tray").innerHTML = can(w); setTimeout(() => { b.classList.remove("go"); busy = false; got.add(last); store.set(KEY, [...got]); show(w, m, k); }, calm ? 0 : 420); }, calm ? 0 : 440); }
function show(w, m, k, from) {
  const name = el("input", { id: "to", maxlength: 10, autocomplete: "off", placeholder: "안 적어도 돼요" }), q = el("blockquote", { tabindex: -1 }, "“" + W[w][3][m][k] + "”");
  fill($("#out"), el("div", { class: "big-can", style: { background: W[w][2] } }, el("div", {}, el("div", { class: "em", "aria-hidden": "true", style: "padding:0" }, W[w][1]), el("strong", { style: "font:400 19px var(--font-play)" }, W[w][0] + " 맛"), q)),
    m === 0 || m === 3 ? el("p", { class: "help" }, "말 한마디로 안 되는 밤이라면 ", el("a", { href: "tel:109" }, "109"), "(자살예방 상담전화)나 ", el("a", { href: "tel:15770199" }, "1577-0199"), "(정신건강 위기상담전화)가 24시간 들어 줘요.") : null,
    from ? el("button", { type: "button", class: "btn main wide", onclick: () => { history.replaceState(null, "", location.pathname); shelf(); $("#lead").textContent = "이번엔 직접 뽑아 보세요."; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } }, "나도 하나 뽑기") : el("div", { class: "f" }, el("label", { for: "to" }, "받는 친구 이름"), name),
    from ? null : el("button", { type: "button", class: "btn main wide", onclick: () => { const n = name.value.trim(); share((n ? n + ", " : "") + W[w][1] + " " + W[w][0] + " 캔 하나 뽑아 왔어. 답장 안 해도 돼.", location.origin + location.pathname + "#c=" + w + m + k + (n ? "." + encodeURIComponent(n) : "")); } }, "이 캔 친구에게 보내기"), from ? null : count());
  q.focus({ preventScroll: true }); if (innerWidth < 820) $("#out").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
}
const count = () => { const box = el("div", {}, el("strong", {}, "모은 한마디 " + got.size + " / 96")), s = el("div", { class: "shelf" }); W.forEach((w, i) => { const n = [...got].filter((x) => x[0] === String(i)).length, d = el("div", { class: n ? "" : "n", "aria-label": w[0] + " " + n + "마디" }); d.innerHTML = can(i); d.append(el("b", {}, n + "/12")); s.append(d); }); box.append(s); return box; };
const shelf = () => fill($("#out"), count());
const h = location.hash.match(/^#c=([0-7])([0-5])([01])(?:\\.(.{1,90}))?$/); if (h) { let n = ""; try { n = decodeURIComponent(h[4] || "").slice(0, 10); } catch {} $("#lead").textContent = (n ? n + "님, " : "") + "친구가 " + W[h[1]][0] + " 캔을 하나 뽑아 보냈어요."; $("#tray").innerHTML = can(Number(h[1])); fill($("#out"), el("button", { type: "button", class: "btn main wide huge", onclick: () => show(Number(h[1]), Number(h[2]), Number(h[3]), true) }, "캔 따기")); if (innerWidth < 820) { $("#out").style.minHeight = "0"; $(".cols").prepend($("#out")); } } else shelf(); addEventListener("hashchange", () => location.reload());
</script>` }));
