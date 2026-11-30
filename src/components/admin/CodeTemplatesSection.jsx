import React from "react";
import { Alert } from "../ui";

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

      <div className="flex items-center bg-panel-subtle p-0.5 rounded-lg border border-border text-xs w-fit">
        {[
          { key: "python", label: "Python", hasValue: Boolean(pythonRefCodeValue?.trim()) },
          { key: "cpp", label: "C++", hasValue: Boolean(cppRefCodeValue?.trim()) },
        ].map(({ key, label, hasValue }) => (
          <button
            key={key}
            type="button"
            onClick={() => onTabChange(key)}
            className={`px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
              activeLangTab === key
                ? "bg-panel-elevated text-heading"
                : "text-secondary hover:text-heading"
            }`}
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
            className="w-full p-2.5 bg-canvas-subtle border border-border-muted rounded font-mono text-xs text-heading leading-relaxed focus:outline-none focus:border-brand"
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
            className="w-full p-2.5 bg-canvas-subtle border border-border-muted rounded font-mono text-xs text-heading leading-relaxed focus:outline-none focus:border-brand"
          />
        </div>
      </div>
    </div>
  );
}
