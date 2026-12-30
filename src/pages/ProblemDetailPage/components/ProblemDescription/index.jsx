import React from "react";
import DifficultyBadge from "@/components/DifficultyBadge";
import TopicTag from "@/components/TopicTag";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { EXAMPLE_CARD_CLASSES, PROBLEM_HEADER_CLASSES, PROBLEM_TITLE_CLASSES } from "./styles";

/**
 * Renders the problem statement, metadata tags, and visible example test cases.
 */
export default function ProblemDescription({ problem }) {
  return (
    <div className="space-y-5">
      <div className={PROBLEM_HEADER_CLASSES}>
        <h1 className={PROBLEM_TITLE_CLASSES}>{problem.title}</h1>

        <div className="flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={problem.difficulty} />

          {Array.isArray(problem.tags) &&
            problem.tags.map((tag) => <TopicTag key={tag} tag={tag} />)}
        </div>
      </div>

      <div className="text-primary text-xs sm:text-sm leading-relaxed">
        <MarkdownRenderer content={problem.description} />
      </div>

      {Array.isArray(problem.visibleTestCases) && problem.visibleTestCases.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-border">
          <h3 className="font-semibold text-xs text-primary uppercase tracking-wider">Examples</h3>

          {problem.visibleTestCases.map((tc, idx) => (
            <div key={tc._id || `${tc.input}-${tc.output}`} className={EXAMPLE_CARD_CLASSES}>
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
