import { build, drop, seg, section, empty, IMG, BOAT } from "./file.mjs";
build({
  slug: "image", name: "사진 이어붙이기", cat: "MultimediaApplication",
  title: "사진 이어붙이기 | 긴 캡처 합치기, 사진 PDF 만들기",
  desc: "사진 여러 장을 세로, 가로, 격자로 이어 붙이고 PDF로도 만드세요. 카톡 캡처는 겹친 부분을 찾아 지워 긴 캡처 한 장으로 만들어요. 사진은 서버로 올라가지 않습니다.",
  css: `.ord{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.ord li{position:relative;border:2px solid var(--ink);border-radius:10px;background:var(--paper);overflow:hidden}.ord li.drag{opacity:.4}
.ord .gr{display:block;width:100%;height:110px;padding:0;border:0;background:var(--paper-2);cursor:grab;touch-action:none}.ord .gr img{width:100%;height:100%;object-fit:contain;pointer-events:none;display:block}.ord .num{position:absolute;top:6px;left:6px;min-width:28px;padding:2px 6px;border-radius:7px;background:var(--ink);color:var(--paper);text-align:center;font:700 15px/1.5 var(--font-latin);pointer-events:none}
.ord .tl{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid var(--ink)}.ord .tl button{height:44px;border:0;background:none;font-size:17px;cursor:pointer;color:var(--ink)}.ord .tl button:hover{background:var(--sun)}.ord .tl button:disabled{opacity:.3}
.stage{max-height:640px;overflow:auto;border:2px solid var(--ink);border-radius:14px;padding:14px;text-align:center}.stage canvas{max-width:100%;height:auto;vertical-align:top;box-shadow:0 0 0 1px var(--line)}.stage.pdf{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;background:var(--paper)}.stage.pdf canvas{width:100%;background:#fff;border:1.5px solid var(--ink)}
.hint.good{color:#0b6b54}#bg{width:100%;height:50px;padding:4px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);cursor:pointer}#web iframe{width:100%;height:460px;border:2px solid var(--ink);border-radius:14px;background:#fff}
.mv{display:grid;gap:20px}@media(min-width:820px){.mv{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:32px;align-items:start}.mv>.right{position:sticky;top:16px}}`,
  tool: `<h1>사진 이어붙이기</h1>
<p class="lede">여러 장을 한 장으로, 또는 PDF 한 개로 묶어요. 카톡 캡처는 겹친 부분까지 지워 드려요.</p>
<div class="cols" id="start"><div class="stack">
${drop({ accept: IMG + ",.html,.htm", btn: "사진 고르기", hint: "여러 장을 한꺼번에 고르세요" })}
<p class="safe">사진은 이 기기 안에서만 합치고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 사진으로 해 보기</button></p></div>
${empty(`<svg viewBox="0 0 220 260"><g stroke="#0e2230" stroke-width="4"><rect x="30" y="8" width="160" height="80" fill="#bfe6f5"/><rect x="30" y="88" width="160" height="80" fill="#ffd9a0"/><rect x="30" y="168" width="160" height="80" fill="#cfeedd"/></g><circle cx="150" cy="40" r="15" fill="#ffb81c"/><path d="M50 128h110M50 144h70" stroke="#0e2230" stroke-width="6"/><path d="M60 226l34-40 26 26 16-14 30 28z" fill="#17384a"/></svg>`, "넣은 순서대로 이어 붙이고, 끌어서 순서를 바꿀 수 있어요.")}</div>
<p class="warn" id="err" role="alert" hidden></p>
<div class="mv" id="work" hidden>
<form class="stack" id="opt">
${seg("mode", "무엇을 만들까요", [["join", "사진 한 장"], ["pdf", "PDF"]], "join")}
<ul class="ord" id="ord"></ul>
<div class="stack" data-m="join">
${seg("dir", "잇는 방향", [["v", "세로"], ["h", "가로"], ["g", "격자"]], "v")}
<label class="chk" id="capRow"><input type="checkbox" id="cap">긴 캡처로 잇기 (겹친 화면 지우기)</label>
<div class="two"><div class="f" id="colBox" hidden><label for="cols">한 줄에</label><select id="cols"><option>2</option><option>3</option><option>4</option></select></div>
<div class="f"><label for="gap">사이 간격</label><input id="gap" type="range" min="0" max="80" value="0"></div><div class="f"><label for="pad">바깥 여백</label><input id="pad" type="range" min="0" max="120" value="0"></div></div>
<div class="two"><div class="f"><label for="bg">배경색</label><input id="bg" type="color" value="#ffffff"></div><div class="f"><label for="fmt">저장 형식</label><select id="fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div></div>
</div>
<div class="stack" data-m="pdf" hidden>
<div class="two"><div class="f"><label for="paper">용지</label><select id="paper"><option value="a4">A4</option><option value="fit">사진 크기에 맞춤</option></select></div><div class="f"><label for="ori">방향</label><select id="ori"><option value="auto">사진에 맞춰 자동</option><option value="p">세로</option><option value="l">가로</option></select></div></div>
<div class="two"><div class="f"><label for="per">한 쪽에</label><select id="per"><option value="1">1장</option><option value="2">2장</option><option value="4">4장</option></select></div><div class="f"><label for="mar">여백</label><select id="mar"><option value="0">없음</option><option value="24" selected>좁게</option><option value="48">넓게</option></select></div></div>
</div>
</form>
<div class="stack right">
<div class="stage" id="stage" tabindex="0" aria-label="미리보기"></div><p class="hint" id="info" role="status"></p>
<div class="row"><button class="btn main" id="go" type="button">저장</button><button class="btn" id="send" type="button">공유하기</button></div>
<button class="link" id="clear" type="button">처음부터 다시</button>
</div></div>
<div class="stack" id="web" hidden><h2 id="webName"></h2><iframe id="frame" sandbox="allow-same-origin allow-modals" title="HTML 미리보기"></iframe>
<div class="two"><div class="f"><label for="ww">화면 폭</label><select id="ww"><option value="794">A4 문서 (794px)</option><option value="1280">컴퓨터 (1280px)</option><option value="390">휴대폰 (390px)</option></select></div></div>
<div class="row"><button class="btn main" id="webPdf" type="button">PDF로 저장</button><button class="btn" id="webPrint" type="button">인쇄 창에서 저장 (글자 선택 가능)</button></div><p class="hint" id="webInfo" role="status">HTML 속 스크립트는 안전을 위해 실행하지 않아요. HTML이 인터넷 그림이나 글꼴을 쓰면 그 주소에서 불러와요.</p><button class="link" id="webClose" type="button">닫기</button></div>`,
  after: section("카톡 대화를 긴 캡처로 만드는 법", "대화를 조금씩 내리면서 캡처하세요. 앞 화면의 마지막 말풍선 한두 개가 다음 화면에도 보이게 찍는 것이 요령입니다. 사진을 넣고 '긴 캡처로 잇기'를 켜면 두 화면에서 똑같은 부분을 찾아 한 번만 남겨요.", "위쪽 상태 표시줄과 아래쪽 입력창도 중간에서는 빠집니다. 같은 휴대폰에서 찍은 같은 폭의 캡처여야 하고, 겹친 곳을 찾지 못하면 그대로 이어 붙입니다.")
    + section("사진을 PDF로 낼 때", "신분증 사본이나 영수증처럼 인쇄할 자료는 A4를 고르세요. 화면으로만 볼 자료는 '사진 크기에 맞춤'이 여백 없이 깔끔합니다. HTML 파일을 넣으면 웹 문서를 PDF로 바꾸는 화면이 열려요."),
  next: [["file", "사진 용량 줄이기", "합친 사진이 너무 크면 가볍게 줄여요."], ["pdfimg", "PDF를 이미지로", "PDF 쪽을 사진으로 바꿔요."], ["heic", "HEIC를 JPG로", "아이폰 사진을 어디서나 열리게 바꿔요."]],
  faq: [["크기가 다른 사진도 되나요?", "네. 세로로 이을 때는 폭을, 가로로 이을 때는 높이를 가장 큰 사진에 맞춥니다. 격자에서는 칸 안에 사진 전체가 보이게 넣어요."], ["몇 장까지 되나요?", "60장까지 넣을 수 있어요. 합친 사진이 브라우저 한계를 넘으면 자동으로 크기를 줄이고 화면에 알려 드립니다."], ["만든 PDF의 글자를 선택할 수 있나요?", "사진으로 만든 PDF라서 글자는 선택되지 않아요. 글자가 필요하면 사진에서 글자 뽑기를 써 보세요."]],
});
