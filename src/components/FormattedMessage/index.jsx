import React from "react";
import { Copy, Check, Terminal, Quote } from "lucide-react";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import {
  BLOCKQUOTE_CLASSES,
  CODE_BLOCK_CLASSES,
  CODE_COPY_BTN_CLASSES,
  CODE_HEADER_CLASSES,
  INLINE_CODE_CLASSES,
  QUOTE_COPY_BTN_CLASSES,
} from "./styles";

function CopyButton({ copied, onClick, className, title }) {
  return (
    <button type="button" onClick={onClick} className={className} title={title}>
      {copied ? (
        <>
          <Check className="w-3 h-3 text-easy" />
          <span className="text-easy">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

/**
 * Single Code Block with One-Click Copy
 */
export function CodeBlockItem({ language = "code", code = "" }) {
  const { copied, copyText } = useCopyFeedback();
  const displayLang = (language || "CODE").toUpperCase();

  return (
    <div className={CODE_BLOCK_CLASSES}>
      <div className={CODE_HEADER_CLASSES}>
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-brand" />
          <span className="text-caption font-sans font-medium text-secondary">{displayLang}</span>
        </div>

        <CopyButton
          copied={copied}
          onClick={() => copyText(code)}
          className={CODE_COPY_BTN_CLASSES}
          title="Copy code to clipboard"
        />
      </div>

      <div className="p-3 overflow-x-auto leading-relaxed select-text text-xs bg-canvas font-mono">
        <pre className="m-0 p-0 whitespace-pre text-primary selection:bg-brand/20">{code}</pre>
      </div>
    </div>
  );
}

/**
 * Single Blockquote Item with One-Click Copy
 */
export function BlockQuoteItem({ text = "" }) {
  const { copied, copyText } = useCopyFeedback();

  return (
    <div className={BLOCKQUOTE_CLASSES}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 flex-1 min-w-0">
          <Quote className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5 opacity-80" />
          <div className="whitespace-pre-wrap leading-relaxed">{text}</div>
        </div>

        <CopyButton
          copied={copied}
          onClick={() => copyText(text)}
          className={QUOTE_COPY_BTN_CLASSES}
          title="Copy quote"
        />
      </div>
    </div>
  );
}

function extractNodeText(children) {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(extractNodeText).join("");
  if (children && typeof children === "object" && children.props?.children) {
    return extractNodeText(children.props.children);
  }
  return "";
}

const CHAT_MARKDOWN_OVERRIDES = {
  p: ({ node: _node, ...props }) => <p className="leading-relaxed my-1 text-primary" {...props} />,
  ul: ({ node: _node, ...props }) => (
    <ul className="list-disc pl-4 my-1.5 space-y-1 text-primary" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="list-decimal pl-4 my-1.5 space-y-1 text-primary" {...props} />
  ),
  blockquote: ({ node: _node, children }) => {
    const quoteText = extractNodeText(children).trim();
    return <BlockQuoteItem text={quoteText} />;
  },
  pre: ({ node: _node, children }) => {
    const codeChild = Array.isArray(children) ? children[0] : children;
    const className = codeChild?.props?.className || "";
    const match = /language-([a-zA-Z0-9_+#.-]+)/.exec(className);
    const language = match?.[1] || "code";
    const code = extractNodeText(codeChild?.props?.children ?? children).replace(/\n$/, "");
    return <CodeBlockItem language={language} code={code} />;
  },
  code: ({ node: _node, className, children, ...props }) => {
    const isBlock = Boolean(className && className.includes("language-"));
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className={INLINE_CODE_CLASSES} {...props}>
        {children}
      </code>
    );
  },
};

/**
 * Ensures unclosed triple-backtick fences during streaming render cleanly as code blocks.
 */
function closeUnfinishedCodeFences(markdown) {
  const fenceMatches = markdown.match(/```/g);
  if (fenceMatches && fenceMatches.length % 2 === 1) {
    return `${markdown}\n\`\`\``;
  }
  return markdown;
}

export default function FormattedMessage({ text = "" }) {
  if (!text) return null;

  return (
    <div className="w-full break-words space-y-1">
      <MarkdownRenderer
        content={closeUnfinishedCodeFences(text)}
        components={CHAT_MARKDOWN_OVERRIDES}
      />
    </div>
  );
}
