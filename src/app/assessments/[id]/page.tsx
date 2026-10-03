"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  BookOpen,
  Award,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

interface SafeQuestion {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

interface AssessmentDetail {
  id: string;
  title: string;
  description: string;
  passScore: number;
  skill: { name: string; category: string };
  questions: SafeQuestion[];
}

interface AttemptResult {
  score: number;
  passed: boolean;
  passScore: number;
  totalQuestions: number;
  correctCount: number;
  title: string;
}

export default function StudentQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const res = await fetch(`/api/assessments/${resolvedParams.id}`);
        if (!res.ok) {
          setError("Assessment not found or unavailable.");
          return;
        }
        const data = await res.json();
        setAssessment(data.assessment);
      } catch {
        setError("Failed to load quiz.");
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [resolvedParams.id]);

  function handleOptionSelect(questionId: string, optionKey: string) {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  }

  async function handleSubmitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!assessment) return;

    setError(null);

    // Verify all questions have been answered
    const unanswered = assessment.questions.filter((q) => !selectedAnswers[q.id]);
    if (unanswered.length > 0) {
      setError(`Please answer all questions before submitting. (${unanswered.length} unanswered)`);
      return;
    }

    setSubmitting(true);

    try {
      const payloadAnswers = Object.entries(selectedAnswers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer,
      }));

      const res = await fetch(`/api/assessments/${assessment.id}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payloadAnswers }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit assessment.");
        setSubmitting(false);
        return;
      }

      setResult(data.result);
    } catch {
      setError("An unexpected network error occurred during submission.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="flex items-center gap-3 text-slate-500 font-medium text-sm">
            <div className="h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            Loading assessment questions...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error && !assessment) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <h1 className="text-2xl font-bold text-slate-800">Quiz Unavailable</h1>
            <p className="text-sm text-slate-500">{error}</p>
            <Link href="/assessments" className="inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold">
              Back to Assessments
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!assessment) return null;

  const totalQ = assessment.questions.length;
  const answeredQ = Object.keys(selectedAnswers).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link href="/assessments" className="hover:text-blue-600">
            Assessments
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <span className="text-blue-600 font-semibold">{assessment.skill.name}</span>
        </div>

        {/* If Quiz Result is Active, Render Result Screen */}
        {result ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 md:p-12 shadow-lg text-center space-y-6 animate-in fade-in">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-2">
              <Award className="h-8 w-8 text-blue-600" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Assessment Complete</h1>
              <p className="text-sm text-slate-500">{result.title}</p>
            </div>

            {/* Score Metric Card */}
            <div className={`p-6 rounded-2xl border max-w-sm mx-auto space-y-3 ${
              result.passed
                ? "bg-emerald-50/60 border-emerald-200 text-emerald-900"
                : "bg-rose-50/60 border-rose-200 text-rose-900"
            }`}>
              <div className="text-4xl font-extrabold tracking-tight">
                {result.score}%
              </div>
              <div className="flex items-center justify-center gap-2">
                {result.passed ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASSED
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" /> FAILED
                  </span>
                )}
                <span className="text-xs font-medium opacity-80">
                  ({result.correctCount} / {result.totalQuestions} Correct Answers)
                </span>
              </div>
              <p className="text-[11px] opacity-75 pt-1">
                Pass mark requirement: {result.passScore}%
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 pt-4">
              <Link
                href="/dashboard"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-md shadow-blue-600/20"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/assessments"
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
              >
                Take Another Assessment
              </Link>
            </div>
          </div>
        ) : (
          /* Quiz Taking Form */
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                  {assessment.skill.name}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Progress: {answeredQ} / {totalQ} Answered
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{assessment.title}</h1>
              <p className="text-xs text-slate-500 leading-relaxed">{assessment.description}</p>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmitQuiz} className="space-y-6">
              {assessment.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4"
                >
                  <h3 className="font-bold text-slate-900 text-sm">
                    {idx + 1}. {q.question}
                  </h3>

                  <div className="space-y-2.5">
                    {[
                      { key: "A", val: q.optionA },
                      { key: "B", val: q.optionB },
                      { key: "C", val: q.optionC },
                      { key: "D", val: q.optionD },
                    ].map((opt) => {
                      const isSelected = selectedAnswers[q.id] === opt.key;

                      return (
                        <label
                          key={opt.key}
                          onClick={() => handleOptionSelect(q.id, opt.key)}
                          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? "bg-blue-50 border-blue-600 text-blue-900 shadow-sm"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <div
                            className={`h-5 w-5 rounded-full border flex items-center justify-center font-bold text-[10px] shrink-0 ${
                              isSelected
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-slate-500 border-slate-300"
                            }`}
                          >
                            {opt.key}
                          </div>
                          <span>{opt.val}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">
                  {totalQ - answeredQ === 0 ? "✓ All questions answered" : `${totalQ - answeredQ} questions remaining`}
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2"
                >
                  {submitting ? (
                    <span>Scoring Quiz...</span>
                  ) : (
                    <>
                      Submit Assessment
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
