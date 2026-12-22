import { build, drop, seg, section, sel, redirect, AUDIO, CSS } from "./media.mjs";
build({
  slug: "mr", name: "보컬 줄이기와 키 조절", cat: "MultimediaApplication",
  title: "노래 MR 만들기 | 보컬 제거, 키 조절, 속도 조절",
  desc: "가지고 있는 노래 파일에서 가운데 목소리를 줄여 연습용 반주를 만들어요. 노래방처럼 키를 반음씩 올리고 내리고, 속도도 바꿔 보세요. 파일은 서버로 올라가지 않습니다.",
  css: CSS + `@media(min-width:820px){.k .mrg{grid-template-rows:auto 1fr}.mrg>.rc{grid-column:2;grid-row:1/3}.mrg>#out{grid-column:1}}.rc{background:var(--ink);color:var(--paper);border-radius:22px;padding:18px;display:grid;gap:14px}.rc .scr{background:#0a1a26;border:2px solid #35505f;border-radius:10px;padding:12px 14px;min-width:0}.rc .scr p{margin:0}.rc .ttl{font:400 18px/1.4 var(--font-play);color:var(--sun);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rc .led{display:flex;justify-content:space-between;gap:8px;font:700 15px var(--font-latin);font-variant-numeric:tabular-nums}.rc canvas{display:block;width:100%;height:74px;margin:8px 0;cursor:pointer;touch-action:pan-y}
.rc .pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.rc .pad .btn{padding:4px;min-height:54px;font-size:18px}.rc .pad .val{display:grid;place-items:center;text-align:center;line-height:1.2;font:400 15px var(--font-play)}.rc .pad .val b{display:block;font:800 24px/1.1 var(--font-latin);color:var(--sun)}
.rc .btn.coral{background:var(--coral);color:var(--ink)}.rc label{font:400 16px var(--font-play);display:flex;justify-content:space-between}.rc output{font-family:var(--font-latin);font-weight:700;color:var(--sun)}.rc input[type=range]{min-height:44px;margin:0}.rc .btn.sm{flex:1 1 0;padding:6px 4px;font-size:15px;white-space:nowrap}.rc .btn.on{background:var(--mint);color:var(--ink)}.rc[aria-busy=true] .scr canvas{opacity:.35}.rc button:disabled{opacity:.45}`,
  tool: `<h1>노래 MR 만들기</h1>
<p class="lede">목소리를 줄이고 키를 바꿔서 내 연습용 반주로 써 보세요.</p>
<div id="tool"><div class="cols mrg">
<div class="stack">
${drop({ accept: AUDIO, multiple: false, btn: "노래 파일 고르기", hint: "MP3, M4A, WAV, FLAC" })}
<p class="safe">노래는 이 기기 안에서만 처리하고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 반주로 해 보기</button></p>
<p class="warn" id="note" role="alert" hidden></p>
</div>
<div class="rc" id="rc" aria-busy="false"><div class="scr"><p class="ttl" id="ttl">노래를 넣어 주세요</p><canvas id="wave" role="img" aria-label="노래 파형. 누르면 그 자리로 가요"></canvas><p class="led"><span id="now">0:00</span><span id="stat" role="status">대기</span><span id="end">0:00</span></p></div>
<div class="pad"><button class="btn" id="kd" type="button" aria-label="키 반음 내리기">키 −</button><div class="val" aria-live="polite">키<b id="kv">0</b></div><button class="btn" id="ku" type="button" aria-label="키 반음 올리기">키 +</button>
<button class="btn" id="sd" type="button" aria-label="속도 5% 느리게">느리게</button><div class="val" aria-live="polite">속도<b id="sv">100%</b></div><button class="btn" id="su" type="button" aria-label="속도 5% 빠르게">빠르게</button></div>
<div id="vb"><label for="voc">목소리 크기 <output id="vo">0%</output></label><input type="range" id="voc" min="0" max="100" value="0"><div class="row"><button class="btn sm on" type="button" data-v="0">MR</button><button class="btn sm" type="button" data-v="25">가이드</button><button class="btn sm" type="button" data-v="100">원곡</button><button class="btn sm" type="button" data-v="solo">목소리만</button></div></div>
<button class="btn main wide huge" id="play" type="button">▶ 재생</button></div>
<div class="panel stack" id="out" hidden>
${seg("power", "목소리를 얼마나 덜어 낼까요", [["0", "살짝"], ["1", "보통"], ["2", "많이"]], "1")}<p class="hint">많이 덜수록 반주 소리도 함께 상해요.</p>
${seg("fmt", "저장 형식", [["192", "MP3"], ["320", "MP3 고음질"], ["wav", "WAV"]], "192")}
<button class="btn main wide huge" id="save" type="button">MR 저장</button><div class="bar" id="barBox" hidden><i id="bar"></i></div>
</div>
</div><p id="toast" class="toast" role="status"></p></div>`,
  after: section("목소리가 완전히 지워지지는 않아요", "대부분의 노래는 목소리를 한가운데에, 기타나 건반은 양옆에 나눠 녹음합니다. 이 도구는 왼쪽과 오른쪽이 똑같은 소리를 찾아 덜어 내요. 그래서 메아리나 화음처럼 양옆으로 퍼진 목소리는 남고, 가운데 있던 악기는 조금 작아집니다.", "인공지능으로 악기를 하나하나 나누는 프로그램보다는 결과가 거칠어요. 대신 파일을 어디에도 올리지 않고 몇 초 만에 끝납니다. 발표회나 음원용이라면 정식 MR을 구하는 편이 좋아요.")
    + section("잘 안 되는 노래", `<ul><li>좌우가 똑같은 모노 녹음: 가운데와 양옆을 구별할 수 없어서 키와 속도만 바꿀 수 있어요.</li><li>공연 실황, 휴대폰으로 녹음한 노래: 목소리가 양쪽으로 퍼져 있어 효과가 작아요.</li><li>옛날 스테레오 음원: 목소리가 한쪽에만 있으면 덜어 내지 못해요.</li></ul>`)
    + section("몇 키를 내려야 할까요", "키 하나는 피아노 건반 한 칸, 반음이에요. 후렴 가장 높은 음이 내 최고음보다 두 칸 높다면 키를 -2로 맞추면 됩니다. 3키 넘게 바꾸면 악기 소리가 어색해질 수 있어요. 연습용으로만 쓰고, 다른 사람의 노래로 만든 MR을 허락 없이 공개하지 마세요."),
  next: [["vocal", "내 음역대 테스트", "내 최고음을 재고 몇 키 내릴지 계산해요."], ["audio", "MP3 자르기", "후렴만 잘라 반복해서 연습해요."], ["music", "지금 이 시간 라디오", "시간에 맞춰 즉석에서 만들어지는 음악."]],
  faq: [["유튜브 주소를 넣을 수 있나요?", "아니요. 내 기기에 있는 노래 파일만 됩니다. 다른 사이트에서 음악을 내려받는 기능은 없어요."], ["저장한 파일에도 바꾼 키가 들어가나요?", "네. 지금 들리는 그대로 저장돼요. 목소리 크기, 키, 속도가 모두 들어갑니다."], ["아카펠라만 뽑을 수 있나요?", "'목소리만'을 누르면 가운데 소리만 들려요. 베이스와 드럼 일부가 섞일 수 있어서 깨끗한 아카펠라는 아닙니다."]],
});
redirect("mr", ["en.html"]);
