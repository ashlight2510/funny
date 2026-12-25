#!/usr/bin/env node
// 검색으로 오는 분을 위한 읽을거리. public/read/{slug}/index.html 과 app/lib/readPages.json 을 만든다. node scripts/read/build.mjs
// 연봉 숫자는 계산기(public/assets/money/core.js)에서 바로 구한다. 요율이 바뀌면 core.js 를 고치고 다시 돌린다.
import fs from "node:fs"; import path from "node:path";
import { page, AD, nextList, ROOT, SITE } from "../kit/shell.mjs"; import * as c from "../../public/assets/money/core.js";
const DATE = "2026-12-25", won = (n) => Math.round(n).toLocaleString("ko-KR") + "원", man = (m) => (m === 10000 ? "1억원" : m.toLocaleString("ko-KR") + "만원");
const table = (head, rows) => `<div class="scroll" tabindex="0" role="region" aria-label="${head[0]}별 표"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(([a, ...r]) => `<tr><th scope="row">${a}</th>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const sec = (h, ...b) => `<section class="prose">${h ? `<h2>${h}</h2>` : ""}${b.map((x) => (x.startsWith("<") ? x : `<p>${x}</p>`)).join("")}</section>`, go = (slug, t) => `<p><a class="btn main" href="/tools/${slug}/">${t}</a></p>`;

const net = (a, year) => c.salary({ annual: a, year }).net, less = (m) => Math.round(net(m * 1e4, 2026)) - Math.round(net(m * 1e4, 2027));
const raise = (m) => { let x = m; while (net(x * 1e4, 2027) < net(m * 1e4, 2026)) x++; return x - m; }; // 만원 단위
const PAY = [3000, 4000, 5000, 6000, 7000, 8000, 10000], A = c.salary({ annual: 5e7, year: 2026 }), B = c.salary({ annual: 5e7 }), R6 = c.RATES[2026], R7 = c.RATES[2027], pc = (x, d) => (d ? (x * 100).toFixed(d) : +(x * 100).toFixed(3)) + "%";

const PAGES = [
  { slug: "2027-salary", name: "2027년 1월 월급, 왜 줄었을까요", title: "2027년 연봉 실수령액, 1월 월급이 줄어든 이유와 연봉별 차이",
    desc: "연봉이 그대로면 2027년 1월 월급은 조금 줄어요. 연봉 3,000만원부터 1억원까지 얼마나 줄고, 연봉이 얼마나 올라야 작년만큼 받는지 표로 확인하세요.",
    lede: `연봉이 그대로라면 2027년 1월 월급은 작년보다 조금 줄어듭니다. 연봉 5,000만원이면 한 달에 ${won(less(5000))}이에요. 국민연금과 장기요양보험 요율이 올랐기 때문입니다.`,
    body: [
      sec("연봉별 월 실수령액, 2026년과 2027년", "부양가족은 본인 1명, 비과세 식대는 월 20만원으로 계산했습니다.", table(["연봉", "2026년", "2027년", "한 달 차이", "작년만큼 받으려면"], PAY.map((m) => [man(m), won(net(m * 1e4, 2026)), won(net(m * 1e4, 2027)), "-" + won(less(m)), `+${raise(m)}만원`])).replace("<table>", '<table class="p">'),
        `연봉이 0.3%쯤 오르면 줄어든 만큼 채워집니다. 연봉 5,000만원이 3% 오르면 월급은 작년보다 약 ${(Math.round((net(515e5, 2027) - A.net) / 100) * 100).toLocaleString("ko-KR")}원 늘어요.`, go("salary-tax", "내 연봉으로 계산하기")),
      AD,
      sec("월급에서 무엇이 더 빠지나요", table(["근로자가 내는 몫", "2026년", "2027년"], [["국민연금", pc(R6.pension), pc(R7.pension)], ["건강보험", pc(R6.health), pc(R7.health)], ["장기요양보험", `건강보험료의 ${pc(R6.care, 2)}`, `건강보험료의 ${pc(R7.care, 2)}`], ["고용보험", pc(R6.employ), `${pc(R7.employ)} (인상안 있음)`]]).replace("<table>", '<table class="r">'),
        `연봉 5,000만원이면 국민연금이 ${won(B.pension - A.pension)}, 장기요양보험이 ${won(B.care - A.care)} 늘어납니다. 대신 소득세와 지방소득세가 ${won(A.income + A.local - B.income - B.local)} 줄어서, 실제로 덜 받는 돈은 ${won(less(5000))}이에요.`,
        "고용보험은 0.9%를 1.0%로 올리는 안이 나와 있습니다. 2026년 12월 25일까지 공포된 것을 확인하지 못해 0.9%로 계산했어요. 오르면 월급 300만원에서 한 달에 약 3,000원이 더 빠집니다."),
      sec("월급이 높으면 국민연금은 덜 늘어나요", "국민연금은 월 소득 659만원까지만 매깁니다. 그래서 연봉 8,000만원과 1억원은 줄어드는 돈이 거의 같아요. 이 상한은 2027년 6월까지이고 해마다 7월에 바뀝니다."),
      sec("급여명세서와 금액이 다르다면", "회사는 간이세액표로 소득세를 먼저 떼고 연말정산에서 맞춥니다. 상여금, 비과세 수당, 부양가족 수에 따라서도 달라져요. 이 표는 어림값으로 보고, 정확한 금액은 급여명세서에서 확인하세요."),
      sec("1월에 같이 챙길 것", "연말정산 간소화 서비스는 1월 15일에 열립니다. 이번에는 2026년에 번 돈을 정산해요. 더 낸 세금은 보통 2월 월급에 함께 들어옵니다."),
      nextList([["salary-tax", "연봉 실수령액 계산기", "부양가족과 식대까지 넣어 계산해요."], ["tax", "3.3% 환급 계산기", "5월에 돌려받을 세금을 미리 봐요."], ["severance", "퇴직금 계산기", "입사일과 월급만 넣으면 끝나요."]], "이어서 계산해 보세요"),
      `<section class="src"><p>참고: <a href="https://www.npsonair.kr/advantages/3923" rel="noopener">국민연금 요율과 상한</a>, <a href="https://mt.co.kr/policy/2026/12/22/2026122210071578108" rel="noopener">장기요양보험료율</a>, <a href="https://diginoma.kr/2027-social-insurance-rates/" rel="noopener">건강보험과 고용보험 요율</a>, <a href="https://www.job-post.co.kr/news/articleView.html?idxno=245756" rel="noopener">연말정산 일정</a></p></section>`] },
  { slug: "2027-zodiac", name: "2027년 띠별 운세, 한 줄로 보기", title: "2027년 띠별 운세와 삼재띠, 출생연도별 한 줄 정리",
    desc: "2027년은 붉은 양의 해예요. 내 띠를 출생연도로 찾고 띠별 한 줄 운세, 삼재띠, 1월생이 띠를 보는 법까지 한 번에 확인하세요.",
    lede: "2027년은 정미년, 붉은 양의 해입니다. 정(丁)은 붉은색, 미(未)는 양을 뜻해요. 설날은 2월 7일 일요일이고, 사주에서는 그보다 사흘 빠른 2월 4일 입춘부터 새해로 봅니다.",
    body: [
      sec("내 띠와 올해 한 줄", "양의 해와 내 띠가 어떤 사이인지를 전통 풀이로 읽고, 올해 해 볼 만한 일을 하나씩 골랐습니다.", table(["띠", "태어난 해", "2027년 한 줄"], [["🐭 쥐", "상반기에는 약속을 줄이고, 새 일은 가을부터"], ["🐮 소", "움직임이 많은 해, 바꾸고 싶던 것은 내가 먼저"], ["🐯 호랑이", "새로 벌이기보다 벌여 둔 일 끝내기"], ["🐰 토끼", "같이 하자는 제안 중 오래갈 하나 고르기"], ["🐲 용", "자격증, 운동처럼 매일 조금씩 쌓는 일이 힘"], ["🐍 뱀", "하고 싶은 것 셋 가운데 하나만"], ["🐴 말", "도와줄 사람이 가까이, 혼자 끌고 가지 않기"], ["🐑 양", "내 띠의 해, 맡을 일보다 내려놓을 일부터"], ["🐵 원숭이", "배운 것을 말과 글로 보여 줄 기회"], ["🐔 닭", "서류와 건강검진, 미룬 일 끝내기"], ["🐶 개", "쉬는 날부터 달력에 적기"], ["🐷 돼지", "배우고 나누는 자리에서 응원군 만나기"]].map(([n, l], i) => [n, Array.from({ length: 60 }, (_, k) => 1956 + k).filter((y) => (y - 4) % 12 === i).join(", "), l])).replace("<table>", '<table class="z">'), go("saju", "생일 넣고 2027년 운세 보기")),
      AD,
      sec("양띠와 잘 맞는 띠, 부딪히는 띠", "양과 짝꿍으로 보는 띠는 말띠입니다. 토끼띠와 돼지띠는 양과 한 팀으로 묶여요. 소띠는 양과 마주 보는 자리라 이사나 역할 변화가 많은 해로 풀이합니다. 나쁜 해라기보다 가만히 있기 어려운 해에 가까워요."),
      sec("2027년 삼재는 돼지띠, 토끼띠, 양띠", "2025년에 시작한 삼재가 2027년에 끝납니다. 마지막 해라서 날삼재라고 불러요. 옛 풍습이니 겁내기보다 묵은 짐을 정리하는 핑계로 쓰면 충분합니다."),
      sec("1월에 태어났다면 앞 해의 띠를 보세요", "사주에서는 1월 1일이 아니라 입춘에 띠가 바뀝니다. 1990년 1월에 태어났다면 말띠가 아니라 1989년 뱀띠로 봐요. 설날을 기준으로 세는 집도 있으니, 2월 초 생일이라면 두 띠를 모두 읽어 보세요."),
      sec("같은 띠인데 왜 다를까요", "띠는 사주 여덟 글자 가운데 한 글자일 뿐입니다. 생일까지 넣으면 나머지 글자와 2027년 월별 흐름이 함께 나와요. 가입 없이 무료이고, 생일은 내 기기에만 남습니다."),
      nextList([["saju", "사주풀이", "생일로 2027년 월별 흐름과 궁합을 봐요."], ["fortune", "오늘의 운세 호외", "이름을 넣으면 내 신문 1면이 나와요."], ["hwatu", "화투점 석 장", "아침, 낮, 밤 패를 뒤집어요."]], "이어서 보세요"),
      `<section class="src"><p>재미로 보는 풀이입니다. 중요한 결정은 운세보다 사정을 잘 아는 사람과 의논하세요.</p></section>`] },
];
const CSS = `<style>.k.read .prose{max-width:76ch}.k.read .scroll{overflow-x:auto;margin:14px 0}.k.read th[scope=row]{text-align:left;white-space:nowrap}.k.read thead th:first-child{text-align:left}.k.read td{white-space:nowrap}.k.read .z td,.k.read .z th{text-align:left;vertical-align:top}.k.read .z td{white-space:normal;min-width:96px}.k.read .z td:last-child{min-width:150px}.k.read .ad{margin-bottom:12px}.k.read .prose a.btn{color:var(--ink)}.k.read .r td{white-space:normal}@media(max-width:520px){.k.read .p th,.k.read .p td{padding:9px 2px;font-size:13px;letter-spacing:-.03em}.k.read .p thead th{white-space:normal}}</style>`;
for (const p of PAGES) {
  const url = `${SITE}/read/${p.slug}/`, ld = [{ "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.desc, url, mainEntityOfPage: url, image: `${SITE}/assets/og/read-${p.slug}.jpg`, datePublished: DATE, dateModified: DATE, inLanguage: "ko", author: { "@type": "Organization", name: "FunnyFunny Cloud", url: SITE + "/" } }];
  const html = page({ slug: p.slug, dir: "read", ld, title: p.title, desc: p.desc, image: `/assets/og/read-${p.slug}.jpg`, head: CSS, body: `<h1>${p.name}</h1><p class="lede">${p.lede}</p>\n${p.body.join("\n")}\n<section class="row"><button type="button" class="btn" id="send">이 글 보내기</button></section><p class="src">${DATE} 작성</p>`, script: `<script type="module">document.getElementById("send").addEventListener("click", () => window.ffShare?.({ text: document.querySelector("h1").textContent }));</script>` }).replace('<main class="k">', '<main class="k read">').replace('content="website"', 'content="article"');
  const d = path.join(ROOT, "public/read", p.slug); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), html);
}
fs.writeFileSync(path.join(ROOT, "app/lib/readPages.json"), JSON.stringify(PAGES.map(({ slug, name }) => ({ slug, name, date: DATE })), null, 1) + "\n"); console.log("읽을거리", PAGES.length);
