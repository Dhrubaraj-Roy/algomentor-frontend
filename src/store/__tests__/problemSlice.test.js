import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import problemReducer, {
  setStatusFilter,
  setDifficultyFilter,
  setTagFilter,
  setSearchQuery,
  resetFilters,
  getAllProblems,
  getSolvedProblems,
  createProblem,
  updateProblem,
  deleteProblem,
} from "../problemSlice";
import { api } from "../../lib/api";

vi.mock("../../lib/api", () => ({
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

describe("problemSlice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates and resets filter state", () => {
    const store = createTestStore();

    store.dispatch(setStatusFilter("solved"));
    store.dispatch(setDifficultyFilter("medium"));
    store.dispatch(setTagFilter("graph"));
    store.dispatch(setSearchQuery("dijkstra"));

    expect(store.getState().problems.filters).toEqual({
      status: "solved",
      difficulty: "medium",
      tag: "graph",
      search: "dijkstra",
    });

    store.dispatch(resetFilters());
    expect(store.getState().problems.filters).toEqual({
      status: "all",
      difficulty: "all",
      tag: "all",
      search: "",
    });
  });

  it("fetches problems via getAllProblems and handles errors", async () => {
    const sample = [{ _id: "p1", title: "Two Sum", difficulty: "easy", tags: ["array"] }];
    api.get.mockResolvedValueOnce({ data: { problems: sample } });

    const store = createTestStore();
    await store.dispatch(getAllProblems());

    expect(store.getState().problems.problems).toEqual(sample);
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
    api.get.mockResolvedValueOnce({ data: { problems: [p1] } });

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
