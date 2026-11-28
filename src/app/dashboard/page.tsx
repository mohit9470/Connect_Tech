"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Avatar } from "@/components/ui/Avatar";
import { LoadingState } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  Award,
  BookOpen,
  LogOut,
  Search,
  Shield,
  Users,
  ArrowRight,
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

function formatProficiency(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase();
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
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="flex flex-1 items-center justify-center p-4">
          <LoadingState label="Loading your dashboard…" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile header */}
        <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center md:p-8">
          <div className="flex items-start gap-4">
            <Avatar name={user.name} size="lg" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{user.name}</h1>
                <StatusBadge status={user.verificationStatus} />
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-800">
                  {user.role.toLowerCase()}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-600">
                {user.email} · {user.branch || "Computer Science"} · {user.year || "3rd Year"}
              </p>
              {user.bio && <p className="max-w-xl pt-1 text-sm leading-6 text-slate-600">{user.bio}</p>}
            </div>
          </div>

          <div className="flex w-full items-center gap-3 md:w-auto">
            {user.role === "ADMIN" && (
              <Link
                href="/admin/assessments"
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Assessment admin
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </section>

        {/* Overview grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Skills */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <BookOpen className="h-4 w-4 text-blue-700" aria-hidden="true" />
                My skills
              </h2>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold tabular-nums text-blue-800">
                {user.skills?.length || 0}
              </span>
            </div>

            {user.skills && user.skills.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {user.skills.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-800">{item.skill.name}</span>
                      <span className="block text-xs text-slate-600">{formatProficiency(item.proficiencyLevel)}</span>
                    </div>
                    <StatusBadge
                      status={item.canTeach ? "TEACH" : "LEARNER"}
                      className="shrink-0 px-2 py-0.5"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">No skills added yet. Add them in settings.</p>
            )}
          </section>

          {/* Recent assessment results */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Award className="h-4 w-4 text-blue-700" aria-hidden="true" />
                Recent results
              </h2>
              <Link href="/assessments" className="text-xs font-semibold text-blue-700 hover:underline">
                View all
              </Link>
            </div>

            {attempts.length === 0 ? (
              <div className="space-y-1 py-6 text-center text-sm text-slate-600">
                <p>No assessment attempts yet.</p>
                <Link href="/assessments" className="font-semibold text-blue-700 hover:underline">
                  Take a skill quiz
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {attempts.slice(0, 3).map((attempt) => (
                  <li key={attempt.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-800">
                        {attempt.assessment.title}
                      </span>
                      <span className="block text-xs text-slate-600">
                        {new Date(attempt.completedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-extrabold tabular-nums text-slate-900">{attempt.score}%</span>
                      <StatusBadge
                        status={attempt.passed ? "PASSED" : "FAILED"}
                        className="px-2 py-0.5"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Quick actions */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Award className="h-4 w-4 text-blue-700" aria-hidden="true" />
              Quick actions
            </h2>
            <div className="space-y-2">
              <Link
                href="/discover"
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" /> Discover peer mentors
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </Link>

              <Link
                href="/requests"
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" /> Manage guidance requests
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </Link>

              <Link
                href="/assessments"
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="flex items-center gap-2">
                  <Award className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" /> Take skill quizzes
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
