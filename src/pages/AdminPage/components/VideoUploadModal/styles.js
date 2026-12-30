import {
  MODAL_HEADER_CLASSES,
  MODAL_PANEL_DIALOG_CLASSES,
  MODAL_SCRIM_OVERLAY_CLASSES,
} from "@/themes/sharedStyles";

export const VIDEO_MODAL_OVERLAY_CLASSES = `${MODAL_SCRIM_OVERLAY_CLASSES} text-xs`;

export const VIDEO_MODAL_DIALOG_CLASSES = `${MODAL_PANEL_DIALOG_CLASSES} max-w-2xl max-h-[90dvh]`;

export const VIDEO_MODAL_HEADER_CLASSES = MODAL_HEADER_CLASSES;

export const VIDEO_MODAL_META_BOX_CLASSES = "bg-panel-subtle p-2.5 rounded border border-border";

export const getDropzoneClasses = (hasFile, isUploading) =>
  `border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
    hasFile
      ? "border-brand bg-brand/5"
      : "border-border-subtle hover:border-brand/60 hover:bg-panel-subtle"
  } ${isUploading ? "opacity-50 pointer-events-none" : ""}`;
