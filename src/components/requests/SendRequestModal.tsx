"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";

interface SkillOption {
  id: string;
  name: string;
  category?: string;
}

interface SendRequestModalProps {
  receiverId: string;
  receiverName: string;
  availableSkills: SkillOption[];
  defaultSkillId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function SendRequestModal({
  receiverId,
  receiverName,
  availableSkills,
  defaultSkillId,
  isOpen,
  onClose,
  onSuccess,
}: SendRequestModalProps) {
  const [selectedSkillId, setSelectedSkillId] = useState(() => {
    if (defaultSkillId && availableSkills.some((skill) => skill.id === defaultSkillId)) {
      return defaultSkillId;
    }
    return availableSkills[0]?.id ?? "";
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNeedsAuth(false);
    setSuccess(null);

    if (!selectedSkillId) {
      setError("Please select a skill for guidance.");
      return;
    }

    if (message.trim().length < 5) {
      setError("Guidance message must be at least 5 characters long.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId,
          skillId: selectedSkillId,
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setError("Please sign in to send a guidance request.");
          return;
        }
        setError(data.error || "Failed to send guidance request.");
        return;
      }

      setSuccess("Guidance request sent.");
      setTimeout(() => {
        setMessage("");
        setSuccess(null);
        onClose();
        onSuccess?.();
      }, 1500);
    } catch {
      setError("An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request guidance"
      description={
        <>
          Send a mentorship request to <strong className="font-semibold text-slate-800">{receiverName}</strong>.
        </>
      }
      icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
    >
      <div className="space-y-4">
        {error && (
          <Notice
            tone="error"
            message={
              needsAuth ? (
                <span>
                  {error}{" "}
                  <Link href="/login" className="font-bold underline underline-offset-2">
                    Sign in now
                  </Link>
                </span>
              ) : (
                error
              )
            }
            onDismiss={() => setError(null)}
          />
        )}
        {success && <Notice tone="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="request-skill" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Guidance skill
            </label>
            {availableSkills.length === 0 ? (
              <Notice tone="info" message="This student has not listed any teachable skills yet." />
            ) : (
              <select
                id="request-skill"
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"
              >
                {availableSkills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name} {skill.category ? `(${skill.category})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label htmlFor="request-message" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Message and learning topics
            </label>
            <textarea
              id="request-message"
              rows={4}
              required
              minLength={5}
              maxLength={500}
              placeholder="Hi! I want to learn more about this skill. Specifically, I need help with…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            />
            <span className="mt-1 block text-right text-xs tabular-nums text-slate-600">
              {message.length} / 500 characters
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || availableSkills.length === 0}
              className="flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Spinner className="h-4 w-4 text-white" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
