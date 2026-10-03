"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Flag,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  Loader2,
  Check,
  X,
  Sparkles,
} from "lucide-react";

interface AdminReportItem {
  id: string;
  reason: string;
  description?: string;
  status: "PENDING" | "REVIEWED" | "RESOLVED" | "DISMISSED";
  createdAt: string;
  reporter: {
    id: string;
    name: string;
    email: string;
    branch?: string;
  };
  reportedUser: {
    id: string;
    name: string;
    email: string;
    accountStatus: string;
    branch?: string;
  };
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<AdminReportItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const url = statusFilter !== "ALL" ? `/api/admin/reports?status=${statusFilter}` : "/api/admin/reports";
      const res = await fetch(url);
      if (!res.ok) {
        setNotification({ type: "error", message: "Failed to fetch report tickets." });
        return;
      }
      const data = await res.json();
      setReports(data.reports || []);
    } catch {
      setNotification({ type: "error", message: "Network error fetching report tickets." });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function handleStatusUpdate(reportId: string, newStatus: "REVIEWED" | "RESOLVED" | "DISMISSED") {
    setActionLoading(reportId);
    setNotification(null);

    try {
      const res = await fetch(`/api/admin/reports/${reportId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update report status." });
      } else {
        setNotification({ type: "success", message: data.message || `Report updated to ${newStatus}.` });
        fetchReports();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating report status." });
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Reports & User Moderation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review submitted student reports and apply moderation actions (Mark Reviewed, Resolve, or Dismiss).
          </p>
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
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-600 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Filter Pills */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-2 overflow-x-auto text-xs">
        {["ALL", "PENDING", "REVIEWED", "RESOLVED", "DISMISSED"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-2 rounded-xl font-bold transition-all ${
              statusFilter === st
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="h-6 w-6 border-2 border-rose-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Loading report tickets...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
          <Flag className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No report tickets found</h3>
          <p className="text-xs text-slate-500">There are no reports matching status filter "{statusFilter}".</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const formattedDate = new Date(rep.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={rep.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-slate-300 transition-all space-y-4"
              >
                {/* Card Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold shrink-0">
                      <Flag className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{rep.reason}</h3>
                      <p className="text-xs text-slate-400 font-medium">Submitted on {formattedDate}</p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {rep.status === "PENDING" && (
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold rounded-lg flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> PENDING
                      </span>
                    )}
                    {rep.status === "REVIEWED" && (
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> REVIEWED
                      </span>
                    )}
                    {rep.status === "RESOLVED" && (
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> RESOLVED
                      </span>
                    )}
                    {rep.status === "DISMISSED" && (
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold rounded-lg flex items-center gap-1">
                        <XCircle className="h-3.5 w-3.5" /> DISMISSED
                      </span>
                    )}
                  </div>
                </div>

                {/* Reporter & Reported Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Reporter</span>
                    <span className="font-bold text-slate-900 block">{rep.reporter.name}</span>
                    <span className="text-slate-500 block">{rep.reporter.email}</span>
                  </div>

                  <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-rose-500 block">Reported Target User</span>
                    <span className="font-bold text-slate-900 block">{rep.reportedUser.name}</span>
                    <span className="text-slate-500 block">
                      {rep.reportedUser.email} ({rep.reportedUser.accountStatus})
                    </span>
                  </div>
                </div>

                {/* Description */}
                {rep.description && (
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed font-normal">
                    &quot;{rep.description}&quot;
                  </div>
                )}

                {/* Action Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    href={`/admin/reports/${rep.id}`}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" /> Inspect Full Report Details &rarr;
                  </Link>

                  <div className="flex items-center gap-2">
                    {rep.status === "PENDING" && (
                      <button
                        onClick={() => handleStatusUpdate(rep.id, "REVIEWED")}
                        disabled={actionLoading === rep.id}
                        className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl border border-blue-200 transition-colors"
                      >
                        Mark Reviewed
                      </button>
                    )}

                    {(rep.status === "PENDING" || rep.status === "REVIEWED") && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(rep.id, "RESOLVED")}
                          disabled={actionLoading === rep.id}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" /> Resolve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(rep.id, "DISMISSED")}
                          disabled={actionLoading === rep.id}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors flex items-center gap-1"
                        >
                          <X className="h-3.5 w-3.5" /> Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
