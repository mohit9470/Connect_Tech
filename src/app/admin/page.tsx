"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  BookOpen,
  MessageSquare,
  Clock,
  CheckSquare,
  Award,
  Flag,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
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
  const [loading, setLoading] = useState<boolean>(true);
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
    return (
      <div className="py-20 text-center space-y-3">
        <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading platform metrics...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-8 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-3">
        <AlertTriangle className="h-8 w-8 text-rose-600 mx-auto" />
        <h2 className="text-lg font-bold text-rose-900">Failed to Load Admin Dashboard</h2>
        <p className="text-xs text-rose-700">{error || "Unauthorized or server error."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title & Welcome */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Overview Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time platform metrics, user moderation, and system administration.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
          <ShieldCheck className="h-4 w-4 text-emerald-600" /> Server-side Authorization Enforced
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Users */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Students</span>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.totalUsers}</p>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 pt-1">
            <span className="text-emerald-600 flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5" /> {metrics.activeUsers} Active
            </span>
            <span>•</span>
            <span className="text-rose-600 flex items-center gap-1">
              <UserX className="h-3.5 w-3.5" /> {metrics.suspendedUsers} Suspended
            </span>
          </div>
        </div>

        {/* Guidance Requests */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Guidance Sessions</span>
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MessageSquare className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.totalRequests}</p>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 pt-1">
            <Clock className="h-3.5 w-3.5" /> {metrics.pendingRequests} Pending Review
          </div>
        </div>

        {/* Skill Catalog */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Catalog</span>
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.totalSkills}</p>
          <p className="text-[11px] font-medium text-slate-500 pt-1">Active peer mentorship topics</p>
        </div>

        {/* User Reports */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">User Reports</span>
            <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Flag className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{metrics.totalReports}</p>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 pt-1">
            <AlertTriangle className="h-3.5 w-3.5" /> {metrics.pendingReports} Action Required
          </div>
        </div>
      </div>

      {/* Navigation Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/users"
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-blue-300 hover:shadow-md transition-all space-y-3 group"
        >
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center justify-between">
              User Management
              <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Search student profiles, inspect details, and toggle account active/suspended status.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/reports"
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-rose-300 hover:shadow-md transition-all space-y-3 group"
        >
          <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <Flag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-rose-600 transition-colors flex items-center justify-between">
              Reports & Moderation
              <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Review incoming student report tickets, mark as Reviewed, Resolve, or Dismiss issues.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/skills"
          className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-purple-300 hover:shadow-md transition-all space-y-3 group"
        >
          <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-purple-600 transition-colors flex items-center justify-between">
              Skill Catalog
              <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Add new skills, update categories, and check reference dependencies before deletion.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
