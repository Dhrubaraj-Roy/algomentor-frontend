import {
  FIELD_FOCUS_CLASSES,
  MODAL_HEADER_CLASSES,
  MODAL_PANEL_DIALOG_CLASSES,
  MODAL_SCRIM_OVERLAY_CLASSES,
} from "@/themes/sharedStyles";

export const ADMIN_MODAL_OVERLAY_CLASSES = `${MODAL_SCRIM_OVERLAY_CLASSES} overflow-y-auto`;

export const ADMIN_MODAL_DIALOG_CLASSES = `${MODAL_PANEL_DIALOG_CLASSES} max-w-3xl max-h-[92dvh]`;

export const ADMIN_MODAL_HEADER_CLASSES = MODAL_HEADER_CLASSES;

export const ADMIN_MODAL_INPUT_CLASSES = `w-full h-8 px-3 bg-panel-subtle border border-border rounded text-heading ${FIELD_FOCUS_CLASSES}`;
