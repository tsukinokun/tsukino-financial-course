// 相談窓口らしさを出す小さな紋章（コインと電卓の「FP」バッジ）。装飾なので読み上げない。
export function CoinEmblem({ size = 34 }: { size?: number }) {
  return (
    <svg className="emblem" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="16" cy="16" r="11.2" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 1.6" />
      <path d="M8.5 22 V10 H15 M8.5 15.7 H14 M18 22 V10 H21.2 A3.4 3.4 0 0 1 21.2 16.9 H18" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}
