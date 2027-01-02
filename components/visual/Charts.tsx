// グラフ。値が式で決まるもの（複利、ローンなど）は、ここで計算して描く。
import { Frame, Legend, fmt, num, nums, pairs, split, textWidth, ticks, yen } from "./util";

const W = 360;
const FS = 13;
type P = [x: number, y: number];

// ---- LineChart ----------------------------------------------------------
// series="単利:simple 100 5 30,複利:compound 100 5 30"
//   simple / compound 元本 年利％ 年数
//   bond クーポン％ 残り年数 最低利回り 最高利回り … 市場金利と債券価格（額面100円、年1回払い）
//   step 0=10 5=20 … 階段状
//   0=100 10=150  … 点を直線で結ぶ
function curve(spec: string): P[] {
  const [head, ...rest] = spec.trim().split(/\s+/);
  const a = () => rest.map((x) => num(x, `series ${head}`));
  if (head === "simple" || head === "compound") {
    const [p, r, n] = a();
    return Array.from({ length: n + 1 }, (_, t) => [t, head === "simple" ? p * (1 + (r / 100) * t) : p * (1 + r / 100) ** t]);
  }
  if (head === "bond") {
    const [c, n, lo, hi] = a();
    return Array.from({ length: 41 }, (_, i) => {
      const y = lo + ((hi - lo) * i) / 40;
      let v = 100 / (1 + y / 100) ** n;
      for (let t = 1; t <= n; t++) v += c / (1 + y / 100) ** t;
      return [y, v];
    });
  }
  const point = (s: string): P => {
    const [x, y] = s.split("=");
    return [num(x, "series"), num(y, "series")];
  };
  if (head === "step") {
    const ps = rest.map(point);
    return ps.flatMap((p, i) => (i ? [[p[0], ps[i - 1][1]] as P, p] : [p]));
  }
  return [head, ...rest].map(point);
}

export function LineChart(props: {
  title: string;
  series: string;
  x: string; // 横軸の名前
  y: string; // 縦軸の名前（単位つき）
  unit?: string; // 端の値につける単位
  xticks?: string;
  xnames?: string; // 横軸の目盛りの言葉（xticks と同じ数）
  ymin?: string;
  ymax?: string;
  line?: string; // 基準線「名前:値」
  concept?: string | boolean; // 概念図。縦の数を出さず「イメージ」と書く
  values?: string | boolean; // 途中の点にも値を書く（点が少ないとき）
  note?: string;
}) {
  const { title, series, x, y, unit = "", concept, note } = props;
  const ss = pairs(series).map(([name, spec]) => ({ name, pts: curve(spec) }));
  const all = ss.flatMap((s) => s.pts);
  const x0 = Math.min(...all.map((p) => p[0]));
  const x1 = Math.max(...all.map((p) => p[0]));
  const y0 = props.ymin ? num(props.ymin, "ymin") : 0;
  const ty = ticks((props.ymax ? num(props.ymax, "ymax") : Math.max(...all.map((p) => p[1]))) - y0).map((v) => v + y0);
  const yTop = props.ymax ? num(props.ymax, "ymax") : ty[ty.length - 1];
  const ends = ss.map((s) => `${s.name}`);
  const endVal = (v: number) => (concept ? "" : `${fmt(v, v < 10 ? 2 : v < 200 ? 1 : 0)}${unit}`);
  const R = Math.max(...ss.map((s, i) => Math.max(textWidth(ends[i], FS), textWidth(endVal(s.pts.at(-1)![1]), FS)))) + 14;
  const L = concept ? 16 : Math.max(...ty.map((v) => textWidth(fmt(v, 1), 12))) + 10;
  const T = 30;
  const B = 190;
  const H = 232;
  const sx = (v: number) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
  const sy = (v: number) => B - ((v - y0) / (yTop - y0)) * (B - T);
  const tx = props.xticks ? nums(props.xticks, "xticks") : ticks(x1, 3).filter((v) => v >= x0 && v <= x1);
  const names = props.xnames ? split(props.xnames) : tx.map((v) => fmt(v, 1));

  // 端のラベルが近すぎるときは上下に離し、細い線で結ぶ
  const gap = concept ? 18 : 35;
  const labels = ss.map((s, i) => ({ i, at: sy(s.pts.at(-1)![1]), y: sy(s.pts.at(-1)![1]) })).sort((a, b) => a.at - b.at);
  labels.forEach((l, k) => {
    if (k) l.y = Math.max(l.y, labels[k - 1].y + gap);
  });
  const over = labels.at(-1)!.y - (B - 4);
  if (over > 0) for (const l of labels) l.y -= over;

  const ref = props.line ? pairs(props.line)[0] : null;
  const alt = `${title}。横軸は${x}、縦軸は${y}。${ss.map((s) => (concept ? s.name : `${s.name}は${fmt(s.pts[0][1], 1)}${unit}から${endVal(s.pts.at(-1)![1])}へ`)).join("。")}`;
  return (
    <Frame title={title} note={[concept ? "※ 形を示すイメージ。実際の数値ではない" : "", note].filter(Boolean).join("　") || undefined}>
      <svg className="vz" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        <text x={2} y={14} className="vz-axis">{y}</text>
        {(concept ? [y0] : ty.filter((v) => v <= yTop)).map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className={v === y0 ? "vz-base" : "vz-grid"} />
            {!concept && <text x={L - 5} y={sy(v) + 4} textAnchor="end" className="vz-tick">{fmt(v, 1)}</text>}
          </g>
        ))}
        {tx.map((v, i) => (
          <text key={v} x={sx(v)} y={B + 20} textAnchor="middle" className="vz-tick">{names[i]}</text>
        ))}
        <text x={(L + W - R) / 2} y={B + 38} textAnchor="middle" className="vz-axis">{x}</text>
        {ref && (
          <g>
            <line x1={L} x2={W - R} y1={sy(num(ref[1], "line"))} y2={sy(num(ref[1], "line"))} className="vz-ref" />
            <text x={W - R - 2} y={sy(num(ref[1], "line")) - 5} textAnchor="end" className="vz-tick">{ref[0]}</text>
          </g>
        )}
        {ss.map((s, i) => (
          <polyline key={s.name} points={s.pts.map((p) => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(" ")} className={`vz-line s${i + 1}`} />
        ))}
        {props.values &&
          ss.flatMap((s, i) =>
            s.pts.slice(0, -1).map((p) => (
              <g key={`${i}-${p[0]}`}>
                <circle cx={sx(p[0])} cy={sy(p[1])} r={4.5} className={`vz-dot s${i + 1}`} />
                <text x={sx(p[0])} y={sy(p[1]) - 10} textAnchor={p[0] === x0 ? "start" : "middle"} className="vz-val">{fmt(p[1], p[1] < 10 ? 2 : 1)}</text>
              </g>
            )),
          )}
        {labels.map(({ i, at, y: ly }) => (
          <g key={i}>
            {Math.abs(ly - at) > 3 && <line x1={W - R + 2} y1={at} x2={W - R + 9} y2={ly} className="vz-leader" />}
            <circle cx={sx(ss[i].pts.at(-1)![0])} cy={at} r={4.5} className={`vz-dot s${i + 1}`} />
            <text x={W - R + 11} y={ly + (concept ? 4 : -2)} className="vz-name">{ends[i]}</text>
            {!concept && <text x={W - R + 11} y={ly + 15} className="vz-val">{endVal(ss[i].pts.at(-1)![1])}</text>}
          </g>
        ))}
      </svg>
    </Frame>
  );
}

// ---- BarChart -----------------------------------------------------------
// items="A:100,B:200"／内訳つき：parts="元金,利息" items="元利均等:3000 1174,元金均等:3000 1053"
export function BarChart({ title, items, parts, unit = "", max, note }: { title: string; items: string; parts?: string; unit?: string; max?: string; note?: string }) {
  const rows = pairs(items).map(([name, v]) => ({ name, vs: nums(v, `items ${name}`) }));
  const ps = parts ? split(parts) : [];
  for (const r of rows) if (r.vs.length !== (ps.length || 1)) throw new Error(`BarChart「${title}」の ${r.name} の値の数が parts と合わない`);
  const sum = (r: { vs: number[] }) => r.vs.reduce((a, b) => a + b, 0);
  const top = max ? num(max, "max") : Math.max(...rows.map(sum));
  const label = (v: number) => `${fmt(v, 1)}${unit}`;
  const R = Math.max(...rows.map((r) => textWidth(label(sum(r)), FS))) + 8;
  const row = 50;
  const H = rows.length * row + 4;
  const s = (v: number) => (v / top) * (W - R);
  const inside = (v: number) => textWidth(label(v), 12) + 10 < s(v);
  return (
    <Frame title={title} note={note}>
      {ps.length > 1 && <Legend names={ps} />}
      <svg className="vz" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}。${rows.map((r) => `${r.name}は${label(sum(r))}${ps.length ? `（${ps.map((p, i) => `${p}${label(r.vs[i])}`).join("、")}）` : ""}`).join("。")}`}>
        {rows.map((r, k) => {
          let x = 0;
          const y = k * row + 20;
          // 細くて中に書けない値は、名前の行の右端に出す
          const thin = ps.length > 1 ? r.vs.flatMap((v, i) => (v > 0 && !inside(v) ? [`${ps[i].replace(/（.*）/, "")} ${label(v)}`] : [])).join("、") : "";
          if (thin && textWidth(r.name, 13) + textWidth(thin, 12) + 8 > W) throw new Error(`BarChart「${title}」の「${r.name}」と「${thin}」が一行に入らない`);
          return (
            <g key={r.name}>
              <text x={0} y={y - 6} className="vz-name">{r.name}</text>
              {thin && <text x={W} y={y - 6} textAnchor="end" className="vz-tick">{thin}</text>}
              {r.vs.map((v, i) => {
                const w = s(v);
                const at = x;
                x += w;
                if (v <= 0) return null;
                const t = label(v);
                return (
                  <g key={i}>
                    <rect x={at} y={y} width={Math.max(w - (i < r.vs.length - 1 ? 2 : 0), 1)} height={22} rx={3} className={`vz-fill s${i + 1}`} />
                    {ps.length > 1 && inside(v) && <text x={at + 6} y={y + 15.5} className="vz-in">{t}</text>}
                  </g>
                );
              })}
              <text x={x + 5} y={y + 16} className="vz-val">{label(sum(r))}</text>
            </g>
          );
        })}
        <line x1={0} x2={0} y1={14} y2={H - 4} className="vz-base" />
      </svg>
    </Frame>
  );
}

// ---- Waterfall ----------------------------------------------------------
// items="給与収入:700,給与所得控除:-180,給与所得:=,所得控除:-120,課税所得:="  「=」はそこまでの合計
export function Waterfall({ title, items, unit = "", note }: { title: string; items: string; unit?: string; note?: string }) {
  let run = 0;
  const rows = pairs(items).map(([name, v]) => {
    if (v === "=") return { name, from: 0, to: run, kind: "sum" };
    const d = num(v, `items ${name}`);
    const from = run;
    run += d;
    return { name, from, to: run, kind: d < 0 ? "minus" : from === 0 ? "sum" : "plus" };
  });
  // 途中でマイナスになる図は、0の線を右へずらして描く
  const ends = rows.flatMap((r) => [r.from, r.to]);
  const top = Math.max(0, ...ends);
  const low = Math.min(0, ...ends);
  if (top === low) throw new Error(`Waterfall「${title}」の値がすべて0`);
  const val = (r: (typeof rows)[0]) => `${r.kind === "minus" ? "－" : r.kind === "plus" ? "＋" : ""}${fmt(r.kind === "sum" ? r.to : Math.abs(r.to - r.from), 1)}${unit}`;
  const row = 46;
  const H = rows.length * row + 2;
  const s = (v: number) => ((v - low) / (top - low)) * (W - 2);
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}。${rows.map((r) => `${r.name} ${val(r)}`).join("、")}`}>
        {rows.map((r, k) => {
          const y = k * row + 18;
          const a = s(Math.min(r.from, r.to));
          const b = s(Math.max(r.from, r.to));
          return (
            <g key={k}>
              <text x={0} y={y - 5} className="vz-name">{r.name}</text>
              <text x={W} y={y - 5} textAnchor="end" className="vz-val">{val(r)}</text>
              <rect x={0} y={y} width={W} height={18} rx={3} className="vz-track" />
              <rect x={a} y={y} width={Math.max(b - a, 1.5)} height={18} rx={3} className={`vz-fill ${r.kind === "sum" ? "s1" : r.kind === "minus" ? "s2" : "s3"}`} />
              {low < 0 && <line x1={s(0)} x2={s(0)} y1={y - 2} y2={y + 20} className="vz-base" />}
              {k < rows.length - 1 && <line x1={s(r.to)} x2={s(r.to)} y1={y + 18} y2={y + row} className="vz-leader" />}
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

// ---- StepChart ----------------------------------------------------------
// 超過累進税率。steps="0:5 195:10 330:20"（万円以上:％。空白で区切る）。at を書くと、そこまでの税額を面積で示し、段ごとの計算を並べる
export function StepChart({ title, steps, max, at, x = "課税される所得金額", note }: { title: string; steps: string; max: string; at?: string; x?: string; note?: string }) {
  const st = steps.trim().split(/\s+/).map((s) => s.split(":")).map(([a, r]) => ({ from: num(a, "steps"), rate: num(r, "steps") }));
  const end = num(max, "max");
  const A = at ? num(at, "at") : 0;
  const seg = st.filter((s) => s.from < end).map((s, i) => ({ ...s, to: Math.min(st[i + 1]?.from ?? end, end) }));
  const L = 6;
  const T = 30;
  const B = 176;
  const top = Math.max(...seg.map((s) => s.rate)) * 1.02;
  const sx = (v: number) => L + (v / end) * (W - L - 12);
  const sy = (v: number) => B - (v / top) * (B - T);
  const used = seg.filter((s) => s.from < A).map((s) => ({ ...s, to: Math.min(s.to, A) }));
  const no = "①②③④⑤⑥⑦⑧";
  const total = used.reduce((t, s) => t + (s.to - s.from) * 100 * s.rate, 0);
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`0 0 ${W} 222`} role="img" aria-label={`${title}。${seg.map((s) => `${fmt(s.from)}万円から${fmt(s.to)}万円までは${s.rate}％`).join("、")}${A ? `。${fmt(A)}万円までの税額は合計${yen(total)}` : ""}`}>
        {seg.map((s, i) => (
          <g key={i}>
            <rect x={sx(s.from)} y={sy(s.rate)} width={sx(s.to) - sx(s.from) - 2} height={B - sy(s.rate)} rx={2} className="vz-step" />
            <text x={(sx(s.from) + sx(s.to)) / 2} y={sy(s.rate) - 6} textAnchor="middle" className="vz-val">{s.rate}％</text>
            {s.from > 0 && <text x={sx(s.from)} y={B + 16} textAnchor="middle" className="vz-tick">{fmt(s.from)}</text>}
          </g>
        ))}
        {used.map((s, i) => (
          <g key={i}>
            <rect x={sx(s.from)} y={sy(s.rate)} width={sx(s.to) - sx(s.from) - 2} height={B - sy(s.rate)} rx={2} className="vz-fill s1" />
            {sx(s.to) - sx(s.from) > 16 && B - sy(s.rate) > 15 && (
              <text x={(sx(s.from) + sx(s.to)) / 2 - 1} y={(sy(s.rate) + B) / 2 + 5} textAnchor="middle" className="vz-in">{no[i]}</text>
            )}
          </g>
        ))}
        <line x1={L} x2={W - 12} y1={B} y2={B} className="vz-base" />
        {A > 0 && (
          <g>
            <line x1={sx(A)} x2={sx(A)} y1={T - 8} y2={B} className="vz-ref" />
            <text x={sx(A) + 4} y={T - 12} className="vz-name">{fmt(A)}万円の人</text>
          </g>
        )}
        <text x={(L + W) / 2} y={B + 36} textAnchor="middle" className="vz-axis">{x}（万円）</text>
      </svg>
      {A > 0 && (
        <ol className="vz-calc">
          {used.map((s, i) => (
            <li key={i}>
              <span>{no[i]} {fmt(s.to - s.from)}万円 × {s.rate}％</span>
              <b>{yen((s.to - s.from) * 100 * s.rate)}</b>
            </li>
          ))}
          <li className="vz-total">
            <span>色のついた面積の合計 ＝ 税額</span>
            <b>{yen(total)}</b>
          </li>
        </ol>
      )}
    </Frame>
  );
}

// ---- LoanChart ----------------------------------------------------------
/** 元利均等と元金均等の、毎月の返済額の内訳。金額は「万円」で受け取る */
export function LoanChart({ title, amount, rate, years, note }: { title: string; amount: string; rate: string; years: string; note?: string }) {
  const p0 = num(amount, "amount") * 10000;
  const r = num(rate, "rate") / 1200;
  const n = num(years, "years") * 12;
  const level = (p0 * r) / (1 - (1 + r) ** -n);
  const run = (equalPrincipal: boolean) => {
    let bal = p0;
    const rows: { pr: number; it: number }[] = [];
    for (let m = 0; m < n; m++) {
      const it = bal * r;
      const pr = equalPrincipal ? p0 / n : level - it;
      rows.push({ pr, it });
      bal -= pr;
    }
    return rows;
  };
  const panels = [
    { name: "元利均等返済", sub: "高さ（返済額）がずっと同じ", rows: run(false) },
    { name: "元金均等返済", sub: "青（元金）がずっと同じ", rows: run(true) },
  ];
  const top = Math.max(...panels.flatMap((p) => p.rows.map((x) => x.pr + x.it))) * 1.05;
  const w = 300;
  const B = 150;
  const T = 24;
  const sx = (m: number) => 4 + (m / (n - 1)) * (w - 8);
  const sy = (v: number) => B - (v / top) * (B - T);
  return (
    <Frame title={title} note={note}>
      <Legend names={["元金", "利息"]} />
      <div className="vz-pair">
        {panels.map((p) => {
          const line = (f: (x: { pr: number; it: number }) => number) => p.rows.map((x, m) => `${sx(m).toFixed(1)},${sy(f(x)).toFixed(1)}`);
          const total = p.rows.reduce((t, x) => t + x.pr + x.it, 0);
          const pay = (m: number) => `${fmt((p.rows[m].pr + p.rows[m].it) / 10000, 1)}万円`;
          return (
            <div key={p.name}>
              <p className="vz-panel"><b>{p.name}</b><span>{p.sub}</span></p>
              <svg className="vz" viewBox={`0 0 ${w} 172`} role="img" aria-label={`${p.name}。毎月の返済額は初回が約${pay(0)}、最終回が約${pay(n - 1)}。総返済額は約${fmt(total / 10000)}万円`}>
                <polygon points={[`${sx(0)},${B}`, ...line((x) => x.pr), `${sx(n - 1)},${B}`].join(" ")} className="vz-fill s1" />
                <polygon points={[...line((x) => x.pr + x.it), ...line((x) => x.pr).reverse()].join(" ")} className="vz-fill s2 vz-gap" />
                <line x1={4} x2={w - 4} y1={B} y2={B} className="vz-base" />
                <text x={4} y={sy(p.rows[0].pr + p.rows[0].it) - 6} className="vz-val">{pay(0)}</text>
                <text x={w - 11} y={sy(p.rows[n - 1].pr) + 20} textAnchor="end" className="vz-in">{pay(n - 1)}</text>
                <text x={4} y={B + 16} className="vz-tick">初回</text>
                <text x={w - 4} y={B + 16} textAnchor="end" className="vz-tick">{years}年後</text>
              </svg>
              <p className="vz-foot">総返済額 <b>約{fmt(total / 10000)}万円</b></p>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}
