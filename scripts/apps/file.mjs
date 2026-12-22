// 사진 용량 줄이기 + 파일 도구 10개가 함께 쓰는 생성 도우미
import fs from "node:fs"; import path from "node:path";
import { page, write, ver, AD, nextList, faqList, ROOT, esc } from "../kit/shell.mjs";
const pub = (p) => path.join(ROOT, "public", p);
/** 스크립트 안의 import 주소에 내용 해시를 붙인다 */
export function stamp(...files) { for (const f of files) { const s = fs.readFileSync(pub(f), "utf8"), t = s.replace(/"(\/(?:assets\/kit|tools\/\w+)\/[\w.-]+\.js)(?:\?v=\w+)?"/g, (m, p) => p === f ? m : `"${ver(p)}"`); if (t !== s) fs.writeFileSync(pub(f), t); } }
stamp("/tools/heic/worker.js", "/tools/file/shared.js");
export const drop = ({ accept, multiple = true, btn = "사진 고르기", hint = "끌어 놓거나 붙여넣어도 돼요", label = "파일 고르기", small }) => `<div class="drop${small ? " small" : ""}" id="drop"><input type="file" id="files"${accept ? ` accept="${accept}"` : ""}${multiple ? " multiple" : ""} aria-label="${label}"><span class="btn main" aria-hidden="true">${btn}</span><p>${hint}</p></div>`;
export const seg = (name, legend, opts, on) => `<fieldset class="f"><legend>${legend}</legend><div class="seg">${opts.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? " checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
export const section = (h, ...ps) => `<section class="prose"><h2>${h}</h2>${ps.map((p) => p.startsWith("<") ? p : `<p>${p}</p>`).join("")}</section>`;
export const empty = (svg, text) => `<div class="empty" id="empty" aria-hidden="true">${svg}<p>${text}</p></div>`;
export const BOAT = '<rect x="2" y="2" width="296" height="196" fill="#bfe6f5"/><circle cx="205" cy="60" r="26" fill="#ffb81c"/><path d="M2 100q40-46 90-8t100-14 106 24v20H2z" fill="#17384a"/><path d="M2 112h296v86H2z" fill="#2aa9e0"/><path d="M70 152h72l-14 18H84z" fill="#ff4b33"/><path d="M104 92v56h34z" fill="#fffdf6"/>';
export const IMG = "image/*,.heic,.heif";
/** 페이지 만들기: css, app.js, 본문을 받아 쓴다 */
export function build({ slug, css = "", tool, after, faq, next, ...o }) {
  stamp(`/tools/${slug}/app.js`);
  write(slug, page({ slug, faq, ...o, head: `  <link rel="stylesheet" href="${ver("/tools/file/shared.css")}" />${css ? `\n  <style>${css}</style>` : ""}`,
    body: `${tool}\n${AD}\n${after}\n${nextList(next)}\n${faqList(faq)}`, script: `<noscript><p style="padding:16px">이 도구는 자바스크립트를 켜야 쓸 수 있어요.</p></noscript><script type="module" src="${ver(`/tools/${slug}/app.js`)}"></script>` }));
  console.log("ok", slug, o.title.length, o.desc.length);
}
export { esc };

if (process.argv[1]?.endsWith("/file.mjs")) build({
  slug: "file", name: "사진 용량 줄이기", cat: "MultimediaApplication",
  title: "사진 용량 줄이기 | 200KB, 1MB 이하로 이미지 압축",
  desc: "사진 용량을 200KB, 500KB, 1MB 이하처럼 원하는 크기에 맞춰 줄여 드려요. 여러 장을 한꺼번에 줄이고 사진 속 위치 정보도 지웁니다. 사진은 서버로 올라가지 않아요.",
  css: `.cmp{position:relative;border:2px solid var(--ink);border-radius:14px;overflow:hidden;background:var(--ink);touch-action:pan-y}.cmp canvas{display:block;width:100%;height:auto}
.cmp input{position:absolute;inset:0;height:100%!important;opacity:0;cursor:ew-resize;margin:0}.cmp i{position:absolute;top:0;bottom:0;left:50%;width:4px;margin-left:-2px;background:var(--sun);pointer-events:none}.cmp i::after{content:"◀ ▶";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);padding:9px 10px;border-radius:9px;border:2px solid var(--ink);background:var(--sun);color:var(--ink);font:700 13px/1 var(--font-latin);white-space:nowrap}
.cmp:focus-within{outline:3px solid var(--sun);outline-offset:3px}.cmp b{position:absolute;top:10px;padding:3px 10px;border-radius:6px;background:var(--ink);color:var(--paper);font:400 15px var(--font-play);pointer-events:none}.cmp .l{left:10px}.cmp .r{right:10px;background:var(--sun);color:var(--ink)}
.save-sum .big{font-size:clamp(28px,7.4vw,42px)}.save-sum p{margin:0}.save-sum .row{margin-top:16px}.geo{padding:12px 14px;border-radius:9px;background:var(--sun)}`,
  tool: `<h1>사진 용량 줄이기</h1>
<p class="lede">원서 사진 200KB, 메일 첨부 1MB. 정해진 크기에 딱 맞춰 드려요.</p>
<div class="cols">
<div class="stack">
${drop({ accept: "", btn: "사진 고르기" })}
<p class="safe">사진은 이 기기 안에서만 처리하고 서버로 보내지 않아요. <button class="link" id="demo" type="button">예시 사진으로 해 보기</button></p>
<form class="stack" id="opt">
${seg("goal", "얼마나 줄일까요", [["auto", "화질 지키며"], ["1000", "1MB 이하"], ["500", "500KB 이하"], ["200", "200KB 이하"], ["me", "직접"]], "auto")}
<div class="f" id="meBox" hidden><label for="kb">몇 KB 이하로 줄일까요</label><div class="in"><input id="kb" type="number" inputmode="numeric" min="10" max="50000" value="300"><span class="u">KB</span></div></div>
<div class="two"><div class="f"><label for="side">긴 쪽 길이</label><select id="side"><option value="0">원래 크기</option><option value="2560">2560px</option><option value="1920">1920px (블로그)</option><option value="1280">1280px (쇼핑몰)</option><option value="800">800px</option></select></div>
<div class="f"><label for="fmt">저장 형식</label><select id="fmt"><option value="auto">알아서 고르기</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div></div>
<label class="chk"><input type="checkbox" id="keep" checked>찍은 날짜와 기종은 남기기 (JPG)</label>
</form>
</div>
<div class="stack" id="side2">
${empty(`<svg viewBox="0 0 300 200">${BOAT}<path d="M150 2h148v196H150z" fill="#fff6de" opacity=".35"/><path d="M150 0v200" stroke="#ffb81c" stroke-width="5"/><rect x="2" y="2" width="296" height="196" rx="8" fill="none" stroke="#0e2230" stroke-width="4"/><rect x="126" y="86" width="48" height="28" rx="7" fill="#ffb81c" stroke="#0e2230" stroke-width="3"/><path d="M140 94l-7 6 7 6zM160 94l7 6-7 6z" fill="#0e2230"/></svg>`, "사진을 넣으면 원본과 줄인 사진을 겹쳐 놓고 비교할 수 있어요.")}
<div class="stack" id="view" hidden><div class="cmp"><canvas id="cv"></canvas><b class="l">원본</b><b class="r">줄인 사진</b><i id="bar"></i><input type="range" id="cut" min="0" max="100" value="50" aria-label="원본과 줄인 사진 비교 위치"></div><p class="hint" id="dim"></p></div>
<div class="dark save-sum" id="sum" hidden aria-live="polite"><p id="sumT"></p><p class="big" id="sumB"></p><p id="sumS"></p><div class="row"><button class="btn main" id="all" type="button">저장</button><button class="btn" id="send" type="button" hidden>사진첩·앱으로 보내기</button></div></div>
<p class="geo" id="geo" hidden></p>
<ul class="flist" id="list"></ul>
<button class="link" id="clear" type="button" hidden>목록 비우기</button>
</div></div>`,
  after: section("왜 이렇게 줄어드나요", "휴대폰 사진은 눈으로 구별하기 어려운 정보까지 담고 있어요. 이 도구는 먼저 화질을 조금씩 낮춰 보고, 그래도 목표 크기를 넘으면 가로세로를 줄입니다. 그래서 목표 안에서 가장 좋은 화질이 나와요.", "글자가 많은 캡처 화면은 JPG로 줄이면 글자 가장자리가 번질 수 있어요. 비교 화면에서 확인하고, 번지면 WebP를 골라 보세요.")
    + section("사진 속 위치 정보도 지워요", "휴대폰 사진에는 찍은 곳의 위도와 경도가 들어 있을 때가 많아요. 중고 거래나 블로그에 원본을 올리면 집 위치가 드러날 수 있습니다. 여기서 줄인 사진에는 위치가 들어가지 않아요.", "사진이 아닌 파일을 넣으면 실제 파일 종류와 SHA-256 값을 보여 드려요. 내려받은 파일이 배포처가 적어 둔 값과 같은지 확인할 때 쓰세요."),
  next: [["heic", "HEIC를 JPG로", "아이폰 사진을 어디서나 열리게 바꿔요."], ["image", "사진 이어붙이기", "여러 장을 한 장이나 PDF로 만들어요."], ["ocr", "사진에서 글자 뽑기", "캡처 속 글자를 복사할 수 있게 해요."]],
  faq: [["정말 200KB 이하로 맞춰지나요?", "네. 결과 파일 크기를 직접 재면서 목표를 넘지 않을 때까지 다시 저장합니다. PNG로 고르면 화질을 낮출 수 없어서 가로세로 크기를 줄여 맞춥니다."], ["몇 장까지 한꺼번에 되나요?", "한 번에 100장, 한 장에 300MB까지 넣을 수 있어요. 오래된 휴대폰은 메모리가 모자랄 수 있으니 20장씩 나눠 넣는 편이 좋아요."], ["원본 사진이 바뀌나요?", "아니요. 원본은 그대로 두고 줄인 사진을 새 파일로 저장합니다."]],
});
