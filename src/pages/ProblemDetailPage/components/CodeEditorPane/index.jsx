import React from "react";
import Editor from "@monaco-editor/react";
import { Code2, RotateCcw } from "lucide-react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { CODE_LANGUAGES } from "@/constants/languages";
import { defineObsidianTheme } from "@/themes/monacoTheme";
import {
  EDITOR_CONTAINER_CLASSES,
  EDITOR_HEADER_CLASSES,
  EDITOR_LANG_SELECT_CLASSES,
  EDITOR_RESET_BTN_CLASSES,
} from "./styles";

/**
 * Right-side Monaco code editor pane with language switcher and template reset control.
 */
export default function CodeEditorPane({
  selectedLanguage,
  code,
  onLanguageChange,
  onCodeChange,
  onResetClick,
}) {
  return (
    <>
      <div className={EDITOR_HEADER_CLASSES}>
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-brand" />
          <select
            aria-label="Select programming language"
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className={EDITOR_LANG_SELECT_CLASSES}
          >
            {CODE_LANGUAGES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onResetClick}
          className={EDITOR_RESET_BTN_CLASSES}
          title="Reset code template"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className={EDITOR_CONTAINER_CLASSES}>
        <ErrorBoundary
          compact
          title="Code Editor Failed to Load"
          message="Monaco Editor could not be initialized. Please check your network connection or click Retry."
        >
          <Editor
            height="100%"
            language={selectedLanguage === "cpp" ? "cpp" : "python"}
            theme="algomentor-obsidian"
            beforeMount={defineObsidianTheme}
            value={code}
            onChange={onCodeChange}
            loading={
              <div className="flex items-center justify-center h-full bg-canvas text-secondary text-xs">
                Loading code editor...
              </div>
            }
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'Fira Code', Menlo, Monaco, Consolas, monospace",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              padding: { top: 12, bottom: 12 },
              lineNumbersMinChars: 3,
              smoothScrolling: true,
            }}
          />
        </ErrorBoundary>
      </div>
    </>
  );
}
