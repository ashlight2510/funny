// 추억 연표: 카드 8장을 연도 순서대로 끼워 넣고, 기억나는 카드의 해를 평균 내 '몇 년 감성'을 알려 준다.
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs"; import { HOLD } from "./testb-common.mjs";
const W = (t) => "https://ko.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
// [연도(소수=달), 이모지, 이름, 한 줄, 출처]  2026-12-22 확인
export const EV = [
  [1971.95, "🦐", "새우깡 출시", "그해 12월에 나왔어요. 손이 가기 시작한 지 오래됐네요.", W("새우깡")],
  [1974.6, "🚇", "서울 지하철 1호선 개통", "광복절에 서울역과 청량리 사이를 달리기 시작했어요.", W("수도권 전철 1호선")],
  [1982.2, "⚾", "프로야구 첫 시즌", "여섯 팀으로 시작했어요. MBC 청룡과 삼미 슈퍼스타즈가 있던 때예요.", W("KBO 리그")],
  [1983.3, "🦕", "만화 ‘아기공룡 둘리’ 연재 시작", "잡지 보물섬에서 4월에 시작해 10년 동안 이어졌어요.", W("아기공룡 둘리")],
  [1988.7, "🏅", "서울 올림픽", "9월 17일에 막을 올려 16일 동안 열렸어요.", W("1988년 하계 올림픽")],
  [1989.5, "🎡", "롯데월드 개장", "7월 12일에 문을 열었고, 그날 입장권은 4,500원이었어요.", W("롯데월드")],
  [1992.2, "🎤", "서태지와 아이들 데뷔", "‘난 알아요’가 그해 봄 텔레비전을 뒤집어 놓았어요.", W("난 알아요")],
  [1993.6, "🚀", "대전 엑스포", "8월부터 93일 동안 열렸어요. 꿈돌이를 만난 그곳이에요.", W("1993년 세계 박람회")],
  [1996.2, "🏫", "국민학교가 초등학교로", "이름이 바뀐 해예요. 어느 쪽을 졸업했나요?", W("초등학교")],
  [1996.9, "🥚", "다마고치 첫 출시", "일본에서 처음 나왔어요. 밥 안 주면 큰일 났죠.", W("다마고치")],
  [1997.4, "📧", "한메일 시작", "5월에 나온 무료 웹메일. 첫 이메일 주소가 뭐였나요?", W("다음")],
  [1998.3, "👾", "스타크래프트 국내 발매", "4월 9일에 나왔고, 동네마다 PC방이 늘어났어요.", W("스타크래프트")],
  [1998.8, "🌈", "꼬꼬마 텔레토비 국내 방영", "10월 12일 KBS 2TV에서 시작했어요. 보라돌이, 뚜비, 나나, 뽀!", W("꼬꼬마 텔레토비")],
  [1999.5, "🎭", "개그콘서트 첫 방송", "7월에 시험 방송, 9월에 정규 방송을 시작했어요.", W("개그콘서트")],
  [1999.7, "🏠", "싸이월드 회사 설립", "9월에 세워졌어요. 도토리는 조금 뒤 이야기예요.", W("싸이월드")],
  [2000.8, "🦖", "디지몬 어드벤처 국내 방영", "KBS 2TV에서 시작했어요. 여름 방학이 끝나지 않길 바랐죠.", W("디지몬 어드벤처")],
  [2002.4, "⚽", "한일 월드컵", "5월 31일에 시작해 한 달 동안 온 동네가 빨갰어요.", W("2002년 FIFA 월드컵")],
  [2002.8, "🙋", "네이버 지식iN 시작", "10월에 문을 열었어요. 내공을 걸던 시절이에요.", W("지식iN")],
  [2003.3, "🍁", "메이플스토리 정식 서비스", "4월 29일에 시작했어요. 달팽이부터 잡던 그 게임이에요.", W("메이플스토리")],
  [2004.3, "🚄", "KTX 개통", "만우절인 4월 1일에 정말로 개통했어요.", W("한국고속철도")],
  [2004.6, "🏎️", "카트라이더 정식 서비스", "8월 18일에 정식으로 시작했어요. 드리프트는 손가락이 기억하죠.", W("크레이지레이싱 카트라이더")],
  [2005.3, "🐮", "무한도전 첫 방송", "4월 23일에 ‘무모한 도전’으로 시작했어요. 2018년까지 이어졌어요.", W("무한도전")],
  [2007.7, "💃", "원더걸스 ‘Tell Me’", "회사에서도 학교에서도 다들 텔미 춤을 췄어요.", W("Tell Me (원더걸스의 노래)")],
  [2009.5, "💛", "오만원권 첫 발행", "6월 23일에 나왔어요. 세뱃돈 봉투가 얇아진 해예요.", W("50000원 지폐")],
  [2009.9, "📱", "아이폰 국내 출시", "11월 28일에 아이폰 3GS가 나왔어요. 전날부터 줄을 섰대요.", "https://newstomato.com/ReadNews.aspx?no=69928"],
  [2010.2, "💬", "카카오톡 출시", "3월 18일 아이폰용으로 먼저 나왔어요. 문자 요금을 아끼려고 깔았죠.", W("카카오톡")],
  [2010.45, "🛵", "배달의민족 앱 출시", "6월에 아이폰용이 나왔어요. 그 전엔 냉장고에 전단지가 있었어요.", W("배달의민족")],
  [2012.53, "🕶️", "싸이 ‘강남스타일’", "7월 15일에 나와 전 세계가 말춤을 췄어요.", W("강남스타일")],
  [2012.58, "🐰", "애니팡 출시", "7월 30일에 나왔어요. 새벽에도 하트가 날아왔죠.", W("애니팡")],
  [2014.0, "🏷️", "도로명주소 전면 시행", "1월 1일부터예요. 아직도 동 이름이 먼저 나온다면 정상이에요.", W("대한민국의 주소")],
  [2014.6, "🍯", "허니버터칩 출시", "8월에 나와 한동안 편의점마다 빈칸이었어요.", W("허니버터칩")],
  [2017.1, "🔴", "포켓몬 GO 국내 출시", "1월 24일, 한겨울에 다들 밖으로 나갔어요.", W("Pokémon GO")],
  [2018.1, "⛷️", "평창 동계 올림픽", "2월에 열렸어요. “영미!”가 유행어였죠.", W("2018년 동계 올림픽")],
  [2019.4, "🍑", "영화 ‘기생충’ 개봉", "5월 30일에 개봉해 천만 관객을 넘겼어요.", W("기생충 (영화)")],
  [2021.7, "🦑", "‘오징어 게임’ 공개", "9월 17일에 나왔어요. 달고나를 다시 뽑게 됐죠.", W("오징어 게임")],
];
export const ERA = [[1979, "필름 카메라 감성", "사진 한 장을 아껴 찍던 시절이 또렷해요. 이야기보따리를 풀면 다들 귀를 기울일 거예요."], [1989, "브라운관 감성", "온 가족이 텔레비전 한 대 앞에 모이던 때가 마음에 있네요."], [1996, "카세트테이프 감성", "좋아하는 노래를 녹음하려고 라디오 앞을 지키던 기운이 있어요."], [2001, "PC방 감성", "모뎀 소리와 컵라면 냄새를 아는 사람이군요."], [2006, "미니홈피 감성", "배경음악 하나 고르는 데 하루를 쓰던 마음이 남아 있어요."], [2011, "폴더폰 감성", "문자 80자에 마음을 눌러 담던 시절과 앱의 시절 사이에 서 있어요."], [2016, "하트 날리기 감성", "새벽에 게임 하트를 보내고 받던 때가 제일 선명하네요."], [9999, "알고리즘 감성", "추억도 추천 목록에 뜨는 세대예요. 옛날이야기가 벌써 신기하죠?"]];
const faq = [
  ["‘몇 년 감성’은 어떻게 나와요?", "한 판에서 ‘기억나요’를 누른 카드들의 연도를 평균 낸 값이에요. 나이를 맞히는 검사가 아니라 어느 시절이 가장 또렷한지 보는 재미용 숫자입니다."],
  ["할 때마다 카드가 달라요", `카드 ${EV.length}장 중 8장을 섞어서 내요. ‘같은 카드로 겨루기’ 링크를 보내면 친구도 똑같은 8장을 받습니다.`],
  ["연도는 확인한 건가요?", "네. 카드를 맞힐 때마다 아래에 출처 링크가 떠요. 회사 설립일과 서비스 시작일처럼 기준이 갈리는 것은 카드 이름에 무엇의 해인지 적었습니다."],
];
write("senseyear", page({
  slug: "senseyear", image: "/tools/senseyear/og.jpg", name: "추억 연표", title: "나는 몇 년생 감성? 추억 순서 맞히기 게임, 이거 알면 몇 년생", desc: "싸이월드가 먼저일까 스타크래프트가 먼저일까? 추억 카드 8장을 연도 순서대로 끼워 넣고 기억나는 것을 고르면 나는 몇 년 감성인지 나와요. 친구에게 같은 카드를 보내 기억력을 겨뤄 보세요.", cat: "GameApplication", faq,
  head: `<style>
.sy h1{font-size:clamp(28px,6vw,42px);margin-bottom:2px}.sy .lede{margin-bottom:12px}.sy .play{max-width:620px}.sy #app{min-height:560px}
.sy .hand{position:sticky;top:0;z-index:3;background:var(--paper-2);padding:8px 0 10px}.sy .card{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center;background:var(--sun);border:2px solid var(--ink);border-radius:12px;padding:12px 14px;min-height:96px}.sy .card span{font-size:46px;line-height:1;text-align:center}.sy .card h2{margin:0;font-size:23px}.sy .card p{margin:2px 0 0;font-size:15px;line-height:1.45}.sy .card.ok{background:#a9e6d2}.sy .card.no{background:#ffc9bf}
.sy .card.no{animation:sy-n .35s}@keyframes sy-n{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.sy .know{margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sy .line{list-style:none;margin:0;padding:0 0 0 20px;position:relative}.sy .line::before{content:"";position:absolute;left:6px;top:0;bottom:0;width:5px;background:var(--ink);border-radius:3px}.sy .line li{position:relative}
.sy .slot{width:100%;min-height:44px;border:2px dashed rgba(14,34,48,.45);border-radius:9px;background:none;font:400 15px var(--font-play);color:var(--muted-on-paper);cursor:pointer;margin:4px 0;touch-action:manipulation}.sy .slot:hover,.sy .slot:focus-visible{background:var(--sun);color:var(--ink)}
.sy .ev{display:grid;grid-template-columns:58px 30px 1fr auto;gap:8px;align-items:center;min-height:46px;padding:4px 12px 4px 10px;border-radius:9px;background:var(--paper);border:1.5px solid var(--ink);font-size:16px;line-height:1.3}.sy .ev+.ev{margin-top:4px}.sy .ev b{font:800 19px var(--font-latin)}.sy .ev.now{background:var(--sun)}.sy li:has(.ev)::before{content:"";position:absolute;left:-18px;top:50%;width:11px;height:11px;margin-top:-6px;border-radius:50%;background:var(--paper-2);border:3px solid var(--ink);z-index:1}
.sy .end li{margin-bottom:6px}.sy .res{background:var(--ink);color:var(--paper);border-radius:14px;padding:22px}.sy .res .big{color:var(--sun)}.sy .res h2{margin:0 0 6px;font-size:28px}.sy .res p{margin:0}.sy .res p+p{margin-top:8px}
</style>`,
  body: `<div class="sy"><h1>추억 연표</h1><p class="lede" id="lead">먼저 일어난 일이 위로 가게 끼워 넣으세요. 끝나면 내가 몇 년 감성인지 나와요.</p><div id="app"></div><p id="toast" class="toast" role="status"></p></div>
${AD}
${nextList([["birth", "🎂 만 나이 계산기", "진짜 나이와 다음 생일까지 남은 날"], ["kkondae-test", "🥚 꼰대 테스트", "“나 때는”이 몇 번 나왔나요"], ["next", "🗞️ 1년 뒤 신문", "이번엔 앞으로 일어날 일을 맞혀 보세요"]])}
<section class="prose"><h2>같은 해라도 기억은 달라요</h2><p>같은 해에 태어나도 형이나 언니가 있던 집과 막내였던 집의 추억이 다르고, 유행이 동네에 닿는 속도도 달랐어요. 그래서 이 앱은 태어난 해를 맞히지 않고 또렷한 시절을 찾습니다. 부모님이나 후배와 같은 카드로 해 보면 어느 카드에서 표정이 갈리는지 바로 보여요.</p></section>
${faqList(faq)}`,
  script: `<script type="module">
import { $, el, share, store, calm } from "${ver("/assets/kit/kit.js")}";
const EV = ${JSON.stringify(EV)}, ERA = ${JSON.stringify(ERA)}, N = 8, KEY = "senseyear-best-v1", YR = new Date().getFullYear();
${HOLD}
hold($(".sy"));
let seed, line, hand, hit, mem, busy;
const rng = (s) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function deal(s) { const r = rng(s), a = EV.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const out = []; for (const i of a) { if (out.length < N && !out.some((o) => yr(o) === yr(i))) out.push(i); } return out; }
function begin(s) { seed = s; const d = deal(s); line = [d[0]]; hand = d.slice(1); hit = 0; mem = []; busy = false; turn(); }
const yr = (i) => Math.floor(EV[i][0]), row = (i, now) => el("div", { class: "ev" + (now ? " now" : "") }, el("b", {}, String(yr(i))), el("span", { "aria-hidden": "true" }, EV[i][1]), el("span", {}, EV[i][2]));
function lines(slots, now) { const o = []; line.forEach((i, k) => { if (slots) o.push(el("li", {}, slot(k))); o.push(el("li", {}, row(i, i === now))); }); if (slots) o.push(el("li", {}, slot(line.length))); return el("ol", { class: "line", "aria-label": "연표" }, o); }
function slot(k) { const a = line[k - 1], b = line[k]; return el("button", { type: "button", class: "slot", onclick: () => put(k), "aria-label": a == null ? yr(b) + "년보다 먼저" : b == null ? yr(a) + "년보다 나중" : yr(a) + "년과 " + yr(b) + "년 사이" }, a == null ? "↑ 이보다 먼저" : b == null ? "↓ 이보다 나중" : "여기"); }
function turn(focus) { const i = hand[0], h = el("h2", { tabindex: -1 }, EV[i][2]); $("#lead").hidden = line.length > 1;
  fill($("#app"), el("div", { class: "play" }, el("div", { class: "hand" }, el("div", { class: "card" }, el("span", { "aria-hidden": "true" }, EV[i][1]), el("div", {}, h, el("p", {}, "언제였을까요? " + (N - hand.length) + "/" + (N - 1) + "장째")))), lines(true))); if (focus) { h.focus({ preventScroll: true }); up(); } }
const up = () => { const y = $("#app").getBoundingClientRect().top + scrollY - 8; if (scrollY > y) scrollTo({ top: y, behavior: calm ? "auto" : "smooth" }); };
function put(k) {
  if (busy) return; const i = hand.shift(), at = line.filter((x) => EV[x][0] < EV[i][0]).length, ok = at === k; if (ok) hit++; line.splice(at, 0, i); const ago = YR - yr(i), h = el("h2", { tabindex: -1 }, yr(i) + "년, " + (ok ? "맞았어요" : "아쉬워요"));
  const next = (m) => { if (m) mem.push(i); hand.length ? turn(true) : end(); };
  fill($("#app"), el("div", { class: "play" }, el("div", { class: "hand" }, el("div", { class: "card " + (ok ? "ok" : "no") }, el("span", { "aria-hidden": "true" }, EV[i][1]), el("div", {}, h, el("p", {}, EV[i][2] + " · " + (ago > 0 ? ago + "년 전. " : "올해. ") + EV[i][3], " ", el("a", { href: EV[i][4], target: "_blank", rel: "noopener", style: "color:#7c1d10" }, "출처")))),
    el("div", { class: "know" }, el("button", { type: "button", class: "btn main", onclick: () => next(true) }, "그때 기억나요"), el("button", { type: "button", class: "btn", onclick: () => next(false) }, "말로만 들었어요"))), lines(false, i))); h.focus({ preventScroll: true }); up();
}
function end() {
  const y = mem.length ? Math.round(mem.reduce((a, i) => a + yr(i), 0) / mem.length) : null, e = y && ERA.find((x) => y <= x[0]), best = Math.max(hit, Number(store.get(KEY, 0)) || 0); store.set(KEY, best); $("#lead").hidden = true;
  const link = location.origin + location.pathname + "#d=" + seed, line1 = y ? "나는 " + y + "년 감성, " + e[1] + "." : "추억 카드가 전부 역사책 같았어요.", h = el("h2", { tabindex: -1 }, y ? e[1] : "역사책 감성");
  fill($("#app"), el("div", { class: "cols" }, el("div", { class: "stack" }, el("div", { class: "res" }, el("p", {}, y ? "기억이 가장 또렷한 때" : "기억나는 카드 0장"), el("p", { class: "big" }, y ? y + "년" : "?"), h, el("p", {}, y ? e[2] : "이번 카드들은 태어나기 전이거나 관심 밖이었나 봐요. 다른 카드로 한 번 더 해 보세요."), el("p", {}, "순서는 " + (N - 1) + "장 중 " + hit + "장 맞혔어요. 내 최고 기록은 " + best + "장이에요.")),
    el("button", { type: "button", class: "btn main wide", onclick: () => share(line1 + "\\n추억 순서 " + hit + "/" + (N - 1) + " 맞힘. 같은 카드로 해 볼래?", link) }, "같은 카드로 겨루기"), el("button", { type: "button", class: "btn wide", onclick: () => { history.replaceState(null, "", location.pathname); begin(Math.floor(Math.random() * 1e6)); $("#lead").hidden = false; scrollTo({ top: 0 }); } }, "다른 카드로 다시")), el("div", { class: "end" }, el("h2", {}, "완성한 연표"), lines(false)))); h.focus({ preventScroll: true }); up();
}
const m = location.hash.match(/^#d=(\\d{1,6})$/); if (m) $("#lead").textContent = "친구가 푼 것과 똑같은 카드예요. 먼저 일어난 일이 위로 가게 끼워 넣으세요."; begin(m ? Number(m[1]) : Math.floor(Math.random() * 1e6)); addEventListener("hashchange", () => location.reload());
</script>` }));
