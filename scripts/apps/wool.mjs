// 털실 풀기: 뜨개 그림의 실을 아래에서부터 풀어 같은 색 실패에 감는 퍼즐. node scripts/apps/wool.mjs
// 게임 본체는 src/wool.html 한 파일이고 public/tools/wool/play.html 로 나간다. 레벨 검증은 node scripts/apps/wool-test.mjs [단계]
import fs from "node:fs"; import path from "node:path"; import { ROOT, AD, nextList, faqList, page, write, ver } from "../kit/shell.mjs";
const dir = path.join(ROOT, "public/tools/wool"); fs.mkdirSync(dir, { recursive: true });
const src = fs.readFileSync(new URL("./src/wool.html", import.meta.url), "utf8").replace(/<meta name="claude:search"[^>]*>/, '<meta name="robots" content="noindex">\n<link rel="canonical" href="https://funnyfunny.cloud/tools/wool/">');
fs.writeFileSync(path.join(dir, "play.html"), src);
const faq = [
  ["어떻게 하는 게임인가요?", "위로 솟은 실패를 누르면 대기 슬롯으로 올라가, 그림 맨 아래에 드러난 같은 색 실을 감아요. 적힌 숫자만큼 다 감으면 슬롯이 비어요. 그림을 끝까지 풀면 이겨요."],
  ["언제 지나요?", "감을 실이 아직 가려져 있으면 실패가 슬롯을 차지한 채 기다려요. 슬롯 일곱 칸이 모두 막히면 져요. 되돌리기를 쓰거나, 한 판에 한 번 슬롯을 한 칸 늘릴 수 있어요."],
  ["동굴에 적힌 숫자는 무엇인가요?", "그 안에 숨은 실패의 수예요. 동굴 앞 칸의 실패를 쓰면 하나씩 나와요. 다 나온 동굴은 벽으로 남아요."],
  ["얼음과 보라색 고리는요?", "얼음은 바로 옆 실패를 쓰면 녹아요. 고리로 묶인 두 실패는 함께 올라가고 슬롯을 두 칸 써요."],
  ["모든 단계를 정말 깰 수 있나요?", "네. 서른 단계 모두 끝까지 풀리는 순서를 확인하고 넣었어요. 내 사진으로 만든 단계도 풀 수 있는 배치만 골라요."],
  ["내 사진은 서버로 올라가나요?", "아니요. 사진은 내 기기 안에서만 뜨개 그림으로 바뀌어요. 만든 단계와 진행 기록도 이 브라우저에만 남아요."],
];
write("wool", page({
  slug: "wool", name: "털실 풀기", cat: "GameApplication", faq,
  title: "털실 풀기 | 뜨개 그림을 풀어 실패에 감는 퍼즐 게임",
  desc: "뜨개 그림의 실을 아래에서부터 풀어 같은 색 실패에 감는 무료 퍼즐 게임입니다. 강아지, 돌고래, 판다 등 그림 30장이 있고, 내 사진을 넣어 새 단계를 만들 수도 있어요.",
  head: `<style>.k{padding-top:16px}.k .lede{margin-bottom:12px}#wg{position:relative;max-width:540px;height:min(860px,calc(100svh - 90px));min-height:560px;margin:0 auto;border:2px solid var(--ink);border-radius:16px;overflow:hidden;background:#e6f1fc}#wg iframe{display:block;width:100%;height:100%;border:0}#wx{display:none}.wr{display:flex;justify-content:center;margin:10px 0}
@media(max-width:639px){#wg{height:calc(100svh - 66px);margin-inline:calc(50% - 50vw);border-inline:0;border-radius:0}}
#wg.full{position:fixed;inset:0;z-index:2147483000;max-width:none;height:100dvh;min-height:0;margin:0;border:0;border-radius:0;display:grid;grid-template-rows:44px minmax(0,1fr)}#wg.full #wx{display:block;border:0;background:var(--ink);color:var(--paper);font:400 17px var(--font-play);cursor:pointer}</style>`,
  body: `<h1>털실 풀기</h1><p class="lede">아래에서부터 실을 풀어 같은 색 실패에 감으세요. 슬롯이 다 막히기 전에요.</p>
<div id="wg"><button type="button" id="wx">전체 화면 닫기</button><iframe id="wf" src="${ver("/tools/wool/play.html")}" title="털실 풀기 게임" allow="clipboard-write; autoplay"></iframe></div>
<div class="wr"><button type="button" class="btn" id="wb">전체 화면으로 하기</button></div>
${AD}
<section class="prose"><h2>슬롯을 비워 두는 법</h2><p>그림 맨 아래에 드러난 색부터 고르세요. 바로 감을 수 있는 실패는 슬롯을 금방 비워요. 같은 색 실패를 여러 개 올려 두면 한 줄만 막혀도 슬롯이 묶여요. 동굴 앞 칸을 먼저 비우면 숨은 실패를 일찍 볼 수 있고, 묶인 실패를 쓸 때는 슬롯 두 칸이 비었는지 먼저 보세요.</p></section>
<section class="prose"><h2>내 사진으로 단계 만들기</h2><p>단계 화면의 ‘내 그림’을 누르고 사진을 고르면 바로 뜨개 그림이 돼요. 얼굴이 크게 나오고 배경이 단순한 사진이 예쁘게 나와요. 만든 단계는 코드를 복사해 친구에게 보낼 수 있어요.</p></section>
${nextList([["eraser", "싹 다 지워드림", "색깔 일꾼을 불러 그림 지우기"], ["smash", "깨부수개", "강아지 포병대로 블록 부수기"], ["duel", "오늘의 대결", "색감, 초성, 맞춤법으로 매일 한 판"]])}
${faqList(faq)}`,
  script: `<script type="module">const g=document.getElementById("wg"),b=document.getElementById("wb"),x=document.getElementById("wx"),f=(on)=>{g.classList.toggle("full",on);document.documentElement.style.overflow=on?"hidden":"";(on?x:b).focus()};b.onclick=()=>f(true);x.onclick=()=>f(false);addEventListener("keydown",(e)=>{if(e.key==="Escape"&&g.classList.contains("full"))f(false)});</script>`,
}));
console.log("wool");
