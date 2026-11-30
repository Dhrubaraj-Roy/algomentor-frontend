import React from "react";
import { FileCode, X } from "lucide-react";
import { Alert, Button } from "../ui";

/**
 * Modal dialog for importing a full problem definition from JSON.
 */
export default function JsonImportModal({
  isOpen,
  jsonInput,
  jsonError,
  onChangeInput,
  onApply,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="json-import-title"
        className="bg-panel rounded-xl border border-border w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl text-xs"
      >
        <div className="p-4 border-b border-border flex items-center justify-between bg-panel-header">
          <span id="json-import-title" className="font-bold text-heading flex items-center gap-2">
            <FileCode className="w-4 h-4 text-brand" />
            Import Problem JSON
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

        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          <p className="text-secondary text-xs">
            Paste JSON containing fields like title, description, visibleTestCases, hiddenTestCases,
            and referenceSolution.
          </p>

          {jsonError && <Alert variant="error">{jsonError}</Alert>}

          <textarea
            rows={12}
            aria-label="Problem JSON input"
            placeholder={`{\n  "title": "Two Sum",\n  "difficulty": "easy",\n  "description": "...",\n  "visibleTestCases": [...]\n}`}
            value={jsonInput}
            onChange={(e) => onChangeInput(e.target.value)}
            className="w-full p-3 bg-panel-subtle border border-border rounded font-mono text-xs text-heading leading-relaxed focus:outline-none focus:border-brand"
          />
        </div>

        <div className="p-3.5 border-t border-border flex items-center justify-end gap-2 bg-panel-header">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={onApply} disabled={!jsonInput.trim()}>
            Apply JSON
          </Button>
        </div>
      </div>
    </div>
  );
}
