import data from "./shelves.json";
const BASE = "https://funnyfunny.cloud";
/** 모음 페이지의 구조화 데이터 */
export function listJsonLd(pages, name) {
  const slugs = data.shelves.filter((s) => pages.includes(s.page)).flatMap((s) => s.slugs);
  return JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: slugs.length, itemListElement: slugs.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: data.items[s].name, url: `${BASE}/tools/${s}/` })) }).replace(/</g, "\\u003c");
}
