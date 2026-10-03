import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Search,
  BookOpen,
  MessageSquare,
  Star,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Code,
  Users,
  Award,
  UserCheck,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-white to-[#F8FAFC] border-b border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold tracking-wide uppercase">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Student Skill-Sharing & Peer Mentorship
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                Learn Skills from Peers. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  Guide Others to Excel.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
                Connect Tech connects college students who want to learn new technical skills with verified peer mentors. Request guidance, complete interactive learning sessions, and build trusted ratings.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
                <Link
                  href="/discover"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5"
                >
                  <Search className="h-4 w-4" />
                  Discover Peer Mentors
                </Link>
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition-all"
                >
                  Join as a Mentor
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="pt-6 flex flex-wrap justify-center items-center gap-6 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Verified Skill Quizzes
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Peer Ratings & Reviews
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Safe & Moderated Environment
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Mentorship Workflow */}
        <section className="py-20 bg-[#F8FAFC]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 block">
                How Connect Tech Works
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                The 4-Step Student Guidance Loop
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Discover Skills</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Search for skills like Python, Machine Learning, UI/UX, or Web Dev and filter by branch or proficiency.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Send Request</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Connect with a peer mentor and send a structured guidance request describing what you need help with.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Guidance Session</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Peer accepts the request. Complete the mentorship interaction and mark the status as completed.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-sm">
                  4
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Rate & Review</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Provide verified 3-dimensional feedback on communication, knowledge, and helpfulness.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
