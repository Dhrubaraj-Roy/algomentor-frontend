import React from "react";
import Spinner from "@/components/Spinner";
import { BUTTON_BASE_CLASSES, BUTTON_SIZE_CLASSES, BUTTON_VARIANT_CLASSES } from "./styles";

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
  const resolvedSpinner = spinnerVariant || (variant === "primary" ? "onAccent" : "onBrand");

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${BUTTON_BASE_CLASSES} ${
        BUTTON_VARIANT_CLASSES[variant] || BUTTON_VARIANT_CLASSES.primary
      } ${BUTTON_SIZE_CLASSES[size] || BUTTON_SIZE_CLASSES.sm} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="xs" variant={resolvedSpinner} />}
      {children}
    </button>
  );
}
