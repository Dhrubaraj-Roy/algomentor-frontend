import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../lib/api";
import { logoutUser, sessionExpired } from "./authSlice";

export const DEFAULT_PROBLEMS_LIMIT = 20;

/**
 * 1. Fetch All Problems Thunk (GET /problem/all)
 * Accepts optional query params: { difficulty, tag, page, limit }
 * Supports request cancellation via AbortSignal
 */
export const getAllProblems = createAsyncThunk(
  "problems/getAllProblems",
  async (params = {}, { rejectWithValue, signal }) => {
    try {
      const page = params.page ?? 1;
      const limit = params.limit ?? DEFAULT_PROBLEMS_LIMIT;
      const queryParams = { page, limit };

      if (params.difficulty && params.difficulty !== "all") {
        queryParams.difficulty = params.difficulty;
      }
      if (params.tag && params.tag !== "all") {
        queryParams.tag = params.tag;
      }

      const response = await api.get("/problem/all", {
        params: queryParams,
        signal,
      });

      const problems = response.data.problems || [];
      return {
        problems,
        page: response.data.page ?? page,
        limit,
        totalPages: response.data.totalPages ?? 1,
        totalProblems: response.data.totalProblems ?? problems.length,
      };
    } catch (err) {
      if (signal.aborted || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        return rejectWithValue("Request aborted");
      }
      const message =
        err.userMessage || err.response?.data?.message || err.message || "Failed to fetch problems";
      return rejectWithValue(message);
    }
  }
);

/**
 * 2. Fetch Solved Problems Thunk (GET /problem/solved)
 * Requires authenticated user session (HTTP-only cookie)
 * Supports request cancellation via AbortSignal
 */
export const getSolvedProblems = createAsyncThunk(
  "problems/getSolvedProblems",
  async (_, { rejectWithValue, signal }) => {
    try {
      const response = await api.get("/problem/solved", { signal });
      return response.data.solvedProblems || [];
    } catch (err) {
      if (signal.aborted || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        return [];
      }
      if (err.response?.status === 401) {
        return [];
      }
      const message =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        "Failed to fetch solved problems";
      return rejectWithValue(message);
    }
  }
);

/**
 * 3. Delete Problem Thunk (DELETE /problem/delete/:id)
 * Admin only
 */
export const deleteProblem = createAsyncThunk(
  "problems/deleteProblem",
  async (problemId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/problem/delete/${problemId}`);
      return { id: problemId, message: response.data.message };
    } catch (err) {
      const message =
        err.userMessage || err.response?.data?.message || err.message || "Failed to delete problem";
      return rejectWithValue(message);
    }
  }
);

/**
 * 4. Create Problem Thunk (POST /problem/create)
 * Admin only
 */
export const createProblem = createAsyncThunk(
  "problems/createProblem",
  async (problemData, { rejectWithValue }) => {
    try {
      const response = await api.post("/problem/create", problemData);
      return response.data.problem;
    } catch (err) {
      const message =
        err.userMessage ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to create problem";
      return rejectWithValue(message);
    }
  }
);

/**
 * 5. Update Problem Thunk (PUT /problem/update/:id)
 * Admin only
 */
export const updateProblem = createAsyncThunk(
  "problems/updateProblem",
  async ({ id, problemData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/problem/update/${id}`, problemData);
      return response.data.problem;
    } catch (err) {
      const message =
        err.userMessage ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to update problem";
      return rejectWithValue(message);
    }
  }
);

const initialState = {
  problems: [],
  solvedProblems: [],
  availableTags: [],
  pagination: {
    page: 1,
    limit: DEFAULT_PROBLEMS_LIMIT,
    totalPages: 1,
    totalProblems: 0,
  },
  isLoading: false,
  error: null,
  filters: {
    status: "all", // "all" | "solved"
    difficulty: "all", // "all" | "easy" | "medium" | "hard"
    tag: "all", // "all" | string
    search: "",
  },
};

const clearUserProblemsState = (state) => {
  state.solvedProblems = [];
  state.filters.status = "all";
};

const problemSlice = createSlice({
  name: "problems",
  initialState,
  reducers: {
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },
    setDifficultyFilter: (state, action) => {
      state.filters.difficulty = action.payload;
      state.pagination.page = 1;
    },
    setTagFilter: (state, action) => {
      state.filters.tag = action.payload;
      state.pagination.page = 1;
    },
    setSearchQuery: (state, action) => {
      state.filters.search = action.payload;
    },
    setPage: (state, action) => {
      state.pagination.page = Math.max(1, action.payload);
    },
    resetFilters: (state) => {
      state.filters = {
        status: "all",
        difficulty: "all",
        tag: "all",
        search: "",
      };
      state.pagination.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllProblems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllProblems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.problems = action.payload.problems;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
          totalProblems: action.payload.totalProblems,
        };
        const tagSet = new Set(state.availableTags);
        action.payload.problems.forEach((prob) => {
          if (Array.isArray(prob.tags)) {
            prob.tags.forEach((t) => tagSet.add(t.toLowerCase().trim()));
          }
        });
        state.availableTags = Array.from(tagSet).sort();
        state.error = null;
      })
      .addCase(getAllProblems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(getSolvedProblems.fulfilled, (state, action) => {
        state.solvedProblems = action.payload;
      })
      .addCase(getSolvedProblems.rejected, (state) => {
        state.solvedProblems = [];
      })

      .addCase(deleteProblem.fulfilled, (state, action) => {
        state.problems = state.problems.filter((p) => p._id !== action.payload.id);
        state.pagination.totalProblems = Math.max(0, state.pagination.totalProblems - 1);
      })

      .addCase(createProblem.fulfilled, (state, action) => {
        if (action.payload) {
          state.problems.unshift(action.payload);
          state.pagination.totalProblems += 1;
        }
      })

      .addCase(updateProblem.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.problems.findIndex((p) => p._id === action.payload._id);
          if (index !== -1) {
            state.problems[index] = action.payload;
          }
        }
      })

      .addCase(logoutUser.fulfilled, clearUserProblemsState)
      .addCase(logoutUser.rejected, clearUserProblemsState)
      .addCase(sessionExpired, clearUserProblemsState);
  },
});

export const {
  setStatusFilter,
  setDifficultyFilter,
  setTagFilter,
  setSearchQuery,
  setPage,
  resetFilters,
} = problemSlice.actions;

export default problemSlice.reducer;
