import React from "react";
import { Plus, X } from "lucide-react";
import { Alert, Button } from "../ui";

let nextCaseKey = 1;

function TestCaseSection({
  title,
  casePrefix,
  addLabel,
  cases,
  onAdd,
  onRemove,
  onChange,
  inputPlaceholder,
  outputPlaceholder,
}) {
  return (
    <div className="space-y-3 pt-3 border-t border-border">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-heading">
          {title} ({cases.length})
        </span>
        <button
          type="button"
          onClick={onAdd}
          className="px-2 py-1 rounded bg-panel-subtle hover:bg-panel-hover border border-border text-primary text-xs flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>{addLabel}</span>
        </button>
      </div>

      {cases.map((tc, idx) => (
        <div
          key={tc._id || tc._key || `${casePrefix}-${idx}`}
          className="p-3 rounded bg-panel-subtle border border-border space-y-2 text-xs"
        >
          <div className="flex items-center justify-between text-secondary">
            <span>
              {casePrefix} #{idx + 1}
            </span>
            {cases.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="text-hard hover:underline cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <textarea
              rows={2}
              placeholder={inputPlaceholder}
              value={tc.input}
              onChange={(e) => onChange(idx, "input", e.target.value)}
              className="p-2 bg-panel border border-border rounded font-mono text-xs text-heading"
            />
            <textarea
              rows={2}
              placeholder={outputPlaceholder}
              value={tc.output}
              onChange={(e) => onChange(idx, "output", e.target.value)}
              className="p-2 bg-panel border border-border rounded font-mono text-xs text-easy"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Modal dialog for editing or creating a problem from the Admin Panel.
 */
export default function AdminProblemModal({
  isOpen,
  modalMode,
  formData,
  setFormData,
  adminError,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  if (!isOpen) return null;

  const updateCaseField = (key, index, field, value) => {
    const updated = [...formData[key]];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, [key]: updated });
  };

  const addCase = (key, template) => {
    setFormData({
      ...formData,
      [key]: [...formData[key], { ...template, _key: `case-${nextCaseKey++}` }],
    });
  };

  const removeCase = (key, index) => {
    if (formData[key].length <= 1) return;
    setFormData({ ...formData, [key]: formData[key].filter((_, i) => i !== index) });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-problem-modal-title"
        className="bg-panel rounded-xl border border-border w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="p-4 border-b border-border flex items-center justify-between bg-panel-header">
          <span id="admin-problem-modal-title" className="font-bold text-sm text-heading">
            {modalMode === "update" ? "Edit Problem" : "Create Problem"}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-secondary hover:text-heading cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {adminError && <Alert variant="error">{adminError}</Alert>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="admin-edit-title" className="text-primary font-medium">
                Title *
              </label>
              <input
                id="admin-edit-title"
                type="text"
                required
                placeholder="e.g. Valid Parentheses"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full h-8 px-3 bg-panel-subtle border border-border rounded text-heading focus:outline-none focus:border-brand"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-edit-difficulty" className="text-primary font-medium">
                Difficulty *
              </label>
              <select
                id="admin-edit-difficulty"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full h-8 px-2 bg-panel-subtle border border-border rounded text-heading focus:outline-none focus:border-brand capitalize cursor-pointer"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="admin-edit-description" className="text-primary font-medium">
              Description *
            </label>
            <textarea
              id="admin-edit-description"
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 bg-panel-subtle border border-border rounded text-heading leading-relaxed focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="admin-edit-tags" className="text-primary font-medium">
              Tags (comma-separated)
            </label>
            <input
              id="admin-edit-tags"
              type="text"
              placeholder="e.g. stack, string, hash-table"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full h-8 px-3 bg-panel-subtle border border-border rounded text-heading focus:outline-none focus:border-brand"
            />
          </div>

          <TestCaseSection
            title="Visible Test Cases"
            casePrefix="Case"
            addLabel="Add Case"
            cases={formData.visibleTestCases}
            onAdd={() => addCase("visibleTestCases", { input: "", output: "", explanation: "" })}
            onRemove={(idx) => removeCase("visibleTestCases", idx)}
            onChange={(idx, field, val) => updateCaseField("visibleTestCases", idx, field, val)}
            inputPlaceholder="Input..."
            outputPlaceholder="Expected Output..."
          />

          <TestCaseSection
            title="Hidden Test Cases"
            casePrefix="Secret Case"
            addLabel="Add Secret Case"
            cases={formData.hiddenTestCases}
            onAdd={() => addCase("hiddenTestCases", { input: "", output: "" })}
            onRemove={(idx) => removeCase("hiddenTestCases", idx)}
            onChange={(idx, field, val) => updateCaseField("hiddenTestCases", idx, field, val)}
            inputPlaceholder="Hidden Input..."
            outputPlaceholder="Hidden Output..."
          />

          <div className="space-y-2 pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-heading">Reference Solution</span>
              <select
                aria-label="Reference solution language"
                value={formData.refLanguage}
                onChange={(e) => setFormData({ ...formData, refLanguage: e.target.value })}
                className="h-7 px-2 bg-panel-subtle border border-border rounded text-xs text-heading"
              >
                <option value="python">Python</option>
                <option value="cpp">C++</option>
              </select>
            </div>
            <textarea
              rows={6}
              placeholder="Complete reference code..."
              value={formData.refCode}
              onChange={(e) => setFormData({ ...formData, refCode: e.target.value })}
              className="w-full p-2.5 bg-canvas border border-border rounded font-mono text-xs text-primary leading-relaxed focus:outline-none focus:border-brand"
            />
          </div>

          <div className="pt-4 border-t border-border flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              <span>{modalMode === "update" ? "Save Changes" : "Create Problem"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
