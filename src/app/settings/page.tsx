"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  User,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Save,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

interface SkillCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string;
}

interface UserSkillItem {
  id: string;
  userId: string;
  skillId: string;
  proficiencyLevel: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
  canTeach: boolean;
  skill: SkillCatalogItem;
}

interface ProfileData {
  id: string;
  name: string;
  email: string;
  branch?: string;
  year?: string;
  bio?: string;
  profileImage?: string;
}

export default function SettingsPage() {
  const router = useRouter();

  // Profile Form state
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [branch, setBranch] = useState("Computer Science");
  const [year, setYear] = useState("3rd Year");
  const [bio, setBio] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Skill Management state
  const [skillsCatalog, setSkillsCatalog] = useState<SkillCatalogItem[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkillItem[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedProficiency, setSelectedProficiency] = useState<"BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT">("INTERMEDIATE");
  const [canTeach, setCanTeach] = useState(true);
  const [skillError, setSkillError] = useState<string | null>(null);
  const [skillMessage, setSkillMessage] = useState<string | null>(null);
  const [addingSkill, setAddingSkill] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [profileRes, catalogRes, userSkillsRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/skills"),
          fetch("/api/profile/skills"),
        ]);

        if (!profileRes.ok) {
          router.push("/login");
          return;
        }

        const profileData = await profileRes.json();
        const catalogData = await catalogRes.json();
        const userSkillsData = await userSkillsRes.json();

        setProfile(profileData.profile);
        setName(profileData.profile.name || "");
        setBranch(profileData.profile.branch || "Computer Science");
        setYear(profileData.profile.year || "3rd Year");
        setBio(profileData.profile.bio || "");

        setSkillsCatalog(catalogData.skills || []);
        setUserSkills(userSkillsData.userSkills || []);
        if (catalogData.skills?.length > 0) {
          setSelectedSkillId(catalogData.skills[0].id);
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMessage(null);
    setProfileError(null);
    setSavingProfile(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, branch, year, bio }),
      });

      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Failed to update profile.");
      } else {
        setProfileMessage("Profile updated successfully!");
        setProfile(data.profile);
      }
    } catch {
      setProfileError("An unexpected error occurred.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    setSkillError(null);
    setSkillMessage(null);
    setAddingSkill(true);

    try {
      const res = await fetch("/api/profile/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId: selectedSkillId,
          proficiencyLevel: selectedProficiency,
          canTeach,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSkillError(data.error || "Failed to add skill.");
      } else {
        setSkillMessage("Skill added to profile!");
        setUserSkills((prev) => [data.userSkill, ...prev]);
      }
    } catch {
      setSkillError("An unexpected error occurred.");
    } finally {
      setAddingSkill(false);
    }
  }

  async function handleToggleCanTeach(userSkillId: string, currentProficiency: string, currentCanTeach: boolean) {
    try {
      const res = await fetch(`/api/profile/skills/${userSkillId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proficiencyLevel: currentProficiency,
          canTeach: !currentCanTeach,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserSkills((prev) =>
          prev.map((s) => (s.id === userSkillId ? { ...s, canTeach: !currentCanTeach } : s))
        );
      }
    } catch (err) {
      console.error("Toggle error:", err);
    }
  }

  async function handleDeleteSkill(userSkillId: string) {
    try {
      const res = await fetch(`/api/profile/skills/${userSkillId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUserSkills((prev) => prev.filter((s) => s.id !== userSkillId));
      }
    } catch (err) {
      console.error("Delete skill error:", err);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            Loading settings & profile...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Profile & Skill Settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Maintain your student profile identity and manage skills you want to learn or guide others in.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Section 1: Edit Profile Details */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Student Profile Details</h2>
                <p className="text-xs text-slate-500">Public profile details visible to college peers</p>
              </div>
            </div>

            {profileMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{profileMessage}</span>
              </div>
            )}

            {profileError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-600" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Student Email (Read-Only)
                </label>
                <input
                  type="email"
                  value={profile?.email || ""}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics Engineering">Electronics Engineering</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Bio / Learning & Mentoring Interests
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share what skills you excel at and what topics you are looking to learn..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? "Saving Profile..." : "Save Profile Changes"}
              </button>
            </form>
          </div>

          {/* Section 2: Skill Management Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">My Skill Management</h2>
                <p className="text-xs text-slate-500">Add skills, set proficiency, and indicate guidance availability</p>
              </div>
            </div>

            {/* Add Skill Form */}
            <form onSubmit={handleAddSkill} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5 text-blue-600" /> Add New Skill from Catalog
              </h3>

              {skillError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>{skillError}</span>
                </div>
              )}

              {skillMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{skillMessage}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Select Skill</label>
                  <select
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none"
                  >
                    {skillsCatalog.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Proficiency Level</label>
                    <select
                      value={selectedProficiency}
                      onChange={(e) => setSelectedProficiency(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none"
                    >
                      <option value="BEGINNER">BEGINNER</option>
                      <option value="INTERMEDIATE">INTERMEDIATE</option>
                      <option value="ADVANCED">ADVANCED</option>
                      <option value="EXPERT">EXPERT</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Can Teach Others?</label>
                    <button
                      type="button"
                      onClick={() => setCanTeach(!canTeach)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                        canTeach ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-500"
                      }`}
                    >
                      <span>{canTeach ? "Yes (Can Guide)" : "No (Learning)"}</span>
                      {canTeach ? <ToggleRight className="h-4 w-4 text-emerald-600" /> : <ToggleLeft className="h-4 w-4 text-slate-400" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addingSkill}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-sm"
                >
                  {addingSkill ? "Adding Skill..." : "Add Skill to Profile"}
                </button>
              </div>
            </form>

            {/* List of Added Skills */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Current Added Skills ({userSkills.length})
              </h3>

              {userSkills.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No skills added to your profile yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {userSkills.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{item.skill.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                            {item.proficiencyLevel}
                          </span>
                          <span
                            onClick={() => handleToggleCanTeach(item.id, item.proficiencyLevel, item.canTeach)}
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              item.canTeach
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {item.canTeach ? "Can Guide ✓" : "Learner Only"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteSkill(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Remove Skill"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
