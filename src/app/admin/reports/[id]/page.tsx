"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  Flag,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  Check,
  X,
  User,
} from "lucide-react";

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
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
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
        setNotification({ type: "success", message: data.message || `Status updated to ${newStatus}.` });
        setReport(data.report);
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
        <div className="h-6 w-6 border-2 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Loading report ticket detail...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
        <h2 className="text-lg font-bold text-slate-800">Report Ticket Not Found</h2>
        <p className="text-xs text-slate-500">{error || "Report ticket unavailable."}</p>
        <Link href="/admin/reports" className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
          Back to Reports
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/reports"
            className="h-9 w-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Report Ticket Details</h1>
            <p className="text-xs text-slate-500">ID: {report.id}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {report.status === "PENDING" && (
            <button
              onClick={() => handleStatusUpdate("REVIEWED")}
              disabled={actionLoading}
              className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl border border-blue-200"
            >
              Mark Reviewed
            </button>
          )}
          {(report.status === "PENDING" || report.status === "REVIEWED") && (
            <>
              <button
                onClick={() => handleStatusUpdate("RESOLVED")}
                disabled={actionLoading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Check className="h-4 w-4" /> Resolve
              </button>
              <button
                onClick={() => handleStatusUpdate("DISMISSED")}
                disabled={actionLoading}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 flex items-center gap-1.5"
              >
                <X className="h-4 w-4" /> Dismiss
              </button>
            </>
          )}
        </div>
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

      {/* Main Report Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider block">Reason for Report</span>
            <h2 className="text-xl font-bold text-slate-900">{report.reason}</h2>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider block text-slate-400 mb-1">Status</span>
            <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold rounded-lg inline-block">
              {report.status}
            </span>
          </div>
        </div>

        {/* Reporter vs Target User */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Reporter</span>
            <h3 className="font-bold text-slate-900 text-sm">{report.reporter.name}</h3>
            <p className="text-xs text-slate-500">{report.reporter.email}</p>
            <p className="text-xs text-slate-400">{report.reporter.branch || "CS"} • {report.reporter.year || "3rd Year"}</p>
          </div>

          <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 space-y-2">
            <span className="text-[10px] font-bold uppercase text-rose-500 block">Reported Target Student</span>
            <h3 className="font-bold text-slate-900 text-sm">{report.reportedUser.name}</h3>
            <p className="text-xs text-slate-500">{report.reportedUser.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={`/admin/users/${report.reportedUser.id}`}
                className="text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Inspect Target Account Profile &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Report Description */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Report Description</h3>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-800 leading-relaxed">
            {report.description || "No additional description provided by reporter."}
          </div>
        </div>
      </div>
    </div>
  );
}
