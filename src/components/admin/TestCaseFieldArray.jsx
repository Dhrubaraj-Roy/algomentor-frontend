import React from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";

/**
 * Reusable dynamic test case field-array section for visible and hidden test cases.
 */
export default function TestCaseFieldArray({
  title,
  name,
  caseLabelPrefix,
  addLabel,
  fields,
  errors,
  register,
  onAdd,
  onRemove,
  hasExplanation = false,
  inputLabel = "Input *",
  outputLabel = "Expected Output *",
}) {
  const arrayErrors = errors?.[name];

  return (
    <div className="space-y-3 pt-4 border-t border-border">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-semibold text-heading">
            {title} ({fields.length})
          </span>
          <span className="text-caption text-secondary ml-2">(2 required)</span>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover border border-border-subtle text-primary text-xs flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-brand" />
          <span>{addLabel}</span>
        </button>
      </div>

      {arrayErrors?.message && (
        <p className="text-caption text-hard flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {arrayErrors.message}
        </p>
      )}
      {arrayErrors?.root?.message && (
        <p className="text-caption text-hard flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {arrayErrors.root.message}
        </p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => {
          const inputError = arrayErrors?.[index]?.input;
          const outputError = arrayErrors?.[index]?.output;
          const inputId = `${name}-input-${index}`;
          const outputId = `${name}-output-${index}`;
          const explanationId = `${name}-explanation-${index}`;

          return (
            <div
              key={field.id}
              className="border border-border rounded-lg p-3.5 bg-panel-subtle space-y-2.5"
            >
              <div className="flex items-center justify-between text-secondary">
                <span className="font-medium text-heading">
                  {caseLabelPrefix} #{index + 1}
                </span>
                {fields.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="text-hard hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor={inputId} className="text-secondary text-caption">
                    {inputLabel}
                  </label>
                  <textarea
                    id={inputId}
                    rows={2}
                    placeholder="Input..."
                    {...register(`${name}.${index}.input`)}
                    className={`w-full p-2 bg-panel border rounded font-mono text-xs text-heading focus:outline-none transition-colors ${
                      inputError
                        ? "border-hard focus:border-hard"
                        : "border-border focus:border-brand"
                    }`}
                  />
                  {inputError && (
                    <p className="text-caption text-hard flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {inputError.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor={outputId} className="text-secondary text-caption">
                    {outputLabel}
                  </label>
                  <textarea
                    id={outputId}
                    rows={2}
                    placeholder="Output..."
                    {...register(`${name}.${index}.output`)}
                    className={`w-full p-2 bg-panel border rounded font-mono text-xs text-easy focus:outline-none transition-colors ${
                      outputError
                        ? "border-hard focus:border-hard"
                        : "border-border focus:border-brand"
                    }`}
                  />
                  {outputError && (
                    <p className="text-caption text-hard flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {outputError.message}
                    </p>
                  )}
                </div>
              </div>

              {hasExplanation && (
                <div className="space-y-1">
                  <label htmlFor={explanationId} className="text-secondary text-caption">
                    Explanation (Optional)
                  </label>
                  <input
                    id={explanationId}
                    type="text"
                    placeholder="Why this output is expected..."
                    {...register(`${name}.${index}.explanation`)}
                    className="w-full h-7 px-2.5 bg-panel border border-border rounded text-xs text-heading focus:outline-none focus:border-brand"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
