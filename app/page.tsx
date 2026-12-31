import Link from "next/link";
import { PARTS, ALL_LESSONS } from "@/content/curriculum";
import { isPublished, publishedLessons, cardToLesson } from "@/lib/content";
import { CourseIndex, type IndexPart } from "@/components/CourseIndex";
import { TeacherFigure } from "@/components/Teacher";

export default function Home() {
  const published = publishedLessons();
  const first = published[0];
  const totalCards = Object.keys(cardToLesson()).length;

  const index: IndexPart[] = PARTS.map((p) => ({
    id: p.id,
    no: p.no,
    grade: p.grade,
    title: p.title,
    description: p.description,
    subjects: p.subjects.map((s) => ({
      id: s.id,
      title: s.title,
      emoji: s.emoji,
      chapters: s.chapters.map((c, ci) => ({
        id: c.id,
        no: ci + 1,
        title: c.title,
        description: c.description,
        lessons: c.lessons.map((l) => ({
          slug: l.slug,
          emoji: l.emoji,
          title: l.title,
          subtitle: l.subtitle,
          number: ALL_LESSONS.find((x) => x.slug === l.slug)!.number,
          published: isPublished(l.slug),
        })),
      })),
    })),
  }));

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <div className="desk-sign">
            <span className="desk-sign-lamp" aria-hidden="true" />
            <span>1番窓口</span>
            <span className="desk-sign-status">相談受付中</span>
          </div>
          <h1>
            ゼロから、
            <br />
            FP1級まで。
          </h1>
          <p>
            お金のことを一度も学んだことがない人のための講座です。FPのつきの。先生に相談するように、3級、2級、1級へと一歩ずつ進みます。
            丸暗記ではなく「なぜそうなるのか」と「自分で計算できること」を大切にします。
          </p>
          <p>各回の最後の確認テストに合格すると、公式や制度の要点をまとめた「公式カード」が手に入ります。</p>
          {first && (
            <Link href={`/lessons/${first.slug}`} className="btn btn-primary btn-large">
              第1回から始める ▶
            </Link>
          )}
        </div>
        <div className="hero-figure desk-stage" aria-label="相談窓口に立つつきの。先生">
          <TeacherFigure height={430} />
          <div className="desk-counter" aria-hidden="true">
            <span className="desk-nameplate">FP　つきの。</span>
          </div>
        </div>
      </section>

      <CourseIndex parts={index} totalLessons={ALL_LESSONS.length} publishedCount={published.length} totalCards={totalCards} />
    </>
  );
}
