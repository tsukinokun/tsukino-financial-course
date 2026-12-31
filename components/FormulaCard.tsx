import type { FormulaCardData } from "@/content/cards";

export function FormulaCard({ c, serial }: { c: FormulaCardData; serial?: number }) {
  return (
    <article className="fcard" data-kind={c.kind}>
      <div className="fcard-top">
        <span className="fcard-no">{serial ? `No.${String(serial).padStart(3, "0")}` : `FP${c.grade}級`}</span>
        <span className="fcard-stars" role="img" aria-label={`重要度 ${c.rarity}`}>
          {"★".repeat(c.rarity)}
          {"☆".repeat(3 - c.rarity)}
        </span>
      </div>
      <h3 className="fcard-name">{c.name}</h3>
      <div className="fcard-tags">
        <span>{c.kind}</span>
        <span>{c.field}</span>
      </div>
      <div className="fcard-formula">
        {c.formula.split("／").map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
      <p className="fcard-note">{c.note}</p>
      <p className="fcard-source">
        出典：{c.source}
        {c.asOf && `（${c.asOf}時点）`}
      </p>
    </article>
  );
}
