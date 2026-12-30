import React from "react";
import { DIFFICULTY_BADGE_BASE, DIFFICULTY_FALLBACK_CLASSES, DIFFICULTY_STYLES } from "./styles";

/**
 * Shared difficulty pill badge using semantic status tokens.
 */
export default function DifficultyBadge({ difficulty }) {
  const key = difficulty?.toLowerCase();
  const config = DIFFICULTY_STYLES[key];

  return (
    <span
      className={`${DIFFICULTY_BADGE_BASE} ${
        config ? config.classes : DIFFICULTY_FALLBACK_CLASSES
      }`}
    >
      {config ? config.label : difficulty}
    </span>
  );
}
