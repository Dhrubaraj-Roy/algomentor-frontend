export const WORKSPACE_SHELL_CLASSES =
  "flex flex-col min-h-dvh md:h-dvh bg-canvas text-primary md:overflow-hidden";

export const WORKSPACE_HEADER_CLASSES =
  "h-[46px] bg-canvas border-b border-border px-3 sm:px-4 flex items-center justify-between shrink-0";

export const WORKSPACE_SPLIT_CLASSES =
  "flex-1 flex flex-col md:flex-row md:overflow-hidden p-2 gap-2";

export const WORKSPACE_PANE_CLASSES =
  "w-full md:w-1/2 flex flex-col bg-panel rounded-lg border border-border overflow-hidden shadow-xs";

export const WORKSPACE_TABS_BAR_CLASSES =
  "flex items-center bg-panel-subtle border-b border-border px-2 pt-1 gap-1 shrink-0 text-xs";

export const getWorkspaceTabClasses = (isActive, accent = false) =>
  `flex items-center gap-1.5 px-3 py-1.5 rounded-t text-xs font-medium transition-colors border-b-2 cursor-pointer ${
    isActive
      ? `bg-panel ${accent ? "text-brand" : "text-heading"} border-brand font-semibold`
      : `text-secondary ${accent ? "hover:text-brand" : "hover:text-heading"} border-transparent`
  }`;
