import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const MARKDOWN_REMARK_PLUGINS = [remarkGfm, remarkMath];
const MARKDOWN_REHYPE_PLUGINS = [rehypeKatex];

const BASE_MARKDOWN_COMPONENTS = {
  p: ({ node: _node, ...props }) => <p className="mb-3 leading-relaxed text-primary" {...props} />,
  h1: ({ node: _node, children, ...props }) => (
    <h2 className="font-bold text-base text-heading mt-3 mb-1.5 tracking-tight" {...props}>
      {children}
    </h2>
  ),
  h2: ({ node: _node, children, ...props }) => (
    <h3 className="font-bold text-sm text-heading mt-2.5 mb-1 tracking-tight" {...props}>
      {children}
    </h3>
  ),
  h3: ({ node: _node, children, ...props }) => (
    <h4 className="font-bold text-xs text-heading mt-2 mb-1 tracking-tight" {...props}>
      {children}
    </h4>
  ),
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
  a: ({ node: _node, children, ...props }) => (
    <a
      className="text-brand underline hover:opacity-80 break-all"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children}
    </a>
  ),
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
      <table className="w-full text-left border-collapse border border-border text-xs" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th
      className="border border-border bg-panel-subtle px-3 py-1.5 text-xs font-semibold text-heading"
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
 * Shared GFM + KaTeX Markdown renderer used across ProblemDescription and FormattedMessage.
 */
export default function MarkdownRenderer({ content = "", components = {} }) {
  if (!content) return null;

  return (
    <ReactMarkdown
      remarkPlugins={MARKDOWN_REMARK_PLUGINS}
      rehypePlugins={MARKDOWN_REHYPE_PLUGINS}
      components={{ ...BASE_MARKDOWN_COMPONENTS, ...components }}
    >
      {content}
    </ReactMarkdown>
  );
}
