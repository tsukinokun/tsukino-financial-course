// 先生のドット絵。全身は public/images/tsukino.png、会話用の顔は public/images/tsukino-face.png。

/** 全身の立ち絵 */
export function TeacherFigure({ height = 260 }: { height?: number }) {
  return (
    <div className="teacher-figure" style={{ height }}>
      <img src="/images/tsukino.png" alt="FPのつきの。先生" className="pixel" style={{ height }} />
    </div>
  );
}

/** 会話のアイコン。元の絵はやや左向きなので、右に吹き出しがあるときは左右反転して吹き出しの方を向かせる。 */
export function TeacherFace({ size = 64, facing = "right" }: { size?: number; facing?: "left" | "right" }) {
  return (
    <div
      className="teacher-face pixel"
      role="img"
      aria-label="つきの。先生"
      style={{
        width: size,
        height: size,
        backgroundImage: "url(/images/tsukino-face.png)",
        backgroundSize: "100% auto",
        transform: facing === "right" ? "scaleX(-1)" : undefined,
      }}
    />
  );
}
