"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type NoticeTone = "success" | "error" | "info";

const toneConfig: Record<NoticeTone, { className: string; icon: typeof CheckCircle2 }> = {
  success: { className: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  error: { className: "border-rose-200 bg-rose-50 text-rose-800", icon: AlertCircle },
  info: { className: "border-blue-200 bg-blue-50 text-blue-800", icon: Info },
};

interface NoticeProps {
  tone: NoticeTone;
  message: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Notice({ tone, message, onDismiss, className }: NoticeProps) {
  const { className: toneClassName, icon: Icon } = toneConfig[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={cn(
        "flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium",
        toneClassName,
        className,
      )}
    >
      <span className="flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="-mr-1 rounded-md p-1 text-current opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
