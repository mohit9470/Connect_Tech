"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SendRequestModal } from "@/components/requests/SendRequestModal";
import { ReportUserModal } from "@/components/reports/ReportUserModal";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BookOpen,
  Star,
  MessageSquare,
  GraduationCap,
  Calendar,
  Flag,
  UserX,
} from "lucide-react";

function formatProficiency(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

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
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="flex flex-1 items-center justify-center p-4">
          <LoadingState label="Loading student profile…" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center p-4 py-16">
          <EmptyState
            icon={UserX}
            title="Student profile not found"
            description="This profile does not exist or has been removed."
            action={
              <Link href="/discover" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700">
                Back to discover
              </Link>
            }
          />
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
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile header */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center md:p-8">
          <div className="flex items-start gap-5">
            <Avatar name={profile.name} size="xl" />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">{profile.name}</h1>
                <StatusBadge
                  status={profile.verificationStatus}
                  label={profile.verificationStatus === "VERIFIED" ? "Verified student" : "Unverified student"}
                />
                {profile.averageRating != null && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {profile.averageRating} ({profile.totalRatings ?? 0} reviews)
                  </span>
                )}
              </div>

              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-600">
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  {profile.branch || "Computer Science"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  {profile.year || "3rd Year"}
                </span>
              </p>

              {profile.bio && <p className="max-w-2xl text-sm leading-6 text-slate-600">{profile.bio}</p>}
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col items-stretch gap-3 sm:flex-row md:w-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              Send guidance request
            </button>
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              Report student
            </button>
          </div>
        </div>

        {/* Skills Section */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
              Skills &amp; proficiency
            </h2>

            {profile.skills.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">This student has not added any skills yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {profile.skills.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900">{item.skill.name}</h3>
                      <p className="mt-0.5 text-sm leading-6 text-slate-600">{item.skill.description}</p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">
                        {formatProficiency(item.proficiencyLevel)}
                      </span>
                      <StatusBadge
                        status={item.canTeach ? "TEACH" : "LEARNER"}
                        className="px-2 py-0.5"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Ratings & peer feedback */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              Peer feedback ({profile.receivedRatings.length})
            </h2>

            {profile.receivedRatings.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-600">
                <p className="font-semibold text-slate-800">No peer reviews yet</p>
                <p className="mt-1">Ratings appear here after completed guidance sessions.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center">
                  <div className="space-y-0.5">
                    <span className="block text-xs font-semibold text-slate-600">Communication</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.communicationAverage ?? "-"} / 5</span>
                  </div>
                  <div className="space-y-0.5 border-x border-slate-200">
                    <span className="block text-xs font-semibold text-slate-600">Knowledge</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.knowledgeAverage ?? "-"} / 5</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-xs font-semibold text-slate-600">Helpfulness</span>
                    <span className="text-sm font-extrabold text-slate-900">{profile.helpfulnessAverage ?? "-"} / 5</span>
                  </div>
                </div>

                <ul className="space-y-4">
                  {profile.receivedRatings.map((rating) => (
                    <li
                      key={`${rating.reviewer.name}-${rating.createdAt}`}
                      className="border-t border-slate-100 pt-4 first:border-0 first:pt-0"
                    >
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-bold text-slate-800">{rating.reviewer.name}</span>
                        <span className="flex items-center gap-1 font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                          {((rating.communicationScore + rating.knowledgeScore + rating.helpfulnessScore) / 3).toFixed(1)} / 5.0
                        </span>
                      </div>
                      {rating.comment && (
                        <p className="mt-1.5 text-sm italic leading-6 text-slate-600">&quot;{rating.comment}&quot;</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Modal Integration */}
      {isModalOpen && (
        <SendRequestModal
          receiverId={profile.id}
          receiverName={profile.name}
          availableSkills={teachableSkills}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {isReportModalOpen && (
        <ReportUserModal
          reportedUserId={profile.id}
          reportedUserName={profile.name}
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}

      <Footer />
    </div>
  );
}
