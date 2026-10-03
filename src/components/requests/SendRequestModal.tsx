"use client";

import { useState, useEffect } from "react";
import { MessageSquare, X, AlertCircle, CheckCircle2, Send, Sparkles } from "lucide-react";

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
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (availableSkills.length > 0) {
      if (defaultSkillId && availableSkills.some((s) => s.id === defaultSkillId)) {
        setSelectedSkillId(defaultSkillId);
      } else {
        setSelectedSkillId(availableSkills[0].id);
      }
    }
  }, [availableSkills, defaultSkillId]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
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
        setError(data.error || "Failed to send guidance request.");
        setLoading(false);
        return;
      }

      setSuccess("Guidance request sent successfully!");
      setTimeout(() => {
        setMessage("");
        setSuccess(null);
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch {
      setError("An unexpected network error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 rounded-xl transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Request Guidance</h2>
            <p className="text-xs text-slate-500">
              Send a mentorship request to <strong>{receiverName}</strong>
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Select Guidance Skill
            </label>
            {availableSkills.length === 0 ? (
              <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 p-2.5 rounded-xl font-medium">
                ⚠️ This student mentor has not listed any teachable skills yet.
              </p>
            ) : (
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm bg-white"
              >
                {availableSkills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.category ? `(${s.category})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Request Message / Learning Topics
            </label>
            <textarea
              rows={4}
              required
              minLength={5}
              maxLength={500}
              placeholder="Hi! I want to learn more about this skill. Specifically, I need help with..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-sm resize-none"
            />
            <span className="text-[10px] text-slate-400 block text-right mt-1">
              {message.length} / 500 characters
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || availableSkills.length === 0}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5"
            >
              {loading ? (
                <span>Sending...</span>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Send Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
