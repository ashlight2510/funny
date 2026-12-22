// 속뜻 양파: 들은 말을 한 겹씩 벗겨 보고, 세기를 골라 대답을 가져간다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { redirects, HOLD } from "./testb-common.mjs";
export const CATS = { visit: "방문·연락", home: "살림", child: "아이", money: "돈·일", feast: "명절", parent: "부모가 들은 말" };
// [분류, 들은 말, 걱정이라면, 서운함이라면, 한가운데 부탁, 부드럽게, 보통, 단단하게, 배우자에게, 찾는 말]
export const S = [
  ["visit", "요즘은 집에 통 안 오네.", "둘 다 무리하는 건 아닌지 궁금하다", "나만 기다리는 것 같아 허전하다", "언제 볼지 날짜를 알고 싶어요", "보고 싶으셨죠. 이번 달엔 셋째 주에 갈게요.", "평일은 어려워서 한 달에 한 번으로 잡으려고 해요. 날짜는 미리 말씀드릴게요.", "갑자기 가는 건 어려워요. 갈 수 있는 날을 저희가 먼저 알려 드릴게요.", "이번 달에 언제 갈지 오늘 정해서 당신이 직접 말씀드려 줘.", "집 안오 안와 자주 언제오 언제와 놀러 김장"],
  ["visit", "전화 한 통이 그렇게 어렵니?", "무슨 일 있는 건 아닌가 걱정했다", "잊힌 것 같아 속상하다", "가끔 먼저 연락해 줬으면 해요", "걱정하셨구나, 죄송해요. 주말에 한 번씩 전화드릴게요.", "제가 전화는 잘 못 해도 사진은 자주 보낼게요.", "연락은 각자 부모님께 각자 하기로 했어요. 급한 일은 바로 받을게요.", "당신 부모님께는 당신이 일주일에 한 번 전화해 줘. 나도 우리 집에 할게.", "전화 연락 톡 답장"],
  ["visit", "비밀번호 좀 알려 다오. 반찬만 넣고 가마.", "바쁜데 밥은 챙겨 주고 싶다", "문밖 사람처럼 느껴진다", "도와줄 자리가 있었으면 해요", "마음만으로도 든든해요. 오시기 전에 전화 주시면 맞이할게요.", "비밀번호는 둘만 알기로 했어요. 제가 받으러 갈게요.", "집에 아무도 없을 때 들어오시는 건 불편해요. 꼭 저희가 있을 때 와 주세요.", "비밀번호는 우리 둘만 쓰기로 한 거, 당신이 말해 줬으면 좋겠어.", "비밀번호 번호 반찬 들어 문"],
  ["home", "밥은 해 먹고 사니?", "끼니를 거를까 걱정된다", "내 자식을 덜 챙기는 것 같아 보인다", "잘 지낸다는 말을 듣고 싶어요", "그럼요, 어제는 둘이 찌개 끓였어요.", "둘이 번갈아 하고 바쁜 날은 사 먹어요. 잘 먹고 있어요.", "식사는 저희 둘이 알아서 해요. 저한테만 물어보시면 조금 속상해요.", "밥 얘기 나오면 당신이 “내가 한다”고 먼저 말해 줘.", "밥 끼니 반찬 요리 먹고"],
  ["home", "집이 이게 뭐니, 내가 좀 치워 주랴?", "힘들어 보여 거들고 싶다", "내가 살던 방식과 달라 낯설다", "쓸모 있는 사람이고 싶어요", "부끄럽네요. 치우는 건 저희가 할 테니 앉아서 차 드세요.", "저희한테는 이 정도가 편해요. 도움이 필요하면 말씀드릴게요.", "저희 물건은 저희가 정리할게요. 손대지 말아 주세요.", "부모님이 치우려고 하시면 당신이 일어나서 말려 줘.", "치우 청소 지저분 정리 더럽 집이꼴"],
  ["home", "요즘 애들은 참 편하게 살아.", "나 때보다 나아져 다행이다", "내 고생을 알아줬으면 한다", "고생했다는 말을 듣고 싶어요", "그 시절에 그걸 다 하셨다니 대단하세요.", "편해진 것도 있고 새로 힘든 것도 있더라고요.", "편하다는 말씀은 조금 서운해요. 저희도 나름대로 애쓰고 있어요.", "그런 말 들으면 기운이 빠져. 그때 옆에서 “우리도 바빠”라고 해 줘.", "요즘 편하 애들 우리때 옛날"],
  ["child", "애를 그렇게 키우면 버릇 나빠진다.", "손주가 잘 크길 바란다", "내 경험을 안 물어봐 섭섭하다", "나도 돕고 싶어요", "걱정해 주셔서 감사해요. 어떻게 하셨는지도 들려주세요.", "저희가 정한 방식이 있어서 당분간 이렇게 해 볼게요.", "아이 앞에서는 저희 말을 따라 주세요. 의견은 따로 들을게요.", "아이 훈육 얘기는 당신이 정리해 줘. 우리 기준은 이거라고.", "버릇 키우 애 육아 아이 손주 훈육"],
  ["child", "둘째는 언제 가질 거니?", "나중에 외롭지 않을까 생각한다", "소식이 없어 답답하다", "우리 가족의 앞날이 궁금해요", "소식 생기면 제일 먼저 말씀드릴게요.", "그건 저희 둘이 정할게요. 정해지면 말씀드릴게요.", "그 질문은 받을 때마다 힘들어요. 이제 묻지 말아 주세요.", "아이 계획 질문은 당신이 막아 줘. 내가 대답하면 길어져.", "둘째 아기 임신 손주 언제 가질 애는"],
  ["child", "애 엄마가 일을 좀 줄이면 안 되니?", "아이도 너도 지칠까 걱정된다", "내 방식의 엄마 역할을 기대했다", "아이가 잘 지내는지 알고 싶어요", "걱정 감사해요. 아이는 잘 지내고 있어요.", "일은 저희 둘 다 계속하려고 해요. 아이 보는 시간은 나누고 있어요.", "일을 줄이는 이야기는 저한테만 하실 일이 아니에요. 저희가 정할게요.", "이 얘기는 당신이 “둘이 같이 키운다”고 답해 줘.", "엄마 일 줄이 그만두 직장 회사"],
  ["money", "그 돈이면 차라리 저축을 하지.", "형편이 흔들릴까 걱정된다", "우리가 보탠 돈이 떠오른다", "알뜰히 산다는 믿음이 필요해요", "저축도 하고 있어요. 이번엔 오래 벼르던 거예요.", "쓸 돈과 모을 돈을 나눠 두고 있어요. 걱정 안 하셔도 돼요.", "돈 쓰는 건 저희가 정할게요. 살림 이야기는 여기까지 할게요.", "돈 얘기는 밖에 자세히 말하지 말자. 먼저 우리끼리 정하자.", "돈 저축 비싸 샀 차 여행 쓰"],
  ["money", "우리가 이만큼 해 줬는데.", "노력한 걸 잊지 않았으면 한다", "고맙다는 말이 부족했다", "고마움을 확인하고 싶어요", "덕분에 정말 큰 힘이 됐어요. 늘 감사하게 생각해요.", "도와주신 건 감사해요. 이 일은 따로 이야기했으면 해요.", "도와주신 것과 이 결정은 별개예요. 부담이 되는 도움이라면 다음부터는 받지 않을게요.", "도움 받기 전에 조건이 있는지 우리 둘이 먼저 확인하자.", "해줬 도와 보태 지원 집값"],
  ["money", "그렇게 바쁘면 결혼은 왜 했니?", "너희 사이가 멀어질까 불안하다", "가족이 뒤로 밀린 것 같다", "가족에게도 시간을 내 줬으면 해요", "요즘 정신이 없었죠. 다음 주말은 비워 둘게요.", "바쁜 시기예요. 둘이서는 잘 지내고 있으니 걱정 마세요.", "그 말씀은 상처가 돼요. 그렇게 말하지 말아 주세요.", "이 말은 정말 아팠어. 다음에 또 나오면 그 자리에서 멈춰 줘.", "바쁘 결혼 왜 했"],
  ["feast", "명절인데 하루 더 있다 가지.", "더 오래 보고 싶다", "저쪽 집에는 빨리 가는 것 같다", "같이 있는 시간이 아쉬워요", "저희도 아쉬워요. 다음 달에 한 번 더 올게요.", "양쪽 집 시간을 똑같이 나누기로 했어요. 내일 아침에 출발할게요.", "출발 시간은 이미 정했어요. 바꾸지 않을게요.", "출발은 몇 시, 이렇게 가기 전에 정하고 당신이 먼저 일어나 줘.", "명절 설 추석 하루 더 자고 친정 처가"],
  ["feast", "전은 네가 부치고, 너는 좀 쉬어라.", "하던 대로 역할을 나눴다", "손이 부족해 마음이 급하다", "일손을 누가 채워 줬으면 해요", "같이 하면 금방 끝나요. 여보, 이리 와요.", "저 혼자 하기엔 많아요. 다 같이 나눠서 해요.", "이번부터 음식은 줄이거나 사 와요. 한 사람이 다 하는 건 그만할게요.", "말 나오기 전에 당신이 먼저 부엌으로 와 줘.", "전 음식 부엌 설거지 제사 차례 며느리"],
  ["feast", "사위는 백년손님이라는데 얼굴 보기 힘드네.", "사위와 친해지고 싶다", "대접한 만큼 정이 안 와 서운하다", "먼저 다가와 줬으면 해요", "제가 연락이 뜸했죠. 다음 주에 저녁 모실게요.", "일이 몰려서 그랬어요. 다음 달 첫 주말에 들를게요.", "자주는 어려워요. 올 때 제대로 시간을 내서 올게요.", "나도 노력할게. 대신 갈 날짜는 우리 둘이 먼저 정하자.", "사위 장모 장인 손님 처가"],
  ["parent", "저희가 알아서 할게요.", "걱정 끼치고 싶지 않다", "간섭으로 느껴져 지쳤다", "믿고 지켜봐 주셨으면 해요", "그래, 너희가 잘하겠지. 필요하면 불러라.", "알겠다. 다만 결과만 나중에 알려 주면 좋겠다.", "알겠다. 그 대신 도움이 필요할 때도 미리 말해 다오.", "아이들이 정한 대로 두자. 우리가 먼저 물어보지 않기로 해요.", "알아서 저희가 할게요 간섭"],
  ["parent", "이번 명절엔 못 갈 것 같아요.", "정말로 지쳐 있다", "갈 때마다 마음이 무거웠다", "쉬어도 미움받지 않는다는 말이 필요해요", "그래, 푹 쉬어라. 편할 때 보자.", "아쉽지만 알겠다. 다음 달에 밥 한 끼 하자.", "못 오는 건 괜찮은데 일주일 전에는 알려 다오.", "섭섭해도 이유를 캐묻지는 말아요. 다음 약속만 잡읍시다.", "못갈 못가 바빠서"],
  ["parent", "반찬은 이제 안 보내 주셔도 돼요.", "냉장고가 꽉 차 버리게 되어 미안하다", "해 먹는 방식까지 정해지는 게 답답하다", "마음은 받고 양은 줄이고 싶어요", "그래, 먹고 싶은 거 있으면 그때 말해라.", "알겠다. 그럼 한 달에 한 번만, 조금씩 보내마.", "알겠다. 앞으로는 먼저 물어보고 보내마.", "안 받는다고 마음을 안 받는 건 아니에요. 물어보고 보냅시다.", "반찬 김치 보내 택배 음식"],
];
export function match(t, S) { const n = (x) => x.replace(/\s/g, ""), q = n(t); let b = -1, bs = 0; S.forEach((s, i) => { let k = 0; for (const w of s[9].split(" ")) if ((w.length > 1 || "밥톡돈애".includes(w)) && w && q.includes(w)) k += w.length; if (q && n(s[1]).includes(q) && q.length > 3) k += 9; if (k > bs) { bs = k; b = i; } }); return b; }
const faq = [
  ["속뜻이 정말 맞나요?", "알 수 없어요. 같은 말도 사람과 사이에 따라 뜻이 달라서 가능한 속마음을 두 갈래로 적어 두었습니다. 그럴듯한 쪽을 고르기보다 “그럴 수도 있겠다” 정도로 쓰세요."],
  ["직접 적은 말은 어디로 가나요?", "아무 데도 보내지 않고 저장하지도 않아요. 낱말을 보고 준비된 상황 가운데 가장 비슷한 것을 찾아 줍니다."],
  ["말로 풀 수 없는 상황이에요", "폭언이나 협박, 폭력이 있다면 좋은 대답을 고르는 일보다 안전이 먼저예요. 여성긴급전화 1366은 24시간 상담을 받고, 위험한 순간에는 112에 신고하세요."],
];
write("inlaw", page({
  slug: "inlaw", image: "/tools/inlaw/og.jpg", name: "속뜻 양파", title: "고부 번역기: 시댁, 처가에서 들은 말 속뜻과 대답 고르기", desc: "“집에 통 안 오네” 같은 말, 뭐라고 답할지 막막할 때 양파를 한 겹씩 벗겨 속뜻을 살펴보세요. 부드럽게부터 단단하게까지 세 가지 대답과 배우자에게 부탁할 말을 바로 복사할 수 있어요.", cat: "LifestyleApplication", faq,
  head: `<style>
.il h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.il .lede{margin-bottom:12px}
.il .scene{background:#cfe8c8;border-radius:14px;padding:14px 14px 16px;text-align:center}.il .said{background:var(--paper-2);border:2px solid var(--ink);border-radius:16px;padding:12px 16px;font:400 20px/1.4 var(--font-play);position:relative;margin:0 auto 14px;max-width:440px;min-height:58px}.il .said::after{content:"";position:absolute;left:50%;bottom:-10px;width:16px;height:16px;margin-left:-8px;background:var(--paper-2);border:solid var(--ink);border-width:0 2px 2px 0;transform:rotate(45deg)}
.il .onion{display:block;border:0;background:none;padding:0;margin:0 auto;width:min(100%,250px);cursor:pointer;touch-action:manipulation}.il .onion svg{display:block;width:100%;overflow:visible}.il .onion:focus-visible{outline:4px solid var(--sun);border-radius:20px}.il .peel{animation:il-p .55s both}@keyframes il-p{to{opacity:0;transform:translate(70px,-40px) rotate(38deg)}}.il .onion g{transform-box:fill-box;transform-origin:center}
.il .lay{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px;text-align:left}.il .lay li{background:var(--paper-2);border-radius:10px;padding:9px 14px;animation:il-in .35s}.il .lay b{display:block;font:400 15px var(--font-play);color:#2d6540}.il .lay .core{background:var(--ink);color:var(--paper)}.il .lay .core b{color:var(--sun)}@keyframes il-in{from{transform:translateY(-8px);opacity:0}}
.il .reply{background:var(--sun);border-radius:14px;padding:18px 20px;font:400 21px/1.45 var(--font-play);min-height:122px;display:grid;align-items:center}
.il .pick{display:grid;gap:8px;max-height:392px;overflow:auto;padding:2px}.il .pick .btn{justify-content:flex-start;text-align:left;font-size:16px}.il .pick .on{background:var(--sun)}
.il .half{border-left:6px solid var(--coral);padding:4px 0 4px 14px}.il .safe{padding:14px 16px;border-radius:12px;background:#ffe3dd}.il .safe a{color:#8f1f10;font-weight:700}
</style>`,
  body: `<div class="il"><h1>속뜻 양파</h1><p class="lede">시댁이나 처가에서 들은 말, 한 겹씩 벗겨 봐요.</p>
<div class="cols"><div class="stack"><div class="scene"><p class="said" id="said"></p><button type="button" class="onion" id="onion"></button><button type="button" class="btn main" id="peel" style="margin-top:10px;min-width:220px"></button><ol class="lay" id="lay" aria-live="polite"></ol></div><div id="ans" class="stack" hidden></div></div>
<div class="stack"><div class="f"><label for="q">들은 말 직접 적기</label><input id="q" maxlength="80" autocomplete="off" placeholder="예: 김장할 때 안 오니?"><small id="qm">적으면 가장 비슷한 상황을 찾아 줘요. 저장하지 않아요.</small></div><div id="safe" class="safe" hidden>위협이나 폭력이 있었다면 대답을 고민하지 않아도 돼요. 여성긴급전화 <a href="tel:1366">1366</a>(24시간), 위험한 순간에는 <a href="tel:112">112</a>.</div><fieldset><legend class="lab">상황에서 고르기</legend><div class="seg" id="cats">${Object.entries(CATS).map(([k, n], i) => `<label><input type="radio" name="c" value="${k}"${i ? "" : " checked"}><span>${n}</span></label>`).join("")}</div></fieldset><div class="pick" id="pick"></div></div></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["human", "🃏 나를 지치게 하는 사람", "회사와 친구 사이에서 쓸 말도 찾아보세요"], ["need", "🥫 한마디 자판기", "기 빨린 날, 내 편의 말을 하나 뽑아요"], ["fight-style", "🥚 싸움 유형 테스트", "배우자와 같이 해 보면 더 재밌어요"]])}
<section class="prose"><h2>대답하기 전에 3초</h2><p>말이 날카롭게 들릴 때 바로 답하면 말투에 답하게 돼요. “아, 그러셨어요?” 한마디로 3초를 벌고, 그다음에 내용에만 답해 보세요. 약속할 수 있는 것은 날짜까지 말하고, 못 하는 것은 이유를 길게 대지 않는 편이 덜 흔들립니다.</p><h2 style="margin-top:28px">각자 부모님께는 각자 말하기</h2><p>같은 내용도 자식이 하면 의견이고 배우자가 하면 불만으로 들릴 때가 많아요. 그래서 상황마다 배우자에게 넘길 말을 함께 적어 두었습니다. 부탁할 때는 “당신 엄마는 왜 그래”보다 “그때 이렇게 말해 줘”가 잘 통해요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, $$, el, share, copy, calm } from "${ver("/assets/kit/kit.js")}";
const S = ${JSON.stringify(S)}, SKIN = ["#c9803b", "#e9b06a", "#f3d9a4", "#e4efc0", "#fffdf0"];
${match}
${HOLD}
hold($(".il"));
let cur = 0, n = 0, tone = 0, own = "";
function onion() { const shape = (k) => "M100 " + (24 + k * 12) + "C" + (100 + (92 - k * 17)) + " " + (62 + k * 8) + " " + (100 + (88 - k * 17)) + " " + (182 - k * 11) + " 100 " + (186 - k * 11) + "S" + (100 - (92 - k * 17)) + " " + (62 + k * 8) + " 100 " + (24 + k * 12) + "z";
  let o = '<svg viewBox="0 0 200 200" aria-hidden="true">'; o += '<path d="' + shape(n) + '" fill="' + SKIN[n] + '" stroke="#0e2230" stroke-width="5" stroke-linejoin="round"/>'; if (n < 2) o += '<path d="M100 ' + (28 + n * 12) + 'q-10-14-16-22M100 ' + (28 + n * 12) + 'q0-14 2-26M100 ' + (28 + n * 12) + 'q9-12 18-18" stroke="#0e2230" stroke-width="5" fill="none" stroke-linecap="round"/>';
  for (const d of [-1, 1]) o += '<path d="M100 ' + (34 + n * 12) + "C" + (100 + d * (48 - n * 9)) + " " + (70 + n * 7) + " " + (100 + d * (46 - n * 9)) + " " + (165 - n * 10) + " 100 " + (180 - n * 11) + '" fill="none" stroke="#0e2230" stroke-opacity=".28" stroke-width="3"/>';
  const sad = n < 3, y = 104 + n * 3; o += n === 4 ? '<path d="M84 ' + y + 'q6-7 12 0M104 ' + y + 'q6-7 12 0" stroke="#0e2230" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 ' + (y + 12) + 'q8 8 16 0" stroke="#0e2230" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<circle cx="84" cy="' + y + '" r="5" fill="#0e2230"/><circle cx="116" cy="' + y + '" r="5" fill="#0e2230"/><path d="M90 ' + (y + 18) + "q10 " + (sad ? -8 : 0) + ' 20 0" stroke="#0e2230" stroke-width="4" fill="none" stroke-linecap="round"/>' + (n ? '<path d="M' + 78 + " " + (y + 10) + 'c7 9 7 15 0 15s-7-6 0-15z" fill="#2aa9e0"/>' : "") + (n < 2 ? '<path d="M74 ' + (y - 15) + 'l16 6M126 ' + (y - 15) + 'l-16 6" stroke="#0e2230" stroke-width="4" stroke-linecap="round"/>' : "");
  return o + "</svg>"; }
function old(k) { const g = '<g class="peel"><path d="M100 24C192 62 188 182 100 186 150 150 150 70 100 24z" fill="' + SKIN[k] + '" stroke="#0e2230" stroke-width="4"/></g>'; const s = $("#onion svg"); if (!calm) s.insertAdjacentHTML("beforeend", g); }
const LAB = ["첫 번째 겹: 걱정이라면", "두 번째 겹: 서운함이라면", "세 번째 겹: 내 마음은", "한가운데: 바라는 것"], MINE = "듣는 내가 불편했다면 그 마음도 맞아요. 속뜻을 알아준다고 다 들어줘야 하는 건 아니에요.";
const txt = (k) => [S[cur][2], S[cur][3], MINE, S[cur][4]][k];
function draw() { $("#said").textContent = "“" + (own || S[cur][1]) + "”"; $("#onion").innerHTML = onion(); $("#onion").setAttribute("aria-label", n < 4 ? "양파 한 겹 벗기기" : "양파를 다 벗겼어요"); $("#peel").textContent = n < 4 ? (n ? "한 겹 더 벗기기" : "양파 벗기기") + " " + n + "/4" : "처음부터 다시"; if (!n) { fill($("#lay")); $("#ans").hidden = true; } }
function peel() { if (n >= 4) { n = 0; return draw(); } n++; draw(); old(n - 1); $("#lay").append(el("li", { class: n === 4 ? "core" : "" }, el("b", {}, LAB[n - 1]), txt(n - 1) + (/[.요]$/.test(txt(n - 1)) ? "" : "."))); if (n === 4) answer(); }
function answer() {
  const s = S[cur], rep = el("div", { class: "reply", "aria-live": "polite" }), put = () => { rep.textContent = "“" + s[5 + tone] + "”"; };
  fill($("#ans"), el("fieldset", {}, el("legend", { class: "lab" }, "어떻게 대답할까요?"), el("div", { class: "seg" }, ["부드럽게", "보통", "단단하게"].map((t, i) => el("label", {}, el("input", { type: "radio", name: "tone", value: i, checked: i === tone, onchange: () => { tone = i; put(); } }), el("span", {}, t))))), rep,
    el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => copy(s[5 + tone], "대답을 복사했어요.") }, "대답 복사"), el("button", { type: "button", class: "btn", onclick: () => share("들은 말: “" + (own || s[1]) + "”\\n양파를 까 보니: " + s[4].replace(/요$/, "요.") + "\\n내 대답: “" + s[5 + tone] + "”") }, "친구에게 보내기")),
    el("div", { class: "half" }, el("p", { style: "margin:0 0 8px" }, el("strong", {}, s[0] === "parent" ? "부부끼리 하는 말: " : "배우자에게: "), s[8]), el("button", { type: "button", class: "btn", onclick: () => copy(s[8], "부탁할 말을 복사했어요.") }, "이 말 복사"))); put(); $("#ans").hidden = false;
}
function list(c) { fill($("#pick"), ...S.map((s, i) => s[0] !== c ? null : el("button", { type: "button", class: "btn" + (i === cur && !own ? " on" : ""), onclick: () => { cur = i; n = 0; own = ""; $("#q").value = ""; $("#safe").hidden = true; draw(); list(c); $("#said").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); } }, s[1])).filter(Boolean)); }
$("#onion").onclick = $("#peel").onclick = peel; for (const r of $$("[name=c]")) r.onchange = () => list(r.value);
$("#q").addEventListener("input", (e) => { const v = e.target.value.trim(), bad = /때리|때렸|맞았|죽여|죽이|폭행|협박|욕을|던졌|감금|스토킹/.test(v), m = bad ? -1 : match(v, S); $("#safe").hidden = !bad; if (m < 0) { $("#qm").textContent = bad ? "이 말은 풀이하지 않을게요. 안전이 먼저예요." : v ? "아직 비슷한 상황을 못 찾았어요. 조금 더 적거나 아래에서 골라 보세요." : "적으면 가장 비슷한 상황을 찾아 줘요. 저장하지 않아요."; if (own) { own = ""; n = 0; draw(); } return; } cur = m; own = v; n = 0; $("#qm").textContent = "비슷한 상황: “" + S[m][1] + "”"; draw(); });
draw(); list("visit");
</script>` }));
redirects("inlaw", ["en.html"]);
