import React from "react";
import Editor from "@monaco-editor/react";
import { Code2, RotateCcw } from "lucide-react";
import ErrorBoundary from "../ErrorBoundary";

const defineObsidianTheme = (monaco) => {
  monaco.editor.defineTheme("algomentor-obsidian", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0d0d0f",
      "editorGutter.background": "#0d0d0f",
      "editor.lineHighlightBackground": "#16161a",
      "editor.selectionBackground": "#3fb9502e",
      "editorCursor.foreground": "#3fb950",
      "editorLineNumber.foreground": "#52525b",
      "editorLineNumber.activeForeground": "#d4d4d8",
      "editorIndentGuide.background1": "#202026",
      "editorIndentGuide.activeBackground1": "#32323c",
    },
  });
};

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
      <div className="h-10 bg-panel-subtle border-b border-border px-3 flex items-center justify-between shrink-0 text-xs">
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-brand" />
          <select
            aria-label="Select programming language"
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="h-7 px-2 bg-panel border border-border-subtle rounded text-xs text-primary focus:outline-none focus:border-brand cursor-pointer"
          >
            <option value="python">Python3</option>
            <option value="cpp">C++</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onResetClick}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs text-secondary hover:text-heading hover:bg-panel-hover transition-colors cursor-pointer"
          title="Reset code template"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex-1 min-h-[320px] overflow-hidden bg-panel-subtle">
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
