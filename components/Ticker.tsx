import { TICKER_FIGURES } from "@/content/figures";

// ヘッダー下を流れる「今日のお金の数字」。数字は content/figures.ts（出典つき）から取る。
export function Ticker() {
  const items = [...TICKER_FIGURES, ...TICKER_FIGURES];
  return (
    <div className="ticker" aria-label="今日のお金の数字">
      <div className="ticker-label">今日のお金の数字</div>
      <div className="ticker-window">
        <div className="ticker-track">
          {items.map((f, i) => (
            <span key={i} className="ticker-item" aria-hidden={i >= TICKER_FIGURES.length}>
              {f.name} <b>{f.value}</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
