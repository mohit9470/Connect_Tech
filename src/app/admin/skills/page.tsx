"use client";

import { useEffect, useState, useCallback } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState, Spinner } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { BookOpen, Edit, Loader2, Plus, Trash2 } from "lucide-react";

const SKILLS_PAGE_SIZE = 9;

interface AdminSkillItem {
  id: string;
  name: string;
  category: string;
  description: string;
  createdAt: string;
  _count: {
    userSkills: number;
    guidanceRequests: number;
    assessments: number;
  };
}

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<AdminSkillItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminSkillItem | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<AdminSkillItem | null>(null);
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchSkills = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/skills");
      if (!res.ok) {
        setNotification({ type: "error", message: "Failed to fetch skill catalog." });
        return;
      }
      const data = await res.json();
      const nextSkills: AdminSkillItem[] = data.skills || [];
      setSkills(nextSkills);
      setPage((current) =>
        Math.min(current, Math.max(1, Math.ceil(nextSkills.length / SKILLS_PAGE_SIZE))),
      );
    } catch {
      setNotification({ type: "error", message: "Network error fetching skill catalog." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadSkills() {
      await fetchSkills();
    }
    loadSkills();
  }, [fetchSkills]);

  function openCreateModal() {
    setEditingSkill(null);
    setFormName("");
    setFormCategory("");
    setFormDescription("");
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(skill: AdminSkillItem) {
    setEditingSkill(skill);
    setFormName(skill.name);
    setFormCategory(skill.category);
    setFormDescription(skill.description);
    setFormError(null);
    setIsModalOpen(true);
  }

  async function handleModalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setNotification(null);

    try {
      const isEdit = !!editingSkill;
      const url = isEdit ? `/api/admin/skills/${editingSkill.id}` : "/api/admin/skills";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          category: formCategory.trim(),
          description: formDescription.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Failed to save skill.");
      } else {
        setNotification({
          type: "success",
          message: data.message || (isEdit ? "Skill updated." : "Skill created."),
        });
        setIsModalOpen(false);
        fetchSkills();
      }
    } catch {
      setFormError("Network error saving skill.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteSkill() {
    if (!deleteTarget) return;

    const skill = deleteTarget;
    setActionLoading(skill.id);
    setNotification(null);

    try {
      const res = await fetch(`/api/admin/skills/${skill.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to delete skill." });
      } else {
        setNotification({ type: "success", message: data.message || "Skill deleted." });
        fetchSkills();
      }
    } catch {
      setNotification({ type: "error", message: "Network error deleting skill." });
    } finally {
      setActionLoading(null);
      setDeleteTarget(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(skills.length / SKILLS_PAGE_SIZE));
  const visibleSkills = skills.slice((page - 1) * SKILLS_PAGE_SIZE, page * SKILLS_PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Skill catalog
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Create, update, and manage skills and categories available across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add skill
        </button>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      {loading ? (
        <LoadingState label="Loading skill catalog…" />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Skill catalog is empty"
          description="Add your first skill so students can start finding and sharing expertise."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Add skill
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleSkills.map((skill) => (
            <article
              key={skill.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                    {skill.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(skill)}
                      aria-label={`Edit ${skill.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700"
                    >
                      <Edit className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(skill)}
                      disabled={actionLoading === skill.id}
                      aria-label={`Delete ${skill.name}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                    >
                      {actionLoading === skill.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <h2 className="text-base font-bold text-slate-900">{skill.name}</h2>
                <p className="text-sm leading-6 text-slate-600">{skill.description}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
                <span>{skill._count.userSkills} guides</span>
                <span aria-hidden="true">·</span>
                <span>{skill._count.guidanceRequests} sessions</span>
                <span aria-hidden="true">·</span>
                <span>{skill._count.assessments} quizzes</span>
              </div>
            </article>
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={skills.length}
            pageSize={SKILLS_PAGE_SIZE}
            onPageChange={setPage}
            label="Skill catalog pagination"
            disabled={loading}
            className="rounded-2xl border border-slate-200 bg-white"
          />
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSkill ? "Edit skill" : "Create skill"}
        description={editingSkill ? "Update the skill details." : "Add a new skill to the catalog."}
        icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
      >
        <form onSubmit={handleModalSubmit} className="space-y-4">
          {formError && <Notice tone="error" message={formError} onDismiss={() => setFormError(null)} />}

          <div>
            <label htmlFor="skill-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Skill name
            </label>
            <input
              id="skill-name"
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Python, Web development, UI/UX design"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div>
            <label htmlFor="skill-category" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Category
            </label>
            <input
              id="skill-category"
              type="text"
              required
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              placeholder="e.g. Programming, Data science, Design, Mobile"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div>
            <label htmlFor="skill-description" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="skill-description"
              required
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Describe what students will learn…"
              className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              disabled={submitting}
              className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4 text-white" /> Saving…
                </>
              ) : (
                "Save skill"
              )}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!actionLoading) setDeleteTarget(null);
        }}
        onConfirm={handleDeleteSkill}
        title="Delete skill?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” will be removed from the catalog. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete skill"
        tone="danger"
        loading={!!actionLoading}
      />
    </div>
  );
}
