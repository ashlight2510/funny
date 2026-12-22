import { Collection } from "../components/Hub";
import { listJsonLd } from "../lib/hub-meta";

export const metadata = {
  title: "무료 계산기 모음 | 월급·대출·전기요금·N빵·디데이",
  description: "연봉 실수령액, 퇴직금, 실업급여, 대출 이자, 전기요금, N빵, 디데이, BMI까지 생활에 필요한 무료 계산기 모음입니다. 계산에 쓴 요율의 기준 날짜와 출처를 함께 보여 드려요.",
  alternates: { canonical: "/calculators/" },
  openGraph: { type: "website", url: "https://funnyfunny.cloud/calculators/", title: "생활에 필요한 무료 계산기 모음", description: "월급, 대출, 전기요금, N빵, 디데이까지. 기준 날짜와 출처를 함께 보여 드려요.", images: ["/assets/hub/og.jpg"], siteName: "FunnyFunny Cloud" },
};

export default function CalculatorsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJsonLd(["calculators", "whatif"], "계산기") }} />
      <Collection page={["calculators", "whatif"]} title="계산기" lede="금액을 넣으면 바로 답이 나와요. 법과 요금이 바뀌는 계산기에는 언제 기준인지 적어 두었어요." />
    </>
  );
}
