import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ClaimCertificateButton } from "@/components/certificates/claim-button";
import { CapstoneChecklist } from "@/components/app/capstone-checklist";
import { MarkdownBody } from "@/components/app/markdown-body";
import { COURSES } from "@/content";
import { courseById } from "@/lib/content/schema";

export function generateStaticParams() {
  return COURSES.map((c) => ({ courseId: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ courseId: string }> }): Promise<Metadata> {
  const { courseId } = await params;
  return { title: `Capstone — ${courseById(courseId)?.title ?? courseId}` };
}

export default async function CapstonePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const course = courseById(courseId);
  if (!course) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link className="hover:text-slate-300" href={`/courses/${course.id}`}>{course.title}</Link>
        {" / "}
        <span className="text-slate-400">capstone</span>
      </nav>
      <header className="mt-3">
        <h1 className="text-3xl font-black text-slate-50">🎓 {course.capstone.title}</h1>
        <p className="mt-1 text-slate-400">The final build of {course.title} — worth +25 XP.</p>
      </header>
      <div className="mt-6">
        <MarkdownBody source={course.capstone.brief} />
      </div>
      <section className="mt-6 rounded-xl border border-slate-700/60 bg-slate-900/60 p-5">
        <CapstoneChecklist courseId={course.id} checklist={course.capstone.checklist} />
      </section>
      <section className="mt-8 rounded-xl border border-teal-500/30 bg-teal-500/5 p-5">
        <h2 className="font-bold text-slate-100">🏅 Certificate</h2>
        <p className="mt-1 mb-3 text-sm text-slate-400">
          Complete every lesson plus this capstone to claim a verifiable certificate —
          it comes with a public code anyone can check.
        </p>
        <ClaimCertificateButton courseId={course.id} />
      </section>
    </article>
  );
}
