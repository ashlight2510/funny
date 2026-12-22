import { build, seg, section } from "./file.mjs";
const f = (id, label, attr = "", small = "") => `<div class="f"><label for="${id}">${label}</label><input id="${id}" autocomplete="off" ${attr}>${small ? `<small>${small}</small>` : ""}</div>`;
build({
  slug: "qrcode", name: "QR 코드 만들기",
  title: "QR 코드 만들기 | 와이파이, 링크, 연락처 무료 생성",
  desc: "링크, 와이파이, 연락처를 만료 없는 QR 코드로 만드세요. 색과 로고를 바꾸면 실제로 읽히는지 바로 검사하고, 가게에 붙일 안내판과 PNG, SVG 파일로 저장할 수 있어요.",
  css: `.show{border:2px solid var(--ink);border-radius:14px;background:#d8cfb4;padding:18px;text-align:center}.show canvas{display:block;margin:0 auto;max-width:100%;max-height:60vh;height:auto;width:auto}
.chkline{display:flex;gap:10px;align-items:center;min-height:52px;padding:10px 14px;border-radius:9px;background:#d5f1e6;font-size:15px;line-height:1.5}.chkline.bad{background:#ffe3dd;color:#8f1f10}.chkline.wait{background:var(--paper)}
.k .f textarea{min-height:104px;resize:vertical}.clr{display:grid;grid-template-columns:1fr 1fr;gap:14px}.k input[type=color]{width:100%;height:50px;padding:4px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);cursor:pointer}.pal{display:flex;gap:8px;flex-wrap:wrap}.pal button{width:48px;height:48px;border:2px solid var(--ink);border-radius:9px;cursor:pointer;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%)}
.more summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font:400 17px var(--font-play)}@media(min-width:820px){.cols>.stack:last-child{position:sticky;top:14px}}`,
  tool: `<h1>QR 코드 만들기</h1>
<p class="lede">만료도 광고 화면도 없는 QR이에요. 만들 때마다 실제로 읽히는지 검사해요.</p>
<div class="cols"><form class="stack" id="opt">
${seg("type", "무엇을 담을까요", [["url", "링크"], ["wifi", "와이파이"], ["card", "연락처"], ["text", "글"], ["many", "여러 개"]], "url")}
<div data-t="url">${f("url", "주소", 'inputmode="url" value="https://funnyfunny.cloud"')}</div>
<div data-t="wifi" class="stack" hidden>${f("ssid", "와이파이 이름", 'maxlength="32" placeholder="예: OurCafe_5G"')}${f("wpw", "비밀번호", 'maxlength="63"', "대문자와 소문자까지 똑같이 넣어 주세요. 어디에도 저장하지 않아요.")}<label class="chk"><input type="checkbox" id="showPw">안내판에 비밀번호도 적기</label><label class="chk"><input type="checkbox" id="hide">숨겨진 네트워크예요</label></div>
<div data-t="card" class="stack" hidden>${f("cn", "이름")}${f("ct", "전화번호", 'inputmode="tel"')}<div class="two">${f("co", "회사")}${f("cj", "직책")}</div>${f("ce", "이메일", 'inputmode="email"')}${f("cu", "웹사이트", 'inputmode="url"')}</div>
<div data-t="text" hidden><div class="f"><label for="txt">담을 글</label><textarea id="txt" placeholder="짧을수록 잘 읽혀요"></textarea><small id="len"></small></div></div>
<div data-t="many" hidden><div class="f"><label for="many">한 줄에 하나씩 (이름, 주소)</label><textarea id="many" placeholder="1번 테이블, https://example.com/1&#10;2번 테이블, https://example.com/2"></textarea><small>줄마다 QR을 하나씩 만들어 ZIP으로 드려요. 100개까지 됩니다.</small></div></div>
${seg("look", "모양", [["sign", "안내판"], ["plain", "QR만"]], "sign")}
<div class="two" id="signBox">${f("head", "큰 글씨", 'maxlength="24"')}${f("sub", "작은 글씨", 'maxlength="40"')}</div>
<details class="more"><summary>색과 로고 바꾸기</summary><div class="stack"><div class="pal" id="pal"></div><div class="clr"><div class="f"><label for="fg">QR 색</label><input type="color" id="fg" value="#0e2230"></div><div class="f"><label for="bg">바탕색</label><input type="color" id="bg" value="#ffffff"></div></div><label class="chk"><input type="checkbox" id="round">점을 둥글게</label><div class="f"><label for="logo">가운데 로고</label><input type="file" id="logo" accept="image/*"><small>로고는 이 기기 안에서만 써요. <button class="link" type="button" id="noLogo" hidden>로고 빼기</button></small></div></div></details>
</form>
<div class="stack"><div class="show"><canvas id="cv" width="600" height="600" role="img" aria-label="만든 QR 코드"></canvas></div>
<p class="chkline wait" id="ok" role="status">QR을 만들고 있어요</p>
<div class="row"><button class="btn main" id="png" type="button">PNG 저장</button><button class="btn" id="svg" type="button">SVG 저장 (QR만)</button><button class="btn" id="send" type="button">보내기</button></div><p class="hint">입력한 내용은 서버로 보내지 않고 이 기기에서 바로 QR로 만들어요.</p></div></div>`,
  after: section("와이파이 QR은 이렇게 쓰세요", "손님이 휴대폰 카메라로 비추면 비밀번호를 치지 않고 연결할 수 있어요. 2.4GHz와 5GHz 이름이 따로 있다면 더 멀리 닿는 2.4GHz 쪽을 넣으세요. 공유기 비밀번호를 바꾸면 QR도 새로 만들어야 합니다.", "QR에는 비밀번호가 그대로 들어 있어요. 누구나 볼 수 있는 곳에는 손님용 네트워크를 따로 만들어 붙이는 편이 안전합니다.")
    + section("인쇄할 때 지켜야 할 크기", "QR 한 변은 적어도 2cm로 인쇄하세요. 1m 떨어져서 읽게 하려면 10cm쯤이 좋아요. 바탕은 밝게, 점은 어둡게 하고, 둘레의 흰 여백은 자르지 마세요. 간판이나 현수막처럼 크게 뽑을 때는 SVG 파일을 맡기면 깨지지 않습니다."),
  next: [["file", "사진 용량 줄이기", "메뉴판 사진을 가볍게 만들어요."], ["image", "사진 이어붙이기", "여러 장을 한 장이나 PDF로 만들어요."], ["meta", "링크 미리보기 만들기", "카톡에 보낼 때 뜨는 카드를 꾸며요."]],
  faq: [["QR 코드가 나중에 안 열릴 수도 있나요?", "이 QR에는 넣은 주소가 그대로 들어가서 만료되지 않아요. 다만 연결된 웹페이지가 없어지면 열리지 않습니다."], ["만든 뒤에 주소를 바꿀 수 있나요?", "아니요. 이미 인쇄한 QR의 내용은 바꿀 수 없어요. 주소가 바뀔 수 있다면 내가 관리하는 페이지 주소를 넣고, 그 페이지에서 다른 곳으로 연결하세요."], ["읽기 검사는 무엇을 하나요?", "완성한 그림을 QR 읽기 프로그램으로 다시 읽어서 넣은 내용과 똑같은지 비교합니다. 카메라 성능에 따라 다를 수 있으니 인쇄하기 전에 휴대폰으로 한 번 찍어 보세요."]],
});
