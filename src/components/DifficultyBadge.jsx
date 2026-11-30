import React from "react";

const DIFFICULTY_STYLES = {
  easy: {
    label: "Easy",
    classes: "bg-easy/10 text-easy border-easy/25",
  },
  medium: {
    label: "Medium",
    classes: "bg-medium/10 text-medium border-border-subtle",
  },
  hard: {
    label: "Hard",
    classes: "bg-hard/10 text-hard border-hard/25",
  },
};

/**
 * Shared difficulty pill badge styled with GitHub-like crisp outline borders
 * and AlgoMentor's non-yellow, non-blue semantic palette.
 */
export default function DifficultyBadge({ difficulty }) {
  const key = difficulty?.toLowerCase();
  const config = DIFFICULTY_STYLES[key];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
        config
          ? config.classes
          : "bg-panel-subtle text-secondary border-border"
      }`}
    >
      {config ? config.label : difficulty}
    </span>
  );
}
