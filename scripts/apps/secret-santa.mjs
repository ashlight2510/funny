// 마니또 뽑기. node scripts/apps/secret-santa.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
const faq = [
  ["만든 사람도 결과를 모르나요?", "네. 링크를 하나씩 보내면 만든 사람 화면에도 누가 누구를 뽑았는지 나오지 않아요. 다만 남의 링크를 열면 볼 수 있으니 자기 것만 눌러 달라고 해 주세요."],
  ["이름이 서버에 저장되나요?", "아니요. 결과는 링크 안에 알아보기 어려운 글자로 들어 있고, 서버로 보내거나 저장하지 않아요. 암호는 아니라서 컴퓨터를 잘 다루는 사람이 풀 수는 있어요."],
  ["링크를 잃어버리면요?", "이 기기에서 다시 열면 마지막으로 만든 링크가 남아 있어요. 새로 뽑으면 옛 링크와 결과가 달라지니 모두에게 다시 보내야 해요."],
  ["부부나 같은 팀끼리 안 걸리게 할 수 있나요?", "'서로 뽑으면 안 되는 사람'에 민지-현우처럼 적으면 그 둘은 서로를 뽑지 않아요."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#links{list-style:none;margin:0;padding:0}#links li{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}#links span{flex:1;font:400 18px var(--font-play)}#links .btn{min-width:104px}#links .ok{background:#bfe6d3}
#open{background:#c8321f;color:#fff6de}.k .stack>.gift{position:relative;width:210px;height:200px;margin:0 auto 10px;cursor:pointer;border:0;background:none;padding:0;display:block}.gift i{position:absolute;display:block;border:3px solid var(--ink)}.gift .bx{left:15px;right:15px;bottom:0;height:125px;background:#16b892;border-radius:6px}.gift .bx::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:26px;margin-left:-13px;background:#ffb81c}.gift .ld{left:3px;right:3px;top:38px;height:42px;background:#1fcfa5;border-radius:6px;transition:transform .7s cubic-bezier(.3,1.3,.5,1),opacity .5s .3s;z-index:2}.gift .ld::before,.gift .ld::after{content:"";position:absolute;top:-34px;width:46px;height:30px;border:3px solid var(--ink);background:#ffb81c}.gift .ld::before{left:50%;margin-left:-52px;border-radius:30px 30px 0 30px}.gift .ld::after{left:50%;border-radius:30px 30px 30px 0}
.gift:hover .ld{transform:translateY(-6px) rotate(-2deg)}.gift.on .ld{transform:translate(60px,-190px) rotate(50deg);opacity:0}#open .big{font:400 clamp(44px,14vw,70px)/1.15 var(--font-display);color:#ffb81c;margin:6px 0}#open p{margin:0}#who[hidden]{display:block!important;visibility:hidden}
.k .full#pass{background:#17384a;color:#fff6de}
</style>`;
const body = `<div id="mk"><div class="head"><div><h1>마니또 뽑기</h1><p>각자 자기 링크만 열면 누구를 챙길지 알 수 있어요.</p></div><button type="button" id="mute"></button></div>
<div class="cols"><div class="panel stack"><div class="f"><label for="nm">함께하는 사람</label><textarea id="nm" rows="7" spellcheck="false"></textarea></div>
<details class="f"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center">약속과 예외 적기</summary><div class="stack" style="padding-top:8px"><div><label for="memo">모두에게 보일 약속</label><input id="memo" maxlength="60" placeholder="12월 24일까지, 선물은 만 원 안에서"></div><div><label for="ex">서로 뽑으면 안 되는 사람</label><input id="ex" placeholder="민지-현우, 서연-준호"></div></div></details>
<button type="button" id="make" class="btn main huge wide">마니또 정하기</button><p class="hint" id="err" role="alert" style="margin:0"></p></div>
<div id="res" class="stack"><div id="empty"><h2>이렇게 진행돼요</h2><p>이름을 적고 정하기를 누르면 사람마다 링크가 하나씩 나와요. 각자에게 보내면 선물 상자가 열리면서 챙겨 줄 사람이 나타나요.</p><p>모두 한자리에 있다면 휴대폰을 돌려 가며 볼 수도 있어요.</p></div>
<div id="done" hidden><h2>한 명씩 보내 주세요</h2><ul id="links"></ul><div class="row" style="margin-top:14px"><button type="button" id="turn" class="btn">휴대폰 돌려 보기</button></div></div></div></div>
${AD}
<section class="prose"><h2>들키지 않고 챙기는 방법</h2><ul id="tips"><li>아침에 책상 위에 따뜻한 음료를 두고, 다른 사람 자리에도 하나 놓아 의심을 피하기</li><li>고마웠던 일을 쪽지에 적되 왼손으로 쓰기</li><li>좋아하는 노래를 물어보고 점심시간에 틀어 두기</li><li>단톡방에서 그 사람의 말에 가장 먼저 반응하기</li><li>발표하는 날에는 추리 시간을 먼저 갖고, 틀릴 때마다 작은 간식 하나씩</li></ul></section>
${nextList([["arcade", "🎁 캡슐 뽑기방", "선물 상자에서 아이디어를 뽑아요"], ["ladder", "🪜 사다리타기", "커피는 누가 살까요"], ["team-split", "🧢 팀 나누기", "이름만 넣으면 나눠 드려요"]])}
${faqList(faq)}</div>
<div id="open" class="full" hidden><div class="stack"><p id="hi" style="font:400 24px var(--font-play)"></p><button type="button" class="gift" id="gift" aria-label="선물 상자 열기"><i class="bx"></i><i class="ld"></i></button><div id="who" aria-live="polite" hidden><p>당신이 몰래 챙길 사람은</p><p class="big" id="nmout"></p><p id="mm"></p></div><p id="tap">상자를 눌러 보세요. 옆 사람이 보고 있지 않은지 먼저 확인하기!</p><button type="button" id="close" class="btn wide" hidden>확인했어요</button></div></div>
<div id="pass" class="full" hidden><div class="stack"><p>휴대폰을 넘겨 주세요</p><p style="font:400 44px var(--font-display)" id="pn"></p><button type="button" class="btn main huge" id="me"></button><button type="button" class="btn" id="quit">그만하기</button></div></div>`;
const js = `<script type="module">
import { $, el, share, toast, store } from "/assets/kit/kit.js"; import { names, shuffle, rint, beep, win, muteBtn, pet } from "${ver("/assets/party/party.js")}";
const KEY = 77, enc = (o) => { const b = new TextEncoder().encode(JSON.stringify(o)), k = rint(200) + 20; let s = String.fromCharCode(k); b.forEach((x, i) => { s += String.fromCharCode(x ^ ((k + i * KEY) & 255)); }); return btoa(s).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, ""); };
const dec = (s) => { const r = atob(s.replace(/-/g, "+").replace(/_/g, "/")), k = r.charCodeAt(0); return JSON.parse(new TextDecoder().decode(Uint8Array.from([...r.slice(1)], (c, i) => c.charCodeAt(0) ^ ((k + i * KEY) & 255)))); };
/* 모두 자기 자신과 예외를 피할 때까지 다시 섞는다. 조건을 만족하는 모든 결과의 확률이 같다. */
function assign(n, ban) { for (let t = 0; t < 20000; t++) { const p = shuffle([...Array(n).keys()]); if (p.every((x, i) => x !== i && !ban.has(i + ":" + x))) return p; } return null; }
window.__santa = { enc, dec, assign }; muteBtn("#mute"); let list = [];
function box({ m, t, memo }, after) { const g = $("#gift"); $("#mk").inert = true; $("#open").hidden = false; g.classList.remove("on"); $("#who").hidden = true; $("#tap").hidden = false; $("#close").hidden = true; $("#hi").textContent = m + "님, 선물이 왔어요"; $("#nmout").textContent = ""; $("#mm").textContent = ""; g.onclick = () => { if (g.classList.contains("on")) return; g.classList.add("on"); $("#nmout").textContent = t; $("#mm").textContent = memo ? "약속: " + memo : ""; $("#who").hidden = false; $("#who").classList.add("pop"); $("#tap").hidden = true; $("#close").hidden = false; win(); }; $("#close").onclick = () => { $("#open").hidden = true; $("#nmout").textContent = ""; $("#mk").inert = false; after?.(); }; }
const get = names("#nm", { max: 40, def: "민지, 현우, 서연, 준호, 지우" });
function show() { $("#empty").hidden = true; $("#done").hidden = false; $("#links").replaceChildren(...list.map((o, i) => { const b = el("button", { type: "button", class: "btn", onclick: async () => { await share(o.m + "님만 열어 보세요. 마니또가 정해졌어요!", location.origin + location.pathname + "#g=" + o.c); b.textContent = "보냈어요"; b.classList.add("ok"); } }, navigator.share ? "보내기" : "링크 복사"); return el("li", {}, el("img", { class: "av", src: pet(i), alt: "" }), el("span", {}, o.m), b); })); }
$("#make").onclick = () => { const p = get(), e = $("#err"); e.textContent = ""; if (p.length < 3) { e.textContent = "세 명 이상 적어 주세요. 둘이면 서로 바로 알아요."; return; } if (new Set(p).size !== p.length) { e.textContent = "같은 이름이 있어요. 구별되게 적어 주세요."; return; }
  if (list.length && !confirm("새로 정하면 이미 보낸 링크와 결과가 달라져요. 다시 정할까요?")) return;
  const ban = new Set(), miss = []; for (const s of $("#ex").value.split(",").map((x) => x.trim()).filter(Boolean)) { const [a, b] = s.split("-").map((x) => p.indexOf(x.trim())); if (a < 0 || b < 0 || b === undefined) miss.push(s); else { ban.add(a + ":" + b); ban.add(b + ":" + a); } } if (miss.length) { e.textContent = "이름을 찾지 못했어요: " + miss.join(", "); return; }
  const r = assign(p.length, ban); if (!r) { e.textContent = "이 예외로는 짝을 맞출 수 없어요. 예외를 줄여 주세요."; return; } const memo = $("#memo").value.trim(); list = p.map((m, i) => ({ m, c: enc({ m, t: p[r[i]], memo }) })); store.set("ff-santa", list); show(); [600, 750, 900].forEach((f, i) => beep(f, .15, .1, i * .1)); $("#done").scrollIntoView({ block: "nearest" }); };
$("#turn").onclick = () => { let i = 0; const next = () => { if (i >= list.length) { $("#pass").hidden = true; toast("모두 확인했어요. 이제 티 내지 않기!"); return; } const o = list[i++]; $("#pn").textContent = o.m; $("#me").textContent = "내가 " + o.m + "예요"; $("#pass").hidden = false; $("#me").onclick = () => { $("#pass").hidden = true; box(dec(o.c), next); }; }; $("#quit").onclick = () => { $("#pass").hidden = true; }; next(); };
const h = new URLSearchParams(location.hash.slice(1)).get("g"); if (h) { try { box(dec(h)); } catch { toast("링크가 잘렸어요. 다시 받아 주세요."); } } else { list = store.get("ff-santa", []) || []; if (list.length) show(); }
addEventListener("hashchange", () => location.reload());
</script>`;
write("secret-santa", page({ slug: "secret-santa", name: "마니또 뽑기", cat: "GameApplication", title: "마니또 뽑기 | 링크로 몰래 정하는 시크릿 산타", desc: "이름만 적으면 사람마다 비밀 링크가 나오는 무료 마니또 뽑기입니다. 자기 자신이나 부부끼리는 걸리지 않게 하고, 가입 없이 카톡으로 결과를 나눠 보세요.", faq, head: css, body, script: js }));
console.log("built secret-santa");
