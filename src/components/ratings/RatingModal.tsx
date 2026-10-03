"use client";

import { useState } from "react";
import { Star, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface RatingModalProps {
  guidanceRequestId: string;
  targetUserName: string;
  skillName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function RatingModal({
  guidanceRequestId,
  targetUserName,
  skillName,
  isOpen,
  onClose,
  onSuccess,
}: RatingModalProps) {
  const [communicationScore, setCommunicationScore] = useState<number>(5);
  const [knowledgeScore, setKnowledgeScore] = useState<number>(5);
  const [helpfulnessScore, setHelpfulnessScore] = useState<number>(5);
  const [comment, setComment] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guidanceRequestId,
          communicationScore,
          knowledgeScore,
          helpfulnessScore,
          comment: comment.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to submit feedback.");
      } else {
        setSuccessMessage("Feedback submitted successfully!");
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1200);
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function StarRating({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (val: number) => void;
  }) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>{label}</span>
          <span className="text-amber-600 font-bold">{value} / 5</span>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="p-1 hover:scale-110 transition-transform focus:outline-none"
            >
              <Star
                className={`h-6 w-6 ${
                  star <= value
                    ? "fill-amber-400 text-amber-500"
                    : "fill-slate-100 text-slate-300 hover:text-slate-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200/80 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Rate Guidance Session</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Share feedback for <span className="font-semibold text-slate-800">{targetUserName}</span> ({skillName})
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Star Categories */}
          <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <StarRating
              label="Communication"
              value={communicationScore}
              onChange={setCommunicationScore}
            />
            <StarRating
              label="Knowledge & Skill"
              value={knowledgeScore}
              onChange={setKnowledgeScore}
            />
            <StarRating
              label="Helpfulness & Support"
              value={helpfulnessScore}
              onChange={setHelpfulnessScore}
            />
          </div>

          {/* Optional Comment */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Additional Feedback <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was your experience during this guidance session?"
              maxLength={500}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all resize-none"
            />
            <div className="text-[10px] text-slate-400 text-right">
              {comment.length} / 500 characters
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Feedback"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
