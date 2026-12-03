export const CREATE_PROBLEM_PAGE_CLASSES = "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6";
export const CREATE_PROBLEM_FORM_CLASSES =
  "bg-panel p-6 sm:p-7 rounded-xl border border-border space-y-6 text-xs";
export const CREATE_PROBLEM_ACCESS_DENIED_CLASSES =
  "max-w-md mx-auto my-20 p-8 bg-panel rounded-xl border border-border text-center space-y-4";
export const getFieldInputClasses = (hasError) =>
  `w-full h-8 px-3 bg-panel-subtle border rounded text-heading focus:outline-none transition-colors ${
    hasError ? "border-hard focus:border-hard" : "border-border focus:border-brand"
  }`;
export const getFieldTextareaClasses = (hasError) =>
  `w-full p-3 bg-panel-subtle border rounded text-heading leading-relaxed focus:outline-none transition-colors ${
    hasError ? "border-hard focus:border-hard" : "border-border focus:border-brand"
  }`;
