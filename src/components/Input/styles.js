import { getFieldValidationClasses } from "@/themes/sharedStyles";

export const getInputFieldClasses = ({ hasLeftIcon, hasRightElement, hasError, className = "" }) =>
  `w-full h-9 ${hasLeftIcon ? "pl-9" : "px-3"} ${
    hasRightElement ? "pr-9" : hasLeftIcon ? "pr-3" : ""
  } bg-panel-subtle border rounded-md text-heading placeholder:text-muted transition-colors ${getFieldValidationClasses(
    hasError
  )} ${className}`;

export const INPUT_LEFT_ICON_CLASSES =
  "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none";

export const INPUT_ERROR_CLASSES = "text-caption text-hard flex items-center gap-1 mt-0.5";
