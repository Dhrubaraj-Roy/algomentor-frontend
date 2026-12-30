import React from "react";
import { Edit3, Search, Trash2, Video } from "lucide-react";
import DifficultyBadge from "@/components/DifficultyBadge";
import TopicTag from "@/components/TopicTag";
import Pagination from "@/components/Pagination";
import Spinner from "@/components/Spinner";
import {
  ADMIN_ACTION_BTN_CLASSES,
  ADMIN_FILTER_BAR_CLASSES,
  ADMIN_SEARCH_INPUT_CLASSES,
  ADMIN_TABLE_CARD_CLASSES,
  getDifficultyPillClasses,
} from "./styles";

/**
 * Filterable problem management table for admins.
 */
export default function AdminProblemTable({
  problems,
  filteredProblems,
  pagination,
  onPageChange,
  isLoading,
  searchTerm,
  onSearchChange,
  difficultyFilter,
  onDifficultyChange,
  onSelectProblem,
  onEditProblem,
  onManageVideo,
  onDeleteProblem,
}) {
  return (
    <>
      <div className={ADMIN_FILTER_BAR_CLASSES}>
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none" />
          <input
            type="text"
            aria-label="Search problems"
            placeholder="Search problems..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className={ADMIN_SEARCH_INPUT_CLASSES}
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto justify-end text-xs">
          <span className="text-secondary mr-1">Difficulty:</span>
          <div className="flex items-center bg-panel-subtle p-0.5 rounded-lg border border-border">
            {["all", "easy", "medium", "hard"].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => onDifficultyChange(diff)}
                className={getDifficultyPillClasses(difficultyFilter === diff)}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={ADMIN_TABLE_CARD_CLASSES}>
        {isLoading && problems.length === 0 ? (
          <div className="p-16 text-center text-xs text-secondary flex flex-col items-center gap-2">
            <Spinner size="lg" />
            <span>Loading problems...</span>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="p-12 text-center space-y-2 text-xs text-secondary">
            <p className="font-semibold text-heading">No problems found</p>
            <p>Try modifying your search or create a new problem.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-panel-header text-caption font-medium text-secondary uppercase tracking-wider">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4 w-28">Difficulty</th>
                  <th className="py-3 px-4 hidden md:table-cell">Tags</th>
                  <th className="py-3 px-4 w-56 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProblems.map((prob, index) => (
                  <tr
                    key={prob._id || prob.id || prob.title}
                    className="hover:bg-panel-hover/50 transition-colors"
                  >
                    <td className="py-3 px-4 text-muted font-mono text-caption">{index + 1}</td>
                    <td className="py-3 px-4">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectProblem(prob._id || prob.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            onSelectProblem(prob._id || prob.id);
                          }
                        }}
                        className="font-medium text-sm text-primary hover:text-brand transition-colors cursor-pointer"
                      >
                        {prob.title}
                      </div>
                      <div className="text-caption text-secondary line-clamp-1 max-w-md mt-0.5">
                        {prob.description}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {prob.tags?.map((tag) => (
                          <TopicTag key={tag} tag={tag} size="xs" />
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectProblem(prob._id || prob.id)}
                          className={ADMIN_ACTION_BTN_CLASSES}
                          title="Open Problem"
                        >
                          Solve
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditProblem(prob)}
                          className={`${ADMIN_ACTION_BTN_CLASSES} flex items-center gap-1`}
                          title="Edit Problem"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onManageVideo(prob)}
                          className={`${ADMIN_ACTION_BTN_CLASSES} flex items-center gap-1`}
                          title="Manage Video"
                        >
                          <Video className="w-3 h-3" />
                          <span>Video</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteProblem(prob._id, prob.title)}
                          className="px-2 py-1 rounded bg-panel-subtle hover:bg-hard/10 text-secondary hover:text-hard border border-border-subtle transition-colors cursor-pointer"
                          title="Delete Problem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pagination && onPageChange && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalProblems}
                onPageChange={onPageChange}
              />
            )}
          </div>
        )}
      </div>
    </>
  );
}
