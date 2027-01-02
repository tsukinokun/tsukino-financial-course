// 本文・テスト・公式カード・数字の台帳の対応を点検する。`npm run check` で実行。
// 別の場所の content を調べるときは CONTENT_DIR を指定する（検査そのもののテスト用）。
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";

const contentDir = path.resolve(process.env.CONTENT_DIR ?? "content");
const lessonDir = path.join(contentDir, "lessons");
const quizDir = path.join(contentDir, "quizzes");
const load = (name) => import(pathToFileURL(path.join(contentDir, name)).href);

const { ALL_LESSONS } = await load("curriculum.ts");
const { CARDS } = await load("cards.ts");
const { FIGURES, AS_OF, AS_OF_1 } = await load("figures.ts");
const { GLOSSARY } = await load("glossary.ts");

let errors = 0;
const err = (m) => {
  errors++;
  console.error("✗ " + m);
};
const unique = (ids, what) => {
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) err(`${what} ${id} が重複している`);
    seen.add(id);
  }
  return seen;
};

/** 「1,219,000円」「24％」「3億5,000万円」などから数を取り出す */
function parseAmount(text) {
  const t = text.replace(/,/g, "").replace(/^－/, "-").replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  const m = t.match(/^(?:約|年額|月額)?\s*(-?)(?:([\d.]+)億)?(?:([\d.]+)万)?([\d.]+)?/);
  if (!m || (!m[2] && !m[3] && !m[4])) return NaN;
  const v = Number(m[2] ?? 0) * 1e8 + Number(m[3] ?? 0) * 1e4 + Number(m[4] ?? 0);
  return m[1] ? -v : v;
}

// slug は進捗の保存キー兼URL。重複は不可
const slugs = unique(ALL_LESSONS.map((l) => l.slug), "slug");
const cardIds = unique(CARDS.map((c) => c.id), "公式カード");
unique(FIGURES.map((f) => f.id), "数字");
const figures = new Map(FIGURES.map((f) => [f.id, f]));

for (const f of FIGURES) {
  if (!/^https:\/\/[^/]+\.(go|or)\.jp\//.test(f.source)) err(`figures.ts: ${f.id} の出典が公的機関の URL ではない`);
}
// 1級だけは基準日が違う（figures.ts の AS_OF_1）
for (const c of CARDS) {
  if (!c.source) err(`cards.ts: ${c.id} に出典がない`);
  const base = c.grade === 1 ? AS_OF_1 : AS_OF;
  if (c.asOf && c.asOf !== base) err(`cards.ts: ${c.id} の基準日（${c.asOf}）が講座の基準日（${base}）と違う`);
}

// 図の部品と、使ってよい属性（! は必須）。属性の書き間違いは画面に何も出ないことがあるので、ここで止める
const VISUALS = {
  Parties: "title nodes! edges note",
  Timeline: "title items! note",
  Flow: "title steps! note",
  Compare: "title heads! left! right! note",
  LineChart: "title! series! x! y! unit xticks xnames ymin ymax line concept values note",
  BarChart: "title! items! parts unit max note",
  Waterfall: "title! items! unit note",
  StepChart: "title! steps! max! at x note",
  LoanChart: "title! amount! rate! years! note",
  FamilyTree: "title! me! spouse children parents siblings note",
  Bands: "title! rows! x xticks! xnames note",
  Balance: "title! heads! left! right! unit note",
  Plot: "title! kind! size! note",
  Layers: "title! cols rows! note",
  Sheet: "title! doc! rows! note",
  Scene: "title! name! note",
  Practice: "q!",
};
const sceneSrc = fs.readFileSync(path.resolve("components/scenes/index.tsx"), "utf8");
const scenes = new Set([...sceneSrc.slice(sceneSrc.indexOf("export const SCENES")).matchAll(/^  "?([a-z][a-z0-9-]*)"?: \{$/gm)].map((m) => m[1]));
let visuals = 0;
function checkVisuals(slug, content) {
  for (const [, name, body] of content.matchAll(/<([A-Z]\w*)((?:[^"'>]|"[^"]*")*)>/g)) {
    const spec = VISUALS[name];
    if (!spec) continue;
    if (name !== "Practice") visuals++;
    const got = [...body.replace(/"[^"]*"/g, '""').matchAll(/([A-Za-z]\w*)/g)].map((m) => m[1]);
    const want = spec.split(" ");
    for (const a of got) if (!want.some((w) => w.replace("!", "") === a)) err(`${slug}: <${name}> に使えない属性 ${a} がある`);
    for (const w of want) if (w.endsWith("!") && !got.includes(w.slice(0, -1))) err(`${slug}: <${name}> に ${w.slice(0, -1)} がない`);
    checkValues(slug, name, body);
    const scene = name === "Scene" && body.match(/name="([^"]*)"/)?.[1];
    if (scene && !scenes.has(scene)) err(`${slug}: 挿絵 ${scene} が components/scenes にない`);
  }
}

// 区切り方は components/Diagram.tsx の split と同じ（数の3桁区切りのコンマでは切らない）
const split = (t = "") => t.split(/(?<!\d),|,(?!\d{3}(?!\d))/).map((x) => x.trim()).filter(Boolean);
/** 棒・滝・バランスの図の値が数か。「800万円まで:15,800万円超:23」のようなコンマの取り違えもここで見つかる */
function checkValues(slug, name, body) {
  const attr = (a) => body.match(new RegExp(`\\b${a}="([^"]*)"`))?.[1];
  const rows = (a) => split(attr(a)).map((x) => [x.split(":")[0], x.slice(x.indexOf(":") + 1).trim(), x.includes(":")]);
  const bad = ([n, v, ok], count) => {
    const vs = v.replace(/,/g, "").split(/\s+/);
    if (!ok || vs.length !== count || vs.some((x) => x === "" || !Number.isFinite(Number(x)))) err(`${slug}: <${name}> の「${n}」の値「${v}」が正しくない`);
  };
  if (name === "BarChart") rows("items").forEach((r) => bad(r, split(attr("parts")).length || 1));
  if (name === "Waterfall") rows("items").forEach((r) => r[1] !== "=" && bad(r, 1));
  if (name === "Balance") {
    const sums = ["left", "right"].map((a) => rows(a).reduce((t, r) => (bad(r, 1), t + Number(r[1].replace(/,/g, ""))), 0));
    if (Math.abs(sums[0] - sums[1]) > 1e-6) err(`${slug}: <Balance> の左右の合計が違う（${sums.join(" と ")}）`);
  }
}

const usedCards = new Map();
const usedFigures = new Set();
let calcs = 0;
const files = fs.readdirSync(lessonDir).filter((f) => f.endsWith(".mdx"));

for (const file of files) {
  const slug = file.replace(/\.mdx$/, "");
  if (!slugs.has(slug)) err(`${slug}: curriculum.ts に slug がない`);
  const grade1 = slug.startsWith("fp1-");
  const base = grade1 ? AS_OF_1 : AS_OF;
  const { data, content } = matter(fs.readFileSync(path.join(lessonDir, file), "utf8"));
  if (!data.asOf) err(`${slug}: frontmatter に asOf がない`);
  else if (data.asOf !== base) err(`${slug}: 基準日（${data.asOf}）が講座の基準日（${base}）と違う`);
  const stray = content.match(/^(?:\d+\. |- )?(?:[TY] |!(?:formula|calc|point|caution|update|term|article|sum)\b).*/m);
  if (stray) err(`${slug}: 原稿の記号が残っている「${stray[0].slice(0, 30)}」`);
  const bold = content.match(/="[^"\n]*\*\*[^"\n]*"/);
  if (bold) err(`${slug}: 属性の中に太字の記号がある（そのまま表示される）「${bold[0].slice(0, 40)}」`);
  if (!content.includes("<Summary>")) err(`${slug}: 「今日のまとめ」がない`);
  checkVisuals(slug, content);
  if (data.card) {
    if (!cardIds.has(data.card)) err(`${slug}: 公式カード ${data.card} が cards.ts にない`);
    if (usedCards.has(data.card)) err(`${slug}: 公式カード ${data.card} は ${usedCards.get(data.card)} でも使われている`);
    usedCards.set(data.card, slug);
  }

  const qf = path.join(quizDir, `${slug}.json`);
  if (!fs.existsSync(qf)) {
    err(`${slug}: テスト ${slug}.json がない`);
    continue;
  }
  const quizText = fs.readFileSync(qf, "utf8");
  const { questions } = JSON.parse(quizText);
  if (questions.length !== 5) err(`${slug}: テストが${questions.length}問（5問にする）`);
  questions.forEach((q, i) => {
    const at = `${slug} 第${i + 1}問`;
    if (!q.q || !q.explanation) err(`${at}: 問題文か解説がない`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) return err(`${at}: answer が選択肢の範囲外`);
    const ox = q.choices.join() === "○,×";
    if (/^fp[12]-/.test(slug) && !ox && q.choices.length !== 4) err(`${at}: 選択肢が${q.choices.length}つ（2級・1級は4つにする）`);
    if (new Set(q.choices).size !== q.choices.length) err(`${at}: 同じ選択肢がある`);
    // 計算問題の検算（円未満は四捨五入。小数の答えは表示の桁まで）
    if (q.calc !== undefined) {
      calcs++;
      if (!/^[\d.+\-*/() ]+$/.test(q.calc)) return err(`${at}: calc に使えない文字がある`);
      const got = Function(`"use strict";return (${q.calc})`)();
      const text = q.choices[q.answer];
      const want = parseAmount(text);
      const digits = /万|億/.test(text) ? 0 : (text.match(/\d\.(\d+)/)?.[1].length ?? 0);
      if (Number.isNaN(want) || Math.abs(got - want) > 0.5 * 10 ** -digits + 1e-6) err(`${at}: 検算が合わない（式 ${got}、選択肢「${text}」）`);
    }
  });

  // 数字の照合：台帳の今の値が、本文かテストに書かれているか
  for (const id of data.figures ?? []) {
    const f = figures.get(id);
    if (!f) {
      err(`${slug}: 数字 ${id} が figures.ts にない`);
      continue;
    }
    usedFigures.add(id);
    if (grade1 && f.grade1 === undefined) err(`${slug}: 数字 ${id} は、1級の基準日（${AS_OF_1}）の値をまだ確かめていない`);
    const value = grade1 && f.grade1 && f.grade1 !== "same" ? f.grade1 : f.value;
    if (!content.includes(value) && !quizText.includes(value)) err(`${slug}: 「${f.name}」の今の値「${value}」が本文にもテストにもない（書き直しが必要）`);
    if (f.later && f.later.value !== value && !content.includes(f.later.value)) err(`${slug}: 「${f.name}」は${f.later.from}に「${f.later.value}」へ変わるが、本文に説明がない`);
    if (!grade1 && data.asOf && data.asOf !== f.asOf) err(`${slug}: 基準日（${data.asOf}）と数字 ${id} の基準日（${f.asOf}）が違う`);
  }
}

for (const f of fs.readdirSync(quizDir)) if (!files.includes(f.replace(/\.json$/, ".mdx"))) err(`${f}: 対応する本文がない`);

// 振り仮名の辞書：読みはひらがなだけ、空の語は不可
for (const [word, reading] of Object.entries(GLOSSARY)) {
  if (!word.trim()) err(`glossary.ts: 空の用語がある`);
  if (!/^[ぁ-ゖー・]+$/.test(reading)) err(`glossary.ts: 「${word}」の読み「${reading}」がひらがなだけになっていない`);
}

for (const id of cardIds) if (!usedCards.has(id)) console.warn(`△ 公式カード ${id} はどのレッスンでも使われていない`);

console.log(
  errors
    ? `\n${errors}件の問題があります`
    : `✓ ${files.length}回分すべて問題なし（全${ALL_LESSONS.length}回、検算${calcs}問、使用中の数字${usedFigures.size}件、図${visuals}個）`,
);
process.exit(errors ? 1 : 0);
