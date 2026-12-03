import React from "react";
import { X } from "lucide-react";
import { ALERT_CONTAINER_CLASSES, ALERT_DISMISS_CLASSES, ALERT_VARIANTS } from "./styles";

/**
 * Shared inline alert banner for form, API, and status notifications.
 */
export default function Alert({ variant = "error", children, onDismiss = null, className = "" }) {
  const { container, Icon } = ALERT_VARIANTS[variant] || ALERT_VARIANTS.error;

  return (
    <div role="alert" className={`${ALERT_CONTAINER_CLASSES} ${container} ${className}`}>
      <div className="flex items-start gap-2 min-w-0">
        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="min-w-0">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className={ALERT_DISMISS_CLASSES}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
