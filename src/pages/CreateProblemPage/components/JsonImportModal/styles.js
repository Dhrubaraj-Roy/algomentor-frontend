import {
  FIELD_FOCUS_CLASSES,
  MODAL_HEADER_CLASSES,
  MODAL_PANEL_DIALOG_CLASSES,
  MODAL_SCRIM_OVERLAY_CLASSES,
} from "@/themes/sharedStyles";

export const JSON_MODAL_OVERLAY_CLASSES = MODAL_SCRIM_OVERLAY_CLASSES;
export const JSON_MODAL_DIALOG_CLASSES = `${MODAL_PANEL_DIALOG_CLASSES} max-w-2xl max-h-[90dvh] text-xs`;
export const JSON_MODAL_HEADER_CLASSES = MODAL_HEADER_CLASSES;
export const JSON_MODAL_TEXTAREA_CLASSES = `w-full p-3 bg-panel-subtle border border-border rounded font-mono text-xs text-heading leading-relaxed ${FIELD_FOCUS_CLASSES}`;
