import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "@/components/SearchPage";

export const metadata: Metadata = {
  title: "講座内検索",
  description: "つきの。金融講座の全回から、題名・公式・制度・本文を検索します。",
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <>
      <p className="lesson-label">SEARCH</p>
      <h1 className="lesson-h1">講座内検索</h1>
      <Suspense fallback={<p className="search-note">検索の準備をしています…</p>}>
        <SearchPage />
      </Suspense>
    </>
  );
}
