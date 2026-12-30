import React from "react";
import { SPINNER_SIZE_CLASSES, SPINNER_VARIANT_CLASSES } from "./styles";

/**
 * Reusable loading spinner primitive with smooth SVG arc and track ring.
 */
export default function Spinner({ size = "md", variant = "brand", className = "" }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`inline-flex items-center justify-center shrink-0 ${
        SPINNER_SIZE_CLASSES[size] || SPINNER_SIZE_CLASSES.md
      } ${SPINNER_VARIANT_CLASSES[variant] || SPINNER_VARIANT_CLASSES.brand} ${className}`}
    >
      <svg
        className="w-full h-full animate-spin"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeOpacity="0.18"
        />
        <path
          d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
