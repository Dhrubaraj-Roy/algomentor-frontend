import React from "react";
import { History } from "lucide-react";
import Spinner from "@/components/Spinner";
import { SUBMISSIONS_EMPTY_CARD_CLASSES, SUBMISSIONS_TABLE_WRAPPER_CLASSES } from "./styles";

/**
 * Displays authenticated user submission history for the active problem.
 */
export default function SubmissionHistory({
  isAuthenticated,
  isLoadingSubmissions,
  submissionsList,
}) {
  return (
    <div className="space-y-4">
      <div className="border-b border-border pb-3">
        <h2 className="text-base font-bold text-heading flex items-center gap-2">
          <History className="w-4 h-4 text-brand" />
          Submission History
        </h2>
        <p className="text-xs text-secondary">Past evaluations and runtime records.</p>
      </div>

      {!isAuthenticated ? (
        <div className="p-6 bg-panel-subtle rounded-lg text-center border border-border text-xs text-secondary">
          Sign in to track and view your submission history.
        </div>
      ) : isLoadingSubmissions ? (
        <div className="p-8 text-center text-xs text-secondary flex flex-col items-center gap-2">
          <Spinner size="md" />
          <span>Loading submissions...</span>
        </div>
      ) : submissionsList.length === 0 ? (
        <div className={SUBMISSIONS_EMPTY_CARD_CLASSES}>
          <p>No submissions recorded yet.</p>
          <p className="text-caption text-muted">
            Write your solution and click Submit to benchmark against test cases.
          </p>
        </div>
      ) : (
        <div className={SUBMISSIONS_TABLE_WRAPPER_CLASSES}>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-panel-subtle border-b border-border text-caption text-secondary">
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Language</th>
                <th className="py-2.5 px-3">Runtime</th>
                <th className="py-2.5 px-3">Memory</th>
                <th className="py-2.5 px-3 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {submissionsList.map((sub) => {
                const isAcc = sub.status === "Accepted";
                return (
                  <tr
                    key={sub._id || `${sub.createdAt}-${sub.language}-${sub.status}`}
                    className="hover:bg-panel-hover/50"
                  >
                    <td className="py-2.5 px-3">
                      <span className={`font-semibold ${isAcc ? "text-easy" : "text-hard"}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 uppercase text-caption text-primary">
                      {sub.language}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-caption text-primary">
                      {sub.time || "--"}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-caption text-primary">
                      {sub.memory || "--"}
                    </td>
                    <td className="py-2.5 px-3 text-right text-caption text-secondary">
                      {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : "Recently"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
