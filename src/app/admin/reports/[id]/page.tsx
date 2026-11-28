"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowLeft, ArrowRight, Check, Flag, X } from "lucide-react";

interface AdminReportDetail {
  id: string;
  reason: string;
  description?: string;
  status: "PENDING" | "REVIEWED" | "RESOLVED" | "DISMISSED";
  createdAt: string;
  resolvedAt?: string;
  reporter: {
    id: string;
    name: string;
    email: string;
    branch?: string;
    year?: string;
  };
  reportedUser: {
    id: string;
    name: string;
    email: string;
    accountStatus: string;
    branch?: string;
    year?: string;
  };
}

export default function AdminReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [report, setReport] = useState<AdminReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    async function loadReportDetail() {
      try {
        const res = await fetch(`/api/admin/reports/${resolvedParams.id}`);
        if (!res.ok) {
          setError("Report ticket not found.");
          return;
        }
        const data = await res.json();
        setReport(data.report);
      } catch {
        setError("Network error fetching report details.");
      } finally {
        setLoading(false);
      }
    }
    loadReportDetail();
  }, [resolvedParams.id]);

  async function handleStatusUpdate(newStatus: "REVIEWED" | "RESOLVED" | "DISMISSED") {
    if (!report) return;
    setActionLoading(true);
    setNotification(null);

    try {
      const res = await fetch(`/api/admin/reports/${report.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update report status." });
      } else {
        setNotification({
          type: "success",
          message: data.message || `Status updated to ${newStatus.toLowerCase()}.`,
        });
        setReport(data.report);
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating status." });
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading report details…" />;
  }

  if (error || !report) {
    return (
      <EmptyState
        icon={Flag}
        title="Report not found"
        description={error || "Report ticket unavailable."}
        action={
          <Link
            href="/admin/reports"
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Back to reports
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/reports"
            aria-label="Back to reports"
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Report details</h1>
            <p className="text-xs text-slate-600">ID: {report.id}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {report.status === "PENDING" && (
            <button
              type="button"
              onClick={() => handleStatusUpdate("REVIEWED")}
              disabled={actionLoading}
              className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-60"
            >
              Mark reviewed
            </button>
          )}
          {(report.status === "PENDING" || report.status === "REVIEWED") && (
            <>
              <button
                type="button"
                onClick={() => handleStatusUpdate("RESOLVED")}
                disabled={actionLoading}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                <Check className="h-4 w-4" aria-hidden="true" /> Resolve
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate("DISMISSED")}
                disabled={actionLoading}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60"
              >
                <X className="h-4 w-4" aria-hidden="true" /> Dismiss
              </button>
            </>
          )}
        </div>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <span className="block text-xs font-semibold text-rose-800">Reason for report</span>
            <h2 className="text-xl font-bold text-slate-900">{report.reason}</h2>
          </div>
          <div className="space-y-1">
            <span className="block text-xs font-semibold text-slate-600">Status</span>
            <StatusBadge status={report.status} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <span className="block text-xs font-semibold text-slate-600">Reporter</span>
            <h3 className="text-sm font-bold text-slate-900">{report.reporter.name}</h3>
            <p className="text-sm text-slate-600">{report.reporter.email}</p>
            <p className="text-xs text-slate-600">
              {report.reporter.branch || "Computer Science"} · {report.reporter.year || "3rd Year"}
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
            <span className="block text-xs font-semibold text-rose-800">Reported student</span>
            <h3 className="text-sm font-bold text-slate-900">{report.reportedUser.name}</h3>
            <p className="text-sm text-slate-600">{report.reportedUser.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={`/admin/users/${report.reportedUser.id}`}
                className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Inspect target account
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900">Report description</h3>
          <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
            {report.description || "No additional description provided by the reporter."}
          </p>
        </div>
      </div>
    </div>
  );
}
