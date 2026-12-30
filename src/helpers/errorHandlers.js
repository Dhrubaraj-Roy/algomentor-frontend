/**
 * Extracts a normalized user-facing error message from an Axios/API error object.
 */
export const getApiErrorMessage = (err, fallback = "An unexpected error occurred.") =>
  err?.userMessage ||
  err?.response?.data?.message ||
  err?.response?.data?.error ||
  err?.message ||
  fallback;
