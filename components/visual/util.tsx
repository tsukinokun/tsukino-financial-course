// 図の部品で共通に使う小さな道具。
// 属性の書き方は components/Diagram.tsx と同じ（すべて文字列、要素は「,」、名前は最初の「:」）。
// 書き間違いは黙って描かず、ビルドを止める。
import { split, pair } from "../Diagram";
export { Frame, split, pair, lines } from "../Diagram";

export function num(s: string | undefined, where: string): number {
  const v = Number(String(s ?? "").replace(/,/g, ""));
  if (s === undefined || s.trim() === "" || !Number.isFinite(v)) throw new Error(`図の属性「${where}」の値「${s}」が数ではない`);
  return v;
}

/** 空白で区切った数の並び */
export const nums = (s: string, where: string) =>
  s.trim().split(/\s+/).map((x) => num(x, where));

/** 「名前:値」を「,」で並べたもの */
export const pairs = (s: string) => split(s).map(pair);

/** 全角を1、半角を0.56として数えた文字幅 */
export const textWidth = (s: string, size: number) =>
  [...s].reduce((w, c) => w + (/[\x20-\x7e]/.test(c) ? 0.56 : 1), 0) * size;

/** 1234567 → 1,234,567。小数は最大 d 桁 */
export const fmt = (v: number, d = 0) => v.toLocaleString("ja-JP", { maximumFractionDigits: d });

/** 円の額を「9万7,500円」の形にする */
export function yen(v: number): string {
  const r = Math.round(v);
  const man = Math.floor(r / 10000);
  const rest = r % 10000;
  if (!man) return `${fmt(rest)}円`;
  return rest ? `${fmt(man)}万${fmt(rest)}円` : `${fmt(man)}万円`;
}

/** 0 から max までの、切りのよい目盛り */
export function ticks(max: number, count = 4): number[] {
  const raw = max / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

export function Legend({ names }: { names: string[] }) {
  return (
    <ul className="vz-legend">
      {names.map((n, i) => (
        <li key={n}>
          <span className={`vz-key s${i + 1}`} aria-hidden="true" />
          {n}
        </li>
      ))}
    </ul>
  );
}
