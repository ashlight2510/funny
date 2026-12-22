import { Collection } from "../components/Hub";
import { listJsonLd } from "../lib/hub-meta";

export const metadata = {
  title: "무료 웹게임·3D 랜덤 뽑기 | 돌림판·사다리·스도쿠",
  description: "구슬 레이스, 돌림판, 캡슐 뽑기, 스도쿠, 화투 솔리테어까지 설치 없이 바로 하는 무료 웹게임 모음입니다. 모임에서 쓰는 추첨과 파티 게임도 휴대폰 한 대로 할 수 있어요.",
  alternates: { canonical: "/games/" },
  openGraph: { type: "website", url: "https://funnyfunny.cloud/games/", title: "설치 없이 바로 하는 무료 게임", description: "혼자 한 판, 여럿이 한 판. 3D 뽑기와 웹게임을 모았어요.", images: ["/assets/hub/og.jpg"], siteName: "FunnyFunny Cloud" },
};

export default function GamesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJsonLd(["games"], "놀이") }} />
      <Collection page={["games"]} title="놀이" lede="혼자 잠깐 하는 게임, 못 정할 때 쓰는 뽑기, 모였을 때 하는 파티 게임을 모았어요. 모두 설치 없이 열려요." />
    </>
  );
}
