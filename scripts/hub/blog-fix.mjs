#!/usr/bin/env node
// 블로그(AWP 프로젝트가 public/blog 로 내보낸 정적 글)를 배포 직전에 바로잡는다. 여러 번 돌려도 같다. deploy.yml 에서 실행한다.
// 1) 인피드 전용 광고 단위를 디스플레이용으로 2) 방문 통계 3) 영어판이 없는 글의 EN 링크 4) 글 끝에 앱 소개 5) 안 채워진 광고 자리 숨기기, 하단 고정 광고는 얇게
// 6) 구글 등 검색에서 빼기(noindex). 글은 그대로 열린다. 되돌리려면 아래 NOINDEX 두 줄을 지운다.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const BLOG = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public/blog")), n = { 글: 0, 광고: 0, 하단광고: 0, 통계: 0, 링크: 0, 소개: 0, 검색제외: 0 };
const NOINDEX = `<head>\n  <meta name="robots" content="noindex,follow">`;
const HEAD = `  <style>.ad-wrap:has(ins[data-ad-status="unfilled"]){display:none}</style>\n  <script defer src="/assets/stats.js"></script>\n</head>`;
const box = (h, l) => `<section class="article-related" data-ff-apps aria-label="${h}">\n  <h2>${h}</h2>\n  <ul class="article-related-list">\n${l.map(([u, t]) => `    <li><a href="${u}">${t}</a></li>`).join("\n")}\n  </ul>\n</section>\n`;
const KO = box("읽고 나서 한 판", [["/tools/saju/", "2027년 내 운세와 부적 보기"], ["/tools/murim/", "무한회귀 무림: 죽을수록 강해지는 기억력 게임"], ["/tools/salary-tax/", "2027년 내 월급 실수령액 계산하기"], ["/games/", "설치 없이 하는 게임 모두 보기"]]);
const EN = box("Take a break", [["/tools/korean-name/", "Korean Name Studio: get a Korean name with a real meaning"], ["/", "More free tools and games (Korean)"]]);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []));
if (!fs.existsSync(BLOG)) { console.log("블로그 없음"); process.exit(0); }
for (const f of walk(BLOG)) {
  const t = fs.readFileSync(f, "utf8"); let u = t; n.글++;
  u = u.replace(/<ins\b[^>]*>/g, (m) => (m.includes("7300458753") && !/fluid|layout-key/.test(m) ? (n.광고++, m.replace("7300458753", "5145068706")) : m));
  u = u.replace(/(<script async src="[^"]*adsbygoogle\.js\?client=[^"]*")(?! data-overlays)/g, (m) => (n.하단광고++, m + ' data-overlays="collapsed-bottom"')); // 하단 고정 광고를 화면 절반이 아니라 얇은 띠로
  if (!u.includes("/assets/stats.js") && u.includes("</head>")) { u = u.replace("</head>", () => HEAD); n.통계++; }
  u = u.replace(/href="https:\/\/funnyfunny\.cloud\/blog\/en\/news\/([a-z0-9]+)\/"/g, (m, id) => (fs.existsSync(path.join(BLOG, "en/news", id, "index.html")) ? m : (n.링크++, 'href="https://funnyfunny.cloud/blog/en/"')));
  if (!u.includes("data-ff-apps")) { const k = u.indexOf('<section class="article-related"'); if (k > 0) { u = u.slice(0, k) + (/<html lang="en/.test(u) ? EN : KO) + u.slice(k); n.소개++; } }
  if (!/<meta name="robots"/.test(u) && u.includes("<head>")) { u = u.replace("<head>", () => NOINDEX); n.검색제외++; }
  if (!/<meta name="robots" content="noindex/.test(u)) { console.error("검색 제외 안 됨:", f); process.exitCode = 1; }
  if (/data-ad-slot="7300458753" data-ad-format="auto"/.test(u)) { console.error("광고 단위 확인:", f); process.exitCode = 1; }
  if (u !== t) fs.writeFileSync(f, u);
}
console.log(JSON.stringify(n));
