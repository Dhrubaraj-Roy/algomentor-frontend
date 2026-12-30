export const FIELD_FOCUS_CLASSES =
  "focus:outline-none focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/60";

export const getFieldValidationClasses = (hasError) =>
  hasError
    ? "border-hard focus:outline-none focus:border-hard focus-visible:ring-2 focus-visible:ring-hard/60"
    : `border-border ${FIELD_FOCUS_CLASSES}`;

export const MODAL_OVERLAY_CLASSES =
  "fixed inset-0 z-50 flex items-center justify-center p-4 animate-modal-fade";

export const MODAL_SCRIM_OVERLAY_CLASSES = `${MODAL_OVERLAY_CLASSES} bg-scrim backdrop-blur-xs`;

export const MODAL_DIALOG_BASE_CLASSES =
  "bg-panel rounded-xl border border-border w-full shadow-2xl animate-modal-zoom";

export const MODAL_PANEL_DIALOG_CLASSES = `${MODAL_DIALOG_BASE_CLASSES} flex flex-col overflow-hidden`;

export const MODAL_HEADER_CLASSES =
  "p-4 border-b border-border flex items-center justify-between bg-panel-header";
