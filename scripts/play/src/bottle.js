import * as T from "three";
import { createStage } from "./stage.js";
import { boot } from "./ui.js";
import { ring, unring } from "./ring.js";
import { randInt, rnd, pick, josa } from "./util.js";
const Q = { 진실: ["가장 최근에 한 하얀 거짓말은?", "휴대폰 사진첩 첫 번째 사진 설명하기", "요즘 제일 부러운 사람은?", "이 자리에서 첫인상과 가장 다른 사람은?", "올해 가장 창피했던 순간은?", "마지막으로 운 이유는?", "몰래 좋아했던 노래는?", "지금 통장을 보면 드는 생각은?", "아무도 모르는 특기는?", "다시 돌아간다면 바꾸고 싶은 하루는?"], 도전: ["왼쪽 사람 10초 동안 칭찬하기", "좋아하는 노래 한 소절 부르기", "성대모사 하나 하기", "눈 감고 한 발로 10초 서기", "다음 차례까지 존댓말만 쓰기", "아무 물건이나 들고 30초 광고하기", "가장 자신 있는 춤 5초 추기", "오른쪽 사람과 손 씨름 한 판", "셀카를 가장 웃기게 찍어 보여주기", "삼행시 짓기: 옆 사람 이름으로"] };
boot((st, ui) => {
  st.mesh(new T.CylinderGeometry(3.6, 3.6, .3, 72), "#b8672e", [0, -.15, 0]); st.mesh(new T.TorusGeometry(3.6, .15, 12, 80).rotateX(Math.PI / 2), "#0e2230", [0, -.15, 0]); for (const [r, c] of [[2.7, "#c97a3d"], [1.7, "#b8672e"], [.8, "#c97a3d"]]) st.mesh(new T.CylinderGeometry(r, r, .02, 72), c, [0, .012 * (4 - r), 0]);
  const pts = [[0, -1.7], [.5, -1.7], [.56, -1.6], [.56, .15], [.5, .45], [.24, .95], [.2, 1.55], [.25, 1.58], [.25, 1.72], [.17, 1.72]].map(([x, y]) => new T.Vector2(x, y)), B = new T.Group(); B.position.y = .62; st.scene.add(B); const inner = new T.Group(); inner.rotation.x = Math.PI / 2; B.add(inner);
  st.mesh(new T.LatheGeometry(pts, 48), st.mat("#0fa37f", { roughness: .08, metalness: .15, side: T.DoubleSide }), [0, 0, 0], inner); st.mesh(new T.CylinderGeometry(.575, .575, .95, 48, 1, true), "#fff6de", [0, -.7, 0], inner); st.mesh(new T.CylinderGeometry(.58, .58, .22, 48, 1, true), "#ff4b33", [0, -.7, 0], inner); st.mesh(new T.CylinderGeometry(.27, .27, .16, 24), "#ffb81c", [0, 1.75, 0], inner);
  let seats = [], ang = 0; const set = () => { unring(st, seats); seats = ring(st, ui.names(), 3.55); }; set(); ui.onNames(() => { if (!ui.busy) { set(); ui.clear(); } });
  ui.onGo(async () => {
    const n = seats.length; if (n < 2) { ui.result("이름이 2개 이상 필요해요", "아래 목록에 한 줄에 하나씩 적어 주세요", { log: false, mood: null }); return; }
    ui.lock(true, "빙글빙글"); ui.clear(); ui.sound.whoosh(); const w = randInt(n), tau = Math.PI * 2, end = -(seats[w].a + rnd(-.3, .3) * tau / n), from = ang % tau; let to = end + tau * (5 + randInt(3)); let tick = 0;
    await st.tween(rnd(4, 5), (k) => { ang = from + (to - from) * k; B.rotation.y = ang; const s = Math.floor(ang / tau * n); if (s !== tick) { tick = s; ui.sound.tick(.7); } }, (t) => 1 - (1 - t) ** 3.4);
    const s = seats[w], b = s.l.scale.clone(); st.tween(.5, (k, t) => s.l.scale.copy(b).multiplyScalar(1 + Math.sin(t * Math.PI) * .45)); const m = ui.opt("mission"), kind = m === "섞기" ? pick(["진실", "도전"]) : m; ui.result(josa(s.name, "이", "가") + " 걸렸다!", m === "없음" ? "모두 박수!" : `${kind}: ${pick(Q[kind])}`); st.burst([s.x * 3, 1, s.z * 3], 60); ui.lock(false, "다시 돌리기");
  });
}, { bg: "#0e2f40", cam: [0, 9.5, 7.2], look: [0, 0, .3], floor: -.3, wide: 9 }, createStage);
