import React from "react";

/**
 * Original AlgoMentor geometric emblem:
 * Carbon tile + monochrome algorithmic apex + emerald mentor node & bridge.
 */
export default function Logo({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="6"
        fill="var(--color-panel)"
        stroke="var(--color-border-subtle)"
        strokeWidth="1.2"
      />
      <path
        d="M7.25 17.5L12 6.75L16.75 17.5"
        stroke="var(--color-accent-ink)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9.4 13.85H14.6" stroke="var(--color-brand)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="6.75" r="1.65" fill="var(--color-brand)" />
    </svg>
  );
}
