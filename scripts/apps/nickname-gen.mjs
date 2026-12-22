// 닉네임 짓기: 이름표로 뽑고, 실제로 쓰일 자리에서 미리 본다. node scripts/apps/nickname-gen.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const V = [
 { id: "cute", icon: "🐹", name: "말랑", a: "말랑한 졸린 배부른 동그란 폭신한 간지러운 수줍은 통통한 뽀송한 느긋한 야무진 꼬물대는".split(" "), n: "찹쌀떡 햄스터 푸딩 감자 솜사탕 아기곰 단팥빵 물만두 병아리 식빵 다람쥐 젤리".split(" ") },
 { id: "cool", icon: "🌙", name: "멋짐", a: "새벽의 고요한 푸른 은빛 마지막 떠도는 잠들지않는 차가운 그림자 이름없는 겨울의 먼".split(" "), n: "늑대 등대 파도 기록자 나침반 여우 혜성 검객 항해사 까마귀 숲 별자리".split(" ") },
 { id: "fun", icon: "🤪", name: "웃김", a: "월요일을찢은 퇴근한 지각한 통장이빈 라면끓이는 벽보고선 알람을끈 치킨을든 갑자기나타난 눈치없는 와이파이찾는 할인받은".split(" "), n: "김부장 비둘기 오리 대파 고구마 문어 돌멩이 도토리묵 갈매기 붕어빵 양파 너구리".split(" ") },
 { id: "old", icon: "📟", name: "추억", a: "반항하는 눈물의 전설의 얼짱 천상천하 고독한 불꽃 순수 비밀의 운동장".split(" "), n: "천사 소년 왕자 공주 폭주족 미니홈피 떡볶이 로맨스 싸움짱 오락실".split(" ") },
 { id: "food", icon: "🍜", name: "맛있음", a: "매콤한 바삭한 곱빼기 갓구운 얼큰한 달달한 치즈추가 불맛 반반 쫄깃한 국물없는 숙성된".split(" "), n: "떡볶이 돈가스 만두 호떡 라면 김치전 순대 어묵 약과 계란말이 붕어빵 비빔밥".split(" ") },
 { id: "nature", icon: "🌿", name: "우리말", a: "맑은 가온 푸른 너른 고운 환한 이른 깊은 도란 살랑이는 볕드는 포근한".split(" "), n: "윤슬 노을 시나브로 여우비 바람 달무리 이슬 너울 햇살 솔바람 미리내 단비".split(" ") },
];
const faq = [
  ["뽑은 닉네임은 이미 누가 쓰고 있나요?", "게임이나 앱마다 따로 확인해야 해요. 겹친다고 나오면 자물쇠로 마음에 드는 말을 잠그고 나머지만 다시 뽑아 보세요."],
  ["글자 수는 왜 정하나요?", "서비스마다 받는 길이가 달라요. 여섯 자까지만 되는 곳도 있고 열두 자가 넘게 되는 곳도 있어서, 쓸 곳에 맞춰 고르면 돼요."],
  ["내 이름이 저장되나요?", "아니요. 넣은 말과 찜한 닉네임은 이 기기에만 남고 서버로 보내지 않아요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#tag{border:2px solid var(--ink);border-radius:18px;overflow:hidden;background:#fff;text-align:center;position:relative;max-width:460px;margin:auto}#tag::before{content:"";position:absolute;left:50%;top:9px;width:56px;height:12px;margin-left:-28px;border-radius:8px;background:var(--paper);border:2px solid var(--ink)}#tag header{background:#ff4b33;color:#0e2230;padding:28px 0 8px;font:400 18px var(--font-play)}#nm{font:400 clamp(30px,9.4vw,46px)/1.2 var(--font-display);min-height:132px;display:grid;place-items:center;padding:12px 14px;margin:0!important;word-break:break-all}
#lk{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}#lk [aria-pressed=true]{background:var(--ink);color:var(--paper)}
#pv{display:grid;gap:12px}.p{border:1.5px solid var(--ink);border-radius:12px;padding:12px 14px;background:#fff}.p small{display:block;font-size:14px;color:#5d5546;margin-bottom:4px}.p b{font-weight:700}.ch{background:#cfe8f5}.ch q{display:inline-block;quotes:none;background:#fff;border-radius:4px 14px 14px;padding:7px 12px;margin-top:3px}.gm{background:#0e2230;color:#fffdf6}.gm small{color:#cfd9de}.gm b{color:#ffb81c}.cp{text-align:center;font:400 19px/1.5 var(--font-play)}
#fav{list-style:none;padding:0;margin:0;display:grid;gap:8px}#fav li{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);padding-bottom:8px}#fav span{flex:1;font:400 18px var(--font-play);min-width:0}#fav .btn{min-height:44px;padding:4px 12px;font-size:15px}
</style>`;
const body = `<div class="head"><div><h1>닉네임 짓기</h1><p>이름표를 뽑고, 불릴 때 어떤지까지 미리 들어 보세요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div><div id="tag"><header>안녕하세요, 저는</header><p id="nm" aria-live="polite"></p></div><div id="lk"><button type="button" class="btn" id="l0" aria-pressed="false">앞말 잠그기</button><button type="button" class="btn" id="l1" aria-pressed="false">뒷말 잠그기</button></div><button type="button" class="btn main huge wide" id="go" style="margin-top:10px">다시 뽑기</button><div class="row" style="margin-top:10px"><button type="button" class="btn" id="cp">복사</button><button type="button" class="btn" id="hv">찜하기</button><button type="button" class="btn" id="vote">친구에게 묻기</button></div></div>
<div class="stack"><fieldset class="f"><legend>느낌</legend><div class="seg">${V.map((v, i) => `<label><input type="radio" name="v" value="${v.id}"${i ? "" : " checked"}><span>${v.icon} ${v.name}</span></label>`).join("")}</div></fieldset>
<fieldset class="f"><legend>길이</legend><div class="seg">${[["6", "6자까지"], ["8", "8자까지"], ["12", "12자까지"]].map(([v, t]) => `<label><input type="radio" name="l" value="${v}"${v === "8" ? " checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
<div class="f"><label for="my">꼭 넣고 싶은 말</label><input id="my" maxlength="6" placeholder="없어도 돼요 (예: 민지, 두부)"></div>
<div><h2>이렇게 불려요</h2><div id="pv"></div></div><div id="fb" hidden><h2>찜한 닉네임</h2><ul id="fav"></ul></div></div></div>
${AD}
${nextList([["friend-role", "🥚 친구 역할 테스트", "무리에서 나는 어떤 동물"], ["team-split", "🧢 팀 나누기", "닉네임 정했으면 팀을 짜요"], ["chat", "🗣️ 이모지 통역사", "이모지로만 말하고 맞히기"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, $$, el, share, copy, store } from "/assets/kit/kit.js"; import { rint, beep, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const V = ${JSON.stringify(V)}, KEY = "ff-nick"; let a = "", n = "", lk = [false, false]; const vibe = () => V.find((v) => v.id === $("input[name=v]:checked").value), max = () => +$("input[name=l]:checked").value, my = () => $("#my").value.replace(/\\s/g, ""), full = () => a + n;
/** 길이 안에 드는 짝만 모아서 뽑는다. 잠근 말은 그대로 둔다 */
export function options(v, m, mine, la, ln) { const A = la ? [a] : v.a, N = ln ? [n] : mine ? [mine] : v.n, out = []; for (const x of A) for (const y of N) if ((x + y).length <= m && x !== y) out.push([x, y]); if (mine && !ln && !la) for (const y of v.n) if ((mine + y).length <= m && mine !== y) out.push([mine, y]); return out; }
function draw(sound = true) { const o = options(vibe(), max(), my(), lk[0], lk[1]).filter((x) => x.join("") !== full()); if (!o.length) { $("#toast2").textContent = "이 길이로는 더 만들 수 없어요. 길이를 늘리거나 잠금을 풀어 보세요."; return; } $("#toast2").textContent = ""; [a, n] = o[rint(o.length)]; const p = $("#nm"); p.textContent = full(); p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop"); if (sound) beep(520 + rint(200), .08); show(); }
function show() { const x = full(), j = (() => { const c = x.charCodeAt(x.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? "이" : "가"; })(); $("#l0").textContent = (lk[0] ? "🔒 " : "") + a; $("#l1").textContent = (lk[1] ? "🔒 " : "") + n; $("#pv").replaceChildren(el("div", { class: "p ch" }, el("small", {}, x), el("q", {}, "오늘 저녁 뭐 먹지?")), el("div", { class: "p gm" }, el("small", {}, "게임에서"), el("b", {}, x), "님이 상대를 처치했습니다"), el("div", { class: "p cp" }, "\\"" + x + " 고객님, 아이스 아메리카노 나왔습니다!\\""), el("div", { class: "p" }, el("small", {}, "알림"), el("b", {}, x), j + " 회원님의 사진을 좋아합니다")); }
const favs = () => store.get(KEY, []) || []; function fav() { const f = favs(); $("#fb").hidden = !f.length; $("#fav").replaceChildren(...f.map((x) => el("li", {}, el("span", {}, x), el("button", { type: "button", class: "btn", onclick: () => copy(x) }, "복사"), el("button", { type: "button", class: "btn", "aria-label": x + " 지우기", onclick: () => { store.set(KEY, favs().filter((y) => y !== x)); fav(); } }, "지우기")))); }
$("#go").after(el("p", { id: "toast2", class: "hint", role: "status" })); $("#go").onclick = () => draw(); [0, 1].forEach((k) => { $("#l" + k).onclick = () => { lk[k] = !lk[k]; $("#l" + k).setAttribute("aria-pressed", lk[k]); show(); }; }); const unlock = () => { lk = [false, false]; $("#l0").setAttribute("aria-pressed", "false"); $("#l1").setAttribute("aria-pressed", "false"); }; $$("input[type=radio]").forEach((x) => { x.onchange = () => { unlock(); draw(); }; }); $("#my").oninput = () => { unlock(); draw(false); };
$("#cp").onclick = () => copy(full(), full() + " 복사했어요."); $("#hv").onclick = () => { store.set(KEY, [full(), ...favs().filter((x) => x !== full())].slice(0, 20)); fav(); beep(880, .12); }; $("#vote").onclick = () => { const f = [...new Set([full(), ...favs()])].slice(0, 4); share(f.length > 1 ? "내 닉네임 골라 줘!\\n" + f.map((x, i) => i + 1 + ". " + x).join("\\n") : "나 이제 '" + full() + "'로 불러 줘. 너도 하나 지어 볼래?"); };
draw(false); fav(); window.__nk = { V, options };
</script>`;
write("nickname-gen", page({ slug: "nickname-gen", name: "닉네임 짓기", title: "닉네임 추천 | 귀여운·멋진·웃긴 닉네임 만들기", desc: "느낌과 길이를 고르면 게임, 채팅방, SNS에 쓸 한글 닉네임을 지어 주는 무료 생성기입니다. 마음에 드는 말은 잠그고 나머지만 다시 뽑고, 실제로 불리는 모습까지 미리 볼 수 있어요.", faq, head: css, body, script: js }));
console.log("built nickname-gen");
