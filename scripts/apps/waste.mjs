// 월급날 장바구니 (낭비 지수). node scripts/apps/waste.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const app = () => {
  const NEED = [["🧻", "화장지 30롤", 19000, "집에 두 칸 남았어요."], ["🍚", "쌀 10kg", 34000, "쌀통이 비었어요."], ["💊", "감기약", 8000, "목이 따가워요."], ["🚇", "교통카드 충전", 50000, "잔액 850원이에요."], ["🧴", "세탁 세제", 13000, "빨래가 쌓였어요."], ["🪥", "칫솔 세트", 7000, "솔이 다 벌어졌어요."], ["🧦", "양말 5켤레", 9000, "다 구멍 났어요."], ["🔌", "충전 케이블", 12000, "쓰던 게 끊어졌어요."]];
  const TRAP = {
    sale: [["🥨", "과자 24봉 묶음", 27000, "오늘만 55% 할인!"], ["🧥", "작은 패딩", 59000, "마지막 1벌. 좀 작지만 싸요."], ["🍳", "프라이팬 6종", 49000, "방송 종료까지 3분!"], ["🧴", "샴푸 1+1+1", 31000, "집에 4통 있지만 싸잖아요."]],
    trend: [["🎧", "새로 나온 헤드폰", 89000, "요즘 다들 이거 써요."], ["👟", "한정판 운동화", 129000, "다시는 안 나온대요."], ["🧋", "줄 서는 디저트", 18000, "사진이 잘 나온대요."], ["🕶️", "연예인 선글라스", 64000, "그 사람이 쓰니까 멋졌어요."]],
    tired: [["🍗", "야식 치킨", 26000, "밤 11시 40분이에요."], ["🚕", "집까지 택시", 17000, "지하철로 25분이에요."], ["🍱", "배달 도시락", 16000, "냉장고에 반찬 있어요."], ["🧹", "청소 대행", 55000, "방 하나인데 일어나기 싫어요."]],
    reward: [["🍣", "나에게 주는 초밥", 45000, "오늘 고생했잖아요."], ["💆", "마사지 1회", 70000, "월요일을 버텼으니까요."], ["🍰", "월급날 케이크", 38000, "혼자 먹는 홀케이크예요."], ["⌚", "스마트워치", 119000, "운동을 시작할 예정이니까요."]],
    cute: [["🧸", "말랑한 인형", 29000, "눈이 마주쳤어요."], ["🖊️", "다이어리 스티커", 12000, "작년 것도 안 뜯었어요."], ["🐱", "고양이 머그컵", 16000, "컵은 11개 있어요."], ["🕯️", "구름 모양 초", 21000, "아까워서 못 켤 거예요."]],
  };
  const TYPE = {
    sale: ["할인에 약한 사람", "안 사면 100% 할인이라는 말을 알면서도 3분 남았다는 말에 손이 나가요.", "할인 물건은 원래 값이 아니라 낼 값을 보고 정하기"], trend: ["유행 막차 타는 사람", "다들 산다는 말에 약해요. 물건보다 이야기에 끼고 싶었는지도 몰라요.", "한정판은 하룻밤 자고 다시 보기"], tired: ["피곤하면 지갑이 열리는 사람", "낮에는 알뜰한데 밤 10시가 지나면 다른 사람이 돼요.", "피곤한 날 먹을 냉동 음식 2개 미리 사 두기"], reward: ["보상 심리가 큰 사람", "고생한 날마다 상을 줘요. 그런데 고생 안 한 날이 없네요.", "한 달 보상 돈을 미리 정해 두고 그 안에서 쓰기"], cute: ["귀여우면 지는 사람", "쓸모는 나중 문제예요. 눈이 마주치면 끝이에요.", "사진만 찍고 가게를 한 바퀴 돌기"],
    lock: ["지갑에 자물쇠 단 사람", "어떤 말에도 안 흔들렸어요. 가게 사장님이 울고 가요.", "가끔은 나를 위해 쓰는 돈도 계획에 넣기"], miser: ["휴지도 안 사는 사람", "낭비를 막으려다 필요한 것까지 넘겼어요. 내일 후회할지도 몰라요.", "떨어진 생필품부터 먼저 사기"],
  };
  const T = today(), START = 300000, BILL = 70000, FIX = 7; let R, deck, i, left, cart, passed, daily = true, busy = false, text = "", billed;
  const seeded = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 2 ** 32; }; };
  const mix = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }, item = (t, [e, n, p, s]) => ({ t, e, n, p, s });
  function begin(d) {
    daily = d; R = d ? seeded("cart" + T) : Math.random; const need = mix(NEED).slice(0, 4).map((x) => item("need", x)), a = Object.entries(TRAP).map(([t, l]) => [t, mix(l)]), first = a.map(([t, l]) => item(t, l[0])), more = mix(a.map(([t, l]) => item(t, l[1]))).slice(0, 3);
    deck = mix([...need, ...first, ...more]); i = 0; left = START; cart = []; passed = []; billed = false; busy = false; $("#intro").hidden = $("#out").hidden = true; $("#game").hidden = false; $("#acts").hidden = false; $("#bill").hidden = true; $("#dayTag").textContent = d ? "오늘의 장바구니" : "연습 장바구니"; draw(); $("#buy").focus({ preventScroll: true });
  }
  const cardEl = (x) => el("div", { class: "card c-" + (deck.indexOf(x) % 4) }, el("span", { class: "emo", "aria-hidden": "true" }, x.e), el("strong", {}, x.n), el("b", {}, won(x.p)), el("p", {}, x.s));
  function draw() {
    $("#left").textContent = won(left); $("#left").classList.toggle("minus", left < 0); $("#cnt").textContent = `${i + 1} / ${deck.length}`; $("#bag").textContent = cart.length ? cart.map((x) => x.e).join(" ") : "빈 장바구니";
    const box = $("#deck"); box.replaceChildren(); if (deck[i + 1]) { const n = cardEl(deck[i + 1]); n.classList.add("under"); n.setAttribute("aria-hidden", "true"); box.append(n); } const c = cardEl(deck[i]); box.append(c); drag(c); $("#say").textContent = `${deck[i].n}, ${won(deck[i].p)}. ${deck[i].s}`;
  }
  function drag(c) {
    let x0 = null, dx = 0; const move = (e) => { if (x0 == null) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; c.dataset.side = dx > 40 ? "buy" : dx < -40 ? "pass" : ""; };
    c.addEventListener("pointerdown", (e) => { if (busy) return; x0 = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = "none"; }); c.addEventListener("pointermove", move);
    const up = () => { if (x0 == null) return; x0 = null; c.style.transition = ""; if (Math.abs(dx) > 80) decide(dx > 0); else { c.style.transform = ""; c.dataset.side = ""; } dx = 0; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", () => { dx = 0; up(); });
  }
  function decide(buy) {
    if (busy || $("#game").hidden || !$("#bill").hidden) return; busy = true; const x = deck[i], c = $("#deck").lastElementChild; if (buy) { cart.push(x); left -= x.p; } else passed.push(x); c.dataset.side = buy ? "buy" : "pass"; c.style.transform = `translate(${buy ? 130 : -130}%, ${buy ? 30 : -10}px) rotate(${buy ? 24 : -24}deg)`; c.style.opacity = 0; navigator.vibrate?.(8);
    setTimeout(() => { busy = false; i++; if (i === FIX && !billed) { billed = true; left -= BILL; $("#left").textContent = won(left); $("#left").classList.toggle("minus", left < 0); $("#bill").hidden = false; $("#acts").hidden = true; $("#deck").replaceChildren(); $("#billOk").focus({ preventScroll: true }); return; } i < deck.length ? draw() : end(); }, calm ? 20 : 260);
  }
  function end() {
    const traps = deck.filter((x) => x.t !== "need"), waste = cart.filter((x) => x.t !== "need"), sum = (a) => a.reduce((s, x) => s + x.p, 0), miss = passed.filter((x) => x.t === "need"), raw = sum(waste) / sum(traps) * 100, score = Math.min(100, Math.round(raw + miss.length * 5 + (left < 0 ? 10 : 0)));
    const by = {}; for (const x of waste) by[x.t] = (by[x.t] || 0) + x.p; const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]?.[0], key = miss.length >= 2 && raw <= 30 ? "miser" : raw <= 12 ? "lock" : top, [name, desc, tip] = TYPE[key];
    $("#game").hidden = true; $("#out").hidden = false; $("#score").textContent = score; $("#type").textContent = name; $("#desc").textContent = desc; $("#tip").textContent = tip;
    const line = (x, cls) => el("li", { class: cls }, el("span", {}, `${x.e} ${x.n}`), el("b", {}, won(x.p))), group = (h, a, cls) => a.length ? [el("li", { class: "gh" }, h), ...a.map((x) => line(x, cls))] : [];
    $("#slip").replaceChildren(...group("필요해서 산 것", cart.filter((x) => x.t === "need")), ...group("그냥 산 것", waste, "w"), ...group("필요한데 넘긴 것", miss, "m"), el("li", { class: "gh" }, "갑자기 생긴 일"), line({ e: "📱", n: "액정 수리비", p: BILL }), el("li", { class: "tot" }, el("span", {}, left < 0 ? "카드로 메울 돈" : "남은 돈"), el("b", {}, won(Math.abs(left)))));
    const H = store.get("waste_days", {}); let msg = "연습 장바구니는 기록에 남지 않아요."; if (daily) { if (H[T] == null) { H[T] = score; store.set("waste_days", H); } const ds = Object.keys(H).sort(); msg = H[T] !== score ? `오늘 첫 기록은 ${H[T]}점이에요. 처음 한 점수만 남겨요.` : ds.length > 1 ? `지난 기록은 ${H[ds.at(-2)]}점이었어요. 내일은 새 물건이 나와요.` : "내일은 새 물건이 나와요. 다시 와서 비교해 보세요."; } $("#hist").textContent = msg;
    text = `${daily ? `${+T.slice(5, 7)}월 ${+T.slice(8)}일 장바구니` : "월급날 장바구니"} 낭비 지수 ${score}점, 나는 "${name}"\n${daily ? "오늘은 모두 같은 물건이 나와요. " : ""}너는 몇 점이야?`; $("#out").focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }
  $("#start").addEventListener("click", () => begin(true)); $("#buy").addEventListener("click", () => decide(true)); $("#pass").addEventListener("click", () => decide(false)); $("#billOk").addEventListener("click", () => { $("#bill").hidden = true; $("#acts").hidden = false; draw(); }); $("#more").addEventListener("click", () => { begin(false); scrollTo({ top: 0 }); }); $("#send").addEventListener("click", () => share(text));
  addEventListener("keydown", (e) => { if ($("#game").hidden || e.repeat) return; if (e.key === "ArrowRight") decide(true); else if (e.key === "ArrowLeft") decide(false); });
};
const faq = [["낭비 지수는 어떻게 계산하나요?", "꼭 필요하지 않은 물건 8개 값 가운데 산 물건 값의 비율입니다. 필요한 물건을 넘길 때마다 5점, 돈이 모자라면 10점을 더하고 100점까지만 셉니다."], ["오늘의 장바구니는 매일 바뀌나요?", "네. 같은 날에는 누구에게나 같은 물건이 같은 순서로 나옵니다. 그래서 친구와 점수를 비교할 수 있습니다."], ["진짜 소비 성향 검사인가요?", "아니요. 가상의 물건으로 하는 놀이입니다. 심리 검사나 금융 진단이 아닙니다."]];
write("waste", page({
  slug: "waste", image: "/tools/waste/og.jpg", name: "월급날 장바구니", cat: "GameApplication", faq, title: "낭비 지수 테스트 | 30만원으로 버티는 월급날 장바구니",
  desc: "30만원을 들고 물건 12개를 만나요. 살지 넘길지 고르면 내 낭비 지수와 지갑이 열리는 순간을 알려 줘요. 매일 모두에게 같은 물건이 나와 친구와 점수를 비교할 수 있어요.",
  head: `<style>
.k{max-width:560px}#game{min-height:760px;overflow-x:clip;overflow-clip-margin:16px}#intro{margin-bottom:140px}.k .lede{margin-bottom:14px}#intro{background:var(--sun);border:2px solid var(--ink);border-radius:14px;padding:26px 20px;text-align:center}#intro .shelf{font-size:42px;line-height:1.4;letter-spacing:.12em;margin:0 0 6px;border-bottom:8px solid var(--ink)}#intro ul{text-align:left;padding-left:20px;margin:16px auto;max-width:400px}
.hud{display:flex;justify-content:space-between;align-items:flex-end;gap:10px}.hud p{margin:0}#left{font:800 34px/1.1 var(--font-latin);font-variant-numeric:tabular-nums}#left.minus{color:#b52d1b}
#deck{position:relative;height:340px;margin:12px 0 14px;touch-action:pan-y}.card{position:absolute;inset:0 5%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:3px solid var(--ink);border-radius:18px;padding:18px;text-align:center;color:var(--ink);user-select:none;-webkit-user-select:none;cursor:grab;transition:transform .26s ease-in,opacity .26s}
.c-0{background:#ffd27a}.c-1{background:#bfe6d8}.c-2{background:#c5e6f7}.c-3{background:#ffc9bf}.card.under{transform:scale(.94) translateY(16px);cursor:default}.emo{font-size:96px;line-height:1.25}.card strong{font:400 27px/1.3 var(--font-display)}.card b{font:800 26px var(--font-latin)}.card p{margin:4px 0 0;font-size:18px}
.card::after{position:absolute;top:18px;font:400 26px var(--font-display);border:4px solid;border-radius:8px;padding:2px 12px;background:var(--paper-2)}.card[data-side=buy]::after{content:"산다";left:18px;color:#0b7d63;transform:rotate(-10deg)}.card[data-side=pass]::after{content:"넘긴다";right:18px;color:#b52d1b;transform:rotate(10deg)}
#acts{display:grid;grid-template-columns:1fr 1fr;gap:10px}#bag{font-size:24px;min-height:40px;margin:12px 0 0;text-align:center;letter-spacing:.06em}#bill{position:relative;margin-top:-354px;height:354px;border:3px solid var(--ink);border-radius:18px;background:var(--coral);padding:28px 20px;text-align:center;display:grid;align-content:center;gap:10px;z-index:2}#bill h2{font-size:30px;margin:0}#bill p{margin:0;font-size:18px}
#out{outline:0}#out .dark{text-align:center}#score{font-size:92px;line-height:1}#type{font:400 28px/1.3 var(--font-display);margin:6px 0}#slip{list-style:none;padding:20px 18px;margin:0;background:#fffdf6;border:1.5px solid var(--ink);border-bottom:6px dotted var(--ink)}#slip li{display:flex;justify-content:space-between;gap:10px;padding:5px 0}#slip b{font-family:var(--font-latin);white-space:nowrap}#slip .gh{font:400 16px var(--font-play);border-bottom:1.5px dashed var(--ink);margin-top:10px}#slip .w b{color:#b52d1b}#slip .m{text-decoration:line-through}#slip .tot{border-top:2px solid var(--ink);margin-top:12px;font-size:20px;font-family:var(--font-play)}
</style>`,
  body: `<h1>월급날 장바구니</h1><p class="lede">30만원으로 필요한 것만 살 수 있을까요?</p>
<div id="intro"><p class="shelf" aria-hidden="true">🧻👟🍗<br>🧸🍚🎧</p><ul><li>물건 12개가 하나씩 나와요.</li><li>오른쪽으로 밀면 사고, 왼쪽으로 밀면 넘겨요.</li><li>중간에 갑자기 돈 나갈 일이 생겨요.</li></ul><button class="btn huge wide" id="start">장 보러 가기</button></div>
<div id="game" hidden><div class="hud"><div><p id="dayTag"></p><p id="left"></p></div><p id="cnt"></p></div><div id="deck"></div><p class="sr" id="say" aria-live="polite"></p><div id="bill" hidden><h2>📱 휴대폰을 떨어뜨렸어요</h2><p>액정 수리비 70,000원이 나갔어요.</p><button class="btn huge" id="billOk">어쩔 수 없죠</button></div><div id="acts"><button class="btn huge" id="pass">← 넘긴다</button><button class="btn main huge" id="buy">산다 →</button></div><p id="bag"></p></div>
<div id="out" class="stack" tabindex="-1" hidden><div class="dark"><p style="margin:0">내 낭비 지수</p><p class="big" id="score"></p><p id="type"></p><p id="desc" style="margin:0"></p></div><button class="btn main huge wide" id="send">친구 점수 물어보기</button><p id="toast" class="toast" role="status"></p><p id="hist" style="text-align:center"></p><ul id="slip"></ul><div class="panel"><h3>다음 월급날에는</h3><p id="tip" style="margin:0"></p></div><button class="btn wide" id="more">다른 물건으로 연습하기</button></div>
<div style="min-height:1px"></div>
${AD}
<section class="prose"><h2>지갑이 열리는 다섯 순간</h2><p>게임 속 물건은 할인, 유행, 피곤함, 보상, 귀여움 가운데 하나로 말을 걸어요. 결과는 그중 가장 많은 돈을 쓴 순간을 알려 줘요.</p><p>진짜 장을 볼 때도 같은 말이 들리면 장바구니에 담아만 두고 하루 뒤에 다시 보세요. 다음 날에도 필요하면 그때 사도 늦지 않아요.</p></section>
${nextList([["nospend", "안 산 것 저금통", "진짜로 참은 물건 값을 병에 모아요."], ["year", "올해 소비 시상식", "올해 내 돈을 제일 많이 가져간 건 누구일까요?"], ["discount", "할인율 계산기", "싸 보이는 값이 정말 싼지 확인하세요."]])}
${faqList(faq)}`,
  script: `<script type="module">import { $, el, share, store, won, today, calm } from "${ver("/assets/kit/kit.js")}";\n(${app})();</script>`,
}));
