import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { api } from "@/services/client";
import { streamChatMessageApi } from "@/services/chat";

describe("Chat transport & cold-start retry protection", () => {
  let originalAdapter;

  beforeEach(() => {
    originalAdapter = api.defaults.adapter;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
  });

  it("does NOT trigger cold-start retry amplification for /chat on 503/504", async () => {
    const adapterSpy = vi.fn((config) =>
      Promise.reject({
        config,
        response: { status: 503, data: { message: "Upstream unavailable" } },
      })
    );
    api.defaults.adapter = adapterSpy;

    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(api.post("/chat", { message: "Review my code" })).rejects.toMatchObject({
      userMessage: "Upstream unavailable",
    });

    expect(adapterSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("streamChatMessageApi parses SSE deltas without sending client problemTitle/problemDescription", async () => {
    const encoder = new TextEncoder();
    const sseBody = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('data: {"type":"meta","requestId":"req-1"}\n\n'));
        controller.enqueue(encoder.encode('data: {"type":"delta","delta":"Use a hash map "}\n\n'));
        controller.enqueue(
          encoder.encode('data: {"type":"delta","delta":"for $O(N)$ lookup."}\n\n')
        );
        controller.enqueue(
          encoder.encode(
            'data: {"type":"done","reply":"Use a hash map for $O(N)$ lookup.","finishReason":"stop","truncated":false}\n\n'
          )
        );
        controller.close();
      },
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(sseBody, {
        status: 200,
        headers: { "Content-Type": "text/event-stream; charset=utf-8" },
      })
    );

    const deltas = [];
    const result = await streamChatMessageApi(
      {
        message: "Hint please",
        problemId: "507f1f77bcf86cd799439011",
        problemTitle: "Should not be forwarded",
        problemDescription: "Should not be forwarded",
        currentCode: "def solve(): pass",
        language: "python",
        executionContext: { type: "run", status: "Wrong Answer" },
      },
      {
        onDelta: (d) => deltas.push(d),
      }
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, init] = fetchSpy.mock.calls[0];
    const sentBody = JSON.parse(init.body);
    expect(sentBody.problemTitle).toBeUndefined();
    expect(sentBody.problemDescription).toBeUndefined();
    expect(sentBody.problemId).toBe("507f1f77bcf86cd799439011");
    expect(sentBody.executionContext).toEqual({ type: "run", status: "Wrong Answer" });
    expect(deltas.join("")).toBe("Use a hash map for $O(N)$ lookup.");
    expect(result.finishReason).toBe("stop");
  });

  it("streamChatMessageApi cancels reader and surfaces SSE error events cleanly", async () => {
    const encoder = new TextEncoder();
    let cancelCalled = false;
    const sseBody = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"type":"error","status":429,"message":"Rate limited"}\n\n')
        );
      },
      cancel() {
        cancelCalled = true;
      },
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(sseBody, {
        status: 200,
        headers: { "Content-Type": "text/event-stream; charset=utf-8" },
      })
    );

    await expect(streamChatMessageApi({ message: "Hi" })).rejects.toMatchObject({
      status: 429,
      userMessage: "Rate limited",
    });
    expect(cancelCalled).toBe(true);
  });
});
