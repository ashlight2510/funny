import { build, drop, seg, section, empty } from "./file.mjs";
const sheet = (x, y, r, on) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="82" height="112" rx="3" fill="#fffdf6" stroke="#0e2230" stroke-width="3"/><path d="M12 18h44M12 32h58M12 44h52M12 56h58" stroke="#0e2230" stroke-width="3" opacity=".5"/><rect x="12" y="68" width="58" height="30" fill="${on ? "#2aa9e0" : "#ffd9a0"}"/>${on ? '<circle cx="70" cy="12" r="13" fill="#ffb81c" stroke="#0e2230" stroke-width="3"/><path d="M64 12l5 5 8-9" fill="none" stroke="#0e2230" stroke-width="3"/>' : ""}</g>`;
build({
  slug: "pdfimg", name: "PDF 이미지 변환", cat: "MultimediaApplication",
  title: "PDF 이미지 변환 | PDF를 JPG, PNG로 바꾸고 길게 잇기",
  desc: "PDF에서 필요한 쪽만 골라 JPG, PNG, WebP로 바꾸세요. 300dpi로 저장하거나 여러 쪽을 긴 사진 한 장으로 이을 수 있어요. 비밀번호가 걸린 PDF도 열고, 파일은 서버로 올라가지 않습니다.",
  css: `.pages{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:14px}
.pg{position:relative;display:block;cursor:pointer}.pg input{position:absolute!important;opacity:0;inset:0;width:100%!important;height:100%!important;margin:0;cursor:pointer;z-index:1}
.pg .sh{display:block;border:2px solid var(--ink);border-radius:4px;background:#fff;overflow:hidden;aspect-ratio:var(--r,.707);opacity:.45}.pg canvas{display:block;width:100%;height:100%}
.pg input:checked~.sh{opacity:1;box-shadow:0 0 0 3px var(--sun)}.pg input:focus-visible~.sh{outline:3px solid var(--coral);outline-offset:4px}
.pg .no{display:flex;justify-content:space-between;align-items:center;padding-top:7px;font-size:15px}.pg .tk{display:grid;place-items:center;width:26px;height:26px;border:2px solid var(--ink);border-radius:7px;background:var(--paper-2);font:700 15px/1 var(--font-latin);color:transparent}.pg input:checked~.no .tk{background:var(--sun);color:var(--ink)}
.doc{display:grid;gap:12px}.doc>header{display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:2px solid var(--ink)}.doc h2{font-size:20px;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lock{display:grid;gap:10px;max-width:420px}.work{display:grid;gap:20px}.sp{position:sticky;bottom:10px;z-index:5}
@media(min-width:820px){.work{grid-template-columns:300px minmax(0,1fr);gap:32px;align-items:start}.work>.stack:first-child{position:sticky;top:16px}.start{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)!important}}`,
  tool: `<h1>PDF를 이미지로 바꾸기</h1>
<p class="lede">필요한 쪽만 골라 JPG나 PNG로 저장하세요. 카톡으로 보내기 좋게 한 장으로 길게 이을 수도 있어요.</p>
<div class="cols start" id="start"><div class="stack">
${drop({ accept: "application/pdf,.pdf", btn: "PDF 고르기", hint: "여러 개도 되고, 끌어 놓아도 돼요" })}
<p class="safe">PDF는 이 기기 안에서만 열고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 PDF로 해 보기</button></p></div>
${empty(`<svg viewBox="0 0 300 180">${sheet(24, 36, -6)}${sheet(108, 24, 0, 1)}${sheet(200, 30, 6)}</svg>`, "쪽마다 미리 보고 필요한 것만 고를 수 있어요.")}</div>
<p class="warn" id="err" role="alert" hidden></p>
<div class="work" id="work" hidden>
<form class="stack" id="opt">
${seg("fmt", "저장 형식", [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]], "image/jpeg")}
<div class="f"><label for="dpi">선명도</label><select id="dpi"><option value="96">가볍게 (96dpi)</option><option value="150" selected>화면용 (150dpi)</option><option value="220">또렷하게 (220dpi)</option><option value="300">인쇄용 (300dpi)</option></select></div>
${seg("mode", "저장 방법", [["each", "쪽마다 한 장"], ["long", "길게 한 장으로"]], "each")}
<div class="f"><label for="range">쪽 번호로 고르기</label><input id="range" inputmode="numeric" placeholder="예: 1-3, 7" autocomplete="off"><small>파일이 여러 개면 모든 파일에 똑같이 적용해요.</small></div>
<div class="row"><button class="btn" type="button" id="sAll">모두 고르기</button><button class="btn" type="button" id="sNo">모두 빼기</button></div>
</form>
<div class="stack"><div class="stack" id="docs"></div>
<div class="panel sp stack"><div class="row"><button class="btn main" id="go" type="button">저장</button><button class="btn" id="send" type="button" hidden>사진첩·앱으로 보내기</button><button class="btn" id="txt" type="button">글자만 저장</button></div><div id="pbox" hidden><div class="bar"><i id="prog" style="width:0"></i></div><p class="hint"><span id="pt" role="status"></span> <button class="link" id="stop" type="button">멈추기</button></p></div></div></div>
</div>`,
  after: section("선명도는 무엇을 고를까요", "카카오톡이나 블로그에 올릴 때는 150dpi면 충분해요. A4 한 쪽이 가로 1,240픽셀쯤 됩니다. 다시 인쇄하거나 확대해서 볼 자료라면 300dpi를 고르세요. 파일은 3~4배 커집니다.", "글자와 선이 많은 문서는 PNG가 깨끗하고, 사진이 많은 문서는 JPG가 가벼워요.")
    + section("길게 한 장으로 잇기", "고른 쪽을 위에서 아래로 이어 붙인 사진 한 장을 만들어요. 안내문이나 만화처럼 쭉 내려 보는 자료를 보낼 때 편합니다. 브라우저가 그릴 수 있는 길이를 넘으면 자동으로 여러 장으로 나눠 저장해요."),
  next: [["image", "사진을 PDF로", "반대로 사진 여러 장을 PDF로 묶어요."], ["hwp", "한글 파일 열기", "한글 없이 HWP를 보고 PDF로 저장해요."], ["ocr", "사진에서 글자 뽑기", "스캔한 문서의 글자를 복사해요."]],
  faq: [["비밀번호가 걸린 PDF도 되나요?", "비밀번호를 알고 있으면 됩니다. 비밀번호는 이 기기에서 여는 데만 쓰고 저장하지 않아요. 모르는 비밀번호를 풀어 주지는 못합니다."], ["글자만 저장이 비어 있어요.", "스캔해서 만든 PDF는 글자가 아니라 사진이라 뽑을 글자가 없습니다. 이미지로 저장한 뒤 글자 뽑기 도구를 써 보세요."], ["원본보다 흐려 보여요.", "선명도를 220dpi나 300dpi로 올려 보세요. 원본에 들어 있는 사진 자체가 작으면 올려도 더 또렷해지지는 않아요."]],
});
