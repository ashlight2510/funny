// 비트코인 타임머신. node scripts/apps/bit.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 빗썸 KRW-BTC 월봉 종가(천원), 2013-12부터 2026-12까지. 2026-12-22에 api.bithumb.com/v1/candles/months 에서 받음. 마지막 값은 그날 시세.
const P = [768,883,605,476,466,468,643,594,493,390,354,415,341,252,274,270,252,258,298,332,271,287,392,445,506,469,539,484,521,663,777,718,647,678,813,882,1192,1132,1395,1236,1518,2996,3087,3107,5153,4786,7213,10898,18674,11075,11928,7794,10120,8329,7121,8730,7810,7397,7100,4555,4265,3762,4255,4652,6132,10257,13917,11759,11606,9854,10798,8860,8343,10682,10436,7848,10683,11374,10973,13269,13753,12521,15601,20942,31596,36652,51403,70508,66423,43214,40232,47860,55324,52636,72129,72368,58441,46347,48556,56643,49345,39787,25233,31281,27531,28621,28644,22790,21149,29054,31081,37602,39217,36209,40125,37941,36885,36655,46503,50479,56949,58971,87769,100336,87915,94152,86551,92646,80272,83881,98654,133946,142010,158298,121634,124219,135319,148228,146243,163402,150787,162524,165623,136982,128437,121228,94300,101614,113680,108650,89314,89949,108351,113775,104219,80030,61367];
const app = (P0) => {
  const LAST = "2026년 12월 22일";
  let P = P0.map((x) => x * 1000), live = false, mode = "once", i0 = 37, game = null, raf = 0;
  const ym = (i) => { const m = 11 + i; return [2013 + Math.floor(m / 12), m % 12 + 1]; }, name = (i) => { const [y, m] = ym(i); return `${y}년 ${m}월`; };
  const slider = $("#when"), amt = $("#amt"), cv = $("#chart"), g = cv.getContext("2d");
  const money = () => Math.min(1e10, +amt.value.replace(/\D/g, "") || 0);
  // 한 번에: 그달 마지막 시세로 전부. 매달: 그달부터 지난달까지 매달 같은 금액.
  const holding = (from, to) => { const a = money(); if (mode === "once") return { coin: a / P[from], paid: a }; let coin = 0, paid = 0; for (let i = from; i <= Math.max(from, Math.min(to, P.length - 2)); i++) { coin += a / P[i]; paid += a; } return { coin, paid }; };
  const pct = (v, p) => { const r = (v / p - 1) * 100; return (r >= 0 ? "+" : "") + (Math.abs(r) >= 100 ? Math.round(r).toLocaleString("ko-KR") : r.toFixed(1)) + "%"; };
  const short = (n) => n >= 1e8 ? (n / 1e8).toFixed(n >= 1e10 ? 0 : 1) + "억" : n >= 1e4 ? Math.round(n / 1e4).toLocaleString("ko-KR") + "만" : Math.round(n).toLocaleString("ko-KR");
  const near = (n) => korean(n >= 1e7 ? Math.round(n / 1e4) * 1e4 : n);
  function draw(to = P.length - 1, sold = null) {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w) return;
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const from = game ? i0 : 0, end = game ? Math.max(to, from + 8) : P.length - 1, max = Math.max(...P.slice(from, end + 1)) * 1.12, L = 8, R = 14, T = 26, B = 28;
    const X = (i) => L + (i - from) / Math.max(1, end - from) * (w - L - R), Y = (v) => T + (1 - v / max) * (h - T - B);
    g.font = "14px Outfit, Jua, sans-serif"; g.fillStyle = "#4f4638"; g.strokeStyle = "rgba(14,34,48,.14)"; g.lineWidth = 1; g.textBaseline = "alphabetic";
    const marks = []; const step = [1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8].find((s) => max / s < 4.2) || 1e8;
    for (let v = step; v < max; v += step) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); marks.push(v); }
    const years = Math.ceil((end - from) / 12 / (w < 420 ? 4 : 7)) || 1; for (let i = from; i <= end; i++) { const [y, m] = ym(i); if (m === 1 && (y - ym(from)[0]) % years === 0 && X(i) < w - 40) g.fillText(y, X(i), h - 8); }
    g.beginPath(); g.moveTo(X(from), Y(0)); for (let i = from; i <= to; i++) g.lineTo(X(i), Y(P[i])); g.lineTo(X(to), Y(0)); g.closePath(); g.fillStyle = "rgba(255,184,28,.42)"; g.fill();
    g.beginPath(); for (let i = from; i <= to; i++) g[i === from ? "moveTo" : "lineTo"](X(i), Y(P[i])); g.strokeStyle = "#0e2230"; g.lineWidth = 2.5; g.lineJoin = "round"; g.stroke();
    g.lineWidth = 5; g.strokeStyle = "#fff6de"; g.fillStyle = "#4f4638"; for (const v of marks) { g.strokeText(short(v) + "원", L, Y(v) - 5); g.fillText(short(v) + "원", L, Y(v) - 5); }
    const dot = (i, c, t) => { g.beginPath(); g.arc(X(i), Y(P[i]), 7, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = "#0e2230"; g.lineWidth = 2; g.stroke(); if (t) { g.font = "16px Jua, sans-serif"; const tw = g.measureText(t).width, x = Math.max(4, Math.min(w - tw - 16, X(i) - tw / 2 - 6)), y = Math.max(2, Y(P[i]) - 38); g.fillStyle = "#0e2230"; g.beginPath(); g.roundRect(x, y, tw + 12, 24, 5); g.fill(); g.fillStyle = "#fff6de"; g.fillText(t, x + 6, y + 18); } };
    if (!game) { g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(i0), T); g.lineTo(X(i0), Y(0)); g.stroke(); g.setLineDash([]); }
    if (game || i0 < to) dot(i0, "#ff4b33", game ? "" : "여기서 샀다면"); if (sold != null) dot(sold, "#16b892", "팔았다"); if (game && sold == null) dot(to, "#ffb81c", "");
  }
  function calc() {
    const h = holding(i0, P.length - 1), v = h.coin * P.at(-1), diff = v - h.paid, [y, m] = ym(i0), pc = pct(v, h.paid);
    $("#label").textContent = mode === "once" ? `${name(i0)}에 ${korean(money())}어치 샀다면 지금` : `${name(i0)}부터 매달 ${korean(money())}씩 샀다면 지금`;
    $("#value").textContent = near(v); $("#rate").textContent = pc; $("#rate").className = diff >= 0 ? "up" : "down"; $("#rate").hidden = !h.paid;
    $("#sub").textContent = !h.paid ? "넣을 돈을 적어 주세요." : diff >= 0 ? `넣은 돈 ${korean(h.paid)}, 안 사서 놓친 돈 ${near(diff)}` : `넣은 돈 ${korean(h.paid)}, 안 사서 지킨 돈 ${near(-diff)}. 이건 무죄예요.`;
    slider.setAttribute("aria-valuetext", name(i0)); $("#whenText").textContent = `${y}년 ${m}월`; $("#buyPrice").textContent = `그달 말 1비트코인 ${near(P[i0])}`; if (!game) draw();
  }
  const sizeSlider = () => { slider.max = P.length - 2; slider.value = i0; };
  slider.addEventListener("input", () => { i0 = +slider.value; calc(); });
  $$("[data-at]").forEach((b) => b.addEventListener("click", () => { i0 = +b.dataset.at; slider.value = i0; calc(); }));
  $$("[data-amt]").forEach((b) => b.addEventListener("click", () => { amt.value = (+b.dataset.amt).toLocaleString("ko-KR"); calc(); }));
  amt.addEventListener("input", () => { const n = money(); amt.value = n ? n.toLocaleString("ko-KR") : ""; calc(); });
  $$("[name=mode]").forEach((r) => r.addEventListener("change", () => { mode = r.value; calc(); }));

  // 버티기 게임: 산 달부터 한 달씩 보여 주고, 팔면 그달 시세로 끝난다.
  function start() {
    if (!money()) return amt.focus(); game = { i: i0, peak: 0, worst: 0, sold: null, base: money() / P[i0], last: 0, wait: Math.max(90, Math.min(260, 21000 / (P.length - i0))) };
    $("#setup").hidden = true; $("#play").hidden = false; $("#end").hidden = true; $("#sell").disabled = false; $("#resbox").hidden = true; $("#live").hidden = false; $("#sell").focus({ preventScroll: true });
    $("#stage").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); game.last = performance.now() + 500; raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!game || game.sold != null) return;
    if (now - game.last >= game.wait) {
      game.last = now; game.i++; const v = game.base * P[game.i]; if (v > game.peak) game.peak = v; const dd = v / Math.max(game.peak, money()) - 1; game.worst = Math.min(game.worst, dd);
      $("#gName").textContent = name(game.i); $("#gVal").textContent = near(v); const r = v / money() - 1;
      $("#gMsg").textContent = dd < -.7 ? `꼭대기에서 ${Math.round(-dd * 100)}% 빠졌어요. 아직 안 팔았어요?` : dd < -.45 ? `꼭대기보다 ${Math.round(-dd * 100)}% 낮아요. 속이 쓰려요.` : r > 50 ? `산 값의 ${Math.round(r + 1)}배예요. 손가락이 떨려요.` : r > 4 ? `산 값의 ${Math.round(r + 1)}배예요. 이쯤이면 팔까요?` : r > .8 ? "거의 두 배예요. 팔고 싶죠?" : r < -.2 ? `산 값보다 ${Math.round(-r * 100)}% 낮아요. 더 떨어질까요?` : "아직은 조용해요."; draw(game.i);
      if (game.i >= P.length - 1) return finish(false);
    }
    raf = requestAnimationFrame(tick);
  }
  function finish(did) {
    cancelAnimationFrame(raf); game.sold = game.i; const s = game.i, a = money(), got = game.base * P[s], hold = game.base * P.at(-1); let top = i0; for (let i = i0; i < P.length; i++) if (P[i] > P[top]) top = i; const best = game.base * P[top];
    draw(P.length - 1, s); $("#sell").disabled = true; $("#play").hidden = true; const share = best ? Math.round(got / best * 100) : 0, months = s - i0;
    const T = !did ? "끝까지 버틴 사람" : share >= 90 ? "꼭대기 근처에서 판 사람" : got < a * .98 ? "무서워서 던진 사람" : hold < got ? "잘 내린 사람" : months <= 6 ? "반년을 못 버틴 사람" : got > a * 5 ? "먹을 만큼 먹은 사람" : "너무 일찍 내린 사람";
    $("#eTitle").textContent = T; $("#eGot").textContent = near(got); $("#eRate").textContent = `${name(i0)} ${korean(a)} → ${did ? name(s) + "에 팔기" : "지금까지"} (${pct(got, a)})`;
    const rows = [["내가 손에 쥔 돈", got, "#ffb81c"], ["지금까지 들고 있었다면", hold, "#2aa9e0"], [`꼭대기(${name(top)})에 팔았다면`, best, "#16b892"]], mx = Math.max(...rows.map((r) => r[1]));
    $("#eBars").replaceChildren(...rows.map(([n, v, c]) => el("div", { class: "eb" }, el("p", {}, el("span", {}, n), el("b", {}, near(v))), el("div", { class: "bar" }, el("i", { style: { width: Math.max(1, v / mx * 100) + "%", background: c } })))));
    $("#eNote").textContent = `버틴 기간 ${Math.floor(months / 12) ? Math.floor(months / 12) + "년 " : ""}${months % 12}개월. 그동안 꼭대기에서 가장 많이 빠진 건 ${Math.round(-game.worst * 100)}%였어요.`; $("#end").hidden = false; $("#gName").textContent = did ? `${name(s)}에 팔았어요` : "오늘까지 버텼어요"; $("#gVal").textContent = near(got); $("#gMsg").textContent = did ? "그 뒤로는 이렇게 움직였어요." : "한 번도 안 팔았어요."; $("#end").focus({ preventScroll: true });
    game.text = `비트코인 버티기: 나는 "${T}"\n${name(i0)}에 산 ${korean(a)}을 ${did ? `${name(s)}에 팔아` : "끝까지 들고"} ${near(got)}이 됐어요. 너는 언제 팔 것 같아?`;
  }
  $("#go").addEventListener("click", start); $("#sell").addEventListener("click", () => game?.i > i0 && finish(true)); $("#again").addEventListener("click", () => { game = null; start(); });
  $("#back").addEventListener("click", () => { game = null; $("#setup").hidden = $("#resbox").hidden = false; $("#end").hidden = $("#live").hidden = true; calc(); });
  $("#shareEnd").addEventListener("click", () => share(game.text));
  $("#shareCalc").addEventListener("click", () => share(`${$("#label").textContent} ${$("#value").textContent} (${$("#rate").textContent}). 너는 언제 샀어야 했을까?`));
  new ResizeObserver(() => { cv.width = 0; game ? draw(game.sold != null ? P.length - 1 : game.i, game.sold) : draw(); }).observe(cv); document.fonts?.ready.then(() => !game && draw());
  sizeSlider(); calc();
  // 새 시세가 있으면 바꿔 끼운다. 실패하면 저장해 둔 값으로 계산한다.
  fetch("https://api.bithumb.com/v1/candles/months?market=KRW-BTC&count=200").then((r) => r.ok ? r.json() : Promise.reject()).then((d) => {
    const n = d.reverse().map((x) => +x.trade_price); if (game || n.length < P.length || n.length > 199 || !d[0].candle_date_time_kst.startsWith("2013-12") || n.some((x) => !(x > 0))) return;
    P = n; live = true; sizeSlider(); calc(); $("#fresh").textContent = "마지막 시세는 방금 빗썸에서 받은 값이에요.";
  }).catch(() => {}).finally(() => { if (!live) $("#fresh").textContent = `마지막 시세는 ${LAST} 값이에요.`; });
};
const at = (y, m) => (y - 2013) * 12 + m - 12, k = (n) => Math.round(n).toLocaleString("ko-KR");
const rows = Array.from({ length: 13 }, (_, n) => 2014 + n).map((y) => { const p = P[at(y, 1)], v = 1e6 * P.at(-1) / p, r = (v / 1e6 - 1) * 100; return `<tr><th scope="row">${y}년 1월</th><td>${k(p / 10)}만원</td><td>${k(v / 1e4)}만원</td><td>${r > 0 ? "+" : ""}${k(r)}%</td></tr>`; }).join("");
const faq = [["어떤 시세로 계산하나요?", "빗썸 원화 시장의 월봉 종가, 그러니까 그달 마지막 거래 가격입니다. 2013년 12월부터 있어서 그 이전은 고를 수 없습니다."], ["매달 샀다면은 어떻게 계산하나요?", "고른 달부터 지난달까지 매달 마지막 시세로 같은 금액을 샀다고 보고, 모인 비트코인을 지금 시세로 바꿉니다."], ["수수료와 세금도 들어 있나요?", "아니요. 거래 수수료와 세금은 뺐습니다. 실제로 손에 쥐는 돈은 조금 더 적습니다."]];
write("bit", page({
  slug: "bit", image: "/tools/bit/og.jpg", name: "비트코인 안 산 죄", cat: "FinanceApplication", faq, title: "비트코인 그때 샀다면 지금 얼마? | 버티기 게임",
  desc: "2013년 12월부터 원하는 달을 고르면 그때 산 비트코인이 지금 얼마인지 원화 시세로 계산해요. 산 뒤에 팔지 않고 버틸 수 있는지 실제 시세로 해 보는 게임도 있어요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:14px}
#stage{scroll-margin-top:8px;border:2px solid var(--ink);border-radius:14px;background:var(--paper);overflow:hidden}
#top{padding:16px 18px 4px;min-height:128px}#top p{margin:0}#top .big{font-size:clamp(30px,8vw,46px);display:inline-block;margin:2px 10px 2px 0}
#rate{font:800 20px var(--font-latin);padding:3px 9px;border-radius:7px;white-space:nowrap;vertical-align:8px}#rate.up{background:#ffd9d2;color:#9c1f0d}#rate.down{background:#d5ecf8;color:#0b5278}
#chart{display:block;width:100%;height:200px}#play{min-height:440px}@media(min-width:820px){#chart{height:360px}}
#whenText{font:400 26px var(--font-display)}.when{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0 10px}.when small{margin:0!important}
.quick{display:flex;flex-wrap:wrap;gap:6px}.when~.quick{display:grid;grid-template-columns:1fr 1fr}.quick .btn{min-height:44px;padding:6px 12px;font-size:16px;flex:1 1 auto;border-width:1.5px;border-radius:9px}
#sell{background:var(--coral);color:var(--ink);min-height:84px;font-size:32px}#end{outline:0}#eTitle{font:400 32px/1.25 var(--font-display);margin:0}
.eb p{display:flex;justify-content:space-between;gap:10px;margin:0 0 4px}.eb b{font-family:var(--font-latin);white-space:nowrap}.eb .bar{height:18px}
</style>`,
  body: `<h1>비트코인 안 산 죄</h1><p class="lede">그때 샀다면 지금 얼마일까요? 안 팔고 버틸 수는 있었을까요?</p>
<div class="cols"><div id="stage"><div id="top"><div id="resbox" aria-live="polite"><p id="label"></p><p class="big" id="value"></p><span id="rate"></span><p id="sub"></p></div><div id="live" hidden><p id="gName">시작!</p><p class="big" id="gVal"></p><p id="gMsg">곧 시작해요.</p></div></div><canvas id="chart" role="img" aria-label="비트코인 원화 시세 그래프"></canvas></div>
<div><div id="setup" class="stack"><div><div class="when"><label class="lab" for="when" style="margin:0">산 때 <span id="whenText"></span></label><small class="hint" id="buyPrice"></small></div><input type="range" id="when" min="0" max="155" value="37"><div class="quick"><button class="btn" data-at="13">2015년 1월</button><button class="btn" data-at="48">2017년 12월</button><button class="btn" data-at="75">2020년 3월</button><button class="btn" data-at="95">2021년 11월</button></div></div>
<div class="f"><label for="amt">넣을 돈</label><div class="in"><input id="amt" type="text" inputmode="numeric" autocomplete="off" value="1,000,000"><span class="u">원</span></div><div class="quick" style="margin-top:8px"><button class="btn" data-amt="100000">10만</button><button class="btn" data-amt="1000000">100만</button><button class="btn" data-amt="10000000">1,000만</button></div></div>
<fieldset class="f"><legend class="sr">사는 방법</legend><div class="seg"><label><input type="radio" name="mode" value="once" checked><span>한 번에 사기</span></label><label><input type="radio" name="mode" value="dca"><span>매달 사기</span></label></div></fieldset>
<button class="btn main wide huge" id="go">그때로 가서 버텨 보기</button><button class="btn wide" id="shareCalc">결과 보내기</button></div>
<div id="play" hidden><button class="btn wide huge" id="sell">지금 팔기</button><p class="hint" style="text-align:center">한 달이 휙휙 지나가요. 안 누르면 오늘까지 버티는 거예요.</p></div>
<div id="end" class="stack" tabindex="-1" hidden><div class="dark"><p style="margin:0">나는</p><p id="eTitle"></p><p class="big" id="eGot"></p><p id="eRate" style="margin:0"></p></div><div id="eBars" class="stack"></div><p id="eNote"></p><button class="btn main wide huge" id="shareEnd">친구도 시켜 보기</button><div class="row"><button class="btn" id="again">다시 버티기</button><button class="btn" id="back">다른 때 고르기</button></div></div><p id="toast" class="toast" role="status"></p></div></div>
${AD}
<section><h2>해마다 1월에 100만원어치 샀다면</h2><p>2026년 12월 22일 시세 ${k(P.at(-1) / 10)}만원으로 계산한 표예요. 언제 샀는지에 따라 손해인 해도 있어요.</p><div class="scroll"><table><thead><tr><th scope="col">산 때</th><th scope="col">1비트코인</th><th scope="col">지금 가치</th><th scope="col">수익률</th></tr></thead><tbody>${rows}</tbody></table></div></section>
<section class="prose"><h2>왜 그때 못 팔고, 못 버텼을까</h2><p>지나고 보면 그래프는 쉬워 보여요. 하지만 2017년 12월 말에 산 사람은 1년 뒤 77% 떨어진 값을 봐야 했고, 원금을 되찾은 건 2020년 11월이었어요(월말 시세 기준).</p><p>게임에서 일찍 팔았다면 이상한 게 아니에요. 앞날을 모르는 채로 들고 있는 일은 원래 어려워요.</p></section>
${nextList([["house", "집 못 산 죄 재판", "그때 집을 안 산 나에게 판결을 내려요."], ["invest", "사기 전 30초 멈춤", "충동으로 사려는 순간에 여는 점검표예요."], ["specific", "내 자산 화물선", "코인이 짐칸을 얼마나 차지하는지 보세요."]])}
${faqList(faq)}
<section class="src"><p>시세 출처: <a href="https://apidocs.bithumb.com/" rel="noopener">빗썸 공개 API</a> KRW-BTC 월봉 종가. <span id="fresh"></span> 페이지를 열 때 빗썸에서 시세만 받아 오고, 입력한 값은 보내지 않아요. 재미로 보는 과거 계산이고 투자 권유가 아니에요.</p></section>`,
  script: `<script type="module">import { $, $$, el, share, korean, calm } from "${ver("/assets/kit/kit.js")}";\n(${app})(${JSON.stringify(P)});</script>`,
}));
