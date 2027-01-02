// 家系図と相続分。
//   me="夫" spouse="妻:1/2" children="長女:1/4,長男:x>孫A:1/8+孫B:1/8" parents="父:x,母:1/3" siblings="姉:1/8,弟:1/8"
//   「:」のあと … 相続分（1/2 など）／x ＝先に死亡／- ＝相続人ではない／そのほかの言葉（放棄 など）はそのまま出す
//   「>」のあと … その人の子（「+」で並べる）
import { Frame, pair, split } from "./util";

type Person = { name: string; state: string; kids: Person[] };
type Placed = Person & { x: number; y: number; dead: boolean };
const BW = 70;
const BH = 46;
const U = 80;
const ROW = 84;

function parse(s: string): Person {
  const [own, kids] = s.split(">");
  const [name, state] = pair(own.trim());
  if (!name) throw new Error(`FamilyTree の「${s}」に名前がない`);
  return { name, state, kids: kids ? kids.split("+").map((k) => parse(k.trim())) : [] };
}
const leaves = (p: Person) => Math.max(1, p.kids.length);

export function FamilyTree({ title, me, spouse, children, parents, siblings, note }: { title: string; me: string; spouse?: string; children?: string; parents?: string; siblings?: string; note?: string }) {
  const list = (s?: string) => (s ? split(s).map(parse) : []);
  const kids = list(children);
  const sibs = list(siblings);
  const pars = list(parents);
  const sp = spouse ? parse(spouse) : null;

  const top = pars.length || sibs.length ? 1 : 0;
  const yMain = 2 + top * ROW;
  const out: Placed[] = [];
  const lines: string[] = [];
  const put = (p: Person, x: number, y: number, dead = p.state === "x") => out.push({ ...p, x, y, dead });
  const meX = 0;
  put({ name: me, state: "死亡", kids: [] }, meX, yMain, true);
  if (sp) {
    put(sp, meX + U + 24, yMain);
    for (const d of [-2, 2]) lines.push(`M${meX + BW / 2} ${yMain + BH / 2 + d}H${meX + U + 24 - BW / 2}`);
  }

  // 一つの親の下に、子の列を置いて線でつなぐ
  const branch = (ps: Person[], from: number, fromY: number, y: number) => {
    const total = ps.reduce((n, p) => n + leaves(p), 0);
    let x = from - (total * U) / 2;
    const busY = y - 14;
    const xs = ps.map((p) => {
      const w = leaves(p) * U;
      const c = x + w / 2;
      x += w;
      put(p, c, y);
      lines.push(`M${c} ${busY}V${y}`);
      if (p.kids.length) branch(p.kids, c, y + BH, y + ROW);
      return c;
    });
    lines.push(`M${from} ${fromY}V${busY}`, `M${Math.min(from, ...xs)} ${busY}H${Math.max(from, ...xs)}`);
  };
  if (kids.length) branch(kids, sp ? meX + (U + 24) / 2 : meX, sp ? yMain + BH / 2 + 2 : yMain + BH, yMain + ROW);

  if (top) {
    let x = meX - U / 2;
    const xs = [meX];
    for (const s of [...sibs].reverse()) {
      const w = leaves(s) * U;
      const c = x - w / 2;
      x -= w;
      xs.push(c);
      put(s, c, yMain);
      if (s.kids.length) branch(s.kids, c, yMain + BH, yMain + ROW);
    }
    const c = (Math.min(...xs) + meX) / 2;
    const ps = pars.length ? pars : [{ name: "父", state: "x", kids: [] }, { name: "母", state: "x", kids: [] }];
    const busY = yMain - 14;
    ps.forEach((p, i) => put(p, c + (i - (ps.length - 1) / 2) * (U + 12), 2));
    if (ps.length === 2) for (const d of [-2, 2]) lines.push(`M${c - (U + 12) / 2 + BW / 2} ${2 + BH / 2 + d}H${c + (U + 12) / 2 - BW / 2}`);
    lines.push(`M${c} ${ps.length === 2 ? 2 + BH / 2 + 2 : 2 + BH}V${busY}`, `M${Math.min(...xs)} ${busY}H${Math.max(meX, c)}`);
    for (const a of xs) lines.push(`M${a} ${busY}V${yMain}`);
  }

  const minX = Math.min(...out.map((p) => p.x)) - BW / 2 - 2;
  const maxX = Math.max(...out.map((p) => p.x)) + BW / 2 + 2;
  const w = Math.max(360, maxX - minX);
  const ox = minX - (w - (maxX - minX)) / 2;
  const h = Math.max(...out.map((p) => p.y)) + BH + 4;
  const heir = (p: Placed) => /^\d+\/\d+$/.test(p.state);
  const say = (p: Placed) => (p.dead && p.state === "x" ? "先に死亡" : p.state === "-" ? "相続人ではない" : heir(p) ? `相続分${p.state}` : p.state);
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`${ox} 0 ${w} ${h}`} role="img" aria-label={`${title}。${out.map((p) => `${p.name}：${say(p)}`).join("、")}`}>
        <path d={lines.join("")} className="ft-line" />
        {out.map((p, i) => (
          <g key={i} className={p.dead ? "ft-dead" : heir(p) ? "ft-heir" : "ft-other"}>
            <rect x={p.x - BW / 2} y={p.y} width={BW} height={BH} rx={6} />
            <text x={p.x} y={p.y + 19} textAnchor="middle" className="vz-name">{p.name}</text>
            <text x={p.x} y={p.y + 37} textAnchor="middle" className={heir(p) ? "ft-share" : "vz-tick"}>
              {heir(p) ? p.state : p.state === "x" ? "先に死亡" : p.state === "-" ? "－" : p.state}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}
