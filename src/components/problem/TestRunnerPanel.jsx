import React from "react";
import { CheckCircle2, Clock, Cpu, XCircle } from "lucide-react";
import { Alert, Spinner } from "../ui";

/**
 * Bottom workbench drawer for inspecting visible test cases and run/submission results.
 */
export default function TestRunnerPanel({
  visibleTestCases,
  consoleTab,
  onTabChange,
  activeTestCaseIndex,
  onSelectTestCase,
  isRunning,
  isSubmitting,
  actionError,
  submissionResult,
  runResult,
}) {
  return (
    <div className="h-60 bg-panel border-t border-border flex flex-col shrink-0">
      {/* Drawer Tabs Bar */}
      <div className="flex items-center justify-between bg-panel-subtle border-b border-border px-3 h-8 shrink-0 text-xs">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTabChange("testcase")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              consoleTab === "testcase"
                ? "bg-panel text-heading font-semibold"
                : "text-secondary hover:text-heading"
            }`}
          >
            Testcase
          </button>
          <button
            type="button"
            onClick={() => onTabChange("result")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
              consoleTab === "result"
                ? "bg-panel text-heading font-semibold"
                : "text-secondary hover:text-heading"
            }`}
          >
            Test Result
          </button>
        </div>

        {(isRunning || isSubmitting) && (
          <div className="flex items-center gap-1.5 text-xs text-brand">
            <Spinner size="xs" />
            <span>{isRunning ? "Running..." : "Evaluating..."}</span>
          </div>
        )}
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-3 text-xs">
        {consoleTab === "testcase" && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5">
              {visibleTestCases?.map((tc, idx) => (
                <button
                  key={tc._id || `${tc.input}-${tc.output}`}
                  type="button"
                  onClick={() => onSelectTestCase(idx)}
                  className={`px-2.5 py-1 rounded text-caption transition-colors cursor-pointer ${
                    activeTestCaseIndex === idx
                      ? "bg-border text-heading font-semibold border border-border-subtle"
                      : "bg-panel-subtle text-secondary hover:bg-panel-hover border border-border"
                  }`}
                >
                  Case {idx + 1}
                </button>
              ))}
            </div>

            {visibleTestCases && visibleTestCases[activeTestCaseIndex] && (
              <div className="space-y-2">
                <div>
                  <span className="text-caption text-secondary block mb-1">Input:</span>
                  <div className="bg-canvas p-2.5 rounded border border-border font-mono text-xs text-primary whitespace-pre">
                    {visibleTestCases[activeTestCaseIndex].input}
                  </div>
                </div>

                <div>
                  <span className="text-caption text-secondary block mb-1">Expected Output:</span>
                  <div className="bg-canvas p-2.5 rounded border border-border font-mono text-xs text-easy whitespace-pre">
                    {visibleTestCases[activeTestCaseIndex].output}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {consoleTab === "result" && (
          <div className="space-y-3">
            {actionError ? (
              <Alert variant="error">
                <span className="whitespace-pre-wrap">{actionError}</span>
              </Alert>
            ) : isRunning || isSubmitting ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-2 text-secondary">
                <Spinner size="md" />
                <p className="text-xs">Evaluating code against test cases...</p>
              </div>
            ) : submissionResult ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-base font-bold ${
                        submissionResult.status === "Accepted"
                          ? "text-easy"
                          : submissionResult.status === "Pending" ||
                              submissionResult.status === "Queued"
                            ? "text-primary"
                            : "text-hard"
                      }`}
                    >
                      {submissionResult.status}
                    </span>
                    {submissionResult.status === "Accepted" ? (
                      <CheckCircle2 className="w-4 h-4 text-easy" />
                    ) : submissionResult.status === "Pending" ||
                      submissionResult.status === "Queued" ? (
                      <Spinner size="sm" />
                    ) : (
                      <XCircle className="w-4 h-4 text-hard" />
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-secondary">
                    {submissionResult.time && (
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-secondary" />
                        {submissionResult.time}
                      </span>
                    )}
                    {submissionResult.memory && (
                      <span className="flex items-center gap-1 font-mono">
                        <Cpu className="w-3 h-3 text-secondary" />
                        {submissionResult.memory}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-primary">
                  Testcases passed:{" "}
                  <strong className="text-heading">
                    {submissionResult.testCasesPassed ?? 0} / {submissionResult.totalTestCases ?? 0}
                  </strong>
                </div>

                {(submissionResult.errorMessage || submissionResult.compileOutput) && (
                  <div className="bg-hard/10 text-hard border border-hard/25 p-2.5 rounded text-xs whitespace-pre-wrap font-mono">
                    {submissionResult.errorMessage || submissionResult.compileOutput}
                  </div>
                )}
              </div>
            ) : runResult ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span
                    className={`text-base font-bold ${
                      runResult.status === "Accepted" ? "text-easy" : "text-hard"
                    }`}
                  >
                    {runResult.status}
                  </span>

                  <div className="flex items-center gap-3 text-xs text-secondary">
                    {runResult.runtime && (
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-secondary" />
                        {runResult.runtime}
                      </span>
                    )}
                    {runResult.memory && (
                      <span className="flex items-center gap-1 font-mono">
                        <Cpu className="w-3 h-3 text-secondary" />
                        {runResult.memory}
                      </span>
                    )}
                  </div>
                </div>

                {Array.isArray(runResult.results) && (
                  <div className="space-y-2">
                    {runResult.results.map((res, rIdx) => (
                      <div
                        key={res._id || `${res.testCase || rIdx}-${res.input}`}
                        className="p-2.5 rounded bg-canvas border border-border space-y-1 font-mono text-xs"
                      >
                        <div className="flex items-center justify-between font-sans">
                          <span className="font-semibold text-primary">
                            Case {res.testCase || rIdx + 1}
                          </span>
                          <span
                            className={`font-semibold ${res.passed ? "text-easy" : "text-hard"}`}
                          >
                            {res.passed ? "Passed" : res.status || "Failed"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Input: </span>
                          {res.input}
                        </div>
                        <div>
                          <span className="text-muted">Output: </span>
                          <span className={res.passed ? "text-easy" : "text-hard"}>
                            {res.actualOutput || "(No output)"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted">Expected: </span>
                          {res.expectedOutput}
                        </div>
                        {res.error && (
                          <div className="text-hard text-caption whitespace-pre-wrap mt-1">
                            {res.error}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted text-xs">
                Click <strong>Run</strong> to test example cases or <strong>Submit</strong> to
                evaluate all test cases.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
