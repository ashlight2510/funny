// 손금 따라 그리기: 사진이나 그림 손 위에 세 선을 직접 그리면, 그 선의 길이 비율과 굽은 정도로 풀이한다.
import { AD, nextList, faqList } from "../kit/shell.mjs"; import { run, make, TOAST } from "./fortune-common.mjs";
const DATA = {
  // 선: [이름, 색, 안내, 본보기 점(0~100 좌표)]
  L: [
    ["감정선", "#d93622", "새끼손가락 아래에서 시작해 가운뎃손가락 쪽으로 가는 맨 윗줄", [[78, 50], [66, 53], [54, 52], [44, 47], [38, 42]]],
    ["두뇌선", "#0b6f9c", "엄지와 검지 사이에서 시작해 손바닥을 가로지르는 가운뎃줄", [[26, 56], [38, 58], [50, 61], [62, 66], [71, 72]]],
    ["생명선", "#0c7f61", "두뇌선 옆에서 시작해 엄지 뿌리를 감싸며 내려가는 줄", [[26, 58], [37, 63], [44, 72], [45, 82], [41, 92]]],
  ],
  // 고르기용 본보기: 길고 굽은 / 길고 곧은 / 짧고 굽은 / 짧고 곧은
  P: [
    [["길고 굽은", [[79, 51], [68, 55], [55, 54], [43, 48], [36, 40]]], ["길고 곧은", [[79, 50], [65, 50], [50, 49], [33, 48]]], ["짧고 굽은", [[78, 51], [69, 54], [60, 53], [53, 46]]], ["짧고 곧은", [[78, 50], [68, 50], [56, 49]]]],
    [["길고 굽은", [[26, 55], [40, 56], [55, 61], [67, 70], [74, 80]]], ["길고 곧은", [[26, 56], [42, 58], [60, 61], [78, 64]]], ["짧고 굽은", [[26, 56], [36, 56], [46, 60], [53, 67]]], ["짧고 곧은", [[26, 56], [38, 58], [52, 60]]]],
    [["크게 감싸는", [[26, 58], [40, 62], [50, 71], [52, 82], [45, 94]]], ["곧게 내려가는", [[26, 58], [32, 66], [36, 76], [39, 90]]]],
  ],
  heart: { // 감정선 [별명 뒤, 제목, 풀이]
    LC: ["난로", "마음을 넉넉히 내주는 선", "좋아하면 표가 나고, 챙겨 주는 데서 기쁨을 느끼는 편으로 읽어요. 서운함도 따뜻할 때 말해야 덜 식어요."],
    LS: ["등대", "한결같이 비추는 선", "표현은 담백해도 오래 지켜보는 편으로 읽어요. 가끔은 불빛을 깜빡여 주세요. 말로 해야 아는 사람도 많아요."],
    SC: ["불꽃놀이", "확 피었다 쉬는 선", "빠져들 때 온 마음을 쓰고, 그다음엔 혼자 식히는 시간이 필요한 편으로 읽어요. 쉬러 간다고 미리 말해 두면 좋아요."],
    SS: ["보온병", "겉은 차분, 속은 뜨끈한 선", "마음을 쉽게 열지 않지만 한번 연 사람에게는 오래 따뜻한 편으로 읽어요. 뚜껑은 천천히 열어도 돼요."],
  },
  head: {
    LC: ["상상이 끝없는", "멀리까지 그려 보는 선", "생각이 옆길로 새면서 재미있는 걸 찾아내는 편으로 읽어요. 떠오른 것은 세 줄만 적어 두세요."],
    LS: ["끝까지 따져 보는", "차근차근 파고드는 선", "이유를 알아야 움직이는 편으로 읽어요. 80%쯤 알았으면 일단 시작해도 늦지 않아요."],
    SC: ["느낌으로 아는", "감이 먼저 오는 선", "설명은 나중에 붙고 답이 먼저 오는 편으로 읽어요. 중요한 일은 하룻밤 재워서 감을 한 번 더 확인하세요."],
    SS: ["바로 해치우는", "짧고 굵게 정하는 선", "고민보다 행동이 빠른 편으로 읽어요. 보내기 버튼 앞에서만 셋을 세 보세요."],
  },
  life: { C: ["넓게 도는 생명선", "여기저기 기운을 나눠 주는 편으로 읽어요. 약속 사이에 빈칸을 하나씩 넣어 두세요."], S: ["곧게 내려가는 생명선", "힘을 아껴 쓸 데에 쓰는 편으로 읽어요. 혼자 쉬는 시간이 충전기예요."] },
  gap: ["생명선과 두뇌선이 붙어서 시작해요. 살펴보고 움직이는 조심성으로 읽어요.", "생명선과 두뇌선이 떨어져서 시작해요. 일단 해 보는 독립심으로 읽어요."],
};
function app(K, H, D) {
  const { $, el, share, toast, store, calm } = K, cv = $("#cv"), g = cv.getContext("2d"), W = 600, Hh = 720; cv.width = W; cv.height = Hh; let img = null, rot = 0, flip = false, zoom = 1, step = 0, lines = [null, null, null], cur = null, done = false;
  const enc = (ls) => ls.map((l) => thin(l, 9).map(([x, y]) => [x, y].map((v) => Math.max(0, Math.min(1295, Math.round(v * 12.9))).toString(36).padStart(2, "0")).join("")).join("")).join("");
  const dec = (s) => { if (!/^[0-9a-z]{108}$/.test(s || "")) return null; const p = s.match(/.{4}/g).map((q) => [parseInt(q.slice(0, 2), 36) / 12.9, parseInt(q.slice(2), 36) / 12.9]); return [p.slice(0, 9), p.slice(9, 18), p.slice(18)]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.2), len = (l) => l.slice(1).reduce((s, p, i) => s + dist(l[i], p), 0);
  function thin(l, n) { const tot = len(l), out = [l[0]]; let acc = 0, k = 1; for (let i = 1; i < l.length && k < n - 1; i++) { const d = dist(l[i - 1], l[i]); while (d && acc + d >= tot * k / (n - 1) && k < n - 1) { const t = (tot * k / (n - 1) - acc) / d; out.push([l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t]); k++; } acc += d; } while (out.length < n - 1) out.push(l.at(-1)); out.push(l.at(-1)); return out; }
  const bend = (l) => { const a = l[0], b = l.at(-1), ax = b[0] - a[0], ay = (b[1] - a[1]) * 1.2, L = Math.hypot(ax, ay) || 1; return Math.max(...l.map((p) => Math.abs(ax * (p[1] - a[1]) * 1.2 - ay * (p[0] - a[0])) / L)) / L; };
  const friend = dec(H.hash().get("h")), last = dec(store.get("ff-hand", null));
  function hand(c, w, h) { // 그림 손바닥
    const X = w / 100, Y = h / 100; c.save(); c.scale(X, Y); c.fillStyle = "#ffd9b8"; c.strokeStyle = "#0e2230"; c.lineWidth = .7; c.lineJoin = "round"; c.beginPath(); c.moveTo(30, 99); c.bezierCurveTo(29, 90, 22, 84, 17, 74); c.bezierCurveTo(12, 65, 6, 60, 3, 53); c.bezierCurveTo(1, 47, 8, 44, 12, 48); c.bezierCurveTo(17, 52, 20, 56, 24, 56);
    c.bezierCurveTo(25, 46, 23, 28, 23, 16); c.bezierCurveTo(23, 9, 33, 9, 34, 16); c.bezierCurveTo(35, 24, 36, 32, 37, 38); c.bezierCurveTo(37, 28, 37, 16, 39, 7); c.bezierCurveTo(41, 1, 50, 1, 51, 8); c.bezierCurveTo(52, 18, 51, 28, 51.5, 38); c.bezierCurveTo(53, 30, 55, 20, 57, 12); c.bezierCurveTo(60, 6, 68, 8, 67, 15); c.bezierCurveTo(66, 24, 65, 33, 65, 42); c.bezierCurveTo(68, 36, 72, 28, 75, 23); c.bezierCurveTo(79, 18, 86, 22, 84, 28); c.bezierCurveTo(82, 38, 82, 48, 82, 58); c.bezierCurveTo(82, 74, 78, 84, 74, 99); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(143,80,40,.55)"; c.lineWidth = .5; for (const [x, y, k] of [[25, 27, 8], [40, 20, 9], [56, 23, 8], [73, 34, 7]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k / 2, y + 1, x + k, y); c.stroke(); } c.restore(); }
  function stroke(c, l, col, w, h, { lw = 7, dash = null, halo = true, alpha = 1 } = {}) { if (!l || l.length < 2) return; c.save(); c.globalAlpha = alpha; c.lineCap = c.lineJoin = "round"; if (dash) c.setLineDash(dash); const path = () => { c.beginPath(); c.moveTo(l[0][0] * w / 100, l[0][1] * h / 100); for (let i = 1; i < l.length - 1; i++) { const mx = (l[i][0] + l[i + 1][0]) / 2, my = (l[i][1] + l[i + 1][1]) / 2; c.quadraticCurveTo(l[i][0] * w / 100, l[i][1] * h / 100, mx * w / 100, my * h / 100); } const e = l.at(-1); c.lineTo(e[0] * w / 100, e[1] * h / 100); }; if (halo) { path(); c.strokeStyle = "#fffdf6"; c.lineWidth = lw + 5; c.stroke(); } path(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.restore(); }
  function draw() { g.clearRect(0, 0, W, Hh); g.fillStyle = "#fff6de"; g.fillRect(0, 0, W, Hh);
    if (img) { const r = rot % 2, iw = r ? img.height : img.width, ih = r ? img.width : img.height, s = Math.max(W / iw, Hh / ih) * zoom; g.save(); g.translate(W / 2, Hh / 2); if (flip) g.scale(-1, 1); g.rotate(rot * Math.PI / 2); g.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s); g.restore(); } else hand(g, W, Hh);
    if (friend && done) friend.forEach((l) => stroke(g, l, "#0e2230", W, Hh, { dash: [3, 13], lw: 6, halo: false }));
    if (!done && step < 3 && !cur) stroke(g, D.L[step][3], D.L[step][1], W, Hh, { dash: [4, 15], alpha: .75, halo: !!img });
    lines.forEach((l, i) => stroke(g, l, D.L[i][1], W, Hh)); if (cur) stroke(g, cur, D.L[step][1], W, Hh); }
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100].map((v) => Math.max(0, Math.min(100, v))); };
  cv.addEventListener("pointerdown", (e) => { if (done || step > 2) return; try { cv.setPointerCapture(e.pointerId); } catch {} cur = [at(e)]; draw(); });
  cv.addEventListener("pointermove", (e) => { if (!cur) return; const p = at(e); if (dist(cur.at(-1), p) > 1) { cur.push(p); draw(); } });
  const up = () => { if (!cur) return; const l = cur; cur = null; if (len(l) < 14) { toast("선이 너무 짧아요. 처음부터 끝까지 한 번에 그어 주세요."); return draw(); } add(l); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { cur = null; draw(); });
  function add(l) { lines[step] = l; H.snd.tone(520 + step * 120, .15, .1); step++; step > 2 ? finish() : guide(); }
  function guide() { done = false; const [n, col, how] = D.L[step]; $("#gt").textContent = `${step + 1}/3 ${n}`; $("#gt").style.color = col; $("#gd").textContent = how + "이에요. 점선을 본보기 삼아 내 선을 따라 그으세요."; $("#presets").replaceChildren(...D.P[step].map(([t, l]) => el("button", { type: "button", class: "btn", onclick: () => add(l) }, t))); $("#undo").disabled = !step; $("#guide").hidden = false; $("#res").hidden = true; $("#photo").hidden = step > 0; draw(); H.hold($("#area")); }
  function read(ls) { const L = ls.map(len), B = ls.map(bend), key = (long, c) => (long ? "L" : "S") + (c ? "C" : "S"), hk = key(L[0] / L[2] > .75, B[0] > .1), dk = key(L[1] / L[2] > .84, B[1] > .07), lk = B[2] > .16 ? "C" : "S", gap = dist(ls[1][0], ls[2][0]) / L[2] > .14 ? 1 : 0; return { hk, dk, lk, gap, L, B, name: `${D.head[dk][0]} ${D.heart[hk][0]}` }; }
  function finish() { done = true; const r = read(lines); store.set("ff-hand", enc(lines)); draw(); H.snd.tone(784, .5, .12, "sine", 784, .1); $("#guide").hidden = true; const pct = (i) => Math.round(r.L[i] / r.L[2] * 100), b = (i) => `굽은 정도 ${Math.round(r.B[i] * 100)}`;
    const row = (i, t, x, m) => el("section", {}, el("h3", { style: { color: D.L[i][1] } }, `${D.L[i][0]}: ${t}`), el("p", {}, x), el("p", { class: "hint" }, m)), kids = [el("p", { class: "eye" }, "내 손금 별명"), el("h2", { id: "rn", tabindex: "-1" }, r.name), row(0, D.heart[r.hk][1], D.heart[r.hk][2], `생명선의 ${pct(0)}% 길이, ${b(0)}`), row(1, D.head[r.dk][1], D.head[r.dk][2], `생명선의 ${pct(1)}% 길이, ${b(1)}`), row(2, D.life[r.lk][0], D.life[r.lk][1], `${b(2)}. 생명선 길이는 수명과 관계없어요.`), el("p", { class: "gap" }, D.gap[r.gap])];
    if (friend) { const f = read(friend), diff = [0, 1, 2].map((i) => { const a = thin(lines[i], 9); return a.reduce((s, p, k) => s + dist(p, friend[i][k]), 0) / 9; }), k = diff.indexOf(Math.min(...diff)); kids.splice(2, 0, el("p", { class: "fr" }, `친구는 ‘${f.name}’예요. 셋 중 ${D.L[k][0]}이 가장 닮았어요. 검은 점선이 친구 손금이에요.`.replace(/’예요/, H.josa(f.name, "’이에요", "’예요").slice(f.name.length)))); }
    else if (last) { const p = read(last); if (p.name !== r.name) kids.splice(2, 0, el("p", { class: "fr" }, `지난번에는 ‘${p.name}’${H.josa(p.name, "이었", "였").slice(p.name.length)}어요. 어느 선이 달라졌을까요?`)); }
    $("#rb").replaceChildren(...kids); $("#res").hidden = false; H.hold($("#area")); $("#rn").focus({ preventScroll: true }); if (innerWidth < 820) $("#res").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }
  $("#file").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; try { const b = await createImageBitmap(f), s = Math.min(1, 1600 / Math.max(b.width, b.height)), c = el("canvas", { width: Math.round(b.width * s), height: Math.round(b.height * s) }); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); b.close(); img = c; rot = 0; flip = false; zoom = 1; $("#zoom").value = 1; $("#tools").hidden = false; draw(); H.hold($("#area")); toast("사진을 깔았어요. 엄지가 왼쪽에 오게 맞춘 뒤 그어 주세요."); } catch { toast("이 사진은 열 수 없어요. 다른 사진을 골라 주세요."); } e.target.value = ""; });
  $("#rot").addEventListener("click", () => { rot = (rot + 1) % 4; draw(); }); $("#flip").addEventListener("click", () => { flip = !flip; draw(); }); $("#zoom").addEventListener("input", (e) => { zoom = +e.target.value; draw(); }); $("#nophoto").addEventListener("click", () => { img = null; $("#tools").hidden = true; draw(); });
  $("#undo").addEventListener("click", () => { if (!step) return; step--; lines[step] = null; guide(); }); $("#redo").addEventListener("click", () => { step = 0; lines = [null, null, null]; guide(); $("#area").scrollIntoView({ block: "start" }); });
  $("#send").addEventListener("click", () => { const r = read(lines); share(`내 손금 별명은 ‘${r.name}’. 네 손금이랑 겹쳐 보자!`, H.link({ h: enc(lines) })); });
  $("#save").addEventListener("click", () => H.poster("songeum", (c, w, h) => { const r = read(lines); c.fillStyle = "#2aa9e0"; c.fillRect(0, 0, w, h); H.text(c, "내 손금 별명은", w / 2, 40, w, 48, { font: "Jua", align: "center" }); H.text(c, r.name, w / 2, 110, w - 80, 92, { font: "Black Han Sans", align: "center", lh: 1.2, max: 2 }); c.save(); c.translate(165, 330); hand(c, 750, 860); lines.forEach((l, i) => stroke(c, l, D.L[i][1], 750, 860, { lw: 11 })); c.restore(); c.fillStyle = "#0e2230"; c.fillRect(0, h - 110, w, 110); H.text(c, "내 손금도 따라 그려 보기  funnyfunny.cloud", w / 2, h - 96, w, 38, { font: "Jua", align: "center", color: "#fff6de" }); }));
  if (friend) { $("#from").hidden = false; }
  document.fonts?.ready.then(() => H.hold($("#area"))); guide();
}
const faq = [
  ["사진을 자동으로 분석하나요?", "아니요. 사진은 따라 그리기 쉽게 밑에 깔아 두는 용도예요. 풀이는 내가 그은 세 선의 길이 비율과 굽은 정도만 재서 골라요."],
  ["사진이 저장되거나 보내지나요?", "사진은 이 기기 화면에만 뜨고 저장하지도 보내지도 않아요. 화면을 닫으면 사라져요. 친구에게 보내는 링크와 저장 그림에는 그은 선만 들어가고 사진은 빠져요."],
  ["생명선이 짧으면 오래 못 사나요?", "아니요. 손금으로 수명이나 건강을 알 수 있다는 근거는 없어요. 이 앱도 그런 풀이는 하지 않아요."],
  ["왼손과 오른손 중 어느 쪽을 보나요?", "정답은 없어요. 흔히 쓰는 손은 지금의 모습, 다른 손은 타고난 모습이라고들 해요. 그림은 왼손바닥 모양이니 오른손은 사진을 깔고 ‘좌우 뒤집기’를 눌러 엄지가 왼쪽에 오게 하면 본보기 선과 잘 맞아요."],
];
make({ slug: "hand", name: "손금 따라 그리기", cat: "EntertainmentApplication", faq, title: "손금 보는 법 | 내 손금 따라 그리면 나오는 풀이", desc: "손바닥 사진이나 그림 위에 감정선, 두뇌선, 생명선을 직접 따라 그리면 길이와 굽은 정도를 재서 손금 별명과 풀이를 보여줘요. 사진은 기기 밖으로 나가지 않아요.",
  head: `<style>
.k h1{margin-bottom:4px}.k .lede{margin-bottom:12px}#from,.fr{background:var(--sun);border-radius:9px;padding:10px 14px}#area{scroll-margin-top:8px}
#cv{display:block;width:100%;max-width:480px;max-height:56vh;aspect-ratio:600/720;margin:0 auto;object-fit:contain;border:2px solid var(--ink);border-radius:14px;touch-action:none;cursor:crosshair;background:var(--paper)}
@media(max-width:819px){#cv{width:min(100%,calc(56vh*.8333))}}@media(min-width:820px){#cv{max-height:none}}
#gt{font:400 26px var(--font-display);margin:0}#gd{margin:0}#presets{display:grid;grid-template-columns:1fr 1fr;gap:8px}#presets .btn{min-height:46px;padding:6px}
.up{position:relative}.up input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}.up:focus-within{outline:3px solid var(--sun);outline-offset:2px}#tools{display:grid;gap:6px}
#res{scroll-margin-top:10px}#rb{display:grid;gap:14px}#rb>*,#rb p{margin:0}#rb h2{font-size:clamp(32px,8.6vw,42px);line-height:1.2;outline:0}.eye{font:400 17px var(--font-play)}#rb section p+p{margin-top:2px}.gap{border-top:1.5px solid var(--line);padding-top:12px}
</style>`,
  body: `<h1>손금 따라 그리기</h1><p class="lede">세 선을 손가락으로 따라 그으면 손금 별명과 풀이가 나와요.</p>
<p id="from" hidden>친구의 손금이 도착했어요. 내 선을 그리면 겹쳐서 보여 드려요.</p>
<div id="area" class="cols"><canvas id="cv" aria-label="손바닥 그림. 아래 버튼으로 선 모양을 고를 수도 있어요."></canvas>
<div><div id="guide" class="stack"><div role="status"><p id="gt"></p><p id="gd"></p></div><div id="photo" class="stack" style="gap:10px"><label class="btn wide up">내 손바닥 사진 깔기<input type="file" id="file" accept="image/*"></label><div id="tools" hidden><label class="lab" for="zoom" style="margin:0">사진 크기</label><input type="range" id="zoom" min="1" max="3" step=".05" value="1"><div class="row"><button type="button" class="btn" id="rot">돌리기</button><button type="button" class="btn" id="flip">좌우 뒤집기</button><button type="button" class="btn" id="nophoto">사진 빼기</button></div></div></div><div><p class="lab">그리기 어려우면 비슷한 모양 고르기</p><div id="presets"></div></div><button type="button" class="btn" id="undo">앞 선 다시 긋기</button></div>
<div id="res" hidden><div id="rb" class="panel"></div><div class="row" style="margin-top:14px"><button type="button" class="btn main" id="send">친구 손금과 겹쳐 보기</button><button type="button" class="btn" id="save">그림 저장</button><button type="button" class="btn" id="redo">다시 그리기</button></div></div>${TOAST}<p class="hint">사진은 이 기기에만 있고, 자동 분석은 하지 않아요. 재미로 보는 풀이입니다.</p></div></div>
${AD}
<section class="prose"><h2>세 선 찾는 법</h2><p><b>감정선</b>은 손가락에 가장 가까운 가로줄이에요. 새끼손가락 아래에서 시작해요. <b>두뇌선</b>은 그 아래 가운뎃줄이고, 엄지와 검지 사이에서 출발해요. <b>생명선</b>은 엄지 뿌리의 도톰한 곳을 둥글게 감싸는 줄이에요.</p><p>밝은 창가에서 손을 살짝 오므리면 선이 또렷해져요. 잔선은 빼고 가장 깊은 줄 하나씩만 따라가면 됩니다.</p></section>
${nextList([["saju", "2027 사주풀이", "이번엔 태어난 날로 내 성격과 새해를 봐요."], ["tarot-single", "타로 한 장", "손 다음은 카드예요. 마음 가는 한 장을 뒤집어요."], ["ego", "자아 테스트", "질문에 답하고 나를 조금 더 알아봐요."]])}
${faqList(faq)}`, script: run(app, DATA) });
