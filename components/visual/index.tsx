import { SCENES } from "../scenes";
import { Frame } from "./util";
export { LineChart, BarChart, Waterfall, StepChart, LoanChart } from "./Charts";
export { FamilyTree } from "./FamilyTree";
export { Bands, Balance } from "./Bands";
export { Plot } from "./Plot";
export { Layers, Sheet, Practice } from "./Blocks";

/** 場面の挿絵。name は components/scenes/index.tsx にあるもの */
export function Scene({ name, title, note }: { name: string; title: string; note?: string }) {
  const s = SCENES[name];
  if (!s) throw new Error(`Scene「${name}」は components/scenes にない`);
  return (
    <Frame title={title} note={note}>
      <svg className="vz" viewBox={`0 0 360 ${s.h}`} role="img" aria-label={s.alt}>{s.art}</svg>
    </Frame>
  );
}
