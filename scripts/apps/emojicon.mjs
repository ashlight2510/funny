import { build, seg, section, sel, redirect, CSS } from "./media.mjs";
build({
  slug: "emojicon", name: "앱 아이콘 만들기", cat: "DesignApplication",
  title: "앱 아이콘, 파비콘 만들기 | 이모지 하나로 1분 완성",
  desc: "이모지나 글자 하나로 앱 아이콘과 파비콘을 만들어요. 휴대폰 홈 화면과 브라우저 탭에 놓인 모습을 바로 보고, favicon.ico부터 iOS 1024, 안드로이드 512까지 ZIP으로 받으세요.",
  css: CSS + `.scene{position:relative;border-radius:26px;border:8px solid var(--ink);background:#bfe6f5;padding:14px 14px 18px;overflow:hidden}.scene .hm{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 10px;justify-items:center;text-align:center}.scene .hm span{display:block;width:100%;font-size:14px;line-height:1.3;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.scene .hm>div{width:100%;min-width:0}.scene .ic{display:block;width:62px;height:62px;border-radius:14px;margin:0 auto}.scene canvas.ic{box-shadow:0 0 0 3px var(--ink)}
.tabbar{display:flex;align-items:center;gap:8px;background:#dfe7ea;border:2px solid var(--ink);border-radius:10px 10px 0 0;padding:8px 10px 0}.tabbar div{display:flex;align-items:center;gap:8px;background:#fff;border-radius:8px 8px 0 0;padding:8px 12px;font-size:14px;min-width:0;max-width:220px}.tabbar canvas{width:16px;height:16px;flex:none}.tabbar div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.grps{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 8px}.grps .btn{flex:none}.ems{display:grid;grid-template-columns:repeat(auto-fill,minmax(48px,1fr));gap:4px;max-height:212px;overflow:auto;padding:3px}.ems button{height:48px;border:2px solid transparent;border-radius:10px;background:none;cursor:pointer;padding:5px}.ems button:hover{background:var(--paper)}.ems button[aria-pressed=true]{border-color:var(--ink);background:var(--sun)}.ems img{width:100%;height:100%;object-fit:contain;display:block}
.pal{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px}.pal button{height:44px;border:2px solid var(--ink);border-radius:10px;cursor:pointer;padding:0}.pal button[aria-pressed=true]{outline:3px solid var(--coral);outline-offset:1px}.k input[type=color]{width:100%;height:48px;border:2px solid var(--ink);border-radius:10px;padding:3px;background:var(--paper-2);cursor:pointer}@media(min-width:820px){.stick{position:sticky;top:12px}}`,
  tool: `<h1>앱 아이콘 만들기</h1>
<p class="lede">이모지나 글자를 고르면 홈 화면에 놓인 모습이 바로 보여요.</p>
<div id="tool"><div class="cols">
<div class="stack stick">
<div class="scene" aria-label="홈 화면 미리 보기" role="group"><div class="hm" id="hm"></div></div>
<div><div class="tabbar"><div><canvas id="fav" width="32" height="32" role="img" aria-label="브라우저 탭 아이콘"></canvas><span id="tabN"></span></div></div></div>
<div class="row"><button class="btn main" id="rnd" type="button">아무거나 섞기</button><button class="btn" id="one" type="button">PNG 저장</button></div>
</div>
<div class="stack">
<div id="src">${seg("kind", "가운데에 넣을 것", [["emoji", "이모지"], ["text", "글자"], ["img", "내 그림"]], "emoji")}</div>
<div id="kE"><div class="grps" id="grps" role="group" aria-label="이모지 종류"></div><div class="ems" id="ems" role="group" aria-label="이모지 고르기"></div></div>
<div class="f" id="kT" hidden><label for="tx">글자 (3자까지)</label><input id="tx" maxlength="8" value="가" autocomplete="off"><small id="txW" hidden>직접 넣은 이모지는 이 기기를 만든 회사의 그림이에요. 앱 아이콘으로 내면 문제가 될 수 있으니 이모지 목록의 그림을 써 주세요.</small></div>
<div class="f" id="kI" hidden><label for="up">배경이 투명한 PNG가 좋아요</label><input type="file" id="up" accept="image/*" style="min-height:44px;width:100%;font-size:16px"></div>
<div><p class="lab">배경색</p><div class="pal" id="pal"></div></div>
<div class="two">${seg("bg", "칠하기", [["1", "한 가지"], ["2", "두 색"]], "1")}<div class="f"><label for="c1">직접 고르기</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="color" id="c1" value="#ffb81c"><input type="color" id="c2" value="#ff4b33" aria-label="두 번째 색"></div></div></div>
<div class="two"><div class="f"><label for="sz">크기</label><input type="range" id="sz" min="30" max="95" value="64"></div><div class="f"><label for="ro">기울기</label><input type="range" id="ro" min="-30" max="30" value="0"></div></div>
<div class="two">${sel("fx", "테두리", [["0", "없음"], ["1", "흰 스티커"], ["2", "그림자"]], "0")}<div class="f"><label for="nm">앱 이름 (미리 보기)</label><input id="nm" maxlength="14" value="내 앱" autocomplete="off"></div></div>
<div class="panel stack"><h2 style="margin:0">필요한 묶음으로 받기</h2>
<button class="btn main wide" id="web" type="button">웹사이트용 ZIP</button><p class="hint" style="margin:0">favicon.ico, 애플 터치 아이콘, 192와 512 PNG, 설치용 매니페스트, 붙여넣을 코드</p>
<button class="btn main wide" id="app" type="button">앱 스토어용 ZIP</button><p class="hint" style="margin:0">iOS 1024, 플레이스토어 512, 안드로이드 적응형 아이콘 앞뒤 장</p>
<details class="more"><summary>시작 화면과 크기 지정</summary><div class="stack" style="margin-top:8px"><div class="f"><label for="sp">시작 화면 문구</label><input id="sp" maxlength="24" value="" placeholder="비워 두면 앱 이름이 들어가요" autocomplete="off"></div><button class="btn wide" id="splash" type="button">시작 화면 저장 (1242×2688)</button><div class="two">${sel("ps", "PNG 크기", [["1024", "1024px"], ["512", "512px"], ["256", "256px"], ["128", "128px"], ["64", "64px"]], "512")}${sel("sh", "PNG 모양", [["0", "네모"], ["1", "둥근 네모"], ["2", "동그라미"]], "1")}</div></div></details></div>
</div></div><p id="toast" class="toast" role="status"></p></div>`,
  after: section("모서리는 깎지 않은 채로 올리세요", "앱 스토어와 플레이스토어는 네모난 그림을 받아 스스로 모서리를 둥글게 깎아요. 미리 둥글게 만든 그림을 올리면 모서리에 빈틈이 생길 수 있습니다. 그래서 '앱 스토어용' 묶음은 네모에 투명한 곳이 없는 PNG로 만들어요.", "안드로이드 적응형 아이콘은 기기마다 동그라미, 네모로 다르게 잘려요. 앞 장 그림은 가운데 안전한 자리 안에 들어가도록 자동으로 줄여 둡니다.")
    + section("작은 탭에서도 보이게", "브라우저 탭의 아이콘은 16픽셀밖에 안 돼요. 위 미리 보기 탭에서 알아보기 어렵다면 크기를 키우고, 배경과 뚜렷하게 다른 색을 고르세요. 글자는 한두 자가 알맞습니다.")
    + `<section class="prose"><h2>이모지 그림의 출처</h2><p>목록에 있는 그림은 구글의 <a href="https://github.com/googlefonts/noto-emoji" rel="noopener" target="_blank">Noto Emoji</a>예요. 아파치 2.0 라이선스로 공개된 그림이고 전문은 <a href="/tools/emojicon/noto-LICENSE.txt">여기</a>에 있습니다. 아이콘을 상표로 등록하려면 남들도 쓸 수 있는 그림이라는 점을 먼저 생각해 보세요.</p></section>`,
  next: [["qrcode", "QR코드 만들기", "링크나 와이파이를 QR코드로 바꿔요."], ["image", "사진 이어붙이기", "여러 장을 한 장이나 PDF로 만들어요."], ["file", "사진 용량 줄이기", "원하는 용량에 맞춰 가볍게 만들어요."]],
  faq: [["파비콘은 어디에 넣나요?", "ZIP을 풀어 나온 파일을 웹사이트의 가장 위 폴더에 올리고, 함께 들어 있는 head-code.txt 내용을 head 안에 넣으세요. 이미 방문한 브라우저는 옛 아이콘을 며칠 기억할 수 있어요."], ["내 그림은 서버로 올라가나요?", "아니요. 그림은 이 기기 안에서만 처리하고 저장하지 않아요. 고른 색과 이모지만 이 브라우저가 기억합니다."], ["Expo나 플러터에서도 쓸 수 있나요?", "네. Expo는 iOS 1024 그림을 icon으로, 안드로이드 앞 장을 adaptiveIcon의 foregroundImage로 지정하세요. 플러터는 아이콘 생성 패키지에 1024 그림을 넣으면 됩니다."]],
});
redirect("emojicon", ["android-app-icon-guide.html", "app-icon-design-tips.html", "app-icon-examples.html", "app-monetization-guide.html", "app-publish-checklist.html", "favicon-size-guide.html", "how-to-make-app-icon.html", "icon-vs-logo-difference.html", "ios-app-icon-size-guide.html", "startup-branding-guide.html"]);
