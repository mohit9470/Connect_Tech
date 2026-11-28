"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ArrowLeft,
  BookOpen,
  Flag,
  UserCheck,
  UserX,
  Users,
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

function formatProficiency(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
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
        setNotification({ type: "success", message: data.message || `Status updated to ${newStatus.toLowerCase()}.` });
        setUser({ ...user, accountStatus: newStatus });
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating status." });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading student details…" />;
  }

  if (error || !user) {
    return (
      <EmptyState
        icon={Users}
        title="Student not found"
        description={error || "User record unavailable."}
        action={
          <Link
            href="/admin/users"
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Back to student list
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/users"
            aria-label="Back to student list"
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Avatar name={user.name} size="md" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{user.name}</h1>
            <p className="text-sm text-slate-600">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStatusToggle}
          disabled={actionLoading}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-colors disabled:opacity-60 ${
            user.accountStatus === "ACTIVE"
              ? "bg-rose-600 hover:bg-rose-700"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          {user.accountStatus === "ACTIVE" ? (
            <>
              <UserX className="h-4 w-4" aria-hidden="true" /> Suspend account
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4" aria-hidden="true" /> Activate account
            </>
          )}
        </button>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-4">
        <div className="space-y-1">
          <span className="block text-xs font-semibold text-slate-600">Role</span>
          <span className="text-sm font-bold text-slate-900">
            {user.role === "ADMIN" ? "Admin" : "Student"}
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-xs font-semibold text-slate-600">Account status</span>
          <StatusBadge status={user.accountStatus} />
        </div>
        <div className="space-y-1">
          <span className="block text-xs font-semibold text-slate-600">Branch and year</span>
          <span className="text-sm font-semibold text-slate-800">
            {user.branch || "Computer Science"} · {user.year || "3rd Year"}
          </span>
        </div>
        <div className="space-y-1">
          <span className="block text-xs font-semibold text-slate-600">Activity</span>
          <span className="block text-sm font-semibold text-slate-700">
            {user._count.sentRequests} sent · {user._count.receivedRequests} received ·{" "}
            {user._count.assessmentAttempts} quizzes
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BookOpen className="h-4 w-4 text-blue-700" aria-hidden="true" /> Skills ({user.skills.length})
          </h2>
          {user.skills.length === 0 ? (
            <p className="text-sm text-slate-600">No skills configured.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {user.skills.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold text-slate-900">{item.skill.name}</span>
                    <span className="block text-xs text-slate-600">{item.skill.category}</span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800">
                      {formatProficiency(item.proficiencyLevel)}
                    </span>
                    {item.canTeach && <StatusBadge status="TEACH" className="px-2 py-0.5" />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Flag className="h-4 w-4 text-rose-700" aria-hidden="true" /> Moderation reports (
            {user.receivedReports.length} received)
          </h2>
          {user.receivedReports.length === 0 ? (
            <p className="text-sm text-slate-600">No moderation reports against this student.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {user.receivedReports.map((report) => (
                <li key={report.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="text-sm font-bold text-rose-900">{report.reason}</span>
                  <span className="text-xs text-slate-600">By {report.reporter.name}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
