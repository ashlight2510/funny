import { build, seg, section } from "./file.mjs";
build({
  slug: "charcount", name: "글자 수 세기",
  title: "글자수 세기 | 공백 포함·제외, 바이트, 자소서 글자 수",
  desc: "글을 쓰는 동안 공백 포함과 제외 글자 수, 바이트, 원고지 매수를 바로 세요. 자기소개서 문항별 제한을 정하면 남은 글자와 넘친 부분을 보여 드리고, 원고지로도 볼 수 있어요.",
  css: `.k .f textarea#t{min-height:300px;font:400 18px/1.8 var(--font-body);resize:vertical}.nums{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}.nums>div{padding:10px 0;border-bottom:1px solid rgba(255,246,222,.25)}.nums b{display:block;font:800 clamp(28px,7vw,40px)/1.1 var(--font-latin);font-variant-numeric:tabular-nums}.nums .hot b{color:var(--sun)}.nums small{font-size:14px;line-height:1.4;display:block}.nums .sm b{font-size:22px}
.goal .bar{height:18px;border:2px solid var(--ink);border-radius:6px;background:var(--paper-2)}.goal .bar i{background:var(--mint)}.goal.over .bar i{background:var(--coral)}.goal strong{font:400 22px/1.4 var(--font-play)}.cut{max-height:130px;overflow:auto;padding:12px 14px;border-radius:9px;background:#ffe3dd;font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}.cut mark{background:none;color:#a32413;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.qs{display:flex;gap:8px;overflow-x:auto;padding:3px}.qs button{flex:none;min-height:46px;padding:4px 14px;border:2px solid var(--ink);border-radius:10px 10px 0 0;border-bottom-width:4px;background:var(--paper-2);font:400 16px var(--font-play);color:var(--ink);cursor:pointer}.qs [aria-current=true]{background:var(--sun)}
.gk{display:grid;gap:18px;justify-items:center;background:#d8cfb4;border:2px solid var(--ink);border-radius:14px;padding:16px;max-height:720px;overflow:auto}.gk canvas{width:100%;max-width:820px;height:auto;display:block}.words{display:flex;flex-wrap:wrap;gap:8px}.words span{padding:4px 12px;border:1.5px solid var(--ink);border-radius:8px;background:var(--paper-2);font-size:16px}
.mini{display:none}@media(max-width:819px){.mini{display:flex;gap:16px;justify-content:space-between;position:sticky;top:0;z-index:4;padding:9px 14px;border-radius:9px;background:var(--ink);color:var(--paper);font-size:14px}.mini b{margin-left:6px;color:var(--sun);font:800 19px var(--font-latin)}.k .f textarea#t{min-height:230px}.cols>.stack:first-child>.row{display:grid;grid-template-columns:1fr 1fr}#quick .btn{flex:1 1 0;padding:8px 4px}.two-up{display:flex;flex-direction:column}.side{order:0}}`,
  tool: `<h1>글자 수 세기</h1>
<div class="cols two-up"><div class="stack">
<div class="qs" id="qs"></div>
<div class="mini" id="mini" aria-hidden="true"></div>
<div class="f"><label for="t" class="sr">글</label><textarea id="t" spellcheck="false" placeholder="여기에 쓰거나 붙여넣으세요. 바로 세어 드려요."></textarea></div>
<div class="row"><button class="btn main" id="copy" type="button">글 복사</button><button class="btn" id="tidy" type="button">빈칸 정리</button><button class="btn" id="undo" type="button" disabled>되돌리기</button><button class="btn" id="wipe" type="button">지우기</button></div>
<label class="chk"><input type="checkbox" id="keep">이 기기에 저장해 두고 이어 쓰기</label><p class="hint" style="margin-top:0">글은 서버로 보내지 않아요. 켜면 이 브라우저에만 저장합니다. 여럿이 쓰는 컴퓨터에서는 끄세요.</p></div>
<div class="stack side">
<div class="dark"><div class="nums" id="nums" aria-live="off"></div></div>
<div class="panel goal stack" id="goal"><div class="two"><div class="f"><label for="lim">글자 제한</label><input id="lim" type="number" inputmode="numeric" min="0" placeholder="예: 700"></div><div class="f"><label for="unit">세는 기준</label><select id="unit"><option value="all">공백 포함</option><option value="no">공백 제외</option><option value="euc">바이트 (한글 2)</option><option value="utf">바이트 (한글 3)</option></select></div></div>
<div class="row" id="quick"></div><div id="goalOut" hidden><strong id="left" role="status"></strong><div class="bar"><i id="gb"></i></div></div><div class="cut" id="cut" hidden></div></div>
<div class="f"><label for="nl">줄바꿈 세는 법</label><select id="nl"><option value="1">1자, 1바이트</option><option value="2">1자, 2바이트</option><option value="0">세지 않기</option></select></div></div></div>
<div class="sec stack" style="margin-top:36px"><h2>내 글을 원고지에 옮기면</h2><div class="gk" id="gk"></div><div class="row"><button class="btn" id="gkSave" type="button">원고지 그림 저장</button><button class="btn" id="gkSend" type="button">원고지 보내기</button></div><p class="hint" id="gkNote"></p>
<div id="rep" hidden><h3>자주 되풀이한 말</h3><div class="words" id="words"></div></div><p class="hint" id="long" hidden></p></div>`,
  after: section("한글 한 글자는 몇 바이트인가요", '<div class="scroll"><table><thead><tr><th scope="col">글자</th><th scope="col">EUC-KR</th><th scope="col">UTF-8</th></tr></thead><tbody><tr><td>한글 (가)</td><td>2바이트</td><td>3바이트</td></tr><tr><td>영문, 숫자, 빈칸</td><td>1바이트</td><td>1바이트</td></tr><tr><td>줄바꿈</td><td>1 또는 2바이트</td><td>1 또는 2바이트</td></tr></tbody></table></div>', '<p style="margin-top:14px">채용 사이트나 생활기록부처럼 바이트로 제한하는 곳은 저마다 세는 법이 달라요. 안내문에 "한글 2바이트"라고 적혀 있으면 한글 2, "한글 3바이트"라고 적혀 있으면 한글 3을 고르세요.</p>')
    + section("자기소개서는 이렇게 맞춰 보세요", "위쪽의 문항 탭에 문항을 나눠 쓰고 제한을 따로 정하세요. 넘친 글자는 빨간 글씨로 어디부터인지 보여 드려요. '빈칸 정리'를 누르면 두 칸 띄어쓰기와 불필요한 빈 줄이 없어져서 몇 글자를 벌 수 있습니다.", "제출하는 사이트의 글자 수와 다르면 대개 줄바꿈 때문이에요. 줄바꿈 세는 법을 바꿔서 맞춰 보세요."),
  next: [["ocr", "사진에서 글자 뽑기", "종이 글이나 캡처를 글자로 바꿔요."], ["hwp", "한글 파일 열기", "한글 문서의 글자를 꺼내요."], ["imtranslate", "이미지 번역기", "사진 속 외국어를 한국어로 바꿔요."]],
  faq: [["공백 제외는 무엇을 빼나요?", "빈칸, 탭, 줄바꿈을 모두 빼고 셉니다."], ["이모지는 몇 글자로 세나요?", "이모지는 보이는 모양 하나를 한 글자로 셉니다. 사이트에 따라 두 글자 이상으로 세는 곳도 있어요. 한글 2바이트 방식에는 원래 이모지가 없어서, 여기서는 하나를 2바이트로 셉니다."], ["원고지 매수는 어떻게 세나요?", "글자 수를 200으로 나누지 않고, 200자 원고지에 실제로 옮겨 적었을 때의 장수를 셉니다. 문단 첫 칸을 비우고 숫자와 영어 소문자는 한 칸에 두 자씩 넣어요."]],
});
