import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl" aria-hidden>🧭</p>
      <h1 className="mt-4 text-2xl font-black text-slate-100">This page drifted off the map</h1>
      <p className="mt-2 text-slate-400">The lesson or course you were looking for doesn&apos;t exist.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-bold text-white" href="/courses">
          Browse courses
        </Link>
        <Link className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-bold text-slate-300" href="/">
          Home
        </Link>
      </div>
    </div>
  );
}
