import { Collection } from "../components/Hub";
import { listJsonLd } from "../lib/hub-meta";

export const metadata = {
  title: "무료 온라인 도구 | HEIC 변환·HWP 뷰어·PDF·MP3 자르기",
  description: "HEIC를 JPG로, HWP 열기, PDF를 이미지로, 사진 용량 줄이기, MP3 자르기까지 브라우저에서 바로 하는 무료 도구 모음입니다. 파일을 이 기기 안에서 바꿔서 서버로 보내지 않아요.",
  alternates: { canonical: "/utils/" },
  openGraph: { type: "website", url: "https://funnyfunny.cloud/utils/", title: "브라우저에서 바로 쓰는 무료 도구", description: "사진, 문서, 소리 파일을 설치 없이 바꿔요.", images: ["/assets/hub/og.jpg"], siteName: "FunnyFunny Cloud" },
};

export default function UtilsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJsonLd(["utils", "daily"], "도구") }} />
      <Collection page={["utils", "daily"]} title="도구" lede="파일을 바꾸는 도구와 하루를 돌보는 작은 앱을 모았어요. 설치도 가입도 없어요." />
    </>
  );
}
