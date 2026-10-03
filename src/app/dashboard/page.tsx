"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  User,
  ShieldCheck,
  BookOpen,
  Users,
  Search,
  LogOut,
  Sparkles,
  CheckCircle2,
  XCircle,
  Shield,
  ArrowRight,
  Award,
} from "lucide-react";

interface UserProfileData {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  accountStatus: string;
  verificationStatus: string;
  branch?: string;
  year?: string;
  bio?: string;
  skills?: Array<{
    id: string;
    proficiencyLevel: string;
    canTeach: boolean;
    skill: { name: string; category: string };
  }>;
}

interface AttemptItem {
  id: string;
  score: number;
  passed: boolean;
  completedAt: string;
  assessment: {
    title: string;
    passScore: number;
    skill: { name: string };
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [attempts, setAttempts] = useState<AttemptItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [userRes, attemptsRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/assessments/all/attempts"),
        ]);

        if (!userRes.ok) {
          router.push("/login");
          return;
        }

        const userData = await userRes.json();
        if (userData.authenticated) {
          setUser(userData.user);
        } else {
          router.push("/login");
          return;
        }

        if (attemptsRes.ok) {
          const attemptsData = await attemptsRes.json();
          setAttempts(attemptsData.attempts || []);
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            Loading your dashboard...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Profile Welcome Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-2xl bg-blue-600 text-white font-bold text-2xl flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{user.name}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user.verificationStatus}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {user.email} • {user.branch || "Computer Science"} • {user.year || "3rd Year"}
              </p>
              {user.bio && <p className="text-xs text-slate-600 pt-1 max-w-xl">{user.bio}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {user.role === "ADMIN" && (
              <Link
                href="/admin/assessments"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
              >
                <Shield className="h-3.5 w-3.5" />
                Assessment Admin
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold rounded-xl transition-colors border border-slate-200 flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Skills Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                My Skills
              </h3>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {user.skills?.length || 0}
              </span>
            </div>
            {user.skills && user.skills.length > 0 ? (
              <div className="space-y-2">
                {user.skills.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{item.skill.name}</span>
                      <span className="text-slate-400 block text-[10px]">{item.proficiencyLevel}</span>
                    </div>
                    {item.canTeach ? (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-semibold rounded-md">
                        Can Teach
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-medium rounded-md">
                        Learner
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No skills added yet. Manage your profile in settings!</p>
            )}
          </div>

          {/* Recent Assessment Results Card (Requirement 24 & 25) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-600" />
                Recent Assessment Results
              </h3>
              <Link href="/assessments" className="text-[11px] font-semibold text-blue-600 hover:underline">
                View All
              </Link>
            </div>

            {attempts.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs space-y-1">
                <p>No assessment attempts taken yet.</p>
                <Link href="/assessments" className="text-blue-600 font-semibold hover:underline">
                  Take a skill quiz now
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {attempts.slice(0, 3).map((att) => (
                  <div key={att.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block truncate">{att.assessment.title}</span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(att.completedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-extrabold text-slate-900 block">{att.score}%</span>
                      {att.passed ? (
                        <span className="text-[10px] font-bold text-emerald-600">PASSED</span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-500">FAILED</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Link
                href="/discover"
                className="w-full p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-xl text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" /> Discover Peer Mentors
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/requests"
                className="w-full p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> Manage Guidance Requests
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/assessments"
                className="w-full p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-xl text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Award className="h-3.5 w-3.5" /> Take Skill Quizzes
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
