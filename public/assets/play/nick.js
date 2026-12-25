// 영어 닉네임 생성기. 찜한 이름은 이 기기에만 남는다
const $ = (s) => document.querySelector(s), W = JSON.parse($("#words").textContent), KEY = "ff-en-nick", list = $("#list"), toast = $("#toast");
let keep = []; try { const k = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(k)) keep = k.filter((x) => typeof x === "string").slice(0, 60); } catch {}
const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }, pick = (a) => a[rand(a.length)];
const say = (t) => { toast.textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { toast.textContent = ""; }, 2500); };
const copy = async (t) => { try { await navigator.clipboard.writeText(t); say(`Copied ${t}`); } catch { say(`Could not copy. The name is ${t}`); } };
function one() {
  const style = $("input[name=style]:checked").value, [A, B] = W[style === "Mix" ? pick(Object.keys(W)) : style], own = $("#word").value.replace(/[^\p{L}\p{N}]/gu, ""), num = $("#num").checked ? String(rand(90) + 10) : "";
  const mine = own && own[0].toUpperCase() + own.slice(1); return (mine ? (rand(2) ? pick(A) + mine : mine + pick(B)) : pick(A) + pick(B)) + num;
}
function row(n) {
  const li = document.createElement("li"), b = Object.assign(document.createElement("button"), { type: "button", textContent: n, className: "nm" }), s = Object.assign(document.createElement("button"), { type: "button", className: "st" });
  const paint = () => { const on = keep.includes(n); s.textContent = on ? "★" : "☆"; s.setAttribute("aria-pressed", on); s.setAttribute("aria-label", `Keep ${n}`); }; paint();
  b.addEventListener("click", () => copy(n)); s.addEventListener("click", () => { keep = keep.includes(n) ? keep.filter((x) => x !== n) : [n, ...keep].slice(0, 60); try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch {} paint(); paintKeep(); }); li.append(b, s); return li;
}
function paintKeep() { $("#keepbox").hidden = !keep.length; $("#keep").replaceChildren(...keep.map(row)); }
function make() {
  const max = +$("#max").value, set = new Set(); for (let i = 0; i < 4000 && set.size < 12; i++) { const n = one(); if (n.length <= max) set.add(n); }
  if (set.size) list.replaceChildren(...[...set].map(row)); else list.replaceChildren(Object.assign(document.createElement("li"), { className: "none", textContent: "No name fits. Try a longer limit or a shorter word." }));
}
$("#go").addEventListener("click", make); document.querySelectorAll("input[name=style],#num").forEach((e) => e.addEventListener("change", make)); $("#word").addEventListener("input", make); $("#max").addEventListener("input", (e) => { $("#maxv").textContent = e.target.value; make(); });
make(); paintKeep();
