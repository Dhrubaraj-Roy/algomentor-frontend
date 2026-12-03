import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGINATION_BAR_CLASSES, PAGINATION_BUTTON_CLASSES } from "./styles";

/**
 * Shared pagination bar for multi-page problem tables.
 */
export default function Pagination({ page, totalPages, totalItems = null, onPageChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  return (
    <div className={PAGINATION_BAR_CLASSES}>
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
          className={PAGINATION_BUTTON_CLASSES}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={PAGINATION_BUTTON_CLASSES}
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
