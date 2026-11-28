"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/Spinner";
import { ArrowRight, HelpCircle, ShieldCheck } from "lucide-react";

interface AssessmentCatalogItem {
  id: string;
  title: string;
  description: string;
  passScore: number;
  questionCount: number;
  skill: {
    id: string;
    name: string;
    category: string;
    description: string;
  };
}

export default function StudentAssessmentsPage() {
  const [assessments, setAssessments] = useState<AssessmentCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAssessments() {
      try {
        const res = await fetch("/api/assessments");
        const data = await res.json();
        if (res.ok) {
          setAssessments(data.assessments || []);
        }
      } catch (err) {
        console.error("Failed to load student assessments:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAssessments();
  }, []);

  return (
    <div className="site-shell flex flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Skill assessments</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Test your knowledge with server-scored quizzes to demonstrate verified skill proficiency.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Results are shared after you submit
          </span>
        </div>

        {loading ? (
          <LoadingState label="Loading available skill assessments…" />
        ) : assessments.length === 0 ? (
          <EmptyState
            icon={HelpCircle}
            title="No active assessments available"
            description="Skill assessments will appear here once configured by platform administrators."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {assessments.map((quiz) => (
              <article
                key={quiz.id}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-md border border-blue-200/80 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                      {quiz.skill.category} · {quiz.skill.name}
                    </span>
                    <span className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                      <HelpCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      {quiz.questionCount} questions
                    </span>
                  </div>
                  <h2 className="text-lg font-bold leading-snug text-slate-900">{quiz.title}</h2>
                  <p className="text-sm leading-6 text-slate-600">{quiz.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                  <span className="font-medium text-slate-600">
                    Pass mark: <strong className="text-slate-900">{quiz.passScore}%</strong>
                  </span>
                  <Link
                    href={`/assessments/${quiz.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Start assessment
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
