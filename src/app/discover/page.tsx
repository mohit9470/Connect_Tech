"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SendRequestModal } from "@/components/requests/SendRequestModal";
import {
  Search,
  Sparkles,
  BookOpen,
  Star,
  MessageSquare,
  RotateCcw,
} from "lucide-react";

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

export default function DiscoverPage() {
  const [skillsCatalog, setSkillsCatalog] = useState<SkillItem[]>([]);
  const [students, setStudents] = useState<StudentMentorCard[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedProficiency, setSelectedProficiency] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [canTeachOnly, setCanTeachOnly] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetStudent, setTargetStudent] = useState<{ id: string; name: string; skills: SkillItem[] } | null>(null);

  // Fetch official skill catalog once
  useEffect(() => {
    async function fetchSkills() {
      try {
        const res = await fetch("/api/skills");
        const data = await res.json();
        if (res.ok) {
          setSkillsCatalog(data.skills || []);
        }
      } catch (err) {
        console.error("Failed to load skills catalog:", err);
      }
    }
    fetchSkills();
  }, []);

  // Fetch student mentors matching search & filter parameters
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
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedSkillId, selectedProficiency, selectedBranch, selectedYear, canTeachOnly]);

  useEffect(() => {
    performSearch();
  }, [performSearch]);

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedSkillId("");
    setSelectedProficiency("");
    setSelectedBranch("");
    setSelectedYear("");
    setCanTeachOnly(false);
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

    setTargetStudent({
      id: student.id,
      name: student.name,
      skills: teachableSkills,
    });
    setIsModalOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Discover Peer Mentors</h1>
            <p className="text-sm text-slate-500 mt-1">
              Turn &quot;I want to learn a skill&quot; into &quot;Here are verified student mentors who can guide you.&quot;
            </p>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold border border-blue-100">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" /> Real-time Skill Discovery Engine
          </div>
        </div>

        {/* Quick Skill Category Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedSkillId("")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedSkillId === ""
                ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            All Skills ({skillsCatalog.length})
          </button>
          {skillsCatalog.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSkillId(s.id === selectedSkillId ? "" : s.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedSkillId === s.id
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by skill name, topic, or mentor name (e.g. 'Python', 'Rahul')..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm"
              />
            </div>
            {(searchQuery || selectedSkillId || selectedProficiency || selectedBranch || selectedYear || canTeachOnly) && (
              <button
                onClick={handleResetFilters}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear Filters
              </button>
            )}
          </div>

          {/* Filter Dropdowns Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Proficiency Level</label>
              <select
                value={selectedProficiency}
                onChange={(e) => setSelectedProficiency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none"
              >
                <option value="">All Proficiencies</option>
                <option value="EXPERT">EXPERT</option>
                <option value="ADVANCED">ADVANCED</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="BEGINNER">BEGINNER</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Branch</label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none"
              >
                <option value="">All Branches</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics Engineering">Electronics Engineering</option>
                <option value="Data Science">Data Science</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Year of Study</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none"
              >
                <option value="">All Years</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Availability</label>
              <button
                type="button"
                onClick={() => setCanTeachOnly(!canTeachOnly)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                  canTeachOnly
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-600"
                }`}
              >
                <span>{canTeachOnly ? "Available Mentors Only ✓" : "Show All Students"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Info Bar */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <span>
            Showing <strong>{students.length}</strong> matching student mentors
          </span>
          {selectedSkillId && (
            <span className="text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-md">
              Filtered by: {skillsCatalog.find((s) => s.id === selectedSkillId)?.name}
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Searching matching student mentors...</p>
          </div>
        ) : students.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-4">
            <div className="h-12 w-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No matching student mentors found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              We couldn&apos;t find any students matching your exact filter criteria. Try adjusting your search query or clearing branch/proficiency filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* Mentor Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((student) => (
              <div
                key={student.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Top Mentor Header */}
                  <div className="flex items-start gap-3.5">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-bold text-slate-900 text-base truncate">{student.name}</h3>
                        <span className="text-xs text-amber-600 font-bold flex items-center gap-1 shrink-0">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          {student.averageRating ? student.averageRating : "New"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate">
                        {student.branch || "Computer Science"} • {student.year || "3rd Year"}
                      </p>
                    </div>
                  </div>

                  {student.bio && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      &quot;{student.bio}&quot;
                    </p>
                  )}

                  {/* Skills List */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Skills & Proficiency
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {student.skills.map((us) => (
                        <span
                          key={us.id}
                          className={`text-xs px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1.5 ${
                            us.canTeach
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          <span>{us.skill.name}</span>
                          <span className="text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            {us.proficiencyLevel}
                          </span>
                          {us.canTeach && <span className="text-emerald-600 text-[10px] font-bold">✓ Guide</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <Link
                    href={`/profile/${student.id}`}
                    className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl text-center transition-colors"
                  >
                    View Profile
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleOpenRequestModal(student)}
                    className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl text-center transition-colors shadow-sm flex items-center justify-center gap-1"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Request Guidance
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Integration */}
      {targetStudent && (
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
