import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const VARIANT_STYLES = {
  error: {
    container: "bg-rose-500/10 border-rose-500/25 text-hard",
    Icon: AlertCircle,
  },
  success: {
    container: "bg-emerald-500/10 border-emerald-500/25 text-easy",
    Icon: CheckCircle2,
  },
};

/**
 * Shared inline alert banner for form, API, and status notifications.
 */
export default function Alert({ variant = "error", children, onDismiss = null, className = "" }) {
  const { container, Icon } = VARIANT_STYLES[variant] || VARIANT_STYLES.error;

  return (
    <div
      role="alert"
      className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${container} ${className}`}
    >
      <div className="flex items-start gap-2 min-w-0">
        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="min-w-0">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="text-gray-400 hover:text-white shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
