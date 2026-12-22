// 냉장고 구조대 (냉장고 파먹기). node scripts/apps/fridge.mjs
import { page, write, ver, AD, nextList, faqList } from "../kit/shell.mjs";
// 재료 이름은 옛 앱의 fridge.ingredients 와 같게 유지한다
const SHELF = [
  ["밥과 면", [["밥", "🍚"], ["빵", "🍞"], ["면", "🍜", "국수"], ["라면", "🍥"], ["파스타면", "🍝"], ["냉동만두", "🥟"], ["오트", "🥣"]]],
  ["든든한 것", [["달걀", "🥚"], ["두부", "⬜"], ["돼지고기", "🥩"], ["닭가슴살", "🍗"], ["햄", "🥫"], ["베이컨", "🥓"], ["참치캔", "🐟"], ["어묵", "🍢"], ["치즈", "🧀"]]],
  ["채소 칸", [["김치", "🌶️"], ["양파", "🧅"], ["대파", "🌱"], ["감자", "🥔"], ["콩나물", "🌾"], ["양배추", "🥬"], ["버섯", "🍄"], ["애호박", "🥒"], ["당근", "🥕"], ["토마토", "🍅"], ["오이", "🥒"], ["파프리카", "🫑"], ["브로콜리", "🥦"], ["샐러드채소", "🥗", "샐러드"]]],
  ["문 쪽", [["된장", "🟤"], ["요거트", "🥛"], ["과일", "🍎"], ["견과", "🥜"]]],
];
// n 이름(옛 즐겨찾기와 같은 이름 유지), e, t 분, q 꼭 필요한 것, o 있으면 좋은 것, a 집에 있다고 보는 양념, s 순서(2인분 또는 1인분 표시)
const R = [
  ["달걀볶음밥", "🍳", 10, "밥,달걀", "대파,햄,당근,양파", "식용유, 간장, 소금", ["대파와 채소를 잘게 썰어 기름에 2분 볶아요.", "달걀을 풀어 넣고 저어 가며 익혀요.", "밥 한 공기를 넣고 센 불에서 3분 볶아요.", "간장 1작은술을 팬 가장자리에 두르고 소금으로 맞춰요."]],
  ["김치볶음밥", "🍚", 12, "밥,김치", "달걀,햄,참치캔,돼지고기,대파,치즈", "식용유, 설탕, 참기름", ["잘게 썬 김치에 설탕 반 작은술을 넣고 기름에 4분 볶아요. 고기를 쓰면 고기부터 속까지 익혀요.", "밥을 넣고 눌러 가며 3분 볶아요.", "김치 국물 1큰술로 색을 내고 참기름을 둘러요.", "달걀이 있으면 부쳐서 올려요."]],
  ["참치마요덮밥", "🐟", 8, "밥,참치캔", "달걀,양파,오이", "마요네즈, 간장", ["참치는 기름을 꾹 짜요.", "마요네즈 2큰술, 간장 1작은술과 섞어요.", "달걀이 있으면 볶아서 밥 위에 깔아요.", "참치를 올리고 간장을 조금 둘러요."]],
  ["간장계란밥", "🥚", 5, "밥,달걀", "", "식용유, 간장, 참기름", ["기름 두른 팬에 달걀을 부쳐요. 노른자까지 익히면 더 안전해요.", "뜨거운 밥 위에 올려요.", "간장 1큰술, 참기름 1작은술을 두르고 비벼요."]],
  ["콩나물밥", "🌾", 25, "밥,콩나물", "돼지고기,대파", "간장, 고춧가루, 참기름", ["콩나물 한 봉지를 씻어 물 반 컵과 냄비에 넣고 뚜껑을 덮어 5분 익혀요.", "고기를 쓰면 따로 팬에서 붉은 기가 없을 때까지 볶아요.", "뜨거운 밥에 콩나물과 고기를 올려요.", "간장 2큰술, 고춧가루 1작은술, 다진 대파, 참기름을 섞어 끼얹어요."]],
  ["야채볶음밥", "🥕", 15, "밥,양파", "당근,애호박,파프리카,버섯,달걀,양배추,브로콜리", "식용유, 소금, 후추", ["단단한 채소부터 잘게 썰어 기름에 3분 볶아요.", "나머지 채소를 넣고 2분 더 볶아요.", "밥을 넣고 3분 볶아 소금과 후추로 맞춰요."]],
  ["햄볶음밥", "🥫", 10, "밥,햄", "대파,달걀,양파,당근", "식용유, 간장", ["햄을 작게 썰어 기름에 노릇하게 2분 볶아요.", "채소를 넣고 2분 볶아요.", "밥과 간장 1작은술을 넣고 3분 볶아요."]],
  ["김치찌개(초간단)", "🍲", 25, "김치", "돼지고기,참치캔,두부,양파,대파", "식용유, 고춧가루, 설탕", ["김치 1컵 반을 썰어 기름에 5분 볶아요. 돼지고기는 이때 같이 넣어요.", "물 500ml와 고춧가루 1큰술을 넣고 센 불에서 끓여요.", "중불로 줄여 12분 끓여요.", "두부와 대파를 넣고 3분 더 끓여요. 시면 설탕을 조금 넣어요."]],
  ["된장찌개", "🥘", 20, "된장", "두부,애호박,양파,감자,버섯,대파", "다진 마늘, 고춧가루", ["물 500ml에 된장 2큰술을 풀고 끓여요.", "감자와 양파를 먼저 넣고 6분 끓여요.", "애호박과 버섯을 넣고 4분 끓여요.", "두부, 대파, 마늘 1작은술을 넣고 3분 더 끓여요. 넣을 건더기가 하나는 있어야 맛이 나요."], 1],
  ["콩나물국(간단)", "🥣", 12, "콩나물", "대파,김치", "다진 마늘, 국간장, 소금", ["물 800ml에 콩나물을 넣고 뚜껑을 연 채로 끓여요.", "끓고 나서 5분 더 끓여요.", "마늘 1작은술과 국간장 1작은술을 넣고 소금으로 맞춰요.", "대파를 넣고 1분 뒤 불을 꺼요."]],
  ["김치두부국", "🍜", 15, "김치,두부", "콩나물,대파", "국간장, 고춧가루", ["물 700ml에 썬 김치 1컵을 넣고 8분 끓여요.", "두부를 넣고 4분 더 끓여요.", "국간장으로 간하고 대파를 넣어요."]],
  ["어묵탕", "🍢", 15, "어묵", "대파,양파,콩나물", "국간장, 다진 마늘, 후추", ["물 700ml에 양파와 국간장 1큰술, 마늘 1작은술을 넣고 5분 끓여요.", "어묵을 한입 크기로 썰어 넣고 5분 끓여요.", "대파와 후추를 넣어요."]],
  ["어묵볶음", "🍢", 10, "어묵", "양파,당근,파프리카,대파", "식용유, 간장, 올리고당", ["어묵과 채소를 길게 썰어요.", "기름에 채소를 2분 볶고 어묵을 넣어 3분 볶아요.", "간장 1큰술 반, 올리고당 1큰술을 넣고 1분 졸여요."]],
  ["만두국", "🥟", 12, "냉동만두", "달걀,대파,애호박", "국간장, 소금, 다진 마늘", ["물 800ml에 국간장 1큰술과 마늘 1작은술을 넣고 끓여요.", "냉동 만두를 넣고 떠오른 뒤 4분, 포장에 적힌 시간만큼 익혀요.", "푼 달걀을 둘러 넣고 1분 더 끓여 다 익혀요.", "소금으로 맞추고 대파를 넣어요."]],
  ["두부부침(간장소스)", "🟨", 12, "두부", "대파,달걀", "식용유, 간장, 고춧가루", ["두부를 1cm 두께로 썰어 키친타월로 물기를 닦아요.", "기름 두른 중불 팬에서 한 면에 4분씩 구워요.", "간장 2큰술, 고춧가루 1작은술, 다진 대파를 섞어 끼얹어요."]],
  ["두부김치", "🥘", 15, "두부,김치", "돼지고기,대파", "식용유, 설탕, 참기름", ["두부를 끓는 물에 3분 데쳐요.", "돼지고기가 있으면 먼저 속까지 볶고 김치와 설탕을 넣어 6분 볶아요.", "참기름을 두르고 두부 옆에 담아요."]],
  ["토마토달걀볶음", "🍅", 10, "달걀,토마토", "대파,양파", "식용유, 소금, 설탕", ["달걀 3개를 풀어 기름에 크게 저어 익히고 덜어 둬요.", "토마토를 썰어 3분 볶고 설탕 1작은술, 소금을 넣어요.", "달걀을 다시 넣고 달걀물이 남지 않게 1분 섞어요."]],
  ["야채계란말이", "🍳", 12, "달걀", "대파,당근,양파,애호박", "식용유, 소금", ["달걀 4개에 잘게 썬 채소와 소금을 넣어 풀어요.", "약한 불 팬에 3분의 1을 붓고 거의 익으면 말아요.", "두 번 더 부어 이어 말고 1분 더 굴려 속까지 익혀요."]],
  ["계란찜(전자레인지)", "🥚", 8, "달걀", "대파,당근,치즈", "소금", ["큰 그릇에 달걀 2개, 물 100ml, 소금 한 꼬집을 넣고 잘 풀어요.", "랩을 덮고 구멍을 몇 개 뚫어요.", "전자레인지 700W에서 2분 30초 돌려요.", "흐르는 달걀물이 남으면 30초씩 더 돌려요. 꺼낼 때 뜨거운 김을 조심하세요."]],
  ["감자채전", "🥔", 20, "감자", "양파", "식용유, 소금, 부침가루", ["감자 2개를 가늘게 채 썰어 소금을 뿌리고 5분 둬요.", "물을 따라 내고 부침가루 2큰술을 섞어요.", "기름 두른 팬에 얇게 펴 앞면 5분, 뒷면 4분 구워요."]],
  ["감자버터구이", "🧈", 20, "감자", "치즈,브로콜리", "버터, 소금, 후추", ["감자를 2cm로 썰어 물과 함께 전자레인지에서 5분 익혀요. 젓가락이 들어가면 돼요.", "버터 1큰술을 녹인 팬에서 6분 노릇하게 굴려요.", "소금과 후추를 뿌리고 치즈가 있으면 녹여요. 싹이 나거나 초록색이 된 감자는 쓰지 마세요."]],
  ["햄감자볶음", "🥔", 15, "햄,감자", "양파,당근,파프리카", "식용유, 소금", ["감자를 채 썰어 물에 한 번 헹구고 물기를 빼요.", "기름에 감자를 6분 볶아요.", "햄과 양파를 넣고 3분 더 볶아 소금으로 맞춰요."]],
  ["양배추볶음", "🥬", 10, "양배추", "달걀,베이컨,햄,당근", "식용유, 간장, 후추", ["양배추를 굵게 채 썰어요.", "베이컨이나 햄이 있으면 먼저 3분 볶아요.", "양배추를 넣고 센 불에서 3분 볶고 간장 1큰술을 둘러요.", "달걀이 있으면 한쪽에서 익혀 섞어요."]],
  ["닭가슴살야채볶음", "🍗", 20, "닭가슴살", "양파,파프리카,브로콜리,버섯,양배추,당근", "식용유, 간장, 올리고당, 다진 마늘", ["포장된 생닭은 씻지 않고 바로 한입 크기로 썰어요. 쓴 칼과 도마는 세제로 씻어요.", "중불 팬에서 닭을 7분, 가장 두꺼운 조각을 갈라 분홍색이 없을 때까지 익혀요.", "채소를 넣고 3분 볶아요.", "간장 2큰술, 올리고당 1큰술, 마늘 1작은술을 넣고 1분 졸여요."]],
  ["고추장돼지볶음(간단)", "🥩", 25, "돼지고기", "양파,대파,양배추,당근", "고추장, 고춧가루, 간장, 설탕, 다진 마늘", ["얇은 돼지고기 300g에 고추장 2큰술, 고춧가루, 간장, 설탕, 마늘 1큰술씩을 섞어 10분 재워요.", "중불 팬에서 8분, 붉은 고기색이 없어질 때까지 볶아요.", "채소를 넣고 센 불에서 3분 더 볶아요."]],
  ["베이컨에그", "🥓", 8, "베이컨,달걀", "빵,토마토,샐러드채소", "후추", ["베이컨을 중불에서 앞뒤로 4분 구워요.", "나온 기름에 달걀을 깨 넣고 뚜껑을 덮어 3분 익혀요.", "후추를 뿌리고 빵과 함께 먹어요."]],
  ["치즈토스트(초간단)", "🧀", 6, "빵,치즈", "햄,토마토,달걀", "버터", ["빵 사이에 치즈와 햄을 넣어요.", "버터를 녹인 약한 불 팬에서 한 면에 2분씩, 치즈가 녹을 때까지 구워요."]],
  ["달걀샌드위치", "🥪", 15, "빵,달걀", "오이,양배추,치즈", "마요네즈, 소금, 후추", ["달걀 3개를 끓는 물에서 11분 완전히 삶아 찬물에 식혀요.", "으깨서 마요네즈 2큰술, 소금, 후추와 섞어요.", "빵에 펴 바르고 채소를 얹어요. 바로 안 먹으면 냉장고에 넣어요."]],
  ["파스타 알리오올리오(초간단)", "🍝", 18, "파스타면", "베이컨,버섯,브로콜리,양배추", "올리브유, 마늘, 소금, 마른 고추", ["소금 넣은 물에 면을 포장 시간보다 1분 짧게 삶아요.", "올리브유 4큰술에 편 마늘 6쪽을 약한 불에서 4분 익혀요. 베이컨은 이때 같이 구워요.", "면과 면수 반 컵을 넣고 1분 세게 저어 섞어요."]],
  ["토마토파스타", "🍅", 25, "파스타면,토마토", "양파,베이컨,버섯,치즈", "올리브유, 다진 마늘, 소금, 설탕", ["양파와 마늘을 올리브유에 3분 볶아요.", "썬 토마토 3개, 소금, 설탕 1작은술을 넣고 10분 졸여요.", "삶은 면과 면수 2큰술을 넣고 1분 볶아요."]],
  ["비빔국수(간단)", "🍜", 12, "면", "오이,김치,달걀,양배추", "고추장, 식초, 설탕, 간장, 참기름", ["소면을 끓는 물에 3분 삶아 찬물에 비벼 헹궈요.", "고추장 2큰술, 식초 2큰술, 설탕 1큰술, 간장 1큰술, 참기름을 섞어요.", "면과 양념을 비비고 채소를 올려요."]],
  ["달걀국수", "🍜", 15, "면,달걀", "대파,애호박,당근", "국간장, 다진 마늘, 소금", ["물 800ml에 국간장 1큰술, 마늘 1작은술, 채소를 넣고 5분 끓여요.", "소면은 따로 3분 삶아 헹궈요.", "국물에 푼 달걀을 둘러 넣고 1분 끓여 익혀요.", "면에 부어 먹어요."]],
  ["야채라면(업그레이드)", "🍥", 8, "라면", "양배추,콩나물,대파,달걀,버섯,양파", "", ["물에 단단한 채소를 먼저 넣고 끓여요.", "면과 스프를 넣어요. 스프는 3분의 2만 넣어도 간이 맞아요.", "봉지에 적힌 시간만큼 끓이고 달걀을 넣었으면 익을 때까지 둬요."]],
  ["샐러드+단백질 토핑", "🥗", 12, "샐러드채소", "닭가슴살,달걀,토마토,오이,견과,치즈,참치캔", "올리브유, 식초, 소금", ["채소를 흐르는 물에 씻어 물기를 빼요.", "닭가슴살은 갈랐을 때 분홍색이 없게, 달걀은 11분 삶아 준비해요.", "올리브유 2큰술, 식초 1큰술, 소금 한 꼬집을 섞어 뿌려요."]],
  ["오트/요거트볼", "🥣", 5, "요거트", "오트,과일,견과", "꿀", ["그릇에 요거트를 담아요.", "오트와 썬 과일, 견과를 올려요.", "단맛이 필요하면 꿀을 조금 둘러요. 꿀은 돌 전 아기에게 주지 마세요."]],
  ["오이무침", "🥒", 8, "오이", "양파,대파", "소금, 고춧가루, 식초, 설탕, 참기름", ["오이를 썰어 소금 반 작은술에 5분 절이고 물기를 짜요.", "고춧가루 1큰술, 식초 1큰술, 설탕 1작은술, 참기름과 버무려요."]],
  ["버섯볶음", "🍄", 8, "버섯", "양파,대파,파프리카", "식용유, 간장, 다진 마늘", ["버섯을 썰어 센 불에서 3분 그대로 구워요.", "채소와 마늘 1작은술을 넣고 2분 볶아요.", "간장 1큰술을 두르고 불을 꺼요."]],
  ["애호박볶음", "🥒", 10, "애호박", "양파,당근", "식용유, 다진 마늘, 소금", ["애호박을 반달로 썰어요.", "기름에 마늘 1작은술과 함께 4분 볶아요.", "물 2큰술과 소금을 넣고 뚜껑을 덮어 2분 익혀요."]],
].map(([n, e, t, q, o, a, s, any]) => ({ n, e, t, q: q.split(","), o: o ? o.split(",") : [], a, s, any: !!any }));
const app = () => {
  const keep = (e) => { e.style.minHeight = Math.max(e._w === innerWidth ? parseFloat(e.style.minHeight) || 0 : 0, e.offsetHeight) + "px"; e._w = innerWidth; };
  const ALL = SHELF.flatMap((s) => s[1].map((x) => x[0])), nice = (k) => SHELF.flatMap((s) => s[1]).find((x) => x[0] === k)?.[2] || k, arr = (v) => Array.isArray(v) ? v : [];
  const link = new URLSearchParams(location.search).get("i"), friend = link != null; let sent = [];
  if (friend) sent = link.split("-").map((x) => { const u = x.endsWith("u"); return [ALL[parseInt(x, 10)], u]; }).filter((x) => x[0]);
  const alias = (k) => k === "참치" ? "참치캔" : k;
  let have = new Set(friend ? sent.map((x) => x[0]) : arr(store.get("fridge.ingredients", [])).map(alias).filter((k) => ALL.includes(k)));
  let hot = new Set((friend ? sent.filter((x) => x[1]).map((x) => x[0]) : arr(store.get("fridge.urgent", []))).filter((k) => have.has(k)));
  let fav = arr(store.get("fridge.favorites", [])), hist = arr(store.get("fridge.history", [])), saved = +store.get("fridge.rescued", 0) || 0, open = null, only = false;
  const save = () => { if (friend) return; store.set("fridge.ingredients", [...have]); store.set("fridge.urgent", [...hot]); };
  function tap(k) { if (!have.has(k)) have.add(k); else if (!hot.has(k)) hot.add(k); else { have.delete(k); hot.delete(k); } save(); paint(); }
  function paint() {
    $$("#fr button").forEach((b) => { const k = b.dataset.k, h = hot.has(k), v = have.has(k); b.className = h ? "h" : v ? "v" : ""; b.querySelector("i").textContent = h ? "급해요" : v ? "있음" : ""; b.setAttribute("aria-label", `${nice(k)}, ${h ? "빨리 먹어야 함" : v ? "있음" : "없음"}`); });
    const r = rank(), ok = r.filter((x) => !x.miss.length); $("#go").textContent = !have.size ? "재료를 눌러 넣어 주세요" : ok.length ? `지금 되는 요리 ${ok.length}개 보기` : "하나만 사면 되는 요리 보기"; $("#go").disabled = !have.size; draw(r);
  }
  function rank() {
    return R.map((r) => { const miss = r.q.filter((k) => !have.has(k)), use = [...r.q, ...r.o].filter((k) => have.has(k)), h = use.filter((k) => hot.has(k)); if (r.any && !miss.length && use.length < 2) miss.push("두부"); return { r, miss, use, h, s: -miss.length * 100 + h.length * 20 + use.length * 3 + (fav.includes(r.n) ? 4 : 0) - r.t / 20 }; })
      .filter((x) => x.miss.length < 2 && x.use.length).sort((a, b) => b.s - a.s);
  }
  function draw(r = rank()) {
    const l = only ? R.filter((x) => fav.includes(x.n)).map((x) => ({ r: x, miss: x.q.filter((k) => !have.has(k)), use: [...x.q, ...x.o].filter((k) => have.has(k)), h: [] })) : r.slice(0, 8), old = fav.filter((n) => !R.some((x) => x.n === n));
    $("#none").hidden = !!l.length; $("#none").textContent = only ? "아직 저장한 요리가 없어요." : have.size ? "이 재료로 바로 되는 요리를 못 찾았어요. 양파나 달걀 하나만 더 있는지 봐 주세요." : "재료를 넣으면 여기에 요리가 나와요.";
    $("#list").replaceChildren(...l.map((x) => card(x))); $("#old").textContent = only && old.length ? `예전에 저장한 요리: ${old.join(", ")}` : ""; $("#favB").textContent = only ? "추천으로 돌아가기" : `저장한 요리 ${fav.length}`;
    $("#cntr").textContent = saved ? `지금까지 구조한 재료 ${saved}개` : "아직 구조 기록이 없어요"; $("#log").replaceChildren(...hist.slice(-5).reverse().map((h) => el("li", {}, `${h.date || ""} ${h.name || ""}`))); keep($("#out"));
  }
  function card({ r, miss, use, h }) {
    const on = open === r.n, d = el("details", { class: "dish", open: on }, el("summary", {}, el("span", { class: "e", "aria-hidden": "true" }, r.e), el("span", { class: "tt" }, el("b", {}, r.n), el("small", {}, miss.length ? `${miss.map(nice).join(", ")}만 있으면 돼요` : h.length ? `급한 ${h.map(nice).join(", ")} 구조` : `${r.t}분, 재료 다 있어요`)), el("span", { class: "tag" + (miss.length ? " m" : "") }, miss.length ? "1개 부족" : r.t + "분")),
      el("div", { class: "in2" }, el("p", {}, el("b", {}, "넣는 것: "), use.map(nice).join(", ") + (miss.length ? ` + ${miss.map(nice).join(", ")}` : "")), r.a ? el("p", {}, el("b", {}, "양념: "), r.a) : null, el("ol", {}, r.s.map((s) => el("li", {}, s))),
        el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: () => done(r, use) }, "만들었어요"), el("button", { type: "button", class: "btn", "aria-pressed": String(fav.includes(r.n)), onclick: (e) => { fav = fav.includes(r.n) ? fav.filter((x) => x !== r.n) : [...fav, r.n]; store.set("fridge.favorites", fav); e.target.textContent = fav.includes(r.n) ? "저장 취소" : "저장"; $("#favB").textContent = only ? "추천으로 돌아가기" : `저장한 요리 ${fav.length}`; } }, fav.includes(r.n) ? "저장 취소" : "저장"))));
    d.addEventListener("toggle", () => { if (d.open) open = r.n; else if (open === r.n) open = null; keep($("#out")); }); return d;
  }
  function done(r, use) {
    const res = use.filter((k) => hot.has(k)); hist.push({ name: r.n, date: new Date().toLocaleDateString() }); hist = hist.slice(-60); store.set("fridge.history", hist); saved += res.length; store.set("fridge.rescued", saved); res.forEach((k) => { hot.delete(k); have.delete(k); }); save(); open = null; paint();
    $("#say").textContent = res.length ? `${res.map(nice).join(", ")} 구조 성공! 냉장고에서 뺐어요.` : `${r.n}, 맛있게 드세요.`; $("#say").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }
  $("#fr").replaceChildren(...SHELF.map(([t, l]) => el("div", { class: "sh" }, el("h3", {}, t), el("div", { class: "it" }, l.map(([k, e, n]) => el("button", { type: "button", "data-k": k, onclick: () => tap(k) }, el("span", { "aria-hidden": "true" }, e), el("b", {}, n || k), el("i", {})))))));
  $("#go").onclick = () => { only = false; draw(); $("#out").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }; $("#favB").onclick = () => { only = !only; draw(); $("#out").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); };
  $("#clear").onclick = () => { have.clear(); hot.clear(); save(); paint(); };
  $("#ask").onclick = () => { if (!have.size) { $("#say").textContent = "먼저 재료를 넣어 주세요."; return; } share(`내 냉장고에 ${[...have].slice(0, 6).map(nice).join(", ")}${have.size > 6 ? " 등" : ""} 있어. 뭐 해 먹을까? 골라 줘.`, `${location.origin}${location.pathname}?i=${[...have].map((k) => ALL.indexOf(k) + (hot.has(k) ? "u" : "")).join("-")}`); };
  if (friend) { $("#fb").hidden = false; $("#ask").textContent = "이 냉장고 다시 보내기"; } paint();
};
const faq = [["재료를 두 번 누르면 어떻게 되나요?", "한 번 누르면 있음, 두 번 누르면 급해요, 세 번 누르면 빠져요. 급한 재료를 쓰는 요리가 위로 올라와요."], ["유통기한이 지난 재료도 써도 되나요?", "냄새, 색, 끈적임이 이상하거나 곰팡이가 보이면 버리세요. 끓이거나 볶아도 안전해진다고 볼 수 없어요. 이 앱은 재료가 상했는지 알 수 없어요."], ["예전에 저장한 재료와 즐겨찾기가 남아 있나요?", "같은 브라우저라면 그대로 읽어요. 지금 목록에 없는 옛 요리는 저장한 요리 칸에 이름으로 보여 드려요."], ["냉장고 내용이 어디로 전송되나요?", "아니요. 이 기기에만 저장해요. 다만 친구에게 보내기를 누르면 그 링크 주소 안에 재료 번호가 들어가요."]];
write("fridge", page({
  slug: "fridge", name: "냉장고 구조대", cat: "LifestyleApplication", faq, title: "냉장고 파먹기 레시피: 있는 재료로 요리 찾기",
  desc: "냉장고에 있는 재료를 누르면 지금 바로 되는 요리와 하나만 사면 되는 요리를 찾아요. 빨리 먹어야 하는 재료를 표시하면 그 재료부터 쓰는 집밥 38가지 중에서 골라 드려요.",
  head: `<style>.k .lede{margin-bottom:12px}#fridge{background:#dfe9ec;border:3px solid var(--ink);border-radius:18px;padding:12px;position:relative}#fr{background:#f8fdff;border:2px solid var(--ink);border-radius:10px;overflow:hidden}.sh{padding:8px 8px 10px;border-bottom:5px solid #a9c6d1}.sh:last-child{border:0;background:#e6f3f7}.k .sh h3{font-size:15px;margin:0 0 4px}.it{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:5px}
#fr button{position:relative;min-height:62px;padding:4px 1px 3px;border:2px solid transparent;border-radius:9px;background:#e9eff1;color:var(--ink);cursor:pointer;touch-action:manipulation;line-height:1.2}#fr button span{display:block;font-size:25px;line-height:30px;filter:grayscale(1);opacity:.55}#fr button b{font:400 14px/1.2 var(--font-body);letter-spacing:-.5px}#fr button i{position:absolute;top:-1px;right:-1px;font:400 14px/1 var(--font-play)}#fr .v{background:#c9f0e4;border-color:#0a7a60}#fr .v span,#fr .h span{filter:none;opacity:1}#fr .v i{display:none}#fr .h{background:#ffe0a0;border-color:var(--coral)}#fr .h i{background:#c22a15;color:#fff;padding:3px 4px;border-radius:0 6px 0 7px}
#bar{position:sticky;bottom:0;z-index:2;padding:10px 0;background:var(--paper-2);margin-top:8px}#out{margin-top:32px;scroll-margin-top:12px}.dish{border:2px solid var(--ink);border-radius:12px;background:var(--paper);margin-bottom:10px}.dish summary{display:flex;align-items:center;gap:12px;padding:10px 14px;min-height:68px;cursor:pointer;list-style:none}.dish summary::-webkit-details-marker{display:none}.dish .e{font-size:34px}.tt{flex:1;min-width:0}.tt b{display:block;font:400 19px/1.3 var(--font-play)}.tt small{font-size:14px;color:var(--muted-on-paper)}.tag{font:400 15px var(--font-play);padding:5px 10px;border-radius:7px;background:var(--mint);white-space:nowrap}.tag.m{background:var(--sun)}.in2{padding:4px 16px 16px;border-top:1px solid var(--line)}.in2 p{margin:10px 0 0}.in2 ol{padding-left:22px}.in2 li{margin-bottom:6px}#log{padding-left:20px;margin:6px 0 0}#say{min-height:28px;font:400 18px var(--font-play)}#fb{background:var(--sun);border:2px solid var(--ink);border-radius:10px;padding:10px 14px}#fb a{color:var(--ink)}
@media(min-width:820px){.two2{display:grid;grid-template-columns:1.05fr 1fr;gap:28px;align-items:start}#out{margin-top:0}.it{grid-template-columns:repeat(7,1fr)}}@media(max-width:480px){.k{padding-top:16px}}</style>`,
  body: `<h1>냉장고 구조대</h1><p class="lede">있는 재료를 누르세요. 한 번 더 누르면 <b>급해요</b>가 돼요.</p><p id="fb" hidden>친구가 보낸 냉장고예요. 뭐 해 먹을지 골라 주세요. <a href="/tools/fridge/">내 냉장고 열기</a></p>
<div class="two2"><div><div id="fridge"><div id="fr"></div></div><div id="bar"><button class="btn main huge wide" id="go" disabled>재료를 눌러 넣어 주세요</button></div><div class="row"><button class="btn" id="ask">친구에게 메뉴 물어보기</button><button class="btn" id="clear">비우기</button></div><p id="toast" class="toast" role="status"></p></div>
<div id="out"><h2>구할 수 있는 요리</h2><p id="say" role="status"></p><p id="none"></p><div id="list"></div><p id="old" class="hint"></p><div class="panel"><h3 id="cntr"></h3><p class="hint" style="margin:0">급한 재료를 넣은 요리를 만들면 숫자가 올라가요.</p><ul id="log"></ul><button class="btn wide" id="favB" style="margin-top:12px"></button></div></div></div>
${AD}
<section class="prose"><h2>덜 버리는 냉장고 만들기</h2><p>먼저 먹을 것을 눈높이 칸에 모아 두세요. 뒤쪽에 있으면 잊기 쉬워요. 대파와 양배추처럼 남기 쉬운 채소는 산 날 썰어서 일부를 얼려 두면 볶음과 국에 바로 쓸 수 있어요.</p><p>냉장식품은 5도 이하, 냉동식품은 영하 18도 이하로 보관하라는 것이 식품의약품안전처의 안내예요. 날고기는 채소보다 아래 칸에, 밀봉해서 두세요. 고기와 달걀은 중심 온도 75도에서 1분 이상, 어패류는 85도에서 1분 이상 익혀요.</p></section>
${nextList([["cook", "옆에서 봐 주는 요리 타이머", "순서마다 시간을 재 드려요."], ["anju", "포장마차 주문서", "마실 것에 맞는 안주 하나를 내줘요."], ["dinner-picker", "오늘 뭐 먹지? 인형뽑기", "해 먹기 싫은 날엔 집게로 뽑으세요."]])}
${faqList(faq)}
<section class="src"><p>보관과 익히는 온도: <a href="https://www.mfds.go.kr/brd/m_827/view.do?seq=3609" rel="noopener">식품의약품안전처 식중독 예방 안내</a>. 2026-12-22에 확인했어요. 조리법은 이 사이트에서 직접 썼어요.</p></section>`,
  script: `<script type="module">import { $, $$, el, share, store, calm } from "${ver("/assets/kit/kit.js")}";\nconst SHELF=${JSON.stringify(SHELF)},R=${JSON.stringify(R)};\n(${app})();</script>`,
}));
console.log("recipes", R.length, "unknown", R.flatMap((r) => [...r.q, ...r.o]).filter((k) => !SHELF.some((s) => s[1].some((x) => x[0] === k))));
