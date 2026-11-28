"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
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
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
  }

  async function handleSubmitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!assessment) return;

    setError(null);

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
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="flex flex-1 items-center justify-center p-4">
          <LoadingState label="Loading assessment questions…" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error && !assessment) {
    return (
      <div className="site-shell flex flex-col">
        <Navbar />
        <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center p-4 py-16">
          <EmptyState
            icon={AlertCircle}
            title="Quiz unavailable"
            description={error}
            action={
              <Link href="/assessments" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-700">
                Back to assessments
              </Link>
            }
          />
        </main>
        <Footer />
      </div>
    );
  }

  if (!assessment) return null;

  const totalQ = assessment.questions.length;
  const answeredQ = Object.keys(selectedAnswers).length;

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <Link href="/assessments" className="hover:text-blue-700">
            Assessments
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-500" aria-hidden="true" />
          <span className="font-semibold text-blue-700">{assessment.skill.name}</span>
        </nav>

        {result ? (
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 text-center md:p-12" aria-live="polite">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Award className="h-8 w-8" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Assessment complete</h1>
              <p className="text-sm text-slate-600">{result.title}</p>
            </div>

            <div
              className={`mx-auto max-w-sm space-y-3 rounded-2xl border p-6 ${
                result.passed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              <div className="text-4xl font-extrabold tracking-tight">{result.score}%</div>
              <div className="flex items-center justify-center gap-2">
                <StatusBadge status={result.passed ? "PASSED" : "FAILED"} />
                <span className="text-xs font-medium opacity-80">
                  {result.correctCount} / {result.totalQuestions} correct
                </span>
              </div>
              <p className="pt-1 text-xs opacity-80">Pass mark: {result.passScore}%</p>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <Link
                href="/dashboard"
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Go to dashboard
              </Link>
              <Link
                href="/assessments"
                className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
              >
                Take another assessment
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                  {assessment.skill.name}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {answeredQ} / {totalQ} answered
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{assessment.title}</h1>
              <p className="text-sm leading-6 text-slate-600">{assessment.description}</p>
            </div>

            {error && <Notice tone="error" message={error} />}

            <form onSubmit={handleSubmitQuiz} className="space-y-5">
              {assessment.questions.map((question, index) => (
                <fieldset
                  key={question.id}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <legend className="text-sm font-bold text-slate-900">
                    {index + 1}. {question.question}
                  </legend>

                  <div className="space-y-2.5">
                    {[
                      { key: "A", value: question.optionA },
                      { key: "B", value: question.optionB },
                      { key: "C", value: question.optionC },
                      { key: "D", value: question.optionD },
                    ].map((option) => {
                      const isSelected = selectedAnswers[question.id] === option.key;

                      return (
                        <label
                          key={option.key}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 ${
                            isSelected
                              ? "border-blue-600 bg-blue-50 text-blue-900"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            value={option.key}
                            checked={isSelected}
                            onChange={() => handleOptionSelect(question.id, option.key)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                              isSelected
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300 bg-white text-slate-600"
                            }`}
                          >
                            {option.key}
                          </span>
                          <span>{option.value}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
                <span className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  {totalQ - answeredQ === 0 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      All questions answered
                    </>
                  ) : (
                    `${totalQ - answeredQ} questions remaining`
                  )}
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? (
                    "Scoring quiz…"
                  ) : (
                    <>
                      Submit assessment
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
