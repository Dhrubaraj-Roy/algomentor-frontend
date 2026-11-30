import React from "react";
import { Edit3, Search, Trash2, Video } from "lucide-react";
import DifficultyBadge from "../DifficultyBadge";
import { Pagination, Spinner } from "../ui";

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
      {/* Search & Filter Bar */}
      <div className="bg-panel p-3.5 rounded-xl border border-border flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none" />
          <input
            type="text"
            aria-label="Search problems"
            placeholder="Search problems..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-8 pl-8 pr-3 text-xs bg-panel-subtle border border-border rounded-md text-heading placeholder:text-muted focus:outline-none focus:border-brand transition-colors"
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
                className={`px-2.5 py-1 rounded text-xs capitalize transition-colors cursor-pointer ${
                  difficultyFilter === diff
                    ? "bg-panel-elevated text-heading font-medium"
                    : "text-secondary hover:text-heading"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Problems Table */}
      <div className="bg-panel rounded-xl border border-border overflow-hidden shadow-xs">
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
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-2xs bg-panel-subtle border border-border text-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onSelectProblem(prob._id || prob.id)}
                          className="px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border-subtle transition-colors cursor-pointer"
                          title="Open Problem"
                        >
                          Solve
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditProblem(prob)}
                          className="px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border-subtle transition-colors flex items-center gap-1 cursor-pointer"
                          title="Edit Problem"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onManageVideo(prob)}
                          className="px-2.5 py-1 rounded bg-panel-subtle hover:bg-panel-hover text-primary hover:text-heading border border-border-subtle transition-colors flex items-center gap-1 cursor-pointer"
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
