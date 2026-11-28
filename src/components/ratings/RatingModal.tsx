"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";

interface RatingModalProps {
  guidanceRequestId: string;
  targetUserName: string;
  skillName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface StarRatingProps {
  name: string;
  label: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

function StarRating({ name, label, value, disabled, onChange }: StarRatingProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
        <span>{label}</span>
        <span className="font-bold tabular-nums text-amber-700">{value} / 5</span>
      </div>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            className={`cursor-pointer rounded-md p-1 transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 ${
              disabled ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={star === value}
              onChange={() => onChange(star)}
              disabled={disabled}
              className="sr-only"
            />
            <Star
              className={`h-6 w-6 ${
                star <= value
                  ? "fill-amber-400 text-amber-500"
                  : "fill-slate-100 text-slate-400"
              }`}
              aria-hidden="true"
            />
            <span className="sr-only">{star} out of 5</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function RatingModal({
  guidanceRequestId,
  targetUserName,
  skillName,
  isOpen,
  onClose,
  onSuccess,
}: RatingModalProps) {
  const [communicationScore, setCommunicationScore] = useState(5);
  const [knowledgeScore, setKnowledgeScore] = useState(5);
  const [helpfulnessScore, setHelpfulnessScore] = useState(5);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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
        setSuccessMessage("Feedback submitted.");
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Rate guidance session"
      description={
        <>
          Share feedback for <strong className="font-semibold text-slate-800">{targetUserName}</strong> ({skillName}).
        </>
      }
      icon={<Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && <Notice tone="error" message={errorMessage} onDismiss={() => setErrorMessage(null)} />}
        {successMessage && <Notice tone="success" message={successMessage} />}

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <StarRating
            name="communication"
            label="Communication"
            value={communicationScore}
            disabled={submitting}
            onChange={setCommunicationScore}
          />
          <StarRating
            name="knowledge"
            label="Knowledge and skill"
            value={knowledgeScore}
            disabled={submitting}
            onChange={setKnowledgeScore}
          />
          <StarRating
            name="helpfulness"
            label="Helpfulness and support"
            value={helpfulnessScore}
            disabled={submitting}
            onChange={setHelpfulnessScore}
          />
        </div>

        <div>
          <label htmlFor="rating-comment" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Additional feedback <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <textarea
            id="rating-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was your experience during this guidance session?"
            maxLength={500}
            className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <div className="mt-1 text-right text-xs tabular-nums text-slate-600">
            {comment.length} / 500 characters
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                Submitting…
              </>
            ) : (
              "Submit feedback"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
