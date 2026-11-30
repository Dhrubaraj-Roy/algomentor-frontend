import React from "react";

const TAG_PALETTE = [
  "bg-tag-sky/10 text-tag-sky border-tag-sky/25 hover:bg-tag-sky/18",
  "bg-tag-violet/10 text-tag-violet border-tag-violet/25 hover:bg-tag-violet/18",
  "bg-tag-teal/10 text-tag-teal border-tag-teal/25 hover:bg-tag-teal/18",
  "bg-tag-orange/10 text-tag-orange border-tag-orange/25 hover:bg-tag-orange/18",
  "bg-tag-pink/10 text-tag-pink border-tag-pink/25 hover:bg-tag-pink/18",
  "bg-tag-emerald/10 text-tag-emerald border-tag-emerald/25 hover:bg-tag-emerald/18",
];

const STATIC_TAG_PALETTE = [
  "bg-tag-sky/10 text-tag-sky border-tag-sky/25",
  "bg-tag-violet/10 text-tag-violet border-tag-violet/25",
  "bg-tag-teal/10 text-tag-teal border-tag-teal/25",
  "bg-tag-orange/10 text-tag-orange border-tag-orange/25",
  "bg-tag-pink/10 text-tag-pink border-tag-pink/25",
  "bg-tag-emerald/10 text-tag-emerald border-tag-emerald/25",
];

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
    const colorClass = isActive
      ? "bg-brand/15 text-brand border-brand/40 font-medium"
      : TAG_PALETTE[colorIdx];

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
