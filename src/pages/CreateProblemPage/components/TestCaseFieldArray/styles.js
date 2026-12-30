import { getFieldValidationClasses } from "@/themes/sharedStyles";

export const TESTCASE_CARD_CLASSES =
  "border border-border rounded-lg p-3.5 bg-panel-subtle space-y-2.5";
export const TESTCASE_ADD_BTN_CLASSES =
  "px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover border border-border-subtle text-primary text-xs flex items-center gap-1 transition-colors cursor-pointer";
export const getTestCaseTextareaClasses = (hasError, toneClass = "text-heading") =>
  `w-full p-2 bg-panel border rounded font-mono text-xs ${toneClass} transition-colors ${getFieldValidationClasses(
    hasError
  )}`;
