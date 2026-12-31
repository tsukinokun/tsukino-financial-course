"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchResultList, useSearch } from "@/components/SearchResults";

const LIMIT = 50;

/** ヘッダーの虫眼鏡。押すと検索窓（dialog）が開く。「/」や Ctrl+K でも開ける */
export function SearchBox() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const { ready, error, hits } = useSearch(query, open);

  const show = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
    setOpen(true);
    requestAnimationFrame(() => input.current?.select());
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setActive(-1), [hits]);

  const shown = hits ? Math.min(hits.length, LIMIT) : 0;
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // 変換中の Enter は確定に使う
    if (e.key === "Escape") {
      // type="search" の Esc は入力を消すだけなので、ここで閉じる
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" && shown) {
      e.preventDefault();
      setActive((a) => (a + 1) % shown);
    } else if (e.key === "ArrowUp" && shown) {
      e.preventDefault();
      setActive((a) => (a <= 0 ? shown - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const q = query.trim();
      if (active >= 0 && hits?.[active]) router.push(`/lessons/${hits[active].lesson.s}`);
      else if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
      else return;
      close();
    }
  };

  useEffect(() => {
    if (active >= 0) document.getElementById(`sb-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <>
      <button className="search-toggle" onClick={show} aria-label="講座内を検索する（/ キー）" title="検索（/）">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M10 10l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="search-toggle-text">検索</span>
      </button>
      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="講座内を検索"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <div className="search-panel">
          <div className="search-field">
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="題名・公式・制度・本文から探す（例：繰下げ、係数）"
              aria-label="検索語"
              aria-activedescendant={active >= 0 ? `sb-${active}` : undefined}
              enterKeyHint="search"
            />
            <button type="button" className="search-close" onClick={close} aria-label="検索を閉じる">
              閉じる
            </button>
          </div>
          <div className="search-body" aria-live="polite">
            {error ? (
              <p className="search-note">検索の準備に失敗しました。通信状態を確かめて、開き直してください。</p>
            ) : !ready ? (
              <p className="search-note">検索の準備をしています…</p>
            ) : hits === null ? (
              <p className="search-note">
                空白で区切ると、すべての語を含む回だけを探せます。用語は読み（ひらがな）でも探せます。
              </p>
            ) : hits.length === 0 ? (
              <p className="search-note">「{query.trim()}」に当てはまる回は見つかりませんでした。</p>
            ) : (
              <>
                <p className="search-count">
                  {hits.length}件
                  {hits.length > LIMIT && `（上位${LIMIT}件を表示。Enter ですべて表示）`}
                </p>
                <SearchResultList hits={hits} limit={LIMIT} active={active} onPick={close} idPrefix="sb" />
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
