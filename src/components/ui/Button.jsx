import React from "react";
import Spinner from "./Spinner";

const VARIANT_CLASSES = {
  primary: "bg-accent-ink hover:bg-accent-ink-hover text-on-accent font-semibold",
  secondary:
    "bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border",
  elevated:
    "bg-panel-elevated hover:bg-panel-hover text-primary border border-border-subtle font-medium",
  success: "bg-brand-active hover:bg-brand-hover border border-brand/35 text-heading font-semibold",
  danger: "bg-hard/10 hover:bg-hard/20 border border-hard/30 text-hard font-semibold",
  ghost: "text-secondary hover:text-heading hover:bg-panel-hover",
};

const SIZE_CLASSES = {
  xs: "px-2.5 py-1 rounded-md text-xs",
  sm: "px-3.5 py-1.5 rounded-lg text-xs",
  md: "h-9 px-4 rounded-lg text-xs",
};

/**
 * Shared button primitive with loading spinner support.
 */
export default function Button({
  type = "button",
  variant = "primary",
  size = "sm",
  isLoading = false,
  disabled = false,
  spinnerVariant = null,
  className = "",
  children,
  ...props
}) {
  const resolvedSpinner = spinnerVariant || (variant === "primary" ? "dark" : "white");

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.sm} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="xs" variant={resolvedSpinner} />}
      {children}
    </button>
  );
}
