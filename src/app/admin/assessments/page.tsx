"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Shield,
  Plus,
  BookOpen,
  Edit2,
  Trash2,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Sparkles,
} from "lucide-react";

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

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Selected Assessment for Question Management
  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentItem | null>(null);

  // Create Assessment Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skillId, setSkillId] = useState("");
  const [passScore, setPassScore] = useState(70);
  const [submittingAssessment, setSubmittingAssessment] = useState(false);

  // Add Question Modal State
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState<"A" | "B" | "C" | "D">("A");
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  // Edit Question State
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [assessRes, skillsRes] = await Promise.all([
        fetch("/api/admin/assessments"),
        fetch("/api/skills"),
      ]);

      const assessData = await assessRes.json();
      const skillsData = await skillsRes.json();

      if (assessRes.ok) {
        setAssessments(assessData.assessments || []);
        if (selectedAssessment) {
          const updatedSelected = assessData.assessments.find((a: AssessmentItem) => a.id === selectedAssessment.id);
          if (updatedSelected) setSelectedAssessment(updatedSelected);
        }
      } else {
        setNotification({ type: "error", message: assessData.error || "Failed to load admin assessments." });
      }

      if (skillsRes.ok) {
        setSkills(skillsData.skills || []);
        if (skillsData.skills?.length > 0 && !skillId) {
          setSkillId(skillsData.skills[0].id);
        }
      }
    } catch {
      setNotification({ type: "error", message: "Network error loading admin assessments." });
    } finally {
      setLoading(false);
    }
  }, [selectedAssessment, skillId]);

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Handle Create Assessment
  async function handleCreateAssessment(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingAssessment(true);
    setNotification(null);

    try {
      const res = await fetch("/api/admin/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId, title, description, passScore }),
      });
      const data = await res.json();

      if (!res.ok) {
        setNotification({ type: "error", message: data.error || "Failed to create assessment." });
      } else {
        setNotification({ type: "success", message: "Assessment created successfully!" });
        setShowCreateModal(false);
        setTitle("");
        setDescription("");
        fetchAdminData();
      }
    } catch {
      setNotification({ type: "error", message: "Network error creating assessment." });
    } finally {
      setSubmittingAssessment(false);
    }
  }

  // Handle Add/Edit Question
  async function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAssessment) return;

    setSubmittingQuestion(true);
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
        setNotification({ type: "error", message: data.error || "Failed to save question." });
      } else {
        setNotification({ type: "success", message: isEdit ? "Question updated!" : "Question added to assessment!" });
        setShowAddQuestionModal(false);
        setEditingQuestion(null);
        setQText("");
        setOptA("");
        setOptB("");
        setOptC("");
        setOptD("");
        fetchAdminData();
      }
    } catch {
      setNotification({ type: "error", message: "Network error saving question." });
    } finally {
      setSubmittingQuestion(false);
    }
  }

  // Handle Delete Question
  async function handleDeleteQuestion(qId: string) {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      const res = await fetch(`/api/admin/questions/${qId}`, { method: "DELETE" });
      if (res.ok) {
        setNotification({ type: "success", message: "Question deleted successfully." });
        fetchAdminData();
      }
    } catch {
      setNotification({ type: "error", message: "Failed to delete question." });
    }
  }

  // Handle Delete Assessment
  async function handleDeleteAssessment(aId: string) {
    if (!confirm("Are you sure you want to delete this assessment? All associated questions will be removed.")) return;
    try {
      const res = await fetch(`/api/admin/assessments/${aId}`, { method: "DELETE" });
      if (res.ok) {
        setNotification({ type: "success", message: "Assessment deleted." });
        if (selectedAssessment?.id === aId) setSelectedAssessment(null);
        fetchAdminData();
      }
    } catch {
      setNotification({ type: "error", message: "Failed to delete assessment." });
    }
  }

  function openEditQuestionModal(q: QuestionItem) {
    setEditingQuestion(q);
    setQText(q.question);
    setOptA(q.optionA);
    setOptB(q.optionB);
    setOptC(q.optionC);
    setOptD(q.optionD);
    setCorrectAnswer(q.correctAnswer);
    setShowAddQuestionModal(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/admin" className="text-xs font-semibold text-slate-500 hover:text-blue-600">
                Admin
              </Link>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span className="text-xs font-semibold text-blue-600">Assessments</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Assessment Administration</h1>
            <p className="text-sm text-slate-500 mt-1">
              Author skill assessments, manage multiple-choice questions, and define correct answers.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-md shadow-blue-600/20 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Assessment
          </button>
        </div>

        {/* Notification Banner */}
        {notification && (
          <div
            className={`p-4 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 ${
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
            <button onClick={() => setNotification(null)} className="text-slate-400 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Main Grid: Assessment List & Question Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Assessment List Column */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" />
              Configured Assessments ({assessments.length})
            </h2>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading admin assessments...</div>
            ) : assessments.length === 0 ? (
              <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-400 space-y-2">
                <p>No assessments created yet.</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Create your first assessment
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {assessments.map((item) => {
                  const isSelected = selectedAssessment?.id === item.id;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedAssessment(item)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                        isSelected
                          ? "bg-blue-50/50 border-blue-500 shadow-sm"
                          : "bg-white border-slate-200/80 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100/60 px-2 py-0.5 rounded">
                            {item.skill.name}
                          </span>
                          <h3 className="font-bold text-slate-900 text-sm mt-1">{item.title}</h3>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAssessment(item.id);
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition-colors"
                          title="Delete Assessment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
                        <span>{item.questions.length} Questions</span>
                        <span>Pass Mark: {item.passScore}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Question Manager Column */}
          <div className="lg:col-span-2 space-y-4">
            {selectedAssessment ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                      Skill: {selectedAssessment.skill.name}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedAssessment.title}</h2>
                    <p className="text-xs text-slate-500">{selectedAssessment.description}</p>
                  </div>

                  <button
                    onClick={() => {
                      setEditingQuestion(null);
                      setQText("");
                      setOptA("");
                      setOptB("");
                      setOptC("");
                      setOptD("");
                      setCorrectAnswer("A");
                      setShowAddQuestionModal(true);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-sm flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Question
                  </button>
                </div>

                {/* Questions List */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Configured Questions ({selectedAssessment.questions.length})
                  </h3>

                  {selectedAssessment.questions.length === 0 ? (
                    <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-400 space-y-2">
                      <p>No questions added to this assessment yet.</p>
                      <button
                        onClick={() => setShowAddQuestionModal(true)}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        + Add the first question
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedAssessment.questions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-sm text-slate-900">
                              Q{idx + 1}. {q.question}
                            </h4>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => openEditQuestionModal(q)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-colors"
                                title="Edit Question"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-colors"
                                title="Delete Question"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Options Grid */}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className={`p-2.5 rounded-xl border font-medium ${q.correctAnswer === "A" ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-700"}`}>
                              <span className="font-bold mr-1.5">A.</span> {q.optionA}
                              {q.correctAnswer === "A" && <span className="ml-2 text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">Correct</span>}
                            </div>

                            <div className={`p-2.5 rounded-xl border font-medium ${q.correctAnswer === "B" ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-700"}`}>
                              <span className="font-bold mr-1.5">B.</span> {q.optionB}
                              {q.correctAnswer === "B" && <span className="ml-2 text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">Correct</span>}
                            </div>

                            <div className={`p-2.5 rounded-xl border font-medium ${q.correctAnswer === "C" ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-700"}`}>
                              <span className="font-bold mr-1.5">C.</span> {q.optionC}
                              {q.correctAnswer === "C" && <span className="ml-2 text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">Correct</span>}
                            </div>

                            <div className={`p-2.5 rounded-xl border font-medium ${q.correctAnswer === "D" ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-700"}`}>
                              <span className="font-bold mr-1.5">D.</span> {q.optionD}
                              {q.correctAnswer === "D" && <span className="ml-2 text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded">Correct</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-400 text-xs space-y-2">
                <HelpCircle className="h-8 w-8 mx-auto text-slate-300" />
                <p className="font-bold text-slate-600 text-sm">Select an assessment to manage questions</p>
                <p>Click on any assessment card on the left to view, add, or edit its questions.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create Assessment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">Create New Assessment</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssessment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Target Skill
                </label>
                <select
                  value={skillId}
                  onChange={(e) => setSkillId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none"
                >
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Assessment Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python Programming Fundamentals"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the scope of this quiz..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs resize-none focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Pass Mark Score (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={passScore}
                  onChange={(e) => setPassScore(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAssessment}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl"
                >
                  {submittingAssessment ? "Creating..." : "Save Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {showAddQuestionModal && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingQuestion ? "Edit Question" : "Add Question to " + selectedAssessment.title}
              </h3>
              <button onClick={() => setShowAddQuestionModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Question Text
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Enter the question text..."
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs resize-none focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">Option A</label>
                  <input
                    type="text"
                    required
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">Option B</label>
                  <input
                    type="text"
                    required
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">Option C</label>
                  <input
                    type="text"
                    required
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">Option D</label>
                  <input
                    type="text"
                    required
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Correct Answer
                </label>
                <select
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none font-bold text-emerald-700"
                >
                  <option value="A">Option A is Correct</option>
                  <option value="B">Option B is Correct</option>
                  <option value="C">Option C is Correct</option>
                  <option value="D">Option D is Correct</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuestionModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingQuestion}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl"
                >
                  {submittingQuestion ? "Saving..." : "Save Question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
