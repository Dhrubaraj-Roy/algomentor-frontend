import { FIELD_FOCUS_CLASSES } from "@/themes/sharedStyles";

export const ADMIN_FILTER_BAR_CLASSES =
  "bg-panel p-3.5 rounded-xl border border-border flex flex-col md:flex-row gap-3 items-center justify-between";

export const ADMIN_SEARCH_INPUT_CLASSES = `w-full h-8 pl-8 pr-3 text-xs bg-panel-subtle border border-border rounded-md text-heading placeholder:text-muted transition-colors ${FIELD_FOCUS_CLASSES}`;

export const getDifficultyPillClasses = (isActive) =>
  `px-2.5 py-1 rounded text-xs capitalize transition-colors cursor-pointer ${
    isActive ? "bg-panel-elevated text-heading font-medium" : "text-secondary hover:text-heading"
  }`;

export const ADMIN_TABLE_CARD_CLASSES =
  "bg-panel rounded-xl border border-border overflow-hidden shadow-xs";

export const ADMIN_ACTION_BTN_CLASSES =
  "px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border-subtle transition-colors cursor-pointer";
