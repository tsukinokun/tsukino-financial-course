// 検索のロジック。ブラウザで索引（/search-index.json）を読み込んで使う。

export type SearchLesson = {
  s: string; // slug
  n: number; // 第N回
  t: string; // 題名
  st: string; // 副題
  sub: string; // 科目
  ch: string; // 章
  h: string[]; // 見出し
  c: string[]; // 公式・カード名
  a: string[]; // 根拠（法令名と条番号）
  b: string; // 本文
};

export type SearchIndex = { lessons: SearchLesson[]; readings: [yomi: string, term: string][] };

export type SearchHit = {
  lesson: SearchLesson;
  score: number;
  label?: string; // 一致した見出し・公式・制度
  snippet?: { before: string; match: string; after: string };
};

/** 文字数を変えない正規化：全角英数→半角、カタカナ→ひらがな、英字の小文字化 */
export function normalize(s: string): string {
  let out = "";
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (c >= 0xff01 && c <= 0xff5e) out += String.fromCharCode(c - 0xfee0).toLowerCase();
    else if (c >= 0x30a1 && c <= 0x30f6) out += String.fromCharCode(c - 0x60);
    else if (c === 0x3000) out += " ";
    else out += ch.toLowerCase();
  }
  return out;
}

type Prepared = {
  lesson: SearchLesson;
  t: string;
  st: string;
  meta: string;
  h: string[];
  c: string[];
  a: string[];
  b: string;
};

export type PreparedIndex = { items: Prepared[]; readings: Map<string, string[]> };

export function prepare(index: SearchIndex): PreparedIndex {
  const readings = new Map<string, string[]>();
  for (const [yomi, term] of index.readings) {
    const k = normalize(yomi);
    readings.set(k, [...(readings.get(k) ?? []), normalize(term)]);
  }
  return {
    readings,
    items: index.lessons.map((l) => ({
      lesson: l,
      t: normalize(l.t),
      st: normalize(l.st),
      meta: normalize(`${l.sub} ${l.ch}`),
      h: l.h.map(normalize),
      c: l.c.map(normalize),
      a: l.a.map(normalize),
      b: normalize(l.b),
    })),
  };
}

/** 検索語を語ごとに分け、読み（ひらがな）なら対応する漢字の用語も候補にする */
export function parseQuery(q: string, readings: Map<string, string[]>): string[][] {
  return normalize(q)
    .replace(/第(\d)/g, "$1")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [w, ...(readings.get(w) ?? [])]);
}

/** needle の位置。数字で始まる語は、直前が数字の所を飛ばす（「94条」で「494条」に当たらないように） */
function find(hay: string, needle: string, from = 0): number {
  const digit = needle.charCodeAt(0) >= 48 && needle.charCodeAt(0) <= 57;
  let i = hay.indexOf(needle, from);
  while (digit && i > 0) {
    const c = hay.charCodeAt(i - 1);
    if (c < 48 || c > 57) break;
    i = hay.indexOf(needle, i + 1);
  }
  return i;
}

const has = (hay: string, needle: string) => find(hay, needle) !== -1;

function count(hay: string, needle: string, max: number): number {
  let n = 0;
  let i = find(hay, needle);
  while (i !== -1 && n < max) {
    n++;
    i = find(hay, needle, i + needle.length);
  }
  return n;
}

const SNIPPET = 40;

export function search(index: PreparedIndex, q: string): SearchHit[] {
  const words = parseQuery(q, index.readings);
  if (words.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const it of index.items) {
    let score = 0;
    let label: string | undefined;
    let ok = true;
    for (const alts of words) {
      let best = 0;
      for (const w of alts) {
        let s = 0;
        if (has(it.t, w)) s += it.t === w ? 150 : 100;
        if (has(it.st, w)) s += 30;
        if (has(it.meta, w)) s += 10;
        const hi = it.h.findIndex((x) => has(x, w));
        if (hi !== -1) {
          s += 30;
          label ??= it.lesson.h[hi];
        }
        const ci = it.c.findIndex((x) => has(x, w));
        if (ci !== -1) {
          s += 30;
          label ??= it.lesson.c[ci];
        }
        const ai = it.a.findIndex((x) => has(x, w));
        if (ai !== -1) {
          s += 30;
          label ??= it.lesson.a[ai];
        }
        s += count(it.b, w, 10) * 2;
        best = Math.max(best, s);
      }
      if (best === 0) {
        ok = false;
        break;
      }
      score += best;
    }
    if (!ok) continue;
    hits.push({ lesson: it.lesson, score, label, snippet: snippet(it, words) });
  }
  return hits.sort((x, y) => y.score - x.score || x.lesson.n - y.lesson.n);
}

function snippet(it: Prepared, words: string[][]): SearchHit["snippet"] {
  for (const alts of words) {
    for (const w of alts) {
      const i = find(it.b, w);
      if (i === -1) continue;
      const raw = it.lesson.b;
      const start = Math.max(0, i - SNIPPET);
      const end = Math.min(raw.length, i + w.length + SNIPPET);
      return {
        before: (start > 0 ? "…" : "") + raw.slice(start, i),
        match: raw.slice(i, i + w.length),
        after: raw.slice(i + w.length, end) + (end < raw.length ? "…" : ""),
      };
    }
  }
  return undefined;
}

// 索引は最初に必要になったときに一度だけ取りに行く
let loading: Promise<PreparedIndex> | null = null;
export function loadIndex(): Promise<PreparedIndex> {
  loading ??= fetch("/search-index.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<SearchIndex>;
    })
    .then(prepare)
    .catch((e) => {
      loading = null;
      throw e;
    });
  return loading;
}
