import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <Link href="/" className="text-sm font-extrabold tracking-tight text-slate-900">Connect Tech</Link>
          <p className="mt-1 text-xs text-slate-500">Learn a skill. Share what you know.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5 text-emerald-700"><ShieldCheck className="h-4 w-4" aria-hidden="true" />Peer-led learning</span>
          <Link href="/discover" className="transition-colors hover:text-blue-700">Find a peer <ArrowUpRight className="ml-0.5 inline h-3.5 w-3.5" aria-hidden="true" /></Link>
          <Link href="/assessments" className="transition-colors hover:text-blue-700">Skill assessments</Link>
          <span className="font-medium text-slate-500">© {new Date().getFullYear()} Connect Tech</span>
        </nav>
      </div>
    </footer>
  );
}
