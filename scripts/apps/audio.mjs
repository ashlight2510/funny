import { build, drop, seg, section, empty, sel, AUDIO, CSS } from "./media.mjs";
const fade = [["0", "없음"], ["1", "1초"], ["2", "2초"], ["3", "3초"], ["5", "5초"]];
build({
  slug: "audio", name: "MP3 자르기", cat: "MultimediaApplication",
  title: "MP3 자르기 | 노래 구간 자르기, 벨소리, 이어붙이기",
  desc: "MP3, M4A, WAV 파일에서 필요한 구간만 잘라 저장하세요. 가장 신나는 30초를 찾아 벨소리로 만들고, 여러 조각을 하나로 이어붙일 수 있어요. 파일은 서버로 올라가지 않습니다.",
  css: CSS + `.tape{position:relative;background:var(--ink);color:var(--paper);border-radius:14px;padding:16px 30px 40px;user-select:none;-webkit-user-select:none}.tape canvas{display:block;width:100%;height:150px;touch-action:pan-y;cursor:pointer}
.tape .h{position:absolute;top:8px;height:166px;width:44px;margin-left:-22px;cursor:ew-resize;touch-action:none;z-index:2;border-radius:8px}.tape .h::before{content:"";position:absolute;left:20px;top:0;bottom:0;width:4px;background:var(--sun);border-radius:2px}.tape .h::after{content:"";position:absolute;width:26px;height:34px;border-radius:7px;background:var(--sun);border:2px solid var(--ink)}
.tape #ha::after{right:22px;top:0;border-radius:8px 0 0 8px}.tape #hb::after{left:22px;bottom:0;border-radius:0 8px 8px 0}.tape .h:focus-visible{outline:3px solid var(--sun);outline-offset:1px}
.tape .t{position:absolute;left:30px;right:30px;bottom:10px;display:flex;justify-content:space-between;font:600 15px var(--font-latin);font-variant-numeric:tabular-nums}
.nud{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px}.nud .btn{padding:0;min-height:50px;font:700 20px var(--font-latin)}.k .nud input{text-align:center;padding:8px 4px!important}
.pieces{list-style:none;margin:0;padding:0;counter-reset:p}.pieces li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);counter-increment:p}.pieces strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pieces strong::before{content:counter(p) ". "}.pieces .ac{display:flex}.pieces .ac button{width:44px;height:44px;border:0;background:none;font-size:17px;color:var(--ink);cursor:pointer;border-radius:8px}.pieces .ac button:hover{background:var(--paper)}.pieces .ac button:disabled{opacity:.3}`,
  tool: `<h1>MP3 자르기</h1>
<p class="lede">노래나 녹음에서 필요한 부분만 잘라 저장해요. 영상 파일을 넣으면 소리만 꺼냅니다.</p>
<div id="tool"><div class="cols">
<div class="stack">
${drop({ accept: AUDIO, btn: "소리 파일 고르기", hint: "MP3, M4A, WAV, 영상도 돼요. 여러 개면 이어붙여요" })}
<p class="safe">파일은 이 기기 안에서만 처리하고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 소리로 해 보기</button></p>
<p class="warn" id="err" role="alert" hidden></p>
<div class="stack" id="ed" hidden>
<p class="fname" id="name"></p>
<div class="tape"><canvas id="wave" role="img" aria-label="소리 파형. 누르면 그 자리부터 들려요"></canvas><div class="h" id="ha" role="slider" tabindex="0" aria-label="시작 위치"></div><div class="h" id="hb" role="slider" tabindex="0" aria-label="끝 위치"></div><div class="t" aria-hidden="true"><span id="t0"></span><span id="tn"></span><span id="t1"></span></div></div>
<div class="row"><button class="btn main" id="play" type="button">▶ 이 구간 듣기</button><button class="btn" id="zoom" type="button" aria-pressed="false">크게 보기</button></div>
<div class="two">
<div class="f"><label for="ta">시작</label><div class="nud"><button class="btn" type="button" data-n="a,-0.1" aria-label="시작 0.1초 앞으로">−</button><input id="ta" inputmode="decimal" autocomplete="off"><button class="btn" type="button" data-n="a,0.1" aria-label="시작 0.1초 뒤로">+</button></div></div>
<div class="f"><label for="tb">끝</label><div class="nud"><button class="btn" type="button" data-n="b,-0.1" aria-label="끝 0.1초 앞으로">−</button><input id="tb" inputmode="decimal" autocomplete="off"><button class="btn" type="button" data-n="b,0.1" aria-label="끝 0.1초 뒤로">+</button></div></div></div>
<div class="chips"><button class="btn sm" id="hot" type="button">가장 신나는 30초</button><button class="btn sm" id="trim" type="button">앞뒤 조용한 곳 빼기</button><button class="btn sm" id="full" type="button">전체</button></div>
</div></div>
<div class="stack">
${empty(`<svg viewBox="0 0 300 170"><rect x="3" y="3" width="294" height="164" rx="14" fill="#0e2230"/><g fill="#7f8f97">${Array.from({ length: 38 }, (_, i) => { const h = 14 + 62 * Math.abs(Math.sin(i * .55) * Math.cos(i * .21)); return `<rect x="${18 + i * 7}" y="${85 - h}" width="4" height="${2 * h}" rx="2"${i > 11 && i < 26 ? ' fill="#ffb81c"' : ""}/>`; }).join("")}</g><path d="M99 14v142M201 14v142" stroke="#ff4b33" stroke-width="4"/></svg>`, "파일을 넣으면 파형이 나와요. 노란 손잡이 두 개를 끌어 구간을 정하세요.")}
<div class="stack panel" id="out" hidden>
${seg("mode", "고른 구간을", [["keep", "남기기"], ["cut", "빼고 나머지 잇기"]], "keep")}
<div class="two">${sel("fi", "서서히 커지기", fade, "0")}${sel("fo", "서서히 작아지기", fade, "0")}</div>
<label class="chk"><input type="checkbox" id="loud">작은 소리를 최대한 키우기</label>
${seg("fmt", "저장 형식", [["192", "MP3"], ["320", "MP3 고음질"], ["wav", "WAV"]], "192")}
<button class="btn main wide huge" id="save" type="button">MP3로 저장</button>
<div class="bar" id="barBox" hidden><i id="bar"></i></div>
<p class="hint" id="info"></p>
<button class="btn wide" id="add" type="button">이어붙일 조각으로 담기</button>
</div>
<div class="stack" id="join" hidden><h2>이어붙이기</h2><ol class="pieces" id="pieces"></ol>
${sel("gap", "조각 사이", [["0", "바로 잇기"], ["x1", "1초 겹쳐서 부드럽게"], ["x3", "3초 겹쳐서 부드럽게"], ["g1", "1초 쉬기"]], "0")}
<div class="row"><button class="btn" id="playAll" type="button">▶ 이어서 듣기</button><button class="btn main" id="saveAll" type="button">하나로 저장</button></div></div>
</div></div></div>`,
  after: section("휴대폰 벨소리로 쓰려면", "안드로이드는 저장한 MP3를 설정의 벨소리 화면에서 바로 고를 수 있어요. 메뉴 이름은 기종마다 조금 다릅니다.", "아이폰은 iOS 26부터 파일 앱에서 30초 이하 소리 파일을 공유해 벨소리로 정할 수 있어요. 그 전 버전은 가라지밴드 앱으로 가져와 벨소리로 내보내야 합니다. 어느 쪽이든 30초를 넘기지 않게 '가장 신나는 30초'로 먼저 잘라 두세요.")
    + section("가장 신나는 30초는 이렇게 찾아요", "30초짜리 창을 처음부터 끝까지 옮겨 보며 소리가 가장 크고 꽉 찬 자리를 고릅니다. 대부분은 후렴 근처지만, 처음부터 끝까지 음량이 비슷한 곡에서는 엉뚱한 곳이 나올 수 있어요. 노란 손잡이로 고쳐 주세요.", "직접 만들었거나 써도 되는 파일만 잘라 쓰세요. 다른 사람의 노래를 잘라 공개하면 저작권 문제가 생길 수 있습니다."),
  next: [["wav", "음악 파일 변환", "여러 파일을 한꺼번에 MP3로 바꿔요."], ["mr", "보컬 줄이기", "노래에서 목소리를 줄이고 키를 바꿔요."], ["beat", "비트 만들기", "칸을 눌러 나만의 드럼 비트를 찍어요."]],
  faq: [["자르면 음질이 나빠지나요?", "MP3는 다시 압축하면서 아주 조금 달라져요. 원본이 WAV나 FLAC이고 그대로 지키고 싶다면 WAV로 저장하세요."], ["얼마나 긴 파일까지 되나요?", "컴퓨터는 3시간, 휴대폰은 40분 정도까지를 권해요. 소리를 모두 펼쳐 놓고 자르기 때문에 긴 파일은 메모리를 많이 씁니다."], ["영상에서 소리만 뽑을 수 있나요?", "네. 가지고 있는 MP4나 MOV 파일을 넣고 '전체'를 고른 뒤 저장하면 소리만 남습니다. 다른 사이트의 영상 주소는 넣을 수 없어요."]],
});
