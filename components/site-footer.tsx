import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 py-10 text-sm text-slate-500">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-3">
        <div>
          <p className="font-black text-slate-300">🧠 Greymatter Upskill</p>
          <p className="mt-2 max-w-xs leading-relaxed">
            Learn. Build. Repeat. A free, FOSS learning platform — courses, playgrounds,
            and progress that survives restarts.
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-400">Platform</p>
          <ul className="mt-2 space-y-1.5">
            <li><Link className="hover:text-slate-300" href="/courses">All courses</Link></li>
            <li><Link className="hover:text-slate-300" href="/paths">Learning paths</Link></li>
            <li><Link className="hover:text-slate-300" href="/playground">Playground</Link></li>
            <li><Link className="hover:text-slate-300" href="/math">Math practice</Link></li>
            <li><Link className="hover:text-slate-300" href="/resources">Resources</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-400">The fine print</p>
          <ul className="mt-2 space-y-1.5">
            <li><Link className="hover:text-slate-300" href="/about">About & FOSS ethos</Link></li>
            <li>MIT licensed — free to fork</li>
            <li>No analytics. No tracking. Progress stays yours.</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
