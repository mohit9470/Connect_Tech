"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  User,
  ShieldCheck,
  BookOpen,
  Star,
  Flag,
  ArrowLeft,
  UserCheck,
  UserX,
  Clock,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Calendar,
} from "lucide-react";

interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  accountStatus: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  verificationStatus: "UNVERIFIED" | "VERIFIED";
  branch?: string;
  year?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
  skills: Array<{
    id: string;
    proficiencyLevel: string;
    canTeach: boolean;
    skill: { name: string; category: string };
  }>;
  receivedRatings: Array<{
    communicationScore: number;
    knowledgeScore: number;
    helpfulnessScore: number;
    comment?: string;
    reviewer: { name: string; email: string };
  }>;
  submittedReports: Array<{
    id: string;
    reason: string;
    reportedUser: { name: string; email: string };
  }>;
  receivedReports: Array<{
    id: string;
    reason: string;
    reporter: { name: string; email: string };
  }>;
  _count: {
    sentRequests: number;
    receivedRequests: number;
    assessmentAttempts: number;
  };
}

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    async function loadUserDetail() {
      try {
        const res = await fetch(`/api/admin/users/${resolvedParams.id}`);
        if (!res.ok) {
          setError("Student account profile not found.");
          return;
        }
        const data = await res.json();
        setUser(data.user);
      } catch {
        setError("Network error fetching user details.");
      } finally {
        setLoading(false);
      }
    }
    loadUserDetail();
  }, [resolvedParams.id]);

  async function handleStatusToggle() {
    if (!user) return;
    const newStatus = user.accountStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setActionLoading(true);
    setNotification(null);

    try {
      const res = await fetch(`/api/admin/users/${user.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountStatus: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update status." });
      } else {
        setNotification({ type: "success", message: data.message || `Status updated to ${newStatus}.` });
        setUser({ ...user, accountStatus: newStatus });
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating status." });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading user detail payload...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
        <h2 className="text-lg font-bold text-slate-800">User Not Found</h2>
        <p className="text-xs text-slate-500">{error || "User record unavailable."}</p>
        <Link href="/admin/users" className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
          Back to User List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/users"
            className="h-9 w-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{user.name}</h1>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
        </div>

        {/* Status Toggle Action */}
        <button
          onClick={handleStatusToggle}
          disabled={actionLoading}
          className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 ${
            user.accountStatus === "ACTIVE"
              ? "bg-rose-600 hover:bg-rose-700 text-white"
              : "bg-emerald-600 hover:bg-emerald-700 text-white"
          }`}
        >
          {user.accountStatus === "ACTIVE" ? (
            <>
              <UserX className="h-4 w-4" /> Suspend Account
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4" /> Activate Account
            </>
          )}
        </button>
      </div>

      {/* Global Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 animate-in fade-in ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Role</span>
          <span className="text-sm font-bold text-slate-900">{user.role}</span>
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Account Status</span>
          {user.accountStatus === "ACTIVE" ? (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 inline-block">
              ACTIVE ✓
            </span>
          ) : (
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded border border-rose-200 inline-block">
              SUSPENDED ✕
            </span>
          )}
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Branch & Year</span>
          <span className="text-sm font-semibold text-slate-800">
            {user.branch || "CS"} • {user.year || "3rd Year"}
          </span>
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Activity Metrics</span>
          <span className="text-xs text-slate-600 font-semibold block">
            {user._count.sentRequests} Sent | {user._count.receivedRequests} Received | {user._count.assessmentAttempts} Quizzes
          </span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Skills */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600" /> User Skills ({user.skills.length})
          </h3>
          {user.skills.length === 0 ? (
            <p className="text-xs text-slate-400">No skills configured.</p>
          ) : (
            <div className="space-y-2">
              {user.skills.map((s) => (
                <div key={s.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900">{s.skill.name}</span>
                    <span className="text-[10px] text-slate-400 block">{s.skill.category}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-[10px] block mb-0.5">
                      {s.proficiencyLevel}
                    </span>
                    {s.canTeach && <span className="text-[10px] text-emerald-600 font-bold">Can Teach ✓</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reports Involving User */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Flag className="h-4 w-4 text-rose-600" /> Moderation Reports ({user.receivedReports.length} Received)
          </h3>
          {user.receivedReports.length === 0 ? (
            <p className="text-xs text-slate-400">No moderation reports logged against this student.</p>
          ) : (
            <div className="space-y-2">
              {user.receivedReports.map((rep) => (
                <div key={rep.id} className="p-3 bg-rose-50/50 rounded-xl border border-rose-100 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900">{rep.reason}</span>
                    <span className="text-[10px] text-slate-500">By {rep.reporter.name}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
