import React from "react";

const SIZE_CLASSES = {
  xs: "w-3 h-3 border",
  sm: "w-3.5 h-3.5 border",
  md: "w-5 h-5 border-2",
  lg: "w-7 h-7 border-2",
  xl: "w-8 h-8 border-2",
};

const VARIANT_CLASSES = {
  brand: "border-brand border-t-transparent",
  dark: "border-black border-t-transparent",
  white: "border-on-brand border-t-transparent",
  primary: "border-primary border-t-transparent",
};

/**
 * Reusable loading spinner primitive.
 */
export default function Spinner({ size = "md", variant = "brand", className = "" }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`rounded-full animate-spin shrink-0 ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.brand
      } ${className}`}
    />
  );
}
