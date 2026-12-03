export const BUTTON_VARIANT_CLASSES = {
  primary: "bg-accent-ink hover:bg-accent-ink-hover text-on-accent font-semibold",
  secondary:
    "bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border",
  elevated:
    "bg-panel-elevated hover:bg-panel-hover text-primary border border-border-subtle font-medium",
  success: "bg-brand-active hover:bg-brand-hover border border-brand/35 text-heading font-semibold",
  danger: "bg-hard/10 hover:bg-hard/20 border border-hard/30 text-hard font-semibold",
  ghost: "text-secondary hover:text-heading hover:bg-panel-hover",
};

export const BUTTON_SIZE_CLASSES = {
  xs: "px-2.5 py-1 rounded-md text-xs",
  sm: "px-3.5 py-1.5 rounded-lg text-xs",
  md: "h-9 px-4 rounded-lg text-xs",
};

export const BUTTON_BASE_CLASSES =
  "inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
