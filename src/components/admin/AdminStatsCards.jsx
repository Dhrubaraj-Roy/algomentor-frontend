import React from "react";

const STAT_ITEMS = [
  {
    key: "total",
    label: "Total Problems",
    labelClass: "text-secondary",
    valueClass: "text-heading",
  },
  { key: "easy", label: "Easy", labelClass: "text-easy", valueClass: "text-easy" },
  { key: "medium", label: "Medium", labelClass: "text-medium", valueClass: "text-medium" },
  { key: "hard", label: "Hard", labelClass: "text-hard", valueClass: "text-hard" },
];

/**
 * Summary breakdown cards for the admin problem catalog.
 */
export default function AdminStatsCards({ stats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {STAT_ITEMS.map(({ key, label, labelClass, valueClass }) => (
        <div key={key} className="bg-panel p-4 rounded-xl border border-border space-y-1">
          <div className={`text-xs ${labelClass}`}>{label}</div>
          <div className={`text-2xl font-bold ${valueClass}`}>{stats[key]}</div>
        </div>
      ))}
    </div>
  );
}
