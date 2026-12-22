import { build, drop, section, empty, stamp } from "./file.mjs";
stamp("/tools/hwp/worker.js");
build({
  slug: "hwp", name: "HWP 뷰어", cat: "BusinessApplication",
  title: "HWP 뷰어 | 한글 없이 HWP, HWPX 열고 PDF 변환",
  desc: "한글 프로그램 없이 HWP와 HWPX 파일을 열어 보세요. PDF와 HWPX로 바꾸고, 글자만 복사하거나 문구를 한꺼번에 바꿀 수 있어요. 문서는 서버로 올라가지 않습니다.",
  css: `.desk{display:grid;gap:18px;justify-items:center;padding:20px 12px;background:#cfc6ab;border:2px solid var(--ink);border-radius:14px;max-height:min(82vh,1100px);overflow:auto;scroll-behavior:smooth}.desk figure{margin:0;width:min(100%,var(--w,794px));background:#fff;border:1.5px solid var(--ink);position:relative}.desk img{display:block;width:100%;height:auto}.desk figcaption{position:absolute;right:8px;bottom:6px;padding:1px 9px;border-radius:6px;background:var(--ink);color:var(--paper);font:500 14px/1.6 var(--font-latin)}
.tabs{display:flex;gap:8px;overflow-x:auto;padding:3px}.tabs .btn{flex:none;max-width:240px;min-height:44px;font-size:16px;padding:6px 14px}.tabs .btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tabs [aria-current=true]{background:var(--ink);color:var(--paper)}
.view{display:grid;gap:22px}@media(min-width:820px){.view{grid-template-columns:minmax(0,1fr) 290px;align-items:start}.view>.side{position:sticky;top:14px}}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.acts .btn.main{grid-column:1/-1;min-height:56px;font-size:20px}.side details{border-top:1px solid var(--line)}.side summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font:400 17px var(--font-play)}.side details .f{margin-bottom:10px}.name{font:700 17px/1.4 var(--font-body);overflow-wrap:anywhere;margin:0!important}.zoom{display:flex;gap:6px;align-items:center;justify-content:flex-end}.zoom .btn{min-height:44px;min-width:48px;padding:4px 10px}
@media(max-width:819px){.view .side{order:-1}}
#print{display:none}@media print{body>*:not(main),main>*:not(#print){display:none!important}html,body{background:#fff!important}main.k{padding:0!important;max-width:none!important;margin:0!important}#print{display:block!important}#print img{display:block;width:100%;break-after:page;break-inside:avoid}#print img:last-child{break-after:auto}}`,
  tool: `<h1>HWP 뷰어</h1>
<p class="lede">한글 프로그램이 없어도 HWP, HWPX 문서를 원래 모양대로 보고 PDF로 바꿀 수 있어요.</p>
<div class="cols" id="start"><div class="stack">
${drop({ accept: ".hwp,.hwpx", btn: "한글 파일 고르기", hint: "HWP와 HWPX 모두 열려요" })}
<p class="safe">문서는 이 기기 안에서만 열고 서버로 보내지 않아요. 처음 한 번 뷰어 약 3MB를 내려받아요.</p></div>
${empty('<svg viewBox="0 0 300 210"><rect width="300" height="210" rx="8" fill="#cfc6ab"/><rect x="82" y="16" width="136" height="188" fill="#fff" stroke="#0e2230" stroke-width="3"/><path d="M104 44h92" stroke="#0e2230" stroke-width="8"/><path d="M104 66h92M104 78h92M104 90h60" stroke="#0e2230" stroke-width="3" opacity=".5"/><path d="M104 108h92v64h-92zM104 128h92M134 108v64" fill="none" stroke="#0e2230" stroke-width="3"/></svg>', "표와 그림까지 원래 자리에 보여 드려요.")}</div>
<p id="load" role="status" hidden></p><p class="warn" id="err" role="alert" hidden></p>
<form class="stack f" id="lock" hidden style="max-width:420px"><label for="pw">비밀번호가 걸린 문서예요</label><input id="pw" type="password" autocomplete="off"><p class="warn" id="pwBad" hidden>비밀번호가 맞지 않아요.</p><div class="row"><button class="btn main">열기</button><button class="btn" type="button" id="pwNo">취소</button></div></form>
<div class="stack" id="work" hidden style="margin-top:16px"><div class="tabs" id="tabs"></div>
<div class="view"><div class="desk" id="desk" tabindex="0" aria-label="문서 쪽 보기"></div>
<div class="stack side"><div><p class="name" id="name"></p><p class="hint" id="meta"></p></div>
<div class="acts"><button class="btn main" id="pdf" type="button">PDF로 저장</button><button class="btn" id="copyT" type="button">글자 복사</button><button class="btn" id="txt" type="button">TXT</button><button class="btn" id="hwpx" type="button">HWPX</button><button class="btn" id="docx" type="button">워드 (글자만)</button><button class="btn" id="prt" type="button" style="grid-column:1/-1">인쇄하기</button><button class="btn" id="allPdf" type="button" style="grid-column:1/-1" hidden></button></div>
<div id="pbox" hidden><div class="bar"><i id="pb"></i></div><p class="hint" id="pt" role="status"></p></div>
<details><summary>문구 한꺼번에 바꾸기</summary><form id="rep"><div class="f"><label for="from">찾을 말</label><input id="from" autocomplete="off" required></div><div class="f"><label for="to">바꿀 말</label><input id="to" autocomplete="off"></div><button class="btn wide">모두 바꾸기</button><p class="hint" id="repOut" role="status">바꾼 문서는 HWPX나 PDF로 저장하세요. 원본 파일은 그대로예요.</p></form></details>
</div></div></div><div id="print"></div>`,
  after: section("열 수 있는 파일", '<div class="scroll"><table><thead><tr><th scope="col">파일</th><th scope="col">보기, PDF</th><th scope="col">비밀번호 문서</th></tr></thead><tbody><tr><td>HWPX</td><td>됩니다</td><td>됩니다</td></tr><tr><td>HWP (한글 2002 이후, HWP 5.0)</td><td>됩니다</td><td>대부분 됩니다</td></tr><tr><td>HWP (한글 97 등, HWP 3.0)</td><td>일부만 됩니다</td><td>일부만 됩니다</td></tr><tr><td>배포용, DRM 보호 문서</td><td>안 될 수 있어요</td><td>안 됩니다</td></tr></tbody></table></div>', "<p style=\"margin-top:14px\">비밀번호 문서는 비밀번호를 알고 있어야 열립니다. 잃어버린 비밀번호를 찾아 주지는 못해요.</p>")
    + section("원본과 다르게 보일 수 있는 부분", "문서에 쓰인 글꼴이 이 기기에 없으면 비슷한 글꼴로 대신 보여 드려요. 그래서 줄이 바뀌는 자리나 쪽수가 조금 다를 수 있습니다. 공문이나 계약서처럼 모양이 중요한 문서는 제출하기 전에 한글에서 한 번 더 확인하세요.", "저장한 PDF는 쪽마다 사진으로 담겨 어디서나 똑같이 보이지만 글자를 선택할 수는 없어요. 글자를 선택할 수 있는 PDF가 필요하면 '인쇄하기'를 누르고 프린터를 'PDF로 저장'으로 고르세요.", '이 뷰어는 공개 소프트웨어 <a href="https://github.com/edwardkim/rhwp" rel="noopener">rhwp</a>(MIT)로 만들었습니다. 한글과컴퓨터와는 관계가 없어요.'),
  next: [["pdfimg", "PDF를 이미지로", "저장한 PDF를 JPG로 바꿔요."], ["charcount", "글자 수 세기", "문서 글자 수와 바이트를 세요."], ["image", "사진을 PDF로", "사진 여러 장을 PDF로 묶어요."]],
  faq: [["휴대폰에서도 열리나요?", "네. 아이폰과 안드로이드 브라우저에서 앱 설치 없이 열 수 있어요."], ["HWP로 다시 저장할 수 있나요?", "HWPX로 저장할 수 있어요. HWPX는 한글 2014 이후 버전에서 열리는 새 형식입니다. 복잡한 문서는 저장한 뒤 한글에서 모양을 확인해 주세요."], ["문서가 유출될 걱정은 없나요?", "문서를 서버로 보내지 않고 이 기기 안에서만 엽니다. 창을 닫으면 아무것도 남지 않아요."]],
});
