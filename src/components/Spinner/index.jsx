import React from "react";
import { SPINNER_SIZE_CLASSES, SPINNER_VARIANT_CLASSES } from "./styles";

/**
 * Reusable loading spinner primitive.
 */
export default function Spinner({ size = "md", variant = "brand", className = "" }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`rounded-full animate-spin shrink-0 ${
        SPINNER_SIZE_CLASSES[size] || SPINNER_SIZE_CLASSES.md
      } ${SPINNER_VARIANT_CLASSES[variant] || SPINNER_VARIANT_CLASSES.brand} ${className}`}
    />
  );
}
