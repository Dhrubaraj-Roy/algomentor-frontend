import { FIELD_FOCUS_CLASSES } from "@/themes/sharedStyles";

export const HOME_PAGE_CONTAINER_CLASSES =
  "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5";

export const HOME_HERO_CARD_CLASSES =
  "flex flex-col md:flex-row md:items-center justify-between gap-6 bg-panel rounded-xl border border-border p-5 sm:p-6";

export const HOME_FILTER_BAR_CLASSES = "bg-panel rounded-xl border border-border p-3 sm:p-3.5";

export const HOME_TABLE_CARD_CLASSES = "bg-panel rounded-xl border border-border overflow-hidden";

export const HOME_FILTER_SELECT_CLASSES = `h-8 px-2.5 text-xs bg-panel-subtle border border-border rounded-lg text-primary cursor-pointer ${FIELD_FOCUS_CLASSES}`;

export const getStatusTabClasses = (isActive, activeTone = "text-heading") =>
  `px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
    isActive
      ? `bg-panel-elevated ${activeTone} border border-border`
      : "text-secondary hover:text-heading border border-transparent"
  }`;
