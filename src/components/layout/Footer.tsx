import Link from "next/link";
import { ShieldCheck, Sparkles, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-slate-200/80 bg-white py-8 text-slate-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="font-extrabold text-slate-900">ConnectTech</span>
            <span>&copy; {new Date().getFullYear()} — Peer-to-Peer Student Guidance Platform</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1 text-emerald-600 font-semibold">
              <ShieldCheck className="h-4 w-4" /> Verified Student Network
            </span>
            <Link href="/discover" className="hover:text-blue-600 transition-colors">
              Discover Mentors
            </Link>
            <Link href="/assessments" className="hover:text-blue-600 transition-colors">
              Assessments
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
