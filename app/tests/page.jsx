import { Collection } from "../components/Hub";
import { listJsonLd } from "../lib/hub-meta";

export const metadata = {
  title: "무료 심리테스트 모음 | 알에서 태어나는 나를 닮은 동물",
  description: "회사 동물, 카톡 말투, 여행 유형, 소비 유형, 번아웃, 꼰대력까지. 질문에 답하면 3D 알이 깨지고 나를 닮은 동물이 태어나는 무료 테스트 모음입니다. 가입 없이 바로 해 보세요.",
  alternates: { canonical: "/tests/" },
  openGraph: { type: "website", url: "https://funnyfunny.cloud/tests/", title: "나를 닮은 동물이 알에서 태어나는 무료 테스트", description: "질문에 답하면 알이 깨져요. 동물 친구 64마리를 모아 보세요.", images: ["/assets/quiz/pets/office-animal-og.jpg"], siteName: "FunnyFunny Cloud" },
};

export default function TestsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJsonLd(["tests"], "테스트와 운세") }} />
      <Collection page={["tests"]} title="테스트와 운세" lede="질문에 답할 때마다 알에 금이 가고, 마지막 질문이 끝나면 나를 닮은 동물이 태어나요. 재미로 보는 운세도 여기 있어요." />
    </>
  );
}
