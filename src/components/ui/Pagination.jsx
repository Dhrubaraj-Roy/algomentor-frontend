import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Shared pagination bar for multi-page problem tables.
 */
export default function Pagination({ page, totalPages, totalItems = null, onPageChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-panel-subtle text-xs text-secondary">
      <span>
        Page <strong className="text-heading font-mono">{page}</strong> of{" "}
        <strong className="text-heading font-mono">{totalPages}</strong>
        {totalItems !== null && (
          <span className="ml-2 text-muted font-mono">({totalItems} total)</span>
        )}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-panel hover:bg-panel-hover text-primary hover:text-heading disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-panel hover:bg-panel-hover text-primary hover:text-heading disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
