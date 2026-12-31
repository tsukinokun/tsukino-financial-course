"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchResultList, useSearch } from "@/components/SearchResults";

/** /search?q=… のページ。入力した語は URL にも反映する */
export function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const urlQ = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQ);
  const { ready, error, hits } = useSearch(query);

  // ヘッダーの検索窓から別の語で来たとき
  useEffect(() => setQuery(urlQ), [urlQ]);

  useEffect(() => {
    const q = query.trim();
    if (q === urlQ.trim()) return;
    const t = setTimeout(() => router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false }), 400);
    return () => clearTimeout(t);
  }, [query, urlQ, pathname, router]);

  return (
    <div className="search-page">
      <input
        type="search"
        className="search-page-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="題名・公式・制度・本文から探す（例：繰下げ、係数）"
        aria-label="検索語"
        autoFocus
        enterKeyHint="search"
      />
      <div aria-live="polite">
        {error ? (
          <p className="search-note">検索の準備に失敗しました。ページを読み込み直してください。</p>
        ) : !ready ? (
          <p className="search-note">検索の準備をしています…</p>
        ) : hits === null ? (
          <p className="search-note">空白で区切ると、すべての語を含む回だけを探せます。用語は読み（ひらがな）でも探せます。</p>
        ) : hits.length === 0 ? (
          <p className="search-note">「{query.trim()}」に当てはまる回は見つかりませんでした。</p>
        ) : (
          <>
            <p className="search-count">{hits.length}件</p>
            <SearchResultList hits={hits} />
          </>
        )}
      </div>
    </div>
  );
}
