import { AlertTriangle, AlertCircle, Check } from "lucide-react";

export const CONFIRM_MODAL_VARIANTS = {
  danger: {
    iconBg: "bg-hard/10 text-hard border-hard/20",
    buttonBg: "bg-hard hover:bg-hard-hover text-heading",
    Icon: AlertTriangle,
  },
  warning: {
    iconBg: "bg-panel-elevated text-primary border-border-subtle",
    buttonBg: "bg-accent-ink hover:bg-accent-ink-hover text-on-accent",
    Icon: AlertCircle,
  },
  brand: {
    iconBg: "bg-brand/10 text-brand border-brand/20",
    buttonBg: "bg-brand-active hover:bg-brand-hover text-heading",
    Icon: Check,
  },
};

export const CONFIRM_OVERLAY_CLASSES =
  "fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity animate-in fade-in duration-150";
export const CONFIRM_BACKDROP_CLASSES = "fixed inset-0 bg-black/70 backdrop-blur-xs cursor-default";
export const CONFIRM_DIALOG_CLASSES =
  "relative z-10 w-full max-w-md bg-panel border border-border rounded-xl shadow-2xl p-6 space-y-5 animate-in zoom-in-95 duration-150 text-primary";
export const CONFIRM_CANCEL_BTN_CLASSES =
  "px-4 py-2 rounded-lg text-xs font-medium text-primary hover:text-heading bg-panel-subtle hover:bg-panel-hover border border-border-subtle transition-colors cursor-pointer";
