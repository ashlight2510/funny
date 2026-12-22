import { Home } from "./components/Hub";

const desc = "3D 뽑기, 알 깨기 테스트, 월급 계산기, HEIC 변환까지. 가입과 설치 없이 바로 쓰는 무료 놀이와 도구를 모았습니다. 날마다 바뀌는 오늘의 놀이도 만나 보세요.";
export const metadata = {
  title: { absolute: "FunnyFunny Cloud | 무료 테스트·게임·계산기·도구" },
  description: desc,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "https://funnyfunny.cloud/", title: "오늘은 뭐 하고 놀까요? FunnyFunny Cloud", description: desc, images: ["/assets/hub/og.jpg"], siteName: "FunnyFunny Cloud" },
};
const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "FunnyFunny Cloud", alternateName: "펀니펀니 클라우드", url: "https://funnyfunny.cloud/", inLanguage: "ko", description: desc, potentialAction: { "@type": "SearchAction", target: "https://funnyfunny.cloud/?q={search_term_string}", "query-input": "required name=search_term_string" } });

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Home />
    </>
  );
}
