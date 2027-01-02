// 検索用の索引をビルド時に作る（サーバー専用）。app/search-index.json/route.ts から使う。
import { publishedLessons, readLesson } from "@/lib/content";
import { findCard } from "@/content/cards";
import { GLOSSARY } from "@/content/glossary";
import type { SearchIndex, SearchLesson } from "@/lib/search";

// 属性の値に `>` が入ることがある（edges="A>B:…"）ので、引用符の中を飛ばしてタグを探す
const TAG = /<\/?[A-Za-z][^"'>]*(?:"[^"]*"[^"'>]*)*\/?>/g;
// 図の部品などの、読ませたい文字が入っている属性
const TEXT_ATTRS = /\b(title|name|nodes|edges|steps|items|left|right|heads|note)="([^"]*)"/g;

// グラフや模式図は、数の並びを索引に入れず、題と注だけを読む
const DRAWN = /^<(LineChart|BarChart|Waterfall|StepChart|LoanChart|FamilyTree|Bands|Balance|Plot|Scene)\b/;

function attrText(tag: string): string {
  const out: string[] = [];
  const drawn = DRAWN.test(tag);
  for (const m of tag.matchAll(TEXT_ATTRS)) {
    if (drawn && m[1] !== "title" && m[1] !== "note") continue;
    let v = m[2];
    if (m[1] === "nodes" || m[1] === "edges" || m[1] === "items" || m[1] === "steps") {
      // "A:売主,B:買主" や "A>B:売買" の記号を区切りにする
      v = v.replace(/(^|,)[^,:]*:/g, "$1").replace(/,/g, "　");
    }
    out.push(v.replace(/／/g, "　"));
  }
  return out.join("　");
}

export function toPlainText(mdx: string): string {
  return mdx
    .replace(TAG, (tag) => {
      const t = attrText(tag);
      return t ? `　${t}　` : " ";
    })
    .replace(/^#{1,6}\s*(■\s*)?/gm, "")
    .replace(/^\s*\|?\s*-{3,}.*$/gm, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/\s*\|\s*/g, "　")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchIndex(): SearchIndex {
  const lessons: SearchLesson[] = publishedLessons().map((l) => {
    const { meta, body } = readLesson(l.slug);
    const headings = [...body.matchAll(/^##\s*(?:■\s*)?(.+)$/gm)].map((m) => m[1].trim());
    const cards = new Set<string>();
    for (const m of body.matchAll(/<Formula\s+name="([^"]+)"/g)) cards.add(m[1]);
    const card = findCard(meta.card);
    if (card) cards.add(card.name);
    const articles = new Set<string>();
    for (const m of body.matchAll(/<Article\s+law="([^"]+)"\s+no="([^"]+)"/g)) {
      articles.add(`${m[1]}${m[2].replace(/（.*?）/g, "")}`);
    }
    return {
      s: l.slug,
      n: l.number,
      t: l.title,
      st: l.subtitle ?? "",
      sub: l.subject.title,
      ch: l.chapter.title,
      h: headings,
      c: [...cards],
      a: [...articles],
      b: toPlainText(body),
    };
  });
  const readings = Object.entries(GLOSSARY).map(([term, yomi]) => [yomi, term] as [string, string]);
  return { lessons, readings };
}
