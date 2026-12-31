import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { DotGothic16 } from "next/font/google";
import { ThemeToggle, themeInitScript } from "@/components/ThemeToggle";
import { AccountButton } from "@/components/AccountButton";
import { SearchBox } from "@/components/SearchBox";
import { Ticker } from "@/components/Ticker";
import { CoinEmblem } from "@/components/Emblem";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

const dot = DotGothic16({ weight: "400", subsets: ["latin"], variable: "--font-dot", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}｜${SITE_TAGLINE}`, template: `%s｜${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["FP", "ファイナンシャルプランナー", "FP技能検定", "FP3級", "FP2級", "FP1級", "独学", "初心者", "年金", "保険", "税金", "相続", "無料講座"],
  authors: [{ name: "つきの。" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: SITE_NAME,
    url: "/",
    title: `${SITE_NAME}｜${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}｜${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1f3a68" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1b31" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={dot.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="site-title">
              <CoinEmblem />
              <span className="site-title-text">
                <span className="site-title-ja">つきの。金融講座</span>
                <span className="site-title-en">TSUKINO MONEY SCHOOL</span>
              </span>
            </Link>
            <nav className="site-nav">
              <Link href="/">講座一覧</Link>
              <Link href="/collection">公式カード帳</Link>
              <SearchBox />
              <AccountButton />
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <Ticker />
        <main className="container main">{children}</main>
        <footer className="site-footer">
          <div className="container">
            <p>
              この講座はFP技能検定の学習を目的としたもので、個別の資産運用・保険・税金・相続についての助言ではありません。実際のご判断は、税理士・弁護士・金融機関などの専門家や公的窓口に確認してください。
              数字や制度は、各回に記した基準日時点のものです。
            </p>
            <p>
              日本FP協会、金融財政事情研究会とは関係のない、個人の学習サイトです。試験の最新情報は両団体の発表で確認してください。
            </p>
            <p className="footer-close">
              <CoinEmblem size={18} /> 本日の窓口は終了しました。またどうぞ <CoinEmblem size={18} />
            </p>
            <p>© つきの。</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
