"use client";

import { useCallback, useEffect, useState, use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SendRequestModal } from "@/components/requests/SendRequestModal";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import {
  AlertCircle,
  Check,
  GraduationCap,
  MessageSquare,
  Minus,
  RotateCcw,
  Search,
  Star,
} from "lucide-react";

function formatProficiency(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

interface SkillItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

interface UserSkillMapping {
  id: string;
  proficiencyLevel: string;
  canTeach: boolean;
  skill: SkillItem;
}

interface StudentMentorCard {
  id: string;
  name: string;
  branch?: string;
  year?: string;
  bio?: string;
  profileImage?: string;
  verificationStatus: string;
  skills: UserSkillMapping[];
  averageRating?: number | null;
  totalRatings: number;
}

export default function DiscoverPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const routeParams = use(searchParams);
  const initialQuery = typeof routeParams.q === "string" ? routeParams.q : "";
  const [skillsCatalog, setSkillsCatalog] = useState<SkillItem[]>([]);
  const [students, setStudents] = useState<StudentMentorCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedProficiency, setSelectedProficiency] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [canTeachOnly, setCanTeachOnly] = useState(true);

  // Request modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetStudent, setTargetStudent] = useState<{ id: string; name: string; skills: SkillItem[] } | null>(null);

  useEffect(() => {
    async function fetchSkills() {
      try {
        const res = await fetch("/api/skills");
        const data = await res.json();
        if (res.ok) setSkillsCatalog(data.skills || []);
      } catch (err) {
        console.error("Failed to load skills catalog:", err);
      }
    }
    fetchSkills();
  }, []);

  const performSearch = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (selectedSkillId) params.set("skillId", selectedSkillId);
      if (selectedProficiency) params.set("proficiency", selectedProficiency);
      if (selectedBranch) params.set("branch", selectedBranch);
      if (selectedYear) params.set("year", selectedYear);
      if (canTeachOnly) params.set("canTeach", "true");

      const res = await fetch(`/api/skills/search?${params.toString()}`);
      const data = await res.json();

      if (res.ok) {
        setStudents(data.students || []);
        setSearchError(null);
      } else {
        setSearchError(data.error || "We couldn’t load peer mentors. Try again.");
      }
    } catch (err) {
      console.error("Search failed:", err);
      setSearchError("We couldn’t load peer mentors. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedSkillId, selectedProficiency, selectedBranch, selectedYear, canTeachOnly]);

  // Debounce so typing does not fire a request per keystroke.
  useEffect(() => {
    const timeout = window.setTimeout(() => performSearch(), 250);
    return () => window.clearTimeout(timeout);
  }, [performSearch]);

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedSkillId("");
    setSelectedProficiency("");
    setSelectedBranch("");
    setSelectedYear("");
    setCanTeachOnly(true);
  }

  function handleOpenRequestModal(student: StudentMentorCard) {
    const teachableSkills = student.skills
      .filter((s) => s.canTeach)
      .map((s) => ({
        id: s.skill.id,
        name: s.skill.name,
        category: s.skill.category,
        description: s.skill.description,
      }));

    setTargetStudent({ id: student.id, name: student.name, skills: teachableSkills });
    setIsModalOpen(true);
  }

  const hasFilters = Boolean(
    searchQuery || selectedSkillId || selectedProficiency || selectedBranch || selectedYear || !canTeachOnly,
  );

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Find a peer who can help
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Search skills, compare student profiles, and find someone whose experience fits what you want to learn.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          {/* Skill shortcuts */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="group" aria-label="Filter by skill">
            <button
              type="button"
              onClick={() => setSelectedSkillId("")}
              aria-pressed={selectedSkillId === ""}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                selectedSkillId === ""
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All skills ({skillsCatalog.length})
            </button>
            {skillsCatalog.map((skill) => (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkillId(skill.id === selectedSkillId ? "" : skill.id)}
                aria-pressed={selectedSkillId === skill.id}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedSkillId === skill.id
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800"
                }`}
              >
                {skill.name}
              </button>
            ))}
          </div>

          {/* Search and filters */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <label htmlFor="mentor-search" className="sr-only">
                  Search by skill, topic, or student name
                </label>
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" aria-hidden="true" />
                <input
                  id="mentor-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try a skill, topic, or student name"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Clear filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="filter-proficiency" className="mb-1 block text-xs font-semibold text-slate-600">
                  Proficiency level
                </label>
                <select
                  id="filter-proficiency"
                  value={selectedProficiency}
                  onChange={(e) => setSelectedProficiency(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                >
                  <option value="">All proficiencies</option>
                  <option value="EXPERT">Expert</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="BEGINNER">Beginner</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-branch" className="mb-1 block text-xs font-semibold text-slate-600">
                  Branch
                </label>
                <select
                  id="filter-branch"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                >
                  <option value="">All branches</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics Engineering">Electronics Engineering</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                </select>
              </div>

              <div>
                <label htmlFor="filter-year" className="mb-1 block text-xs font-semibold text-slate-600">
                  Year of study
                </label>
                <select
                  id="filter-year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                >
                  <option value="">All years</option>
                  <option value="1st Year">1st year</option>
                  <option value="2nd Year">2nd year</option>
                  <option value="3rd Year">3rd year</option>
                  <option value="4th Year">4th year</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold text-slate-600">Availability</span>
                <button
                  type="button"
                  onClick={() => setCanTeachOnly(!canTeachOnly)}
                  aria-pressed={canTeachOnly}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    canTeachOnly
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {canTeachOnly ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {canTeachOnly ? "Mentors available" : "All students"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Results summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p aria-live="polite">
              Showing <strong className="text-slate-900">{students.length}</strong>{" "}
              {students.length === 1 ? "student mentor" : "student mentors"}
            </p>
            {selectedSkillId && (
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                Filtered by: {skillsCatalog.find((s) => s.id === selectedSkillId)?.name}
              </span>
            )}
          </div>

          {searchError ? (
            <EmptyState
              icon={AlertCircle}
              title="Peer mentors didn’t load"
              description={searchError}
              action={
                <button
                  type="button"
                  onClick={performSearch}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                >
                  Try again
                </button>
              }
            />
          ) : loading ? (
            <LoadingState label="Searching matching student mentors…" />
          ) : students.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No mentors match those filters"
              description="Try a different skill, clear a filter, or search for a broader topic."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700"
                >
                  Reset all filters
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {students.map((student) => (
                <article
                  key={student.id}
                  className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-300"
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={student.name} size="lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-base font-bold text-slate-900">{student.name}</h2>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                            {student.averageRating ?? "New"}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-slate-600">
                          {student.branch || "Computer Science"} · {student.year || "3rd Year"}
                        </p>
                      </div>
                    </div>

                    {student.bio && (
                      <p className="line-clamp-2 text-sm leading-6 text-slate-600">{student.bio}</p>
                    )}

                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-slate-600">Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {student.skills.map((userSkill) => (
                          <span
                            key={userSkill.id}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold ${
                              userSkill.canTeach
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-slate-50 text-slate-700"
                            }`}
                          >
                            {userSkill.skill.name}
                            <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-bold text-slate-600">
                              {formatProficiency(userSkill.proficiencyLevel)}
                            </span>
                            {userSkill.canTeach && (
                              <>
                                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                                <span className="sr-only">Available to guide</span>
                              </>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                    <Link
                      href={`/profile/${student.id}`}
                      className="rounded-xl bg-slate-100 px-3 py-2.5 text-center text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                    >
                      View profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenRequestModal(student)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      Request guidance
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      {targetStudent && isModalOpen && (
        <SendRequestModal
          receiverId={targetStudent.id}
          receiverName={targetStudent.name}
          availableSkills={targetStudent.skills}
          defaultSkillId={selectedSkillId}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      <Footer />
    </div>
  );
}
