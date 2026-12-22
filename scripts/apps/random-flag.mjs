// 국기 퀴즈: 맞히기 + 색칠하기. 국기는 도형으로 직접 그린다. node scripts/apps/random-flag.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 색: r빨 w흰 b파 n남색 g초록 y노랑 k검정 o주황 s하늘 m자주. 모양: h가로줄(비율) v세로줄 + 덧그림 (60x40 기준)
// [이름, 대륙, 바탕, 덧그림[], 한마디]. 덧그림 [색, 도형, ...값]
const F = [
 ["프랑스","유럽","v:b,w,r",[],"세로 삼색기예요. 많은 나라의 국기에 영향을 주었어요."],
 ["이탈리아","유럽","v:g,w,r",[],"초록, 하양, 빨강 세로 줄이에요."],
 ["아일랜드","유럽","v:g,w,o",[],"코트디부아르와 색이 같고 순서가 반대예요."],
 ["벨기에","유럽","v:k,y,r",[],"독일과 같은 세 색을 세로로 세웠어요."],
 ["루마니아","유럽","v:b,y,r",[],"차드의 국기와 거의 똑같아요."],
 ["독일","유럽","h:k,r,y",[],"위부터 검정, 빨강, 금색이에요."],
 ["네덜란드","유럽","h:r,w,b",[],"룩셈부르크와 닮았지만 파란색이 더 진해요."],
 ["러시아","유럽","h:w,b,r",[],"하양이 맨 위에 있어요."],
 ["오스트리아","유럽","h:r,w,r",[],"빨강 사이에 하얀 줄이 하나 있어요."],
 ["헝가리","유럽","h:r,w,g",[],"이탈리아의 세 색을 가로로 눕힌 모습이에요."],
 ["불가리아","유럽","h:w,g,r",[],"가운데 줄이 초록이에요."],
 ["에스토니아","유럽","h:b,k,w",[],"파랑, 검정, 하양의 조합은 흔치 않아요."],
 ["라트비아","유럽","h:m2,w1,m2",[],"검붉은 색 사이의 하얀 줄이 얇아요."],
 ["리투아니아","유럽","h:y,g,r",[],"발트 세 나라 가운데 하나예요."],
 ["폴란드","유럽","h:w,r",[],"인도네시아를 뒤집은 모양이에요."],
 ["우크라이나","유럽","h:b,y",[],"파란 하늘과 노란 밀밭으로 흔히 설명해요."],
 ["스웨덴","유럽","h:b",[["y","cross",7]],"북유럽 나라들은 옆으로 치우친 십자가를 함께 써요."],
 ["핀란드","유럽","h:w",[["b","cross",10]],"하얀 바탕에 파란 십자가예요."],
 ["덴마크","유럽","h:r",[["w","cross",6]],"지금도 쓰는 국기 가운데 가장 오래된 축에 들어요."],
 ["노르웨이","유럽","h:r",[["w","cross",10],["n","cross",5]],"빨강, 하양, 남색 십자가가 겹쳐 있어요."],
 ["아이슬란드","유럽","h:b",[["w","cross",10],["r","cross",5]],"노르웨이와 바탕과 십자가 색이 서로 바뀌었어요."],
 ["스위스","유럽","h:r",[["w","plus",26,8]],"실제 국기는 정사각형이에요."],
 ["체코","유럽","h:w,r",[["b","tri",30]],"왼쪽에 파란 세모가 있어요."],
 ["그리스","유럽","h:b,w,b,w,b,w,b,w,b",[["b","rect",0,0,22.2,22.2],["w","rect",0,8.9,22.2,4.45],["w","rect",8.9,0,4.45,22.2]],"줄이 모두 아홉 개예요."],
 ["조지아","유럽","h:w",[["r","rect",26,0,8,40],["r","rect",0,16,60,8],["r","cr",13,8],["r","cr",47,8],["r","cr",13,32],["r","cr",47,32]],"큰 십자가 둘레에 작은 십자가가 네 개 있어요."],
 ["모나코","유럽","h:r,w",[],"인도네시아와 거의 같고 가로세로 비율이 달라요."],
 ["일본","아시아","h:w",[["r","circle",30,20,12]],"빨간 동그라미는 해를 나타내요."],
 ["방글라데시","아시아","h:g",[["r","circle",27,20,11]],"동그라미가 살짝 왼쪽에 있어요."],
 ["인도네시아","아시아","h:r,w",[],"위가 빨강, 아래가 하양이에요."],
 ["태국","아시아","h:r1,w1,n2,w1,r1",[],"가운데 남색 줄이 두 배로 두꺼워요."],
 ["베트남","아시아","h:r",[["y","star",30,20,12]],"빨간 바탕에 노란 별 하나예요."],
 ["라오스","아시아","h:r1,n2,r1",[["w","circle",30,20,8]],"가운데 하얀 동그라미가 있어요."],
 ["아랍에미리트","아시아","h:g,w,k",[["r","rect",0,0,15,40]],"왼쪽에 빨간 기둥이 서 있어요."],
 ["쿠웨이트","아시아","h:g,w,r",[["k","poly","0,0 15,13.33 15,26.67 0,40"]],"왼쪽의 검은 모양은 사다리꼴이에요."],
 ["예멘","아시아","h:r,w,k",[],"빨강, 하양, 검정 가로 줄이에요."],
 ["튀르키예","아시아","h:r",[["w","circle",21,20,10],["r","circle",23.5,20,8],["w","star",33,20,5,-18]],"달과 별이 있어요."],
 ["중국","아시아","h:r",[["y","star",10,10,6],["y","star",20,4,2,23],["y","star",24,8,2,46],["y","star",24,14,2,0],["y","star",20,18,2,20]],"큰 별 하나를 작은 별 넷이 둘러싸요."],
 ["미얀마","아시아","h:y,g,r",[["w","star",30,21,13]],"하얀 별이 세 줄 위에 크게 있어요."],
 ["나이지리아","아프리카","v:g,w,g",[],"초록 사이에 하양이 있어요."],
 ["코트디부아르","아프리카","v:o,w,g",[],"아일랜드를 뒤집은 순서예요."],
 ["말리","아프리카","v:g,y,r",[],"기니와 순서가 반대예요."],
 ["기니","아프리카","v:r,y,g",[],"말리와 순서가 반대예요."],
 ["차드","아프리카","v:n,y,r",[],"루마니아보다 파란색이 조금 더 진해요."],
 ["세네갈","아프리카","v:g,y,r",[["g","star",30,20,6]],"말리 국기에 초록 별을 더한 모습이에요."],
 ["카메룬","아프리카","v:g,r,y",[["y","star",30,20,6]],"가운데 빨간 줄에 노란 별이 있어요."],
 ["가나","아프리카","h:r,y,g",[["k","star",30,20,6.6]],"검은 별이 가운데 있어요."],
 ["가봉","아프리카","h:g,y,b",[],"초록, 노랑, 파랑 가로 줄이에요."],
 ["시에라리온","아프리카","h:g,w,s",[],"맨 아래가 하늘색이에요."],
 ["모리셔스","아프리카","h:r,b,y,g",[],"네 가지 색이 똑같은 두께로 있어요."],
 ["소말리아","아프리카","h:s",[["w","star",30,20,9]],"하늘색 바탕에 하얀 별 하나예요."],
 ["보츠와나","아프리카","h:s9,w1,k4,w1,s9",[],"가운데 검은 줄을 하얀 줄이 감싸요."],
 ["감비아","아프리카","h:r6,w1,b4,w1,g6",[],"가운데 파란 줄은 감비아강으로 설명해요."],
 ["마다가스카르","아프리카","h:r,g",[["w","rect",0,0,20,40]],"왼쪽 하얀 기둥 옆에 빨강과 초록이 있어요."],
 ["베냉","아프리카","h:y,r",[["g","rect",0,0,24,40]],"왼쪽은 초록 기둥이에요."],
 ["수단","아프리카","h:r,w,k",[["g","tri",20]],"왼쪽에 초록 세모가 있어요."],
 ["탄자니아","아프리카","h:g",[["b","poly","60,0 60,40 0,40"],["y","poly","0,40 0,27 40.5,0 60,0 60,13 19.5,40"],["k","poly","0,40 0,30.5 45.7,0 60,0 60,9.5 14.3,40"]],"노란 테두리를 두른 검은 띠가 비스듬히 지나가요."],
 ["콜롬비아","아메리카","h:y2,b1,r1",[],"노란색이 절반을 차지해요."],
 ["페루","아메리카","v:r,w,r",[],"민간에서 쓰는 국기에는 문장이 없어요."],
 ["코스타리카","아메리카","h:n1,w1,r2,w1,n1",[],"태국과 빨강, 남색의 자리가 바뀌었어요."],
 ["칠레","아메리카","h:w,r",[["n","rect",0,0,20,20],["w","star",10,10,5]],"왼쪽 위 남색 네모에 별이 하나 있어요."],
 ["쿠바","아메리카","h:b,w,b,w,b",[["r","tri",34.6],["w","star",11.5,20,6.5]],"푸에르토리코와 색이 서로 바뀐 모양이에요."],
 ["파나마","아메리카","h:w",[["r","rect",30,0,30,20],["b","rect",0,20,30,20],["b","star",15,10,5],["r","star",45,30,5]],"네 칸으로 나뉘고 별이 두 개 있어요."],
 ["자메이카","아메리카","h:g",[["k","poly","0,0 30,20 0,40"],["k","poly","60,0 30,20 60,40"],["y","poly","0,0 7,0 60,35.3 60,40 53,40 0,4.7"],["y","poly","60,0 53,0 0,35.3 0,40 7,40 60,4.7"]],"빨강, 하양, 파랑이 하나도 없는 드문 국기예요."],
 ["바하마","아메리카","h:s,y,s",[["k","tri",34.6]],"바다색 줄 사이에 노란 줄이 있어요."],
 ["팔라우","오세아니아","h:s",[["y","circle",27,20,12]],"노란 동그라미는 보름달을 나타내요."],
];
const faq = [
  ["국기 그림이 실제와 조금 달라요.", "문장이나 복잡한 그림이 없는 국기만 골라 도형으로 직접 그렸어요. 비교하기 쉽게 가로세로를 3대 2로 맞췄고, 비슷한 색은 하나로 묶어서 실제 색과 조금 다를 수 있어요."],
  ["태극기는 왜 없나요?", "태극과 괘의 비율을 정확하게 그려야 하는 국기라서 간단한 도형 퀴즈에서는 뺐어요."],
  ["헷갈리는 국기는 어떻게 외워요?", "문제를 틀리면 오답 공책에 모여요. 아일랜드와 코트디부아르, 말리와 기니처럼 순서만 다른 짝을 나란히 놓고 보면 빨리 외워져요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#wall{border-radius:16px;border:2px solid var(--ink);background:#bfe6f5;padding:22px 18px;display:grid;justify-items:center;gap:14px}#fl{width:min(100%,330px)}#fl svg,.mini svg{display:block;width:100%;border:1.5px solid var(--ink);border-radius:3px}#fl svg [data-i]{cursor:pointer}#fl.pick{border-radius:3px}
#top{width:100%;display:flex;justify-content:space-between;font:400 17px var(--font-play)}#q{font:400 25px/1.3 var(--font-display);margin:0!important;text-align:center;min-height:33px}
#opt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#opt .btn{min-height:58px;font-size:18px}#opt .ok{background:#16b892}#opt .no{background:#ff8c7c}#opt .btn:disabled{opacity:1}
#pal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}#pal button{width:50px;height:50px;border-radius:50%;border:2px solid var(--ink);cursor:pointer}#pal [aria-pressed=true]{outline:4px solid var(--sun);outline-offset:2px}
#say{min-height:54px;margin:12px 0 0!important}.mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px;list-style:none;padding:0;margin:0}.mini li{font:400 15px/1.4 var(--font-play);text-align:center}.mini svg{margin-bottom:5px}
</style>`;
const body = `<div class="head"><div><h1>국기 퀴즈</h1><p>맞히고, 기억나는 대로 색도 칠해 보세요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div><div id="wall"><div id="top"><span id="n">1 / 10</span><span id="sc">0점</span></div><div id="fl"></div><p id="q"></p></div><div id="opt"></div><div id="pal" hidden></div><div class="row" id="pr" hidden style="margin-top:12px"><button type="button" class="btn main" id="chk">다 칠했어요</button></div><p id="say" aria-live="polite"></p><button type="button" class="btn main wide" id="nx" hidden>다음 국기</button></div>
<div class="stack"><fieldset class="f"><legend>방식</legend><div class="seg"><label><input type="radio" name="m" value="name" checked><span>이름 맞히기</span></label><label><input type="radio" name="m" value="paint"><span>색칠하기</span></label></div></fieldset>
<fieldset class="f"><legend>대륙</legend><div class="seg">${["전체", "유럽", "아시아", "아프리카", "아메리카"].map((c, i) => `<label><input type="radio" name="c" value="${c}"${i ? "" : " checked"}><span>${c}</span></label>`).join("")}</div></fieldset>
<div id="res" class="stack" hidden aria-live="polite"><div class="dark"><p style="margin:0">10문제를 마쳤어요</p><p class="big" id="r1"></p><p id="r2" style="margin:0"></p></div><div class="row"><button type="button" class="btn main" id="again">다시 하기</button><button type="button" class="btn" id="share">친구에게 보내기</button></div></div>
<div id="wb" hidden><h2>오답 공책</h2><ul class="mini" id="wr"></ul></div></div></div>
${AD}
<section><h2>나온 국기 ${F.length}개</h2><ul class="mini" id="all"></ul></section>
${nextList([["miracle", "🌏 다시 태어나기", "다음 생에는 어느 나라에서 태어날까"], ["first-letter", "🔤 초성 퀴즈", "나라와 도시 이름을 첫소리로"], ["timezone-diff", "🕓 세계 시간", "그 나라는 지금 몇 시"]])}
${faqList(faq)}`;
const js = `<script type="module">
import { $, $$, el, share, store } from "/assets/kit/kit.js"; import { rint, shuffle, beep, win, buzz, muteBtn } from "${ver("/assets/party/party.js")}"; muteBtn("#mute");
const F = ${JSON.stringify(F)}, C = { r: ["#d8222f", "빨강"], w: ["#ffffff", "하양"], b: ["#1657b0", "파랑"], n: ["#14245c", "남색"], g: ["#0c8a4b", "초록"], y: ["#fccd1a", "노랑"], k: ["#15171a", "검정"], o: ["#f58a2c", "주황"], s: ["#5fb4e6", "하늘"], m: ["#9b2335", "검붉은색"] };
const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; }, star = (x, y, r, d = 0) => Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90 + d) * Math.PI / 180, q = i % 2 ? r * .382 : r; return (x + q * Math.cos(a)).toFixed(2) + "," + (y + q * Math.sin(a)).toFixed(2); }).join(" ");
export function parts(f) { const [d, l] = f[2].split(":"), xs = l.split(",").map((t) => [t[0], +t.slice(1) || 1]), sum = xs.reduce((s, x) => s + x[1], 0), L = d === "h" ? 40 : 60, out = []; let p = 0; for (const [c, n] of xs) { const z = n / sum * L; out.push([c, "rect", d === "h" ? { x: 0, y: p, width: 60, height: z + .05 } : { x: p, y: 0, width: z + .05, height: 40 }]); p += z; }
  for (const [c, t, ...v] of f[3]) out.push([c, ...(t === "circle" ? ["circle", { cx: v[0], cy: v[1], r: v[2] }] : t === "star" ? ["polygon", { points: star(...v) }] : t === "tri" ? ["polygon", { points: "0,0 " + v[0] + ",20 0,40" }] : t === "poly" ? ["polygon", { points: v[0] }] : t === "rect" ? ["rect", { x: v[0], y: v[1], width: v[2], height: v[3] }] : t === "cross" ? ["path", { d: "M0 " + (20 - v[0] / 2) + "H" + (22 - v[0] / 2) + "V0h" + v[0] + "V" + (20 - v[0] / 2) + "H60v" + v[0] + "H" + (22 + v[0] / 2) + "V40h-" + v[0] + "V" + (20 + v[0] / 2) + "H0z" }] : t === "plus" ? ["path", { d: "M" + (30 - v[1] / 2) + " " + (20 - v[0] / 2) + "h" + v[1] + "v" + (v[0] - v[1]) / 2 + "h" + (v[0] - v[1]) / 2 + "v" + v[1] + "h-" + (v[0] - v[1]) / 2 + "v" + (v[0] - v[1]) / 2 + "h-" + v[1] + "v-" + (v[0] - v[1]) / 2 + "h-" + (v[0] - v[1]) / 2 + "v-" + v[1] + "h" + (v[0] - v[1]) / 2 + "z" }] : ["path", { d: "M" + (v[0] - 1) + " " + (v[1] - 3.5) + "h2v2.5h2.5v2h-2.5v2.5h-2v-2.5h-2.5v-2h2.5z" }])]); return out; }
const draw = (f, paint) => { const s = mk("svg", { viewBox: "0 0 60 40", role: "img", "aria-label": paint ? "색칠할 국기" : "국기" }); parts(f).forEach(([c, t, a], i) => { const e = mk(t, { ...a, fill: paint ? "#efe9da" : C[c][0], ...(paint ? { "data-i": i, stroke: "#14222e", "stroke-width": .5 } : {}) }); s.append(e); }); return s; };
/* 같은 색 덩어리는 한 번에 칠한다: 원래 색이 같은 도형끼리 묶음 */
let Q = [], i = 0, pt = 0, ok = 0, cur, fill = {}, pen = "r", lock = false; const W = "ff-flag-wrong", mode = () => $("input[name=m]:checked").value, same = (a, b) => a[2] === b[2] && JSON.stringify(a[3]) === JSON.stringify(b[3]);
function begin() { const c = $("input[name=c]:checked").value, pool = F.filter((f) => c === "전체" || (f[1] === c || (c === "아시아" && f[1] === "오세아니아"))); const uniq = pool.filter((f) => mode() === "name" || new Set(parts(f).map((p) => p[0])).size > 1); Q = shuffle(uniq).slice(0, 10); i = pt = ok = 0; $("#res").hidden = true; ask(); }
function ask() { cur = Q[i]; lock = false; fill = {}; $("#n").textContent = i + 1 + " / " + Q.length; $("#sc").textContent = pt + "점"; $("#say").textContent = ""; $("#nx").hidden = true; const P = mode() === "paint"; $("#opt").hidden = P; $("#pal").hidden = $("#pr").hidden = !P; $("#fl").replaceChildren(draw(cur, P)); if (P) { $("#q").textContent = cur[0]; palette(); } else { $("#q").textContent = "어느 나라일까요?"; const near = F.filter((f) => f !== cur && !same(f, cur) && f[2].split(":")[1].split(",").length === cur[2].split(":")[1].split(",").length), rest = F.filter((f) => f !== cur && !same(f, cur) && !near.includes(f)); const os = shuffle([cur, ...shuffle(near).slice(0, 3), ...shuffle(rest)].slice(0, 4)); $("#opt").replaceChildren(...os.map((f) => el("button", { type: "button", class: "btn", onclick: (e) => pick(f, e.currentTarget) }, f[0]))); } }
function after(good, p) { lock = true; if (good) { ok++; win(); } else { buzz(); const w = store.get(W, []) || []; if (!w.includes(cur[0])) store.set(W, [cur[0], ...w].slice(0, 30)); } pt += p; $("#sc").textContent = pt + "점"; $("#nx").hidden = false; $("#nx").textContent = i + 1 < Q.length ? "다음 국기" : "결과 보기"; wrong(); }
function pick(f, b) { if (lock) return; const g = f === cur; b.classList.add(g ? "ok" : "no"); if (g) { const w = store.get(W, []) || []; store.set(W, w.filter((x) => x !== cur[0])); } $$("#opt button").forEach((x) => { x.disabled = true; if (x.textContent === cur[0]) x.classList.add("ok"); }); $("#say").textContent = (g ? "맞아요! " : cur[0] + "예요. ") + cur[4]; after(g, g ? 10 : 0); }
function palette() { const need = [...new Set(parts(cur).map((p) => p[0]))], cs = shuffle([...need, ...shuffle(Object.keys(C).filter((c) => !need.includes(c) && !(c === "n" && need.includes("b")) && !(c === "b" && need.includes("n")) && !(c === "m" && need.includes("r")) && !(c === "r" && need.includes("m")))).slice(0, 3)]); pen = cs[0]; $("#pal").replaceChildren(...cs.map((c) => el("button", { type: "button", style: "background:" + C[c][0], "aria-label": C[c][1], "aria-pressed": String(c === pen), onclick: (e) => { pen = c; $$("#pal button").forEach((b) => b.setAttribute("aria-pressed", b === e.currentTarget)); } }))); }
$("#fl").onclick = (e) => { const k = e.target.dataset?.i; if (k == null || lock || mode() !== "paint") return; const ps = parts(cur), c = ps[k][0]; ps.forEach((p, j) => { if (p[0] === c && (p[1] === ps[k][1] || true)) { fill[j] = pen; $('#fl [data-i="' + j + '"]').setAttribute("fill", C[pen][0]); } }); beep(480 + 40 * k, .08); };
$("#chk").onclick = () => { if (lock) return; const ps = parts(cur); if (Object.keys(fill).length < ps.length) { $("#say").textContent = "아직 안 칠한 칸이 있어요. 색을 고르고 국기를 누르세요."; return; } const gs = [...new Set(ps.map((p) => p[0]))], hit = gs.filter((c) => fill[ps.findIndex((p) => p[0] === c)] === c).length, g = hit === gs.length; $("#fl").replaceChildren(draw(cur)); $("#say").textContent = (g ? "완벽해요! " : gs.length + "색 가운데 " + hit + "색을 맞혔어요. 위가 진짜 국기예요. ") + cur[4]; after(g, Math.round(hit / gs.length * 10)); };
$("#nx").onclick = () => { i++; if (i < Q.length) return ask(); $("#nx").hidden = true; const M = Q.length * 10; $("#r1").textContent = pt + "점"; $("#r2").textContent = ok + "개를 완벽하게 맞혔어요. " + (pt === M ? "세계 일주를 다녀온 눈이네요." : pt >= M * .7 ? "공항 출국장에서 길을 잃지 않겠어요." : pt >= M * .4 ? "헷갈리는 짝을 오답 공책에서 확인해 보세요." : "오늘 처음 본 국기가 많았죠? 한 번만 더 하면 달라져요."); $("#res").hidden = false; $("#res").scrollIntoView({ block: "center" }); };
const card = (f) => el("li", {}, draw(f), f[0]); function wrong() { const w = (store.get(W, []) || []).map((n) => F.find((f) => f[0] === n)).filter(Boolean); $("#wb").hidden = !w.length; $("#wr").replaceChildren(...w.slice(0, 9).map(card)); }
$("#again").onclick = () => { begin(); $("#wall").scrollIntoView({ block: "center" }); }; $("#share").onclick = () => share("국기 퀴즈 " + (mode() === "paint" ? "색칠하기 " : "") + pt + "점! 너는 몇 개나 알아?"); $$("input[type=radio]").forEach((x) => { x.onchange = begin; });
$("#all").append(...[...F].sort((a, b) => a[0].localeCompare(b[0], "ko")).map(card)); wrong(); begin(); window.__flag = { F, parts, same, get cur() { return cur; } };
</script>`;
write("random-flag", page({ slug: "random-flag", name: "국기 퀴즈", cat: "GameApplication", title: "국기 퀴즈 | 나라 이름 맞히고 국기 색칠하기", desc: `세계 국기 ${F.length}개로 하는 무료 국기 퀴즈입니다. 국기를 보고 나라 이름을 맞히거나, 기억나는 색으로 직접 칠해 보세요. 헷갈린 국기는 오답 공책에 모여요.`, faq, head: css, body, script: js }));
console.log("built random-flag", F.length);
