// 리뉴얼 페이지 틀. page()가 완성된 HTML 문자열을 돌려준다.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), SITE = "https://funnyfunny.cloud";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const ver = (p) => `${p}?v=${crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, "public", p))).digest("hex").slice(0, 8)}`;
// 광고 단위: 5145068706 은 디스플레이(auto), 7300458753 은 인피드(fluid + layout-key) 전용. 바꿔 쓰면 구글이 400으로 거절한다.
export const AD = `<aside class="ad" aria-label="광고"><span>광고</span><ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-1204894220949193" data-ad-slot="5145068706" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></aside>`;
export const nextList = (items, h = "이어서 해 보세요") => `<section><h2>${h}</h2><ul class="next">${items.map(([slug, name, line]) => `<li><a href="/tools/${slug}/"><strong>${name}</strong>${line}</a></li>`).join("")}</ul></section>`;
export const faqList = (faq) => `<section class="faq"><h2>자주 묻는 질문</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`;
/** 공유 그림: node scripts/hub/og.cjs 로 만든 카드가 있으면 쓴다 */
export const og = (slug, image) => { const f = image || `/assets/og/${slug}.jpg`; return image || fs.existsSync(path.join(ROOT, "public", f)) ? `\n  <meta property="og:image" content="${SITE}${f}" />\n  <meta name="twitter:card" content="summary_large_image" />` : ""; };
/** o: {slug,title,desc,name,cat,faq,head,body,script,image,dir,ld} dir 은 tools 가 아닌 곳에 둘 때, ld 는 앱이 아닌 글의 구조화 데이터 */
export function page(o) {
  const url = `${SITE}/${o.dir || "tools"}/${o.slug}/`, ld = o.ld || [{ "@context": "https://schema.org", "@type": "WebApplication", name: o.name, url, description: o.desc, applicationCategory: o.cat || "UtilitiesApplication", operatingSystem: "Web", inLanguage: "ko", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" } }];
  if (o.faq?.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: o.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(o.title)} | FunnyFunny Cloud</title>
  <meta name="description" content="${esc(o.desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(o.title)}" />
  <meta property="og:description" content="${esc(o.desc)}" />
  <meta property="og:url" content="${url}" />${og(o.slug, o.image)}
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.ico" />
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1204894220949193" data-overlays="collapsed-bottom" crossorigin="anonymous"></script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
  <link rel="stylesheet" href="/assets/ticket-booth.css" data-ff-ticket-chrome="1" />
  <link rel="stylesheet" href="${ver("/assets/kit/kit.css")}" />${o.head ? "\n" + o.head : ""}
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
<main class="k">
${o.body}
</main>
<div class="ff-foot" data-ff-ticket-chrome="1"><a href="${SITE}/">← FunnyFunny Cloud</a> · <a href="${SITE}/games/">3D로 놀기</a></div>
${o.script || ""}
<script type="module">document.documentElement.classList.add("rd")</script>
</body>
</html>
`;
}
export function write(slug, html) { const d = path.join(ROOT, "public/tools", slug); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), html); }
