import Script from "next/script";
import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://funnyfunny.cloud"),
  title: {
    default: "FunnyFunny Cloud",
    template: "%s | FunnyFunny Cloud",
  },
  description: "3D 뽑기, 알 깨기 테스트, 월급 계산기, 파일 변환까지. 가입과 설치 없이 바로 쓰는 무료 놀이와 도구 모음입니다.",
  openGraph: { type: "website", locale: "ko_KR", url: "https://funnyfunny.cloud/", siteName: "FunnyFunny Cloud", title: "FunnyFunny Cloud", description: "가입 없이 바로 쓰는 무료 놀이와 도구", images: ["/assets/hub/og.jpg"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 } },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Gowun+Dodum&family=Jua&family=Outfit:wght@500;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="preconnect" href="https://cdn.amplitude.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <meta name="google-adsense-account" content="ca-pub-1204894220949193" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link
          rel="icon"
          type="image/png"
          sizes="48x48"
          href="/favicon-48x48.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href="/favicon-192x192.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
      <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1204894220949193" data-overlays="collapsed-bottom" crossOrigin="anonymous"></script>
</head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-M7M2HQVQ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {children}

        <Script
          id="gtm"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-M7M2HQVQ');`,
          }}
        />

        <Script
          src="https://cdn.amplitude.com/libs/analytics-browser-2.11.1-min.js.gz"
          strategy="afterInteractive"
        />
        <Script
          src="https://cdn.amplitude.com/libs/plugin-session-replay-browser-1.25.0-min.js.gz"
          strategy="afterInteractive"
        />
        <Script src="/amplitude-user.js" strategy="beforeInteractive" />
        <Script
          id="amplitude-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
    (function initAmplitude() {
      if (window.__ffAmplitudeInitialized) return;
      if (!window.amplitude || !window.sessionReplay || !window.sessionReplay.plugin) {
        setTimeout(initAmplitude, 50);
        return;
      }
      try {
        window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1 }));
        window.amplitude.init('e26892cbcb10d35acb0486cf0d0e9c55', window.ffAmplitudeUserId, {
          autocapture: { elementInteractions: true }
        });
        window.__ffAmplitudeInitialized = true;
        if (typeof window.onerror === 'function') {
          var orig = window.onerror;
          window.onerror = function(msg, url, line, col, err) {
            try { window.amplitude?.track?.('client_error', { message: msg, filename: url, lineno: line, colno: col }); } catch (_) {}
            return orig ? orig(msg, url, line, col, err) : false;
          };
        } else {
          window.onerror = function(msg, url, line, col) {
            try { window.amplitude?.track?.('client_error', { message: msg, filename: url, lineno: line, colno: col }); } catch (_) {}
            return false;
          };
        }
      } catch (error) {
        console.error('Amplitude init failed', error);
      }
    })();`,
          }}
        />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17728893473"
          strategy="afterInteractive"
        />
        <Script
          id="google-ads"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'AW-17728893473');`,
          }}
        />
      </body>
    </html>
  );
}
