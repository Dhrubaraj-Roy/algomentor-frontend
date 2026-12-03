import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchAllProblemsApi,
  fetchSolvedProblemsApi,
  createProblemApi,
  updateProblemApi,
  deleteProblemApi,
} from "@/services/problems";
import { getApiErrorMessage } from "@/helpers/errorHandlers";

export const DEFAULT_PROBLEMS_LIMIT = 20;

const isAbortError = (err, signal) =>
  signal?.aborted || err?.name === "CanceledError" || err?.code === "ERR_CANCELED";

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

      const data = await fetchAllProblemsApi(queryParams, { signal });
      const problems = data.problems || [];

      return {
        problems,
        page: data.page ?? page,
        limit,
        totalPages: data.totalPages ?? 1,
        totalProblems: data.totalProblems ?? problems.length,
      };
    } catch (err) {
      if (isAbortError(err, signal)) {
        return rejectWithValue("Request aborted");
      }
      return rejectWithValue(getApiErrorMessage(err, "Failed to fetch problems"));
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
      const data = await fetchSolvedProblemsApi({ signal });
      return data.solvedProblems || [];
    } catch (err) {
      if (isAbortError(err, signal) || err.response?.status === 401) {
        return [];
      }
      return rejectWithValue(getApiErrorMessage(err, "Failed to fetch solved problems"));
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
      const data = await deleteProblemApi(problemId);
      return { id: problemId, message: data.message };
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Failed to delete problem"));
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
      const data = await createProblemApi(problemData);
      return data.problem;
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Failed to create problem"));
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
      const data = await updateProblemApi(id, problemData);
      return data.problem;
    } catch (err) {
      return rejectWithValue(getApiErrorMessage(err, "Failed to update problem"));
    }
  }
);
