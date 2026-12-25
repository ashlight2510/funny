// 테스트마다 답하는 방식을 다르게 한다. chat 대화방, day 하루가 흐르는 시계, cards 그림 카드, gauge 온도계, race 시간 재기
const C = (rows) => rows.trim().split("\n").map((l) => l.trim().split(" "));
export const scenes = {
  "chat-style": { k: "chat" }, "fight-style": { k: "chat" }, "friend-role": { k: "chat" },
  "office-animal": { k: "day", at: ["오전 9:00", "오전 10:30", "오전 11:40", "낮 12:00", "오후 2:00", "오후 3:20", "오후 4:40", "오후 5:50"], sky: ["#8fd3f0", "#5fc0ea", "#2aa9e0", "#2aa9e0", "#3aa5d2", "#e9b45c", "#f0944a", "#d9603f"] },
  "sleep-type": { k: "day", at: ["아침 7:00", "낮 12:00", "오후 3:00", "밤 10:30", "밤 11:30", "새벽 3:00", "토요일 아침", "여행지의 밤"], sky: ["#f3b77a", "#5fc0ea", "#8fd3f0", "#24506b", "#17384a", "#0d2230", "#ffd98a", "#2b3f6b"] },
  "delay-type": { k: "day", at: ["D-7", "D-6", "D-5", "D-4", "D-3", "D-2", "D-1 밤", "마감 다음 날"], sky: ["#8fd14f", "#a9d24b", "#c9d04a", "#ffc83d", "#ffae3a", "#f27b21", "#c93a26", "#9fd8ff"] },
  "travel-type": { k: "cards", pick: "내 여행 카드", e: C(`📝 🎒 📸 🛍️\n⏰ 🎯 🤳 🏃\n🚌 🍳 🌅 🚶\n🔍 📍 🍽️ 👥\n☔ 🛏️ 🌧️ 💦\n🗺️ 🚕 🏘️ 🧭\n🧾 🛫 💌 🗿\n🧮 😴 🖼️ 🎫`) },
  "spending-type": { k: "cards", pick: "내 영수증", e: C(`🐷 🎁 🥂 🛒\n🙅 💎 📣 ✌️\n🏦 🍰 🍪 🎲\n🔎 💖 🎀 ⚡\n✂️ 👍 👨‍👩‍👧 🤷\n🧻 🧐 💝 📦\n😌 💸 🍶 🌙\n🌱 🏡 🤝 🚀`) },
  "investor-type": { k: "cards", pick: "내 놀이공원 표", e: C(`😰 📖 🛒 💬\n🏦 🙋 😤 👀\n🔒 📊 🧪 📺\n💤 📅 📱 🔔\n🛡️ 📈 🚀 👥\n🐷 💧 🎯 🔥\n🏠 📓 🎰 👉\n🍭 🗺️ 🎢 🎠`) },
  "dessert-love": { k: "cards", pick: "내 디저트 접시", e: C(`😍 🌱 😜 🫣\n🎡 ☕ 🎮 🎬\n📞 🕰️ 🤣 ✏️\n🎉 🍽️ 🆕 💌\n🔥 🤝 😏 🤐\n🏃 🫂 🤡 📝\n💯 🧤 😆 🌙\n🎆 🪵 🛝 📚`) },
  "burnout-test": { k: "gauge", icon: "🌡️", name: "지금 온도", hot: "#8f1f12" }, "kkondae-test": { k: "gauge", icon: "☕", name: "라떼 농도", hot: "#5a3a22" },
  "homebody-test": { k: "gauge", icon: "🛏️", name: "이불 두께", hot: "#2f6fa8" }, "nunchi-test": { k: "gauge", icon: "👀", name: "눈치 감도", hot: "#e8542b" },
  "money-quiz": { k: "race", sec: 20 }, "spelling-test": { k: "race", sec: 12 },
};
