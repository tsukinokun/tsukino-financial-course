// 階層の図、書類の見本、記述の練習。
import type { ReactNode } from "react";
import { Frame, lines, pair, split } from "./util";

const Cell = ({ s }: { s: string }) => <>{lines(s).map((l, i) => <span key={i}>{l}</span>)}</>;

/** 何階建てかを見せる図。上の階から順に書く。
 *  cols="第1号,第2号,第3号" rows="3階:基金／iDeCo|企業年金|,2階:|厚生年金|,1階:国民年金|=|="
 *  「|」で列を分け、「=」は左とつなげる。空は何もない */
export function Layers({ title, cols, rows, note }: { title: string; cols?: string; rows: string; note?: string }) {
  const cs = cols ? split(cols) : [];
  const rs = split(rows).map((r) => {
    const [name, body] = pair(r);
    return { name, cells: body.split("|").map((c) => c.trim()) };
  });
  const n = rs[0].cells.length;
  for (const r of rs) if (r.cells.length !== n || (cs.length && cs.length !== n)) throw new Error(`Layers「${title}」の「${r.name}」の列の数が合わない`);
  return (
    <Frame title={title} note={note}>
      <div className="ly" style={{ gridTemplateColumns: `auto repeat(${n}, minmax(4.6em, 1fr))` }}>
        {cs.length > 0 && <span />}
        {cs.map((c) => <b key={c} className="ly-col"><Cell s={c} /></b>)}
        {rs.map((r, k) => [
          <span key={r.name} className="ly-name">{r.name}</span>,
          ...r.cells.map((c, i) => {
            if (c === "=") return null;
            let span = 1;
            while (r.cells[i + span] === "=") span++;
            return <div key={`${k}-${i}`} className={c ? `ly-cell ly-${Math.min(rs.length - k, 3)}` : undefined} style={{ gridColumn: `span ${span}` }}>{c && <Cell s={c} />}</div>;
          }),
        ])}
      </div>
    </Frame>
  );
}

/** 書類の見本。rows の「,」で行、「|」で欄を分ける。欄は「見出し:中身」 */
export function Sheet({ title, doc, rows, note }: { title: string; doc: string; rows: string; note?: string }) {
  return (
    <Frame title={title} note={note}>
      <div className="sheet">
        <p className="sheet-doc">{doc}<span>見本（架空の内容）</span></p>
        {split(rows).map((r, i) => (
          <dl key={i} className="sheet-row">
            {r.split("|").map((c, j) => {
              const [k, v] = pair(c);
              return <div key={j}><dt>{k}</dt><dd><Cell s={v || "　"} /></dd></div>;
            })}
          </dl>
        ))}
      </div>
    </Frame>
  );
}

/** 記述の練習。q に問い、中身に解答例。自分で書いてから開く */
export function Practice({ q, children }: { q: string; children: ReactNode }) {
  return (
    <section className="block practice-block">
      <div className="block-head"><span className="block-tag">書いてみよう</span></div>
      <div>
        {lines(q).map((l, i) => <p key={i}>{l}</p>)}
        <details><summary>自分で書いてから、解答例を開く</summary>{children}</details>
      </div>
    </section>
  );
}
