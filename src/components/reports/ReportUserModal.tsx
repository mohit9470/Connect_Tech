"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";

interface ReportUserModalProps {
  reportedUserId: string;
  reportedUserName: string;
  isOpen: boolean;
  onClose: () => void;
}

const REPORT_REASONS = [
  "Harassment",
  "Spam",
  "Inappropriate content",
  "Fake or misleading profile",
  "Abuse of platform",
  "Other",
];

export function ReportUserModal({
  reportedUserId,
  reportedUserName,
  isOpen,
  onClose,
}: ReportUserModalProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedUserId,
          reason,
          description: description.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit report.");
      } else {
        setSuccess("Report submitted. Our admin team will review it.");
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Report student"
      description={
        <>
          Reporting <strong className="font-semibold text-slate-800">{reportedUserName}</strong>.
        </>
      }
      icon={<Flag className="h-5 w-5 text-rose-700" aria-hidden="true" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Notice tone="error" message={error} onDismiss={() => setError(null)} />}
        {success && <Notice tone="success" message={success} />}

        <div>
          <label htmlFor="report-reason" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Reason for report
          </label>
          <select
            id="report-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
          >
            {REPORT_REASONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-details" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Details <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <textarea
            id="report-details"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide specific details about why you are reporting this profile…"
            maxLength={1000}
            className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <div className="mt-1 text-right text-xs tabular-nums text-slate-600">
            {description.length} / 1000 characters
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
            className="flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Spinner className="h-4 w-4 text-white" />
                Submitting…
              </>
            ) : (
              "Submit report"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
