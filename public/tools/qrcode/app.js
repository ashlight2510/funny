import { $, $$, el, toast } from "/assets/kit/kit.js?v=8a978e3a";
import { save, shareButton, makeZip, encode, canvas, free, openImage, draw, errText } from "/tools/file/shared.js?v=cdbb9a25";
import { libModule, libScript } from "/tools/file/libs.js?v=1240d178";
const form = $("#opt"), V = (id) => $("#" + id).value.trim(); let logo = null, made = null, no = 0, fresh, touched = false;
const PAL = [["#0e2230", "#ffffff"], ["#0b5d47", "#f1fbf6"], ["#a32413", "#fff6de"], ["#0b5f8a", "#eef8fd"], ["#3b2a18", "#ffe3a3"]];
$("#pal").append(...PAL.map(([a, b]) => el("button", { type: "button", style: `--a:${a};--b:${b}`, "aria-label": `QR 색 ${a}, 바탕 ${b}`, onclick: () => { $("#fg").value = a; $("#bg").value = b; go(); } })));
const HEAD = { url: ["여기를 찍어 보세요", "휴대폰 카메라로 비춰 주세요"], wifi: ["와이파이 연결", "카메라로 비추면 바로 연결돼요"], card: ["연락처 저장", ""], text: ["읽어 보세요", ""], many: ["여기를 찍어 보세요", ""] };
const link = (s) => /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : /^[^\s/]+\.[^\s]{2,}/.test(s) ? "https://" + s : s, wq = (s) => s.replace(/([\\;,":])/g, "\\$1"), vq = (s) => s.replace(/([\\;,])/g, "\\$1");
function content() {
  switch (form.type.value) {
    case "url": return V("url") && link(V("url")); case "text": return $("#txt").value.trim();
    case "wifi": { const p = $("#wpw").value; return $("#ssid").value && `WIFI:T:${p ? "WPA" : "nopass"};S:${wq($("#ssid").value)};${p ? `P:${wq(p)};` : ""}${$("#hide").checked ? "H:true;" : ""};`; }
    case "card": { if (!V("cn")) return ""; const l = ["BEGIN:VCARD", "VERSION:3.0", `N:${vq(V("cn"))};;;;`, `FN:${vq(V("cn"))}`]; if (V("ct")) l.push(`TEL;TYPE=CELL:${V("ct")}`); if (V("co")) l.push(`ORG:${vq(V("co"))}`); if (V("cj")) l.push(`TITLE:${vq(V("cj"))}`); if (V("ce")) l.push(`EMAIL:${V("ce")}`); if (V("cu")) l.push(`URL:${link(V("cu"))}`); return [...l, "END:VCARD"].join("\r\n"); }
    default: return lines()[0]?.[1] || "";
  }
}
const lines = () => $("#many").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 100).map((s, i) => { const m = /^(.*?)\s*[,\t]\s*(\S.*)$/.exec(s); return m && !/^[a-z]+:/i.test(m[1]) ? [m[1], link(m[2])] : [`QR ${i + 1}`, link(s)]; });
async function matrix(text) { const { default: qr } = await libModule("qrcode"); qr.stringToBytes = (s) => [...new TextEncoder().encode(s)]; const n = new TextEncoder().encode(text).length; if (n > (logo ? 1200 : 2300)) throw new Error("내용이 너무 길어서 담을 수 없어요. 한글은 700자 안쪽으로 줄여 주세요."); const q = qr(0, logo ? "H" : n > 1200 ? "L" : "M"); q.addData(text, "Byte"); q.make(); return q; }
function qrPaint(x, q, x0, y0, size) {
  const n = q.getModuleCount(), m = size / (n + 8), fg = $("#fg").value, r = $("#round").checked; x.fillStyle = $("#bg").value; x.fillRect(x0, y0, size, size); x.fillStyle = fg; const eye = (i, j) => (i < 7 && (j < 7 || j >= n - 7)) || (i >= n - 7 && j < 7);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) { const a = x0 + (j + 4) * m, b = y0 + (i + 4) * m; if (r && !eye(i, j)) { x.beginPath(); x.arc(a + m / 2, b + m / 2, m * .5, 0, 7); x.fill(); } else x.fillRect(Math.floor(a), Math.floor(b), Math.ceil(a + m) - Math.floor(a), Math.ceil(b + m) - Math.floor(b)); }
  if (logo) { const s = n * m * .22, c = x0 + size / 2, d = y0 + size / 2, k = Math.min(s / logo.width, s / logo.height); x.fillStyle = $("#bg").value; x.beginPath(); x.roundRect(c - s * .58, d - s * .58, s * 1.16, s * 1.16, s * .16); x.fill(); x.drawImage(logo, c - logo.width * k / 2, d - logo.height * k / 2, logo.width * k, logo.height * k); }
}
function fit(x, text, font, size, max) { do { x.font = font.replace("$", size); size -= 2; } while (size > 20 && x.measureText(text).width > max); }
async function picture(q, sub) {
  const n = q.getModuleCount() + 8; if (form.look.value === "plain") { const s = n * Math.ceil(1024 / n), c = canvas(s, s); qrPaint(c.getContext("2d"), q, 0, 0, s); return c; }
  await Promise.all([document.fonts.load("90px 'Black Han Sans'", V("head")), document.fonts.load("40px Jua", sub)]).catch(() => {});
  const c = canvas(1200, 1600), x = c.getContext("2d"), fg = $("#fg").value, bg = $("#bg").value; x.fillStyle = fg; x.fillRect(0, 0, 1200, 1600); x.textAlign = "center"; x.fillStyle = bg; const h = $("#head").value.trim(); if (h) { fit(x, h, "$px 'Black Han Sans',sans-serif", 128, 1060); x.fillText(h, 600, 196); }
  x.beginPath(); x.roundRect(90, 270, 1020, 1020, 36); x.fill(); qrPaint(x, q, 110, 290, 980); x.fillStyle = bg; const wifi = form.type.value === "wifi", rows = [sub, wifi && `${$("#ssid").value}${$("#showPw").checked && $("#wpw").value ? `  /  ${$("#wpw").value}` : ""}`].filter(Boolean); rows.forEach((t, i) => { fit(x, t, "$px Jua,sans-serif", 58, 1060); x.fillText(t, 600, rows.length > 1 ? 1400 + i * 96 : 1450); }); return c;
}
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
/** 화면에 보이는 그림을 작게 줄이고 다시 읽어 본다 */
async function scan(c, text) {
  const J = await libScript("jsqr", "jsQR");
  for (const size of [640, 420, 900, 300]) { const k = Math.min(1, size / c.width), t = draw(c, c.width * k, c.height * k, "#fff"), d = t.getContext("2d").getImageData(0, 0, t.width, t.height), r = J(d.data, d.width, d.height); free(t); if (!r) continue; let s; try { s = new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(r.binaryData)); } catch { s = r.data; } if (s === text) return true; }
  return false;
}
const tell = (cls, t) => { $("#ok").className = "chkline " + cls; $("#ok").textContent = t; };
async function go() {
  const me = ++no, type = form.type.value; fresh?.(); $$("[data-t]").forEach((d) => { d.hidden = d.dataset.t !== type; }); $("#signBox").hidden = form.look.value !== "sign"; $("#png").textContent = type === "many" ? "ZIP 저장" : "PNG 저장"; $("#svg").hidden = type === "many"; $("#len").textContent = `${[...$("#txt").value].length}자`;
  const text = content(), cv = $("#cv"); made = null; $("#png").disabled = $("#svg").disabled = $("#send").disabled = true;
  if (!text) { const x = cv.getContext("2d"); cv.width = cv.height = 600; x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 600, 600); tell("wait", { wifi: "와이파이 이름을 넣어 주세요.", card: "이름을 넣어 주세요." }[type] || "내용을 넣어 주세요."); return; }
  try {
    const q = await matrix(text), c = await picture(q, V("sub")); if (me !== no) return free(c); cv.width = c.width; cv.height = c.height; cv.getContext("2d").drawImage(c, 0, 0); free(c);
    const a = lum($("#fg").value), b = lum($("#bg").value), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), good = await scan(cv, text); if (me !== no) return; made = { q, text }; $("#png").disabled = $("#svg").disabled = $("#send").disabled = false; const w = type === "wifi" && $("#wpw").value && $("#wpw").value.length < 8;
    if (a > b) tell("bad", "점이 바탕보다 밝아서 읽지 못하는 카메라가 있어요. 두 색을 서로 바꿔 보세요."); else if (!good) tell("bad", "다시 읽어 봤는데 읽히지 않았어요. 색 차이를 크게 하거나 로고를 빼 보세요."); else if (ratio < 4.5) tell("bad", `두 색의 밝기 차이가 작아요 (${ratio.toFixed(1)}:1). 어두운 곳에서는 안 읽힐 수 있어요.`); else if (w) tell("bad", "와이파이 비밀번호는 보통 8자가 넘어요. 빠진 글자가 없는지 확인해 주세요."); else tell("", `다시 읽어 보니 넣은 내용과 똑같아요. 색 대비 ${ratio.toFixed(1)}:1로 충분합니다.`);
  } catch (e) { if (me === no) tell("bad", errText(e)); }
}
function svg(q) { const n = q.getModuleCount(), r = $("#round").checked, eye = (i, j) => (i < 7 && (j < 7 || j >= n - 7)) || (i >= n - 7 && j < 7); let p = ""; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) p += r && !eye(i, j) ? `M${j + 4} ${i + 4.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0z` : `M${j + 4} ${i + 4}h1v1h-1z`; let l = ""; if (logo) { const s = n * .22, c = (n + 8) / 2, k = Math.min(s / logo.width, s / logo.height), w = logo.width * k, h = logo.height * k; l = `<rect x="${c - s * .58}" y="${c - s * .58}" width="${s * 1.16}" height="${s * 1.16}" rx="${s * .16}" fill="${$("#bg").value}"/><image href="${logo.toDataURL("image/png")}" x="${c - w / 2}" y="${c - h / 2}" width="${w}" height="${h}"/>`; } return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" width="1000" height="1000"><rect width="${n + 8}" height="${n + 8}" fill="${$("#bg").value}"/><path fill="${$("#fg").value}" d="${p}"${r ? "" : ' shape-rendering="crispEdges"'}/>${l}</svg>`; }
const png = async () => { const b = await encode($("#cv"), "image/png"); return { blob: b, name: `QR_${{ url: "링크", wifi: "와이파이", card: "연락처", text: "글" }[form.type.value] || "코드"}.png` }; };
$("#png").onclick = async () => {
  if (!made) return; if (form.type.value !== "many") { const r = await png(); save(r.blob, r.name); return; }
  const out = []; for (const [name, t] of lines()) { tell("wait", `${out.length + 1}번째 QR을 만드는 중이에요.`); const c = await picture(await matrix(t), name), good = await scan(c, t); if (!good) { free(c); tell("bad", `'${name}' QR이 읽히지 않아서 멈췄어요. 색을 바꿔 보세요.`); return; } out.push({ blob: await encode(c, "image/png"), name: `${name.replace(/[\\/:*?"<>|]/g, "_").slice(0, 60)}.png` }); free(c); } save(await makeZip(out), "QR코드.zip"); tell("", `${out.length}개를 모두 읽어 보고 ZIP으로 저장했어요.`);
};
$("#svg").onclick = () => made && save(new Blob([svg(made.q)], { type: "image/svg+xml" }), "QR코드.svg"); fresh = shareButton($("#send"), async () => made && [await png()]);
$("#logo").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const b = await openImage(f), k = Math.min(1, 400 / Math.max(b.width, b.height)); logo = draw(b, b.width * k, b.height * k); free(b); $("#noLogo").hidden = false; } catch (x) { e.target.value = ""; toast(errText(x)); } go(); };
$("#noLogo").onclick = () => { logo = null; $("#logo").value = ""; $("#noLogo").hidden = true; go(); };
$("#head").oninput = $("#sub").oninput = () => { touched = true; }; const words = () => { if (!touched) [$("#head").value, $("#sub").value] = HEAD[form.type.value]; }; form.addEventListener("change", (e) => { if (e.target.name === "type") { words(); go(); } });
let t; form.addEventListener("input", () => { clearTimeout(t); t = setTimeout(go, 160); }); form.addEventListener("submit", (e) => e.preventDefault()); words(); go();
