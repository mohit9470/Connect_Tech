"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { ChevronRight, Edit2, HelpCircle, Plus, Trash2 } from "lucide-react";

const ASSESSMENTS_PAGE_SIZE = 6;

interface SkillItem {
  id: string;
  name: string;
  category: string;
}

interface QuestionItem {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: "A" | "B" | "C" | "D";
}

interface AssessmentItem {
  id: string;
  title: string;
  description: string;
  passScore: number;
  skill: SkillItem;
  questions: QuestionItem[];
  _count?: { attempts: number };
}

type DeleteTarget =
  | { kind: "assessment"; id: string; title: string }
  | { kind: "question"; id: string; title: string };

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [assessmentPage, setAssessmentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillId, setSkillId] = useState("");
  const [passScore, setPassScore] = useState(70);
  const [submittingAssessment, setSubmittingAssessment] = useState(false);
  const [assessmentFormError, setAssessmentFormError] = useState<string | null>(null);

  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState<"A" | "B" | "C" | "D">("A");
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [questionFormError, setQuestionFormError] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);

  const fetchAdminData = useCallback(async () => {
    try {
      const [assessRes, skillsRes] = await Promise.all([
        fetch("/api/admin/assessments"),
        fetch("/api/skills"),
      ]);

      const assessData = await assessRes.json();
      const skillsData = await skillsRes.json();

      if (assessRes.ok) {
        const nextAssessments: AssessmentItem[] = assessData.assessments || [];
        setAssessments(nextAssessments);
        setAssessmentPage((current) =>
          Math.min(
            current,
            Math.max(1, Math.ceil(nextAssessments.length / ASSESSMENTS_PAGE_SIZE)),
          ),
        );
        setSelectedAssessment((current) => {
          if (!current) return current;
          return nextAssessments.find((assessment) => assessment.id === current.id) ?? null;
        });
      } else {
        setNotification({ type: "error", message: assessData.error || "Failed to load admin assessments." });
      }

      if (skillsRes.ok) {
        setSkills(skillsData.skills || []);
        setSkillId((current) => current || skillsData.skills?.[0]?.id || "");
      }
    } catch {
      setNotification({ type: "error", message: "Network error loading admin assessments." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadAdminData() {
      await fetchAdminData();
    }
    loadAdminData();
  }, [fetchAdminData]);

  async function handleCreateAssessment(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingAssessment(true);
    setAssessmentFormError(null);
    setNotification(null);

    try {
      const res = await fetch("/api/admin/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId, title, description, passScore }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAssessmentFormError(data.error || "Failed to create assessment.");
      } else {
        setNotification({ type: "success", message: "Assessment created." });
        setShowCreateModal(false);
        setTitle("");
        setDescription("");
        setPassScore(70);
        fetchAdminData();
      }
    } catch {
      setAssessmentFormError("Network error creating assessment.");
    } finally {
      setSubmittingAssessment(false);
    }
  }

  async function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAssessment) return;

    setSubmittingQuestion(true);
    setQuestionFormError(null);
    setNotification(null);

    const isEdit = !!editingQuestion;
    const url = isEdit
      ? `/api/admin/questions/${editingQuestion.id}`
      : `/api/admin/assessments/${selectedAssessment.id}/questions`;
    const method = isEdit ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: qText,
          optionA: optA,
          optionB: optB,
          optionC: optC,
          optionD: optD,
          correctAnswer,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setQuestionFormError(data.error || "Failed to save question.");
      } else {
        setNotification({ type: "success", message: isEdit ? "Question updated." : "Question added." });
        closeQuestionModal();
        setQText("");
        setOptA("");
        setOptB("");
        setOptC("");
        setOptD("");
        setCorrectAnswer("A");
        fetchAdminData();
      }
    } catch {
      setQuestionFormError("Network error saving question.");
    } finally {
      setSubmittingQuestion(false);
    }
  }

  function requestDeleteQuestion(question: QuestionItem) {
    setDeleteTarget({ kind: "question", id: question.id, title: question.question });
  }

  function requestDeleteAssessment(assessment: AssessmentItem) {
    setDeleteTarget({ kind: "assessment", id: assessment.id, title: assessment.title });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setDeleting(true);
    setNotification(null);

    try {
      const url =
        target.kind === "assessment"
          ? `/api/admin/assessments/${target.id}`
          : `/api/admin/questions/${target.id}`;
      const res = await fetch(url, { method: "DELETE" });

      if (res.ok) {
        setNotification({
          type: "success",
          message: target.kind === "assessment" ? "Assessment deleted." : "Question deleted.",
        });
        if (target.kind === "assessment" && selectedAssessment?.id === target.id) {
          setSelectedAssessment(null);
        }
        fetchAdminData();
      } else {
        const data = await res.json().catch(() => ({}));
        setNotification({
          type: "error",
          message:
            data.error ||
            (target.kind === "assessment" ? "Failed to delete assessment." : "Failed to delete question."),
        });
      }
    } catch {
      setNotification({
        type: "error",
        message:
          target.kind === "assessment" ? "Failed to delete assessment." : "Failed to delete question.",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  function openCreateModal() {
    setAssessmentFormError(null);
    setShowCreateModal(true);
  }

  function openAddQuestionModal() {
    setEditingQuestion(null);
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setCorrectAnswer("A");
    setQuestionFormError(null);
    setShowAddQuestionModal(true);
  }

  function openEditQuestionModal(question: QuestionItem) {
    setEditingQuestion(question);
    setQText(question.question);
    setOptA(question.optionA);
    setOptB(question.optionB);
    setOptC(question.optionC);
    setOptD(question.optionD);
    setCorrectAnswer(question.correctAnswer);
    setQuestionFormError(null);
    setShowAddQuestionModal(true);
  }

  function closeQuestionModal() {
    setShowAddQuestionModal(false);
    setEditingQuestion(null);
    setQuestionFormError(null);
  }

  const totalAssessmentPages = Math.max(
    1,
    Math.ceil(assessments.length / ASSESSMENTS_PAGE_SIZE),
  );
  const visibleAssessments = assessments.slice(
    (assessmentPage - 1) * ASSESSMENTS_PAGE_SIZE,
    assessmentPage * ASSESSMENTS_PAGE_SIZE,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Link href="/admin" className="text-xs font-semibold text-slate-600 hover:text-blue-700">
              Admin
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-500" aria-hidden="true" />
            <span className="text-xs font-semibold text-blue-700">Assessments</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Assessment administration
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Author skill assessments, manage multiple-choice questions, and define correct answers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create assessment
        </button>
      </div>

      {notification && (
        <Notice
          tone={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Assessment list */}
        <section className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Configured assessments ({assessments.length})
          </h2>

          {loading ? (
            <LoadingState label="Loading assessments…" />
          ) : assessments.length === 0 ? (
            <EmptyState
              icon={HelpCircle}
              title="No assessments yet"
              description="Create your first assessment to start authoring questions."
              action={
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Create assessment
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              <ul className="space-y-3">
                {visibleAssessments.map((item) => {
                const isSelected = selectedAssessment?.id === item.id;

                return (
                  <li
                    key={item.id}
                    className={`relative rounded-2xl border transition-colors ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/60"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedAssessment(item)}
                      aria-pressed={isSelected}
                      className="block w-full space-y-3 p-5 pr-12 text-left"
                    >
                      <span className="inline-block rounded bg-blue-100/70 px-2 py-0.5 text-xs font-bold text-blue-800">
                        {item.skill.name}
                      </span>
                      <span className="mt-1 block text-sm font-bold text-slate-900">{item.title}</span>
                      <span className="line-clamp-2 block text-sm leading-6 text-slate-600">
                        {item.description}
                      </span>
                      <span className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-medium text-slate-600">
                        <span>{item.questions.length} questions</span>
                        <span>Pass mark: {item.passScore}%</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => requestDeleteAssessment(item)}
                      aria-label={`Delete ${item.title}`}
                      className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                );
                })}
              </ul>
              <Pagination
                page={assessmentPage}
                totalPages={totalAssessmentPages}
                total={assessments.length}
                pageSize={ASSESSMENTS_PAGE_SIZE}
                onPageChange={setAssessmentPage}
                label="Assessment list pagination"
                disabled={loading}
                className="rounded-2xl border border-slate-200 bg-white"
              />
            </div>
          )}
        </section>

        {/* Question manager */}
        <section className="space-y-4 lg:col-span-2">
          {selectedAssessment ? (
            <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                <div>
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                    Skill: {selectedAssessment.skill.name}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">{selectedAssessment.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{selectedAssessment.description}</p>
                </div>

                <button
                  type="button"
                  onClick={openAddQuestionModal}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add question
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Questions ({selectedAssessment.questions.length})
                </h3>

                {selectedAssessment.questions.length === 0 ? (
                  <div className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <p className="text-sm text-slate-600">No questions added to this assessment yet.</p>
                    <button
                      type="button"
                      onClick={openAddQuestionModal}
                      className="text-sm font-semibold text-blue-700 hover:underline"
                    >
                      Add the first question
                    </button>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {selectedAssessment.questions.map((question, index) => {
                      const options = {
                        A: question.optionA,
                        B: question.optionB,
                        C: question.optionC,
                        D: question.optionD,
                      } as const;

                      return (
                        <li
                          key={question.id}
                          className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {index + 1}. {question.question}
                            </h4>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditQuestionModal(question)}
                                aria-label={`Edit question ${index + 1}`}
                                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-blue-700"
                              >
                                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => requestDeleteQuestion(question)}
                                aria-label={`Delete question ${index + 1}`}
                                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-rose-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                            {(Object.keys(options) as Array<keyof typeof options>).map((key) => {
                              const isCorrect = question.correctAnswer === key;

                              return (
                                <div
                                  key={key}
                                  className={`rounded-xl border p-2.5 font-medium ${
                                    isCorrect
                                      ? "border-emerald-300 bg-emerald-50 font-bold text-emerald-900"
                                      : "border-slate-200 bg-white text-slate-700"
                                  }`}
                                >
                                  <span className="mr-1.5 font-bold">{key}.</span>
                                  {options[key]}
                                  {isCorrect && (
                                    <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                                      Correct
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={HelpCircle}
              title="Select an assessment"
              description="Choose an assessment on the left to view, add, or edit its questions."
            />
          )}
        </section>
      </div>

      {/* Create assessment modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create assessment"
        description="Author a new quiz for a skill."
        icon={<Plus className="h-5 w-5" aria-hidden="true" />}
      >
        <form onSubmit={handleCreateAssessment} className="space-y-4">
          {assessmentFormError && (
            <Notice tone="error" message={assessmentFormError} onDismiss={() => setAssessmentFormError(null)} />
          )}

          {skills.length === 0 && (
            <Notice tone="info" message="No skills are available in the catalog yet." />
          )}

          <div>
            <label htmlFor="create-skill" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Target skill
            </label>
            <select
              id="create-skill"
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} ({skill.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="create-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Assessment title
            </label>
            <input
              id="create-title"
              type="text"
              required
              placeholder="e.g. Python programming fundamentals"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="create-description" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="create-description"
              rows={3}
              required
              placeholder="Describe the scope of this quiz…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="create-pass" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Pass mark (%)
            </label>
            <input
              id="create-pass"
              type="number"
              min={1}
              max={100}
              value={passScore}
              onChange={(e) => setPassScore(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAssessment || skills.length === 0}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {submittingAssessment ? "Creating…" : "Create assessment"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add or edit question modal */}
      <Modal
        isOpen={showAddQuestionModal && !!selectedAssessment}
        onClose={closeQuestionModal}
        size="lg"
        title={editingQuestion ? "Edit question" : "Add question"}
        description={selectedAssessment?.title}
        icon={<HelpCircle className="h-5 w-5" aria-hidden="true" />}
      >
        <form onSubmit={handleSaveQuestion} className="space-y-4">
          {questionFormError && (
            <Notice tone="error" message={questionFormError} onDismiss={() => setQuestionFormError(null)} />
          )}

          <div>
            <label htmlFor="question-text" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Question text
            </label>
            <textarea
              id="question-text"
              rows={2}
              required
              placeholder="Enter the question text…"
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { id: "option-a", label: "Option A", value: optA, setValue: setOptA },
              { id: "option-b", label: "Option B", value: optB, setValue: setOptB },
              { id: "option-c", label: "Option C", value: optC, setValue: setOptC },
              { id: "option-d", label: "Option D", value: optD, setValue: setOptD },
            ].map((option) => (
              <div key={option.id}>
                <label htmlFor={option.id} className="mb-1.5 block text-sm font-semibold text-slate-700">
                  {option.label}
                </label>
                <input
                  id={option.id}
                  type="text"
                  required
                  value={option.value}
                  onChange={(e) => option.setValue(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="question-correct" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Correct answer
            </label>
            <select
              id="question-correct"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value as "A" | "B" | "C" | "D")}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-emerald-800"
            >
              <option value="A">Option A</option>
              <option value="B">Option B</option>
              <option value="C">Option C</option>
              <option value="D">Option D</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeQuestionModal}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingQuestion}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {submittingQuestion ? "Saving…" : "Save question"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title={deleteTarget?.kind === "assessment" ? "Delete assessment?" : "Delete question?"}
        description={
          deleteTarget
            ? deleteTarget.kind === "assessment"
              ? `“${deleteTarget.title}” and all of its questions will be removed. This cannot be undone.`
              : `This question will be removed from “${selectedAssessment?.title ?? "the assessment"}”. This cannot be undone.`
            : ""
        }
        confirmLabel={deleteTarget?.kind === "assessment" ? "Delete assessment" : "Delete question"}
        tone="danger"
        loading={deleting}
      />
    </div>
  );
}
