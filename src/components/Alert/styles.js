import { AlertCircle, CheckCircle2 } from "lucide-react";

export const ALERT_VARIANTS = {
  error: {
    container: "bg-hard/10 border-hard/25 text-hard",
    Icon: AlertCircle,
  },
  success: {
    container: "bg-easy/10 border-easy/25 text-easy",
    Icon: CheckCircle2,
  },
};

export const ALERT_CONTAINER_CLASSES =
  "p-3 rounded-lg border text-xs flex items-center justify-between gap-2";

export const ALERT_DISMISS_CLASSES = "text-secondary hover:text-heading shrink-0 cursor-pointer";
