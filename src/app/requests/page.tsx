"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RatingModal } from "@/components/ratings/RatingModal";
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Filter,
  Check,
  X,
  Sparkles,
  Star,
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

export default function RequestsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [requests, setRequests] = useState<GuidanceRequestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Rating Modal State
  const [ratingTarget, setRatingTarget] = useState<GuidanceRequestData | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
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
    fetchRequests();
  }, [fetchRequests]);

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
        setNotification({ type: "success", message: data.message || `Request updated to ${newStatus}.` });
        fetchRequests();
      }
    } catch {
      setNotification({ type: "error", message: "Network error updating request status." });
    } finally {
      setActionLoading(null);
    }
  }

  // Filter requests by status
  const filteredRequests = requests.filter((r) => {
    if (statusFilter === "ALL") return true;
    return r.status === statusFilter;
  });

  // Calculate quick count metrics
  const pendingCount = requests.filter((r) => r.status === "PENDING").length;
  const acceptedCount = requests.filter((r) => r.status === "ACCEPTED").length;
  const completedCount = requests.filter((r) => r.status === "COMPLETED").length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Page Title & Status Badge */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Guidance Request System</h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage incoming peer mentorship requests and track your outgoing guidance requests.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-100">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> State Machine: PENDING &rarr; ACCEPTED &rarr; COMPLETED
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
            <button
              onClick={() => setNotification(null)}
              className="text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Overview Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider block">Pending Requests</span>
              <p className="text-2xl font-extrabold text-slate-900">{pendingCount}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider block">Active Sessions</span>
              <p className="text-2xl font-extrabold text-slate-900">{acceptedCount}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider block">Completed Sessions</span>
              <p className="text-2xl font-extrabold text-slate-900">{completedCount}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Tab & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Main Tabs */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setActiveTab("received")}
              className={`flex-1 md:flex-none px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "received"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Received Requests (Inbound)
            </button>
            <button
              onClick={() => setActiveTab("sent")}
              className={`flex-1 md:flex-none px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "sent"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Sent Requests (Outbound)
            </button>
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto text-xs">
            {["ALL", "PENDING", "ACCEPTED", "REJECTED", "COMPLETED"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  statusFilter === st
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Requests List Grid */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Loading guidance requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-4">
            <div className="h-12 w-12 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              No {statusFilter !== "ALL" ? statusFilter.toLowerCase() : ""} {activeTab} guidance requests
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {activeTab === "sent"
                ? "You haven't sent any guidance requests yet. Explore peer mentors in Skill Discovery to start learning!"
                : "You have no incoming guidance requests at the moment."}
            </p>
            {activeTab === "sent" && (
              <Link
                href="/discover"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
              >
                Discover Peer Mentors
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((req) => {
              const otherUser = activeTab === "received" ? req.sender : req.receiver;
              const formattedDate = new Date(req.createdAt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-slate-300 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Avatar & User Name */}
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {otherUser.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-400 block">
                            {activeTab === "received" ? "From Learner:" : "To Mentor:"}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{otherUser.name}</span>
                        </div>
                      </div>

                      <span>•</span>

                      {/* Skill Tag */}
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {req.skill.name} ({req.skill.category})
                      </span>

                      <span>•</span>

                      {/* Created Date */}
                      <span className="text-[11px] text-slate-400 font-medium">{formattedDate}</span>
                    </div>

                    {/* Message Bubble */}
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed font-normal">
                      &quot;{req.message}&quot;
                    </div>
                  </div>

                  {/* Actions & Status Badge Footer */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
                    {/* Status Badge */}
                    <div className="text-center md:text-right">
                      {req.status === "PENDING" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold rounded-lg">
                          <Clock className="h-3.5 w-3.5" /> PENDING
                        </span>
                      )}
                      {req.status === "ACCEPTED" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg">
                          <CheckCircle2 className="h-3.5 w-3.5" /> ACCEPTED
                        </span>
                      )}
                      {req.status === "REJECTED" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold rounded-lg">
                          <XCircle className="h-3.5 w-3.5" /> REJECTED
                        </span>
                      )}
                      {req.status === "COMPLETED" && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold rounded-lg">
                          <BookOpen className="h-3.5 w-3.5" /> COMPLETED
                        </span>
                      )}
                    </div>

                    {/* Action Buttons based on Rules */}
                    {/* Rule 7: Only Receiver can ACCEPT or REJECT a PENDING request */}
                    {activeTab === "received" && req.status === "PENDING" && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStatusUpdate(req.id, "ACCEPTED")}
                          disabled={actionLoading === req.id}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(req.id, "REJECTED")}
                          disabled={actionLoading === req.id}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold rounded-xl border border-slate-200 transition-colors flex items-center gap-1"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}

                    {/* Rule 8: Participant can mark ACCEPTED request as COMPLETED */}
                    {req.status === "ACCEPTED" && (
                      <button
                        onClick={() => handleStatusUpdate(req.id, "COMPLETED")}
                        disabled={actionLoading === req.id}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark as Completed
                      </button>
                    )}

                    {/* STEP 8: RATING ELIGIBILITY ACTION FOR COMPLETED REQUESTS */}
                    {req.status === "COMPLETED" && (
                      <div>
                        {req.hasRated ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Feedback Submitted
                          </span>
                        ) : (
                          <button
                            onClick={() => setRatingTarget(req)}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                          >
                            <Star className="h-3.5 w-3.5 fill-amber-200" />
                            Leave Feedback
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Rating Modal Integration */}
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
