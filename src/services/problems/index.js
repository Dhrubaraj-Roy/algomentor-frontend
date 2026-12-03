import { api } from "@/services/client";

export const fetchAllProblemsApi = async (params = {}, options = {}) => {
  const response = await api.get("/problem/all", { params, ...options });
  return response.data;
};

export const fetchSolvedProblemsApi = async (options = {}) => {
  const response = await api.get("/problem/solved", options);
  return response.data;
};

/**
 * Fetch a single problem by ID (GET /problem/get/:id)
 * Supports AbortSignal in options (e.g. { signal })
 */
export const fetchProblemById = async (id, options = {}) => {
  const response = await api.get(`/problem/get/${id}`, options);
  return response.data?.problem || response.data;
};

export const createProblemApi = async (problemData, options = {}) => {
  const response = await api.post("/problem/create", problemData, options);
  return response.data;
};

export const updateProblemApi = async (id, problemData, options = {}) => {
  const response = await api.put(`/problem/update/${id}`, problemData, options);
  return response.data;
};

export const deleteProblemApi = async (problemId, options = {}) => {
  const response = await api.delete(`/problem/delete/${problemId}`, options);
  return response.data;
};
