import { api, API_BASE_URL, notifyUnauthorized } from "@/services/client";

/**
 * Streams a DSA Tutor response over Server-Sent Events (POST /chat) using native fetch
 * so it bypasses Axios cold-start retries and propagates AbortSignal directly.
 */
export const streamChatMessageApi = async (
  { message, problemId = null, currentCode = null, language = null, executionContext = null },
  { signal, onMeta, onDelta, onDone } = {}
) => {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      message,
      problemId,
      currentCode,
      language,
      executionContext,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    let errorData = null;
    try {
      errorData = await response.json();
    } catch (_) {}

    const err = new Error(errorData?.message || `Chat request failed (${response.status})`);
    err.status = response.status;
    err.response = { status: response.status, data: errorData };
    err.userMessage = errorData?.message || err.message;

    if (response.status === 401) {
      notifyUnauthorized(err);
    }
    throw err;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/event-stream") || !response.body) {
    const data = await response.json();
    if (data?.reply && onDelta) {
      onDelta(data.reply);
    }
    if (onDone) {
      onDone(data);
    }
    return data;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let donePayload = null;
  let accumulatedReply = "";

  const processEventBlock = (block) => {
    const lines = block.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(":") || !trimmed.startsWith("data:")) {
        continue;
      }
      const rawData = trimmed.slice(5).trim();
      if (!rawData || rawData === "[DONE]") continue;

      let evt;
      try {
        evt = JSON.parse(rawData);
      } catch (_) {
        continue;
      }

      if (evt.type === "meta") {
        onMeta?.(evt);
      } else if (evt.type === "delta" && typeof evt.delta === "string") {
        accumulatedReply += evt.delta;
        onDelta?.(evt.delta);
      } else if (evt.type === "error") {
        const streamErr = new Error(evt.message || "AI tutoring stream failed.");
        streamErr.status = evt.status || 500;
        streamErr.response = { status: streamErr.status, data: evt };
        streamErr.userMessage = evt.message || streamErr.message;
        throw streamErr;
      } else if (evt.type === "done") {
        donePayload = evt;
        onDone?.(evt);
      }
    }
  };

  let streamAbortedEarly = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        processEventBlock(block);
      }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      processEventBlock(buffer);
    }
  } catch (err) {
    streamAbortedEarly = true;
    throw err;
  } finally {
    if (streamAbortedEarly) {
      await reader.cancel().catch(() => {});
    }
    reader.releaseLock();
  }

  return (
    donePayload || {
      reply: accumulatedReply,
      status: "success",
    }
  );
};

/**
 * Loads server-persisted conversation history for the current user and problem/global channel.
 */
export const fetchChatHistoryApi = async (problemId = null, options = {}) => {
  const params = problemId ? { problemId } : {};
  const response = await api.get("/chat/history", {
    ...options,
    params,
  });
  return response.data;
};

/**
 * Clears server-persisted conversation history for the current user and problem/global channel.
 */
export const clearChatHistoryApi = async (problemId = null, options = {}) => {
  const params = problemId ? { problemId } : {};
  const response = await api.delete("/chat/history", {
    ...options,
    params,
  });
  return response.data;
};
