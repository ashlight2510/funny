import { build, drop, seg, section, empty, IMG, BOAT } from "./file.mjs";
build({
  slug: "heic", name: "HEIC JPG 변환", cat: "MultimediaApplication",
  title: "HEIC JPG 변환 | 아이폰 사진 여러 장 한꺼번에 바꾸기",
  desc: "아이폰 HEIC 사진을 JPG, PNG, WebP로 바꿔요. 여러 장을 한꺼번에 넣고 ZIP으로 받으세요. 찍은 날짜는 남기고 위치는 지우며, 사진은 서버로 올라가지 않습니다.",
  css: `.prints{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px}.k .prints .fi{grid-template-columns:minmax(0,1fr);align-content:start;gap:8px;padding:9px 9px 6px;border:2px solid var(--ink);border-radius:5px;background:#fff}
.k .prints .pic{width:100%;height:auto;aspect-ratio:1;border:0;border-radius:2px;background:var(--paper)}.k .prints .pic img{object-fit:cover}.k .prints .nm{font-size:15px}.k .prints .ac{justify-content:space-between}.k .prints .ac .btn{flex:1}.k .prints .fi.error{background:#fff4f1}
.got{padding:20px}.got .big{font-size:36px}.got p{margin:0}.got .row{margin-top:14px}`,
  tool: `<h1>HEIC를 JPG로 바꾸기</h1>
<p class="lede">아이폰 사진이 컴퓨터에서 안 열릴 때 쓰세요. 고르면 바로 JPG가 됩니다.</p>
<div class="cols">
<div class="stack">
${drop({ accept: IMG, btn: "HEIC 사진 고르기", hint: "여러 장을 한꺼번에 넣어도 돼요" })}
<p class="safe">사진은 이 기기 안에서만 바꾸고 서버로 보내지 않아요.</p>
<form class="stack" id="opt">
${seg("fmt", "무엇으로 바꿀까요", [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]], "image/jpeg")}
<div class="two"><div class="f"><label for="q">화질</label><select id="q"><option value=".95">가장 좋게</option><option value=".88" selected>좋게 (추천)</option><option value=".72">가볍게</option></select></div>
<div class="f"><label for="side">긴 쪽 길이</label><select id="side"><option value="0">원래 크기</option><option value="2560">2560px</option><option value="1920">1920px</option><option value="1280">1280px</option></select></div></div>
<div><label class="chk"><input type="checkbox" id="keep" checked>찍은 날짜와 기종 남기기 (JPG)</label>
<label class="chk"><input type="checkbox" id="byDate">파일 이름을 찍은 날짜로 바꾸기</label></div>
</form>
</div>
<div class="stack" id="side2">
${empty(`<svg viewBox="0 0 300 230"><g transform="rotate(-5 150 115)"><rect x="30" y="14" width="240" height="196" fill="#fff" stroke="#0e2230" stroke-width="3"/><svg x="42" y="26" width="216" height="144" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">${BOAT}</svg><path d="M48 190h90" stroke="#0e2230" stroke-width="5"/></g></svg>`, "바뀐 사진이 인화지처럼 여기에 놓여요.")}
<div class="dark got" id="sum" hidden aria-live="polite"><p id="sumT"></p><p class="big" id="sumB"></p><div class="bar" aria-hidden="true"><i id="prog"></i></div><div class="row"><button class="btn main" id="all" type="button">저장</button><button class="btn" id="send" type="button" hidden>사진첩·앱으로 보내기</button></div></div>
<ul class="flist prints" id="list"></ul>
<button class="link" id="clear" type="button" hidden>목록 비우기</button>
</div></div>`,
  after: section("HEIC는 왜 안 열리나요", "아이폰은 2017년 iOS 11부터 사진을 HEIC로 저장합니다. JPG보다 용량이 작지만, 오래된 윈도우나 웹사이트 첨부 화면에서는 열리지 않을 때가 많아요. JPG로 바꾸면 거의 모든 곳에서 열립니다.", "처음부터 JPG로 찍고 싶다면 아이폰의 설정, 카메라, 포맷에서 '높은 호환성'을 고르세요.")
    + section("날짜는 남기고 위치는 지워요", "많은 변환기가 찍은 날짜까지 지워서 사진 앱에서 순서가 뒤섞입니다. 여기서는 JPG로 바꿀 때 찍은 날짜와 휴대폰 기종을 새 파일에 옮겨 적어요. 찍은 곳의 위도와 경도는 옮기지 않습니다.", "라이브 포토의 움직임, 인물 사진의 깊이 정보, HDR 밝기 정보는 옮기지 못해요. 보이는 사진 한 장만 바꿉니다."),
  next: [["file", "사진 용량 줄이기", "200KB, 1MB에 맞춰 가볍게 만들어요."], ["image", "사진 이어붙이기", "여러 장을 한 장이나 PDF로 만들어요."], ["pdfimg", "PDF를 이미지로", "PDF 쪽을 JPG나 PNG로 바꿔요."]],
  faq: [["몇 장까지 바꿀 수 있나요?", "한 번에 200장까지 넣을 수 있어요. 한 장씩 차례로 바꾸니 많이 넣어도 화면이 멈추지 않습니다. 휴대폰에서는 30장 정도씩 나누면 안정적이에요."], ["아이폰에서 바꾼 사진을 사진 앱에 넣으려면요?", "'사진첩·앱으로 보내기'를 누르고 공유 창에서 '이미지 저장'을 고르세요."], ["화질이 떨어지나요?", "JPG는 다시 압축하는 형식이라 아주 조금 달라지지만, '좋게'에서는 눈으로 구별하기 어려워요. 전혀 잃고 싶지 않다면 PNG를 고르세요. 대신 용량이 많이 커집니다."]],
});
