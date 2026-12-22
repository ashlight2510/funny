// 몸으로 말해요 / 스피드 퀴즈. node scripts/apps/charade-word.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const D = {
  animal: ["🐧", "동물", "펭귄 코끼리 캥거루 나무늘보 고릴라 플라밍고 해파리 다람쥐 악어 거북이 기린 문어 닭 낙타 박쥐 두더지 꽃게 공작 하마 토끼 뱀 사마귀 고슴도치 오리 표범 물개 부엉이 달팽이 염소 상어"],
  act: ["🏃", "행동", "양치하기|버스 놓치기|라면 끓이기|셀카 찍기|모기 잡기|머리 감기|줄다리기|낚시하기|김장하기|창문 닦기|이불 개기|자전거 타기|눈싸움하기|뜨거운 음식 먹기|몰래 과자 먹기|엘리베이터 기다리기|택배 뜯기|매운 거 먹기|세배하기|지갑 찾기|비 맞고 뛰기|풍선 불기|짐 옮기기|외줄 타기|졸면서 회의하기|신발 끈 묶기|바퀴벌레 보고 놀라기|아기 재우기|주차하기|거울 보고 춤추기"],
  job: ["👩‍🍳", "직업", "소방관 요리사 치과의사 지휘자 마술사 경찰관 우체부 농부 사진작가 미용사 심판 택시기사 어부 화가 선생님 승무원 배달원 축구선수 수의사 가수 건축가 간호사 발레리나 탐정 해녀 목수 아나운서 우주비행사 제빵사 경비원"],
  food: ["🍜", "음식", "떡볶이 삼겹살 냉면 김밥 팥빙수 붕어빵 스파게티 치킨 삼계탕 초밥 핫도그 솜사탕 옥수수 부침개 짜장면 햄버거 군고구마 쌈밥 피자 회오리감자 수박 어묵 탕후루 컵라면 비빔밥 호떡 대게 계란말이 번데기 아이스크림"],
  sport: ["🏸", "운동·놀이", "배드민턴 양궁 씨름 볼링 스키 탁구 수영 줄넘기 컬링 팔씨름 제기차기 태권도 골프 역도 펜싱 농구 윷놀이 스케이트보드 높이뛰기 훌라후프 야구 암벽등반 봅슬레이 술래잡기 딱지치기 요가 서핑 배구 철봉 썰매"],
  thing: ["☂️", "물건", "우산 선풍기 청소기 세탁기 가위 망원경 냉장고 기타 마이크 계산기 줄자 헬멧 전기장판 칫솔 리모컨 북 다리미 사다리 노트북 풍선 손전등 체중계 안경 저금통 열쇠 텐트 도장 알람시계 고무장갑 돋보기"],
  saying: ["📜", "속담", "가는 말이 고와야 오는 말이 곱다|원숭이도 나무에서 떨어진다|소 잃고 외양간 고친다|낮말은 새가 듣고 밤말은 쥐가 듣는다|고래 싸움에 새우 등 터진다|티끌 모아 태산|벼 이삭은 익을수록 고개를 숙인다|돌다리도 두들겨 보고 건너라|바늘 도둑이 소도둑 된다|발 없는 말이 천 리 간다|등잔 밑이 어둡다|하늘의 별 따기|우물 안 개구리|누워서 떡 먹기|백지장도 맞들면 낫다|호랑이도 제 말 하면 온다|닭 쫓던 개 지붕 쳐다본다|꿩 먹고 알 먹기|세 살 버릇 여든까지 간다|미꾸라지 한 마리가 온 웅덩이를 흐린다|수박 겉 핥기|그림의 떡|병 주고 약 준다|열 번 찍어 안 넘어가는 나무 없다|달면 삼키고 쓰면 뱉는다"],
  feel: ["😵", "상황·감정", "첫 출근 날|시험 끝난 순간|배터리 1퍼센트|월급날|월요일 아침|생일 깜짝파티|엘리베이터에 갇힘|복권 당첨|소개팅 어색함|화장실이 급함|길에서 넘어짐|주사 맞기 직전|치킨이 도착함|비밀번호를 까먹음|영화가 너무 무서움|친구에게 삐짐|갑자기 추움|방금 잠에서 깸|거짓말 들킴|버스에서 졸다 지나침|칭찬받고 쑥스러움|너무 배부름|노래방 마지막 1분|줄이 너무 김|선물이 마음에 안 듦"],
};
const cats = Object.entries(D).map(([id, [icon, name, s]]) => ({ id, icon, name, w: s.includes("|") ? s.split("|") : s.split(" ") }));
const total = cats.reduce((a, c) => a + c.w.length, 0);
const faq = [
  ["휴대폰을 기울여도 반응이 없어요.", "시작할 때 뜨는 동작 센서 허용을 눌러 주세요. 거절했거나 컴퓨터라면 화면의 맞힘과 통과 버튼을 쓰면 돼요. 방향키 위아래로도 돼요."],
  ["같은 문제가 또 나오나요?", "한 주제를 다 쓰기 전까지는 같은 문제가 나오지 않아요. 새로 고침 하면 다시 섞여요."],
  ["몇 명이 하면 좋아요?", "네 명이 두 팀으로 나누면 딱 좋아요. 한 명이 이마에 휴대폰을 대고 나머지가 몸이나 말로 설명해요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}#cats label{position:relative;display:block}#cats input{position:absolute;opacity:0;inset:0;width:100%;height:100%;cursor:pointer;margin:0}#cats span{display:flex;align-items:center;gap:10px;min-height:68px;padding:8px 14px;border:2px solid var(--ink);border-radius:12px;background:var(--paper);font:400 19px var(--font-play)}#cats i{font-style:normal;font-size:28px}#cats input:checked+span{background:var(--ink);color:var(--paper)}#cats input:focus-visible+span{outline:3px solid var(--sun);outline-offset:2px}
.k #play{place-items:stretch;padding:0;background:#2aa9e0;grid-template-rows:auto 1fr auto;transition:background .12s}.k #play.y{background:#16b892}.k #play.n{background:#ff8f7d}.bar2{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;font:800 26px var(--font-latin)}.bar2 button{min-height:44px;border:2px solid var(--ink);background:none;border-radius:9px;padding:2px 14px;font:400 16px var(--font-play);color:var(--ink);cursor:pointer}#word{display:grid;place-items:center;padding:0 18px;font:400 clamp(46px,14vmin,130px)/1.18 var(--font-display);word-break:keep-all;text-wrap:balance}#word.long{font-size:clamp(34px,9vmin,84px)}.two2{display:grid;grid-template-columns:1fr 1fr}.two2 button{min-height:104px;border:0;border-top:2px solid var(--ink);font:400 26px var(--font-play);color:var(--ink);cursor:pointer;background:#ffd474}.two2 button+button{background:#8fdcc4;border-left:2px solid var(--ink)}
#log{list-style:none;margin:0;padding:0;columns:2 150px}#log li{padding:5px 0;break-inside:avoid}#log .n{color:#6b6252;text-decoration:line-through}#sc{display:flex;gap:10px;flex-wrap:wrap}#sc p{flex:1;min-width:120px;margin:0;padding:12px 16px;border:2px solid var(--ink);border-radius:12px;font:400 18px var(--font-play)}#sc b{display:block;font:800 34px var(--font-latin)}#sc .cur{background:var(--sun)}
</style>`;
const body = `<div class="head"><div><h1>몸으로 말해요</h1><p>이마에 휴대폰을 대고, 친구들이 설명하면 맞혀요.</p></div><button type="button" id="mute"></button></div>
<div id="done" class="stack" hidden style="margin-bottom:26px"><div class="dark"><p style="margin:0" id="dt"></p><p class="big" id="dn" style="margin:0"></p></div><ul id="log"></ul></div>
<div class="stack"><div id="sc" aria-label="점수"></div><div id="cats" role="radiogroup" aria-label="주제">${cats.map((c, i) => `<label><input type="radio" name="c" value="${c.id}"${i ? "" : " checked"}><span><i aria-hidden="true">${c.icon}</i>${c.name}</span></label>`).join("")}</div>
<fieldset class="f"><legend>시간</legend><div class="seg">${[60, 90, 120].map((s) => `<label><input type="radio" name="s" value="${s}"${s === 60 ? " checked" : ""}><span>${s}초</span></label>`).join("")}</div></fieldset>
<button type="button" id="go" class="btn main huge wide"></button><button type="button" id="reset" class="btn wide">점수 지우기</button></div>
${AD}
<section class="prose"><h2>하는 방법</h2><p>주제를 고르고 시작을 누른 뒤 휴대폰을 가로로 이마에 대세요. 화면은 친구들을 향해야 해요. 맞혔으면 고개를 숙이듯 휴대폰을 아래로, 모르겠으면 위로 젖히세요.</p><p>몸으로만 설명하면 '몸으로 말해요', 말로 설명하면 '스피드 퀴즈'가 돼요. 문제는 모두 ${total}개예요.</p></section>
${nextList([["team-split", "🧢 팀 나누기", "이름만 넣으면 두 팀으로"], ["timer-bomb", "💣 3D 폭탄 돌리기", "터지기 전에 단어를 말해요"], ["mafia-role", "🌙 마피아 사회자", "사회자 없이 다 같이 놀아요"]])}
${faqList(faq)}
<div id="play" class="full" hidden><div class="bar2"><span id="clock"></span><button type="button" id="stop">그만하기</button></div><div id="word" aria-live="polite"></div><div class="two2"><button type="button" id="no">통과</button><button type="button" id="ok">맞힘!</button></div></div>`;
const js = `<script type="module">
import { $, $$, el, store } from "/assets/kit/kit.js"; import { shuffle, beep, win, buzz, muteBtn } from "${ver("/assets/party/party.js")}";
const CATS = ${JSON.stringify(cats)}; const bags = {}; let team = 0, score = [0, 0], on = false, log = [], cur = "", armed = false, lock = 0, timer, wake; muteBtn("#mute");
const paint = () => { $("#sc").replaceChildren(...["빨간 팀", "파란 팀"].map((n, i) => el("p", { class: i === team ? "cur" : "" }, n, el("b", {}, String(score[i]))))); $("#go").textContent = ["빨간 팀", "파란 팀"][team] + " 시작"; }; paint(); $("#reset").onclick = () => { score = [0, 0]; team = 0; $("#done").hidden = true; paint(); };
const deal = () => { const id = $("input[name=c]:checked").value; if (!bags[id]?.length) bags[id] = shuffle(CATS.find((c) => c.id === id).w); cur = bags[id].pop(); show(cur); }, show = (t) => { const w = $("#word"); w.textContent = t; w.classList.toggle("long", t.length > 7); };
function mark(ok) { if (!on || performance.now() < lock) return; lock = performance.now() + 550; log.push([cur, ok]); const p = $("#play"); p.classList.add(ok ? "y" : "n"); ok ? (beep(880, .12), beep(1175, .16, .12, .1)) : beep(260, .18); setTimeout(() => { p.classList.remove("y", "n"); if (on) deal(); }, 420); }
/* 세워 들었을 때 화면이 앞을 보면 중립. 아래로 숙이면 맞힘, 위로 젖히면 통과. z축 중력으로 판단해 가로세로 방향과 상관없다. */
function tilt(e) { const g = e.accelerationIncludingGravity; if (!on || !g || g.z == null) return; const sign = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? -1 : 1, z = g.z * sign; if (Math.abs(z) < 4) armed = true; else if (armed && Math.abs(z) > 7.2) { armed = false; mark(z < 0); } }
async function start() {
  try { if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); } catch {} try { wake = await navigator.wakeLock?.request("screen"); } catch {}
  log = []; armed = false; $("#play").hidden = false; document.body.style.overflow = "hidden"; for (const t of ["이마에 대세요", "3", "2", "1"]) { if ($("#play").hidden) return; show(t); $("#clock").textContent = ""; beep(440, .1); await new Promise((r) => setTimeout(r, t.length > 1 ? 1500 : 800)); } if ($("#play").hidden) return;
  on = true; deal(); const end = performance.now() + $("input[name=s]:checked").value * 1000; let last = 99; timer = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); if (s !== last) { last = s; $("#clock").textContent = s + "초"; if (s <= 5 && s > 0) beep(600, .08); } if (s <= 0) finish(true); }, 100);
}
function finish(count) { clearInterval(timer); on = false; $("#play").hidden = true; $("#play").classList.remove("y", "n"); document.body.style.overflow = ""; wake?.release?.(); if (!count) return; buzz(); if (cur && log[log.length - 1]?.[0] !== cur) log.push([cur, false]); const n = log.filter((x) => x[1]).length; score[team] += n; $("#dt").textContent = ["빨간 팀", "파란 팀"][team] + "이 맞힌 문제"; $("#dn").textContent = n + "개"; $("#log").replaceChildren(...log.map(([w, ok]) => el("li", { class: ok ? "" : "n" }, (ok ? "⭕ " : "") + w))); $("#done").hidden = false; team = 1 - team; paint(); scrollTo(0, 0); }
window.__ch = { finish, tilt, get log() { return log; } };
$("#go").onclick = start; $("#ok").onclick = () => mark(true); $("#no").onclick = () => mark(false); $("#stop").onclick = () => finish(on); addEventListener("devicemotion", tilt); addEventListener("keydown", (e) => { if (!on) return; if (e.key === "ArrowDown") { e.preventDefault(); mark(true); } if (e.key === "ArrowUp") { e.preventDefault(); mark(false); } if (e.key === "Escape") finish(true); });
</script>`;
write("charade-word", page({ slug: "charade-word", name: "몸으로 말해요", cat: "GameApplication", title: `몸으로 말해요 제시어 ${total}개 | 스피드 퀴즈 게임`, desc: `휴대폰을 이마에 대고 하는 무료 몸으로 말해요·스피드 퀴즈입니다. 동물, 행동, 직업, 음식, 속담 등 제시어 ${total}개가 나오고, 기울이면 맞힘과 통과가 자동으로 기록돼요.`, faq, head: css, body, script: js }));
console.log("built charade-word", total);
