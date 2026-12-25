#!/usr/bin/env node
// 알 깨기 테스트 생성: node scripts/quiz/build.mjs (scripts/play 에서 npm install 먼저). 동물 그림은 shots.cjs 로 다시 찍는다.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { page, write, AD, nextList, faqList, ver, esc, ROOT, SITE } from "../kit/shell.mjs"; import { tests } from "./data.mjs"; import { scenes } from "./scenes.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(ROOT, "public/assets/quiz"), esbuild = createRequire(path.join(HERE, "../play/package.json"))("esbuild");
fs.mkdirSync(path.join(OUT, "pets"), { recursive: true });
await esbuild.build({ entryPoints: [path.join(HERE, "src/quiz.js")], bundle: true, format: "esm", minify: true, target: "es2022", outfile: path.join(OUT, "quiz.js"), nodePaths: [path.join(HERE, "../play/node_modules")], legalComments: "none" });
fs.copyFileSync(path.join(HERE, "quiz.css"), path.join(OUT, "quiz.css"));
const by = Object.fromEntries(tests.map((t) => [t.slug, t])), css = `<link rel="stylesheet" href="${ver("/assets/quiz/quiz.css")}" />`, total = tests.length * 4;
const kindText = { type: "질문 8개에 답하면 가장 많이 고른 성향의 동물이 태어납니다. 수가 같으면 나중에 고른 쪽을 따릅니다.", level: "문장 9개에 0점부터 3점까지 매겨 더한 점수로 네 단계를 나눕니다. 7점, 14점, 21점이 경계입니다.", quiz: "10문제 가운데 맞힌 개수로 네 단계를 나눕니다. 4개, 7개, 9개가 경계입니다." };
for (const t of tests) {
  const sc = scenes[t.slug]; if (!sc || (sc.e && (sc.e.length !== t.q.length || sc.e.some((r) => r.length !== 4))) || (sc.at && (sc.at.length !== t.q.length || sc.sky.length !== t.q.length))) throw Error(t.slug + " 장면");
  const spot = t.bg === "#ffb81c" ? "#ff4b33" : "#ffb81c", data = { slug: t.slug, type: t.type, name: t.name, bg: t.bg, spot, q: t.q, r: t.r, area: t.area, care: t.care, scene: scenes[t.slug], total, all: tests.map((x) => [x.slug, x.name, x.icon]) };
  const faq = [[t.type === "quiz" ? "문제는 누가 만들었나요?" : "이 테스트는 과학적인 검사인가요?", t.type === "quiz" ? "FunnyFunny Cloud에서 직접 만들었습니다. 틀린 내용을 찾으면 알려 주세요." : "아니요. 재미로 나를 돌아보는 테스트입니다. 전문 검사나 진단을 대신하지 않습니다."], ["결과는 어떻게 정해지나요?", kindText[t.type]], ["내 답이 어딘가에 저장되나요?", `답은 저장하거나 서버로 보내지 않습니다. 어떤 동물을 만났는지만 도감을 위해 이 기기에 저장합니다.${t.type === "type" ? " 친구에게 보내기를 누르면 케미를 견줄 수 있게 고른 답이 링크 안에 담깁니다." : t.type === "quiz" ? " 친구에게 보내기를 누르면 맞힌 개수가 링크 안에 담깁니다." : ""}`]];
  write(t.slug, page({ slug: t.slug, title: t.title, desc: t.desc, name: t.name, cat: "EntertainmentApplication", faq, image: `/assets/quiz/pets/${t.slug}-og.jpg`, head: css,
    body: `<div class="z" style="display:contents"></div><div class="head"><h1>${t.icon} ${t.name}</h1><button type="button" id="mute">소리 켜짐</button></div>
<p id="fr" hidden></p><div id="stage"></div><div id="ask"></div><p id="intro">${t.intro}</p><div id="res" hidden></div>
${AD}
<section id="rs"><h2>이 알에서 태어날 수 있는 친구들</h2><ul class="pets">${t.r.map((r, i) => `<li><img src="/assets/quiz/pets/${t.slug}-${i + 1}.jpg" alt="${esc(r.name)}" width="400" height="400" loading="lazy"><strong>${r.name}</strong>${r.say}</li>`).join("")}</ul></section>
${nextList([...t.next.map((s) => [s, `${by[s].icon} ${by[s].name}`, by[s].intro.split(/(?<=[.])/)[0]]), ["dogam", "🥚 알 도감", `지금까지 만난 동물 친구를 모아 보세요. 모두 ${total}마리예요.`]], "다음 알 깨러 가기")}
${t.src ? `<p class="src sec">참고: <a href="${t.src[1]}">${t.src[0]}</a></p>` : ""}
${faqList(faq)}`.replace('<div class="z" style="display:contents"></div>', ""),
    script: `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n<script type="module" src="${ver("/assets/quiz/quiz.js")}"></script>` }).replace('<main class="k">', `<main class="k z m-${sc.k}" style="--stage:${t.bg}">`));
  // 친구에게 보내는 주소: 미리보기에 내 동물이 보이고, 열면 테스트로 간다
  t.r.forEach((r, i) => { const d = path.join(ROOT, "public/tools", t.slug, String(i + 1)), u = `${SITE}/tools/${t.slug}/`; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), `<!DOCTYPE html>
<html lang="ko" data-ff-renewed="1"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${esc(r.name)} | ${esc(t.name)}</title><meta name="robots" content="noindex" /><meta name="description" content="“${esc(r.say)}” 내 알에서는 누가 태어날까요?" /><meta property="og:title" content="내 알에서 태어난 친구: ${esc(r.name)}" /><meta property="og:description" content="“${esc(r.say)}” 너도 ${esc(t.name)} 해 봐." /><meta property="og:image" content="${SITE}/assets/quiz/pets/${t.slug}-${i + 1}.jpg" /><meta property="og:url" content="${u}${i + 1}/" /><link rel="canonical" href="${u}" /><script>location.replace("../#f=${i + 1}"+(/^#a=[0-3s]\\d{0,7}$/.test(location.hash)?"&"+location.hash.slice(1):""))</script></head><body><p><a href="../#f=${i + 1}">${esc(t.name)} 하러 가기</a></p></body></html>\n`); });
}
const dfaq = [["도감은 어디에 저장되나요?", "지금 쓰는 기기의 브라우저에만 저장됩니다. 방문 기록과 사이트 데이터를 지우면 도감도 비워집니다."], ["다른 동물을 만나려면 어떻게 하나요?", "같은 테스트를 다시 하거나 다른 테스트를 해 보세요. 테스트마다 네 마리씩 숨어 있습니다."]];
write("dogam", page({ slug: "dogam", title: `알 도감, 테스트로 모으는 동물 친구 ${total}마리`, desc: `심리 테스트를 할 때마다 알에서 동물 친구가 태어납니다. 테스트 ${tests.length}개에 숨은 ${total}마리를 모아 나만의 도감을 채워 보세요. 가입 없이 무료입니다.`, name: "알 도감", cat: "EntertainmentApplication", faq: dfaq, image: "/assets/quiz/pets/office-animal-og.jpg", head: css,
  body: `<h1>알 도감</h1><p class="lede">테스트를 하나 끝낼 때마다 알에서 친구가 태어나요. 만난 친구는 여기에 모입니다.</p>
<div class="dark"><div class="count"><span id="n">0</span> / ${total}</div><p id="msg">아직 빈 도감이에요. 아래에서 첫 알을 골라 보세요.</p><a class="btn main" id="goegg" href="/tools/office-animal/">첫 알 깨러 가기</a></div>
${tests.map((t, k) => `<section><div class="t"><h2>${t.icon} ${t.name}</h2><a class="btn" href="/tools/${t.slug}/">알 깨기</a></div><ul class="pets">${t.r.map((r, i) => `<li data-k="${t.slug}-${i + 1}" data-n="${esc(r.name)}" data-s="${esc(r.say)}"><div class="q" aria-hidden="true">?</div><strong>아직 못 만난 친구</strong></li>`).join("")}</ul></section>${k === 3 ? AD : ""}`).join("\n")}
${faqList(dfaq)}`, script: `<script type="module">
import { $, $$, el, store } from "${ver("/assets/kit/kit.js")}";
const d = store.get("ff-dogam", {}); let n = 0;
for (const li of $$("[data-k]")) if (d[li.dataset.k]) { n++; li.replaceChildren(el("img", { src: "/assets/quiz/pets/" + li.dataset.k + ".jpg", alt: "", width: 400, height: 400, loading: "lazy" }), el("strong", {}, li.dataset.n), li.dataset.s); }
$("#n").textContent = n; const next = $$(".dg section .t a").find((a) => !Object.keys(d).some((k) => k.replace(/-\\d$/, "") === a.pathname.split("/")[2]));
if (n) { $("#msg").textContent = n === ${total} ? "모든 친구를 만났어요. 대단해요!" : "앞으로 " + (${total} - n) + "마리가 기다리고 있어요."; $("#goegg").textContent = "다음 알 깨러 가기"; if (next) $("#goegg").href = next.href; }
</script>` }).replace('<main class="k">', '<main class="k dg">'));
console.log("built", tests.length, "tests,", total, "pets");
// 허브(홈, 테스트 모음)가 읽는 목록
fs.writeFileSync(path.join(ROOT, "app/lib/eggTests.js"), `// scripts/quiz/build.mjs 가 만든 파일. 직접 고치지 말 것\nexport const EGG_LIST = ${JSON.stringify(tests.map((t) => ({ slug: t.slug, icon: t.icon, name: t.name, line: t.desc.split(/(?<=[.?])\s/)[0], bg: t.bg })), null, 1)};
export const EGG_SLUGS = EGG_LIST.map((t) => t.slug);
export const eggTests = (isKo) => [
  ...EGG_LIST.map((t) => ({ href: \`https://funnyfunny.cloud/tools/\${t.slug}/\`, icon: t.icon, title: t.name, desc: t.line, tags: isKo ? ["테스트", "알 깨기"] : ["test"] })),
  { href: "https://funnyfunny.cloud/tools/dogam/", icon: "🥚", title: isKo ? "알 도감" : "Egg Collection", desc: isKo ? "테스트로 만난 동물 친구를 모아 보는 도감." : "Collect the animal friends you hatch.", tags: isKo ? ["도감", "수집"] : ["collection"] },
];\n`);
