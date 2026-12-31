import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { CARDS } from "@/content/cards";
import { cardToLesson } from "@/lib/content";
import { CollectionGrid } from "@/components/CollectionGrid";

export const metadata: Metadata = {
  title: "公式カード帳",
  description: "確認テストに合格して集めた公式カード。計算の公式、制度の要点、覚える数字をまとめて見返せます。",
  alternates: { canonical: "/collection" },
  openGraph: { type: "website", locale: "ja_JP", siteName: "つきの。金融講座", url: "/collection", title: "公式カード帳｜つきの。金融講座", images: [OG_IMAGE] },
};

export default function CollectionPage() {
  const map = cardToLesson();
  const items = CARDS.filter((c) => map[c.id])
    .map((c) => ({ card: c, lesson: map[c.id] }))
    .sort((a, b) => a.lesson.number - b.lesson.number);
  return (
    <>
      <p className="lesson-label">FORMULA CARDS</p>
      <h1 className="lesson-h1">公式カード帳</h1>
      <p className="lesson-lead">確認テストに合格すると、その回の公式や制度の要点がカードになって、ここに並びます。試験の前の見直しにも使えます。</p>
      <CollectionGrid items={items} />
    </>
  );
}
