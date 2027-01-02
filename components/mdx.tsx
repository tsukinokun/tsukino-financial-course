import type { ReactNode } from "react";
import { TeacherFace } from "./Teacher";
import { Parties, Timeline, Flow, Compare } from "./Diagram";
import * as visual from "./visual";

// レッスン本文 (MDX) で使える部品。

export function Talk({ who, children }: { who: "tsukino" | "you"; children: ReactNode }) {
  const t = who === "tsukino";
  return (
    <div className={`talk ${t ? "talk-tsukino" : "talk-you"}`}>
      {/* アイコンはつきの。先生だけ。「あなた」は吹き出しのみ */}
      {t && (
        <div className="talk-icon">
          <TeacherFace />
        </div>
      )}
      <div className="talk-bubble">
        <div className="talk-name">{t ? "つきの。先生" : "あなた"}</div>
        <div className="talk-body">{children}</div>
      </div>
    </div>
  );
}

function Block({ kind, tag, title, children }: { kind: string; tag: string; title?: ReactNode; children: ReactNode }) {
  return (
    <section className={`block ${kind}-block`}>
      <div className="block-head">
        <span className="block-tag">{tag}</span> {title && <b>{title}</b>}
      </div>
      <div>{children}</div>
    </section>
  );
}

/** 制度の根拠になる法令。no は「27条」など。要約で書くときは文言をそのまま引いたように見せない。 */
export function Article({ law, no, children }: { law: string; no: string; children: ReactNode }) {
  return (
    <Block kind="article" tag="根拠" title={`${law} ${no}`}>
      {children}
    </Block>
  );
}

/** 覚える公式。children に式を書く。 */
export function Formula({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Block kind="formula" tag="公式" title={name}>
      {children}
    </Block>
  );
}

/** 計算の手順。children に番号つきリストで、電卓に打つ順番を書く。 */
export function Calc({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Block kind="calc" tag="電卓" title={title}>
      {children}
    </Block>
  );
}

export function Term({ word, reading, children }: { word: string; reading?: string; children: ReactNode }) {
  return (
    <Block
      kind="term"
      tag="用語"
      title={
        <>
          {word}
          {reading && <span className="reading">（{reading}）</span>}
        </>
      }
    >
      {children}
    </Block>
  );
}

export function Point({ children }: { children: ReactNode }) {
  return (
    <Block kind="point" tag="ここがポイント">
      {children}
    </Block>
  );
}

export function Caution({ children }: { children: ReactNode }) {
  return (
    <Block kind="caution" tag="注意">
      {children}
    </Block>
  );
}

/** 試験の基準日のあとで変わった（変わる）数字。試験の答えと今の制度が違うときに使う。 */
export function Update({ children }: { children: ReactNode }) {
  return (
    <Block kind="update" tag="今の制度では">
      {children}
    </Block>
  );
}

export function Summary({ children }: { children: ReactNode }) {
  return (
    <section className="summary">
      <p className="summary-eyebrow">ご提案のまとめ</p>
      <h2>今日のまとめ</h2>
      <span className="summary-seal" aria-hidden="true">相談済</span>
      {children}
    </section>
  );
}

export const mdxComponents = { Talk, Article, Formula, Calc, Term, Point, Caution, Update, Summary, Parties, Timeline, Flow, Compare, ...visual };
