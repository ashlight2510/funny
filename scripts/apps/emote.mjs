// 마음 약장: 느낌을 고르면 꼭 맞는 감정 단어 서랍이 열리고, 그 말로 한 문장을 만들어 꺼낸다. (옛 익명 게시판 자리)
import { build, AD, nextList, faqList } from "./journal-common.mjs";
const CAT = [["좋음", "#ffb81c"], ["화", "#ff4b33"], ["슬픔", "#2aa9e0"], ["불안", "#17384a"], ["쑥스러움", "#ff8fa8"], ["지침", "#8b9a8e"], ["마음 감", "#16b892"], ["알쏭달쏭", "#8fd14f"]];
// [단어, 과거형, 갈래, 느낌, 어디서 온, 뜻, 비슷한 말과 다른 점]
const W = [
["뿌듯하다", "뿌듯했어", 0, "hf", "ms", "애쓴 일이 잘되어 가슴이 꽉 차는 느낌이에요.", "남이 알아줘야 하는 자랑스러움과 달리 혼자서도 충분해요."],
["홀가분하다", "홀가분했어", 0, "h", "wm", "짐이나 걱정을 내려놓아 가볍고 편한 느낌이에요.", "시원하다는 끝난 순간에, 홀가분하다는 내려놓은 뒤에 더 어울려요."],
["설레다", "설렜어", 0, "fh", "pw", "기다리는 일이 있어 가슴이 살랑살랑 들뜬 느낌이에요.", "긴장과 몸은 비슷하지만, 어서 왔으면 하는 마음이 있어요."],
["든든하다", "든든했어", 0, "h", "p", "믿을 데가 있어 마음이 단단히 받쳐진 느낌이에요.", "편안함에 ‘내 편이 있다’가 더해진 말이에요."],
["후련하다", "후련했어", 0, "h", "pw", "답답하게 막혔던 것이 풀려 시원한 느낌이에요.", "하고 싶던 말을 해 버렸을 때 가장 잘 맞아요."],
["흐뭇하다", "흐뭇했어", 0, "h", "p", "바라보기만 해도 마음에 들어 미소가 나는 느낌이에요.", "내 일이면 뿌듯, 남의 일이면 흐뭇이 어울려요."],
["억울하다", "억울했어", 1, "agt", "pw", "잘못이 없는데 나쁜 일을 당하거나 오해받아 답답한 느낌이에요.", "화가 난 밑바닥에 ‘그게 아닌데’가 있다면 이 말이에요."],
["분하다", "분했어", 1, "ag", "pw", "졌거나 당한 일이 원통해서 속이 끓는 느낌이에요.", "아쉬움보다 뜨겁고, 다시 붙고 싶은 마음이 있어요."],
["짜증스럽다", "짜증스러웠어", 1, "ab", "xw", "작은 일이 자꾸 거슬려 신경이 곤두선 느낌이에요.", "이유를 모르겠다면 배고픔이나 졸림부터 살펴봐도 좋아요."],
["괘씸하다", "괘씸했어", 1, "ag", "p", "믿거나 봐줬던 사람이 도리에 어긋나게 굴어 밉살스러운 느낌이에요.", "모르는 사람보다는 잘해 준 사람에게 더 자주 느껴요."],
["못마땅하다", "못마땅했어", 1, "g", "pw", "마음에 들지 않아 좋게 보이지 않는 느낌이에요.", "화까지는 아니지만 고개가 저어질 때예요."],
["약오르다", "약올랐어", 1, "ag", "p", "놀림받거나 뜻대로 안 돼서 은근히 골이 나는 느낌이에요.", "크게 화내기엔 우습고, 그냥 넘기기엔 분할 때 써요."],
["서운하다", "서운했어", 2, "gt", "p", "내 마음만큼 돌아오지 않아 모자라고 아쉬운 느낌이에요.", "상대에게 기대가 있었다는 뜻이에요. 미움과는 달라요."],
["허전하다", "허전했어", 2, "e", "px", "있던 것이 없어져 한구석이 빈 느낌이에요.", "외롭다는 사람이 그리운 것, 허전하다는 빈자리가 느껴지는 거예요."],
["서럽다", "서러웠어", 2, "ta", "pm", "억울하고 슬픈 마음이 겹쳐 울컥하는 느낌이에요.", "아픈데 혼자일 때처럼, 돌봄받지 못한 슬픔에 가까워요."],
["속상하다", "속상했어", 2, "tag", "pwm", "일이 뜻대로 안 되거나 마음을 다쳐 괴로운 느낌이에요.", "화와 슬픔이 섞여 있을 때 가장 무난하게 꺼낼 수 있어요."],
["외롭다", "외로웠어", 2, "eb", "px", "기대거나 마음을 나눌 데가 없어 쓸쓸한 느낌이에요.", "옆에 사람이 있어도 통하지 않으면 느낄 수 있어요."],
["그립다", "그리웠어", 2, "etg", "p", "보고 싶거나 돌아가고 싶은 마음이 간절한 느낌이에요.", "사람만이 아니라 장소, 계절, 예전의 나도 그리울 수 있어요."],
["조마조마하다", "조마조마했어", 3, "f", "wp", "어떻게 될지 몰라 마음을 놓지 못하는 느낌이에요.", "결과를 기다리는 중이라면 불안보다 이 말이 또렷해요."],
["막막하다", "막막했어", 3, "aeb", "wm", "어디서부터 해야 할지 보이지 않아 답답한 느낌이에요.", "큰일을 작은 조각 하나로 줄이면 조금 옅어지기도 해요."],
["초조하다", "초조했어", 3, "f", "w", "시간은 가는데 일이 안 풀려 애가 타는 느낌이에요.", "조마조마는 기다림, 초조는 시간에 쫓김이에요."],
["걱정스럽다", "걱정스러웠어", 3, "gf", "pw", "나쁜 일이 생길까 봐 마음이 쓰이는 느낌이에요.", "걱정할 대상이 분명할 때 써요. 대상이 없으면 불안에 가까워요."],
["찜찜하다", "찜찜했어", 3, "g", "wpx", "개운하지 않고 무언가 마음에 걸리는 느낌이에요.", "빠뜨린 말이나 확인 안 한 일이 있는지 떠올려 보세요."],
["불안하다", "불안했어", 3, "fag", "xmw", "꼭 집어 말할 수 없지만 마음이 편하지 않고 조마조마한 느낌이에요.", "무엇이 불안한지 하나 떠오르면 걱정으로 바뀌어 다루기 쉬워져요."],
["민망하다", "민망했어", 4, "c", "pm", "보기나 듣기에 낯부끄러워 어쩔 줄 모르는 느낌이에요.", "내 일이 아니어도, 남의 모습을 보다가도 느낄 수 있어요."],
["창피하다", "창피했어", 4, "cg", "pm", "체면이 깎인 것 같아 숨고 싶은 느낌이에요.", "대부분 남들은 내 생각보다 빨리 잊어요."],
["쑥스럽다", "쑥스러웠어", 4, "ch", "p", "칭찬이나 관심이 어색해서 멋쩍은 느낌이에요.", "싫은 게 아니라 좋은데 어색한 쪽이에요."],
["머쓱하다", "머쓱했어", 4, "c", "p", "말이나 행동이 어긋나 흥이 꺾이고 어색한 느낌이에요.", "농담이 안 통했을 때 딱 맞아요."],
["미안하다", "미안했어", 4, "gt", "p", "남에게 폐를 끼치거나 못해 줘서 마음이 편치 않은 느낌이에요.", "말로 꺼냈을 때 가장 빨리 가벼워지는 단어예요."],
["후회스럽다", "후회스러웠어", 4, "ga", "m", "다르게 할걸 하고 지난 일을 자꾸 되짚는 느낌이에요.", "자책은 나를 탓하고, 후회는 선택을 아쉬워해요."],
["버겁다", "버거웠어", 5, "ba", "wp", "감당하기에 무겁고 힘에 부치는 느낌이에요.", "게으른 게 아니라 짐이 많은 거예요. 하나를 덜 수 있는지 보세요."],
["지긋지긋하다", "지긋지긋했어", 5, "ba", "wp", "너무 오래 되풀이되어 몸서리나게 싫은 느낌이에요.", "지루함에 화가 조금 섞였을 때예요."],
["무기력하다", "무기력했어", 5, "be", "xm", "무엇을 할 힘도 마음도 나지 않는 느낌이에요.", "의지 문제가 아닐 때가 많아요. 2주 넘게 이어지면 상담을 받아 보세요."],
["허탈하다", "허탈했어", 5, "eb", "w", "애쓴 일이 헛되거나 갑자기 끝나 힘이 쭉 빠진 느낌이에요.", "잘 끝난 뒤에도 올 수 있어요. 긴장이 풀린 자리예요."],
["지치다", "지쳤어", 5, "b", "wpm", "애쓴 시간이 길어 몸과 마음의 힘이 바닥난 느낌이에요.", "피곤은 자면 풀리고, 지침은 쉬는 시간이 더 필요해요."],
["시들하다", "시들했어", 5, "be", "wmx", "좋아하던 것에 흥이 줄어 대수롭지 않은 느낌이에요.", "싫어진 것과는 달라요. 잠깐 멀어지면 돌아오기도 해요."],
["고맙다", "고마웠어", 6, "ht", "p", "받은 마음이나 도움이 기뻐 갚고 싶은 느낌이에요.", "무엇이 고마운지 하나 짚으면 훨씬 잘 전해져요."],
["애틋하다", "애틋했어", 6, "tf", "p", "아끼는 마음에 안타까움이 섞여 깊이 정이 가는 느낌이에요.", "좋아하지만 마음껏 곁에 있지 못할 때 어울려요."],
["안쓰럽다", "안쓰러웠어", 6, "t", "p", "힘든 사정이 딱해 마음이 아픈 느낌이에요.", "불쌍하다보다 가깝고 다정한 말이에요."],
["뭉클하다", "뭉클했어", 6, "th", "p", "감동이 북받쳐 가슴이 꽉 차오르는 느낌이에요.", "슬퍼서 우는 게 아닌데 눈물이 날 때 꺼내 보세요."],
["부럽다", "부러웠어", 6, "g", "pm", "남이 가진 것을 나도 갖고 싶은 느낌이에요.", "내가 뭘 원하는지 알려 주는 솔직한 단어예요."],
["반갑다", "반가웠어", 6, "hf", "p", "기다리던 사람이나 일을 만나 기쁜 느낌이에요.", "오랜만일수록 더 진해져요."],
["뒤숭숭하다", "뒤숭숭했어", 7, "gf", "x", "마음이 어수선해 한곳에 머물지 못하는 느낌이에요.", "큰 소식을 들었거나 꿈자리가 이상했던 날 어울려요."],
["얼떨떨하다", "얼떨떨했어", 7, "fe", "wp", "갑작스러운 일에 정신이 없고 실감 나지 않는 느낌이에요.", "좋은 일에도 나쁜 일에도 쓸 수 있어요."],
["시원섭섭하다", "시원섭섭했어", 7, "eh", "wp", "끝나서 후련한데 한편으로는 아쉬운 느낌이에요.", "마음이 하나일 필요는 없다는 걸 보여 주는 말이에요."],
["싱숭생숭하다", "싱숭생숭했어", 7, "f", "x", "마음이 들떠 갈피를 못 잡고 어수선한 느낌이에요.", "계절이 바뀔 때나 큰 결정을 앞두고 자주 와요."],
["떨떠름하다", "떨떠름했어", 7, "g", "pw", "마음에 썩 내키지 않아 개운하지 않은 느낌이에요.", "괜찮다고 했는데 사실 안 괜찮을 때예요."],
["먹먹하다", "먹먹했어", 7, "ate", "px", "가슴이 막힌 듯 말이 나오지 않는 느낌이에요.", "슬픔이 너무 커서 아직 이름이 없을 때 쓰기 좋아요."],
];
const FEEL = [["a", "가슴이 답답"], ["g", "자꾸 곱씹음"], ["e", "속이 텅 빔"], ["t", "눈물이 핑"], ["b", "몸이 축 처짐"], ["f", "두근두근"], ["c", "얼굴이 화끈"], ["h", "입꼬리가 올라감"]], FROM = [["p", "사람 때문에"], ["w", "일 때문에"], ["m", "나 때문에"], ["x", "모르겠음"]];
const WANT = ["그냥 들어만 줘.", "잠깐 혼자 있고 싶어.", "다음엔 미리 말해 주면 좋겠어.", "오늘은 옆에 있어 줘.", "같이 기뻐해 줘.", "대답은 안 해도 돼."];
const faq = [
  ["이 결과가 제 진짜 감정인가요?", "정답을 알려 드리는 검사가 아니에요. 고른 느낌과 가까운 단어를 보여 드리는 사전이니, 읽어 보고 ‘이거다’ 싶은 말을 직접 고르면 됩니다."],
  ["적은 문장이 저장되나요?", "저장하지도 보내지도 않아요. 어떤 단어 서랍을 언제 열었는지만 이 기기에 남고, 단어장에서 지울 수 있어요."],
  ["예전에 있던 익명 이야기는 어디로 갔나요?", "희노애락 익명 게시판은 닫고, 내 마음을 말로 꺼내는 도구로 바꿨어요. 이제 이 페이지는 글을 서버로 보내지 않습니다."],
  ["감정이 한꺼번에 여러 개예요", "흔한 일이에요. 서랍을 두 개 열어 ‘서운했고 걱정스러웠어’처럼 이어서 말해도 됩니다."],
];
build({
  slug: "emote", name: "마음 약장", title: "감정 단어 찾기: 이 기분을 뭐라고 말할까, 감정 표현 사전", desc: "답답한데 화난 건지 서운한 건지 모르겠을 때, 몸의 느낌을 고르면 꼭 맞는 감정 단어 서랍이 열려요. 서운하다, 허전하다, 억울하다 등 48개 단어의 뜻과 차이를 보고 한 문장으로 꺼내 보세요.", faq,
  body: `<div class="em"><h1>마음 약장</h1><p class="lede">이 기분, 뭐라고 하지? 느낌을 고르면 맞는 서랍이 열려요.</p>
<div class="cols"><div class="stack" id="ask"><div><span class="lab" id="l1">지금 몸은 어떤 느낌이에요?</span><div class="chips" id="fe" role="group" aria-labelledby="l1"></div></div><div><span class="lab" id="l2">어디서 온 것 같아요?</span><div class="chips" id="fr" role="group" aria-labelledby="l2"></div></div><div id="near" aria-live="polite"></div></div>
<div class="cab"><div class="roof"></div><div class="grid" id="grid"></div><div class="foot"></div></div></div><p id="cnt" class="hint" style="margin-top:12px"></p><p id="toast" class="toast" role="status"></p></div>
<dialog class="sheet slip" id="sl" aria-labelledby="w"><div class="tag" id="ct"></div><h2 id="w" tabindex="-1"></h2><p id="mean"></p><p id="diff" class="df"></p><div id="hp"></div><h3>말로 꺼내기</h3><div class="f"><label for="wh">무슨 일이 있었어요? (안 적어도 돼요)</label><input id="wh" maxlength="80" placeholder="어제 답장이 없어서"></div><div class="chips" id="wa" role="group" aria-label="바라는 것" style="margin:10px 0"></div><p class="say" id="say"></p><div class="row"><button type="button" class="btn main" id="cp">문장 복사</button><button type="button" class="btn" id="sh">단어 보내기</button><button type="button" class="btn" id="cl">서랍 닫기</button></div></dialog>
${AD}
<section class="prose"><h2>‘짜증 나’ 대신 쓸 수 있는 말</h2><p>짜증이라는 말 안에는 여러 감정이 들어 있어요. 약속이 취소됐다면 서운함, 오해를 받았다면 억울함, 할 일이 너무 많다면 버거움일 수 있습니다. 단어가 또렷해지면 상대도 무엇을 도와야 할지 알기 쉬워져요.</p><p>말을 꺼낼 때는 ‘너는 왜’보다 ‘나는’으로 시작해 보세요. ‘너는 왜 연락을 안 해’와 ‘나는 기다리다가 서운했어’는 돌아오는 대답이 다릅니다.</p></section>
${nextList([["heal", "🍲 위로 한 그릇", "힘들었던 일을 고르면 국물이 나와요"], ["melancholy", "🌧️ 오늘 마음 날씨", "가라앉는 날, 작은 행동 세 가지"], ["fight-style", "🥊 갈등 유형 테스트", "싸울 때 나는 어떤 스타일일까요"]])}
${faqList(faq)}`,
}, `.em #ask{align-content:start;gap:14px}.em .chips button{min-height:46px}.em #near{min-height:112px}.em .best{display:flex;flex-wrap:wrap;gap:8px}.em .best button{min-height:54px;padding:6px 16px;border:2px solid var(--ink);border-radius:4px;background:#ffe9a8;font:400 21px var(--font-play);color:var(--ink);cursor:pointer;box-shadow:inset 0 -5px 0 var(--c)}.em .best button:hover{background:var(--sun)}
.em .cab{background:#8a5a34;border:3px solid var(--ink);border-radius:10px 10px 4px 4px;padding:0 9px;position:relative}.em .roof{height:16px;margin:0 -9px 9px;background:#5f3a1d;border-radius:6px 6px 0 0}.em .foot{height:14px;margin:9px -9px 0;background:#5f3a1d}.em .grid{display:grid;grid-auto-rows:1fr;grid-template-columns:repeat(4,1fr);gap:6px}@media(min-width:820px){.em .grid{grid-template-columns:repeat(6,1fr)}}
.em .dw{position:relative;min-height:58px;padding:5px 2px 14px;border:2px solid #3d2410;border-radius:3px;background:#b5793f;cursor:pointer;color:var(--ink);transition:transform .35s,background .35s,box-shadow .35s;touch-action:manipulation;min-width:0}.em .dw span{display:grid;place-items:center;min-height:26px;background:#fff6de;border-radius:2px;margin:0 2px;font:400 14px/1.15 var(--font-play);letter-spacing:-.05em;word-break:keep-all;overflow-wrap:normal}.em .dw::after{content:"";position:absolute;left:50%;bottom:4px;width:10px;height:7px;margin-left:-5px;border-radius:0 0 6px 6px;background:var(--c);border:1.5px solid #3d2410}.em .dw:hover{background:#cf9252}.em .dw.dim{background:#7d5230}.em .dw.dim span{background:#d9c7a4}.em .dw.on{transform:translateY(5px) scale(1.05);background:#ffb81c;box-shadow:0 -5px 0 #3d2410;z-index:1}.em .dw.got span{box-shadow:inset 0 -3px 0 var(--c)}
.k .slip h2{font-size:38px;margin:4px 0 6px;outline:0}.k .slip .tag{display:inline-block;padding:3px 12px;border-radius:4px;background:var(--c);color:var(--t);font:400 15px var(--font-play)}.k .slip .df{padding:10px 14px;background:#fff0c4;border-radius:8px}.k .slip .say{background:#ffe27a;border-radius:16px 16px 4px 16px;padding:14px 18px;font:400 19px/1.5 var(--font-play);margin:0 0 12px}.k .slip .help{margin-bottom:14px}`,
() => {
  const { W, CAT, FEEL, FROM, WANT } = D, KEY = "ff-emote-words", T = today(); let feel = [], from = null, cur = null, want = 0; const g0 = store.get(KEY, {}), got = g0 && typeof g0 === "object" && !Array.isArray(g0) ? g0 : {};
  const order = W.map((_, i) => i).sort((a, b) => (a * 29 % 48) - (b * 29 % 48)), dark = [1, 3, 5];
  const grid = $("#grid"); fill(grid, order.map((i) => el("button", { type: "button", class: "dw", "data-i": i, style: "--c:" + CAT[W[i][2]][1], onclick: () => open(i) }, el("span", {}, W[i][0].length > 4 ? W[i][0].slice(0, -2) + "\u200b" + W[i][0].slice(-2) : W[i][0]))));
  function chips(box, list, on, tap) { fill($(box), list.map(([k, n]) => el("button", { type: "button", "aria-pressed": String(on(k)), onclick: (e) => { tap(k); $$("button", $(box)).forEach((b, i) => b.setAttribute("aria-pressed", on(list[i][0]))); match(); } }, n))); }
  function match() {
    const any = feel.length || from, sc = W.map((w) => { const f = feel.filter((k) => w[3].includes(k)).length; return feel.length && !f ? 0 : f * 3 - (w[3].length - f) * .4 + (from && w[4].includes(from) ? 2.2 - w[4].indexOf(from) * .3 : from ? -1.5 : 0) + 1.6; });
    const top = !any ? [] : W.map((_, i) => i).filter((i) => sc[i] > 1).sort((a, b) => sc[b] - sc[a]).slice(0, 5);
    for (const b of $$(".dw", grid)) { const i = +b.dataset.i; b.classList.toggle("on", top.includes(i)); b.classList.toggle("dim", !!any && !top.includes(i)); b.classList.toggle("got", !!got[W[i][0]]); }
    fill($("#near"), any ? [el("span", { class: "lab" }, top.length ? "이 말에 가까워요. 눌러서 뜻을 보세요" : "꼭 맞는 서랍이 없네요. 하나만 골라 볼까요?"), el("div", { class: "best" }, top.map((i) => el("button", { type: "button", style: "--c:" + CAT[W[i][2]][1], onclick: () => open(i) }, W[i][0])))] : el("p", { class: "hint" }, "여러 개 골라도 되고, 아래 약장에서 끌리는 서랍을 바로 열어도 돼요."));
    const n = W.filter((w) => got[w[0]]).length; fill($("#cnt"), "내 마음 단어장: 48개 중 " + n + "개를 열어 봤어요. ", n ? el("button", { type: "button", class: "mini", style: "text-decoration:underline", onclick: () => { if (!confirm("열어 본 기록을 지울까요?")) return; for (const k in got) delete got[k]; store.set(KEY, got); match(); } }, "기록 지우기") : null);
  }
  const line = () => { const w = $("#wh").value.trim().replace(/[.!?]+$/, ""); return "나 " + (w ? w + " " : "오늘 좀 ") + cur[1] + ". " + WANT[want]; };
  function open(i) { cur = W[i]; const c = CAT[cur[2]]; $("#sl").style.setProperty("--c", c[1]); $("#sl").style.setProperty("--t", cur[2] === 3 ? "#fff6de" : "#0e2230"); $("#ct").textContent = c[0]; $("#w").textContent = cur[0]; $("#mean").textContent = cur[5]; $("#diff").textContent = cur[6]; $("#wh").value = ""; want = [0, 1, 6].includes(cur[2]) ? (cur[2] === 1 ? 2 : 4) : 0; wants(); fill($("#hp"), ["외롭다", "막막하다", "무기력하다", "서럽다", "먹먹하다", "불안하다", "지치다", "버겁다"].includes(cur[0]) ? help() : null); (got[cur[0]] ??= []); if (!got[cur[0]].includes(T)) got[cur[0]].push(T); store.set(KEY, got); match(); if (!$("#sl").open) $("#sl").showModal(); $("#sl").scrollTop = 0; $("#w").focus({ preventScroll: true }); }
  function wants() { fill($("#wa"), WANT.map((t, i) => el("button", { type: "button", "aria-pressed": String(i === want), onclick: () => { want = i; wants(); } }, t.replace(".", "")))); $("#say").textContent = line(); }
  $("#wh").oninput = () => { $("#say").textContent = line(); }; $("#cl").onclick = () => $("#sl").close(); $("#sl").onclick = (e) => { if (e.target === $("#sl")) $("#sl").close(); };
  $("#cp").onclick = async () => { const t = line(); $("#sl").close(); await copy(t, "문장을 복사했어요. 붙여 넣어 보내세요."); }; $("#sh").onclick = async () => { const w = cur; $("#sl").close(); await share("지금 내 마음은 ‘" + w[0] + "’ 서랍. 너는 요즘 어떤 서랍이야?", location.origin + location.pathname + "#w=" + encodeURIComponent(w[0])); };
  chips("#fe", FEEL, (k) => feel.includes(k), (k) => { feel = feel.includes(k) ? feel.filter((x) => x !== k) : [...feel, k]; }); chips("#fr", FROM, (k) => from === k, (k) => { from = from === k ? null : k; }); match(); hold($("#ask"));
  const jump = () => { const h = new URLSearchParams(location.hash.slice(1)).get("w"), i = W.findIndex((w) => w[0] === h); if (i >= 0) { history.replaceState(null, "", location.pathname); open(i); } }; addEventListener("hashchange", jump); jump();
}, { W, CAT, FEEL, FROM, WANT });
