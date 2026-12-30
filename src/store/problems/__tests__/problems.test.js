import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import problemReducer, {
  setStatusFilter,
  setDifficultyFilter,
  setTagFilter,
  setSearchQuery,
  setPage,
  resetFilters,
} from "@/store/problems";
import {
  getAllProblems,
  getSolvedProblems,
  createProblem,
  updateProblem,
  deleteProblem,
} from "@/store/problems/actions";
import { api } from "@/services/client";

vi.mock("@/services/client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: { problems: problemReducer },
  });

describe("problems store", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates filters, manages pagination page, and resets page on filter change", () => {
    const store = createTestStore();

    store.dispatch(setPage(3));
    expect(store.getState().problems.pagination.page).toBe(3);

    store.dispatch(setStatusFilter("solved"));
    store.dispatch(setDifficultyFilter("medium"));
    expect(store.getState().problems.pagination.page).toBe(1);

    store.dispatch(setPage(2));
    store.dispatch(setTagFilter("graph"));
    expect(store.getState().problems.pagination.page).toBe(1);

    store.dispatch(setSearchQuery("dijkstra"));
    expect(store.getState().problems.filters).toEqual({
      status: "solved",
      difficulty: "medium",
      tag: "graph",
      search: "dijkstra",
    });

    store.dispatch(setPage(4));
    store.dispatch(resetFilters());
    expect(store.getState().problems.filters).toEqual({
      status: "all",
      difficulty: "all",
      tag: "all",
      search: "",
    });
    expect(store.getState().problems.pagination.page).toBe(1);
  });

  it("fetches paginated problems via getAllProblems and handles errors", async () => {
    const sample = [{ _id: "p1", title: "Two Sum", difficulty: "easy", tags: ["Array"] }];
    api.get.mockResolvedValueOnce({
      data: { problems: sample, page: 2, totalPages: 6, totalProblems: 115 },
    });

    const store = createTestStore();
    await store.dispatch(getAllProblems({ page: 2, limit: 20 }));

    expect(api.get).toHaveBeenCalledWith(
      "/problem/all",
      expect.objectContaining({ params: { page: 2, limit: 20 } })
    );
    expect(store.getState().problems.problems).toEqual(sample);
    expect(store.getState().problems.pagination).toEqual({
      page: 2,
      limit: 20,
      totalPages: 6,
      totalProblems: 115,
    });
    expect(store.getState().problems.availableTags).toEqual(["array"]);
    expect(store.getState().problems.isLoading).toBe(false);
    expect(store.getState().problems.error).toBeNull();

    api.get.mockRejectedValueOnce({ userMessage: "Service unavailable" });
    await store.dispatch(getAllProblems());
    expect(store.getState().problems.error).toBe("Service unavailable");
  });

  it("treats 401 on getSolvedProblems as an empty list without error", async () => {
    api.get.mockRejectedValueOnce({ response: { status: 401 } });

    const store = createTestStore();
    await store.dispatch(getSolvedProblems());

    expect(store.getState().problems.solvedProblems).toEqual([]);
    expect(store.getState().problems.error).toBeNull();
  });

  it("creates, updates, and deletes problems in store state", async () => {
    const p1 = { _id: "p1", title: "Two Sum", difficulty: "easy" };
    const p2 = { _id: "p2", title: "LRU Cache", difficulty: "medium" };
    api.get.mockResolvedValueOnce({ data: { problems: [p1], totalProblems: 1 } });

    const store = createTestStore();
    await store.dispatch(getAllProblems());

    api.post.mockResolvedValueOnce({ data: { problem: p2 } });
    await store.dispatch(createProblem({ title: "LRU Cache" }));
    expect(store.getState().problems.problems.map((p) => p._id)).toEqual(["p2", "p1"]);

    const updatedP2 = { ...p2, difficulty: "hard" };
    api.put.mockResolvedValueOnce({ data: { problem: updatedP2 } });
    await store.dispatch(updateProblem({ id: "p2", problemData: { difficulty: "hard" } }));
    expect(store.getState().problems.problems[0].difficulty).toBe("hard");

    api.delete.mockResolvedValueOnce({ data: { message: "Deleted" } });
    await store.dispatch(deleteProblem("p1"));
    expect(store.getState().problems.problems.map((p) => p._id)).toEqual(["p2"]);
  });
});
