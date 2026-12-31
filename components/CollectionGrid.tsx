"use client";

import Link from "next/link";
import type { FormulaCardData } from "@/content/cards";
import { useProgress } from "@/lib/progress";
import { FormulaCard } from "./FormulaCard";

type Item = { card: FormulaCardData; lesson: { slug: string; number: number; title: string } };

export function CollectionGrid({ items }: { items: Item[] }) {
  const progress = useProgress();
  const owned = new Set(progress?.cards ?? []);
  return (
    <>
      <p className="collection-count">
        集めた公式カード：<b>{progress ? items.filter((i) => owned.has(i.card.id)).length : "-"}</b> / {items.length}
      </p>
      <div className="card-grid">
        {items.map(({ card, lesson }, i) =>
          owned.has(card.id) ? (
            <FormulaCard key={card.id} c={card} serial={i + 1} />
          ) : (
            <Link key={card.id} href={`/lessons/${lesson.slug}`} className="fcard is-locked">
              <div className="fcard-top">
                <span className="fcard-no">No.{String(i + 1).padStart(3, "0")}</span>
              </div>
              <div className="locked-mark">？</div>
              <p>
                第{lesson.number}回「{lesson.title}」の
                <br />
                確認テストに合格すると入手
              </p>
            </Link>
          ),
        )}
      </div>
    </>
  );
}
