import { api } from "@/services/client";

/**
 * Send message to chat endpoint (POST /chat)
 */
export const sendChatMessageApi = async (
  {
    message,
    history = [],
    problemId = null,
    problemTitle = null,
    problemDescription = null,
    currentCode = null,
    language = null,
  },
  options = {}
) => {
  const response = await api.post(
    "/chat",
    {
      message,
      history,
      problemId,
      problemTitle,
      problemDescription,
      currentCode,
      language,
    },
    options
  );
  return response.data;
};
