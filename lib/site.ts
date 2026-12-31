// サイト全体の基本情報（SEO・OGP・sitemap で使う）
// 公開する URL が決まったら、環境変数 NEXT_PUBLIC_SITE_URL に入れるか、ここを書き換える。
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://tsukino-financial-course.vercel.app";
export const SITE_NAME = "つきの。金融講座";
export const SITE_TAGLINE = "ゼロからFP1級まで";
export const SITE_DESCRIPTION =
  "お金のことを学んだことのない人が、FP技能検定3級・2級・1級へ一歩ずつ進める無料講座。FPのつきの。先生との会話で、理由と計算のしかたから学びます。確認テストに合格すると公式カードが集まります。";

// SNS共有用の画像（1200×630）。各ページの openGraph で明示して、ページごとの設定でも消えないようにする
export const OG_IMAGE = { url: "/images/og.png", width: 1200, height: 630, alt: "つきの。金融講座：ゼロから、FP1級まで。" };
