import React, { useEffect, useRef } from "react";
import { AlertTriangle, AlertCircle, X, Check } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  title = "Are you sure?",
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger", // "danger" | "warning" | "brand"
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  const confirmBtnRef = useRef(null);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isLoading) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Lock background scrolling
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Auto focus confirm or cancel button
    if (confirmBtnRef.current) {
      confirmBtnRef.current.focus();
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  // Variant styling
  const variantStyles = {
    danger: {
      iconBg: "bg-hard/10 text-hard border-hard/20",
      buttonBg: "bg-hard hover:bg-hard-hover text-heading",
      Icon: AlertTriangle,
    },
    warning: {
      iconBg: "bg-panel-elevated text-primary border-border-subtle",
      buttonBg: "bg-accent-ink hover:bg-accent-ink-hover text-on-accent",
      Icon: AlertCircle,
    },
    brand: {
      iconBg: "bg-brand/10 text-brand border-brand/20",
      buttonBg: "bg-brand-active hover:bg-brand-hover text-heading",
      Icon: Check,
    },
  };

  const currentVariant = variantStyles[variant] || variantStyles.danger;
  const VariantIcon = currentVariant.Icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity animate-in fade-in duration-150">
      <button
        type="button"
        aria-label="Close modal"
        tabIndex={-1}
        onClick={() => !isLoading && onCancel()}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-desc"
        className="relative z-10 w-full max-w-md bg-panel border border-border rounded-xl shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150 text-primary"
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${currentVariant.iconBg}`}
          >
            <VariantIcon className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <h3
              id="confirm-modal-title"
              className="text-base font-bold text-heading tracking-tight"
            >
              {title}
            </h3>
            <div id="confirm-modal-desc" className="text-xs text-primary mt-1.5 leading-relaxed">
              {message}
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="text-secondary hover:text-heading p-1 rounded-md hover:bg-panel-hover transition-colors -mr-1 -mt-1 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-xs font-medium text-primary hover:text-heading bg-panel-subtle hover:bg-panel-hover border border-border-subtle transition-colors cursor-pointer"
          >
            {cancelText}
          </button>

          <button
            ref={confirmBtnRef}
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors shadow-xs cursor-pointer ${currentVariant.buttonBg} ${
              isLoading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isLoading && (
              <div className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin mr-1"></div>
            )}
            <span>{isLoading ? "Processing..." : confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
