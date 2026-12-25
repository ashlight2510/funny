#!/usr/bin/env node
// 3D 놀이 생성. scripts/play 에서: npm install && npm run build
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { games } from "./games.mjs"; import { en, nick } from "./en.mjs";
// 화면 글. 놀이마다 다른 글은 games.mjs(한국어)와 en.mjs(영어)에 있다
const TX = {
  ko: { sound: "소리 켜짐", nogl: '이 브라우저에서는 3D 화면을 켤 수 없어요. <a href="/tools/arcade/">뽑기통</a>에서 가볍게 뽑아 보세요.', max: (n) => `한 줄에 하나씩, 최대 ${n.max}${n.unit ?? "명"}. 이 기기에만 저장돼요.`, withnames: "공유할 때 목록도 함께 보내기", share: "결과 공유하기", rec: "내 기록", del: "기록 지우기", ad: "광고", next: "다음엔 이거 해 볼까요", how: "이렇게 해요", ideas: "이럴 때 써 보세요", faq: "자주 묻는 질문", preset: "바로 쓰는 목록", own: "우리 미션", ownhint: "한 줄에 하나씩. 이 기기에만 저장돼요.", ownph: "예: 첫 만남 이야기하기", wish: "쿠키에 넣을 말", wishph: "예: 오늘 발표 잘할 거야", send: "이 말을 넣어 친구에게 보내기" },
  en: { sound: "Sound on", nogl: "This browser cannot show the 3D scene. Please try another browser.", max: (n) => `One per line, up to ${n.max}. Saved only on this device.`, withnames: "Include this list when I share", share: "Share the result", rec: "Your history", del: "Clear history", ad: "Advertisement", next: "Try these next", how: "How it works", ideas: "Good for", faq: "Questions", preset: "Ready-made lists", own: "Our challenges", ownhint: "One per line. Saved only on this device.", ownph: "e.g. Tell us how you two met", wish: "Message to hide inside", wishph: "e.g. You will do great today", send: "Send this cookie to a friend" },
};
const EN_LIST = [...games.filter((g) => en[g.slug]).map((g) => ({ ...en[g.slug], icon: g.icon, bg: g.bg, dark: g.dark })), { ...nick, icon: "🏷️", bg: "#ff8fa8", dark: false, short: "Twelve new names with every tap." }];
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../.."), OUT = path.join(ROOT, "public/assets/play"), SITE = "https://funnyfunny.cloud";
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/^(chunk-|[a-z]+-[A-Z0-9]{8}\.js$)/.test(f)) fs.rmSync(path.join(OUT, f)); // 지난 빌드 산출물만
const r = await esbuild.build({ entryPoints: games.map((g) => path.join(HERE, "src", g.js + ".js")), bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", outdir: OUT, entryNames: "[name]-[hash]", chunkNames: "chunk-[hash]", metafile: true, legalComments: "none" });
const files = {}, deps = {}; for (const [p, o] of Object.entries(r.metafile.outputs)) if (o.entryPoint) { const k = path.basename(o.entryPoint, ".js"); files[k] = path.basename(p); deps[k] = o.imports.map((i) => path.basename(i.path)); }
fs.copyFileSync(path.join(HERE, "node_modules/three/LICENSE"), path.join(OUT, "three.LICENSE.txt")); fs.copyFileSync(path.join(HERE, "play.css"), path.join(OUT, "play.css"));
const cssV = crypto.createHash("sha1").update(fs.readFileSync(path.join(HERE, "play.css"))).digest("hex").slice(0, 8), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), by = Object.fromEntries(games.map((g) => [g.slug, g]));
const AD = (x) => `<aside class="ad" aria-label="${x.ad}"><span>${x.ad}</span><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1204894220949193" data-ad-slot="5145068706" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>`;
const nextUl = (a) => `<ul class="next">${a.map((o) => `<li><a href="${o.href}" style="--c:${o.bg};--t:${o.dark ? "#fff6de" : "#0e2230"}"><strong>${o.icon} ${o.name}</strong>${o.short}</a></li>`).join("")}</ul>`;
const enNext = (slug) => { const i = EN_LIST.findIndex((o) => o.slug === slug); return [1, 2, 3, 4].map((k) => EN_LIST[(i + k) % EN_LIST.length]).map((o) => ({ ...o, href: `/en/${o.slug}/` })); };
/** 두 언어 공통 머리말과 틀. o: {lang, url, ko, en, title, desc, name, bg, og, faq, js} */
function shell(o, body) {
  const x = TX[o.lang], isEn = o.lang === "en";
  const ld = [{ "@context": "https://schema.org", "@type": "WebApplication", name: o.name, url: o.url, description: o.desc, applicationCategory: o.cat || "GameApplication", operatingSystem: "Web", inLanguage: o.lang, offers: { "@type": "Offer", price: "0", priceCurrency: isEn ? "USD" : "KRW" } }]; if (o.faq) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: o.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const alt = o.ko && o.en ? `\n  <link rel="alternate" hreflang="ko" href="${o.ko}" />\n  <link rel="alternate" hreflang="en" href="${o.en}" />\n  <link rel="alternate" hreflang="x-default" href="${o.en}" />` : "";
  const links = isEn ? [["/en/flip-a-coin/", "Coin"], ["/en/spin-the-wheel/", "Wheel"], [o.ko || SITE + "/", "한국어"], ["/en/", "All"]] : [["/calculators/", "계산기"], ["/games/", "놀이"], ["/tools/arcade/", "뽑기통"], ["/", "홈"]], abs = (h) => h.startsWith("http") ? h : SITE + h;
  return `<!DOCTYPE html>
<html lang="${o.lang}" data-ff-renewed="1">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(o.title)} | FunnyFunny Cloud</title>
  <meta name="description" content="${esc(o.desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(o.title)}" />
  <meta property="og:description" content="${esc(o.desc)}" />
  <meta property="og:url" content="${o.url}" />
  <meta property="og:locale" content="${isEn ? "en_US" : "ko_KR"}" />
  <meta property="og:image" content="${SITE}/assets/play/og/${o.og}.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="${o.bg}" />
  <link rel="canonical" href="${o.url}" />${alt}
  <link rel="icon" href="/favicon.ico" />
  <!-- scripts/play/build.mjs 가 생성한 파일. 직접 고치지 말 것 -->
${o.js ? [files[o.js], ...deps[o.js]].map((f) => `  <link rel="modulepreload" href="/assets/play/${f}" />`).join("\n") : ""}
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
  <a class="ff-brand" href="${SITE}${isEn ? "/en/" : "/"}">FUNNYFUNNY <span>CLOUD</span></a>
  <div class="ff-links">
${links.map(([h, t]) => `    <a href="${abs(h)}">${t}</a>`).join("\n")}
  </div>
</div>
${body}
<div class="ff-foot" data-ff-ticket-chrome="1"><a href="${SITE}${isEn ? "/en/" : "/"}">← FunnyFunny Cloud</a> · ${isEn ? `<a href="${o.ko || SITE + "/"}" hreflang="ko">한국어</a> · <a href="${SITE}/privacy/">Privacy</a>` : `<a href="${SITE}/games/">놀이 전체 보기</a>${o.en ? ` · <a href="${o.en}" hreflang="en">English</a>` : ""}`}</div>
${o.js ? `<script type="module" src="/assets/play/${files[o.js]}"></script>` : o.script || ""}
<script type="module">document.documentElement.classList.add("rd")</script>
</body>
</html>
`.replace(/^\s*\n/gm, "");
}
const put = (dir, html) => { const d = path.join(ROOT, "public", dir); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), html); };
const txt = (x, o, next) => `<div class="txt">
    <section><h2>${x.next}</h2>${nextUl(next)}</section>
    <section><h2>${x.how}</h2>${o.how.map((p) => `<p>${p}</p>`).join("")}</section>
    <section><h2>${x.ideas}</h2><ul>${o.ideas.map((p) => `<li>${p}</li>`).join("")}</ul></section>
    <section class="faq"><h2>${x.faq}</h2>${o.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
  </div>`;
for (const base of games) for (const lang of en[base.slug] ? ["ko", "en"] : ["ko"]) {
  const x = TX[lang], g = lang === "en" ? { ...base, after: undefined, ...en[base.slug] } : base, n = g.names, koU = `${SITE}/tools/${base.slug}/`, enU = en[base.slug] ? `${SITE}/en/${en[base.slug].slug}/` : "";
  const seg = (s) => `<fieldset data-seg><legend>${s.label}</legend><div class="seg">${s.opts.map(([v, l]) => `<label><input type="radio" name="${s.name}" value="${v}" data-lock${v === s.value ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>`;
  const body = `<main class="p" style="--stage:${g.bg};--on:${g.dark ? "#fff6de" : "#0e2230"}">
  <div class="booth">
    <div class="top"><h1>${g.name}</h1><button type="button" id="mute">${x.sound}</button></div>
    <div id="stage" data-game="${base.slug}">
      <p id="nogl" hidden>${x.nogl}</p>
      ${g.extra ?? ""}
      <div id="res" role="status" hidden></div>
    </div>
  </div>
  <div class="ctl">
    ${g.topic ? `<p id="topic">${g.topic}</p>` : ""}
    <p id="hint">${g.pad ? "화살표를 꾹 눌러 집게를 움직이세요" : ""}</p>
    ${g.pad ? `<div class="pad">${[["left", "왼쪽", "◀"], ["up", "뒤로", "▲"], ["down", "앞으로", "▼"], ["right", "오른쪽", "▶"]].map(([d, l, c]) => `<button type="button" data-dir="${d}" aria-label="집게 ${l}" data-lock>${c}</button>`).join("")}</div>` : ""}
    <button type="button" id="go">${g.go}</button>${g.extraCtl ?? ""}
    ${g.after ?? ""}
    ${g.segs.map(seg).join("")}
    ${g.gift ? `<div class="names gift"><label for="wish">${x.wish}</label><input type="text" id="wish" maxlength="40" autocomplete="off" placeholder="${x.wishph}"><button type="button" id="send" class="ghost">${x.send}</button><p id="sent" role="status"></p></div>` : ""}
    ${n ? `<div class="names"><label for="names">${n.label} <span id="ncount"></span></label><textarea id="names" rows="5" data-store="${n.store}" data-max="${n.max}" data-unit="${n.unit ?? "명"}" data-lock spellcheck="false">${n.value.split(", ").join("\n")}</textarea><small>${x.max(n)}</small>${n.presets ? `<div class="presets" role="group" aria-label="${x.preset}">${n.presets.map(([l, v]) => `<button type="button" class="ghost" data-preset="${v}" data-lock>${l}</button>`).join("")}</div>` : ""}${(n.checks || []).map(([id, l]) => `<label class="ck"><input type="checkbox" id="${id}">${l}</label>`).join("")}<label class="ck"><input type="checkbox" id="withnames">${x.withnames}</label></div>` : ""}
    ${g.own ? `<div class="names"><label for="own">${x.own}</label><textarea id="own" rows="3" maxlength="1500" spellcheck="false" placeholder="${x.ownph}"></textarea><small>${x.ownhint}</small></div>` : ""}
    <button type="button" id="share" class="ghost">${x.share}</button><p id="toast" role="status"></p>
    <div id="histbox" hidden><h2>${x.rec}</h2><p id="rec"></p><div id="bookbox" hidden><h3 id="bookt"></h3><ul id="book"></ul></div><ol id="hist"></ol><button type="button" id="recdel" class="ghost">${x.del}</button></div>
  </div>
  ${AD(x)}
  ${txt(x, g, lang === "en" ? enNext(g.slug) : base.next.map((s) => ({ ...by[s], href: `/tools/${s}/` })))}
</main>`;
  put(lang === "en" ? `en/${g.slug}` : `tools/${g.slug}`, shell({ lang, url: lang === "en" ? enU : koU, ko: koU, en: enU, title: g.title, desc: g.desc, name: g.name, bg: g.bg, og: lang === "en" ? `en-${g.slug}` : g.slug, faq: g.faq, js: g.js }, body)); console.log("built", lang, g.slug);
}
// 영어 닉네임
put(`en/${nick.slug}`, shell({ lang: "en", url: `${SITE}/en/${nick.slug}/`, title: nick.title, desc: nick.desc, name: nick.name, cat: "UtilitiesApplication", bg: "#ff8fa8", og: `en-${nick.slug}`, faq: nick.faq, script: `<script type="application/json" id="words">${JSON.stringify(Object.fromEntries(Object.entries(nick.words).map(([k, v]) => [k, v.map((s) => s.split(" "))])))}</script>\n<script type="module" src="/assets/play/nick.js?v=${crypto.createHash("sha1").update(fs.readFileSync(path.join(HERE, "src/nick.js"))).digest("hex").slice(0, 8)}"></script>` }, `<main class="p" style="--stage:#ff8fa8;--on:#0e2230">
  <div class="booth nk"><div class="top"><h1>${nick.name}</h1></div><ul id="list" aria-live="polite" aria-label="Nicknames"></ul></div>
  <div class="ctl">
    <p id="hint">Tap a name to copy it. Tap the star to keep it.</p>
    <button type="button" id="go">New names</button>
    <fieldset data-seg><legend>Style</legend><div class="seg">${["Mix", ...Object.keys(nick.words)].map((k, i) => `<label><input type="radio" name="style" value="${k}"${i ? "" : " checked"}><span>${k}</span></label>`).join("")}</div></fieldset>
    <div class="names"><label for="word">Your own word (optional)</label><input type="text" id="word" maxlength="12" autocomplete="off" placeholder="e.g. Alex"></div>
    <div class="names"><label for="max">Longest name: <b id="maxv">16</b> letters</label><input type="range" id="max" min="8" max="24" value="16"></div>
    <label class="ck"><input type="checkbox" id="num">Add a number</label>
    <p id="toast" role="status"></p>
    <div id="keepbox" hidden><h2>Your favorites</h2><ul id="keep"></ul></div>
  </div>
  ${AD(TX.en)}
  ${txt(TX.en, { how: ["Choose a style and press New names. Each name joins two words, such as SleepyWaffle or NeonFalcon.", "Type your own word and it becomes part of every name. If a site has a length limit, set it with the slider."], ideas: ["A gamertag that is not already taken", "Team names for a quiz night", "A private name for a new account"], faq: nick.faq }, enNext(nick.slug))}
</main>`)); fs.copyFileSync(path.join(HERE, "src/nick.js"), path.join(OUT, "nick.js"));
// 영어 첫 화면
put("en", shell({ lang: "en", url: `${SITE}/en/`, ko: `${SITE}/`, title: "Free 3D Random Pickers and Party Games", desc: "Flip a coin, roll dice, spin a wheel, race marbles, crack a fortune cookie and more. Quick 3D pickers and party games that run in your browser, free with no sign-up.", name: "FunnyFunny Cloud", bg: "#17384a", og: "en-spin-the-wheel" }, `<main class="p">
  <div class="txt"><section><h1>Pick, flip, spin and play</h1><p>Quick 3D pickers and party games. They run in your browser and are free, with no sign-up.</p>${nextUl(EN_LIST.map((o) => ({ ...o, href: `/en/${o.slug}/` })))}</section></div>
  ${AD(TX.en)}
</main>`));
fs.writeFileSync(path.join(ROOT, "app/lib/enPages.json"), JSON.stringify(["", ...EN_LIST.map((o) => o.slug)]) + "\n"); console.log("built en", EN_LIST.length + 1);
