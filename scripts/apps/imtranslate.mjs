import { build, drop, section, empty, IMG, stamp } from "./file.mjs";
stamp("/tools/ocr/engine.js");
const opts = (l, on) => l.map(([v, t]) => `<option value="${v}"${v === on ? " selected" : ""}>${t}</option>`).join("");
build({
  slug: "imtranslate", name: "이미지 번역기", cat: "TravelApplication",
  title: "이미지 번역기 | 사진 속 영어, 일본어, 중국어 번역",
  desc: "메뉴판, 안내문, 캡처 속 외국어를 읽어 사진 위에 한국어로 얹어 드려요. 잘못 읽은 글자는 고쳐서 다시 번역할 수 있고, 보내기 전에 어떤 글자가 전송되는지 먼저 보여 드립니다.",
  css: `.see{position:relative;border:2px solid var(--ink);border-radius:12px;overflow:hidden;background:var(--paper);line-height:0}.see canvas{display:block;width:100%;height:auto}
.bl{list-style:none;margin:0;padding:0;display:grid;gap:12px;max-height:620px;overflow:auto}.bl li{border:2px solid var(--ink);border-radius:10px;background:var(--paper-2);overflow:hidden}.bl textarea{display:block;width:100%;border:0!important;padding:10px 12px;font:400 16px/1.5 var(--font-body);resize:none;field-sizing:content;min-height:46px;background:var(--paper)!important}.bl p{margin:0;padding:10px 12px;font:400 18px/1.5 var(--font-play);white-space:pre-wrap;min-height:46px}.bl .b{display:flex;justify-content:flex-end;gap:4px;border-top:1px solid var(--line);padding:0 6px}.bl .b .link{font-size:15px;padding:0 8px}
.tell{padding:14px 16px;border-radius:9px;background:var(--sun);font-size:15px;line-height:1.6}.tell b{font-weight:700}.lg{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:end}.lg .btn{min-width:50px;padding:6px 10px;min-height:50px}
.k .f textarea#free{min-height:120px;resize:vertical;font-family:var(--font-body)}`,
  tool: `<h1>이미지 번역기</h1>
<p class="lede">메뉴판이나 안내문 사진을 넣으면 번역한 글을 사진 위에 그대로 얹어 드려요.</p>
<div class="cols" id="top"><div class="stack">
<div class="lg"><div class="f"><label for="from">사진 속 언어</label><select id="from">${opts([["en", "영어"], ["ja", "일본어"], ["zh", "중국어 간체"], ["ko", "한국어"]], "en")}</select></div><button class="btn" id="swap" type="button" aria-label="두 언어 바꾸기">⇄</button><div class="f"><label for="to">번역할 언어</label><select id="to">${opts([["ko", "한국어"], ["en", "영어"], ["ja", "일본어"], ["zh", "중국어 간체"], ["vi", "베트남어"], ["th", "태국어"], ["fr", "프랑스어"], ["es", "스페인어"]], "ko")}</select></div></div>
${drop({ accept: IMG, multiple: false, btn: "사진 고르기", hint: "휴대폰은 바로 찍어도 되고, 캡처는 붙여넣어도 돼요" })}
<p class="safe">사진은 이 기기에서 읽고 보내지 않아요. 번역할 때는 읽은 글자만 번역 서비스로 보내며, 보내기 전에 먼저 보여 드려요. <button class="link" id="demo" type="button">예시 메뉴판으로 해 보기</button></p>
<details class="more" id="txtBox"><summary>사진 없이 글만 번역하기</summary><div class="stack"><div class="f"><label for="free">번역할 글</label><textarea id="free"></textarea></div><button class="btn" id="freeGo" type="button">이 글 준비하기</button></div></details></div>
${empty('<svg viewBox="0 0 300 200"><g transform="rotate(-3 90 100)"><rect x="18" y="26" width="130" height="150" rx="5" fill="#fffdf6" stroke="#0e2230" stroke-width="4"/></g><text x="82" y="70" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="22" fill="#0e2230">MENU</text><path d="M46 92h76M46 112h62M46 132h72" stroke="#0e2230" stroke-width="5" opacity=".4"/><path d="M158 100h22m-9-9l10 9-10 9" fill="none" stroke="#ff4b33" stroke-width="5"/><g transform="rotate(3 230 100)"><rect x="190" y="26" width="92" height="150" rx="5" fill="#ffb81c" stroke="#0e2230" stroke-width="4"/></g><text x="238" y="74" text-anchor="middle" font-family="Jua,sans-serif" font-size="26" fill="#0e2230">메뉴</text><path d="M206 96h58M206 116h48M206 136h54" stroke="#0e2230" stroke-width="5" opacity=".5"/></svg>', "번역한 글이 원래 글자 자리에 들어가요.")}</div>
<p class="warn" id="err" role="alert" hidden></p><div class="stack" id="prog" hidden style="margin-top:14px"><p id="pt" role="status"></p><div class="bar"><i id="pb" style="width:0"></i></div></div>
<div class="cols" id="work" hidden style="margin-top:16px"><div class="stack" id="picSide"><div class="see"><canvas id="cv" role="img" aria-label="번역한 글을 얹은 사진"></canvas></div><div class="row"><button class="btn" id="flip" type="button" disabled>원본 보기</button><button class="btn" id="save" type="button" disabled>번역 사진 저장</button><button class="btn" id="send" type="button" disabled>보내기</button></div></div>
<div class="stack"><div class="tell" id="tell"></div><button class="btn main wide" id="go" type="button">번역하기</button><ul class="bl" id="bl"></ul><button class="btn wide" id="cp" type="button" disabled>번역 모두 복사</button></div></div>`,
  after: section("무엇을 어디로 보내나요", '<p>사진에서 글자를 읽는 일은 이 기기 안에서 끝나요. 번역 단추를 누르면 화면에 보이는 글자만 무료 번역 서비스 <a href="https://mymemory.translated.net/" rel="noopener">MyMemory</a>로 보냅니다. 보낸 글은 그 회사의 약관에 따라 저장될 수 있으니 이름, 전화번호, 계좌번호, 회사 문서는 지우고 보내세요.</p>')
    + section("하루에 얼마나 번역할 수 있나요", "MyMemory 무료 번역은 인터넷 주소마다 하루에 쓸 수 있는 양이 정해져 있어요. 다 쓰면 화면에 알려 드리고, 다음 날 다시 쓸 수 있습니다. 같은 글은 창을 닫기 전까지 다시 보내지 않아서 양을 아껴요.", "무료 번역이라 짧은 말일수록 엉뚱하게 나올 때가 있어요. 어색하면 번역문을 눌러 직접 고치세요. 알레르기, 약, 계약처럼 중요한 내용은 아는 사람이나 직원에게 한 번 더 확인하세요."),
  next: [["ocr", "사진에서 글자 뽑기", "번역 없이 글자만 복사해요."], ["exchange", "환율 계산기", "메뉴판 가격을 원화로 바꿔요."], ["charcount", "글자 수 세기", "번역한 글의 길이를 세요."]],
  faq: [["글자를 잘못 읽었어요.", "오른쪽 목록의 원문을 눌러 고치고 다시 번역하세요. 고친 줄만 새로 번역합니다. 글자가 작으면 가까이에서 다시 찍는 편이 빨라요."], ["세로로 쓴 일본어도 되나요?", "세로쓰기와 손글씨는 잘 읽지 못해요. 가로로 인쇄된 글자에 맞춰져 있습니다."], ["인터넷이 없어도 되나요?", "아니요. 처음에 글자 인식 프로그램을 내려받을 때와 번역할 때 인터넷이 필요합니다."]],
});
