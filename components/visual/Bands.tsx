// 期間の帯と、左右のつり合い。
import { Frame, fmt, num, nums, pairs, split, textWidth } from "./util";

const W = 360;

/** 期間の帯。rows="第2号:40 65,第1号:65 90 一生つづく"
 *  一行に二つ以上は「|」で区切る：rows="奨学金:18 22 借りる|22 37 返す" */
export function Bands({ title, rows, x, xticks, xnames, note }: { title: string; rows: string; x?: string; xticks: string; xnames?: string; note?: string }) {
  const rs = pairs(rows).map(([name, v]) => ({
    name,
    seg: v.split("|").map((s) => {
      const [a, b, ...label] = s.trim().split(/\s+/);
      return { a: num(a, `rows ${name}`), b: num(b, `rows ${name}`), label: label.join(" ") };
    }),
  }));
  const tx = nums(xticks, "xticks");
  const names = xnames ? split(xnames) : tx.map((v) => fmt(v, 1));
  if (names.length !== tx.length) throw new Error(`Bands「${title}」の xnames と xticks の数が違う`);
  const all = [...rs.flatMap((r) => r.seg.flatMap((s) => [s.a, s.b])), ...tx];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = 14;
  const sx = (v: number) => pad + ((v - lo) / (hi - lo)) * (W - pad * 2);
  const row = 46;
  const base = rs.length * row + 6;
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`0 0 ${W} ${base + (x ? 40 : 22)}`} role="img" aria-label={`${title}。${rs.map((r) => `${r.name}：${r.seg.map((s) => `${names[tx.indexOf(s.a)] ?? fmt(s.a, 1)}から${names[tx.indexOf(s.b)] ?? fmt(s.b, 1)}まで${s.label ? `（${s.label}）` : ""}`).join("、")}`).join("。")}`}>
        {tx.map((v, i) => (
          <g key={v}>
            <line x1={sx(v)} x2={sx(v)} y1={4} y2={base} className="vz-grid" />
            <text x={sx(v)} y={base + 16} textAnchor={sx(v) < textWidth(names[i], 12) / 2 ? "start" : sx(v) > W - textWidth(names[i], 12) / 2 ? "end" : "middle"} className="vz-tick">{names[i]}</text>
          </g>
        ))}
        {rs.map((r, k) => {
          const y = k * row + 20;
          const at = Math.min(sx(r.seg[0].a), W - textWidth(r.name, 13) - 2);
          return (
            <g key={r.name}>
              <text x={at} y={y - 5} className="vz-name vz-halo">{r.name}</text>
              {r.seg.map((s, i) => {
                const w = sx(s.b) - sx(s.a) - 2;
                const fits = textWidth(s.label, 12) + 8 < w;
                if (s.label && !fits) throw new Error(`Bands「${title}」の「${s.label}」が帯に入らない`);
                return (
                  <g key={i}>
                    <rect x={sx(s.a)} y={y} width={w} height={20} rx={3} className={`vz-fill s${i + 1}`} />
                    {s.label && <text x={sx(s.a) + w / 2} y={y + 14.5} textAnchor="middle" className="vz-in">{s.label}</text>}
                  </g>
                );
              })}
            </g>
          );
        })}
        <line x1={pad} x2={W - pad} y1={base} y2={base} className="vz-base" />
        {x && <text x={W / 2} y={base + 35} textAnchor="middle" className="vz-axis">{x}</text>}
      </svg>
    </Frame>
  );
}

/** 左右の合計が同じになる図。left="自宅:3000,そのほか:550" right="負債:3280,純資産:270" */
export function Balance({ title, heads, left, right, unit = "", note }: { title: string; heads: string; left: string; right: string; unit?: string; note?: string }) {
  const cols = [left, right].map((c) => pairs(c).map(([name, v]) => ({ name, v: num(v, name) })));
  const sums = cols.map((c) => c.reduce((t, r) => t + r.v, 0));
  if (Math.abs(sums[0] - sums[1]) > 1e-6) throw new Error(`Balance「${title}」の左右の合計が違う（${sums.join(" と ")}）`);
  const hs = split(heads);
  const H = 190;
  // 小さすぎて文字が入らない項目は、読める高さまで広げ、その分をほかの項目から比例で引く
  const MIN = 17;
  const heights = cols.map((c, i) => {
    const raw = c.map((r) => (r.v / sums[i]) * H);
    const rest = H - raw.filter((h) => h < MIN).length * MIN;
    const big = raw.filter((h) => h >= MIN).reduce((t, h) => t + h, 0);
    return raw.map((h) => (h < MIN ? MIN : (h * rest) / big));
  });
  const widened = cols.some((c, i) => c.some((r) => (r.v / sums[i]) * H < MIN));
  return (
    <Frame title={title} note={[note, widened && "小さい項目は、文字が読めるように実際の割合より大きく描いています。"].filter(Boolean).join(" ") || undefined}>
      <svg className="vz" viewBox={`0 0 ${W} ${H + 46}`} role="img" aria-label={`${title}。${cols.map((c, i) => `${hs[i]}は${c.map((r) => `${r.name}${fmt(r.v)}${unit}`).join("、")}`).join("。")}`}>
        {cols.map((c, i) => {
          const x = i * 182;
          let y = 22;
          return (
            <g key={i}>
              <text x={x + 89} y={14} textAnchor="middle" className="vz-name">{hs[i]}</text>
              {c.map((r, k) => {
                const h = heights[i][k];
                const at = y;
                y += h;
                const small = h < 20;
                return (
                  <g key={r.name}>
                    <rect x={x} y={at} width={178} height={Math.max(h - 2, 2)} rx={3} className={`vz-fill s${i === 0 ? 1 : k === c.length - 1 ? 3 : 2}`} />
                    <text x={x + 89} y={at + h / 2 + (small ? 3 : 4)} textAnchor="middle" className="vz-in" style={small ? { fontSize: 10.5 } : undefined}>{r.name} {fmt(r.v)}{unit}</text>
                  </g>
                );
              })}
              <text x={x + 89} y={H + 40} textAnchor="middle" className="vz-val">合計 {fmt(sums[i])}{unit}</text>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}
