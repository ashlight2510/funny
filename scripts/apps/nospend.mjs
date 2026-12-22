// 안 산 것 저금통 (무지출 챌린지). node scripts/apps/nospend.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const app = () => {
  const KEY = "nospend_log", GOODS = [["chicken", "🍗", "배달 음식", 23000], ["coffee", "☕", "커피", 4500], ["taxi", "🚕", "택시", 12000], ["snack", "🍫", "편의점", 4000], ["clothes", "👕", "옷", 45000], ["drink", "🍺", "술자리", 40000], ["game", "🎮", "게임 결제", 11000], ["cosme", "💄", "화장품", 25000], ["etc", "🎁", "그 밖에", 10000]];
  const S = Object.assign({ log: [], price: {}, days: {}, goal: { name: "", amt: 300000 } }, store.get(KEY, {})), by = Object.fromEntries(GOODS.map((g) => [g[0], g])), price = (k) => S.price[k] ?? by[k][3], keep = () => { if (!store.set(KEY, S)) toast("이 브라우저에는 저장할 수 없어요. 창을 닫으면 사라져요."); };
  if (!Array.isArray(S.log)) S.log = []; S.log = S.log.filter((x) => by[x.k] && x.p > 0);
  // 유리병: 원끼리 부딪히는 간단한 물리. 최근 것 70개까지만 보여 준다.
  const cv = $("#jar"), g = cv.getContext("2d"), W = 340, H = 300, J = { l: 50, r: 290, b: 284, t: 62 }, MAX = 70; let B = [], raf = 0, still = 0;
  const rad = (p) => Math.max(15, Math.min(30, 9 + Math.sqrt(p) / 11));
  const body = (x, fast) => ({ k: x.k, r: rad(x.p), x: 170 + (Math.random() - .5) * 90, y: fast ? J.b - 20 - Math.random() * 210 : -24, vx: (Math.random() - .5) * 2, vy: 0, a: Math.random() * 6, va: (Math.random() - .5) * .1 });
  function step() {
    let e = 0; for (const b of B) { b.vy += .42; b.vx *= .985; b.vy *= .99; b.x += b.vx; b.y += b.vy; b.a += b.va; b.va *= .97; }
    for (let n = 0; n < 5; n++) { for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > .01) { const d = Math.sqrt(d2), o = (m - d) / 2 * .8, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const f = v * .55; a.vx += nx * f; a.vy += ny * f; b.vx -= nx * f; b.vy -= ny * f; a.va += .01 * Math.sign(dx); } } }
      for (const b of B) { if (b.y + b.r > J.b) { b.y = J.b - b.r; b.vy *= -.25; b.vx *= .8; } if (b.y > J.t - 20) { if (b.x - b.r < J.l) { b.x = J.l + b.r; b.vx *= -.3; } if (b.x + b.r > J.r) { b.x = J.r - b.r; b.vx *= -.3; } } } }
    for (const b of B) e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy)); return e;
  }
  function paint(c = g) {
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.roundRect(J.l - 6, J.t, J.r - J.l + 12, J.b - J.t + 6, 26); c.fill();
    for (const b of B) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.beginPath(); c.arc(0, 0, b.r, 0, 7); c.fillStyle = "#fff6de"; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#0e2230"; c.stroke(); c.fillStyle = "#0e2230"; c.font = `${b.r * 1.15}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; c.fillText(by[b.k][1], 0, b.r * .08); c.restore(); }
    c.strokeStyle = "#0e2230"; c.lineWidth = 4; c.beginPath(); c.moveTo(J.l - 6, J.t); c.lineTo(J.l - 6, J.b - 18); c.quadraticCurveTo(J.l - 6, J.b + 6, J.l + 18, J.b + 6); c.lineTo(J.r - 18, J.b + 6); c.quadraticCurveTo(J.r + 6, J.b + 6, J.r + 6, J.b - 18); c.lineTo(J.r + 6, J.t); c.stroke(); c.beginPath(); c.roundRect(J.l - 14, J.t - 12, J.r - J.l + 28, 14, 6); c.fillStyle = "#ff4b33"; c.fill(); c.lineWidth = 3; c.stroke();
    c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineCap = "round"; c.beginPath(); c.moveTo(J.l + 8, J.t + 26); c.lineTo(J.l + 8, J.t + 90); c.stroke();
    if (!B.length) { c.fillStyle = "#4f4638"; c.font = '18px "Jua",sans-serif'; c.fillText("오늘 안 산 것을 눌러 주세요", 170, 170); }
  }
  function frame() { const e = step(); still = e < .9 ? still + 1 : 0; view(); raf = still < 40 ? requestAnimationFrame(frame) : 0; }
  function view() { const d = Math.min(devicePixelRatio || 1, 2) * cv.clientWidth / W, w = Math.round(W * d); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); paint(); }
  const wake = () => { still = 0; if (calm) { for (let i = 0; i < 400; i++) step(); view(); } else if (!raf) raf = requestAnimationFrame(frame); };
  function add(k) { const x = { t: Date.now(), k, p: price(k) }; if (!(x.p > 0)) return; S.log.push(x); keep(); if (B.length >= MAX) B.shift(); B.push(body(x)); wake(); render(); navigator.vibrate?.(12); const l = $("#last"); l.replaceChildren(el("span", {}, `${by[k][2]} ${won(x.p)} 아꼈어요. `), el("button", { class: "btn undo", type: "button", onclick: undo }, "방금 것 빼기")); }
  function undo() { const x = S.log.pop(); keep(); if (x) { const i = B.map((b) => b.k).lastIndexOf(x.k); if (i >= 0) B.splice(i, 1); } wake(); render(); $("#last").textContent = "하나 뺐어요."; }
  const sum = (a) => a.reduce((s, x) => s + x.p, 0), dayOf = (t) => today(new Date(t));
  function streak(set) { let n = 0; const d = new Date(); if (!set.has(today(d))) d.setDate(d.getDate() - 1); while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
  let shown = 0;
  function render() {
    const now = new Date(), T = today(now), mon = S.log.filter((x) => dayOf(x.t).startsWith(T.slice(0, 7))), all = sum(S.log), m = sum(mon), set = new Set([...S.log.map((x) => dayOf(x.t)), ...Object.keys(S.days)]);
    const from = shown, t0 = performance.now(); shown = all; const roll = (t) => { const k = calm ? 1 : Math.min(1, (t - t0) / 450); $("#total").textContent = won(from + (all - from) * k); if (k < 1 && shown === all) requestAnimationFrame(roll); }; roll(t0 + (calm ? 1 : 0));
    $("#month").textContent = `이번 달 ${won(m)} · ${streak(set) ? streak(set) + "일째 이어 가는 중" : "오늘부터 시작해요"}`; const goal = Math.max(1, S.goal.amt), pc = Math.min(100, all / goal * 100); $("#gbar").style.width = pc + "%"; $("#gtext").textContent = `${S.goal.name || "목표"} ${korean(goal)} 중 ${Math.floor(pc)}%${pc >= 100 ? ". 다 모았어요!" : ""}`;
    const y = now.getFullYear(), mo = now.getMonth(), days = new Date(y, mo + 1, 0).getDate(), cells = ["일", "월", "화", "수", "목", "금", "토"].map((d) => el("span", { class: "dow" }, d)); for (let i = new Date(y, mo, 1).getDay(); i--;) cells.push(el("span"));
    for (let d = 1; d <= days; d++) { const key = today(new Date(y, mo, d)), s = sum(mon.filter((x) => dayOf(x.t) === key)), z = S.days[key]; cells.push(el("div", { class: `d${z ? " zero" : s ? " some" : ""}${key === T ? " now" : ""}` }, el("i", {}, String(d)), z ? el("b", {}, "무지출") : s ? el("b", {}, s >= 1e4 ? (s / 1e4).toFixed(s % 1e4 ? 1 : 0) + "만" : s.toLocaleString("ko-KR")) : null)); }
    $("#cal").replaceChildren(...cells); $("#calT").textContent = `${mo + 1}월 도장판`; $("#zero").textContent = S.days[T] ? "오늘 무지출 도장 빼기" : "오늘 한 푼도 안 썼어요";
    const cnt = {}; for (const x of S.log) { (cnt[x.k] ??= { n: 0, p: 0 }).n++; cnt[x.k].p += x.p; } const top = Object.entries(cnt).sort((a, b) => b[1].p - a[1].p); $("#rank").replaceChildren(...top.map(([k, v]) => el("li", {}, el("span", {}, `${by[k][1]} ${by[k][2]} ${v.n}번`), el("b", {}, won(v.p))))); $("#rankBox").hidden = !top.length;
    $$("#goods button").forEach((b) => { b.querySelector("small").textContent = won(price(b.dataset.k)); });
  }
  $("#goods").append(...GOODS.map(([k, e, n]) => el("button", { type: "button", "data-k": k, onclick: () => add(k) }, el("span", { "aria-hidden": "true" }, e), el("strong", {}, n), el("small", {}, ""))));
  $("#prices").append(...GOODS.map(([k, e, n]) => el("div", { class: "f" }, el("label", { for: "p-" + k }, `${e} ${n}`), el("input", { id: "p-" + k, type: "text", inputmode: "numeric", value: price(k).toLocaleString("ko-KR"), oninput: (ev) => { const v = Math.min(1e8, +ev.target.value.replace(/\D/g, "") || 0); ev.target.value = v ? v.toLocaleString("ko-KR") : ""; S.price[k] = v; keep(); render(); } }))));
  const gn = $("#gname"), ga = $("#gamt"); gn.value = S.goal.name; ga.value = S.goal.amt.toLocaleString("ko-KR"); gn.addEventListener("input", () => { S.goal.name = gn.value.trim(); keep(); render(); }); ga.addEventListener("input", () => { const v = Math.min(1e10, +ga.value.replace(/\D/g, "") || 0); ga.value = v ? v.toLocaleString("ko-KR") : ""; S.goal.amt = v || 1; keep(); render(); });
  $("#zero").addEventListener("click", () => { const T = today(); if (S.days[T]) delete S.days[T]; else S.days[T] = 1; keep(); render(); });
  const line = () => { const c = {}; for (const x of S.log) c[x.k] = (c[x.k] || 0) + 1; const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return S.log.length ? `안 산 것만 모아서 ${won(sum(S.log))}이에요. 제일 많이 참은 건 ${by[t[0]][2]} ${t[1]}번. 너는 오늘 뭐 참았어?` : "사고 싶은 걸 참을 때마다 병에 넣는 저금통이에요. 같이 해 볼래?"; };
  $("#send").addEventListener("click", () => share(line()));
  $("#img").addEventListener("click", () => { const c = el("canvas"); c.width = c.height = 1080; const x = c.getContext("2d"); x.fillStyle = "#ffb81c"; x.fillRect(0, 0, 1080, 1080); x.fillStyle = "#0e2230"; x.textAlign = "center"; x.font = '46px "Jua",sans-serif'; x.fillText("내가 안 산 것들", 540, 110); x.font = '800 104px "Outfit","Jua",sans-serif'; x.fillText(won(sum(S.log)), 540, 225); x.save(); x.translate(115, 235); x.scale(2.5, 2.5); paint(x); x.restore(); x.textBaseline = "alphabetic"; x.fillStyle = "#0e2230"; x.font = '32px "Jua",sans-serif'; x.fillText("funnyfunny.cloud/tools/nospend", 540, 1040); c.toBlob((b) => { const u = URL.createObjectURL(b); el("a", { href: u, download: "nospend-jar.png" }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("그림을 저장했어요."); }); });
  $("#wipe").addEventListener("click", () => { if (confirm("병에 담은 기록과 도장을 모두 지울까요? 되돌릴 수 없어요.")) { S.log = []; S.days = {}; B = []; keep(); render(); wake(); $("#last").textContent = "병을 비웠어요."; } });
  // 예전 버전에서 저장한 값
  const old = store.get("nospend_state"); if (old?.values) { const m = Object.values(old.values).reduce((a, v) => a + (+v || 0), 0), n = Math.max(0, old.endYear - old.startYear + 1); if (m > 0 && n > 0) { $("#oldText").textContent = `예전에 계산한 값: ${old.startYear}년부터 ${old.endYear}년까지 한 달 ${korean(m)}씩, 모두 ${korean(m * 12 * n)}`; $("#old").hidden = false; $("#useOld").addEventListener("click", () => { ga.value = m.toLocaleString("ko-KR"); S.goal.amt = m; keep(); render(); toast("한 달 금액을 목표로 바꿨어요."); }); } }
  B = S.log.slice(-MAX).map((x) => body(x, true)); render(); for (let i = 0; i < 260; i++) step(); wake(); new ResizeObserver(view).observe(cv); document.fonts?.ready.then(view);
};
const faq = [["무지출 챌린지는 어떻게 하나요?", "하루 동안 꼭 필요한 고정비를 뺀 지출을 하지 않는 도전입니다. 하루 전체가 부담스러우면 커피 한 잔처럼 하나만 참는 것부터 시작하세요."], ["기록은 어디에 저장되나요?", "지금 쓰는 브라우저에만 저장됩니다. 서버로 보내지 않으므로 다른 기기에서는 보이지 않고, 인터넷 사용 기록을 지우면 함께 사라질 수 있습니다."], ["물건값은 바꿀 수 있나요?", "네. ‘물건값 바꾸기’를 열어 내가 평소에 내는 금액으로 고치세요. 이미 병에 넣은 기록의 금액은 그대로 남습니다."]];
write("nospend", page({
  slug: "nospend", image: "/tools/nospend/og.jpg", name: "안 산 것 저금통", cat: "FinanceApplication", faq, title: "무지출 챌린지 기록 | 안 산 것 저금통",
  desc: "사고 싶은 걸 참을 때마다 유리병에 넣으세요. 안 산 커피, 택시, 배달 음식 값이 쌓이고 무지출 도장판과 목표 금액까지 한 화면에서 볼 수 있어요. 가입 없이 바로 써요.",
  head: `<style>
.k .lede{margin-bottom:12px}#jarBox{background:#cfeee4;border:2px solid var(--ink);border-radius:14px;padding:14px 14px 4px;text-align:center}#jarBox .big{margin:0}#jarBox p{margin:0}#jar{display:block;width:100%;max-width:400px;margin:0 auto;aspect-ratio:340/300}
@media(max-width:819px){#jar{max-width:270px}}
#goods{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#goods button{min-height:88px;padding:8px 4px;border:2px solid var(--ink);border-radius:12px;background:var(--paper-2);color:var(--ink);cursor:pointer;touch-action:manipulation;transition:transform .12s}@media(hover:hover){#goods button:hover{background:var(--sun)}}#goods button:active{transform:scale(.94)}#goods span{display:block;font-size:26px;line-height:1.2}#goods strong{display:block;font:400 16px/1.3 var(--font-play)}#goods small{font:500 14px var(--font-latin)}
#last{min-height:46px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:0}.btn.undo{min-height:44px;padding:4px 12px;font-size:15px}
#cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#cal .dow{text-align:center;font-size:14px}.d{border:1.5px solid var(--line);border-radius:8px;min-height:54px;padding:4px 2px;text-align:center;background:var(--paper-2);overflow:hidden}.d i{display:block;font:500 14px/1.3 var(--font-latin)}.d b{display:block;font:400 14px/1.4 var(--font-play);white-space:nowrap;letter-spacing:-.04em}.d.some{background:#ffe3a3}.d.zero{background:var(--mint);color:var(--ink)}.d.now{border:2.5px solid var(--ink)}
#rank{list-style:none;margin:0;padding:0}#rank li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}#rank b{font-family:var(--font-latin)}
.k details.set summary{cursor:pointer;font:400 17px/1.5 var(--font-play);padding:12px 0}#prices{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}
</style>`,
  body: `<h1>안 산 것 저금통</h1><p class="lede">사고 싶은 걸 참았나요? 그 값을 병에 넣으세요.</p>
<div class="cols"><div class="stack"><div id="jarBox"><p>지금까지 안 산 것</p><p class="big" id="total">0원</p><p id="month"></p><canvas id="jar" role="img" aria-label="안 산 물건이 쌓이는 유리병"></canvas></div></div>
<div class="stack"><div><p class="lab">오늘 뭘 참았어요?</p><div id="goods"></div></div><p id="last" role="status"></p><div><p style="margin:0 0 6px" id="gtext"></p><div class="bar"><i id="gbar" style="width:0"></i></div></div>
<div class="row"><button class="btn main" id="send">친구에게 자랑하기</button><button class="btn" id="img">병 그림 저장</button></div><p id="toast" class="toast" role="status"></p>
<details class="set"><summary>목표와 물건값 바꾸기</summary><div class="two" style="margin-bottom:16px"><div class="f"><label for="gname">모아서 할 일</label><input id="gname" type="text" maxlength="14" placeholder="예: 제주도"></div><div class="f"><label for="gamt">목표 금액(원)</label><input id="gamt" type="text" inputmode="numeric"></div></div><div id="prices"></div><p style="margin:16px 0 0"><button class="btn" id="wipe">기록 모두 지우기</button></p></details>
<div class="panel" id="old" hidden><p id="oldText"></p><button class="btn" id="useOld">이 한 달 금액을 목표로</button></div></div></div>
<section><div class="cols"><div><h2 id="calT">도장판</h2><div id="cal"></div><p style="margin:14px 0 0"><button class="btn wide" id="zero">오늘 한 푼도 안 썼어요</button></p></div><div id="rankBox"><h2>많이 참은 순서</h2><ul id="rank"></ul></div></div></section>
${AD}
<section class="prose"><h2>안 산 돈을 진짜 돈으로 바꾸려면</h2><p>참은 것만으로는 통장이 그대로예요. 일주일에 한 번 병에 쌓인 금액을 다른 통장으로 옮겨 보세요. 그래야 다음 주에 쓸 돈과 섞이지 않아요.</p><p>처음부터 하루 0원을 목표로 하면 오래 가기 어려워요. 자주 사는 것 하나를 골라 일주일에 두 번만 참는 식으로 작게 시작하세요.</p></section>
${nextList([["waste", "월급날 장바구니", "참기 실력을 게임으로 시험해 보세요."], ["cafe", "커피 컵 탑", "마신 커피 컵을 쌓으면 몇 층일까요?"], ["savings-goal", "목표 저축 계산기", "목표 금액까지 한 달에 얼마씩일까요?"]])}
${faqList(faq)}
<section class="src"><p>처음 적힌 물건값은 예시예요. 평소 내는 값으로 바꿔 쓰세요. 모든 기록은 이 기기에만 저장돼요.</p></section>`,
  script: `<script type="module">import { $, $$, el, share, toast, store, won, korean, today, calm } from "${ver("/assets/kit/kit.js")}";\n(${app})();</script>`,
}));
