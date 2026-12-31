"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadIndex, search, type PreparedIndex, type SearchHit } from "@/lib/search";

/** 検索語から結果を出す。索引の読み込みと、入力の少しの待ち（debounce）をまとめる */
export function useSearch(query: string, enabled = true) {
  const [index, setIndex] = useState<PreparedIndex | null>(null);
  const [error, setError] = useState(false);
  const [hits, setHits] = useState<SearchHit[] | null>(null);

  useEffect(() => {
    if (!enabled || index) return;
    let alive = true;
    loadIndex()
      .then((ix) => alive && setIndex(ix))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [enabled, index]);

  useEffect(() => {
    if (!index) return;
    const q = query.trim();
    if (!q) {
      setHits(null);
      return;
    }
    const t = setTimeout(() => setHits(search(index, q)), 120);
    return () => clearTimeout(t);
  }, [index, query]);

  return { ready: index !== null, error, hits: query.trim() ? hits : null };
}

export function SearchResultList({
  hits,
  limit,
  active = -1,
  onPick,
  idPrefix = "sr",
}: {
  hits: SearchHit[];
  limit?: number;
  active?: number;
  onPick?: () => void;
  idPrefix?: string;
}) {
  const shown = limit ? hits.slice(0, limit) : hits;
  return (
    <ol className="search-results" role="listbox">
      {shown.map((h, i) => (
        <li key={h.lesson.s} id={`${idPrefix}-${i}`} role="option" aria-selected={i === active}>
          <Link href={`/lessons/${h.lesson.s}`} className={`search-hit${i === active ? " is-active" : ""}`} onClick={onPick}>
            <span className="search-hit-meta">
              {h.lesson.sub}　第{h.lesson.n}回
            </span>
            <span className="search-hit-title">{h.lesson.t}</span>
            {h.label && h.label !== h.lesson.t && <span className="search-hit-label">{h.label}</span>}
            {h.snippet && (
              <span className="search-hit-snippet">
                {h.snippet.before}
                <mark>{h.snippet.match}</mark>
                {h.snippet.after}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
