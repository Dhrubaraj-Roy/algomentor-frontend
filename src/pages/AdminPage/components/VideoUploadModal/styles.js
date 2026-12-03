export const VIDEO_MODAL_OVERLAY_CLASSES =
  "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs text-xs";

export const VIDEO_MODAL_DIALOG_CLASSES =
  "bg-panel border border-border w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]";

export const VIDEO_MODAL_HEADER_CLASSES =
  "p-4 border-b border-border flex items-center justify-between bg-panel-header";

export const VIDEO_MODAL_META_BOX_CLASSES = "bg-panel-subtle p-2.5 rounded border border-border";

export const getDropzoneClasses = (hasFile, isUploading) =>
  `border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
    hasFile
      ? "border-brand bg-brand/5"
      : "border-border-subtle hover:border-brand/60 hover:bg-panel-subtle"
  } ${isUploading ? "opacity-50 pointer-events-none" : ""}`;
