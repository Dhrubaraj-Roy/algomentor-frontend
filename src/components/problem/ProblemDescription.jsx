import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import DifficultyBadge from "../DifficultyBadge";

const MARKDOWN_COMPONENTS = {
  p: ({ node: _node, ...props }) => <p className="mb-3 leading-relaxed" {...props} />,
  ul: ({ node: _node, ...props }) => (
    <ul className="list-disc pl-5 mb-3 space-y-1 text-primary" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="list-decimal pl-5 mb-3 space-y-1 text-primary" {...props} />
  ),
  li: ({ node: _node, ...props }) => <li className="leading-relaxed" {...props} />,
  strong: ({ node: _node, ...props }) => (
    <strong className="font-semibold text-heading" {...props} />
  ),
  em: ({ node: _node, ...props }) => <em className="italic text-primary" {...props} />,
  code: ({ node: _node, inline: _inline, className: _className, children, ...props }) => (
    <code
      className="px-1.5 py-0.5 rounded text-xs font-mono bg-panel-subtle border border-border text-brand"
      {...props}
    >
      {children}
    </code>
  ),
  pre: ({ node: _node, ...props }) => (
    <pre
      className="p-3 my-3 bg-panel-subtle border border-border rounded-lg overflow-x-auto font-mono text-xs text-primary"
      {...props}
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="overflow-x-auto my-3">
      <table className="w-full text-left border-collapse border border-border" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="border border-border bg-panel px-3 py-1.5 text-xs font-semibold text-heading"
      {...props}
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border border-border px-3 py-1.5 text-xs text-primary" {...props} />
  ),
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      className="border-l-2 border-brand pl-3 py-1 my-2 text-secondary italic"
      {...props}
    />
  ),
};

/**
 * Renders the problem statement, metadata tags, and visible example test cases.
 */
export default function ProblemDescription({ problem }) {
  return (
    <div className="space-y-5">
      <div className="space-y-2 border-b border-border pb-4">
        <h1 className="text-xl font-bold tracking-tight text-heading">{problem.title}</h1>

        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={problem.difficulty} />

          {Array.isArray(problem.tags) &&
            problem.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full text-caption text-secondary bg-panel-subtle border border-border"
              >
                {tag}
              </span>
            ))}
        </div>
      </div>

      {/* Problem Description Content with Markdown & LaTeX Math Support */}
      <div className="text-primary text-xs sm:text-sm leading-relaxed">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={MARKDOWN_COMPONENTS}
        >
          {problem.description}
        </ReactMarkdown>
      </div>

      {/* Example Test Cases */}
      {Array.isArray(problem.visibleTestCases) && problem.visibleTestCases.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-border">
          <h3 className="font-semibold text-xs text-primary uppercase tracking-wider">Examples</h3>

          {problem.visibleTestCases.map((tc, idx) => (
            <div
              key={tc._id || `${tc.input}-${tc.output}`}
              className="bg-panel-subtle border border-border rounded-lg p-3 space-y-1.5 text-xs font-mono"
            >
              <div className="text-secondary font-sans font-semibold text-caption">
                Example {idx + 1}:
              </div>
              <div>
                <span className="text-muted font-sans">Input: </span>
                <span className="text-heading">{tc.input}</span>
              </div>
              <div>
                <span className="text-muted font-sans">Output: </span>
                <span className="text-easy">{tc.output}</span>
              </div>
              {tc.explanation && (
                <div className="text-secondary font-sans pt-1">
                  <span className="text-muted">Explanation: </span>
                  {tc.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
