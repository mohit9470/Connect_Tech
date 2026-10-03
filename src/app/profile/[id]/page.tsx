"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SendRequestModal } from "@/components/requests/SendRequestModal";
import { ReportUserModal } from "@/components/reports/ReportUserModal";
import {
  User,
  ShieldCheck,
  BookOpen,
  Star,
  MessageSquare,
  GraduationCap,
  Calendar,
  Flag,
} from "lucide-react";

interface PublicProfileData {
  id: string;
  name: string;
  branch?: string;
  year?: string;
  bio?: string;
  profileImage?: string;
  verificationStatus: string;
  averageRating?: number | null;
  communicationAverage?: number | null;
  knowledgeAverage?: number | null;
  helpfulnessAverage?: number | null;
  totalRatings?: number;
  skills: Array<{
    id: string;
    proficiencyLevel: string;
    canTeach: boolean;
    skill: {
      id: string;
      name: string;
      category: string;
      description: string;
    };
  }>;
  receivedRatings: Array<{
    communicationScore: number;
    knowledgeScore: number;
    helpfulnessScore: number;
    comment?: string;
    createdAt: string;
    reviewer: { name: string };
  }>;
}

export default function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch(`/api/users/${resolvedParams.id}`);
        if (!res.ok) {
          setError("Student profile not found.");
          return;
        }
        const data = await res.json();
        setProfile(data.user);
      } catch {
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            Loading student profile...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <h1 className="text-2xl font-bold text-slate-800">Student Profile Not Found</h1>
            <p className="text-sm text-slate-500">The profile you are trying to view does not exist or has been removed.</p>
            <Link href="/discover" className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
              Back to Discover
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const teachableSkills = profile.skills
    .filter((s) => s.canTeach)
    .map((s) => ({
      id: s.skill.id,
      name: s.skill.name,
      category: s.skill.category,
    }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Profile Card Header */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
              {profile.name.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{profile.name}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Student
                </span>
                {profile.averageRating && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    {profile.averageRating} ({profile.totalRatings} reviews)
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 font-medium flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                  {profile.branch || "Computer Science"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {profile.year || "3rd Year"}
                </span>
              </p>

              {profile.bio && <p className="text-xs text-slate-600 pt-1.5 max-w-2xl leading-relaxed">{profile.bio}</p>}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Send Guidance Request
            </button>
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="w-full sm:w-auto px-4 py-3 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
            >
              <Flag className="h-3.5 w-3.5" />
              Report Student
            </button>
          </div>
        </div>

        {/* Skills Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              Verified Skills & Proficiency
            </h2>

            {profile.skills.length === 0 ? (
              <p className="text-xs text-slate-400">This student has not added any skills yet.</p>
            ) : (
              <div className="space-y-3">
                {profile.skills.map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{item.skill.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{item.skill.description}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md block mb-1">
                        {item.proficiencyLevel}
                      </span>
                      {item.canTeach ? (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          Available to Guide ✓
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          Learning
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ratings & Peer Feedback */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
              Peer Guidance Ratings & Feedback ({profile.receivedRatings.length})
            </h2>

            {profile.receivedRatings.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs space-y-1">
                <p className="font-semibold text-slate-600">No peer reviews yet</p>
                <p>Ratings appear here after completing eligible guidance sessions.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Aggregate Category Averages */}
                <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-center">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Communication</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.communicationAverage || "-"} / 5</span>
                  </div>
                  <div className="space-y-0.5 border-x border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Knowledge</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.knowledgeAverage || "-"} / 5</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Helpfulness</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.helpfulnessAverage || "-"} / 5</span>
                  </div>
                </div>

                {/* Individual Comments List */}
                <div className="space-y-3">
                  {profile.receivedRatings.map((r, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{r.reviewer.name}</span>
                        <span className="text-amber-600 font-bold flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400" />
                          {((r.communicationScore + r.knowledgeScore + r.helpfulnessScore) / 3).toFixed(1)} / 5.0
                        </span>
                      </div>
                      {r.comment && <p className="text-xs text-slate-600 italic">&quot;{r.comment}&quot;</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal Integration */}
      <SendRequestModal
        receiverId={profile.id}
        receiverName={profile.name}
        availableSkills={teachableSkills}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <ReportUserModal
        reportedUserId={profile.id}
        reportedUserName={profile.name}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

      <Footer />
    </div>
  );
}
