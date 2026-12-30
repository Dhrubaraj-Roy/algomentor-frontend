import React from "react";
import Spinner from "@/components/Spinner";

const SKELETON_LINES = [
  { line: 1, indent: 0, width: "w-36" },
  { line: 2, indent: 1, width: "w-56" },
  { line: 3, indent: 1, width: "w-44" },
  { line: 4, indent: 2, width: "w-64" },
  { line: 5, indent: 2, width: "w-48" },
  { line: 6, indent: 2, width: "w-32" },
  { line: 7, indent: 1, width: "w-24" },
  { line: 8, indent: 0, width: "w-0" },
  { line: 9, indent: 1, width: "w-52" },
  { line: 10, indent: 2, width: "w-40" },
  { line: 11, indent: 1, width: "w-28" },
];

const INDENT_CLASSES = ["ml-0", "ml-5", "ml-10"];

/**
 * Code-editor skeleton with line-number gutter and a centered status pill.
 */
export default function EditorLoadingSkeleton({ label = "Initializing editor..." }) {
  return (
    <div className="relative h-full w-full bg-canvas overflow-hidden select-none">
      <div className="py-3 px-2 space-y-2.5 opacity-60 animate-pulse" aria-hidden="true">
        {SKELETON_LINES.map(({ line, indent, width }) => (
          <div key={line} className="flex items-center gap-4 font-mono text-caption">
            <span className="w-7 text-right text-muted/60 shrink-0">{line}</span>
            {width !== "w-0" ? (
              <div
                className={`h-2.5 rounded-full bg-panel-elevated ${INDENT_CLASSES[indent] || ""} ${width}`}
              />
            ) : (
              <div className="h-2.5" />
            )}
          </div>
        ))}
      </div>

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-panel/90 border border-border shadow-lg backdrop-blur-xs text-xs text-primary">
          <Spinner size="sm" variant="brand" />
          <span className="font-medium">{label}</span>
        </div>
      </div>
    </div>
  );
}
