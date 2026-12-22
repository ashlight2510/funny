#!/usr/bin/env node
// 금융 계산기 페이지 생성: node scripts/money/build.mjs → public/tools/{slug}/index.html
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { tools } from "./tools.mjs";
import { views, render, renderTable, korean } from "../../public/assets/money/views.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = "https://funnyfunny.cloud", CHECKED = "2026-12-22";
const ASSETS = path.join(ROOT, "public/assets/money");
const ver = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ASSETS, f))).digest("hex").slice(0, 8);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const flat = (fs) => fs.flatMap((f) => f.fs ? flat(f.fs) : [f]);

function field(f, v) {
  const hint = f.hint ? `<small id="d-${f.name}">${esc(f.hint)}</small>` : "", desc = f.hint ? ` aria-describedby="d-${f.name}"` : "";
  if (f.t === "two") return `<div class="two">${f.fs.map((x) => field(x, v)).join("")}</div>`;
  if (f.t === "more") return `<details class="more"><summary>${f.title}</summary><div>${f.fs.map((x) => field(x, v)).join("")}</div></details>`;
  if (f.t === "show") { const [k, l] = f.cond.split("="); return `<div data-show="${f.cond}"${l.split("|").includes(v[k]) ? "" : " hidden"}>${f.fs.map((x) => field(x, v)).join("")}</div>`; }
  if (f.t === "radio") return `<fieldset class="f"><legend>${f.label}</legend><div class="seg">${f.opts.map(([k, l]) => `<label><input type="radio" name="${f.name}" value="${k}"${k === f.value ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>`;
  if (f.t === "date") return `<div class="f"><label for="${f.name}">${f.label}</label><input type="date" id="${f.name}" name="${f.name}" value="${f.value}"${f.today ? " data-today" : ""}${desc}>${hint}</div>`;
  const money = f.t === "money";
  return `<div class="f"><label for="${f.name}">${f.label}</label><div class="in"><input type="text" inputmode="${money ? "numeric" : "decimal"}" autocomplete="off" id="${f.name}" name="${f.name}" value="${money ? f.value.toLocaleString("ko-KR") : f.value}"${money ? " data-money" : ""}${desc}><span class="u" aria-hidden="true">${money ? "원" : f.unit}</span></div>${money && f.value >= 1e4 ? `<small id="h-${f.name}">${korean(f.value)}</small>` : ""}${hint}${f.adds?.length ? `<div class="chips">${f.adds.map(([n, l]) => `<button type="button" data-for="${f.name}" data-add="${n}">${l}</button>`).join("")}<button type="button" data-for="${f.name}" data-add="0">지우기</button></div>` : ""}</div>`;
}
const ad = `<aside class="ad" aria-label="광고"><span>광고</span><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1204894220949193" data-ad-slot="7300458753" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>`;

for (const t of tools) {
  const v = Object.fromEntries(flat(t.fields).map((f) => [f.name, f.t === "radio" || f.t === "date" ? f.value : Number(f.value) || 0]));
  const r = views[t.slug](v), b = t.body(), url = `${SITE}/tools/${t.slug}/`;
  if (!r) throw new Error("기본값 결과 없음: " + t.slug);
  const ld = [{ "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url, description: t.desc, applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: b.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  const html = `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(t.title)} | FunnyFunny Cloud</title>
  <meta name="description" content="${esc(t.desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(t.title)}" />
  <meta property="og:description" content="${esc(t.desc)}" />
  <meta property="og:url" content="${url}" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.ico" />
  <!-- scripts/money/build.mjs 가 생성한 파일. 직접 고치지 말 것 -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1204894220949193" crossorigin="anonymous"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/assets/ticket-booth.css" data-ff-ticket-chrome="1" />
  <link rel="stylesheet" href="/assets/money/money.css?v=${ver("money.css")}" />
</head>
<body>
<!-- ff-ticket-chrome -->
<div class="ff-awning" data-ff-ticket-chrome="1"></div>
<div class="ff-chrome" data-ff-ticket-chrome="1">
  <a class="ff-brand" href="${SITE}/">FUNNYFUNNY <span>CLOUD</span></a>
  <div class="ff-links">
    <a href="${SITE}/calculators/">계산기</a>
    <a href="${SITE}/tests/">테스트</a>
    <a href="${SITE}/tools/arcade/">뽑기통</a>
    <a href="${SITE}/">홈</a>
  </div>
</div>
<div id="m-mini" aria-hidden="true" hidden></div>
<main class="m">
  <h1>${t.name}</h1>
  <p class="lede">${t.lede}</p>
  <div class="m-calc">
    <form id="m-form" data-tool="${t.slug}" autocomplete="off">
      <p id="m-carried" hidden></p>
      ${t.fields.map((f) => field(f, v)).join("\n      ")}
    </form>
    <div class="m-side">
      <div class="receipt" id="m-out" aria-live="polite">${render(r)}</div>
      ${t.ticker ? `<p id="m-ticker">${t.ticker} <b>0.0원</b></p>` : ""}
      <div class="m-acts"><button type="button" id="m-share">계산기 공유하기</button><button type="button" id="m-share-result">입력값 포함 링크 복사</button></div>
      <p id="m-toast" role="status"></p>
    </div>
  </div>
  ${ad}
  <section><h2>이어서 계산해 보세요</h2><ul class="next">${t.next.map((s) => `<li><a href="/tools/${s}/" data-next="${s}"><strong>${bySlug[s].emoji} ${bySlug[s].name}</strong>${bySlug[s].lede.split(". ")[0].replace(/\.$/, "")}.</a></li>`).join("")}</ul></section>
  ${t.schedule ? `<section><h2>연도별 상환표</h2><div id="m-schedule" class="scroll" tabindex="0" aria-label="연도별 상환표">${renderTable(r.table)}</div></section>` : ""}
  ${b.tables.map((x) => `<section><h2>${x.h}</h2><p>${x.p}</p><div class="scroll">${renderTable(x)}</div></section>`).join("\n  ")}
  ${b.secs.map(([h, ps]) => `<section><h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join("")}</section>`).join("\n  ")}
  <section class="faq"><h2>자주 묻는 질문</h2>${b.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
  <section class="src"><p>참고용 계산입니다. 실제 금액은 회사, 금융사, 관계 기관에서 확인하세요. 입력한 값은 서버로 보내지 않습니다.</p><p>${CHECKED} 확인${b.src.length ? ": " + b.src.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${n}</a>`).join(", ") : ""} · <a href="${SITE}/guide/${t.slug}-how/">사용 가이드</a></p></section>
</main>
<div class="ff-foot" data-ff-ticket-chrome="1"><a href="${SITE}/">← FunnyFunny Cloud</a> · <a href="${SITE}/tools/arcade/">뽑기통</a></div>
<script type="module" src="/assets/money/app.js?v=${ver("app.js")}"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "public/tools", t.slug, "index.html"), html);
  console.log("built", t.slug, "|", r.label, r.value);
}
