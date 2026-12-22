import { build, seg, section, CSS } from "./media.mjs";
const N = ["도", "도#", "레", "미♭", "미", "파", "파#", "솔", "솔#", "라", "시♭", "시"], name = (m) => `${m < 48 ? "저음 " : ""}${m < 48 ? "" : Math.floor(m / 12) - 4 + "옥타브 "}${N[m % 12]}`, en = (m) => ["C", "C#", "D", "E♭", "E", "F", "F#", "G", "G#", "A", "B♭", "B"][m % 12] + (Math.floor(m / 12) - 1);
const opts = (a, b, on) => Array.from({ length: b - a + 1 }, (_, i) => a + i).map((m) => `<option value="${m}"${m === on ? " selected" : ""}>${name(m)} (${en(m)})</option>`).join("");
build({
  slug: "vocal", name: "음역대 테스트", cat: "EntertainmentApplication",
  title: "음역대 테스트 | 내 최고음 몇 옥타브인지 1분 만에 재기",
  desc: "마이크에 대고 '아' 하고 부르면 내 최저음과 최고음을 재서 몇 옥타브인지 알려 드려요. 노래 키를 몇 개 내려야 하는지 계산하고 음 맞추기, 두성 연습도 해 보세요. 목소리는 저장하지 않습니다.",
  css: CSS + `.stage{position:relative;background:var(--ink);border-radius:14px;overflow:hidden}.stage canvas{display:block;width:100%;height:300px}.stage .now{position:absolute;left:14px;top:10px;color:var(--paper);pointer-events:none}.stage .now b{display:block;font:800 30px/1.15 var(--font-latin);color:var(--sun)}.stage .now span{font-size:15px}
.tell{margin:0;font:400 20px/1.45 var(--font-play)}.steps{display:flex;gap:6px;list-style:none;margin:0;padding:0}.steps li{flex:1;height:8px;border-radius:3px;background:rgba(14,34,48,.16)}.steps li.on{background:var(--coral)}.steps li.ok{background:var(--mint)}
.res{display:grid;gap:14px}.res canvas{width:100%;height:92px;display:block}.res .big{font-size:clamp(27px,7.4vw,40px);font-family:var(--font-display);font-weight:400;margin:0;line-height:1.25}.res p{margin:0}.keyout{font:400 21px/1.45 var(--font-play)}@media(min-width:820px){.stage canvas{height:400px}}`,
  tool: `<h1>음역대 테스트</h1>
<p class="lede">마이크에 대고 '아' 하고 부르면 최저음과 최고음을 재 드려요.</p>
<div id="tool"><div class="cols">
<div class="stack">
${seg("mode", "무엇을 할까요", [["range", "음역 재기"], ["match", "음 맞추기"], ["siren", "두성 연습"]], "range")}
<div class="stage"><canvas id="cv" role="img" aria-label="부르는 음의 높이가 움직이는 화면"></canvas><div class="now"><b id="nn">준비</b><span id="nh">시작을 누르세요</span></div></div>
</div>
<div class="stack">
<ol class="steps" id="steps" aria-hidden="true"></ol>
<p class="tell" id="tell" role="status"></p>
<button class="btn main wide huge" id="go" type="button">마이크 켜고 시작</button>
<button class="btn wide" id="stop" type="button" hidden>그만하기</button>
<p class="hint" id="why" style="margin:0">음 높이를 재려고 마이크를 써요. 목소리는 이 기기에서만 듣고 저장하거나 보내지 않아요.</p>
<p class="warn" id="err" role="alert" hidden></p>
<div class="dark res" id="res" hidden></div>
<div class="row" id="resB" hidden><button class="btn main" id="share" type="button">결과 보내기</button><button class="btn" id="img" type="button">그림으로 저장</button></div>
<div class="panel stack" id="key"><h2 style="margin:0">몇 키 내려야 할까</h2><div class="two"><div class="f"><label for="mine">내 최고음</label><select id="mine">${opts(57, 90, 67)}</select></div><div class="f"><label for="top">노래 최고음</label><select id="top">${opts(57, 90, 71)}</select></div></div><p class="keyout" id="keyout" aria-live="polite"></p></div>
</div></div><p id="toast" class="toast" role="status"></p></div>`,
  after: section("옥타브 숫자가 책마다 다른 까닭", "한국 노래 게시판에서는 피아노 가운데 도(C4)를 '1옥타브 도'라고 부르는 경우가 많아요. 국제 표기로는 같은 음이 4옥타브입니다. 이 페이지는 두 가지를 함께 적어요. 예를 들어 2옥타브 솔은 G5와 같은 음입니다.")
    + section("정확하게 재려면", "조용한 방에서 휴대폰을 입에서 한 뼘쯤 떼고, 한 음을 0.5초 넘게 끌어 주세요. 스치듯 지나간 음은 세지 않습니다. 이어폰 마이크보다 휴대폰 마이크가 나을 때가 많아요. 삑 소리나 기침이 끼면 틀릴 수 있으니 이상하면 다시 재 보세요.", "아침에는 낮은 음이, 몸이 풀린 저녁에는 높은 음이 더 잘 나옵니다. 하루 결과로 내 목소리를 정하지 마세요.")
    + `<section class="prose"><h2>합창에서 말하는 음역</h2><div class="scroll"><table><thead><tr><th>파트</th><th>보통 부르는 범위</th></tr></thead><tbody>${[["소프라노", 60, 91], ["메조소프라노", 57, 79], ["알토", 53, 72], ["테너", 50, 69], ["바리톤", 47, 65], ["베이스", 43, 60]].map(([a, b, c]) => `<tr><td>${a}</td><td>${en(b)}~${en(c)}</td></tr>`).join("")}</tbody></table></div><p class="src" style="margin-top:10px">출처: <a href="https://en.wikipedia.org/wiki/Vocal_range" rel="noopener" target="_blank">위키백과 Vocal range</a> (2026년 12월 확인). 사람마다 다르고, 파트는 음역뿐 아니라 음색으로도 정해요.</p></section>`
    + section("두성 연습은 가볍게", "사이렌 연습은 낮은 음에서 높은 음까지 끊지 않고 미끄러졌다 내려오는 연습이에요. 크게 지르지 말고 하품하듯 작게 불러 보세요. 목이 아프거나 쉬거나 어지러우면 바로 멈추세요. 쉰 목소리가 2주 넘게 이어지면 이비인후과에서 확인하는 것이 좋습니다."),
  next: [["mr", "노래 MR 만들기", "계산한 만큼 키를 내려 반주를 만들어요."], ["beat", "비트 만들기", "칸을 눌러 나만의 드럼 비트를 찍어요."], ["music", "지금 이 시간 라디오", "시간에 맞춰 즉석에서 만들어지는 음악."]],
  faq: [["가성도 최고음에 들어가나요?", "진성과 가성을 따로 재요. 세 번째 단계에서 가성을 부르거나 건너뛰면 됩니다. 노래 키를 계산할 때는 진성 최고음을 씁니다."], ["마이크를 거절했는데 다시 켜려면요?", "주소창 왼쪽의 자물쇠나 설정 그림을 눌러 마이크를 허용으로 바꾼 뒤 새로고침하세요. 마이크 없이도 최고음을 직접 골라 키를 계산할 수 있어요."], ["한 옥타브 틀리게 나와요", "아주 낮거나 거친 소리는 기계가 한 옥타브 위나 아래로 들을 때가 있어요. '아' 대신 '우'로 부드럽게 불러 보세요."]],
});
