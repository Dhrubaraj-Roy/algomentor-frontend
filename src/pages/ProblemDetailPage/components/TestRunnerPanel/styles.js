export const RUNNER_DRAWER_CLASSES = "h-60 bg-panel border-t border-border flex flex-col shrink-0";
export const RUNNER_TABS_BAR_CLASSES =
  "flex items-center justify-between bg-panel-subtle border-b border-border px-3 h-8 shrink-0 text-xs";

export const getRunnerTabClasses = (isActive) =>
  `px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
    isActive ? "bg-panel text-heading font-semibold" : "text-secondary hover:text-heading"
  }`;

export const getCaseChipClasses = (isActive) =>
  `px-2.5 py-1 rounded text-caption transition-colors cursor-pointer ${
    isActive
      ? "bg-border text-heading font-semibold border border-border-subtle"
      : "bg-panel-subtle text-secondary hover:bg-panel-hover border border-border"
  }`;

export const RUNNER_IO_BOX_CLASSES =
  "bg-canvas p-2.5 rounded border border-border font-mono text-xs whitespace-pre";
