// 앱 페이지 방문 통계. 홈(app/layout.js)과 같은 Amplitude 프로젝트를 쓴다.
// 앱에는 연봉이나 사진이 들어가므로 화면 녹화와 클릭 자동수집은 켜지 않고, 주소의 ?, # 뒤와 테스트 결과도 보내지 않는다.
(function () {
  if (window.__ffStats || !/(^|\.)funnyfunny\.cloud$/.test(location.hostname)) return;
  window.__ffStats = true;
  var OK = ["tool", "method", "service", "section"], queue = [], send = null;
  var app = /^\/blog\//.test(location.pathname) ? "blog" : location.pathname.split("/")[2] || "";
  function track(name, props) {
    var p = { tool: app };
    OK.forEach(function (k) { if (props && props[k] != null) p[k] = props[k]; });
    send ? send(name, p) : queue.push([name, p]);
  }
  window.amplitude = { track: track }; // 라이브러리가 오기 전의 기록도 모아 둔다

  function load(src, done) { var s = document.createElement("script"); s.src = src; s.async = true; s.onload = done; document.head.appendChild(s); }
  function start() {
    load("/amplitude-user.js", function () {
      load("https://cdn.amplitude.com/libs/analytics-browser-2.11.1-min.js.gz", function () {
        var a = window.amplitude;
        if (!a || !a.init) return;
        var raw = a.track;
        a.init("e26892cbcb10d35acb0486cf0d0e9c55", window.ffAmplitudeUserId, {
          autocapture: { attribution: true, sessions: true, pageViews: false, formInteractions: false, fileDownloads: false, elementInteractions: false },
        });
        send = function (name, p) { raw(name, p); };
        window.amplitude = { track: track };
        raw("[Amplitude] Page Viewed", {
          "[Amplitude] Page Domain": location.hostname,
          "[Amplitude] Page Path": location.pathname,
          "[Amplitude] Page Location": location.origin + location.pathname,
          "[Amplitude] Page URL": location.origin + location.pathname,
          "[Amplitude] Page Title": document.title,
          tool: app,
        });
        queue.splice(0).forEach(function (q) { send(q[0], q[1]); });
      });
    });
  }
  // 앱이 먼저 뜬 다음에 불러온다
  document.readyState === "complete" ? start() : addEventListener("load", start);
})();
