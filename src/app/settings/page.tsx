"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Notice } from "@/components/ui/Notice";
import { LoadingState } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BookOpen,
  Plus,
  Save,
  ToggleLeft,
  ToggleRight,
  Trash2,
  User,
} from "lucide-react";

type ProficiencyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";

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
  proficiencyLevel: ProficiencyLevel;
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

function formatProficiency(level: string) {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

export default function SettingsPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [branch, setBranch] = useState("Computer Science");
  const [year, setYear] = useState("3rd Year");
  const [bio, setBio] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [skillsCatalog, setSkillsCatalog] = useState<SkillCatalogItem[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkillItem[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [selectedProficiency, setSelectedProficiency] = useState<ProficiencyLevel>("INTERMEDIATE");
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
        setProfileMessage("Profile updated.");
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
        setSkillMessage("Skill added to your profile.");
        setUserSkills((prev) => [data.userSkill, ...prev]);
      }
    } catch {
      setSkillError("An unexpected error occurred.");
    } finally {
      setAddingSkill(false);
    }
  }

  async function handleToggleCanTeach(
    userSkillId: string,
    currentProficiency: string,
    currentCanTeach: boolean,
  ) {
    try {
      const res = await fetch(`/api/profile/skills/${userSkillId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proficiencyLevel: currentProficiency,
          canTeach: !currentCanTeach,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSkillError(data.error || "Failed to update guidance availability.");
        return;
      }

      setSkillError(null);
      setUserSkills((prev) =>
        prev.map((skill) =>
          skill.id === userSkillId ? { ...skill, canTeach: !currentCanTeach } : skill,
        ),
      );
    } catch {
      setSkillError("Network error updating guidance availability.");
    }
  }

  async function handleDeleteSkill(userSkillId: string) {
    try {
      const res = await fetch(`/api/profile/skills/${userSkillId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUserSkills((prev) => prev.filter((skill) => skill.id !== userSkillId));
        setSkillError(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setSkillError(data.error || "Failed to remove skill.");
      }
    } catch {
      setSkillError("Network error removing skill.");
    }
  }

  if (loading) {
    return (
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="flex flex-1 items-center justify-center p-4">
          <LoadingState label="Loading settings and profile…" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Profile and skill settings
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Maintain your student profile and manage the skills you want to learn or guide others in.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Profile details */}
          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Student profile</h2>
                <p className="text-sm text-slate-600">Visible to other students on your profile page.</p>
              </div>
            </div>

            {profileMessage && <Notice tone="success" message={profileMessage} onDismiss={() => setProfileMessage(null)} />}
            {profileError && <Notice tone="error" message={profileError} onDismiss={() => setProfileError(null)} />}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="settings-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Full name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="settings-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Student email (read-only)
                </label>
                <input
                  id="settings-email"
                  type="email"
                  value={profile?.email || ""}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-branch" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Branch
                  </label>
                  <select
                    id="settings-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics Engineering">Electronics Engineering</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="settings-year" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Year
                  </label>
                  <select
                    id="settings-year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="settings-bio" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Bio and interests
                </label>
                <textarea
                  id="settings-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share what skills you excel at and what topics you are looking to learn…"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {savingProfile ? "Saving profile…" : "Save profile"}
              </button>
            </form>
          </section>

          {/* Skills */}
          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Skill management</h2>
                <p className="text-sm text-slate-600">Add skills, set proficiency, and indicate guidance availability.</p>
              </div>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Plus className="h-4 w-4 text-blue-700" aria-hidden="true" /> Add a skill from the catalog
              </h3>

              {skillError && <Notice tone="error" message={skillError} onDismiss={() => setSkillError(null)} />}
              {skillMessage && <Notice tone="success" message={skillMessage} onDismiss={() => setSkillMessage(null)} />}

              <div className="space-y-3">
                <div>
                  <label htmlFor="settings-skill" className="mb-1 block text-sm font-semibold text-slate-700">
                    Skill
                  </label>
                  <select
                    id="settings-skill"
                    value={selectedSkillId}
                    onChange={(e) => setSelectedSkillId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    {skillsCatalog.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name} ({skill.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="settings-proficiency" className="mb-1 block text-sm font-semibold text-slate-700">
                      Proficiency
                    </label>
                    <select
                      id="settings-proficiency"
                      value={selectedProficiency}
                      onChange={(e) => setSelectedProficiency(e.target.value as ProficiencyLevel)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                      <option value="EXPERT">Expert</option>
                    </select>
                  </div>

                  <div>
                    <span className="mb-1 block text-sm font-semibold text-slate-700">Can guide others?</span>
                    <button
                      type="button"
                      aria-pressed={canTeach}
                      onClick={() => setCanTeach(!canTeach)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                        canTeach
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span>{canTeach ? "Yes, I can guide" : "No, learning only"}</span>
                      {canTeach ? (
                        <ToggleRight className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <ToggleLeft className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={addingSkill}
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                >
                  {addingSkill ? "Adding skill…" : "Add skill to profile"}
                </button>
              </div>
            </form>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Current skills ({userSkills.length})</h3>

              {userSkills.length === 0 ? (
                <p className="text-sm text-slate-600">No skills added to your profile yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {userSkills.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-slate-900">{item.skill.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800">
                            {formatProficiency(item.proficiencyLevel)}
                          </span>
                          <button
                            type="button"
                            aria-pressed={item.canTeach}
                            aria-label={`${item.canTeach ? "Disable" : "Enable"} guidance for ${item.skill.name}`}
                            onClick={() =>
                              handleToggleCanTeach(item.id, item.proficiencyLevel, item.canTeach)
                            }
                            className="rounded transition-opacity hover:opacity-80"
                          >
                            <StatusBadge
                              status={item.canTeach ? "TEACH" : "LEARNER"}
                              label={item.canTeach ? "Can guide" : "Learning only"}
                              className="px-2 py-0.5"
                            />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(item.id)}
                        aria-label={`Remove ${item.skill.name}`}
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
