import React from "react";
import Alert from "@/components/Alert";
import {
  CODE_TABS_WRAPPER_CLASSES,
  CODE_TEMPLATE_TEXTAREA_CLASSES,
  getCodeTabClasses,
} from "./styles";

const LANG_CONFIGS = {
  python: {
    label: "Python",
    refName: "pythonRefCode",
    refLabel: "Python Complete Reference Solution *",
    refPlaceholder: "Complete reference code...",
    startName: "pythonStartCode",
    startLabel: "Python Starter Code (Shown to users)",
    startPlaceholder: "Starter template code...",
  },
  cpp: {
    label: "C++",
    refName: "cppRefCode",
    refLabel: "C++ Complete Reference Solution *",
    refPlaceholder: "#include <iostream>\nusing namespace std;\n...",
    startName: "cppStartCode",
    startLabel: "C++ Starter Code (Shown to users)",
    startPlaceholder: "#include <iostream>\n...",
  },
};

/**
 * Tabbed Python / C++ reference solution and starter template section.
 */
export default function CodeTemplatesSection({
  activeLangTab,
  onTabChange,
  pythonRefCodeValue,
  cppRefCodeValue,
  refCodeError,
  register,
}) {
  const current = LANG_CONFIGS[activeLangTab] || LANG_CONFIGS.python;

  return (
    <div className="space-y-3 pt-4 border-t border-border">
      <div>
        <span className="font-semibold text-heading">Code Templates</span>
        <p className="text-caption text-secondary">
          Provide complete reference code that solves the problem.
        </p>
      </div>

      {refCodeError && <Alert variant="error">{refCodeError}</Alert>}

      <div className={CODE_TABS_WRAPPER_CLASSES}>
        {[
          { key: "python", label: "Python", hasValue: Boolean(pythonRefCodeValue?.trim()) },
          { key: "cpp", label: "C++", hasValue: Boolean(cppRefCodeValue?.trim()) },
        ].map(({ key, label, hasValue }) => (
          <button
            key={key}
            type="button"
            onClick={() => onTabChange(key)}
            className={getCodeTabClasses(activeLangTab === key)}
          >
            {label}
            {hasValue && <span className="w-1.5 h-1.5 rounded-full bg-easy inline-block ml-1.5" />}
          </button>
        ))}
      </div>

      <div className="space-y-3 bg-panel-subtle p-4 rounded-lg border border-border">
        <div className="space-y-1">
          <label htmlFor={`${activeLangTab}-ref-code`} className="text-primary font-medium">
            {current.refLabel}
          </label>
          <textarea
            id={`${activeLangTab}-ref-code`}
            rows={8}
            placeholder={current.refPlaceholder}
            {...register(current.refName)}
            className={CODE_TEMPLATE_TEXTAREA_CLASSES}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor={`${activeLangTab}-start-code`} className="text-primary font-medium">
            {current.startLabel}
          </label>
          <textarea
            id={`${activeLangTab}-start-code`}
            rows={5}
            placeholder={current.startPlaceholder}
            {...register(current.startName)}
            className={CODE_TEMPLATE_TEXTAREA_CLASSES}
          />
        </div>
      </div>
    </div>
  );
}
