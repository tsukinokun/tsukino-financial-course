// 場面の挿絵。1枚ごとに「何がわかる絵か」を alt に書く。言えない絵は入れない。
// 色は CSS の変数を使い、ダークモードでも読めるようにする。本文では <Scene name="…" title="…" />。
import type { ReactNode } from "react";

type SceneData = { alt: string; h: number; art: ReactNode };

/** 家。(x, y) は左下 */
const House = ({ x, y, w = 60, h = 34 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} className="sc-wall" />
    <path d={`M${x - 7} ${y - h}L${x + w / 2} ${y - h - 26}L${x + w + 7} ${y - h}z`} className="sc-roof" />
    <rect x={x + w / 2 - 6} y={y - 20} width={12} height={20} className="sc-door" />
  </g>
);

/** 雪玉。中心が元本、外側が利息 */
const Ball = ({ x, r, core }: { x: number; r: number; core: number }) => (
  <g>
    {r > core && <circle cx={x} cy={128 - r} r={r} className="vz-fill s2" />}
    {/* 中の玉は下でそろえ、外側の利息が三日月に見えるようにする */}
    <circle cx={x} cy={128 - core - 1} r={core - 1} className="vz-fill s1" />
  </g>
);

export const SCENES: Record<string, SceneData> = {
  snowball: {
    alt: "雪玉が坂を転がるように、元本のまわりに利息が付き、大きくなった全体にまた利息が付いていく",
    h: 176,
    art: (
      <>
        <path d="M0 129H360" className="vz-base" />
        <Ball x={42} r={22} core={22} />
        <Ball x={132} r={32} core={22} />
        <Ball x={258} r={54} core={22} />
        <path d="M74 112h16m-5-4l5 4l-5 4M176 104h16m-5-4l5 4l-5 4" className="sc-arrow" />
        <text x={42} y={148} textAnchor="middle" className="vz-name">はじめ</text>
        <text x={42} y={166} textAnchor="middle" className="vz-tick">元本だけ</text>
        <text x={132} y={148} textAnchor="middle" className="vz-name">しばらく後</text>
        <text x={132} y={166} textAnchor="middle" className="vz-tick">利息が付く</text>
        <text x={258} y={148} textAnchor="middle" className="vz-name">もっと後</text>
        <text x={258} y={166} textAnchor="middle" className="vz-tick">利息にも利息が付く</text>
        <text x={258} y={50} textAnchor="middle" className="vz-in">利息</text>
        <text x={258} y={109} textAnchor="middle" className="vz-in">元本</text>
      </>
    ),
  },
  "building-views": {
    alt: "同じ2階建ての家を、真上から見ると建築面積、横から見て階ごとの床を足すと延べ面積になる",
    h: 190,
    art: (
      <>
        <text x={88} y={16} textAnchor="middle" className="vz-name">真上から見る</text>
        <path d="M88 24v22m-5-6l5 6l5-6" className="sc-arrow" />
        <rect x={28} y={56} width={120} height={84} className="pl-land" />
        <rect x={52} y={70} width={72} height={54} className="sc-roof" />
        <path d="M52 97h72" className="sc-line" />
        <text x={88} y={160} textAnchor="middle" className="vz-val">建築面積 → 建蔽率</text>
        <text x={88} y={179} textAnchor="middle" className="vz-tick">土地をどれだけ覆うか</text>
        <text x={268} y={16} textAnchor="middle" className="vz-name">階ごとの床を足す</text>
        <path d="M222 72L268 40L314 72z" className="sc-roof" />
        <rect x={232} y={72} width={72} height={33} className="sc-wall" />
        <rect x={232} y={106} width={72} height={34} className="sc-wall" />
        <rect x={232} y={100} width={72} height={6} className="vz-fill s1" />
        <rect x={232} y={134} width={72} height={6} className="vz-fill s1" />
        <text x={268} y={92} textAnchor="middle" className="vz-tick">2階の床</text>
        <text x={268} y={125} textAnchor="middle" className="vz-tick">1階の床</text>
        <path d="M196 140h144" className="vz-base" />
        <text x={268} y={160} textAnchor="middle" className="vz-val">延べ面積 → 容積率</text>
        <text x={268} y={179} textAnchor="middle" className="vz-tick">どれだけ積み重ねるか</text>
      </>
    ),
  },
  "two-owners": {
    alt: "土地と建物は別の不動産なので、持ち主が違うことがある",
    h: 150,
    art: (
      <>
        <rect x={60} y={100} width={150} height={16} className="pl-land" />
        <House x={100} y={100} w={70} h={40} />
        <path d="M182 72h44M214 108h12" className="vz-leader" />
        <text x={232} y={76} className="vz-name">建物の持ち主</text>
        <text x={232} y={112} className="vz-name">土地の持ち主</text>
        <text x={180} y={142} textAnchor="middle" className="vz-tick">登記も、土地と建物で別々にする</text>
      </>
    ),
  },
  "six-fields": {
    alt: "一人のくらしを真ん中に、ライフ、リスク、金融、タックス、不動産、相続の6分野が囲んでいる",
    h: 250,
    art: (
      <>
        <circle cx={180} cy={125} r={84} className="sc-ring" />
        <circle cx={180} cy={112} r={13} className="sc-skin" />
        <path d="M156 152c0-18 10-26 24-26s24 8 24 26z" className="vz-fill s1" />
        <text x={180} y={170} textAnchor="middle" className="vz-name">一人のくらし</text>
        {(
          [
            ["A ライフ", "予定と年金", 180, 26],
            ["B リスク", "保険", 292, 76],
            ["C 金融", "預金と投資", 292, 176],
            ["D タックス", "税金", 180, 226],
            ["E 不動産", "家と土地", 68, 176],
            ["F 相続", "次の世代へ", 68, 76],
          ] as const
        ).map(([a, b, x, y]) => (
          <g key={a}>
            <rect x={x - 54} y={y - 23} width={108} height={46} rx={8} className="sc-card" />
            <text x={x} y={y - 3} textAnchor="middle" className="vz-val">{a}</text>
            <text x={x} y={y + 14} textAnchor="middle" className="vz-tick">{b}</text>
          </g>
        ))}
      </>
    ),
  },
  factors: {
    alt: "まとまったお金は終価係数で将来へ、現価係数でいまへ。積立ては年金終価係数で将来の合計へ、減債基金係数で毎年の額へ。取り崩しは資本回収係数で毎年の額へ、年金現価係数でいまの元本へ",
    h: 306,
    art: (
      <>
        {(
          [
            { y: 0, t: "まとまったお金", go: "終価係数", back: "現価係数", l: [34], r: [52], ln: "いまの元本", rn: "将来の額" },
            { y: 102, t: "積み立てる", go: "年金終価係数", back: "減債基金係数", l: [15, 15, 15, 15], r: [66], ln: "毎年の積立て", rn: "将来の合計" },
            { y: 204, t: "取り崩す", go: "資本回収係数", back: "年金現価係数", l: [56], r: [17, 17, 17, 17], ln: "いまの元本", rn: "毎年の受取り" },
          ] as const
        ).map((g) => {
          const bars = (hs: readonly number[], cx: number, cls: string) =>
            hs.map((h, i) => <rect key={i} x={cx - (hs.length * 18) / 2 + i * 18} y={g.y + 78 - h} width={15} height={h} rx={2} className={`vz-fill ${cls}`} />);
          return (
            <g key={g.t}>
              <text x={0} y={g.y + 13} className="vz-val">{g.t}</text>
              {bars(g.l, 50, "s1")}
              {bars(g.r, 308, "s2")}
              <path d={`M0 ${g.y + 79}H100M258 ${g.y + 79}H358`} className="vz-base" />
              <text x={50} y={g.y + 94} textAnchor="middle" className="vz-tick">{g.ln}</text>
              <text x={308} y={g.y + 94} textAnchor="middle" className="vz-tick">{g.rn}</text>
              <path d={`M116 ${g.y + 44}H240m-6-5l6 5l-6 5M240 ${g.y + 58}H116m6-5l-6 5l6 5`} className="sc-arrow" />
              <text x={178} y={g.y + 36} textAnchor="middle" className="vz-name">{g.go}</text>
              <text x={178} y={g.y + 77} textAnchor="middle" className="vz-name">{g.back}</text>
            </g>
          );
        })}
      </>
    ),
  },
  condo: {
    alt: "マンションの断面。部屋の中は専有部分、廊下・階段・外壁・バルコニーは共用部分、土地を使うのが敷地利用権",
    h: 226,
    art: (
      <>
        <rect x={74} y={20} width={196} height={156} className="vz-fill s2" />
        {[28, 78, 128].map((y, k) => (
          <g key={y}>
            <rect x={116} y={y} width={54} height={40} className="sc-room" />
            <rect x={174} y={y} width={54} height={40} className="sc-room" />
            <text x={143} y={y + 25} textAnchor="middle" className="vz-tick">{3 - k}01</text>
            <text x={201} y={y + 25} textAnchor="middle" className="vz-tick">{3 - k}02</text>
            <path d={`M270 ${y + 40}h26v-16`} className="sc-rail" />
          </g>
        ))}
        <text x={95} y={92} textAnchor="middle" className="vz-in">廊下</text>
        <text x={95} y={108} textAnchor="middle" className="vz-in">階段</text>
        <text x={249} y={100} textAnchor="middle" className="vz-in">外壁</text>
        <rect x={40} y={176} width={280} height={14} className="pl-land" />
        <text x={180} y={187} textAnchor="middle" className="vz-tick">敷地（敷地利用権）</text>
        <text x={284} y={40} className="vz-tick">バルコニー</text>
        <rect x={62} y={205} width={14} height={14} className="sc-room" />
        <text x={82} y={217} className="vz-name">専有部分</text>
        <rect x={190} y={205} width={14} height={14} className="vz-fill s2" />
        <text x={210} y={217} className="vz-name">共用部分</text>
      </>
    ),
  },
  "who-paid": {
    alt: "保険料を払った夫が亡くなり妻が受け取れば相続税、払った夫が自分で受け取れば所得税、払った夫が生きていて子が受け取れば贈与税",
    h: 222,
    art: (
      <>
        {(
          [
            ["夫（払った人）", "亡くなった", "妻", "相続税", true],
            ["夫（払った人）", "妻が亡くなった", "夫自身", "所得税", false],
            ["夫（払った人）", "生きている", "子", "贈与税", false],
          ] as const
        ).map(([from, state, to, tax, dead], k) => {
          const y = k * 74 + 6;
          return (
            <g key={tax}>
              <g className={dead ? "ft-dead" : "ft-heir"}><rect x={1} y={y} width={120} height={54} rx={8} /></g>
              <text x={61} y={y + 23} textAnchor="middle" className="vz-name">{from}</text>
              <text x={61} y={y + 42} textAnchor="middle" className="vz-tick">{state}</text>
              <path d={`M128 ${y + 34}H190m-6-5l6 5l-6 5`} className="sc-arrow" />
              <text x={158} y={y + 24} textAnchor="middle" className="vz-tick">保険金</text>
              <g className="ft-heir"><rect x={197} y={y} width={70} height={54} rx={8} /></g>
              <text x={232} y={y + 32} textAnchor="middle" className="vz-name">{to}</text>
              <text x={284} y={y + 33} className="vz-val" style={{ fontSize: 17 }}>{tax}</text>
            </g>
          );
        })}
      </>
    ),
  },
};
