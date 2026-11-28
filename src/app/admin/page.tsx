"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Flag,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

interface AdminMetrics {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalSkills: number;
  totalRequests: number;
  pendingRequests: number;
  totalAssessments: number;
  completedAttempts: number;
  totalReports: number;
  pendingReports: number;
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const res = await fetch("/api/admin/metrics");
        if (!res.ok) {
          setError("Failed to load admin metrics.");
          return;
        }
        const data = await res.json();
        setMetrics(data.metrics);
      } catch {
        setError("Network error loading admin metrics.");
      } finally {
        setLoading(false);
      }
    }
    fetchMetrics();
  }, []);

  if (loading) {
    return <LoadingState label="Loading platform metrics…" />;
  }

  if (error || !metrics) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Could not load the admin dashboard"
        description={error || "Unauthorized or server error."}
        action={
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Try again
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Platform overview
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Real-time platform metrics, user moderation, and system administration.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Server-side authorization enforced
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Total students</span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">{metrics.totalUsers}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1 text-emerald-700">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> {metrics.activeUsers} active
            </span>
            <span className="flex items-center gap-1 text-rose-700">
              <UserX className="h-3.5 w-3.5" aria-hidden="true" /> {metrics.suspendedUsers} suspended
            </span>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Guidance sessions</span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">{metrics.totalRequests}</p>
          <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-amber-700">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {metrics.pendingRequests} pending review
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">Skill catalog</span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">{metrics.totalSkills}</p>
          <p className="pt-1 text-xs font-medium text-slate-600">Active peer mentorship topics</p>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">User reports</span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-700">
              <Flag className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900">{metrics.totalReports}</p>
          <p className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {metrics.pendingReports} need action
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/users"
          className="group space-y-3 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="flex items-center justify-between text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-700">
              User management
              <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Search student profiles, inspect details, and toggle account status.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/reports"
          className="group space-y-3 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-rose-300"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-700">
            <Flag className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="flex items-center justify-between text-sm font-bold text-slate-900 transition-colors group-hover:text-rose-700">
              Reports and moderation
              <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Review report tickets and mark them reviewed, resolved, or dismissed.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/skills"
          className="group space-y-3 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="flex items-center justify-between text-sm font-bold text-slate-900 transition-colors group-hover:text-blue-700">
              Skill catalog
              <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Add skills, update categories, and check dependencies before deletion.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
