#!/usr/bin/env node
// 3D 놀이 생성. scripts/play 에서: npm install && npm run build
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { games } from "./games.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), OUT = path.join(ROOT, "public/assets/play"), SITE = "https://funnyfunny.cloud";
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/^(chunk-|[a-z]+-[A-Z0-9]{8}\.js$)/.test(f)) fs.rmSync(path.join(OUT, f)); // 지난 빌드 산출물만
const r = await esbuild.build({ entryPoints: games.map((g) => path.join(HERE, "src", g.js + ".js")), bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", outdir: OUT, entryNames: "[name]-[hash]", chunkNames: "chunk-[hash]", metafile: true, legalComments: "none" });
const files = {}, deps = {}; for (const [p, o] of Object.entries(r.metafile.outputs)) if (o.entryPoint) { const k = path.basename(o.entryPoint, ".js"); files[k] = path.basename(p); deps[k] = o.imports.map((i) => path.basename(i.path)); }
fs.copyFileSync(path.join(HERE, "node_modules/three/LICENSE"), path.join(OUT, "three.LICENSE.txt")); fs.copyFileSync(path.join(HERE, "play.css"), path.join(OUT, "play.css"));
const cssV = crypto.createHash("sha1").update(fs.readFileSync(path.join(HERE, "play.css"))).digest("hex").slice(0, 8), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), by = Object.fromEntries(games.map((g) => [g.slug, g]));
for (const g of games) {
  const url = `${SITE}/tools/${g.slug}/`, n = g.names;
  const ld = [{ "@context": "https://schema.org", "@type": "WebApplication", name: g.name, url, description: g.desc, applicationCategory: "GameApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  const seg = (s) => `<fieldset data-seg><legend>${s.label}</legend><div class="seg">${s.opts.map(([v, l]) => `<label><input type="radio" name="${s.name}" value="${v}" data-lock${v === s.value ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>`;
  const html = `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(g.title)} | FunnyFunny Cloud</title>
  <meta name="description" content="${esc(g.desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(g.title)}" />
  <meta property="og:description" content="${esc(g.desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/assets/play/og/${g.slug}.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="${g.bg}" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.ico" />
  <!-- scripts/play/build.mjs 가 생성한 파일. 직접 고치지 말 것 -->
${[files[g.js], ...deps[g.js]].map((f) => `  <link rel="modulepreload" href="/assets/play/${f}" />`).join("\n")}
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1204894220949193" data-overlays="collapsed-bottom" crossorigin="anonymous"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/assets/ticket-booth.css" data-ff-ticket-chrome="1" />
  <link rel="stylesheet" href="/assets/play/play.css?v=${cssV}" />
  <script defer src="/assets/share.js"></script>
  <script defer src="/assets/stats.js"></script>
  <style id="ff-rd">html:not(.rd) main>*{visibility:hidden;animation:ff-rd 0s 1.5s forwards}html:not(.rd) main h1,html:not(.rd) main .lede{visibility:visible;animation:none}@keyframes ff-rd{to{visibility:visible}}</style>
</head>
<body>
<!-- ff-ticket-chrome -->
<div class="ff-awning" data-ff-ticket-chrome="1"></div>
<div class="ff-chrome" data-ff-ticket-chrome="1">
  <a class="ff-brand" href="${SITE}/">FUNNYFUNNY <span>CLOUD</span></a>
  <div class="ff-links">
    <a href="${SITE}/calculators/">계산기</a>
    <a href="${SITE}/games/">놀이</a>
    <a href="${SITE}/tools/arcade/">뽑기통</a>
    <a href="${SITE}/">홈</a>
  </div>
</div>
<main class="p" style="--stage:${g.bg};--on:${g.dark ? "#fff6de" : "#0e2230"}">
  <div class="booth">
    <div class="top"><h1>${g.name}</h1><button type="button" id="mute">소리 켜짐</button></div>
    <div id="stage" data-game="${g.slug}">
      <p id="nogl" hidden>이 브라우저에서는 3D 화면을 켤 수 없어요. <a href="/tools/arcade/">뽑기통</a>에서 가볍게 뽑아 보세요.</p>
      ${g.extra ?? ""}
      <div id="res" role="status" hidden></div>
    </div>
  </div>
  <div class="ctl">
    ${g.topic ? '<p id="topic">불을 붙이면 주제가 나와요</p>' : ""}
    <p id="hint">${g.pad ? "화살표를 꾹 눌러 집게를 움직이세요" : ""}</p>
    ${g.pad ? `<div class="pad">${[["left", "왼쪽", "◀"], ["up", "뒤로", "▲"], ["down", "앞으로", "▼"], ["right", "오른쪽", "▶"]].map(([d, l, c]) => `<button type="button" data-dir="${d}" aria-label="집게 ${l}" data-lock>${c}</button>`).join("")}</div>` : ""}
    <button type="button" id="go">${g.go}</button>${g.extraCtl ?? ""}
    ${g.after ?? ""}
    ${g.segs.map(seg).join("")}
    ${n ? `<div class="names"><label for="names">${n.label} <span id="ncount"></span></label><textarea id="names" rows="5" data-store="${n.store}" data-max="${n.max}" data-unit="${n.unit ?? "명"}" data-lock spellcheck="false">${n.value.split(", ").join("\n")}</textarea><small>한 줄에 하나씩, 최대 ${n.max}${n.unit ?? "명"}. 이 기기에만 저장돼요.</small>${n.check ? `<label class="ck"><input type="checkbox" id="${n.check[0]}">${n.check[1]}</label>` : ""}<label class="ck"><input type="checkbox" id="withnames">공유할 때 목록도 함께 보내기</label></div>` : ""}
    <button type="button" id="share" class="ghost">결과 공유하기</button><p id="toast" role="status"></p>
    <div id="histbox" hidden><h2>내 기록</h2><p id="rec"></p><div id="bookbox" hidden><h3 id="bookt"></h3><ul id="book"></ul></div><ol id="hist"></ol><button type="button" id="recdel" class="ghost">기록 지우기</button></div>
  </div>
  <aside class="ad" aria-label="광고"><span>광고</span><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1204894220949193" data-ad-slot="5145068706" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>
  <div class="txt">
    <section><h2>다음엔 이거 해 볼까요</h2><ul class="next">${g.next.map((s) => `<li><a href="/tools/${s}/" style="--c:${by[s].bg};--t:${by[s].dark ? "#fff6de" : "#0e2230"}"><strong>${by[s].icon} ${by[s].name}</strong>${by[s].short}</a></li>`).join("")}</ul></section>
    <section><h2>이렇게 해요</h2>${g.how.map((p) => `<p>${p}</p>`).join("")}</section>
    <section><h2>이럴 때 써 보세요</h2><ul>${g.ideas.map((p) => `<li>${p}</li>`).join("")}</ul></section>
    <section class="faq"><h2>자주 묻는 질문</h2>${g.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
  </div>
</main>
<div class="ff-foot" data-ff-ticket-chrome="1"><a href="${SITE}/">← FunnyFunny Cloud</a> · <a href="${SITE}/games/">놀이 전체 보기</a></div>
<script type="module" src="/assets/play/${files[g.js]}"></script>
<script type="module">document.documentElement.classList.add("rd")</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "public/tools", g.slug, "index.html"), html.replace(/^\s*\n/gm, "")); console.log("built", g.slug, files[g.js]);
}
