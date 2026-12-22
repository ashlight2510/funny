// 술병 벽 (술값 계산기). node scripts/apps/drink.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const app = () => {
  const KIND = { soju: ["#2f9e63", "#fffdf6"], beer: ["#8a4b1f", "#ffb81c"], wine: ["#5c1f2e", "#fff6de"], high: ["#e3a13a", "#fffdf6"] }, W = 360, H = 250, cv = $("#wall"), g = cv.getContext("2d");
  let kind = "soju", shown = 0, raf = 0, goal = 0, off = 0, text = ""; const per = $("#per"), yrs = $("#yrs"), less = $("#less"), price = $("#price"), rate = $("#rate"), won1 = () => Math.min(1e7, +price.value.replace(/\D/g, "") || 0), near = (n) => korean(n >= 1e6 ? Math.round(n / 1e4) * 1e4 : Math.round(n / 100) * 100);
  // 매달 말 넣고 월 복리로 불린 금액
  const grow = (m, months, r) => { const i = r / 1200; return i ? m * ((1 + i) ** months - 1) / i : m * months; };
  let grid = { rows: 1, col: 1, w: 20, h: 60 };
  function layout(n) { let best = { h: 0 }; for (let rows = 1; rows <= 7; rows++) { const h = (H - 14) / rows - 9, w = h * .34, col = Math.floor((W - 24) / w), need = Math.ceil(n / rows); if (need <= col && h > best.h) best = { rows, col: need, w: Math.min((W - 24) / need, w * 1.35), h }; } return best.h ? best : { rows: 7, col: Math.ceil(n / 7), w: (W - 24) / Math.ceil(n / 7), h: (H - 14) / 7 - 9 }; }
  function bottle(x, y, h, gold) {
    const w = h * .29, [c, l] = KIND[kind]; g.save(); g.translate(x, y); g.lineWidth = Math.max(1, h * .025); g.strokeStyle = "#0e2230"; if (gold) { const r = Math.min(w * .62, h * .2); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, -r * .5 - i * r * .75, r, r * .5, 0, 0, 7); g.fillStyle = "#ffb81c"; g.fill(); g.stroke(); } g.restore(); return; }
    g.beginPath(); const nk = kind === "wine" ? .15 : .19, sh = kind === "wine" ? .62 : .56; g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h * sh); g.quadraticCurveTo(-w / 2, -h * (sh + .14), -w * nk, -h * (sh + .22)); g.lineTo(-w * nk, -h * .96); g.lineTo(w * nk, -h * .96); g.lineTo(w * nk, -h * (sh + .22)); g.quadraticCurveTo(w / 2, -h * (sh + .14), w / 2, -h * sh); g.lineTo(w / 2, 0); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); g.fillStyle = l; g.fillRect(-w * .42, -h * .4, w * .84, h * .22); g.fillStyle = "#0e2230"; g.fillRect(-w * (nk + .03), -h, w * (nk * 2 + .06), h * .07); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-w * .33, -h * sh, w * .1, h * .12); g.restore();
  }
  function view() {
    const d = Math.min(devicePixelRatio || 1, 2) * cv.clientWidth / W, w = Math.round(W * d); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#f2c9a0"; g.fillRect(0, 0, W, H); const { rows, col, w: bw, h } = grid, rh = (H - 14) / rows;
    for (let r = 0; r < rows; r++) { const y = 14 + (r + 1) * rh - 7; g.fillStyle = "#7a4526"; g.fillRect(6, y, W - 12, 6); g.fillStyle = "#4e2a16"; g.fillRect(6, y + 5, W - 12, 2); }
    const x0 = (W - col * bw) / 2, gold = Math.round(goal * off); for (let i = 0; i < shown; i++) { const r = rows - 1 - Math.floor(i / col), y = 14 + (r + 1) * rh - 7; bottle(x0 + (i % col + .5) * bw, y, h, i >= goal - gold); }
  }
  function fill() { cancelAnimationFrame(raf); if (calm) { shown = goal; return view(); } shown = Math.min(shown, goal); const from = shown, t0 = performance.now(), D = Math.min(1400, 300 + (goal - from) * 12), f = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / D)); shown = Math.round(from + (goal - from) * k); view(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function calc() {
    const p = +per.value, y = +yrs.value, n = Math.round(p * 12 * y), sum = n * won1(), unit = Math.max(1, Math.ceil(n / 120)), r = +rate.value; less.max = p; if (+less.value > p) less.value = p; const k = +less.value, months = y * 12, save = grow(k * won1(), months, r), put = k * won1() * months;
    goal = Math.max(1, Math.round(n / unit)); off = k / p; grid = layout(goal); $("#perN").textContent = `${p}번`; $("#yrsN").textContent = `${y}년`; $("#lessN").textContent = `${k}번`; $("#rateN").textContent = `${r}%`; for (const [e, t] of [[per, `한 달 ${p}번`], [yrs, `${y}년`], [less, `한 달 ${k}번`], [rate, `연 ${r}%`]]) e.setAttribute("aria-valuetext", t);
    $("#sum").textContent = near(sum); $("#msg").textContent = won1() ? `${y}년 동안 술자리 ${n.toLocaleString("ko-KR")}번. ${unit > 1 ? `병 하나가 술자리 ${unit}번이에요.` : "병 하나가 술자리 한 번이에요."}` : "한 번에 쓰는 돈을 적어 주세요."; $("#past").textContent = r ? `그 돈을 매달 연 ${r}%로 불렸다면 ${near(grow(p * won1(), months, r))}` : `한 푼도 안 쓰고 모았다면 ${near(sum)}`;
    $("#save").textContent = k ? near(save) : "0원"; $("#saveS").textContent = k ? `앞으로 ${y}년 동안 한 달에 ${k}번 덜 마시면 넣는 돈 ${near(put)}${r ? `, 불어난 돈 ${near(save - put)}` : ""}. 금색 동전이 그만큼이에요.` : "막대를 움직이면 병이 동전으로 바뀌어요.";
    const night = Math.floor(n / 7); text = `내 술병 벽: ${y}년 동안 술자리 ${n.toLocaleString("ko-KR")}번, ${near(sum)}!\n${night >= 4 ? `매일 마셨다면 ${night >= 52 ? (n / 365).toFixed(1) + "년 동안" : night + "주 동안"} 내리 마신 셈이에요. ` : ""}네 벽은 몇 층이야?`; fill();
  }
  for (const e of [per, yrs, less, rate]) e.addEventListener("input", calc); price.addEventListener("input", () => { const n = won1(); price.value = n ? n.toLocaleString("ko-KR") : ""; calc(); }); $$("[name=kind]").forEach((r) => r.addEventListener("change", () => { kind = r.value; shown = 0; calc(); })); $("#send").addEventListener("click", () => share(text)); new ResizeObserver(view).observe(cv); calc();
};
const faq = [["1회 비용에는 무엇을 넣나요?", "술값, 안주, 2차, 택시비처럼 그날 술자리 때문에 쓴 돈을 모두 넣으면 실제에 가깝습니다."], ["불린 금액은 어떻게 계산하나요?", "매달 말에 같은 금액을 넣고 달마다 복리로 불렸다고 계산합니다. 세금과 수수료는 빼지 않았고, 수익률은 직접 정한 가정입니다."], ["병 개수가 실제 마신 병 수인가요?", "아니요. 병 하나는 술자리 한 번입니다. 술자리가 120번을 넘으면 병 하나에 여러 번을 묶어 보여 줍니다."]];
const range = (id, l, a) => `<div><label class="lab" for="${id}">${l} <b id="${id}N"></b></label><input type="range" id="${id}" ${a}></div>`;
write("drink", page({
  slug: "drink", image: "/tools/drink/og.jpg", name: "술병 벽", cat: "LifestyleApplication", faq, title: "술값 계산기 | 지금까지 마신 술, 벽 하나를 채울까",
  desc: "한 달 술자리 횟수와 한 번에 쓰는 돈을 넣으면 지금까지 쓴 술값을 계산하고 술병으로 벽을 채워요. 한 달에 한 번만 덜 마시면 얼마가 모이는지도 바로 볼 수 있어요.",
  head: `<style>.k .lede{margin-bottom:12px}#box{border:2px solid var(--ink);border-radius:14px;overflow:hidden}#wall{display:block;width:100%;aspect-ratio:360/250}#res{background:var(--ink);color:var(--paper);padding:14px 18px 16px}#res p{margin:0}#res .big{color:var(--sun);margin:0 0 2px}.lab b{font:800 20px var(--font-latin)}#save{font:800 34px/1.2 var(--font-latin);margin:4px 0}.r2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.k .panel .lab{margin-bottom:2px}</style>`,
  body: `<h1>술병 벽</h1><p class="lede">술자리 한 번에 병 하나. 내 벽은 얼마나 찼을까요?</p>
<div class="cols"><div><div id="box"><canvas id="wall" role="img" aria-label="술자리 횟수만큼 술병이 놓인 선반"></canvas><div id="res" aria-live="polite"><p>지금까지 쓴 술값</p><p class="big" id="sum"></p><p id="msg"></p><p id="past"></p></div></div></div>
<div class="stack"><fieldset><legend class="sr">술 종류</legend><div class="seg">${[["soju", "소주"], ["beer", "맥주"], ["wine", "와인"], ["high", "하이볼"]].map(([v, t], i) => `<label><input type="radio" name="kind" value="${v}"${i ? "" : " checked"}><span>${t}</span></label>`).join("")}</div></fieldset>
<div class="r2">${range("per", "한 달에", 'min="1" max="30" value="4"')}${range("yrs", "마신 기간", 'min="1" max="40" value="7"')}</div>
<div class="f"><label for="price">한 번에 쓰는 돈</label><div class="in"><input id="price" type="text" inputmode="numeric" autocomplete="off" value="45,000"><span class="u">원</span></div></div>
<div class="panel">${range("less", "한 달에 덜 마신다면", 'min="0" max="4" value="1"')}<p id="save"></p><p id="saveS"></p>${range("rate", "모은 돈의 연 수익률", 'min="0" max="10" step="0.5" value="3"')}</div>
<button class="btn main wide huge" id="send">친구 벽과 비교하기</button><p id="toast" class="toast" role="status"></p></div></div>
${AD}
<section><h2>한 달에 한 번 줄이면 모이는 돈</h2><p>한 번에 45,000원을 쓴다고 보고, 줄인 돈을 매달 연 3%로 불렸을 때예요.</p><div class="scroll"><table><thead><tr><th scope="col">기간</th><th scope="col">한 번 줄이기</th><th scope="col">두 번 줄이기</th></tr></thead><tbody>${[1, 3, 5, 10, 20].map((y) => { const f = (m) => Math.round(m * ((1 + .0025) ** (y * 12) - 1) / .0025 / 1e4).toLocaleString("ko-KR") + "만원"; return `<tr><th scope="row">${y}년</th><td>${f(45000)}</td><td>${f(90000)}</td></tr>`; }).join("")}</tbody></table></div></section>
<section class="prose"><h2>덜 마시려면 먼저 줄일 것</h2><p>술자리 자체보다 2차와 택시비가 더 클 때가 있어요. 첫 자리에서 일어나는 날을 한 달에 하루만 정해 보세요.</p><p>술을 줄이고 싶은데 마음대로 되지 않는다면 정신건강 위기상담전화 1577-0199나 가까운 중독관리통합지원센터에 이야기해 볼 수 있어요.</p></section>
${nextList([["alcohol", "알코올 MBTI", "술자리에서 나는 어떤 사람일까요?"], ["cafe", "커피 컵 탑", "술 말고 커피는 어디까지 쌓였을까요?"], ["nospend", "안 산 것 저금통", "오늘 안 간 술자리 값을 병에 넣어 두세요."]])}
${faqList(faq)}
<section class="src"><p>입력한 값은 저장하거나 서버로 보내지 않아요. 19세 미만은 술을 살 수 없어요.</p></section>`,
  script: `<script type="module">import { $, $$, share, korean, calm } from "${ver("/assets/kit/kit.js")}";\n(${app})();</script>`,
}));
