#!/usr/bin/env node
// 캡슐 뽑기방. node scripts/apps/arcade.mjs
import path from "node:path"; import { pathToFileURL } from "node:url"; import { page, write, ver, AD, nextList, faqList, ROOT } from "../kit/shell.mjs"; import { BOXES } from "./arcade-data.mjs";
const PLAY = path.join(ROOT, "scripts/play/node_modules"), { build } = await import(pathToFileURL(path.join(PLAY, "esbuild/lib/main.js")));
await build({ entryPoints: [path.join(ROOT, "scripts/apps/src/arcade.js")], bundle: true, format: "esm", minify: true, target: "es2022", external: ["/assets/*"], outfile: path.join(ROOT, "public/tools/arcade/app.js"), nodePaths: [PLAY], legalComments: "none", banner: { js: "/* scripts/apps/arcade.mjs 가 만든 파일. three.js 는 MIT 라이선스(Copyright three.js authors). */" } });
const faq = [
  ["어떤 쪽지가 나올지 정해져 있나요?", "손잡이를 돌릴 때마다 새로 정해요. 아직 못 모은 쪽지는 이미 나온 쪽지보다 두 배 잘 나오게 해서 모으기 쉽게 했어요. 내가 채운 상자는 모든 항목의 확률이 같아요."],
  ["모은 쪽지는 어디에 저장돼요?", "지금 쓰는 기기의 브라우저에만 저장돼요. 브라우저 기록을 지우면 함께 사라져요."],
  ["내 목록으로도 뽑을 수 있나요?", "네. 맨 끝에 있는 '내가 채운 상자'를 고르고 한 줄에 하나씩 적으세요. 60개까지 넣을 수 있고 다른 곳으로 보내지 않아요."],
  ["예전에 쓰던 뽑기들은 어디로 갔나요?", "비슷한 뽑기 수백 개를 상자 열다섯 개로 모았어요. 주사위, 동전, 돌림판은 따로 있는 3D 놀이에서 할 수 있어요."],
];
const css = `<style>
#booth{border:2px solid var(--ink);border-radius:16px;overflow:hidden;background:var(--stage,#ffd98a);color:var(--on,#0e2230)}
.bt{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px 0}.k .bt h1{font-size:clamp(26px,6vw,38px);margin:0}.bt button{flex:none;min-height:44px;padding:4px 12px;border:1.5px solid currentColor;border-radius:9px;background:none;color:inherit;font:400 14px var(--font-play);cursor:pointer}
#ask{margin:2px 16px 0!important;opacity:.92}
#stage{position:relative;height:min(56vh,480px);min-height:320px}#stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .3s}#stage.ready canvas{opacity:1}
#card{position:absolute;left:50%;top:50%;width:min(340px,calc(100% - 32px));transform:translate(-50%,-50%) rotate(-1.5deg);background:var(--paper-2);color:var(--ink);border:2px solid var(--ink);padding:20px 20px 16px;text-align:center;z-index:3;border-radius:4px}
#card p{margin:0}#card .from{font:400 15px var(--font-play);padding-bottom:10px;border-bottom:2px dashed var(--ink)}#card .msg{font:400 clamp(23px,6vw,30px)/1.4 var(--font-play);padding:20px 0;text-wrap:balance}#card .note{font-size:14px;color:var(--muted-on-paper)}
#card.in{animation:pop .4s cubic-bezier(.2,1.4,.4,1)}@keyframes pop{from{transform:translate(-50%,-30%) rotate(6deg) scale(.4);opacity:0}}
#tabs{display:flex;gap:8px;overflow-x:auto;padding:14px 2px 10px;scroll-snap-type:x proximity}#tabs button{flex:none;min-height:46px;padding:6px 14px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);color:var(--ink);font:400 16px var(--font-play);cursor:pointer;scroll-snap-align:start}#tabs button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
@media(min-width:820px){#tabs{flex-wrap:wrap;overflow:visible}}
.act{display:grid;gap:10px;min-height:120px;align-content:start;max-width:520px;margin:0 auto}
#minebox{margin-top:18px}#minebox textarea{width:100%}
#album h2{display:flex;justify-content:space-between;gap:12px;align-items:baseline}#cnt{font:700 18px var(--font-latin);white-space:nowrap}
#grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}#grid button{width:100%;height:92px;padding:8px;border:1.5px dashed rgba(14,34,48,.45);border-radius:6px;background:none;color:#5d5546;font:400 14px/1.35 var(--font-play);overflow:hidden;word-break:keep-all}#grid .has{border:1.5px solid var(--ink);color:var(--ink);cursor:pointer}#grid li:nth-child(3n) .has{transform:rotate(-1.5deg)}#grid li:nth-child(4n) .has{transform:rotate(1.2deg)}
</style>`;
const body = `<div id="booth"><div class="bt"><h1>캡슐 뽑기방</h1><button type="button" id="mute">소리 켜짐</button></div><p id="ask"></p>
<div id="stage"><p id="nogl" hidden style="padding:20px">3D 화면을 켤 수 없어서 쪽지만 바로 보여 드려요.</p><div id="card" role="status" hidden></div></div></div>
<div id="tabs" role="group" aria-label="상자 고르기"></div>
<div class="act"><button type="button" id="go" class="btn main huge wide">손잡이 돌리기</button><button type="button" id="send" class="btn wide" hidden>이 캡슐 친구에게 보내기</button></div>
<div id="minebox" class="f" hidden><label for="mine">상자에 넣을 것</label><textarea id="mine" rows="6" spellcheck="false"></textarea><small>한 줄에 하나씩, 60개까지. 이 기기에만 저장돼요.</small></div>
<section id="album"><h2><span id="al"></span><span id="cnt"></span></h2><ul id="grid"></ul></section>
${AD}
${nextList([["spin-wheel", "🎡 3D 돌림판", "내 목록을 넣고 바늘로 골라요"], ["fortune-cookie", "🥠 3D 포춘쿠키", "바삭 깨면 오늘의 한마디가 나와요"], ["dinner-picker", "🕹️ 오늘 뭐 먹지? 인형뽑기", "집게로 저녁 메뉴를 집어요"]])}
<section class="prose"><h2>상자 열다섯 개에 뭐가 들었나요</h2><p>${BOXES.map((b) => b.name).join(", ")} 상자가 있고 상자마다 쪽지가 24장씩, 모두 ${BOXES.length * 24}장이에요. 볼거리 상자에는 작품 제목 대신 '제목이 두 글자인 영화' 같은 조건이 들어 있어서 몇 번을 뽑아도 새로 고르게 돼요.</p><p>모임에서는 대화 질문과 벌칙 상자를 번갈아 돌려 보세요. 마음에 드는 쪽지는 친구에게 캡슐로 보낼 수 있고, 받은 사람은 캡슐이 떨어져 열리는 장면부터 보게 돼요.</p></section>
${faqList(faq)}`;
write("arcade", page({ slug: "arcade", name: "캡슐 뽑기방", cat: "GameApplication", title: "랜덤 뽑기 | 3D 캡슐 뽑기방, 데이트·벌칙·질문·선물", desc: "3D 캡슐 뽑기 기계의 손잡이를 돌려 보세요. 간식, 데이트, 선물, 대화 질문, 벌칙 등 상자 15개에서 쪽지가 나오고, 내 목록으로도 랜덤 뽑기를 할 수 있어요.", faq, head: css, body, script: `<script type="module" src="${ver("/tools/arcade/app.js")}"></script>` }));
console.log("built arcade");
