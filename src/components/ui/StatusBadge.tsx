import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  CircleDot,
  Clock,
  Eye,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  UserX,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warning" | "danger" | "neutral";

const toneClasses: Record<Tone, string> = {
  brand: "border-blue-200 bg-blue-50 text-blue-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-rose-200 bg-rose-50 text-rose-800",
  neutral: "border-slate-200 bg-slate-100 text-slate-700",
};

interface StatusConfig {
  label: string;
  tone: Tone;
  icon: LucideIcon;
}

const statusConfig: Record<string, StatusConfig> = {
  PENDING: { label: "Pending", tone: "warning", icon: Clock },
  PENDING_VERIFICATION: { label: "Pending verification", tone: "warning", icon: Clock },
  ACCEPTED: { label: "Accepted", tone: "success", icon: CheckCircle2 },
  REJECTED: { label: "Rejected", tone: "danger", icon: XCircle },
  COMPLETED: { label: "Completed", tone: "brand", icon: BookOpenCheck },
  PASSED: { label: "Passed", tone: "success", icon: CheckCircle2 },
  FAILED: { label: "Failed", tone: "danger", icon: XCircle },
  REVIEWED: { label: "Reviewed", tone: "brand", icon: Eye },
  RESOLVED: { label: "Resolved", tone: "success", icon: CheckCircle2 },
  DISMISSED: { label: "Dismissed", tone: "neutral", icon: XCircle },
  ACTIVE: { label: "Active", tone: "success", icon: UserCheck },
  SUSPENDED: { label: "Suspended", tone: "danger", icon: UserX },
  VERIFIED: { label: "Verified", tone: "success", icon: ShieldCheck },
  UNVERIFIED: { label: "Unverified", tone: "neutral", icon: ShieldCheck },
  TEACH: { label: "Can guide", tone: "success", icon: GraduationCap },
  LEARNER: { label: "Learning", tone: "neutral", icon: BookOpenCheck },
  NEW: { label: "New", tone: "warning", icon: CircleDot },
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  tone?: Tone;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({ status, label, tone, showIcon = true, className }: StatusBadgeProps) {
  const config = statusConfig[status.toUpperCase()];
  const Icon = config?.icon ?? Circle;
  const resolvedTone = tone ?? config?.tone ?? "neutral";
  const resolvedLabel = label ?? config?.label ?? status;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold",
        toneClasses[resolvedTone],
        className,
      )}
    >
      {showIcon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {resolvedLabel}
    </span>
  );
}
