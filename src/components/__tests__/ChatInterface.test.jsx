import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "@/store/chat";
import ChatInterface from "@/components/ChatInterface";
import * as chatService from "@/services/chat";

vi.mock("@/services/chat", () => ({
  streamChatMessageApi: vi.fn(),
  fetchChatHistoryApi: vi.fn().mockResolvedValue({ messages: [] }),
  clearChatHistoryApi: vi.fn().mockResolvedValue({ status: "success" }),
}));

function renderWithStore(ui, preloadedState = undefined) {
  const store = configureStore({
    reducer: {
      chat: chatReducer,
      auth: (state = { isAuthenticated: true, user: { firstName: "Dev" } }) => state,
    },
    ...(preloadedState ? { preloadedState } : {}),
  });
  return { store, ...render(<Provider store={store}>{ui}</Provider>) };
}

describe("ChatInterface execution context, server sync & cancellation", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    chatService.fetchChatHistoryApi.mockResolvedValue({ messages: [] });
    chatService.clearChatHistoryApi.mockResolvedValue({ status: "success" });
  });

  it("clears stale cached Redux/localStorage history when GET /chat/history returns empty array", async () => {
    const pid = "507f1f77bcf86cd799439011";
    chatService.fetchChatHistoryApi.mockResolvedValueOnce({ messages: [] });

    renderWithStore(<ChatInterface problem={{ _id: pid, title: "Two Sum" }} />, {
      chat: {
        conversations: {
          [pid]: [
            {
              id: "stale-1",
              role: "user",
              text: "Stale question from other session",
              timestamp: "10:00",
            },
          ],
        },
      },
      auth: { isAuthenticated: true, user: { firstName: "Dev" } },
    });

    await waitFor(() => {
      expect(chatService.fetchChatHistoryApi).toHaveBeenCalledWith(pid, expect.any(Object));
    });

    await waitFor(() => {
      expect(screen.queryByText("Stale question from other session")).not.toBeInTheDocument();
    });
  });

  it("forwards runResult failing cases in executionContext and aborts stream on Clear", async () => {
    let capturedSignal = null;
    let triggerLateDelta = null;

    chatService.streamChatMessageApi.mockImplementation((_payload, { signal, onDelta }) => {
      capturedSignal = signal;
      triggerLateDelta = () => onDelta("Stale response after reset");
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
    });

    renderWithStore(
      <ChatInterface
        problem={{ _id: "507f1f77bcf86cd799439011", title: "Two Sum" }}
        currentCode="def twoSum(): return []"
        language="python"
        runResult={{
          status: "Wrong Answer",
          testCasesPassed: 0,
          totalTestCases: 1,
          results: [
            {
              testCase: 1,
              passed: false,
              status: "Wrong Answer",
              input: "[2,7]\n9",
              expectedOutput: "[0,1]",
              actualOutput: "[]",
            },
          ],
        }}
      />
    );

    const input = screen.getByPlaceholderText("Ask anything about the algorithm or code...");
    fireEvent.change(input, { target: { value: "Can you review my code?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    await waitFor(() => {
      expect(chatService.streamChatMessageApi).toHaveBeenCalledTimes(1);
    });

    const payload = chatService.streamChatMessageApi.mock.calls[0][0];
    expect(payload.executionContext).toMatchObject({
      type: "run",
      status: "Wrong Answer",
      failedCases: [
        expect.objectContaining({
          testCase: 1,
          actualOutput: "[]",
          expectedOutput: "[0,1]",
        }),
      ],
    });

    // Click Clear while request is still in flight
    fireEvent.click(screen.getByTitle("Clear Chat"));
    expect(capturedSignal.aborted).toBe(true);
    expect(chatService.clearChatHistoryApi).toHaveBeenCalledWith("507f1f77bcf86cd799439011");

    // Attempt to emit a late delta after Clear; must not appear in reset chat
    triggerLateDelta();
    expect(screen.queryByText("Stale response after reset")).not.toBeInTheDocument();
  });

  it("uses auto scroll during streaming and skips scroll when user scrolled up", async () => {
    const scrollIntoViewSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewSpy;

    let emitDelta = null;
    let finishStream = null;
    chatService.streamChatMessageApi.mockImplementation((_payload, { onDelta }) => {
      emitDelta = onDelta;
      return new Promise((resolve) => {
        finishStream = () => resolve({ reply: "Done", finishReason: "stop", truncated: false });
      });
    });

    const { container } = renderWithStore(
      <ChatInterface problem={{ _id: "507f1f77bcf86cd799439011", title: "Two Sum" }} />
    );

    const scroller = container.querySelector(".overflow-y-auto");
    Object.defineProperty(scroller, "scrollHeight", { value: 1000, configurable: true });
    Object.defineProperty(scroller, "clientHeight", { value: 400, configurable: true });
    Object.defineProperty(scroller, "scrollTop", {
      value: 600,
      writable: true,
      configurable: true,
    });

    const input = screen.getByPlaceholderText("Ask anything about the algorithm or code...");
    fireEvent.change(input, { target: { value: "Stream hint" } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    await waitFor(() => {
      expect(chatService.streamChatMessageApi).toHaveBeenCalledTimes(1);
    });

    scrollIntoViewSpy.mockClear();
    emitDelta("chunk 1");

    await waitFor(() => {
      expect(scrollIntoViewSpy).toHaveBeenCalledWith({ behavior: "auto" });
    });

    // Simulate user scrolling up away from the bottom
    scroller.scrollTop = 100;
    fireEvent.scroll(scroller);
    scrollIntoViewSpy.mockClear();

    emitDelta(" chunk 2");
    await waitFor(() => {
      expect(screen.getByText("chunk 1 chunk 2")).toBeInTheDocument();
    });
    expect(scrollIntoViewSpy).not.toHaveBeenCalled();

    finishStream();
  });
});
