import * as T from "three";
import { createStage, canvasTex, fitText, FONT } from "./stage.js";
import { boot } from "./ui.js";
import { pick, rnd, ease, shuffle } from "./util.js";
const SAY = ["미뤄 둔 연락이 좋은 소식이 되어 돌아와요", "오늘 고른 점심이 이번 주 최고의 선택이에요", "서두르지 않아도 이미 가고 있어요", "작은 정리가 큰 행운의 자리를 만들어요", "뜻밖의 사람이 답을 알고 있어요", "오늘의 실수는 내일의 농담이 돼요", "지갑보다 마음이 먼저 두둑해질 날이에요", "한 번 더 물어보면 길이 열려요", "잠깐 쉬면 잃어버린 것이 보여요", "당신의 농담이 누군가의 하루를 구해요", "망설이던 그 일, 절반은 이미 해냈어요", "가까운 곳에 찾던 것이 있어요", "오늘은 거절도 좋은 대답이에요", "새 신발을 신은 것처럼 걸어 보세요", "기다리던 답은 짧고 반가울 거예요", "혼자 먹는 간식이 가장 맛있는 날이에요", "계획에 없던 일이 제일 재미있어요", "먼저 웃는 쪽이 이겨요", "오래된 물건에서 반가운 기억을 찾아요", "지금 떠오른 그 사람에게 안부를 물어보세요", "작게 시작한 일이 오래갑니다", "좋은 일은 알림 없이 와요", "비워 둔 저녁에 행운이 앉아요", "칭찬을 들으면 그냥 고맙다고 하세요", "버스가 당신을 기다려 주는 날이에요", "고민의 절반은 자고 나면 사라져요", "끝까지 읽은 한 문장이 힘이 돼요", "오늘 산 것보다 안 산 것이 기특해요", "실력은 이미 충분하고 타이밍이 오는 중이에요", "당신 편은 생각보다 많아요"];
boot((st, ui) => {
  // 원판을 반으로 접고 가운데를 구부려 포춘쿠키 모양을 만든다
  const make = (side) => {
    const N = 28, M = 56, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = side * i / N * .995, h = Math.sqrt(1 - x * x), v = j / M * 2 - 1, yy = v * h, a = Math.abs(yy), puff = Math.sign(yy) * .58 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, a / (h + .02)))), .75) * h * (1 - .25 * Math.abs(x)); const jag = i === 0 ? side * .03 * Math.sin(j * 2.1) : 0, th = (x + jag) * 1.75, R = .42 + a * 1.25; pos.push(R * Math.sin(th) * 1.5, R * Math.cos(th) * 1.5 - .9, puff * 1.35); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; side > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const m = st.mat("#eba84b", { side: T.DoubleSide, roughness: .5 }), C = new T.Group(), L = new T.Group(), R = new T.Group(); C.add(L, R); st.scene.add(C); st.mesh(make(-1), m, [0, 0, 0], L); st.mesh(make(1), m, [0, 0, 0], R);
  const plate = st.mesh(new T.LatheGeometry([[0, 0], [1.8, 0], [2.6, .22], [3.1, .5], [3.15, .56], [2.6, .36], [1.7, .12], [0, .1]].map(([x, y]) => new T.Vector2(x, y)), 72), "#fffdf6", [0, 0, 0]); st.mesh(new T.TorusGeometry(2.95, .05, 8, 80).rotateX(Math.PI / 2), "#ff4b33", [0, .5, 0]);
  const paper = new T.Mesh(new T.PlaneGeometry(4.6, 1.5, 24, 1), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9 })); paper.castShadow = true; paper.visible = false; st.scene.add(paper); let crumbs = [], open = false, id = 0;
  const reset = () => { open = false; L.position.set(0, 0, 0); R.position.set(0, 0, 0); L.rotation.set(0, 0, 0); R.rotation.set(0, 0, 0); L.visible = R.visible = true; paper.visible = false; crumbs.forEach((c) => st.scene.remove(c.m)); crumbs = []; };
  st.onTick((dt, t) => { if (!open) { C.position.y = 1.55 + Math.sin(t * 1.8) * .06; C.rotation.y = Math.sin(t * .7) * .25; } for (const c of crumbs) { c.v.y -= 14 * dt; c.m.position.addScaledVector(c.v, dt); if (c.m.position.y < .2) { c.m.position.y = .2; c.v.set(c.v.x * .5, -c.v.y * .25, c.v.z * .5); } c.m.rotation.x += c.v.x * dt * 2; } });
  C.position.y = 1.55;
  ui.book("모은 쪽지", SAY);
  ui.onGo(async () => {
    ui.lock(true, "바삭"); ui.clear(); const mine = ++id; if (open) { reset(); C.scale.setScalar(.01); C.position.y = 1.55; await st.tween(.45, (k) => C.scale.setScalar(k), ease.back); }
    const r0 = C.rotation.y; open = true; await st.tween(.5, (k, t) => { C.rotation.y = r0 * (1 - k); C.rotation.z = Math.sin(t * 50) * .05; }, ease.line); C.rotation.z = 0; ui.sound.crack(); st.shake(.12);
    const say = pick(SAY), nums = shuffle([...Array(45)].map((_, i) => i + 1)).slice(0, 3).sort((a, b) => a - b); paper.material.map?.dispose(); paper.material.map = canvasTex(1024, 334, (g, w, h) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4b33"; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#0e2230"; const ws = say.split(" "); let cut = 1, best = 99; for (let i = 1; i < ws.length; i++) { const d = Math.abs(ws.slice(0, i).join(" ").length - ws.slice(i).join(" ").length); if (d < best) { best = d; cut = i; } } [ws.slice(0, cut), ws.slice(cut)].forEach((l, i) => g.fillText(fitText(g, l.join(" "), 920, 88, 50), w / 2, 78 + i * 100)); g.font = `46px ${FONT}`; g.fillStyle = "#d93622"; g.fillText(`행운의 숫자 ${nums.join(" · ")}`, w / 2, 282); }); paper.material.needsUpdate = true;
    for (let i = 0; i < 26; i++) { const c = st.mesh(new T.TetrahedronGeometry(rnd(.04, .11)), m, [rnd(-.2, .2), 1.7, rnd(-.3, .5)]); crumbs.push({ m: c, v: new T.Vector3(rnd(-3, 3), rnd(1, 5), rnd(-1, 3)) }); }
    paper.visible = true; const p = paper.geometry.attributes.position; const y0 = C.position.y;
    await Promise.all([st.tween(.9, (k) => { L.position.set(-1.7 * k, -.75 * k * k, 0); L.rotation.z = .9 * k; R.position.set(1.7 * k, -.75 * k * k, 0); R.rotation.z = -.9 * k; }), st.tween(1.3, (k) => { paper.position.set(0, y0 + 1.6 * k, 1.9 * k); paper.scale.set(.2 + .8 * k, .5 + .5 * k, 1); paper.rotation.x = -.22 * k; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2) * (.5 * (1 - k) + .05)); p.needsUpdate = true; paper.geometry.computeVertexNormals(); })]);
    ui.result(say, `행운의 숫자 ${nums.join(", ")}`, { log: "big", mood: "ding" }); ui.hint(ui.collect([SAY.indexOf(say)]) ? "처음 보는 쪽지예요. 아래 모음에 붙였어요." : "전에도 만난 쪽지예요."); if (mine === id) ui.lock(false, "하나 더 깨기");
  });
}, { bg: "#16a583", cam: [0, 4.2, 8.6], look: [0, 1.7, 0], wide: 6.4 }, createStage);
