"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Eye, Loader2, Search, Users } from "lucide-react";

interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  accountStatus: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  verificationStatus: "UNVERIFIED" | "VERIFIED";
  branch?: string;
  year?: string;
  createdAt: string;
  _count: {
    skills: number;
    sentRequests: number;
    receivedRequests: number;
    receivedRatings: number;
    receivedReports: number;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery) queryParams.set("query", searchQuery);
      if (roleFilter !== "ALL") queryParams.set("role", roleFilter);
      if (statusFilter !== "ALL") queryParams.set("status", statusFilter);
      queryParams.set("page", String(page));
      queryParams.set("pageSize", "20");

      const res = await fetch(`/api/admin/users?${queryParams.toString()}`);
      if (!res.ok) {
        setNotification({ type: "error", message: "Failed to fetch user accounts." });
        return;
      }
      const data = await res.json();
      const nextPagination = data.pagination ?? {
        page,
        pageSize: 20,
        total: data.users?.length ?? 0,
        totalPages: 1,
      };
      setUsers(data.users || []);
      setPagination(nextPagination);

      if (nextPagination.totalPages < page) {
        setPage(nextPagination.totalPages);
      }
    } catch {
      setNotification({ type: "error", message: "Network error fetching user list." });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, roleFilter, statusFilter, page]);

  useEffect(() => {
    const timeout = window.setTimeout(() => fetchUsers(), 250);
    return () => window.clearTimeout(timeout);
  }, [fetchUsers]);

  async function handleStatusToggle(userId: string, currentStatus: string) {
    const newStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setActionLoading(userId);
    setNotification(null);

    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountStatus: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update status." });
      } else {
        setNotification({ type: "success", message: data.message || `Status updated to ${newStatus.toLowerCase()}.` });
        fetchUsers();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating status." });
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Student accounts
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Search student accounts, inspect profile metrics, and moderate account status.
        </p>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row">
        <div className="relative w-full md:w-96">
          <label htmlFor="admin-user-search" className="sr-only">
            Search students
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            id="admin-user-search"
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, or branch…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium"
          />
        </div>

        <div className="flex w-full items-center gap-3 text-sm md:w-auto">
          <div className="flex-1 md:flex-none">
            <label htmlFor="admin-role-filter" className="sr-only">
              Filter by role
            </label>
            <select
              id="admin-role-filter"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 md:w-auto"
            >
              <option value="ALL">All roles</option>
              <option value="STUDENT">Student</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div className="flex-1 md:flex-none">
            <label htmlFor="admin-status-filter" className="sr-only">
              Filter by account status
            </label>
            <select
              id="admin-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700 md:w-auto"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="PENDING_VERIFICATION">Pending verification</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading user accounts…" />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search query or filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <caption className="sr-only">Student accounts and moderation actions</caption>
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th scope="col" className="px-6 py-4">User</th>
                  <th scope="col" className="px-6 py-4">Role</th>
                  <th scope="col" className="px-6 py-4">Branch and year</th>
                  <th scope="col" className="px-6 py-4">Account status</th>
                  <th scope="col" className="px-6 py-4">Joined</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {users.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} size="sm" />
                        <div className="min-w-0">
                          <span className="block truncate font-bold text-slate-900">{user.name}</span>
                          <span className="block truncate text-xs text-slate-600">{user.email}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          user.role === "ADMIN"
                            ? "border border-slate-300 bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.role === "ADMIN" ? "Admin" : "Student"}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {user.branch || "Computer Science"} · {user.year || "3rd Year"}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={user.accountStatus} />
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-600">
                      {new Date(user.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>

                    <td className="space-x-2 px-6 py-4 text-right">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        Inspect
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleStatusToggle(user.id, user.accountStatus)}
                        disabled={actionLoading === user.id}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                          user.accountStatus === "ACTIVE"
                            ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {actionLoading === user.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : user.accountStatus === "ACTIVE" ? (
                          "Suspend"
                        ) : (
                          "Activate"
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            pageSize={pagination.pageSize}
            onPageChange={setPage}
            label="User list pagination"
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
