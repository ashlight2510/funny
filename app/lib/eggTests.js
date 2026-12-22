// scripts/quiz/build.mjs 가 만든 파일. 직접 고치지 말 것
export const EGG_LIST = [
 {
  "slug": "office-animal",
  "icon": "🏢",
  "name": "회사 동물 테스트",
  "line": "회의, 마감, 점심시간의 나를 떠올리며 답하면 3D 알에서 나를 닮은 회사 동물이 태어납니다.",
  "bg": "#2aa9e0"
 },
 {
  "slug": "chat-style",
  "icon": "💬",
  "name": "카톡 말투 테스트",
  "line": "답장 속도, 이모티콘, 읽씹까지 여덟 가지 질문으로 내 카톡 말투 유형을 알아보세요.",
  "bg": "#ffb81c"
 },
 {
  "slug": "travel-type",
  "icon": "✈️",
  "name": "여행 유형 테스트",
  "line": "비행기 표부터 마지막 날까지, 여덟 가지 상황으로 내 여행 유형을 알아보세요.",
  "bg": "#16b892"
 },
 {
  "slug": "spending-type",
  "icon": "🛍️",
  "name": "소비 요정 테스트",
  "line": "월급날과 장바구니, 배달 앱 앞의 나는 어떤 모습일까요?",
  "bg": "#ff8fa8"
 },
 {
  "slug": "investor-type",
  "icon": "🎢",
  "name": "투자 성향 테스트",
  "line": "주가가 떨어진 날, 친구가 돈을 벌었다는 날의 나를 떠올려 보세요.",
  "bg": "#0f7f68"
 },
 {
  "slug": "fight-style",
  "icon": "🥊",
  "name": "싸움 스타일 테스트",
  "line": "서운할 때, 말다툼할 때, 화해할 때의 내 모습을 여덟 가지 질문으로 알아보세요.",
  "bg": "#ff4b33"
 },
 {
  "slug": "dessert-love",
  "icon": "🍰",
  "name": "연애 디저트 테스트",
  "line": "고백, 연락, 기념일까지 여덟 가지 순간을 고르면 내 연애 스타일을 닮은 디저트 친구가 태어납니다.",
  "bg": "#ffd98a"
 },
 {
  "slug": "sleep-type",
  "icon": "🌙",
  "name": "잠 유형 테스트",
  "line": "잠들기 전 습관부터 아침 알람까지 여덟 가지 질문으로 내 잠 유형을 알아보세요.",
  "bg": "#17384a"
 },
 {
  "slug": "delay-type",
  "icon": "⏳",
  "name": "미루기 유형 테스트",
  "line": "미루는 데에도 저마다 이유가 있습니다.",
  "bg": "#8fd14f"
 },
 {
  "slug": "friend-role",
  "icon": "🎉",
  "name": "친구 모임 역할 테스트",
  "line": "약속 잡기부터 헤어지는 인사까지, 여덟 가지 순간으로 친구 모임에서 내 역할을 알아보세요.",
  "bg": "#f27b21"
 },
 {
  "slug": "burnout-test",
  "icon": "🌡️",
  "name": "번아웃 온도계",
  "line": "요즘 지친 정도를 아홉 가지 문장으로 살펴보세요.",
  "bg": "#e5452f"
 },
 {
  "slug": "kkondae-test",
  "icon": "☕",
  "name": "꼰대력 테스트",
  "line": "\"요즘 애들은\"이 입에서 나온 적 있나요?",
  "bg": "#b88a62"
 },
 {
  "slug": "homebody-test",
  "icon": "🏠",
  "name": "집순이 집돌이 테스트",
  "line": "약속이 취소되면 기쁜가요?",
  "bg": "#9fd8ff"
 },
 {
  "slug": "nunchi-test",
  "icon": "👀",
  "name": "눈치 레벨 테스트",
  "line": "말하지 않은 것까지 들리나요?",
  "bg": "#ffb81c"
 },
 {
  "slug": "money-quiz",
  "icon": "💰",
  "name": "금융 상식 퀴즈",
  "line": "예금자 보호 한도부터 72의 법칙까지, 사회초년생이 꼭 알아야 할 금융 상식 10문제를 풀어 보세요.",
  "bg": "#0f7f68"
 },
 {
  "slug": "spelling-test",
  "icon": "✏️",
  "name": "맞춤법 테스트",
  "line": "며칠일까 몇일일까, 어떡해일까 어떻해일까?",
  "bg": "#fff0d2"
 }
];
export const EGG_SLUGS = EGG_LIST.map((t) => t.slug);
export const eggTests = (isKo) => [
  ...EGG_LIST.map((t) => ({ href: `https://funnyfunny.cloud/tools/${t.slug}/`, icon: t.icon, title: t.name, desc: t.line, tags: isKo ? ["테스트", "알 깨기"] : ["test"] })),
  { href: "https://funnyfunny.cloud/tools/dogam/", icon: "🥚", title: isKo ? "알 도감" : "Egg Collection", desc: isKo ? "테스트로 만난 동물 친구를 모아 보는 도감." : "Collect the animal friends you hatch.", tags: isKo ? ["도감", "수집"] : ["collection"] },
];
