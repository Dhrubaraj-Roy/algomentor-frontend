import React from "react";
import { ACTIVE_TAG_CLASSES, STATIC_TAG_PALETTE, TAG_PALETTE } from "./styles";

const getTagColorIndex = (tag) => {
  const normalized = String(tag || "")
    .toLowerCase()
    .trim();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return hash % TAG_PALETTE.length;
};

/**
 * Shared topic tag pill with deterministic semantic color per tag name.
 * Renders as a button when `onClick` is provided, otherwise a static span.
 */
export default function TopicTag({ tag, isActive = false, onClick = null, size = "sm" }) {
  const colorIdx = getTagColorIndex(tag);
  const sizeClass = size === "xs" ? "text-2xs" : "text-caption";

  if (onClick) {
    const colorClass = isActive ? ACTIVE_TAG_CLASSES : TAG_PALETTE[colorIdx];

    return (
      <button
        type="button"
        onClick={onClick}
        className={`px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${sizeClass} ${colorClass}`}
      >
        {tag}
      </button>
    );
  }

  return (
    <span
      className={`px-2 py-0.5 rounded-full border ${sizeClass} ${STATIC_TAG_PALETTE[colorIdx]}`}
    >
      {tag}
    </span>
  );
}
