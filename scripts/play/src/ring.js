import { label } from "./stage.js";
import { TOY } from "./util.js";
// 사람들을 원탁에 둘러앉힌다. 0번이 화면 앞쪽, 시계 방향.
export function ring(st, names, R, y = .5) {
  return names.map((name, i) => { const a = i / names.length * Math.PI * 2, l = label(name, { bg: TOY[i % 5], h: names.length > 9 ? .55 : .72 }); l.position.set(-Math.sin(a) * R, y, Math.cos(a) * R); st.scene.add(l); return { name, a, l, x: -Math.sin(a), z: Math.cos(a) }; });
}
export const unring = (st, seats) => seats.forEach((s) => { st.scene.remove(s.l); s.l.material.map.dispose(); s.l.material.dispose(); });
