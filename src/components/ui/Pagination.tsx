"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  total?: number;
  pageSize?: number;
  disabled?: boolean;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  label = "Pagination",
  total,
  pageSize,
  disabled = false,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = total !== undefined && pageSize !== undefined ? (page - 1) * pageSize + 1 : null;
  const end =
    total !== undefined && pageSize !== undefined ? Math.min(page * pageSize, total) : null;

  return (
    <nav
      aria-label={label}
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm sm:flex-row",
        className,
      )}
    >
      <p className="text-xs font-medium text-slate-600">
        {start !== null && end !== null ? `${start}–${end} of ${total}` : `Page ${page} of ${totalPages}`}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
