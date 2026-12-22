import { build, drop, section, empty, redirect, CSS } from "./media.mjs";
build({
  slug: "snaptrail", name: "여행 사진 지도", cat: "TravelApplication",
  title: "여행 사진 지도 만들기 | 사진 속 위치로 동선 그리기",
  desc: "여행 사진을 넣으면 찍은 시간과 위치를 읽어 다닌 길을 한 장의 지도로 그려 드려요. 이동 거리와 날짜별 타임라인을 보고 그림으로 저장하세요. 사진은 서버로 올라가지 않습니다.",
  css: CSS + `.poster{border:2px solid var(--ink);border-radius:6px;overflow:hidden;background:var(--paper);line-height:0}.poster canvas{display:block;width:100%;height:auto}
.days{display:grid;gap:22px}.days h3{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:0 0 8px}.days h3 span{font:400 15px var(--font-body);color:var(--muted-on-paper)}.ph{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}.ph button{position:relative;padding:0;border:2px solid var(--ink);border-radius:6px;aspect-ratio:1;overflow:hidden;background:var(--paper);cursor:pointer}.ph img{width:100%;height:100%;object-fit:cover;display:block}.ph button span{position:absolute;left:0;bottom:0;padding:1px 6px;background:var(--ink);color:var(--paper);font:600 14px var(--font-latin);border-radius:0 5px 0 0}.ph button.no span{background:var(--muted-on-paper)}
.stops{list-style:none;margin:0;padding:0;display:grid;gap:8px}.stops li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:center}.stops b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--coral);color:var(--ink);font:800 16px var(--font-latin)}
dialog.one{border:2px solid var(--ink);border-radius:14px;padding:14px;background:var(--paper-2);color:var(--ink);width:min(560px,calc(100vw - 32px));max-height:88vh}dialog.one::backdrop{background:rgba(10,26,38,.7)}dialog.one img{display:block;width:100%;max-height:60vh;object-fit:contain;background:var(--ink);border-radius:8px}dialog.one p{margin:10px 0}`,
  tool: `<h1>여행 사진 지도</h1>
<p class="lede">사진을 넣으면 다닌 길을 한 장의 지도로 그려 드려요.</p>
<div id="tool"><div class="cols">
<div class="stack">
${drop({ accept: "", btn: "여행 사진 고르기", hint: "여러 장을 한꺼번에 넣으세요. 아이폰 HEIC도 돼요" })}
<p class="safe">사진은 이 기기 안에서만 읽고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 여행 보기</button></p>
<p class="hint" id="stat" role="status" style="margin:0" hidden></p>
<p class="warn" id="note" hidden></p>
<div class="stack" id="ed" hidden>
<div class="poster"><canvas id="cv" width="1080" height="1350" role="img" aria-label="여행 지도 그림"></canvas></div>
<div class="row"><button class="btn main" id="png" type="button">그림 저장</button><button class="btn" id="walk" type="button">▶ 길 따라가기</button></div>
<div class="f"><label for="ttl">제목</label><input id="ttl" maxlength="20" placeholder="여행 이름" autocomplete="off"></div>
<div id="osmB"><button class="btn wide" id="osm" type="button">실제 지도 깔기</button><p class="hint">누르면 이 지역의 지도 조각을 오픈스트리트맵(OpenStreetMap) 서버에서 받아 와요. 어느 지역을 보는지와 접속 주소(IP)가 그쪽에 전달돼요. 사진은 보내지 않아요.</p></div>
</div></div>
<div class="stack">
${empty(`<svg viewBox="0 0 240 280"><rect x="4" y="4" width="232" height="272" rx="6" fill="#fff6de" stroke="#0e2230" stroke-width="4"/><path d="M20 210V60h200v150z" fill="#bfe6f5"/><path d="M44 150c10-40 60-60 100-52s66 30 54 62-60 38-100 34-60-20-54-44z" fill="#fffdf6" stroke="#0e2230" stroke-width="2.5"/><path d="M70 158l34-34 40 26 34-14" fill="none" stroke="#ff4b33" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/><g fill="#ff4b33" stroke="#0e2230" stroke-width="2.5"><circle cx="70" cy="158" r="8"/><circle cx="104" cy="124" r="8"/><circle cx="144" cy="150" r="8"/><circle cx="178" cy="136" r="8"/></g><path d="M24 34h110M24 236h60M106 236h60" stroke="#0e2230" stroke-width="8" stroke-linecap="round"/></svg>`, "찍은 순서대로 길이 이어지고, 들른 곳마다 사진이 붙어요.")}
<div class="stack" id="res" hidden>
<div id="stopB"><h2>들른 곳에 이름 붙이기</h2><ol class="stops" id="stops"></ol></div>
<div><h2>날짜별 사진</h2><div class="days" id="days"></div></div>
<div class="row"><button class="btn sm" id="zip" type="button">날짜별 폴더로 ZIP 저장</button><button class="btn sm" id="keep" type="button">이 기기에 남겨 두기</button><button class="btn sm" id="clear" type="button">모두 비우기</button></div>
<p class="hint" style="margin:0">'이 기기에 남겨 두기'를 누르면 작은 사진과 위치를 이 브라우저에 저장해요. 함께 쓰는 컴퓨터에서는 누르지 마세요.</p>
</div></div></div><dialog class="one" id="one" aria-label="사진 크게 보기"></dialog><p id="toast" class="toast" role="status"></p></div>`,
  after: section("사진에 위치가 없다고 나올 때", `<ul><li>아이폰: 사진을 고르는 화면 아래의 '옵션'에서 '위치'를 켜세요. 카메라 앱의 위치 접근이 꺼져 있었다면 사진에 위치가 없습니다.</li><li>안드로이드: 갤러리 대신 '파일' 앱에서 고르세요. 새 안드로이드는 브라우저에 사진을 넘길 때 위치를 지우기도 해요.</li><li>카카오톡이나 인스타그램에서 받은 사진, 캡처 화면에는 위치가 남아 있지 않은 경우가 많습니다. 원본을 써 주세요.</li></ul>`)
    + section("이동 거리는 직선으로 재요", "찍은 순서대로 두 사진 사이의 직선거리를 더한 값이에요. 실제로 걸은 길이나 운전한 거리보다 짧게 나옵니다. 사진을 많이 찍을수록 실제에 가까워져요.")
    + section("올리기 전에 집 위치를 확인하세요", "지도 그림에는 위도와 경도 숫자가 들어가지 않지만, 출발한 집이나 숙소가 어디쯤인지는 보일 수 있어요. 공개하는 곳에 올릴 때는 집에서 찍은 사진을 눌러 '빼기'를 하고 저장하세요. 해안선은 공개 자료인 <a href=\"https://www.naturalearthdata.com/\" rel=\"noopener\" target=\"_blank\">Natural Earth</a>로 그립니다."),
  next: [["heic", "HEIC를 JPG로", "아이폰 사진을 어디서나 열리게 바꿔요."], ["image", "사진 이어붙이기", "여러 장을 한 장이나 PDF로 만들어요."], ["file", "사진 용량 줄이기", "원하는 용량에 맞춰 가볍게 만들어요."]],
  faq: [["전에 넣어 둔 사진 기록은 어디 갔나요?", "이 브라우저에 남아 있다면 페이지를 열 때 자동으로 불러옵니다. 작은 사진과 날짜, 위치만 저장되어 있어서 ZIP에는 원본이 들어가지 않아요."], ["몇 장까지 넣을 수 있나요?", "한 번에 300장까지 넣을 수 있어요. HEIC는 여는 데 시간이 더 걸립니다. 휴대폰에서는 50장씩 나눠 넣으면 안정적이에요."], ["외국 여행도 되나요?", "네. 길과 사진은 어디든 그려져요. 자세한 해안선은 한국과 가까운 일본만 들어 있어서, 다른 나라에서는 '실제 지도 깔기'를 쓰면 보기 좋습니다."]],
});
redirect("snaptrail", ["dist/index.html", "dist/privacy.html", "dist/terms.html", "dist/generate-favicons.html", "dist/generate-og-image.html", "public/privacy.html", "public/terms.html", "public/generate-favicons.html", "public/generate-og-image.html"]);
