import { HeaderSimple } from "../components/HeaderSimple";
import { FooterSimple } from "../components/FooterSimple";
import { getTests, getToolPath, hrefToSlug } from "../lib/services";
import { EGG_LIST } from "../lib/eggTests.js";

const BASE = "https://funnyfunny.cloud";

export const metadata = {
  title: "무료 심리테스트 모음 | 알에서 태어나는 나를 닮은 동물",
  description:
    "회사 동물, 카톡 말투, 여행 유형, 소비 유형, 번아웃, 꼰대력까지. 질문에 답하면 3D 알이 깨지고 나를 닮은 동물이 태어나는 무료 테스트 모음입니다. 가입 없이 바로 해 보세요.",
  keywords: ["심리테스트", "무료 테스트", "성향 테스트", "유형 테스트", "카톡 말투 테스트", "꼰대 테스트", "번아웃 테스트", "맞춤법 테스트"],
  alternates: { canonical: "/tests/" },
  openGraph: {
    type: "website",
    url: `${BASE}/tests/`,
    title: "나를 닮은 동물이 알에서 태어나는 무료 테스트",
    description: "질문에 답하면 알이 깨져요. 동물 친구 64마리를 모아 보세요.",
    images: [`${BASE}/assets/quiz/pets/office-animal-og.jpg`],
    siteName: "FunnyFunny Cloud",
  },
  robots: { index: true, follow: true },
};

const EGGS = new Set([...EGG_LIST.map((t) => t.slug), "dogam"]);

const itemListJsonLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "무료 테스트 모음",
  description: "알 깨기 테스트와 생활 체크 목록",
  numberOfItems: items.length,
  itemListElement: items.map((t, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: t.title,
    url: `${BASE}/tools/${hrefToSlug(t.href)}/`,
  })),
});

export default function TestsPage() {
  const tools = getTests("ko");
  const others = tools.filter((t) => !EGGS.has(hrefToSlug(t.href)));
  const jsonLd = itemListJsonLd(tools);
  return (
    <div className="pavilion-bg flex min-h-dvh flex-col text-[var(--ink)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HeaderSimple />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="font-display text-4xl sm:text-5xl leading-tight">알 속에 누가 있을까요?</h1>
        <p className="mt-3 max-w-xl break-keep text-base leading-relaxed text-[var(--muted-on-paper)]">
          질문에 답할 때마다 알에 금이 갑니다. 마지막 질문이 끝나면 나를 닮은 동물이 태어나요.
        </p>
        <p className="mt-3">
          <a href="/tools/dogam/" className="link-coral">🥚 내 도감 보기</a>
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {EGG_LIST.map((t, i) => (
            <li key={t.slug}>
              <a href={getToolPath(t.slug)} className="block h-full overflow-hidden rounded-[14px] border-2 border-[var(--ink)] bg-[var(--paper)] transition hover:-translate-y-0.5">
                <div className="flex" style={{ background: t.bg }}>
                  {[1, 2, 3].map((k) => (
                    <img key={k} src={`/assets/quiz/pets/${t.slug}-${k}.jpg`} alt="" width="480" height="480" loading={i < 2 ? "eager" : "lazy"} className="h-auto w-1/3" />
                  ))}
                </div>
                <div className="p-4">
                  <strong className="font-play block text-xl font-normal">{t.name}</strong>
                  <span className="mt-1 block text-[15px] leading-relaxed text-[var(--muted-on-paper)]">{t.line}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <section className="mt-14">
          <h2 className="font-play text-xl text-[var(--ink)] mb-3">생활 체크 {others.length}가지</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {others.map((t) => {
            const slug = hrefToSlug(t.href);
            const path = getToolPath(slug);
            return (
              <li key={slug}>
                <a
                  href={path}
                  className="tool-card block p-4"
                >
                  <span className="text-lg mr-2">{t.icon}</span>
                  <span className="font-play text-[var(--ink)]">{t.title}</span>
                  <p className="mt-1 text-sm text-[var(--muted-on-paper)] line-clamp-2">
                    {t.desc}
                  </p>
                </a>
              </li>
            );
          })}
        </ul>
        </section>
        <p className="mt-8 text-sm text-[var(--muted-on-paper)]">
          <a href="/" className="link-coral">
            ← 홈으로
          </a>
          {" · "}
          <a href="/guide/" className="link-coral">
            가이드
          </a>
          {" · "}
          <a href="/calculators/" className="link-coral">
            계산기 모음
          </a>
          {" · "}
          <a href="/games/" className="link-coral">
            게임 모음
          </a>
        </p>
        <p className="mt-2 text-sm text-[var(--muted-on-paper)]">
          자주 찾는 가이드:{" "}
          <a href="/guide/rest-check-how/" className="link-coral">휴식 체크</a>
          {" · "}
          <a href="/guide/bmi-calculator-how/" className="link-coral">BMI 계산</a>
          {" · "}
          <a href="/guide/asset-shield-index/" className="link-coral">자산 방탄 지수</a>
          {" · "}
          <a href="/guide/daily-productivity-check/" className="link-coral">생산성 체크</a>
        </p>
        <p className="mt-1 text-sm text-[var(--muted-on-paper)]">
          재테크:{" "}
          <a href="/guide/asset-shield-index/" className="link-coral">자산 방탄 지수</a>
          {" · "}
          <a href="/guide/nospend-wealth/" className="link-coral">안 산 것 총자산</a>
          {" · "}
          <a href="/guide/paystub-read-how/" className="link-coral">급여명세서</a>
          {" · "}
          <a href="/guide/coffee-addiction-test/" className="link-coral">커피 중독 테스트</a>
        </p>
      </main>
      <FooterSimple />
    </div>
  );
}
