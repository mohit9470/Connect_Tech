"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowRight, Check, Eye, Flag, X } from "lucide-react";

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

const statusFilters = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWED", label: "Reviewed" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
] as const;

export default function AdminReportsPage() {
  const [reports, setReports] = useState<AdminReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkTarget, setBulkTarget] = useState<"RESOLVED" | "DISMISSED" | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      const queryParams = new URLSearchParams();
      if (statusFilter !== "ALL") queryParams.set("status", statusFilter);
      queryParams.set("page", String(page));
      queryParams.set("pageSize", "20");

      const res = await fetch(`/api/admin/reports?${queryParams.toString()}`);
      if (!res.ok) {
        setNotification({ type: "error", message: "Failed to fetch report tickets." });
        return;
      }
      const data = await res.json();
      const nextPagination = data.pagination ?? {
        page,
        pageSize: 20,
        total: data.reports?.length ?? 0,
        totalPages: 1,
      };
      setReports(data.reports || []);
      setSelectedIds([]);
      setPagination(nextPagination);

      if (nextPagination.totalPages < page) {
        setPage(nextPagination.totalPages);
      }
    } catch {
      setNotification({ type: "error", message: "Network error fetching report tickets." });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    async function loadReports() {
      await fetchReports();
    }
    loadReports();
  }, [fetchReports]);

  function handleFilterChange(value: string) {
    if (value === statusFilter) return;
    setLoading(true);
    setStatusFilter(value);
    setPage(1);
  }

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
        setNotification({
          type: "success",
          message: data.message || `Report updated to ${newStatus.toLowerCase()}.`,
        });
        fetchReports();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating report status." });
    } finally {
      setActionLoading(null);
    }
  }

  function toggleReportSelection(reportId: string) {
    setSelectedIds((current) =>
      current.includes(reportId)
        ? current.filter((id) => id !== reportId)
        : [...current, reportId],
    );
  }

  async function handleBulkConfirm() {
    if (!bulkTarget || selectedIds.length === 0) return;

    setBulkLoading(true);
    setNotification(null);

    try {
      const res = await fetch("/api/admin/reports/bulk-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportIds: selectedIds, status: bulkTarget }),
      });
      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update reports." });
      } else {
        setNotification({
          type: "success",
          message: data.message || "Selected reports updated.",
        });
        setBulkTarget(null);
        fetchReports();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating reports." });
    } finally {
      setBulkLoading(false);
    }
  }

  function handlePageChange(nextPage: number) {
    setSelectedIds([]);
    setPage(nextPage);
  }

  const selectableReports = reports.filter(
    (report) => report.status === "PENDING" || report.status === "REVIEWED",
  );
  const allOnPageSelected =
    selectableReports.length > 0 &&
    selectableReports.every((report) => selectedIds.includes(report.id));

  function toggleAllOnPage() {
    setSelectedIds(allOnPageSelected ? [] : selectableReports.map((report) => report.id));
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Reports and user moderation
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Review submitted reports and mark them reviewed, resolved, or dismissed.
        </p>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 text-xs">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={statusFilter === filter.value}
            onClick={() => handleFilterChange(filter.value)}
            className={`rounded-xl px-4 py-2 font-bold transition-colors ${
              statusFilter === filter.value
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading report tickets…" />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No report tickets found"
          description={
            statusFilter === "ALL"
              ? "No reports have been submitted yet."
              : `There are no reports with the ${statusFilter.toLowerCase()} status.`
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allOnPageSelected}
                onChange={toggleAllOnPage}
                disabled={selectableReports.length === 0}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 disabled:opacity-50"
              />
              Select all open reports on this page
            </label>
            <span className="text-xs font-medium text-slate-600">
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : `${selectableReports.length} open on this page`}
            </span>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-900 bg-slate-900 px-4 py-3 text-white sm:flex-row sm:items-center">
              <p className="text-sm font-semibold">{selectedIds.length} selected</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBulkTarget("RESOLVED")}
                  className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-400"
                >
                  Resolve selected
                </button>
                <button
                  type="button"
                  onClick={() => setBulkTarget("DISMISSED")}
                  className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  Dismiss selected
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="rounded-lg px-2 py-1.5 text-xs font-semibold text-white/70 transition-colors hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {reports.map((report) => {
            const isOpen = report.status === "PENDING" || report.status === "REVIEWED";
            const formattedDate = new Date(report.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <article
                key={report.id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
              >
                <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-4 w-4 shrink-0 place-items-center">
                      {isOpen && (
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(report.id)}
                          onChange={() => toggleReportSelection(report.id)}
                          aria-label={`Select report: ${report.reason}`}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                      )}
                    </span>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
                      <Flag className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">{report.reason}</h2>
                      <p className="text-xs font-medium text-slate-600">Submitted on {formattedDate}</p>
                    </div>
                  </div>

                  <StatusBadge status={report.status} />
                </div>

                <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                  <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <span className="block text-xs font-semibold text-slate-600">Reporter</span>
                    <span className="block font-bold text-slate-900">{report.reporter.name}</span>
                    <span className="block text-xs text-slate-600">{report.reporter.email}</span>
                  </div>

                  <div className="space-y-1 rounded-xl border border-rose-100 bg-rose-50/60 p-3">
                    <span className="block text-xs font-semibold text-rose-800">Reported student</span>
                    <span className="block font-bold text-slate-900">{report.reportedUser.name}</span>
                    <span className="block text-xs text-slate-600">
                      {report.reportedUser.email} ({report.reportedUser.accountStatus.toLowerCase().replaceAll("_", " ")})
                    </span>
                  </div>
                </div>

                {report.description && (
                  <p className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm leading-6 text-slate-700">
                    &quot;{report.description}&quot;
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    href={`/admin/reports/${report.id}`}
                    className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" /> Inspect full report
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-2">
                    {report.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(report.id, "REVIEWED")}
                        disabled={actionLoading === report.id}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-60"
                      >
                        Mark reviewed
                      </button>
                    )}

                    {(report.status === "PENDING" || report.status === "REVIEWED") && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(report.id, "RESOLVED")}
                          disabled={actionLoading === report.id}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(report.id, "DISMISSED")}
                          disabled={actionLoading === report.id}
                          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" /> Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            pageSize={pagination.pageSize}
            onPageChange={handlePageChange}
            label="Report list pagination"
            disabled={loading}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!bulkTarget}
        onClose={() => {
          if (!bulkLoading) setBulkTarget(null);
        }}
        onConfirm={handleBulkConfirm}
        title={bulkTarget === "RESOLVED" ? "Resolve selected reports?" : "Dismiss selected reports?"}
        description={
          bulkTarget
            ? `${selectedIds.length} report${selectedIds.length === 1 ? "" : "s"} will be marked ${bulkTarget.toLowerCase()}. This cannot be undone.`
            : ""
        }
        confirmLabel={bulkTarget === "RESOLVED" ? "Resolve reports" : "Dismiss reports"}
        tone={bulkTarget === "DISMISSED" ? "danger" : "primary"}
        loading={bulkLoading}
      />
    </div>
  );
}
