import React from "react";
import { ADMIN_STAT_ITEMS } from "@/pages/AdminPage/constants";
import { STATS_CARD_CLASSES, STATS_GRID_CLASSES } from "./styles";

/**
 * Summary breakdown cards for the admin problem catalog.
 */
export default function AdminStatsCards({ stats }) {
  return (
    <div className={STATS_GRID_CLASSES}>
      {ADMIN_STAT_ITEMS.map(({ key, label, labelClass, valueClass }) => (
        <div key={key} className={STATS_CARD_CLASSES}>
          <div className={`text-xs ${labelClass}`}>{label}</div>
          <div className={`text-2xl font-bold ${valueClass}`}>{stats[key]}</div>
        </div>
      ))}
    </div>
  );
}
