// 알에서 태어나는 동물. 몸은 하나, 귀·얼굴·꼬리·소품을 갈아 끼운다. 앞은 +z.
import * as T from "three";
const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .55, ...o });
const S = (r, w = 28) => new T.SphereGeometry(r, w, Math.round(w * .7)), CAP = (r, l) => new T.CapsuleGeometry(r, l, 8, 18), CONE = (r, h, n = 24) => new T.ConeGeometry(r, h, n), CYL = (a, b, h, n = 28) => new T.CylinderGeometry(a, b, h, n), TOR = (r, t, a = Math.PI * 2) => new T.TorusGeometry(r, t, 12, 40, a);
const CY = 1.17, RX = 1, RY = 1.12, RZ = .94;
const surf = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - ((y - CY) / RY) ** 2));
const mix = (a, b, k) => "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString();

function belly(c, l) { // 배 무늬는 그림으로 입혀야 경계가 매끈하다
  const k = document.createElement("canvas"); k.width = 1024; k.height = 512; const g = k.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 1024, 512); g.fillStyle = l; g.beginPath(); g.ellipse(256, 335, 118, 98, 0, 0, 7); g.fill();
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function creature(color, kind, prop) {
  const g = new T.Group(), body = M(color), light = M(mix(color, "#fff6de", .72)), dark = M(mix(color, "#0e2230", .55)), ink = M("#14222c", { roughness: .25 }), white = M("#fffdf6"), pink = M("#ff9db5"), beakM = M("#ff9a2e");
  const lum = (() => { const c = new T.Color(color); return c.r * .3 + c.g * .6 + c.b * .1; })();
  const put = (geo, m, p, s = [1, 1, 1], r = [0, 0, 0], to = g) => { const o = new T.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const both = (f) => [-1, 1].forEach(f);
  const spot = (x, y, r, m, flat = .28, lift = 0) => { const z = surf(x, y); const o = put(S(r, 20), m, [x, y, z + lift], [1, 1, flat]); o.lookAt(x * 2.2, y + (y - CY) * .9, z * 2.4 + lift); return o; };
  const is = (...k) => k.includes(kind), birdy = is("bird", "chick", "penguin", "flamingo", "parrot", "peacock", "owl");
  put(S(1, 64), is("fish") ? body : M("#ffffff", { map: belly(color, mix(color, "#fff6de", .72)) }), [0, CY, 0], [RX, RY, RZ]);
  // 발과 팔
  const footM = birdy ? beakM : is("seal", "snail", "fish") ? body : dark;
  if (!is("snail", "seal", "fish")) both((s) => put(S(.27), footM, [s * .42, .13, .42], [1, .5, 1.35]));
  const arms = []; both((s) => { const a = new T.Group(); a.position.set(s * .9, 1.2, .16); g.add(a); arms.push(a); if (birdy) put(S(.42), dark, [s * .1, -.22, 0], [.34, 1, .72], [0, 0, s * .3], a); else if (is("seal", "fish")) put(S(.42), is("fish") ? dark : body, [s * .16, -.3, .04], [.9, .32, .6], [0, 0, -s * .7], a); else if (!is("snail")) put(CAP(.16, .3), body, [s * .06, -.2, .14], [1, 1, 1], [-.5, 0, s * .35], a); });
  // 눈
  let ex = .34, ey = 1.48, er = .125; if (is("owl")) { ex = .36; er = .17; } if (is("frog")) { ey = 2.2; ex = .42; }
  const eyes = [];
  const eye = (x, y, z, r) => { const e = new T.Group(); e.position.set(x, y, z); g.add(e); put(S(r), ink, [0, 0, 0], [1, 1.12, .5], [0, 0, 0], e); put(S(r * .36, 12), white, [-r * .3, r * .45, r * .42], [1, 1, .5], [0, 0, 0], e); eyes.push(e); };
  const masky = is("raccoon", "sloth", "meerkat"); if (masky) both((s) => { const m = spot(s * .38, 1.46, .27, is("sloth") ? M("#5b4636") : dark, .22); m.scale.set(1.15, .85, .22); });
  if (is("owl")) both((s) => spot(s * .36, 1.48, .34, light, .3));
  if (is("mole")) er = .07;
  if (is("snail")) both((s) => { put(CYL(.07, .09, .5), body, [s * .32, 2.42, .2], [1, 1, 1], [0, 0, -s * .2]); put(S(.17), body, [s * .38, 2.7, .22]); eye(s * .38, 2.71, .37, .1); });
  else if (is("frog")) both((s) => { put(S(.3), body, [s * .42, 2.12, .22]); eye(s * .42, 2.17, .5, .13); });
  else { const lightEye = masky || lum < .12; if (lightEye) both((s) => spot(s * ex, ey, er * 1.45, white, .3, .035)); both((s) => eye(s * ex, ey, surf(ex, ey) + (is("owl") ? .1 : lightEye ? .1 : .02), er)); }
  both((s) => { if (!is("mole")) spot(s * .6, 1.2, .13, pink, .22); });
  // 코와 입
  const smile = (y, z, r = .11) => put(TOR(r, .022, Math.PI), ink, [0, y, z], [1, 1, 1], [.1, 0, Math.PI]);
  const muzzle = (m, w = .34, h = .25) => { put(S(1, 28), m, [0, 1.17, .84], [w, h, .22]); };
  if (birdy) { const big = is("parrot"); put(CONE(big ? .22 : .16, big ? .42 : .34), is("flamingo") ? ink : beakM, [0, 1.27, 1.02], [is("owl") ? 1 : 1.3, 1, .9], [Math.PI / 2 + (big ? .55 : .15), 0, 0]); }
  else if (is("bear", "dog", "capy", "koala", "sloth", "monkey", "seal", "beaver", "tiger", "cheetah")) {
    muzzle(is("capy") ? dark : light, is("capy", "seal") ? .4 : .34, is("capy") ? .3 : .24); if (is("koala")) put(S(.17), ink, [0, 1.3, 1.03], [.85, 1.35, .6]); else put(S(.1), ink, [0, 1.29, 1.04], [1.25, .85, .7]); smile(1.13, 1.055, .09);
    if (is("beaver")) both((s) => put(roundish(.09, .15, .05), white, [s * .05, 1.0, 1.04]));
  } else if (is("fox", "raccoon")) { put(S(1, 28), light, [0, 1.16, .84], [.36, .22, .24]); put(CONE(.17, .34), light, [0, 1.2, 1.06], [1, 1, .8], [Math.PI / 2, 0, 0]); put(S(.075), ink, [0, 1.22, 1.23]); }
  else if (is("horn")) { put(S(1, 28), light, [0, 1.12, .86], [.42, .26, .22]); put(CONE(.18, .6), M("#fff3d2"), [0, 1.5, 1.08], [1, 1, 1], [.55, 0, 0]); smile(1.08, 1.06, .12); }
  else if (is("dragon")) { put(S(1, 28), light, [0, 1.15, .86], [.38, .24, .24]); both((s) => put(S(.035, 10), ink, [s * .11, 1.25, 1.08])); smile(1.1, 1.08, .12); }
  else if (is("frog", "turtle", "snail", "fish")) smile(is("frog") ? 1.62 : 1.24, surf(0, is("frog") ? 1.62 : 1.24) + .015, is("frog") ? .26 : .13);
  else { if (is("mole")) put(S(.17), pink, [0, 1.3, .98], [1, .85, .8]); else put(S(.06), is("bunny", "sheep") ? pink : ink, [0, 1.3, .955], [1.3, .9, .7]); smile(1.2, .955, .075); if (is("mouse", "squirrel")) both((s) => put(roundish(.06, .1, .04), white, [s * .032, 1.09, .96])); }
  if (is("cat", "tiger", "cheetah", "mouse", "seal")) both((s) => [-.05, .07].forEach((d) => put(CYL(.009, .009, .42, 6), ink, [s * .68, 1.24 + d, .78], [1, 1, 1], [0, s * .5, Math.PI / 2 + s * d * 2.4])));
  // 귀와 머리
  if (is("cat", "fox", "tiger", "cheetah", "raccoon")) both((s) => { const b = is("fox"), r = is("cheetah", "raccoon"); if (r) { put(S(.24), body, [s * .56, 2.1, 0], [1, 1, .5]); put(S(.14), dark, [s * .56, 2.11, .09], [1, 1, .4]); } else { put(CONE(b ? .34 : .29, b ? .74 : .54, 28), body, [s * .54, b ? 2.24 : 2.16, 0], [1, 1, .55], [0, 0, -s * .3]); put(CONE(.17, b ? .46 : .32, 24), b ? dark : pink, [s * .54, b ? 2.2 : 2.12, .1], [1, 1, .4], [0, 0, -s * .3]); } });
  if (is("bear", "capy", "sloth", "beaver", "meerkat")) both((s) => { const k = is("bear") ? 1 : is("sloth", "meerkat") ? .55 : .68; put(S(.29 * k + .02), body, [s * .62, 2.02, 0], [1, 1, .6]); put(S(.17 * k), light, [s * .62, 2.03, .13 * k], [1, 1, .5]); });
  if (is("koala", "monkey", "mouse", "squirrel")) both((s) => { const k = is("squirrel") ? .7 : 1, y = is("monkey") ? 1.5 : is("koala") ? 1.86 : 2.04, x = is("monkey") ? 1.02 : is("koala") ? .92 : .66; put(S(.38 * k), body, [s * x, y, -.02], [1, is("squirrel") ? 1.35 : 1, .4]); put(S(.26 * k), is("koala") ? white : pink, [s * x, y, .1], [1, is("squirrel") ? 1.35 : 1, .3]); });
  if (is("bunny")) both((s) => { put(CAP(.19, .72), body, [s * .36, 2.6, -.05], [1, 1, .6], [0, 0, -s * .16]); put(CAP(.1, .58), pink, [s * .36, 2.58, .06], [1, 1, .4], [0, 0, -s * .16]); });
  if (is("dog")) both((s) => put(CAP(.22, .42), dark, [s * .92, 1.68, .08], [1, 1, .5], [0, 0, s * .28]));
  if (is("sheep")) { const wool = M(mix(color, "#ffffff", .5), { roughness: 1 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 1 - i / 26 * .62, r = Math.sqrt(1 - h * h); put(S(.27, 14), wool, [Math.cos(a) * r * 1.02, CY + h * 1.12 - (Math.sin(a) > 0 ? 0 : .16 * r), Math.sin(a) * r * .72 - .16]); } both((s) => put(CAP(.13, .28), dark, [s * 1.04, 1.7, .1], [1, 1, .6], [0, 0, s * 1.05])); }
  if (is("owl")) both((s) => put(CONE(.16, .46), dark, [s * .55, 2.14, .05], [1, 1, .6], [0, 0, -s * .5]));
  if (is("bird", "chick", "parrot", "flamingo")) for (let i = -1; i < 2; i++) put(CAP(.07, is("parrot") ? .5 : .24), is("parrot") ? M(["#ffb81c", "#16b892", "#2aa9e0"][i + 1]) : body, [i * .11, 2.36 + (is("parrot") ? .12 : 0), -.05], [1, 1, .6], [-.25, 0, -i * .5]);
  if (is("horn")) both((s) => put(S(.2), body, [s * .64, 2.06, -.05], [.7, 1.2, .5], [0, 0, -s * .4]));
  if (is("dragon")) { both((s) => { put(CONE(.12, .5), M("#fff3d2"), [s * .42, 2.36, -.05], [1, 1, 1], [-.2, 0, -s * .35]); const w = new T.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(.5, .75, 1.05, .7); w.quadraticCurveTo(.85, .4, .95, .1); w.quadraticCurveTo(.65, .2, .55, -.15); w.quadraticCurveTo(.3, .02, 0, 0); put(new T.ExtrudeGeometry(w, { depth: .06, bevelSize: .02, bevelThickness: .02 }), M("#ffb81c"), [s * .72, 1.25, -.52], [s, 1, 1], [0, 0, 0]).material.side = T.DoubleSide; }); for (let i = 0; i < 4; i++) put(CONE(.15, .34, 4), M("#ffb81c"), [0, 2.3 - i * .36, -.3 - Math.sin((i + .3) * .8) * .6], [.5, 1, 1], [-.5 - i * .38, 0, 0]); }
  if (is("turtle")) { put(S(1.02, 36), M(mix(color, "#6b4a21", .6)), [0, 1.2, -.42], [1.26, 1.2, .9]); put(TOR(1.16, .13), M("#f2d08a"), [0, 1.2, -.3], [1.06, 1, 1]); }
  if (is("snail")) { const sh = M("#ff7a4a"); put(TOR(.5, .34), sh, [.72, 1.42, -.62], [1, 1, .9], [0, .25, 0]); put(S(.42), M("#ffb81c"), [.72, 1.42, -.62], [1.05, 1, 1]); put(S(.8), body, [0, .2, -.5], [.8, .3, 1.7]); }
  if (is("fish")) { put(CONE(.5, .8, 24), dark, [0, 1.2, -1.2], [.3, 1, 1.1], [-Math.PI / 2 + Math.PI, 0, 0]); put(CONE(.34, .7), dark, [0, 2.3, -.15], [.3, 1, 1.4], [-.5, 0, 0]); both((s) => [0, 1, 2].forEach((i) => spot(s * (.34 + (i % 2) * .2), .55 + i * .2, .1, light, .2))); }
  // 무늬와 꼬리
  if (is("tiger")) { both((s) => [0, 1, 2].forEach((i) => { const m = spot(s * (.8 - i * .06), 1.62 - i * .42, .17, ink, .12, .0); m.scale.set(1.5, .3, .2); })); [-1, 0, 1].forEach((i) => { const m = spot(i * .15, 1.95 - Math.abs(i) * .04, .13, ink, .15); m.scale.set(.32, 1.1, .2); }); }
  if (is("cheetah")) for (const [x, y] of [[-.75, 1.6], [.75, 1.62], [-.84, 1.0], [.84, .98], [-.2, 2.0], [.22, 2.02], [0, 1.86], [-.6, 1.9], [.6, 1.88]]) spot(x, y, .075, ink, .25);
  const tail = new T.Group(); tail.position.set(0, .5, -.75); g.add(tail);
  if (is("fox", "raccoon", "squirrel")) { for (let i = 0; i < 8; i++) { const k = i / 7, r = .2 + Math.sin(k * 2.7) * .24; put(S(r, 18), is("raccoon") && i % 2 ? dark : is("fox") && i > 5 ? white : body, [.35 + Math.sin(k * 2) * .75, k * 1.45, -.15 - Math.sin(k * 3) * .15], [1, 1, .9], [0, 0, 0], tail); } }
  else if (is("cat", "tiger", "cheetah", "monkey", "mouse", "mole", "dog", "horn", "dragon")) { const c = new T.CatmullRomCurve3([[0, 0, 0], [.5, .02, -.25], [.98, .25, -.2], [1.08, .72, -.1], [.92, 1.0, -.1]].map((p) => new T.Vector3(...p))); put(new T.TubeGeometry(c, 30, is("mouse", "mole") ? .05 : .1, 10), is("mouse", "mole") ? pink : body, [0, 0, 0], [1, 1, 1], [0, 0, 0], tail); put(S(is("dragon") ? .2 : is("mouse", "mole") ? .05 : .1), is("dragon") ? M("#ffb81c") : is("cat", "tiger", "cheetah") ? dark : is("mouse", "mole") ? pink : body, [.92, 1.0, -.1], [1, 1, 1], [0, 0, 0], tail); }
  else if (is("bunny", "bear")) put(S(.24), white, [0, .1, -.16], [1, 1, 1], [0, 0, 0], tail);
  else if (is("beaver")) put(S(.5), dark, [.62, -.1, -.2], [1, 1.3, .22], [0, 0, -.9], tail);
  if (is("peacock")) for (let i = -4; i <= 4; i++) { const a = i * .3; put(S(.5), M(i % 2 ? "#16b892" : "#2aa9e0"), [Math.sin(a) * 1.25, 1.15 + Math.cos(a) * 1.2, -.62], [.46, 1.35, .12], [0, 0, -a]); put(S(.15), M("#ffb81c"), [Math.sin(a) * 1.62, 1.15 + Math.cos(a) * 1.58, -.53], [1, 1, .3]); put(S(.08), ink, [Math.sin(a) * 1.62, 1.15 + Math.cos(a) * 1.58, -.48], [1, 1, .3]); }
  // 소품
  const hold = arms[1], H = (o) => { o.position.set(.22, -.32, .62); hold.add(o); return o; }, P = (geo, m, p, s, r, to) => put(geo, typeof m === "string" ? M(m) : m, p, s, r, to), hand = new T.Group(), top = new T.Group(); top.position.set(0, is("frog", "snail") ? 2.2 : 2.24, 0); top.rotation.z = -.12; if (is("snail")) top.position.z = -.3;
  const ext = (sh, d, c) => { const e = new T.ExtrudeGeometry(sh, { depth: d, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }); e.center(); return e; };
  const D = {
    glasses() { const gm = M("#e5452f", { roughness: .3 }), z = surf(ex, ey) + .13; both((s) => P(TOR(er + .13, .035), gm, [s * ex, ey, z], [1, 1, 1], [0, s * .22, 0])); P(CYL(.03, .03, .14, 10), gm, [0, ey + .03, z + .07], [1, 1, 1], [0, 0, Math.PI / 2]); },
    scarf() { const m = M("#ff4b33", { roughness: .9 }); P(TOR(.9, .1), m, [0, .86, .0], [1.05, .985, 2.1], [Math.PI / 2, 0, 0]); P(roundish(.3, .62, .12), m, [.42, .45, .98], [1, 1, 1], [-.12, .3, .12]); },
    phone() { H(hand); P(roundish(.36, .62, .07), "#14222c", [0, 0, 0], [1, 1, 1], [0, 0, 0], hand); P(roundish(.29, .5, .02), M("#9fd8ff", { emissive: "#4fb6e8", emissiveIntensity: .5 }), [0, 0, .035], [1, 1, 1], [0, 0, 0], hand); hand.rotation.set(-.15, -.2, -.12); },
    book() { H(hand); both((s) => { P(roundish(.4, .56, .06), "#2aa9e0", [s * .19, 0, 0], [1, 1, 1], [0, -s * .35, 0], hand); P(roundish(.34, .49, .06), white, [s * .18, 0, .045], [1, 1, 1], [0, -s * .35, 0], hand); }); hand.position.x = .05; },
    coin() { H(hand); P(CYL(.32, .32, .08, 36), M("#ffc53a", { metalness: .5, roughness: .3 }), [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0], hand); P(TOR(.23, .025), "#c98412", [0, 0, .045], [1, 1, 1], [0, 0, 0], hand); },
    heart() { H(hand); const s = new T.Shape(); s.moveTo(0, -.32); s.bezierCurveTo(-.62, .1, -.32, .5, 0, .2); s.bezierCurveTo(.32, .5, .62, .1, 0, -.32); P(ext(s, .12), "#ff7fa0", [0, .05, 0], [1, 1, 1], [0, 0, 0], hand); },
    star() { H(hand); const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .17 : .37; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } P(ext(s, .1), "#ffc53a", [0, .05, 0], [1, 1, 1], [0, 0, 0], hand); },
    moon() { H(hand); const s = new T.Shape(); s.absarc(0, 0, .36, .5, Math.PI * 2 - .5, false); s.absarc(.2, 0, .24, Math.PI * 2 - .85, .85, true); P(ext(s, .1), "#ffe08a", [0, .05, 0], [1, 1, 1], [0, 0, .4], hand); },
    leaf() { H(hand); const s = new T.Shape(); s.moveTo(0, -.4); s.quadraticCurveTo(.42, 0, 0, .46); s.quadraticCurveTo(-.42, 0, 0, -.4); P(ext(s, .05), "#5fbf5a", [0, .12, 0], [1, 1, 1], [0, 0, -.3], hand); P(CYL(.02, .02, .8, 8), "#3b8a45", [-.02, 0, .05], [1, 1, 1], [0, 0, -.3], hand); },
    cup() { H(hand); P(CYL(.24, .18, .36), white, [0, 0, 0], [1, 1, 1], [0, 0, 0], hand); P(CYL(.21, .21, .02), "#6b3f22", [0, .175, 0], [1, 1, 1], [0, 0, 0], hand); P(TOR(.11, .035), white, [.25, 0, 0], [1, 1, 1], [0, 0, 0], hand); },
    bag() { H(hand); P(roundish(.5, .46, .26), "#ffb81c", [.04, -.08, 0], [1, 1, 1], [0, 0, 0], hand); P(TOR(.15, .03, Math.PI), "#0e2230", [.04, .15, 0], [1, 1, 1], [0, 0, 0], hand); },
    umbrella() { H(hand); const a = new T.SphereGeometry(.8, 32, 12, 0, Math.PI * 2, 0, 1.25); P(CYL(.025, .025, 2.3, 10), "#0e2230", [0, .75, 0], [1, 1, 1], [0, 0, 0], hand); P(a, M("#ff4b33", { side: T.DoubleSide }), [0, 1.2, 0], [1, .7, 1], [0, 0, 0], hand); hand.position.set(.16, -.2, .45); hand.rotation.z = .14; },
    cap() { g.add(top); const m = M("#2aa9e0"); P(new T.SphereGeometry(.56, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, [0, -.16, 0], [1, .85, 1], [0, 0, 0], top); P(CYL(.42, .42, .05), m, [0, -.13, .46], [1, 1, .95], [.14, 0, 0], top); P(S(.06), "#fff6de", [0, .33, 0], [1, 1, 1], [0, 0, 0], top); },
    crown() { g.add(top); const m = M("#ffc53a", { metalness: .55, roughness: .28 }); P(new T.CylinderGeometry(.46, .42, .24, 32, 1, true), m, [0, 0, 0], [1, 1, 1], [0, 0, 0], top).material.side = T.DoubleSide; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + Math.PI / 2; P(CONE(.13, .3, 4), m, [Math.cos(a) * .45, .22, Math.sin(a) * .45], [1, 1, .6], [0, -a + Math.PI / 2, 0], top); P(S(.06), "#ff4b33", [Math.cos(a) * .45, .39, Math.sin(a) * .45], [1, 1, 1], [0, 0, 0], top); } },
    nightcap() { g.add(top); const m = M("#4b8fd6", { roughness: .95 }); P(TOR(.5, .13), white, [0, -.1, 0], [1, 1, 1], [Math.PI / 2, 0, 0], top); const c = [[0, .1, .47], [.1, .32, .36], [.3, .5, .27], [.55, .52, .19], [.76, .36, .12]]; c.forEach(([x, y, r]) => P(S(r), m, [x, y, 0], [1, 1, 1], [0, 0, 0], top)); P(S(.15), white, [.88, .22, .02], [1, 1, 1], [0, 0, 0], top); },
    sprout() { g.add(top); P(CYL(.03, .04, .36, 10), "#3b8a45", [0, .1, 0], [1, 1, 1], [0, 0, 0], top); both((s) => P(S(.2), "#7ccf4e", [s * .19, .32, 0], [1, .4, .6], [0, 0, s * .45], top)); },
    cherry() { g.add(top); P(S(.42), white, [0, -.05, 0], [1.1, .5, 1.1], [0, 0, 0], top); P(S(.2), M("#e5263a", { roughness: .2 }), [0, .24, 0], [1, 1, 1], [0, 0, 0], top); P(CYL(.018, .018, .32, 8), "#3b8a45", [.06, .5, 0], [1, 1, 1], [0, 0, -.35], top); },
  };
  D[prop]?.(); if (hand.parent) hold.rotation.x = -.15;
  let blink = 2;
  g.userData.tick = (dt, t, still) => { blink -= dt; const k = blink < .14 && blink > 0 ? .12 : 1; if (blink <= 0) blink = 1.6 + Math.random() * 3; eyes.forEach((e) => { e.scale.y = k; }); if (still) return; const b = Math.sin(t * 2.6); g.scale.set(1 - b * .012, 1 + b * .018, 1 - b * .012); arms[0].rotation.x = Math.sin(t * 2.6) * .12; arms[1].rotation.x = -.15 + Math.sin(t * 2.6 + 1) * .1; tail.rotation.z = Math.sin(t * 3.2) * .08; };
  g.userData.arms = arms; return g;
}
function roundish(w, h, d) { const r = Math.min(w, h) * .22, s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }

// 알: 지그재그 금을 따라 위아래로 갈라지는 껍데기 두 장
const HH = 3.1, seam = (a) => .56 + .055 * (Math.abs(((a / (Math.PI * 2) * 13) % 1) * 2 - 1) * 2 - 1) + .02 * Math.sin(a * 3);
const prof = (v) => { const y = v * HH, r = 1.32 * Math.sqrt(Math.max(0, 1 - ((v - .43) / (v < .43 ? .43 : .57)) ** 2)); return [r, y]; };
export function egg(spotColor, steps) {
  const g = new T.Group(), N = 156, K = 30;
  const spots = [[.3, .3, .3], [1.5, .72, .24], [2.6, .28, .26], [3.7, .7, .3], [4.9, .34, .28], [5.6, .78, .2], [.7, .8, .18], [2.2, .84, .15], [1.2, .2, .2], [4.2, .16, .22], [5.75, .22, .2], [1.95, .5, .2], [.75, .55, .15]];
  const cv = document.createElement("canvas"); cv.width = 2048; cv.height = 1024; const cx = cv.getContext("2d"); cx.fillStyle = "#fff6de"; cx.fillRect(0, 0, 2048, 1024); cx.fillStyle = spotColor;
  for (const [a, v, r] of spots) { const rx = r / prof(v)[0] / (Math.PI * 2) * 2048; for (const o of [-2048, 0, 2048]) { cx.beginPath(); cx.ellipse(a / (Math.PI * 2) * 2048 + o, (1 - v) * 1024, rx, r / HH * 1024, 0, 0, 7); cx.fill(); } }
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const shell = (up) => { const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = seam(a); for (let j = 0; j <= K; j++) { const k = j / K, v = up ? 1 - (1 - s) * (1 - k) ** 1.6 : s * k ** 1.6, [r, y] = prof(Math.min(1, v)); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(i / N, v); if (i < N && j < K) { const p = i * (K + 1) + j, q = p + K + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); } } }
    const b = new T.BufferGeometry(); b.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); b.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); b.setIndex(idx); b.computeVertexNormals(); const m = new T.Mesh(b, new T.MeshStandardMaterial({ map, roughness: .5, side: T.DoubleSide })); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const bottom = shell(false), top = shell(true), ink = new T.MeshStandardMaterial({ color: "#4a3420", roughness: .9 }), cracks = [];
  // 답할 때마다 금이 한 칸씩 늘어난다. 앞쪽(+z)부터 양옆으로 번진다.
  for (let i = 0; i < steps; i++) { const side = i % 2 ? -1 : 1, n = Math.ceil(steps / 2), k = Math.floor(i / 2), a0 = side * k / n * Math.PI, a1 = side * (k + 1) / n * Math.PI, pts = []; for (let j = 0; j <= 28; j++) { const a = a0 + (a1 - a0) * j / 28, A = (a + Math.PI * 2) % (Math.PI * 2), [r, y] = prof(seam(A)); pts.push(new T.Vector3(Math.sin(a) * (r + .008), y, Math.cos(a) * (r + .008))); }
    const c = new T.Group(); c.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "catmullrom", .05), 90, .022, 6), ink));
    const am = (a0 + a1) / 2, up = i % 3 ? 1 : -1, br = []; for (let j = 0; j <= 4; j++) { const a = am + side * .05 * j + (j % 2 ? .07 : -.05), v = seam((am + Math.PI * 2) % (Math.PI * 2)) + up * j * .05, [r, y] = prof(v); br.push(new T.Vector3(Math.sin(a) * (r + .008), y, Math.cos(a) * (r + .008))); }
    c.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(br, false, "catmullrom", .05), 24, .016, 6), ink)); c.visible = false; g.add(c); cracks.push(c); }
  return { g, top, bottom, cracks, show(n) { cracks.forEach((c, i) => { c.visible = i < n; }); } };
}
