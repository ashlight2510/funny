// 이모지 통역사: 이모지만으로 말을 전하는 게임. 기존 랜덤채팅 서버(wss /ws)를 그대로 쓴다. node scripts/apps/chat.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const EMO = { "사람·마음": "👶 👧 👦 👩 👨 👵 👴 👮 👨‍🍳 👨‍⚕️ 👸 🤴 👻 😀 😂 😍 😭 😡 😱 😴 🤢 🤔 🥶 🥵 🤫 💋", "몸·움직임": "👀 👂 👃 👄 👅 🦷 ✋ ✌️ 👍 👊 🙏 💪 🦵 🦶 🏃 🚶 💃 🏊 🤸 💤", "동물·자연": "🐶 🐱 🐭 🐰 🦊 🐻 🐯 🐮 🐷 🐵 🐔 🐥 🦅 🐢 🐍 🐟 🐳 🦐 🐝 🐜 🌳 🌸 🍂 🌱 ☀️ 🌙 ⭐ ☁️ 🌧️ ❄️ 🔥 🌊 ⛰️", "먹을 것": "🍚 🍜 🍞 🍗 🥩 🥚 🧀 🥬 🌶️ 🧄 🥔 🍠 🍎 🍉 🍓 🍇 🌰 🍰 🍦 🍫 🍬 ☕ 🥛 🍺", "물건·장소": "🏠 🏫 🏥 🏪 🏰 🚗 🚌 🚆 ✈️ 🚢 📱 💻 📺 📷 📚 ✏️ ✂️ 🔑 💰 💍 👠 👕 👑 🎁 🎂 🎤 🎸 ⚽ ⚾ 🎮 🛏️ 🚪 🪓 🛁 🧹 💊", "기호": "❌ ⭕ ❓ ❗ ➕ ➖ ➡️ ⬅️ ⬆️ ⬇️ 🔁 ❤️ 💔 💢 💦 💨 🔇 🆕 🔟 💯 1️⃣ 2️⃣ 3️⃣ 4️⃣ 🕛 📅" };
const WORDS = { 음식: "김밥 떡볶이 삼겹살 치킨 비빔밥 냉면 계란프라이 군고구마 아이스크림 케이크 라면 치즈버거 수박화채 붕어빵 매운탕 볶음밥", 동화: "신데렐라 인어공주 백설공주 토끼와거북이 개미와베짱이 금도끼은도끼 흥부와놀부 해와달이된오누이 빨간모자 아기돼지삼형제 미운오리새끼 선녀와나무꾼", 속담: "소잃고외양간고치기 원숭이도나무에서떨어진다 고래싸움에새우등터진다 낮말은새가듣고밤말은쥐가듣는다 백지장도맞들면낫다 티끌모아태산 하늘의별따기 식은죽먹기", 일상: "지각 야근 월급날 소개팅 늦잠 다이어트 생일파티 이사 감기 첫눈 택배 시험공부 분리수거 고백 불면증 운전면허", 장소: "노래방 수영장 놀이공원 동물원 결혼식장 찜질방 편의점 공항 캠핑장 야구장 병원 도서관" };
const SOLO = `🐮🏃💨➡️🏠🔨|소잃고외양간고치기|속담
🐵🌳⬇️😱|원숭이도나무에서떨어진다|속담
🐳👊🐳💥🦐💔|고래싸움에새우등터진다|속담
☀️🐦👂🌙🐭👂|낮말은새가듣고밤말은쥐가듣는다|속담
📄🤝💪👍|백지장도맞들면낫다|속담
✋➡️⭐⬆️⬆️|하늘의별따기|속담
🥶🍚😋👌|식은죽먹기|속담
👠🕛🎃👸|신데렐라|동화
🐟👸🌊🤐|인어공주|동화
🍎😴👸7️⃣👨|백설공주|동화
🐰💤🐢🏁|토끼와거북이|동화
🐜💪☀️🎸🦗|개미와베짱이|동화
🪓🌊✨👴|금도끼은도끼|동화
👧🧺🐺👵|빨간모자|동화
🐷🐷🐷🏠🐺💨|아기돼지삼형제|동화
🐥😭➡️🦢✨|미운오리새끼|동화
🐯👧👦☀️🌙|해와달이된오누이|동화
🦌👼👕🪓👨|선녀와나무꾼|동화
🐦🦵🩹🎃💰|흥부와놀부|동화
🔥🍠🧤|군고구마|음식
🐷3️⃣🥩🔥|삼겹살|음식
🐟🍞❄️🪙|붕어빵|음식
🍉🥛🧊🥄|수박화채|음식
🧊🍜🥶|냉면|음식
🥚🍳☀️|계란프라이|음식
🍚🥬🥚🌶️🥄🔁|비빔밥|음식
⏰😴🏃💦🏢😡|지각|일상
🌙🏢💻😭☕|야근|일상
📅💰😍🎉💸|월급날|일상
🙋‍♂️☕🙋‍♀️😳|소개팅|일상
🍗❌🥗🏃⚖️|다이어트|일상
📦🚚🚪🔔|택배|일상
📦🏠➡️🏠🚚|이사|일상
🤧🤒💊🛌|감기|일상
🌙👀🐑🐑🐑😩|불면증|일상
❄️1️⃣😍👫|첫눈|일상
💌😳❤️❓|고백|일상
🎤🎶🚪💃|노래방|장소
🎢🎡🎠🎈|놀이공원|장소
🥵♨️🥚👕|찜질방|장소
🏪🌙2️⃣4️⃣🍙|편의점|장소
✈️🧳👋😢|공항|장소
👰🤵💍💐🍽️|결혼식장|장소
🏕️🔥⭐🥩|캠핑장|장소
⚾🍗📣🏟️|야구장|장소
📚🤫🪑|도서관|장소`.split("\n").map((l) => l.split("|"));
for (const s of SOLO) if (s.length !== 3 || !WORDS[s[2]].split(" ").includes(s[1])) throw Error("혼자 풀기: " + s.join()); const nW = Object.values(WORDS).join(" ").split(" ").length;
const faq = [
  ["모르는 사람과 대화하는 건가요?", "글은 주고받을 수 없어요. 정해진 이모지와 반응 네 가지만 상대에게 가요. 답을 적은 글도 상대에게 보이지 않고 틀렸다는 표시만 가요."],
  ["짝이 안 잡혀요.", "접속한 사람이 없으면 기다려야 해요. 서버가 쉬고 있었다면 깨어나는 데 1분쯤 걸리기도 해요. 그동안 혼자 풀기를 하고 있으면 짝이 잡힐 때 알려 드려요."],
  ["친구와는 어떻게 하나요?", "'문제 내기'에서 말을 고르고 이모지로 바꾸면 링크가 생겨요. 친구가 링크를 열면 바로 맞힐 수 있어요. 답은 링크 안에 살짝 숨겨져 있어요."],
  ["예전 랜덤 채팅은 없어졌나요?", "네. 누구나 안심하고 놀 수 있도록 글 대신 이모지만 오가는 놀이로 바꾸었어요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}#tabs .btn{padding:6px 4px;font-size:16px}#tabs [aria-pressed=true]{background:var(--ink);color:var(--paper)}
#bd{border:2px solid var(--ink);border-radius:16px;background:#c9b8f5;padding:18px 16px;min-height:236px;display:grid;align-content:space-between;gap:12px;text-align:center}#bd .tp{display:flex;justify-content:space-between;font:400 16px var(--font-play)}#em{font-size:clamp(38px,12vw,60px);line-height:1.25;min-height:76px;letter-spacing:.04em;word-break:normal;overflow-wrap:anywhere}#hn{font:400 24px/1.4 var(--font-play);margin:0!important;min-height:34px}#tm{height:10px;border-radius:4px;background:rgba(14,34,48,.18);overflow:hidden}#tm i{display:block;height:100%;width:100%;background:var(--ink)}
#an{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px}#an input{min-height:56px!important}#ms{min-height:28px;margin:10px 0 0!important}#ep{max-height:290px;overflow:auto;border:2px solid var(--ink);border-radius:12px;padding:10px;margin-top:12px;background:var(--paper)}#ep h3{font-size:15px;margin:8px 0 2px}#ep div{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr))}#ep button{height:46px;border:0;background:none;font-size:28px;cursor:pointer;border-radius:8px;padding:0}#ep button:hover{background:var(--sun)}
#wc{display:grid;gap:8px;margin-top:12px}#rx{display:flex;gap:8px;margin-top:10px}#rx .btn{flex:1;font-size:24px;padding:4px}#pop{position:absolute;right:16px;top:52px;font-size:52px;pointer-events:none}#bd{position:relative}#lx{flex:none!important}#lv{border:2px solid var(--ink);border-radius:12px;padding:14px 16px;background:var(--sun)}
</style>`;
const body = `<div class="head"><div><h1>이모지 통역사</h1><p>말 한마디 없이 이모지로만 전하고 맞혀요.</p></div><button type="button" id="mute"></button></div>
<div id="tabs"><button type="button" class="btn" data-m="solo">혼자 풀기</button><button type="button" class="btn" data-m="make">문제 내기</button><button type="button" class="btn" data-m="live">짝 찾기</button></div>
<div id="lv" hidden class="row" style="margin-bottom:14px"><span style="flex:1" id="lt" role="status"></span><button type="button" class="btn" id="lx">그만 찾기</button></div>
<div class="cols"><div><div id="bd"><div class="tp"><span id="t1"></span><span id="t2"></span></div><div id="em"></div><div><p id="hn"></p><div id="tm" hidden><i></i></div></div><span id="pop" aria-hidden="true"></span></div>
<form id="an" class="f" autocomplete="off"><label class="sr" for="in">정답</label><input id="in" maxlength="24" placeholder="무슨 말일까요?" enterkeyhint="done"><button class="btn main">맞히기</button></form><p id="ms" role="status"></p>
<div id="hb" class="row"><button type="button" class="btn" id="ht">초성 보기</button><button type="button" class="btn" id="sk">넘어가기</button></div><div id="wc" hidden></div><div id="ep" hidden></div><div id="mk" class="row" hidden style="margin-top:10px"><button type="button" class="btn" id="bk">한 칸 지우기</button><button type="button" class="btn main" id="sd">친구에게 보내기</button></div><div id="rx" hidden>${["👏", "🤣", "🤔", "😱"].map((e, i) => `<button type="button" class="btn" data-r="${i}" aria-label="반응 ${e}">${e}</button>`).join("")}</div></div>
<div class="stack"><div id="res" class="dark" hidden aria-live="polite"><p id="r0" style="margin:0"></p><p class="big" id="r1"></p><p id="r2"></p><div class="row"><button type="button" class="btn main" id="rn">한 번 더</button><button type="button" class="btn" id="rs">자랑하기</button></div></div><div class="prose" id="how"></div></div></div>
${AD}
${nextList([["charade-word", "🙆 몸으로 말해요", "만났을 때는 몸으로 전해요"], ["first-letter", "🔤 초성 퀴즈", "첫소리만 보고 맞히기"], ["balance", "⚖️ 밸런스 게임", "둘 중 하나만 고르세요"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, $$, el, share, store, calm } from "/assets/kit/kit.js"; import { rint, shuffle, beep, win, buzz, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const EMO = ${JSON.stringify(EMO)}, E = Object.values(EMO).flatMap((s) => s.split(" ")), WG = ${JSON.stringify(WORDS)}, W = Object.entries(WG).flatMap(([g, s]) => s.split(" ").map((w) => [w, g])), SOLO = ${JSON.stringify(SOLO)};
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], cho = (s) => [...s].map((c) => { const k = c.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join(""), norm = (s) => s.replace(/[\\s.,!?~]/g, ""), MAX = 8, SEC = 75, ROUNDS = 4, URL_WS = "wss://chat-em45.onrender.com/ws";
let mode = "", ans = "", grp = "", onOK, onSkip, seq = [], hint = false; const show = (o) => { for (const k of ["an", "hb", "wc", "ep", "mk", "rx"]) $("#" + k).hidden = !o.includes(k); }, blanks = () => (hint ? cho(ans) : "○".repeat(ans.length)).split("").join(" "), msg = (t) => { $("#ms").textContent = t; }, emo = (a) => { $("#em").textContent = a.join(""); };
function tab(m) { mode = m; $$("#tabs .btn").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m)); $("#res").hidden = true; $("#tm").hidden = true; msg(""); $("#pop").textContent = ""; $("#how").innerHTML = m === "make" ? "<h2>잘 내는 방법</h2><p>글자를 하나씩 옮기기보다 장면을 보여 주면 더 잘 통해요. 순서대로 읽히니까 이야기처럼 늘어놓아 보세요.</p>" : m === "live" ? "<h2>둘이 한 팀이에요</h2><p>한 사람은 이모지를 보내고 한 사람은 맞혀요. 네 번 번갈아 하면서 함께 점수를 모아요.</p>" : "<h2>오늘도 통역 부탁해요</h2><p>속담, 동화, 음식, 일상, 장소가 섞여 나와요. 띄어쓰기는 신경 쓰지 않아도 돼요.</p>"; }
function ask(word, group, list, o) { ans = word; grp = group; hint = false; $("#in").value = ""; $("#hn").textContent = blanks(); emo(list); $("#t1").textContent = group; onOK = o.ok; onSkip = o.skip; $("#sk").hidden = !o.skip; $("#ht").disabled = false; show(["an", "hb"]); }
$("#an").onsubmit = (e) => { e.preventDefault(); const v = norm($("#in").value); if (!v || !ans || !onOK) return; if (v === ans) { const f = onOK; onOK = null; $("#hn").textContent = ans; win(); f(); } else { beep(200, .15); msg("아직 아니에요. 다시 볼까요?"); $("#in").select(); if (mode === "live") tx({ k: "no" }); } }; $("#ht").onclick = () => { hint = true; $("#ht").disabled = true; $("#hn").textContent = blanks(); if (mode === "live") tx({ k: "h" }); }; $("#sk").onclick = () => onSkip?.();
/* 혼자 */ let D = [], di = 0, sc = 0; const SK = "ff-emoji-best"; function solo() { tab("solo"); D = shuffle(SOLO).slice(0, 8); di = sc = 0; q(); } function q() { if (mode !== "solo") return; const d = D[di]; $("#t2").textContent = di + 1 + " / 8 · " + sc + "점"; msg(""); const [w, my] = [d[1], di]; const nx = (ms) => setTimeout(() => { if (mode !== "solo" || di !== my) return; di++; di < D.length ? q() : fin(); }, ms); ask(w, d[2], [d[0]], { ok: () => { sc += hint ? 5 : 10; $("#t2").textContent = di + 1 + " / 8 · " + sc + "점"; msg("통했어요!"); nx(1100); }, skip: () => { if (!onOK) return; onOK = null; $("#hn").textContent = w; msg("답은 '" + w + "'"); buzz(); nx(1800); } }); }
function fin() { const b = store.get(SK, 0) || 0; if (sc > b) store.set(SK, sc); show([]); $("#hn").textContent = "수고했어요"; emo(["🎉"]); result(sc >= 75 ? "동시통역사" : sc >= 50 ? "베테랑 통역사" : sc >= 25 ? "수습 통역사" : "번역기 고장", sc + "점", b ? "내 최고 점수는 " + Math.max(b, sc) + "점이에요." : "80점이 만점이에요.", "다시 풀기", solo, "이모지 통역사 " + sc + "점! 너는 무슨 말인지 알겠어?\\n" + D[0][0]); }
function result(a, b, c, bt, again, st) { $("#r0").textContent = a; $("#r1").textContent = b; $("#r2").textContent = c; $("#rn").textContent = bt; $("#rn").onclick = again; $("#rs").onclick = () => share(st); $("#res").hidden = false; $("#res").scrollIntoView({ block: "center" }); }
/* 이모지 판 */ let add; $("#ep").append(...Object.entries(EMO).flatMap(([g, s]) => [el("h3", {}, g), el("div", {}, ...s.split(" ").map((x) => el("button", { type: "button", "aria-label": x, onclick: () => add?.(E.indexOf(x)) }, x)))])); $("#bk").onclick = () => { if (!seq.length) return; seq.pop(); emo(seq.map((i) => E[i])); if (mode === "live") tx({ k: "b" }); };
const words = (n, cb) => { $("#wc").replaceChildren(...shuffle(W).slice(0, n).map((w) => el("button", { type: "button", class: "btn", onclick: () => cb(w) }, w[0] + " (" + w[1] + ")"))); };
/* 문제 내기: 링크에 낱말 번호와 이모지 번호만 담는다 */ let mw; const enc = (w, s) => [W.indexOf(w), ...s].map((n) => (n + 7).toString(36).padStart(2, "0")).join(""), dec = (t) => { if (!/^(?:[0-9a-z]{2}){2,9}$/.test(t || "")) return null; const a = t.match(/../g).map((x) => parseInt(x, 36) - 7), w = W[a[0]], s = a.slice(1); return w && s.every((i) => E[i]) ? [w, s] : null; };
function make() { tab("make"); seq = []; mw = null; emo(["💬"]); $("#t1").textContent = "문제 내기"; $("#t2").textContent = ""; $("#hn").textContent = "무엇을 전할까요?"; words(5, pickW); $("#wc").append(el("button", { type: "button", class: "btn main", onclick: make }, "다른 말 보기")); show(["wc"]); } function pickW(w) { mw = w; seq = []; emo([]); $("#hn").textContent = w[0]; $("#t2").textContent = "0 / " + MAX; $("#sd").hidden = false; $("#bk").textContent = "한 칸 지우기"; msg("이모지를 눌러 늘어놓으세요."); add = (i) => { if (seq.length >= MAX) return msg("여덟 개까지 넣을 수 있어요."); seq.push(i); emo(seq.map((x) => E[x])); $("#t2").textContent = seq.length + " / " + MAX; beep(500 + seq.length * 40, .06); }; show(["ep", "mk"]); } $("#sd").onclick = () => { if (!seq.length) return msg("이모지를 하나 이상 골라 주세요."); share("이게 무슨 말일까? " + seq.map((i) => E[i]).join(""), location.origin + location.pathname + "?q=" + enc(mw, seq)); };
function gift(g) { tab("solo"); $("#t2").textContent = "친구가 낸 문제"; const s = g[1].map((i) => E[i]); ask(g[0][0], g[0][1], s, { ok: () => { msg("통했어요!"); show([]); result("친구의 마음을 읽었어요", ans, hint ? "초성을 보고 맞혔어요." : "초성도 안 보고 맞혔어요.", "나도 문제 내기", make, s.join("") + " 맞혔다! 이번엔 네 차례야."); }, skip: () => { onOK = null; $("#hn").textContent = ans; show([]); result("답은", ans, "친구에게 왜 이렇게 냈는지 물어보세요.", "나도 문제 내기", make, "네 문제 너무 어려웠어. 이것도 풀어 봐."); } }); }
/* 짝 찾기. 상대가 보낸 값은 번호로만 받고, 목록 밖이면 버린다 */ let ws, live = false, my = 0, their = 0, rd = 0, pts = 0, giver = false, lw, end = 0, tk, wt, waitN = 0, over = false; const tx = (o) => { if (ws?.readyState === 1 && live) ws.send(JSON.stringify({ type: "chat", text: JSON.stringify(o) })); }, lvl = (t) => { $("#lv").hidden = !t; $("#lt").textContent = t || ""; };
function find() { leave(); lvl("짝을 찾고 있어요. 그동안 혼자 풀고 계세요."); if (mode !== "solo" || !$("#res").hidden) solo(); $$("#tabs .btn").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === "live")); waitN = 0; wt = setInterval(() => { waitN++; if (waitN === 12 && ws?.readyState !== 1) lvl("서버를 깨우는 중이에요. 1분쯤 걸려요."); if (waitN === 100) lvl("아직 접속한 사람이 없네요. 친구에게 '문제 내기'로 보내 보세요."); }, 1000); let s; try { s = ws = new WebSocket(URL_WS); } catch { lvl("지금은 연결할 수 없어요."); return; } s.onmessage = (e) => { if (s !== ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.type === "waiting" && !live) lvl("짝을 찾고 있어요. 그동안 혼자 풀고 계세요."); else if (m.type === "matched") hello(); else if (m.type === "chat") { let o; try { o = JSON.parse(m.text); } catch { return; } if (o && typeof o === "object") rx(o); } else if (m.type === "partner_left") gone(); }; s.onclose = () => { if (s !== ws) return; if (live) gone(); else { clearInterval(wt); lvl("서버와 연결이 끊겼어요. 짝 찾기를 다시 눌러 주세요."); } }; }
function leave() { clearInterval(wt); clearInterval(tk); live = false; const s = ws; ws = null; try { s?.close(); } catch {} lvl(""); } function gone() { if (!live) return; const was = over; leave(); if (was) { $("#r2").textContent += " 상대는 나갔어요."; return; } tab("live"); show([]); emo(["👋"]); $("#hn").textContent = "상대가 나갔어요"; result("여기까지 함께", pts + "점", "다른 짝을 찾아볼까요?", "새 짝 찾기", find, "모르는 사람이랑 이모지로만 " + pts + "점 냈어!"); }
function hello() { clearInterval(wt); live = true; over = false; my = Math.random(); their = 0; rd = 0; pts = 0; lvl(""); tab("live"); show([]); emo(["🤝"]); $("#t1").textContent = "짝을 만났어요"; $("#t2").textContent = ""; $("#hn").textContent = "준비하고 있어요"; win(); $("#bd").scrollIntoView({ block: "center" }); tx({ k: "hi", r: my }); clearTimeout(hello.t); hello.t = setTimeout(() => { if (live && !their) gone(); }, 9000); }
function round() { giver = (my > their) === (rd % 2 === 0); clearInterval(tk); seq = []; lw = null; onOK = null; $("#tm").hidden = true; msg(""); $("#t1").textContent = giver ? "내가 전할 차례" : "내가 맞힐 차례"; $("#t2").textContent = rd + 1 + " / " + ROUNDS + " · " + pts + "점"; emo([giver ? "🤫" : "👀"]); if (giver) { $("#hn").textContent = "하나를 고르세요"; words(3, (w) => { lw = w; tx({ k: "w", i: W.indexOf(w) }); clock(); emo([]); $("#hn").textContent = w[0]; $("#sd").hidden = true; add = (i) => { if (seq.length >= MAX) return msg("여덟 개까지예요. 지우고 바꿔 보세요."); seq.push(i); emo(seq.map((x) => E[x])); tx({ k: "e", i }); beep(500, .05); }; show(["ep", "mk", "rx"]); }); show(["wc", "rx"]); } else { $("#hn").textContent = "상대가 고르고 있어요"; show(["rx"]); } }
function clock() { end = performance.now() + SEC * 1000; $("#tm").hidden = false; clearInterval(tk); tk = setInterval(() => { const r = Math.max(0, end - performance.now()); $("#tm i").style.width = r / SEC / 10 + "%"; if (!r) { clearInterval(tk); if (giver) { tx({ k: "to" }); step(0); } } }, 100); }
function step(p) { clearInterval(tk); const w = lw?.[0] || ""; pts += p; $("#t2").textContent = rd + 1 + " / " + ROUNDS + " · " + pts + "점"; $("#hn").textContent = w; msg(p ? "통했어요! +" + p + "점" : "시간이 다 됐어요. 답은 '" + w + "'"); p ? win() : buzz(); lw = null; onOK = null; add = null; show(["rx"]); rd++; setTimeout(() => { if (!live) return; if (rd < ROUNDS) return round(); over = true; $("#tm").hidden = true; emo(["🎊"]); $("#hn").textContent = "네 판 끝!"; result(pts >= 35 ? "전생에 같은 이모지" : pts >= 20 ? "눈빛만 봐도 통하는 사이" : pts > 0 ? "조금씩 통하는 사이" : "서로 다른 별에서 온 사이", pts + "점", "이름도 모르는 짝과 함께 모은 점수예요.", "새 짝 찾기", find, "모르는 사람이랑 이모지로만 " + pts + "점 냈어! 너도 해 볼래?"); }, 2200); }
function rx(o) { if (!live) return; const int = (n, m) => Number.isInteger(n) && n >= 0 && n < m; if (o.k === "hi" && typeof o.r === "number" && !their) { their = o.r; if (their === my) return gone(); setTimeout(() => live && round(), 900); } else if (o.k === "w" && !giver && int(o.i, W.length) && !lw && their && !over) { lw = W[o.i]; ask(lw[0], "내가 맞힐 차례 · " + lw[1], [], { ok: () => { const p = hint ? 5 : 10; tx({ k: "ok" }); step(p); } }); show(["an", "hb", "rx"]); clock(); $("#in").focus({ preventScroll: true }); } else if (!giver && lw && o.k === "e" && int(o.i, E.length) && seq.length < MAX) { seq.push(o.i); emo(seq.map((x) => E[x])); beep(500, .05); } else if (!giver && lw && o.k === "b") { seq.pop(); emo(seq.map((x) => E[x])); } else if (!giver && lw && o.k === "to") step(0); else if (giver && lw && o.k === "ok") step(ph ? 5 : 10); else if (giver && lw && o.k === "h") { ph = true; msg("상대가 초성을 열었어요."); } else if (giver && lw && o.k === "no") msg("상대가 적은 답은 아직 아니에요."); else if (o.k === "r" && int(o.i, 4)) react(o.i, false); if (o.k === "ok" || o.k === "to") ph = false; }
let ph = false, pt; function react(i, mine) { const p = $("#pop"); p.textContent = ["👏", "🤣", "🤔", "😱"][i]; p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop"); clearTimeout(pt); pt = setTimeout(() => { p.textContent = ""; }, 1300); if (!mine) beep(760, .08); } $$("#rx .btn").forEach((b) => { b.onclick = () => { react(+b.dataset.r, true); tx({ k: "r", i: +b.dataset.r }); }; });
$("#lx").onclick = () => { leave(); $$("#tabs .btn").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === mode)); }; $$("#tabs .btn").forEach((b) => { b.onclick = () => { const m = b.dataset.m; if (m === "live") return find(); leave(); m === "make" ? make() : solo(); }; }); addEventListener("pagehide", leave);
const g = dec(new URLSearchParams(location.search).get("q")); g ? gift(g) : solo(); window.__em = { W, E, enc, dec, get ans() { return ans; }, get lw() { return lw; } };
</script>`;
write("chat", page({ slug: "chat", name: "이모지 통역사", cat: "GameApplication", title: "이모지 퀴즈 | 이모지로만 말하는 통역 게임", desc: `이모지만 보고 속담, 동화, 음식, 일상 단어를 맞히는 무료 이모지 퀴즈입니다. 혼자 풀고, 친구에게 문제를 만들어 보내고, 모르는 사람과 한 팀이 되어 말 없이 맞혀 보세요. 단어 ${nW}개.`, faq, head: css, body, script: js }));
console.log("built chat", nW, SOLO.length);
