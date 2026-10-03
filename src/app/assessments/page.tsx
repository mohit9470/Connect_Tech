"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BookOpen, ShieldCheck, Award, ArrowRight, HelpCircle, Sparkles } from "lucide-react";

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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Skill Assessments</h1>
            <p className="text-sm text-slate-500 mt-1">
              Test your knowledge with server-scored quizzes to demonstrate verified skill proficiency.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-100">
            <ShieldCheck className="h-3.5 w-3.5" /> 100% Server-Side Scoring Engine
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="h-6 w-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Loading available skill assessments...</p>
          </div>
        ) : assessments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-4">
            <HelpCircle className="h-10 w-10 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">No active assessments available</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Skill assessments will appear here once configured by platform administrators.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assessments.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                      {quiz.skill.category} • {quiz.skill.name}
                    </span>
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <HelpCircle className="h-3.5 w-3.5" />
                      {quiz.questionCount} Questions
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{quiz.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{quiz.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Pass mark: <strong className="text-slate-700">{quiz.passScore}%</strong></span>
                  <Link
                    href={`/assessments/${quiz.id}`}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-sm shadow-emerald-600/20 flex items-center gap-1.5"
                  >
                    Start Assessment
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
