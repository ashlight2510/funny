#!/usr/bin/env node
// 금융 계산기 페이지 생성: node scripts/money/build.mjs → public/tools/{slug}/index.html
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { tools as moneyTools } from "./tools.mjs";
import { calcTools } from "./calc-tools.mjs";
import { views as moneyViews, render, renderTable, korean, stepOf, whatIf, renderWhatIf } from "../../public/assets/money/views.js";
import { calc } from "../../public/assets/money/calc.js";
import { og } from "../kit/shell.mjs";
const tools = [...moneyTools, ...calcTools], views = { ...moneyViews, ...calc };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = "https://funnyfunny.cloud", CHECKED = "2026-12-22", RECHECKED = new Set(["salary-tax", "severance", "unemployment", "annual-leave", "rent", "parental-leave", "electric", "work-hours"]);
const LATEST = new Set(["unemployment", "annual-leave", "daily-prorated"]);
const ASSETS = path.join(ROOT, "public/assets/money");
const ver = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ASSETS, f))).digest("hex").slice(0, 8);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
// 다른 묶음의 앱으로 보내는 링크 이름
Object.assign(bySlug, Object.fromEntries(`waste|🛒|낭비 지수 테스트|30만원으로 월급날까지 버텨 보세요
nospend|🐖|안 산 것 저금통|참은 소비가 저금통에 쌓여요
tax|📄|프리랜서 세금 계산기|미리 뗀 세금을 얼마나 돌려받을까요
space|🏠|평수 계산기|평과 ㎡를 바꾸고 3D 방으로 크기를 봐요
day|💕|디데이 계산기|100일, 200일, 1주년을 한 번에 봐요
birth|🎂|만 나이 계산기|만 나이와 다음 생일까지 남은 날을 알려드려요
investor-type|🎢|투자 성향 테스트|나는 회전목마일까요, 롤러코스터일까요
n|🍻|N빵 계산기|1차와 2차를 따로 나눠 정산해요
commute|🚇|출퇴근 비용 계산기|1년에 며칠을 길에서 보낼까요
drink|🍶|술값 계산기|지금까지 마신 술이 벽 하나를 채울까요
cafe|☕|커피값 계산기|마신 컵을 쌓으면 얼마나 높을까요
office-animal|🏢|회사 동물 테스트|나는 사무실에서 무슨 동물일까요
bmi|⚖️|BMI 계산기|키와 몸무게로 내 자리를 지도에서 찾아요
sleep-type|🌙|잠 유형 테스트|알에서 나를 닮은 잠꾸러기 동물이 나와요
burnout-test|🌡️|번아웃 온도계|지금 내 마음 온도는 몇 도일까요
rest|📝|휴식 신청서|쉬어도 된다는 도장을 찍어 드려요
travel-type|✈️|여행 유형 테스트|함께 떠날 친구와 비교해 보세요
drain|🔌|내 배터리 사용량|오늘 내 기운은 어디에 쓰였을까요
delay-type|⏳|미루기 유형 테스트|내가 일을 미루는 이유를 찾아보세요
spelling-test|✏️|맞춤법 테스트|며칠일까요, 몇일일까요
friend-role|🎉|친구 모임 역할 테스트|모임에서 나는 어떤 존재일까요`.split("\n").map((l) => { const [slug, emoji, name, lede] = l.split("|"); return [slug, { slug, emoji, name, lede }]; })));
const BODY = [.85, .9, 1, 1.1, 1.2], WIDE = [.5, .75, 1, 1.25, 1.5, 2];
// 막대로 밀 값. 적지 않으면 첫 번째 숫자 칸을 쓴다. null 이면 넣지 않는다
const SLIDE = { "due-date": null, unit: null, parking: null, "annual-leave": ["used"], tdee: ["kg", BODY], "body-fat-est": ["waist", BODY], "calorie-burn": ["min"], cagr: ["to"], "timezone-diff": null, datecalc: null, "sleep-debt": ["week", [.6, .8, 1, 1.15, 1.3]], "pace-calc": null, "work-hours": null, "unit-price": null, wage: ["hourly", [1, 1.1, 1.25, 1.5, 2]], unemployment: ["years", [.34, .67, 1, 1.67, 3.34]] };
function slideOf(t, v) {
  if (SLIDE[t.slug] === null) return null; const fs = flat(t.fields).filter((f) => f.t === "money" || f.t === "num"), [name, mults = WIDE] = SLIDE[t.slug] || [fs.find((f) => f.value > 0)?.name], f = fs.find((x) => x.name === name); if (!f || !(f.value > 0)) return null;
  const s = stepOf(+f.value), body = mults !== WIDE; return { name, label: f.label.replace(/\s*\([^)]*\)/, ""), money: f.t === "money", unit: f.unit || "", mults, min: +(body ? Math.round(f.value * Math.min(.6, mults[0]) / s) * s : s).toFixed(4), max: +(Math.round(f.value * (body ? Math.max(1.8, mults.at(-1)) : 3) / s) * s).toFixed(4), step: s };
}
const flat = (fs) => fs.flatMap((f) => f.fs ? flat(f.fs) : [f]);

let SL = null; // 지금 만드는 페이지의 막대
function field(f, v) {
  const hint = f.hint ? `<small id="d-${f.name}">${esc(f.hint)}</small>` : "", desc = f.hint ? ` aria-describedby="d-${f.name}"` : "";
  if (f.t === "two" || f.t === "three") return `<div class="${f.t}">${f.fs.map((x) => field(x, v)).join("")}</div>`;
  if (f.t === "more") return `<details class="more"><summary>${f.title}</summary><div>${f.fs.map((x) => field(x, v)).join("")}</div></details>`;
  if (f.t === "show") { const [k, l] = f.cond.split("="); return `<div data-show="${f.cond}"${l.split("|").includes(v[k]) ? "" : " hidden"}>${f.fs.map((x) => field(x, v)).join("")}</div>`; }
  if (f.t === "radio") return `<fieldset class="f"><legend>${f.label}</legend><div class="seg">${f.opts.map(([k, l]) => `<label><input type="radio" name="${f.name}" value="${k}"${k === f.value ? " checked" : ""}><span>${l}</span></label>`).join("")}</div></fieldset>`;
  if (f.t === "date" || f.t === "time") return `<div class="f"><label for="${f.name}">${f.label}</label><input type="${f.t}" id="${f.name}" name="${f.name}" value="${f.value}"${f.today ? " data-today" : ""}${desc}>${hint}</div>`;
  const money = f.t === "money";
  return `<div class="f"><label for="${f.name}">${f.label}</label><div class="in"><input type="text" inputmode="${money ? "numeric" : "decimal"}" autocomplete="off" id="${f.name}" name="${f.name}" value="${money ? f.value.toLocaleString("ko-KR") : f.value}"${money ? " data-money" : ""}${desc}><span class="u" aria-hidden="true">${money ? "원" : f.unit}</span></div>${SL?.name === f.name ? `<input type="range" class="slide" data-slide="${f.name}" min="${SL.min}" max="${SL.max}" step="${SL.step}" value="${f.value}" aria-label="${esc(SL.label)} 밀어서 바꾸기">` : ""}${money && f.value >= 1e4 ? `<small id="h-${f.name}">${korean(f.value)}</small>` : ""}${hint}${f.adds?.length ? `<div class="chips">${f.adds.map(([n, l]) => `<button type="button" data-for="${f.name}" data-add="${n}">${l}</button>`).join("")}<button type="button" data-for="${f.name}" data-add="0">지우기</button></div>` : ""}</div>`;
}
const josa = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? "이" : "가"; };
const ad = `<aside class="ad" aria-label="광고"><span>광고</span><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1204894220949193" data-ad-slot="5145068706" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>`;

for (const t of tools) {
  const v = Object.fromEntries(flat(t.fields).map((f) => [f.name, f.t === "radio" || f.t === "date" || f.t === "time" ? f.value : Number(f.value) || 0]));
  const r = views[t.slug](v), b = t.body(), url = `${SITE}/tools/${t.slug}/`;
  if (!r) throw new Error("기본값 결과 없음: " + t.slug);
  SL = slideOf(t, v); const W = SL && whatIf(views[t.slug], v, SL); if (SL && !W) console.log("  막대 표 없음", t.slug);
  const ld = [{ "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url, description: t.desc, applicationCategory: t.cat || "FinanceApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } },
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
  <meta property="og:url" content="${url}" />${og(t.slug)}
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.ico" />
  <!-- scripts/money/build.mjs 가 생성한 파일. 직접 고치지 말 것 -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1204894220949193" data-overlays="collapsed-bottom" crossorigin="anonymous"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/assets/ticket-booth.css" data-ff-ticket-chrome="1" />
  <link rel="stylesheet" href="/assets/money/money.css?v=${ver("money.css")}" />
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
    <a href="${SITE}/tests/">테스트</a>
    <a href="${SITE}/games/">놀이</a>
    <a href="${SITE}/">홈</a>
  </div>
</div>
<div id="m-mini" aria-hidden="true" hidden></div>
<main class="m">
  <h1>${t.name}</h1>
  <p class="lede">${t.lede}</p>
  <div class="m-calc">
    <form id="m-form" data-tool="${t.slug}"${t.set ? ` data-set="${t.set}"` : ""} autocomplete="off">
      <p id="m-carried" hidden></p>
      ${t.fields.map((f) => field(f, v)).join("\n      ")}
    </form>
    <div class="m-side">
      <div class="receipt" id="m-out" aria-live="polite">${render(r)}</div>
      ${t.ticker ? `<p id="m-ticker">${t.ticker} <b>0.0원</b></p>` : ""}
      <div class="m-acts"><button type="button" id="m-keep">이 결과 담아 두고 비교하기</button><button type="button" id="m-share">결과 보내기</button><button type="button" id="m-share-result">입력값 포함 링크 복사</button></div>
      <p id="m-toast" role="status"></p>
    </div>
  </div>
  <section id="m-box" hidden><h2>담아 둔 결과</h2><ul id="m-kept"></ul></section>
  ${W ? `<section class="wi"><h2>${SL.label}${josa(SL.label)} 달라지면</h2><p>다른 값은 그대로 두고 ${SL.label}만 바꿨을 때입니다. 위에 넣은 값에 맞춰 함께 바뀝니다.</p><div id="m-whatif" data-o="${esc(JSON.stringify(SL))}">${renderWhatIf(W)}</div></section>` : ""}
  ${ad}
  <section><h2>이어서 계산해 보세요</h2><ul class="next">${t.next.map((s) => `<li><a href="/tools/${s}/" data-next="${s}"><strong>${bySlug[s].emoji} ${bySlug[s].name}</strong>${bySlug[s].lede.split(". ")[0].replace(/([^.?!])$/, "$1.")}</a></li>`).join("")}</ul></section>
  ${t.schedule ? `<section><h2>${t.set ? t.schedule : "연도별 상환표"}</h2><div id="m-schedule" class="scroll" tabindex="0" aria-label="${t.set ? t.schedule : "연도별 상환표"}">${renderTable(r.table)}</div></section>` : ""}
  ${b.tables.map((x) => `<section><h2>${x.h}</h2>${x.p ? `<p>${x.p}</p>` : ""}<div class="scroll">${renderTable(x)}</div></section>`).join("\n  ")}
  ${b.secs.map(([h, ps]) => `<section><h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join("")}</section>`).join("\n  ")}
  <section class="faq"><h2>자주 묻는 질문</h2>${b.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
  <section class="src"><p>${t.foot || "참고용 계산입니다. 실제 금액은 회사, 금융사, 관계 기관에서 확인하세요."} 입력한 값은 서버로 보내지 않습니다.</p><p>${LATEST.has(t.slug) ? "2026-12-25" : RECHECKED.has(t.slug) ? "2026-12-23" : CHECKED} ${b.src.length ? "확인: " + b.src.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${n}</a>`).join(", ") : "작성"}</p></section>
</main>
<div class="ff-foot" data-ff-ticket-chrome="1"><a href="${SITE}/">← FunnyFunny Cloud</a> · <a href="${SITE}/games/">3D로 놀기</a></div>
<script type="module" src="/assets/money/app.js?v=${ver("app.js")}"></script>
<script type="module">document.documentElement.classList.add("rd")</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, "public/tools", t.slug, "index.html"), html);
  console.log("built", t.slug, "|", r.label, r.value);
}
