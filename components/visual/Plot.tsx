// 土地と建物の図。寸法は属性から計算し、縮尺も合わせる。
import { Frame, fmt, num, nums } from "./util";

type Props = { title: string; kind: string; size: string; note?: string };

/** 矢印つきの寸法線 */
function Dim({ x1, y1, x2, y2, label, side = "right" }: { x1: number; y1: number; x2: number; y2: number; label: string; side?: "right" | "left" | "bottom" }) {
  const v = x1 === x2;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <path d={v ? `M${x1 - 4} ${y1}h8M${x1 - 4} ${y2}h8M${x1} ${y1}V${y2}` : `M${x1} ${y1 - 4}v8M${x2} ${y1 - 4}v8M${x1} ${y1}H${x2}`} className="pl-dim" />
      <text x={v ? mx + (side === "left" ? -8 : 8) : mx} y={v ? my + 4.5 : my + 17} textAnchor={v ? (side === "left" ? "end" : "start") : "middle"} className="vz-val">{label}</text>
    </g>
  );
}

// kind="setback" size="間口 奥行 道幅"（m）
function setback(size: string) {
  const [w, d, road] = nums(size, "size");
  const back = Math.max(0, 2 - road / 2);
  const k = 11;
  const x = 84;
  const X = x + w * k;
  const yRoad = 30;
  const yPlot = yRoad + road * k;
  const yMid = yRoad + (road / 2) * k;
  const yLine = yPlot + back * k;
  const yEnd = yPlot + d * k;
  return {
    h: yEnd + 28,
    alt: `間口${w}m、奥行${d}mの土地が幅${road}mの道に面している。道の中心線から2mの線まで、敷地が${fmt(back, 2)}m下がる。使える敷地は${fmt(w * (d - back), 2)}㎡`,
    body: (
      <>
        <rect x={x - 24} y={0} width={w * k + 48} height={yRoad} className="pl-other" />
        <text x={x + (w * k) / 2} y={20} textAnchor="middle" className="vz-tick">向かい側の宅地</text>
        <rect x={x - 24} y={yRoad} width={w * k + 48} height={road * k} className="pl-road" />
        <line x1={x - 24} x2={X + 24} y1={yMid} y2={yMid} className="pl-center" />
        <text x={x - 30} y={yMid + 4} textAnchor="end" className="vz-tick">中心線</text>
        <rect x={x} y={yLine} width={w * k} height={yEnd - yLine} className="pl-land" />
        <rect x={x} y={yPlot} width={w * k} height={yLine - yPlot} className="pl-back" />
        <text x={x + (w * k) / 2} y={(yLine + yEnd) / 2 - 2} textAnchor="middle" className="vz-name">使える敷地</text>
        <text x={x + (w * k) / 2} y={(yLine + yEnd) / 2 + 17} textAnchor="middle" className="vz-big">{fmt(w * (d - back), 2)}㎡</text>
        <path d={`M${X + 2} ${(yPlot + yLine) / 2}L${X + 32} ${yLine + 24}`} className="vz-leader" />
        <text x={X + 10} y={yLine + 38} className="vz-name">{fmt(back, 2)}m下がる</text>
        <text x={X + 10} y={yLine + 55} className="vz-tick">（建てられない）</text>
        <Dim x1={X + 34} x2={X + 34} y1={yMid} y2={yLine} label="2m" />
        <Dim x1={x - 10} x2={x - 10} y1={yPlot} y2={yEnd} label={`${d}m`} side="left" />
        <Dim x1={x} x2={X} y1={yEnd + 8} y2={yEnd + 8} label={`${w}m`} side="bottom" />
      </>
    ),
  };
}

// kind="access" size="接する長さ 接する長さ"（m）。旗のような形の土地で、2m以上かどうかを比べる
function access(size: string) {
  const ws = nums(size, "size");
  return {
    h: 176,
    alt: ws.map((w) => `道路に${w}m接する土地は${w >= 2 ? "建てられる" : "建てられない"}`).join("。"),
    body: ws.map((w, i) => {
      const x = 14 + i * 178;
      const ok = w >= 2;
      const nw = w * 15;
      return (
        <g key={i}>
          <path d={`M${x + 20} 8h124v76h${-(124 - nw)}v44h${-nw}z`} className={ok ? "pl-land" : "pl-ng"} />
          <rect x={x + 46} y={22} width={72} height={46} rx={2} className={ok ? "pl-build" : "pl-ghost"} />
          <text x={x + 82} y={50} textAnchor="middle" className={ok ? "vz-in" : "vz-tick"}>{ok ? "家" : "×"}</text>
          <rect x={x} y={128} width={154} height={26} className="pl-road" />
          <text x={x + 77} y={146} textAnchor="middle" className="vz-tick">道路</text>
          <path d={`M${x + 20} 122v6M${x + 20 + nw} 122v6`} className="pl-dim" />
          <text x={x + 28 + nw} y={118} className="vz-name">{w}m接する</text>
          <text x={x + 77} y={172} textAnchor="middle" className="vz-val">{ok ? "○ 建てられる" : "× 建てられない"}</text>
        </g>
      );
    }),
  };
}

// kind="cover" size="敷地 建蔽率"：真上から見た広さ
function cover(size: string) {
  const [a, r] = nums(size, "size");
  const W = 200;
  const H = 140;
  const s = Math.sqrt(r / 100);
  const bw = W * s;
  const bh = H * s;
  return {
    h: 182,
    alt: `真上から見た図。敷地${a}㎡のうち、建物は${r}％の${fmt((a * r) / 100, 1)}㎡まで`,
    body: (
      <>
        <rect x={80} y={4} width={W} height={H} className="pl-land" />
        <rect x={80 + (W - bw) / 2} y={4 + (H - bh) / 2} width={bw} height={bh} rx={2} className="pl-build" />
        <text x={180} y={68} textAnchor="middle" className="vz-in">建物（真上から）</text>
        <text x={180} y={90} textAnchor="middle" className="vz-in vz-in-big">{fmt((a * r) / 100, 1)}㎡まで</text>
        <text x={180} y={164} textAnchor="middle" className="vz-val">敷地 {fmt(a)}㎡ × {r}％</text>
      </>
    ),
  };
}

// kind="floor" size="敷地 容積率 階数"：全部の階を足した広さ。横の長さが面積に比例する
function floor(size: string) {
  const [a, r, n] = nums(size, "size");
  const each = (a * r) / 100 / n;
  const k = 210 / a;
  const bw = each * k;
  const x = 16 + (210 - bw) / 2;
  const fh = 30;
  const base = 14 + n * fh;
  return {
    h: base + 34,
    alt: `横から見た図。${fmt(each, 1)}㎡の階を${n}つ重ねると、合計${fmt((a * r) / 100, 1)}㎡。敷地${a}㎡の${r}％にあたる`,
    body: (
      <>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <rect x={x} y={12 + i * fh} width={bw} height={fh - 2} rx={2} className="pl-build" />
            <text x={x + bw / 2} y={12 + i * fh + 19} textAnchor="middle" className="vz-in">{n - i}階 {fmt(each, 1)}㎡</text>
          </g>
        ))}
        <rect x={16} y={base} width={210} height={10} className="pl-land" />
        <path d={`M236 12h8V${base - 2}h-8`} className="pl-dim" />
        <text x={252} y={base / 2 - 2} className="vz-tick">全部の階で</text>
        <text x={252} y={base / 2 + 19} className="vz-big">{fmt((a * r) / 100, 1)}㎡</text>
        <text x={121} y={base + 28} textAnchor="middle" className="vz-val">敷地 {fmt(a)}㎡ × {r}％</text>
      </>
    ),
  };
}

// kind="split" size="Aの面積 Aの率 Bの面積 Bの率"：二つの地域にまたがる土地
function splitLand(size: string) {
  const [a, ra, b, rb] = nums(size, "size");
  const k = 336 / (a + b);
  const H = 120;
  const zones = [
    { n: "地域A", area: a, rate: ra, x: 12 },
    { n: "地域B", area: b, rate: rb, x: 12 + a * k },
  ];
  const sum = (a * ra + b * rb) / 100;
  return {
    h: 196,
    alt: `${zones.map((z) => `${z.n}は${z.area}㎡の${z.rate}％で${fmt((z.area * z.rate) / 100, 1)}㎡`).join("、")}。足して${fmt(sum, 1)}㎡`,
    body: (
      <>
        {zones.map((z) => {
          const w = z.area * k;
          const s = Math.sqrt(z.rate / 100);
          return (
            <g key={z.n}>
              <text x={z.x + w / 2} y={14} textAnchor="middle" className="vz-name">{z.n} {fmt(z.area)}㎡</text>
              <rect x={z.x + 1} y={22} width={w - 2} height={H} className="pl-land" />
              <rect x={z.x + (w - w * s) / 2} y={22 + (H - H * s) / 2} width={w * s} height={H * s} rx={2} className="pl-build" />
              <text x={z.x + w / 2} y={80} textAnchor="middle" className="vz-in">{z.rate}％</text>
              <text x={z.x + w / 2} y={98} textAnchor="middle" className="vz-in">{fmt((z.area * z.rate) / 100, 1)}㎡</text>
            </g>
          );
        })}
        <text x={180} y={164} textAnchor="middle" className="vz-big">{zones.map((z) => fmt((z.area * z.rate) / 100, 1)).join(" ＋ ")} ＝ {fmt(sum, 1)}㎡</text>
        <text x={180} y={186} textAnchor="middle" className="vz-tick">全体では {fmt(sum, 1)} ÷ {fmt(a + b)} ＝ {fmt((sum / (a + b)) * 100, 1)}％</text>
      </>
    ),
  };
}

const KINDS: Record<string, (size: string) => { h: number; alt: string; body: React.ReactNode }> = { setback, access, cover, floor, split: splitLand };

export function Plot({ title, kind, size, note }: Props) {
  const draw = KINDS[kind];
  if (!draw) throw new Error(`Plot の kind「${kind}」はない`);
  num(size.trim().split(/\s+/)[0], "size");
  const { h, alt, body } = draw(size);
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`0 0 360 ${h}`} role="img" aria-label={`${title}。${alt}`}>{body}</svg>
    </Frame>
  );
}
