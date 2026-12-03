import { createSlice } from "@reduxjs/toolkit";
import { sessionExpired } from "@/store/auth";
import { logoutUser } from "@/store/auth/actions";
import {
  DEFAULT_PROBLEMS_LIMIT,
  getAllProblems,
  getSolvedProblems,
  createProblem,
  updateProblem,
  deleteProblem,
} from "./actions";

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
