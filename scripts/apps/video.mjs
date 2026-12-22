import { build, drop, seg, section, empty, sel, CSS } from "./media.mjs";
build({
  slug: "video", name: "무음 구간 자르기", cat: "MultimediaApplication",
  title: "영상 무음 구간 자르기 | 말 없는 부분 자동 컷 편집",
  desc: "강의나 브이로그 영상에서 말이 없는 구간을 찾아 한 번에 잘라 내고 MP4로 저장해요. 얼마나 짧아지는지 미리 보고, 살릴 구간은 눌러서 되돌리세요. 영상은 서버로 올라가지 않습니다.",
  css: CSS + `.vw{position:relative;background:var(--ink);border-radius:14px;overflow:hidden}.vw video{display:block;width:100%;max-height:420px;background:#0a1a26}
.film{position:relative;background:var(--ink);border-radius:12px;padding:12px}.film canvas{display:block;width:100%;height:104px;cursor:pointer;touch-action:pan-y}.film p{margin:6px 0 0;color:var(--paper);font-size:14px;display:flex;justify-content:space-between;gap:10px}.film p i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;background:var(--mint)}.film p i.c{background:var(--coral)}
.sum .big{font-size:clamp(27px,7.4vw,40px)}.sum p{margin:0}.segs{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:330px;overflow:auto}.segs li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.segs button{min-height:44px;border:1.5px solid var(--ink);border-radius:9px;background:var(--paper-2);color:var(--ink);font:500 16px var(--font-latin);cursor:pointer;padding:4px 12px;text-align:left}.segs .t{border-left:10px solid var(--mint)}.segs .off .t{border-left-color:var(--coral);text-decoration:line-through;color:var(--muted-on-paper)}.segs .x{font-family:var(--font-play)}
.f output{float:right;font:600 16px var(--font-latin)}.k .f input[type=range]{min-height:44px}`,
  tool: `<h1>영상 무음 구간 자르기</h1>
<p class="lede">말 없는 곳을 찾아 한 번에 잘라 드려요. 결과는 MP4로 저장돼요.</p>
<div id="tool"><div class="cols">
<div class="stack">
${drop({ accept: "video/*,.mp4,.mov,.webm,.mkv,.m4v", multiple: false, btn: "영상 고르기", hint: "MP4, MOV, WebM" })}
<p class="safe">영상은 이 기기 안에서만 처리하고 서버로 보내지 않아요.</p>
<p class="warn" id="err" role="alert" hidden></p>
<div class="stack" id="ed" hidden>
<div class="vw"><video id="v" playsinline preload="metadata"></video></div>
<div class="film"><canvas id="cv" role="img" aria-label="소리 크기와 잘릴 구간. 누르면 그 자리로 가요"></canvas><p><span><i></i>남는 곳</span><span id="pos">0:00</span><span><i class="c"></i>잘리는 곳</span></p></div>
<div class="row"><button class="btn main" id="play" type="button">▶ 잘린 결과로 보기</button><button class="btn" id="raw" type="button">원본 보기</button></div>
</div></div>
<div class="stack">
${empty(`<svg viewBox="0 0 300 150"><rect x="3" y="25" width="294" height="100" rx="10" fill="#0e2230"/>${[[14, 70, 1], [90, 42, 0], [138, 84, 1], [228, 26, 0], [260, 28, 1]].map(([x, w, k]) => `<rect x="${x}" y="45" width="${w}" height="60" rx="5" fill="${k ? "#16b892" : "#ff4b33"}"${k ? "" : ' transform="translate(0 14) rotate(3 ' + (x + w / 2) + ' 75)"'}/>`).join("")}<g fill="#fffdf6">${Array.from({ length: 20 }, (_, i) => `<rect x="${10 + i * 14.6}" y="30" width="7" height="6" rx="1"/><rect x="${10 + i * 14.6}" y="114" width="7" height="6" rx="1"/>`).join("")}</g></svg>`, "초록은 남고 빨강은 빠져요. 자르기 전에 결과를 미리 볼 수 있어요.")}
<div class="dark sum" id="sum" hidden><p id="s1"></p><p class="big" id="s2"></p><p id="s3"></p></div>
<div class="stack" id="set" hidden>
<div class="f"><label for="th">조용함 기준 <output id="thO"></output></label><input type="range" id="th" min="0" max="100" value="35"><small>오른쪽으로 갈수록 작은 말소리도 잘려요.</small></div>
<div class="two">${sel("min", "이보다 긴 침묵만", [["0.3", "0.3초"], ["0.5", "0.5초"], ["0.8", "0.8초"], ["1.2", "1.2초"], ["2", "2초"]], "0.5")}${sel("pad", "말 앞뒤 여유", [["0.05", "아주 짧게"], ["0.12", "0.1초"], ["0.2", "0.2초"], ["0.35", "0.35초"]], "0.12")}</div>
<details class="more"><summary>구간 하나씩 고르기 <span id="cnt"></span></summary><ol class="segs" id="segs" style="margin-top:8px"></ol></details>
</div>
<div class="panel stack" id="out" hidden>${seg("size", "저장 크기", [["0", "원본"], ["1080", "1080p"], ["720", "720p"]], "0")}
<button class="btn main wide huge" id="save" type="button">MP4로 저장</button><div id="work" hidden><div class="bar"><i id="bar"></i></div><p class="hint" id="left" role="status"></p><button class="btn wide sm" id="cancel" type="button">그만두기</button></div>
<p class="hint" id="can" style="margin:0"></p>
<details class="more"><summary>편집 프로그램에서 쓰기</summary><div class="row" style="margin-top:8px"><button class="btn sm" id="ts" type="button">시간표 복사</button><button class="btn sm" id="edl" type="button">EDL 저장</button></div><p class="hint">EDL은 다빈치 리졸브나 프리미어에서 불러오는 컷 목록이에요. 컷 위치만 담겨 있어서 원본 영상을 함께 넣어야 합니다.</p></details></div>
</div></div><p id="toast" class="toast" role="status"></p></div>`,
  after: section("이런 영상에 잘 맞아요", "혼자 말하는 강의, 브이로그, 발표 연습처럼 말과 침묵이 뚜렷한 영상에서 가장 잘 됩니다. 배경 음악이 계속 깔려 있으면 조용한 곳이 없어서 거의 잘리지 않아요. 그럴 때는 음악을 넣기 전 원본으로 해 보세요.", "소리 크기만 보고 자르기 때문에 말없이 보여 주는 장면도 잘립니다. 저장하기 전에 '잘린 결과로 보기'로 확인하고, 살리고 싶은 구간은 목록에서 되돌리세요.")
    + section("저장에 걸리는 시간", "영상을 처음부터 다시 만들기 때문에 기기 성능에 따라 영상 길이의 절반에서 두 배쯤 걸릴 수 있어요. 저장하는 동안에는 이 탭을 열어 두세요. 휴대폰에서는 5분 안팎의 영상을 720p로 저장하는 편이 안정적입니다."),
  next: [["audio", "MP3 자르기", "영상에서 소리만 꺼내 자를 수 있어요."], ["wav", "음악 파일 변환", "여러 파일을 한꺼번에 MP3로 바꿔요."], ["music", "지금 이 시간 라디오", "시간에 맞춰 즉석에서 만들어지는 음악."]],
  faq: [["유튜브 주소로도 되나요?", "아니요. 내 기기에 있는 영상 파일만 됩니다. 다른 사이트의 영상을 내려받지 않아요."], ["화질이 떨어지나요?", "자른 뒤 다시 압축하므로 조금 달라질 수 있어요. 화질을 완전히 지키려면 EDL을 저장해 편집 프로그램에서 자르세요."], ["저장 버튼이 눌리지 않아요", "이 브라우저가 영상 만들기 기능(WebCodecs)을 지원하지 않는 경우예요. 최신 크롬이나 엣지에서 열어 보세요. 시간표와 EDL은 어디서나 쓸 수 있습니다."]],
});
