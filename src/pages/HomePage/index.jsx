import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Circle, Search, Filter, RotateCcw, ChevronRight } from "lucide-react";
import {
  setStatusFilter,
  setDifficultyFilter,
  setTagFilter,
  setSearchQuery,
  setPage,
  resetFilters,
} from "@/store/problems";
import { getAllProblems, getSolvedProblems } from "@/store/problems/actions";
import DifficultyBadge from "@/components/DifficultyBadge";
import TopicTag from "@/components/TopicTag";
import Pagination from "@/components/Pagination";
import Spinner from "@/components/Spinner";
import { FIELD_FOCUS_CLASSES } from "@/themes/sharedStyles";
import {
  getStatusTabClasses,
  HOME_FILTER_BAR_CLASSES,
  HOME_FILTER_SELECT_CLASSES,
  HOME_HERO_CARD_CLASSES,
  HOME_PAGE_CONTAINER_CLASSES,
  HOME_TABLE_CARD_CLASSES,
} from "./styles";

export default function HomePage() {
  const navigate = useNavigate();
  const handleSelectProblem = (id) => navigate(`/problem/${id}`);

  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const {
    problems,
    solvedProblems,
    availableTags: storedTags,
    pagination,
    isLoading,
    filters,
  } = useSelector((state) => state.problems);

  useEffect(() => {
    const allProblemsPromise = dispatch(
      getAllProblems({
        page: pagination.page,
        limit: pagination.limit,
        difficulty: filters.difficulty,
        tag: filters.tag,
      })
    );

    return () => {
      allProblemsPromise.abort();
    };
  }, [dispatch, pagination.page, pagination.limit, filters.difficulty, filters.tag]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const solvedPromise = dispatch(getSolvedProblems());
    return () => {
      solvedPromise.abort();
    };
  }, [dispatch, isAuthenticated]);

  const solvedIdSet = useMemo(() => {
    return new Set(solvedProblems.map((p) => (typeof p === "string" ? p : p._id || p.id || "")));
  }, [solvedProblems]);

  const availableTags = useMemo(() => {
    if (Array.isArray(storedTags) && storedTags.length > 0) {
      return storedTags;
    }
    const tagSet = new Set();
    problems.forEach((prob) => {
      if (Array.isArray(prob.tags)) {
        prob.tags.forEach((t) => tagSet.add(t.toLowerCase().trim()));
      }
    });
    return Array.from(tagSet).sort();
  }, [problems, storedTags]);

  const filteredProblems = useMemo(() => {
    return problems.filter((prob) => {
      const isSolved = solvedIdSet.has(prob._id);

      if (filters.status === "solved" && !isSolved) {
        return false;
      }

      if (
        filters.difficulty !== "all" &&
        prob.difficulty?.toLowerCase() !== filters.difficulty.toLowerCase()
      ) {
        return false;
      }

      if (filters.tag !== "all") {
        const hasTag = prob.tags?.some(
          (t) => t.toLowerCase().trim() === filters.tag.toLowerCase().trim()
        );
        if (!hasTag) return false;
      }

      if (filters.search.trim()) {
        const query = filters.search.toLowerCase().trim();
        const matchesTitle = prob.title?.toLowerCase().includes(query);
        const matchesTag = prob.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesTag) return false;
      }

      return true;
    });
  }, [problems, solvedIdSet, filters]);

  const totalProblemsCount = pagination.totalProblems || problems.length;
  const solvedCount = solvedIdSet.size;
  const solvedPercentage =
    totalProblemsCount > 0 ? Math.round((solvedCount / totalProblemsCount) * 100) : 0;

  const easyTotal = problems.filter((p) => p.difficulty?.toLowerCase() === "easy").length;
  const medTotal = problems.filter((p) => p.difficulty?.toLowerCase() === "medium").length;
  const hardTotal = problems.filter((p) => p.difficulty?.toLowerCase() === "hard").length;

  return (
    <div className={HOME_PAGE_CONTAINER_CLASSES}>
      <div className={HOME_HERO_CARD_CLASSES}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-heading">
              Problemset
            </h1>
            <span className="px-2 py-0.5 rounded-full text-caption font-mono bg-panel-subtle border border-border text-secondary">
              {totalProblemsCount} challenges
            </span>
          </div>
          <p className="text-xs text-secondary max-w-xl">
            Browse and solve curated data structures and algorithm challenges in an obsidian
            workspace.
          </p>
        </div>

        {isAuthenticated ? (
          <div className="bg-panel-subtle border border-border rounded-xl p-3.5 sm:min-w-[270px] shrink-0 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-secondary font-medium">Solved</span>
              <span className="font-mono font-semibold text-heading">
                <span className="text-brand">{solvedCount}</span> / {totalProblemsCount}
              </span>
            </div>
            <div className="w-full h-1.5 bg-panel-elevated rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-300"
                style={{ width: `${solvedPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-caption text-secondary pt-0.5 font-mono">
              <span>
                Easy <strong className="text-easy">{easyTotal}</strong>
              </span>
              <span>
                Med <strong className="text-medium">{medTotal}</strong>
              </span>
              <span>
                Hard <strong className="text-hard">{hardTotal}</strong>
              </span>
            </div>
          </div>
        ) : (
          <div className="text-xs text-secondary bg-panel-subtle border border-border rounded-xl px-4 py-3 max-w-xs">
            Sign in to track solved problems, benchmark runtime, and chat with the DSA Tutor.
          </div>
        )}
      </div>

      <div className={HOME_FILTER_BAR_CLASSES}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center bg-panel-subtle p-1 rounded-lg border border-border text-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => dispatch(setStatusFilter("all"))}
              className={getStatusTabClasses(filters.status === "all")}
            >
              All Problems
            </button>
            <button
              type="button"
              disabled={!isAuthenticated}
              onClick={() => dispatch(setStatusFilter("solved"))}
              className={`${getStatusTabClasses(filters.status === "solved", "text-easy")} disabled:opacity-40 disabled:cursor-not-allowed`}
              title={!isAuthenticated ? "Log in to view solved problems" : ""}
            >
              Solved ({solvedCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64 min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Filter by title or tag..."
                value={filters.search}
                onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                className={`w-full h-8 pl-8 pr-3 text-xs bg-panel-subtle border border-border rounded-lg text-heading placeholder:text-muted transition-colors ${FIELD_FOCUS_CLASSES}`}
              />
            </div>

            <select
              value={filters.difficulty}
              onChange={(e) => dispatch(setDifficultyFilter(e.target.value))}
              className={HOME_FILTER_SELECT_CLASSES}
              aria-label="Filter by difficulty"
            >
              <option value="all">Difficulty: All</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={filters.tag}
              onChange={(e) => dispatch(setTagFilter(e.target.value))}
              className={`${HOME_FILTER_SELECT_CLASSES} max-w-[155px] truncate`}
              aria-label="Filter by tag"
            >
              <option value="all">Tag: All</option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag.charAt(0).toUpperCase() + tag.slice(1)}
                </option>
              ))}
            </select>

            {(filters.status !== "all" ||
              filters.difficulty !== "all" ||
              filters.tag !== "all" ||
              filters.search !== "") && (
              <button
                type="button"
                onClick={() => dispatch(resetFilters())}
                className="h-8 px-2.5 rounded-lg border border-border text-xs text-secondary hover:text-heading hover:bg-panel-hover flex items-center gap-1 transition-colors cursor-pointer"
                title="Reset filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={HOME_TABLE_CARD_CLASSES}>
        {isLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-xs text-secondary">Loading problems...</p>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-panel-subtle border border-border flex items-center justify-center mx-auto text-muted">
              <Filter className="w-5 h-5" />
            </div>
            <div className="text-sm font-semibold text-heading">No problems found</div>
            <p className="text-xs text-secondary max-w-sm mx-auto">
              No problems match your current search or filters. Try resetting the criteria.
            </p>
            <button
              type="button"
              onClick={() => dispatch(resetFilters())}
              className="mt-2 px-3 py-1.5 rounded-md text-xs bg-panel-subtle border border-border hover:bg-panel-hover text-heading transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-panel-header text-caption font-medium text-secondary uppercase tracking-wider">
                  <th className="py-2.5 px-4 w-14 text-center">Status</th>
                  <th className="py-2.5 px-4">Problem</th>
                  <th className="py-2.5 px-4 w-28">Difficulty</th>
                  <th className="py-2.5 px-4 hidden md:table-cell">Topics</th>
                  <th className="py-2.5 px-4 w-24 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80 text-xs">
                {filteredProblems.map((prob, index) => {
                  const isSolved = solvedIdSet.has(prob._id);
                  const problemNumber = String(index + 1).padStart(2, "0");

                  return (
                    <tr
                      key={prob._id || prob.id || prob.title}
                      className="hover:bg-panel-hover/65 transition-colors group"
                    >
                      <td className="py-3 px-4 text-center">
                        {isSolved ? (
                          <span title="Solved" className="inline-flex text-easy">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        ) : (
                          <span title="Unsolved" className="inline-flex text-muted">
                            <Circle className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            handleSelectProblem && handleSelectProblem(prob._id || prob.id)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              handleSelectProblem && handleSelectProblem(prob._id || prob.id);
                            }
                          }}
                          className="flex items-center gap-2.5 cursor-pointer"
                        >
                          <span className="text-muted font-mono text-caption">{problemNumber}</span>
                          <span className="font-medium text-sm text-primary group-hover:text-heading group-hover:underline decoration-border-subtle underline-offset-4 transition-colors">
                            {prob.title}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </td>

                      <td className="py-3 px-4 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(prob.tags) && prob.tags.length > 0 ? (
                            prob.tags.map((tag) => (
                              <TopicTag
                                key={tag}
                                tag={tag}
                                isActive={filters.tag.toLowerCase() === tag.toLowerCase().trim()}
                                onClick={() => dispatch(setTagFilter(tag.toLowerCase().trim()))}
                              />
                            ))
                          ) : (
                            <span className="text-muted text-xs">--</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectProblem && handleSelectProblem(prob._id || prob.id)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-primary hover:text-heading bg-panel-subtle hover:bg-panel-elevated border border-border-subtle transition-colors cursor-pointer"
                        >
                          <span>Solve</span>
                          <ChevronRight className="w-3 h-3 text-muted group-hover:text-brand transition-colors" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={totalProblemsCount}
              onPageChange={(nextPage) => dispatch(setPage(nextPage))}
            />
          </div>
        )}
      </div>
    </div>
  );
}
