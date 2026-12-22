import { build, drop, seg, section, empty, sel, redirect, CSS } from "./media.mjs";
build({
  slug: "wav", name: "MP3 변환", cat: "MultimediaApplication",
  title: "MP3 변환 | WAV, M4A, FLAC 음악 파일 한꺼번에 바꾸기",
  desc: "WAV, M4A, FLAC, OGG, 음성 메모를 MP3나 WAV로 바꿔요. 여러 개를 한꺼번에 넣고 ZIP으로 받으세요. 큰 WAV도 조금씩 읽어 처리하고, 파일은 서버로 올라가지 않습니다.",
  css: CSS + `.got{padding:20px}.got .big{font-size:36px}.got p{margin:0}.got .row{margin-top:14px}.k .fi .pic{background:var(--ink);color:var(--sun)}.k .fi.done .pic{background:var(--sun);color:var(--ink)}.k .fi.work .bar{margin-top:6px}
.scale{display:grid;gap:8px;margin:0;padding:0;list-style:none}.scale li{display:grid;grid-template-columns:112px minmax(0,1fr) 76px;align-items:center;gap:10px;font-size:15px}.scale i{display:block;height:22px;border-radius:4px;background:var(--mint);width:var(--w)}.scale li:first-child i{background:var(--coral)}.scale b{text-align:right;font-family:var(--font-latin)}`,
  tool: `<h1>MP3로 바꾸기</h1>
<p class="lede">안 열리는 녹음, 너무 큰 WAV를 넣으면 바로 MP3가 돼요.</p>
<div id="tool"><div class="cols">
<div class="stack">
${drop({ accept: "audio/*,video/*,.wav,.m4a,.flac,.ogg,.opus,.wma,.amr,.aif,.aiff,.ape,.caf,.3gp,.mp4,.mov,.webm,.mkv", btn: "소리 파일 고르기", hint: "WAV, M4A, FLAC, OGG, WMA, 영상 속 소리" })}
<p class="safe">파일은 이 기기 안에서만 바꾸고 서버로 보내지 않아요.</p>
<form class="stack" id="opt">
${seg("fmt", "무엇으로 바꿀까요", [["mp3", "MP3"], ["wav", "WAV"]], "mp3")}
<div id="qBox">${seg("q", "어떤 소리인가요", [["192", "음악"], ["64m", "말소리 녹음"], ["320", "가장 좋게"]], "192")}<p class="hint" id="qHint"></p></div>
</form>
</div>
<div class="stack" id="side2">
${empty(`<svg viewBox="0 0 300 170"><rect x="14" y="20" width="118" height="130" rx="10" fill="#ff4b33" stroke="#0e2230" stroke-width="4"/><text x="73" y="98" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="34" fill="#fff6de">WAV</text><path d="M148 85h34m-13-13 13 13-13 13" fill="none" stroke="#0e2230" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="200" y="58" width="82" height="56" rx="10" fill="#ffb81c" stroke="#0e2230" stroke-width="4"/><text x="241" y="95" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="25" fill="#0e2230">MP3</text></svg>`, "바뀐 파일이 여기에 쌓여요. 하나씩 들어 보고 저장하세요.")}
<div class="dark got" id="sum" hidden><p id="sumT" role="status"></p><p class="big" id="sumB"></p><div class="bar" aria-hidden="true"><i id="prog"></i></div><div class="row"><button class="btn main" id="all" type="button">저장</button></div></div>
<audio id="ear" controls hidden style="width:100%"></audio>
<ul class="flist" id="list"></ul>
<button class="link" id="clear" type="button" hidden>목록 비우기</button>
</div></div><p id="toast" class="toast" role="status"></p></div>`,
  after: `<section class="prose"><h2>4분짜리 노래 한 곡이면</h2><ul class="scale"><li style="--w:100%"><span>WAV</span><i></i><b>42.3MB</b></li><li style="--w:22.7%"><span>MP3 320</span><i></i><b>9.6MB</b></li><li style="--w:13.6%"><span>MP3 192</span><i></i><b>5.8MB</b></li><li style="--w:4.5%"><span>MP3 64 모노</span><i></i><b>1.9MB</b></li></ul><p style="margin-top:14px">CD 음질(44.1kHz, 16비트, 좌우 두 채널)을 기준으로 계산한 크기예요. 음악은 192, 회의나 강의 녹음은 64면 알아듣기에 충분합니다.</p></section>`
    + section("MP3를 WAV로 바꾸면 음질이 좋아지나요", "아니요. MP3로 줄이면서 버린 소리는 돌아오지 않고 용량만 커져요. 편집 프로그램이 WAV만 받을 때 쓰세요. 이미 MP3인 파일을 다시 MP3로 바꿔도 음질은 조금 더 나빠집니다."),
  next: [["audio", "MP3 자르기", "필요한 구간만 잘라 벨소리로 만들어요."], ["mr", "보컬 줄이기", "노래에서 목소리를 줄이고 키를 바꿔요."], ["video", "무음 구간 자르기", "영상에서 조용한 부분을 한 번에 잘라요."]],
  faq: [["WMA나 AMR도 되나요?", "브라우저가 못 여는 형식이면 변환 엔진(약 32MB)을 이 사이트에서 한 번 더 내려받아 처리해요. 파일은 여전히 기기 밖으로 나가지 않습니다. 멜론 DCF처럼 잠금이 걸린 파일은 바꿀 수 없어요."], ["아이폰 음성 메모는 어떻게 넣나요?", "음성 메모 앱에서 공유를 누르고 '파일에 저장'한 다음 여기서 고르세요. M4A 파일이 MP3로 바뀝니다."], ["노래 제목과 앨범 그림도 옮겨지나요?", "아니요. 소리만 옮깁니다. 파일 이름은 그대로 이어받아요."]],
});
redirect("wav", ["en.html", "guide.html"]);
