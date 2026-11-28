"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RatingModal } from "@/components/ratings/RatingModal";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import { LoadingState } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  MessageSquare,
  Star,
  X,
} from "lucide-react";

interface RequestUser {
  id: string;
  name: string;
  branch?: string;
  year?: string;
  profileImage?: string;
}

interface RequestSkill {
  id: string;
  name: string;
  category: string;
}

interface GuidanceRequestData {
  id: string;
  senderId: string;
  receiverId: string;
  skillId: string;
  message: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";
  createdAt: string;
  sender: RequestUser;
  receiver: RequestUser;
  skill: RequestSkill;
  hasRated?: boolean;
}

const statusFilters = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "COMPLETED", label: "Completed" },
] as const;

export default function RequestsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [requests, setRequests] = useState<GuidanceRequestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [ratingTarget, setRatingTarget] = useState<GuidanceRequestData | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await fetch(`/api/requests?type=${activeTab}`);
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        setNotification({ type: "error", message: "Failed to fetch guidance requests." });
        return;
      }
      const data = await res.json();
      setRequests(data.requests || []);
    } catch {
      setNotification({ type: "error", message: "Network error fetching guidance requests." });
    } finally {
      setLoading(false);
    }
  }, [activeTab, router]);

  useEffect(() => {
    async function loadRequests() {
      await fetchRequests();
    }
    loadRequests();
  }, [fetchRequests]);

  function handleTabChange(tab: "received" | "sent") {
    if (tab === activeTab) return;
    setLoading(true);
    setActiveTab(tab);
  }

  async function handleStatusUpdate(requestId: string, newStatus: "ACCEPTED" | "REJECTED" | "COMPLETED") {
    setActionLoading(requestId);
    setNotification(null);

    try {
      const res = await fetch(`/api/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to update request status." });
      } else {
        setNotification({ type: "success", message: data.message || `Request updated to ${newStatus.toLowerCase()}.` });
        fetchRequests();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating request status." });
    } finally {
      setActionLoading(null);
    }
  }

  const filteredRequests = requests.filter((request) => {
    if (statusFilter === "ALL") return true;
    return request.status === statusFilter;
  });

  const pendingCount = requests.filter((request) => request.status === "PENDING").length;
  const acceptedCount = requests.filter((request) => request.status === "ACCEPTED").length;
  const completedCount = requests.filter((request) => request.status === "COMPLETED").length;

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Your guidance requests
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Keep track of the help you&rsquo;ve asked for and the students you&rsquo;re guiding.
            </p>
          </div>
        </div>

        {notification && (
          <Notice
            tone={notification.type}
            message={notification.message}
            onDismiss={() => setNotification(null)}
          />
        )}

        {/* Overview metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
            <div className="space-y-1">
              <span className="block text-xs font-semibold text-slate-600">Pending requests</span>
              <p className="text-2xl font-extrabold tabular-nums text-slate-900">{pendingCount}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
            <div className="space-y-1">
              <span className="block text-xs font-semibold text-slate-600">Active sessions</span>
              <p className="text-2xl font-extrabold tabular-nums text-slate-900">{acceptedCount}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
            <div className="space-y-1">
              <span className="block text-xs font-semibold text-slate-600">Completed sessions</span>
              <p className="text-2xl font-extrabold tabular-nums text-slate-900">{completedCount}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        {/* Tabs and filters */}
        <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row md:items-center">
          <div className="flex w-full items-center rounded-xl bg-slate-100 p-1 md:w-auto" role="group" aria-label="Request direction">
            <button
              type="button"
              aria-pressed={activeTab === "received"}
              onClick={() => handleTabChange("received")}
              className={`flex-1 rounded-lg px-5 py-2 text-xs font-bold transition-colors md:flex-none ${
                activeTab === "received"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Received
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "sent"}
              onClick={() => handleTabChange("sent")}
              className={`flex-1 rounded-lg px-5 py-2 text-xs font-bold transition-colors md:flex-none ${
                activeTab === "sent"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sent
            </button>
          </div>

          <div className="flex w-full items-center gap-1.5 overflow-x-auto text-xs md:w-auto" role="group" aria-label="Filter by status">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={statusFilter === filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  statusFilter === filter.value
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading guidance requests…" />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={`No ${statusFilter !== "ALL" ? `${statusFilter.toLowerCase()} ` : ""}${activeTab} guidance requests`}
            description={
              activeTab === "sent"
                ? "You haven't sent any guidance requests yet. Explore peer mentors in Skill Discovery to start learning."
                : "You have no incoming guidance requests at the moment."
            }
            action={
              activeTab === "sent" ? (
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Discover peer mentors
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => {
              const otherUser = activeTab === "received" ? request.sender : request.receiver;
              const formattedDate = new Date(request.createdAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <article
                  key={request.id}
                  className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={otherUser.name} size="sm" />
                        <div>
                          <span className="block text-xs font-semibold text-slate-600">
                            {activeTab === "received" ? "From learner" : "To mentor"}
                          </span>
                          <span className="block text-sm font-bold text-slate-900">{otherUser.name}</span>
                        </div>
                      </div>

                      <span className="text-slate-400" aria-hidden="true">·</span>

                      <span className="flex items-center gap-1 rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        {request.skill.name} ({request.skill.category})
                      </span>

                      <span className="text-slate-400" aria-hidden="true">·</span>

                      <span className="text-xs font-medium text-slate-600">{formattedDate}</span>
                    </div>

                    <p className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm leading-6 text-slate-700">
                      &quot;{request.message}&quot;
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center md:w-auto">
                    <StatusBadge status={request.status} className="justify-center" />

                    {activeTab === "received" && request.status === "PENDING" && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request.id, "ACCEPTED")}
                          disabled={actionLoading === request.id}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(request.id, "REJECTED")}
                          disabled={actionLoading === request.id}
                          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject
                        </button>
                      </div>
                    )}

                    {request.status === "ACCEPTED" && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(request.id, "COMPLETED")}
                        disabled={actionLoading === request.id}
                        className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark as completed
                      </button>
                    )}

                    {request.status === "COMPLETED" &&
                      (request.hasRated ? (
                        <StatusBadge
                          status="ACCEPTED"
                          label="Feedback submitted"
                          className="justify-center"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRatingTarget(request)}
                          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                          Leave feedback
                        </button>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {ratingTarget && (
        <RatingModal
          guidanceRequestId={ratingTarget.id}
          targetUserName={activeTab === "received" ? ratingTarget.sender.name : ratingTarget.receiver.name}
          skillName={ratingTarget.skill.name}
          isOpen={!!ratingTarget}
          onClose={() => setRatingTarget(null)}
          onSuccess={() => {
            fetchRequests();
          }}
        />
      )}

      <Footer />
    </div>
  );
}
