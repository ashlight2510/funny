import { build, drop, seg, section, empty, IMG } from "./file.mjs";
import { stamp } from "./file.mjs";
stamp("/tools/ocr/engine.js");
build({
  slug: "ocr", name: "사진 글자 추출", cat: "ProductivityApplication",
  title: "사진 글자 추출 | 캡처 이미지에서 텍스트 복사 (OCR)",
  desc: "사진이나 캡처 속 글자를 읽어 복사할 수 있게 해 드려요. 필요한 부분만 드래그해서 읽고 전화번호, 계좌번호, 주소창 링크는 따로 모아 줍니다. 사진은 서버로 보내지 않아요.",
  css: `.see{position:relative;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--paper);line-height:0}.see img{display:block;width:100%;height:auto;-webkit-user-drag:none;user-select:none}
.see svg{position:absolute;inset:0;width:100%;height:100%}.see svg rect.l{fill:rgba(255,184,28,.28);stroke:#b36b00;stroke-width:1.5;vector-effect:non-scaling-stroke;cursor:pointer}.see svg rect.l.low{fill:rgba(255,75,51,.25);stroke:#ff4b33}.see svg rect.l:hover,.see svg rect.l:focus{fill:rgba(255,184,28,.6);outline:none}.see svg.pick{cursor:crosshair;touch-action:none}.see svg.pick rect.l{pointer-events:none}.see .rg{fill:rgba(42,169,224,.2);stroke:#0b6fa0;stroke-width:3;stroke-dasharray:8 5;vector-effect:non-scaling-stroke}
.k .f textarea#text{min-height:260px;font:400 17px/1.75 var(--font-body);resize:vertical}.found{display:flex;flex-wrap:wrap;gap:8px}.found .btn{font-size:16px;font-family:var(--font-latin);min-height:44px;padding:6px 14px}
.tabs{display:flex;gap:8px;overflow-x:auto;padding:4px}.tabs button{flex:none;width:64px;height:64px;padding:0;border:2px solid var(--ink);border-radius:8px;overflow:hidden;background:var(--paper);cursor:pointer}.tabs img{width:100%;height:100%;object-fit:cover;display:block}.tabs button[aria-current=true]{outline:3px solid var(--coral);outline-offset:1px}`,
  tool: `<h1>사진에서 글자 뽑기</h1>
<p class="lede">캡처 화면, 안내문, 영수증 속 글자를 복사할 수 있게 바꿔요.</p>
<div class="cols" id="top"><div class="stack">
${drop({ accept: IMG, btn: "사진 고르기", hint: "캡처를 복사했다면 여기서 Ctrl+V" })}
<p class="safe">사진은 이 기기 안에서만 읽고 서버로 보내지 않아요. 처음 한 번 인식 프로그램 약 10MB를 내려받아요. <button class="link" id="demo" type="button">예시로 해 보기</button></p>
<form id="opt">${seg("lang", "사진 속 언어", [["ko", "한국어+영어"], ["en", "영어만"], ["ja", "일본어"], ["zh", "중국어 간체"]], "ko")}</form></div>
${empty(`<svg viewBox="0 0 300 190"><rect x="20" y="10" width="260" height="170" rx="6" fill="#fffdf6" stroke="#0e2230" stroke-width="4"/><g fill="#ffb81c" opacity=".55"><rect x="42" y="32" width="150" height="26"/><rect x="42" y="74" width="210" height="18"/><rect x="42" y="102" width="190" height="18"/><rect x="42" y="130" width="120" height="18"/></g><g stroke="#0e2230" stroke-width="5"><path d="M48 45h136"/><path d="M48 83h196M48 111h176M48 139h106" stroke-width="3"/></g></svg>`, "찾은 줄이 사진 위에 표시돼요. 줄을 누르면 그 줄만 복사됩니다.")}</div>
<div id="work" hidden>
<div class="stack" id="prog" hidden><p id="pt" role="status"></p><div class="bar"><i id="pb" style="width:0"></i></div></div><p class="warn" id="err" role="alert" hidden></p>
<div class="cols" style="margin-top:18px"><div class="stack">
<div class="tabs" id="tabs"></div>
<div class="see"><img id="img" alt="글자를 읽은 사진"><svg id="ov" preserveAspectRatio="none"></svg></div>
<div class="row"><button class="btn" id="part" type="button" aria-pressed="false">필요한 부분만 읽기</button><button class="btn" id="whole" type="button">전체 다시 읽기</button></div>
<p class="hint" id="tip">줄을 누르면 그 줄만 복사돼요. 빨간 줄은 틀렸을 수 있으니 확인해 주세요.</p></div>
<div class="stack"><div id="foundBox" hidden><p class="lab">눌러서 바로 복사</p><div class="found" id="found"></div></div>
<div class="f"><label for="text">읽은 글자</label><textarea id="text" spellcheck="false" placeholder="읽은 글자가 여기에 나와요. 고쳐 써도 돼요."></textarea><small id="cnt"></small></div>
<label class="chk"><input type="checkbox" id="join">문장 중간 줄바꿈 없애기</label>
<div class="row"><button class="btn main" id="copy" type="button">모두 복사</button><button class="btn" id="txt" type="button">TXT로 저장</button><button class="btn" id="allTxt" type="button" hidden>전체 사진 TXT</button></div>
</div></div></div>`,
  after: section("더 정확하게 읽는 요령", "글자가 똑바로 서 있고 밝은 사진일수록 잘 읽어요. 종이를 찍을 때는 그림자가 지지 않게 위에서 찍으세요. 사진 전체를 읽은 결과가 뒤섞였다면 '필요한 부분만 읽기'를 누르고 글자 주변만 드래그해 보세요.", "손글씨, 꾸밈이 심한 글꼴, 세로쓰기는 잘 읽지 못해요. 계좌번호나 금액은 보내기 전에 꼭 원본과 비교해 주세요.")
    + section("이런 때 편해요", "문자로 받은 이미지 속 계좌번호를 옮길 때, 복사가 막힌 안내문을 정리할 때, 강의 화면 캡처를 필기로 옮길 때 쓰세요. 외국어 글자를 읽어 뜻까지 알고 싶다면 이미지 번역기를 쓰면 됩니다."),
  next: [["imtranslate", "이미지 번역기", "사진 속 외국어를 한국어로 바꿔요."], ["charcount", "글자 수 세기", "뽑은 글의 글자 수와 바이트를 세요."], ["pdfimg", "PDF를 이미지로", "스캔한 PDF를 사진으로 바꿔서 읽어요."]],
  faq: [["무료인가요?", "네. 횟수 제한 없이 무료로 쓸 수 있어요."], ["사진이 어딘가에 저장되나요?", "아니요. 글자 인식 프로그램을 내려받아 이 기기에서 직접 읽습니다. 사진과 읽은 글자 모두 서버로 보내지 않고, 창을 닫으면 사라져요."], ["PDF도 읽을 수 있나요?", "PDF를 이미지로 바꾸는 도구로 필요한 쪽을 사진으로 저장한 뒤 여기에 넣어 주세요. 글자를 선택할 수 있는 PDF라면 그 도구의 '글자만 저장'이 더 정확합니다."]],
});
