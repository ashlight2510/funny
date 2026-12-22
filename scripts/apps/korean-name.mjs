// Korean Name Studio (외국인용 영어 페이지). node scripts/apps/korean-name.mjs
import { page, write, ver, AD, nextList } from "../kit/shell.mjs";
// 한글 | 로마자 | 첫소리 | 성별(f m u) | 느낌 | 한자와 뜻(고유어면 비움) | 뜻
const N = `서연|Seo-yeon|S|f|calm|瑞姸|auspicious and graceful
서준|Seo-jun|S|m|bright|瑞俊|auspicious and talented
수아|Su-a|S|f|calm|秀雅|outstanding and elegant
시우|Si-u|S|m|calm|時雨|rain that falls at the right time
소율|So-yul|S|f|bright|昭律|bright melody
승민|Seung-min|S|m|strong|勝旻|winning, like the open sky
지우|Ji-u|J|u|calm|智宇|wisdom as wide as the universe
지민|Ji-min|J|u|bright|智敏|wise and quick
지안|Ji-an|J|u|calm|智安|wise and peaceful
준서|Jun-seo|J|m|calm|俊瑞|talented and fortunate
주원|Ju-won|J|m|strong|周元|wide-reaching beginning
재윤|Jae-yun|J|m|bright|才潤|talent that shines
민준|Min-jun|M|m|bright|敏俊|quick and talented
민서|Min-seo|M|u|calm|旻序|order of the autumn sky
미소|Mi-so|M|f|bright||a smile (native Korean word)
다은|Da-eun|D|f|calm|多恩|full of kindness
다온|Da-on|D|u|bright||modern name, read as "all good things come"
도윤|Do-yun|D|m|strong|道允|one who follows the true path
도현|Do-hyeon|D|m|strong|道賢|wise on the path
하윤|Ha-yun|H|f|bright|夏潤|glowing summer
하늘|Ha-neul|H|u|calm||sky (native Korean word)
하준|Ha-jun|H|m|strong|夏俊|talented, born of summer
현우|Hyeon-u|H|m|strong|賢宇|wise as the universe
혜원|Hye-won|H|f|calm|慧園|garden of wisdom
가온|Ga-on|G|u|strong||center (old native Korean word)
건우|Geon-u|G|m|strong|健宇|strong as the universe
가은|Ga-eun|G|f|calm|佳恩|beautiful grace
나은|Na-eun|N|f|calm|娜恩|graceful kindness
나래|Na-rae|N|f|strong||wing (native Korean word)
누리|Nu-ri|N|u|strong||the whole world (native Korean word)
보라|Bo-ra|B|f|bright||purple (native Korean word)
별|Byeol|B|u|bright||star (native Korean word)
봄|Bom|B|f|bright||spring season (native Korean word)
채원|Chae-won|C|f|bright|彩園|garden of colors
찬우|Chan-u|C|m|bright|燦宇|shining universe
태민|Tae-min|T|m|strong|泰敏|great and quick
태윤|Tae-yun|T|m|calm|泰潤|great and warm
태희|Tae-hui|T|f|bright|泰熙|great light
유진|Yu-jin|Y|u|bright|裕眞|generous and true
윤서|Yun-seo|Y|f|calm|潤瑞|warm and fortunate
연우|Yeon-u|Y|u|calm|姸雨|lovely rain
예준|Ye-jun|Y|m|calm|禮俊|courteous and talented
아름|A-reum|A|f|bright||beauty (native Korean word)
아린|A-rin|A|f|calm|雅璘|elegant as shining jade
은우|Eun-u|E|u|calm|恩宇|kindness as wide as the universe
이안|I-an|E|m|calm|怡安|joyful and peaceful
이슬|I-seul|E|f|calm||morning dew (native Korean word)
우진|U-jin|W|m|strong|宇眞|true as the universe
원우|Won-u|W|m|strong|元宇|the first universe
라온|Ra-on|R|u|bright||joyful (from an old Korean word)
리아|Ri-a|L|f|bright|莉雅|elegant as jasmine
로운|Ro-un|R|u|calm||modern name, from the ending of "beneficial"
푸름|Pu-reum|P|u|strong||fresh blue-green (native Korean word)
빛나|Bit-na|V|f|bright||shining (native Korean word)
규민|Gyu-min|K|m|bright|奎旻|star of the autumn sky
경민|Gyeong-min|K|u|strong|慶敏|joyful and quick
온유|On-yu|O|u|calm|溫柔|gentle and kind
진우|Jin-u|Z|m|strong|眞宇|true universe`.split("\n").map((l) => l.split("|")); for (const n of N) if (n.length !== 7) throw Error(n[0]);
const SUR = [["김","Kim","金","gold; the most common Korean surname"],["이","Lee","李","plum tree"],["박","Park","朴","simple, honest"],["최","Choi","崔","high mountain"],["정","Jung","鄭","an ancient state name"],["강","Kang","姜","an ancient family name"],["조","Cho","趙","an ancient state name"],["윤","Yoon","尹","to govern"],["장","Jang","張","to stretch a bow"],["임","Lim","林","forest"],["한","Han","韓","the Han in Hanguk, Korea"],["오","Oh","吳","an ancient state name"],["서","Seo","徐","calm, unhurried"],["신","Shin","申","an ancient state name"],["권","Kwon","權","authority"],["황","Hwang","黃","yellow"],["안","Ahn","安","peace"],["송","Song","宋","an ancient state name"],["류","Ryu","柳","willow"],["홍","Hong","洪","wide water"],["문","Moon","文","writing"],["배","Bae","裵","an ancient family name"],["백","Baek","白","white"],["노","Noh","盧","an ancient family name"]];
const SOUND = "Emma 엠마,Olivia 올리비아,Sophia 소피아,Mia 미아,Anna 안나,Laura 로라,Sarah 세라,Julia 줄리아,Emily 에밀리,Lily 릴리,Grace 그레이스,Chloe 클로이,Alice 앨리스,Lucy 루시,Maria 마리아,Hannah 해나,Kate 케이트,Jessica 제시카,Jennifer 제니퍼,Amy 에이미,Lisa 리사,Rachel 레이철,Diana 다이애나,Elena 엘레나,Luna 루나,Zoe 조이,Nina 니나,Clara 클라라,Victoria 빅토리아,Natalie 내털리,Michael 마이클,David 데이비드,Daniel 대니얼,James 제임스,John 존,William 윌리엄,Thomas 토머스,Robert 로버트,Chris 크리스,Alex 알렉스,Max 맥스,Leo 리오,Lucas 루커스,Noah 노아,Liam 리엄,Ethan 이선,Ryan 라이언,Kevin 케빈,Brian 브라이언,Eric 에릭,Adam 애덤,Mark 마크,Paul 폴,Peter 피터,Tom 톰,Sam 샘,Ben 벤,Jack 잭,Henry 헨리,Oliver 올리버,Oscar 오스카,Carlos 카를로스,Ivan 이반,Omar 오마르,Jose 호세,Marie 마리,Sofia 소피아,Isabella 이사벨라,Charlotte 샬럿,Matthew 매슈,Andrew 앤드루,Steven 스티븐,George 조지,Charlie 찰리".split(",").map((x) => x.split(" "));
const faq = [
  ["Is this a real Korean name?", "The given names are ones Koreans could really use, and the surnames are among the most common in Korea. The hanja (Chinese characters) are one possible choice. Real families pick the characters themselves, so the same name can carry different meanings."],
  ["Why does the surname come first?", "Korean names put the family name first, then a given name that is usually two syllables. If your friend is Kim Min-jun, Kim is the family name."],
  ["Is my result always the same?", "Yes. The same name, style and feeling always give the same first result, so you can come back to it. Press \"Try another\" to see other options."],
  ["Can I use it on official documents?", "This is for fun, for class and for making friends. For a legal name, please ask a Korean speaker and the office that handles your documents."],
];
const css = `<link rel="stylesheet" href="${ver("/assets/party/party.css")}" /><style>
#sc{border:2px solid var(--ink);border-radius:6px;background:#fffef9;padding:26px 18px;display:grid;justify-items:center;gap:6px;text-align:center;position:relative;min-height:380px;align-content:center}#sc::before,#sc::after{content:"";position:absolute;left:-10px;right:-10px;height:16px;border:2px solid var(--ink);border-radius:9px;background:#d9653b}#sc::before{top:-9px}#sc::after{bottom:-9px}
#hg{display:flex;gap:clamp(6px,2.5vw,14px);justify-content:center}#hg span{display:grid;gap:4px;justify-items:center;font:600 17px var(--font-latin)}#hg b{font:400 clamp(66px,20vw,104px)/1.1 var(--font-display)}#hj{font:400 26px/1.4 "Noto Serif KR","Apple SD Gothic Neo",serif;letter-spacing:.2em;margin:0!important}#mn{max-width:32ch;margin:4px 0 0!important}#st{width:64px;height:64px;border:3px solid #cf2f1d;color:#cf2f1d;border-radius:9px;display:grid;grid-template-columns:1fr 1fr;place-items:center;font:400 23px/1 var(--font-display);transform:rotate(-5deg);margin-top:6px;padding:4px}
#ph{list-style:none;padding:0;margin:0;display:grid;gap:10px}#ph li{border-bottom:1px solid var(--line);padding-bottom:10px}#ph b{display:block;font:400 21px/1.4 var(--font-play)}
</style>`;
const body = `<h1>Get your Korean name</h1><p class="lede">Type your name. We match its first sound to a real Korean name and tell you what it means.</p>
<div class="cols" style="margin-top:30px"><div><div id="sc" aria-live="polite"><div id="hg"></div><p id="hj"></p><p id="mn"></p><div id="st" aria-hidden="true"></div></div><div class="row" style="margin-top:24px"><button type="button" class="btn" id="say">Listen</button><button type="button" class="btn" id="sv">Save image</button><button type="button" class="btn" id="sh">Share</button></div></div>
<form class="stack" id="fm" autocomplete="off"><div class="f"><label for="nm">Your first name</label><input id="nm" maxlength="24" placeholder="Emma"><small id="tr"></small></div>
<fieldset class="f"><legend>Name style</legend><div class="seg"><label><input type="radio" name="g" value="a" checked><span>Any</span></label><label><input type="radio" name="g" value="f"><span>Feminine</span></label><label><input type="radio" name="g" value="m"><span>Masculine</span></label></div></fieldset>
<fieldset class="f"><legend>Feeling</legend><div class="seg"><label><input type="radio" name="v" value="calm" checked><span>Calm</span></label><label><input type="radio" name="v" value="bright"><span>Bright</span></label><label><input type="radio" name="v" value="strong"><span>Strong</span></label></div></fieldset>
<button class="btn main huge wide">Make my name</button><button type="button" class="btn wide" id="an">Try another</button>
<div><h2>Say hello with it</h2><ul id="ph"></ul></div></form></div>
${AD}
<section class="prose"><h2>How Korean names work</h2><p>Most Korean names have three syllables: one for the family and two for the person. Only a few hundred surnames exist, and Kim, Lee and Park alone cover more than four in ten people. Many given names are written with hanja, characters chosen for their meaning, while names like Haneul (sky) and Byeol (star) are plain Korean words.</p><p>Friends do not usually call each other by surname. They add <b>-a</b> after a consonant or <b>-ya</b> after a vowel, so Minjun becomes “Minjun-a” and Jiu becomes “Jiu-ya”.</p></section>
${nextList([["random-flag", "🚩 Flag quiz", "In Korean: good reading practice"], ["miracle", "🌏 Born again", "Which country next? (in Korean)"], ["couple-name", "💌 Name match", "Try your new Korean name with a friend"]], "Try next")}
<section class="faq"><h2>Questions</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`;
const js = `<script type="module">
import { $, $$, el, toast } from "/assets/kit/kit.js";
const N = ${JSON.stringify(N)}, SUR = ${JSON.stringify(SUR)}, SOUND = ${JSON.stringify(SOUND)}; const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const plain = (s) => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim(), NEAR = { F: "P", Q: "K", X: "S", I: "E", U: "W", V: "V", Z: "Z", C: "C", K: "K" }; let k = 0, cur;
/** 첫소리 > 성별 > 느낌 순으로 점수를 매기고, 같은 점수는 이름에서 만든 수로 섞는다 */
export function pick(name, g, v, k = 0) { const p = plain(name).toUpperCase(), c = NEAR[p[0]] || p[0] || "S", h = hash(p + g + v), pool = N.filter((n) => g === "a" || n[3] === g || n[3] === "u"), sc = (n) => (n[2] === c ? 4 : 0) + (n[4] === v ? 2 : 0) + (hash(n[0] + h) % 1000) / 1000; const L = [...pool].sort((a, b) => sc(b) - sc(a)); const s = SUR.map((x) => [x, (x[1][0] === c ? .35 : 0) + hash(x[0] + h) % 1000 / 1000]).sort((a, b) => b[1] - a[1]); return { n: L[k % L.length], s: s[k % s.length][0] }; }
const bat = (w) => (w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0; function make() { const nm = $("#nm").value.trim() || "Emma", g = $("input[name=g]:checked").value, v = $("input[name=v]:checked").value; cur = pick(nm, g, v, k); const { n, s } = cur, w = s[0] + n[0], ro = [s[1], ...n[1].split("-")]; $("#hg").replaceChildren(...[...w].map((c, i) => el("span", { class: "pop" }, el("b", { lang: "ko" }, c), ro[i]))); $("#hj").textContent = n[5] ? s[2] + n[5] : ""; $("#hj").hidden = !n[5]; $("#mn").textContent = n[0] + ": " + n[6] + ". " + s[0] + " (" + s[2] + "): " + s[3] + "."; $("#st").replaceChildren(...[...w, ...(w.length === 3 ? ["인"] : [])].map((c) => el("span", {}, c)));
  const q = SOUND.find((x) => x[0].toLowerCase() === plain(nm).toLowerCase()); $("#tr").textContent = q ? "Your own name written in Hangul: " + q[1] : "Used only on this device. Nothing is sent."; const r = [["안녕하세요, 저는 " + w + (bat(w) ? "이에요." : "예요."), "Annyeonghaseyo, jeoneun " + s[1] + " " + n[1] + (bat(w) ? "-ieyo." : "-yeyo."), "Hello, I am " + s[1] + " " + n[1] + "."], [n[0] + (bat(n[0]) ? "아" : "야") + ", 밥 먹었어?", n[1] + (bat(n[0]) ? "-a" : "-ya") + ", bap meogeosseo?", n[1] + ", have you eaten? (a warm way to say hi)"]]; $("#ph").replaceChildren(...r.map((x) => el("li", {}, el("b", { lang: "ko" }, x[0]), el("i", {}, x[1]), el("br"), x[2]))); }
$("#fm").onsubmit = (e) => { e.preventDefault(); k = 0; make(); document.activeElement?.blur(); if (innerWidth < 820) $("#sc").scrollIntoView({ block: "center", behavior: "smooth" }); }; $("#an").onclick = () => { k++; make(); if (innerWidth < 820) $("#sc").scrollIntoView({ block: "center" }); }; $$("input[type=radio]").forEach((x) => { x.onchange = () => { k = 0; make(); }; });
const word = () => cur.s[0] + cur.n[0]; $("#say").onclick = () => { try { const vs = speechSynthesis.getVoices(), u = new SpeechSynthesisUtterance(word()); u.lang = "ko-KR"; u.rate = .8; const v = vs.find((x) => x.lang.replace("_", "-").startsWith("ko")); if (v) u.voice = v; else if (vs.length) return toast("This device has no Korean voice."); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { toast("This browser cannot read aloud."); } };
$("#sv").onclick = async () => { await document.fonts.ready; const c = document.createElement("canvas"); c.width = c.height = 1080; const x = c.getContext("2d"), st = getComputedStyle($("#hg b")).fontFamily, t = (s, y, f, col = "#0e2230") => { x.font = f; x.fillStyle = col; let z = parseInt(f.match(/(\\d+)px/)[1]); while (x.measureText(s).width > 960 && z > 20) { z -= 2; x.font = f.replace(/\\d+px/, z + "px"); } x.fillText(s, 540, y); }; x.fillStyle = "#ffb81c"; x.fillRect(0, 0, 1080, 1080); x.fillStyle = "#fffef9"; x.fillRect(50, 50, 980, 980); x.lineWidth = 6; x.strokeStyle = "#0e2230"; x.strokeRect(50, 50, 980, 980); x.textAlign = "center"; t("My Korean name is", 190, "600 46px sans-serif"); t(word(), 480, "400 260px " + st); t(cur.s[1] + " " + cur.n[1], 600, "700 68px sans-serif"); if (cur.n[5]) t(cur.s[2] + cur.n[5], 700, "400 60px serif", "#cf2f1d"); t(cur.n[6], 800, "500 40px sans-serif"); t("funnyfunny.cloud", 960, "600 34px sans-serif", "#5d5546"); c.toBlob((b) => { const a = el("a", { href: URL.createObjectURL(b), download: "my-korean-name.png" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("Image saved."); }); };
const share = async (text) => { const url = location.origin + location.pathname; if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } } try { await navigator.clipboard.writeText(text + "\\n" + url); toast("Copied. Paste it anywhere."); } catch { toast("Could not copy."); } };
$("#sh").onclick = () => share("My Korean name is " + word() + " (" + cur.s[1] + " " + cur.n[1] + "): " + cur.n[6] + ". What is yours?"); make(); window.__kn = { N, SUR, pick };
</script>`;
let html = page({ slug: "korean-name", name: "Korean Name Studio", cat: "EntertainmentApplication", title: "Korean Name Generator | Your name in Korean, with meaning", desc: "Free Korean name generator. Type your name to get a real Korean name that matches its first sound, with Hangul, hanja, meaning, pronunciation and a card you can save.", faq, head: css, body, script: js });
html = html.replace('<html lang="ko"', '<html lang="en"').replaceAll('"inLanguage":"ko"', '"inLanguage":"en"').replace(">계산기</a>", ">Calculators</a>").replace(">테스트</a>", ">Tests</a>").replace(">놀이</a>", ">Games</a>").replace(">홈</a>", ">Home</a>").replace("3D로 놀기", "3D games").replace('aria-label="광고"><span>광고</span>', 'aria-label="Advertisement"><span>Advertisement</span>');
write("korean-name", html); console.log("built korean-name", N.length);
