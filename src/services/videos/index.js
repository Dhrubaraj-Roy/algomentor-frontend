import { api } from "@/services/client";

/**
 * Request a secure Cloudinary digital upload signature from backend (POST /video/create)
 */
export const getVideoUploadSignature = async ({ problemId }, options = {}) => {
  const response = await api.post("/video/create", { problemId }, options);
  return response.data;
};

/**
 * Save uploaded video metadata to backend (POST /video/save)
 */
export const saveVideoMetadataApi = async (
  { problemId, videoUrl, publicId, thumbnailUrl, duration, format, bytes },
  options = {}
) => {
  const response = await api.post(
    "/video/save",
    {
      problemId,
      videoUrl,
      publicId,
      thumbnailUrl,
      duration,
      format,
      bytes,
    },
    options
  );
  return response.data;
};

/**
 * Delete a solution video by videoId or problemId (DELETE /video/delete/:id)
 */
export const deleteVideoApi = async (id, options = {}) => {
  const response = await api.delete(`/video/delete/${id}`, options);
  return response.data;
};

/**
 * Fetch solution video by Problem ID (GET /video/problem/:problemId)
 * Supports AbortSignal in options (e.g. { signal })
 */
export const fetchVideoByProblemId = async (problemId, options = {}) => {
  const response = await api.get(`/video/problem/${problemId}`, options);
  return response.data;
};
