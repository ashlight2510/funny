import * as T from "three";
import { createStage } from "./stage.js";
import { boot } from "./ui.js";
import { ring, unring } from "./ring.js";
import { randInt, rnd, pick, ease, josa, L } from "./util.js";
const TOPIC = L(["과일 이름", "라면 이름", "편의점 간식", "네 글자 음식", "지하철역 이름", "동물 이름", "치킨 메뉴", "나라 이름", "빨간색 물건", "가수 이름", "빵 종류", "ㄱ으로 시작하는 말", "아이스크림 이름", "운동 종목", "겨울에 하는 일", "주머니에 들어가는 물건", "노란색 음식", "회사에서 자주 하는 말", "영화 제목", "바다에 있는 것", "학교에 있는 것", "동그란 물건", "세 글자 동물", "편의점에서 파는 음료", "여름 하면 떠오르는 것", "부엌에 있는 물건"], ["Fruits", "Pizza toppings", "Animals", "Countries", "Things that are red", "Ice cream flavors", "Sports", "Movies", "Things in the sea", "Words that start with B", "Things in a kitchen", "Round things", "Superpowers", "Board games", "Things you do in winter", "Yellow foods", "Things in your pocket", "Musical instruments", "Car brands", "Reasons to be late"]);
boot((st, ui) => {
  st.mesh(new T.CylinderGeometry(3.7, 3.7, .3, 72), "#fff6de", [0, -.15, 0]); st.mesh(new T.CylinderGeometry(3.2, 3.2, .02, 72), "#ffb81c", [0, .01, 0]); st.mesh(new T.TorusGeometry(3.7, .15, 12, 80).rotateX(Math.PI / 2), "#0e2230", [0, -.15, 0]);
  const B = new T.Group(); st.scene.add(B); const skin = st.mat("#1a2c38", { roughness: .22 }); st.mesh(new T.SphereGeometry(.85, 40, 28), skin, [0, .85, 0], B); st.mesh(new T.CylinderGeometry(.26, .3, .28, 24), "#0e2230", [0, 1.72, 0], B);
  for (const s of [-1, 1]) { st.mesh(new T.SphereGeometry(.17, 20, 14), "#fffdf6", [s * .28, 1.02, .73], B); st.mesh(new T.SphereGeometry(.085, 14, 10), "#0e2230", [s * .27, 1.02, .87], B); const br = st.mesh(new T.BoxGeometry(.32, .07, .08), "#ff4b33", [s * .28, 1.27, .74], B); br.rotation.z = s * -.35 * -1; }
  const mouth = st.mesh(new T.TorusGeometry(.14, .035, 8, 20, Math.PI), "#fffdf6", [0, .62, .8], B); const curve = new T.CatmullRomCurve3([[0, 1.8, 0], [.05, 2.05, 0], [.3, 2.25, 0], [.55, 2.15, .05]].map((p) => new T.Vector3(...p))); st.mesh(new T.TubeGeometry(curve, 24, .05, 8), "#c79a5b", [0, 0, 0], B); const spark = st.mesh(new T.IcosahedronGeometry(.15), new T.MeshBasicMaterial({ color: "#ffdf6b" }), [.55, 2.15, .05], B), glow = new T.PointLight("#ff9d2e", 0, 5); glow.position.copy(spark.position); B.add(glow); spark.visible = false;
  let seats = [], cur = 0, on = false, hop = null, beat = 0, gap = .7; const home = (i) => seats.length ? [seats[i].x * 2.15, seats[i].z * 2.15] : [0, 0]; const set = (n = ui.names()) => { unring(st, seats); seats = n.length > 1 ? ring(st, n, 3.75, .4) : []; cur = 0; B.position.set(...(([x, z]) => [x, 0, z])(home(0))); }; set(); ui.onNames(() => { if (!ui.busy) { set(); ui.clear(); } });
  const flash = document.createElement("div"); flash.className = "flash"; ui.host.append(flash); const passB = ui.$("#pass"); const who = () => ui.hint(seats.length ? L(`지금은 ${seats[cur].name} 차례`, `${seats[cur].name}'s turn`) : L("말했으면 옆 사람에게 넘기세요", "Say a word, then pass it on"));
  async function pass() { if (!on || hop || !seats.length) { if (on && !seats.length) { ui.sound.pop(); st.tween(.25, (k, t) => { B.position.y = Math.sin(t * Math.PI) * .7; }, ease.line); } return; } const a = home(cur); cur = (cur + 1) % seats.length; const b = home(cur); who(); ui.sound.pop(); hop = st.tween(.28, (k, t) => { B.position.set(a[0] + (b[0] - a[0]) * t, Math.sin(t * Math.PI) * 1.1, a[1] + (b[1] - a[1]) * t); }, ease.line); await hop; hop = null; }
  passB.addEventListener("click", pass); st.renderer.domElement.addEventListener("click", pass);
  st.onTick((dt, t) => { if (!on) return; beat -= dt; if (beat <= 0) { gap = rnd(.28, .75); beat = gap; ui.sound.tick(rnd(.5, .7)); } const s = 1 + Math.max(0, beat / gap - .6) * .28; B.scale.set(s, 2 - s, s); spark.scale.setScalar(rnd(.6, 1.5)); spark.rotation.y += dt * 9; glow.intensity = rnd(8, 18); });
  ui.onGo(async () => {
    const all = ui.names(), last = ui.opt("mode") === "last" && all.length > 2; let alive = [...all]; set(alive); ui.lock(true, L("폭탄이 돌고 있어요", "The bomb is moving"));
    while (true) {
      const sec = await round(); if (!seats.length) { ui.result(L("펑! 들고 있던 사람 당첨", "Boom! Whoever held it is out"), sec, { mood: "lose" }); break; }
      const out = seats[cur].name; if (!last) { ui.result(L(josa(out, "이", "가") + " 터졌다!", `${out} went boom!`), sec, { mood: "lose" }); break; }
      alive.splice(cur, 1); if (alive.length === 1) { ui.result(alive[0], L(`마지막까지 살아남았어요. ${all.length}명 중 1등!`, `Last one standing out of ${all.length}!`), { log: "big" }); st.burst(); break; }
      ui.result(L(`${out} 탈락`, `${out} is out`), L(`${alive.length}명 남았어요. 곧 새 폭탄이 나와요`, `${alive.length} left. Next bomb coming up`), { log: false, mood: "lose" }); await st.wait(2.4); set(alive);
    }
    ui.lock(false, L("새 폭탄 돌리기", "New bomb")); ui.go.focus({ preventScroll: true });
  });
  async function round() {
    ui.clear(); if (B.visible === false) { B.visible = true; B.scale.setScalar(.01); await st.tween(.35, (k) => B.scale.setScalar(k), ease.back); }
    const [lo, hi] = { short: [6, 16], mid: [14, 34], long: [28, 60] }[ui.opt("time")], fuse = lo * 1000 + randInt((hi - lo) * 1000); if (seats.length) { cur = randInt(seats.length); const h = home(cur); B.position.set(h[0], 0, h[1]); } const topic = pick(TOPIC); ui.$("#topic").textContent = `${L("주제", "Topic")}: ${topic}`; who(); on = true; spark.visible = true; passB.hidden = false; ui.go.hidden = true; passB.focus({ preventScroll: true });
    let left = fuse / 1000; await new Promise((ok) => { const off = st.onTick((dt) => { left -= dt; if (left <= 0 && !hop) { off(); ok(); } }); }); on = false; spark.visible = false; glow.intensity = 0; ui.sound.boom(); st.shake(.7); flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on"); const p = B.position; st.burst([p.x, 1, p.z], 130, ["#ff4b33", "#ffb81c", "#1a2c38", "#fffdf6"]); B.visible = false; passB.hidden = true; ui.go.hidden = false; ui.hint(""); await st.wait(.45);
    return L(`${(fuse / 1000).toFixed(1)}초 만에 터졌어요`, `It took ${(fuse / 1000).toFixed(1)} seconds`);
  }
}, { bg: "#e5452f", cam: [0, 8.2, 8.4], look: [0, .5, .3], floor: -.3, wide: 9.2 }, createStage);
