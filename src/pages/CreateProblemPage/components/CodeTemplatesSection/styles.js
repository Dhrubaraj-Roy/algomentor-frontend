import { FIELD_FOCUS_CLASSES } from "@/themes/sharedStyles";

export const CODE_TABS_WRAPPER_CLASSES =
  "flex items-center bg-panel-subtle p-0.5 rounded-lg border border-border text-xs w-fit";
export const getCodeTabClasses = (isActive) =>
  `px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
    isActive ? "bg-panel-elevated text-heading" : "text-secondary hover:text-heading"
  }`;
export const CODE_TEMPLATE_TEXTAREA_CLASSES = `w-full p-2.5 bg-canvas-subtle border border-border-muted rounded font-mono text-xs text-heading leading-relaxed ${FIELD_FOCUS_CLASSES}`;
