import { build, section, CSS } from "./media.mjs";
build({
  slug: "music", name: "지금 이 시간 라디오", cat: "MusicApplication",
  title: "지금 이 시간 라디오 | 공부, 수면용 잔잔한 음악 틀기",
  desc: "아침, 낮, 저녁, 밤, 새벽에 어울리는 잔잔한 음악을 이 페이지가 즉석에서 만들어 틀어요. 빗소리와 장작 소리를 섞고 꺼짐 시간도 맞춰 보세요. 같은 시간에 켠 사람은 같은 곡을 듣습니다.",
  css: CSS + `.win{position:relative;border:10px solid #8a5a34;border-radius:12px;overflow:hidden;background:#0e2230}.win canvas{display:block;width:100%;height:300px}.sill{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:14px 16px;background:var(--ink);color:var(--paper);border-radius:12px;margin-top:10px}.sill p{margin:0}.sill .ti{font:400 22px/1.35 var(--font-display);color:var(--sun)}.sill .tm{font-size:15px}.k .sill .btn{min-width:62px;min-height:62px;padding:0 14px}
.moods{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.k .moods .btn{padding:4px;font-size:16px}.mix{display:grid;gap:4px}.mix div{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;align-items:center}.mix label{font:400 16px var(--font-play)}.k .mix input{min-height:44px;margin:0}@media(min-width:820px){.win canvas{height:420px}}`,
  tool: `<h1>지금 이 시간 라디오</h1>
<p class="lede">재생을 누르면 지금 시간에 맞는 음악을 바로 만들어 틀어요.</p>
<div id="tool"><div class="cols"><div>
<div class="win"><canvas id="cv" role="img" aria-label="창밖 풍경. 음이 울릴 때마다 건물 창문에 불이 켜져요"></canvas></div>
<div class="sill"><div><p class="ti" id="ti"></p><p class="tm" id="tm"></p></div><button class="btn main" id="play" type="button">▶ 재생</button></div>
</div><div class="stack">
<div><p class="lab">시간대 고르기</p><div class="moods" id="moods"></div></div>
<div class="row"><button class="btn" id="skip" type="button">다음 곡</button><button class="btn" id="share" type="button">이 곡 보내기</button></div>
<fieldset class="mix"><legend class="lab">소리 섞기</legend>${[["music", "음악", 80], ["rain", "빗소리", 0], ["fire", "장작", 0], ["wave", "파도", 0], ["dust", "레코드", 15]].map(([i, n, v]) => `<div><label for="m-${i}">${n}</label><input type="range" id="m-${i}" data-mix="${i}" min="0" max="100" value="${v}"></div>`).join("")}</fieldset>
<div class="two"><div class="f"><label for="off">꺼짐 시간</label><select id="off"><option value="0">계속 틀기</option><option value="15">15분 뒤</option><option value="30">30분 뒤</option><option value="60">1시간 뒤</option><option value="90">1시간 30분 뒤</option></select></div><div class="f"><span class="lab">이 곡 저장</span><button class="btn wide" id="save" type="button" style="min-height:50px">MP3로 저장</button></div></div>
<p class="hint" id="msg" role="status" style="margin:0"></p>
</div></div><p id="toast" class="toast" role="status"></p></div>`,
  after: section("녹음된 노래가 아니에요", "코드 진행과 멜로디를 규칙에 따라 고르고, 악기 소리까지 이 페이지에서 만들어 냅니다. 그래서 어디서 들어 본 노래가 나오지 않고 데이터도 거의 쓰지 않아요. 사람이 쓴 곡처럼 극적인 전개는 없지만 공부하거나 책을 읽을 때 틀어 두기 좋습니다.", "곡은 날짜와 시간으로 정해져요. 오후 3시에 켠 사람은 모두 같은 '3시 첫 곡'에서 시작합니다. 마음에 드는 곡은 링크로 보내면 상대방도 똑같은 곡을 들을 수 있어요.")
    + section("잠들기 전에 틀 때", "꺼짐 시간을 정해 두면 마지막 1분 동안 소리가 천천히 작아집니다. 이어폰보다는 작은 스피커로, 대화 소리보다 작게 틀어 두세요. 빗소리만 듣고 싶다면 음악을 끝까지 줄이면 됩니다."),
  next: [["beat", "비트 만들기", "칸을 눌러 나만의 드럼 비트를 찍어요."], ["sleep", "수면", "잠드는 시간과 일어나는 시간을 맞춰요."], ["audio", "MP3 자르기", "저장한 곡을 원하는 길이로 잘라요."]],
  faq: [["화면을 꺼도 나오나요?", "컴퓨터와 안드로이드는 대부분 계속 나와요. 아이폰은 화면을 잠그면 멈출 수 있어서, 그럴 때는 MP3로 저장해 음악 앱에서 틀어 주세요."], ["유튜브 음악 추천은 없어졌나요?", "네. 예전에는 검색 링크만 보여 줬는데, 이제 다른 사이트로 가지 않고 여기서 바로 들을 수 있게 바꿨어요."], ["곡 하나는 얼마나 긴가요?", "2분에서 3분쯤이고 끝나면 다음 곡으로 자연스럽게 이어져요. 곡 수에는 끝이 없습니다."]],
});
