import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { certificates } from "@/db/schema";
import { courseById } from "@/lib/content/schema";

export const dynamic = "force-dynamic"; // DB read; short-cacheable in front (docs 03 §8)

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Certificate ${code}`, robots: { index: false } };
}

export default async function CertificateVerifyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const rows = await db.select().from(certificates).where(eq(certificates.code, code));
  const cert = rows[0];
  const course = cert ? courseById(cert.courseId) : undefined;

  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      {cert ? (
        <div className="rounded-2xl border border-teal-500/50 bg-teal-500/5 p-10">
          <p className="text-6xl" aria-hidden>✅</p>
          <h1 className="mt-4 text-2xl font-black text-teal-200">Verified</h1>
          <p className="mt-3 text-slate-300">
            This certificate is real. Greymatter Upskill confirms that
          </p>
          <p className="mt-4 text-xl font-black text-slate-100">{cert.name}</p>
          <p className="text-sm text-slate-400">completed</p>
          <p className="mt-1 text-lg font-bold text-violet-300">
            {course?.icon} {course?.title ?? cert.courseId}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            issued {cert.issuedAt.toISOString().slice(0, 10)} · code{" "}
            <code className="font-mono">{cert.code}</code>
          </p>
          <div className="mt-6">
            <Link className="text-sm text-violet-300 underline" href={`/courses/${cert.courseId}`}>
              see the course →
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-10">
          <p className="text-6xl" aria-hidden>🔍</p>
          <h1 className="mt-4 text-2xl font-black text-slate-200">Not found</h1>
          <p className="mt-3 text-slate-400">
            No certificate matches this code. Codes are issued only after the server verifies
            every lesson of a course is complete — if you received one, check for typos.
          </p>
        </div>
      )}
    </div>
  );
}
