import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Send,
  Bot,
  RotateCcw,
  Lightbulb,
  Lock,
  Copy,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { clearChatHistoryApi, fetchChatHistoryApi, streamChatMessageApi } from "@/services/chat";
import {
  addChatMessage,
  appendChatMessageDelta,
  clearChatConversation,
  finalizeChatMessage,
  removeChatMessage,
  setChatMessages,
} from "@/store/chat/actions";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import FormattedMessage from "@/components/FormattedMessage";
import {
  CHAT_BUBBLE_CLASSES,
  CHAT_COMPOSER_WRAPPER_CLASSES,
  CHAT_CONTAINER_CLASSES,
  CHAT_HEADER_CLASSES,
  CHAT_STATUS_BADGE_CLASSES,
} from "./styles";

let fallbackIdCounter = 0;
const generateMessageId = (prefix) => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  fallbackIdCounter += 1;
  return `${prefix}-${Date.now()}-${fallbackIdCounter}`;
};

const createTimedMessage = (prefix, role, text, extra = {}) => ({
  id: generateMessageId(prefix),
  role,
  text,
  timestamp: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
  ...extra,
});

const buildInitialMessage = ({ isAuthenticated, firstName, problemTitle }) => {
  if (!isAuthenticated) {
    return "Hello! Please sign in to consult with the DSA Tutor on algorithmic concepts and code evaluations.";
  }
  const studentName = firstName || "there";
  if (problemTitle) {
    return `Hi ${studentName}! I'm your DSA Tutor. Working on "${problemTitle}"? Feel free to ask about the optimal algorithm, time/space complexity, or debugging your solution!`;
  }
  return `Hi ${studentName}! I'm your DSA Tutor. Ask me any question about Data Structures, Algorithms, or your code.`;
};

const createWelcomeNotice = (id, text) => ({
  id,
  role: "teacher",
  text,
  timestamp: "Just now",
  isLocalNotice: true,
});

const formatServerTimestamp = (createdAt) => {
  if (!createdAt) return "Earlier";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Earlier";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Normalizes live judge/runner diagnostics from ProblemDetailPage for the AI tutor.
 */
function buildExecutionContext({ actionError, submissionResult, runResult }) {
  if (actionError) {
    return {
      type: "error",
      message: String(actionError).slice(0, 600),
    };
  }

  if (submissionResult) {
    return {
      type: "submission",
      status: submissionResult.status || null,
      testCasesPassed:
        typeof submissionResult.testCasesPassed === "number"
          ? submissionResult.testCasesPassed
          : undefined,
      totalTestCases:
        typeof submissionResult.totalTestCases === "number"
          ? submissionResult.totalTestCases
          : undefined,
      runtime: submissionResult.time || null,
      memory: submissionResult.memory || null,
      errorMessage: submissionResult.errorMessage || null,
      compileOutput: submissionResult.compileOutput || null,
    };
  }

  if (runResult) {
    const failedCases = Array.isArray(runResult.results)
      ? runResult.results
          .filter((r) => !r.passed)
          .slice(0, 3)
          .map((r, idx) => ({
            testCase: r.testCase || idx + 1,
            status: r.status || "Failed",
            input: r.input ?? "",
            expectedOutput: r.expectedOutput ?? "",
            actualOutput: r.actualOutput ?? "",
            error: r.error || null,
          }))
      : [];

    return {
      type: "run",
      status: runResult.status || null,
      testCasesPassed:
        typeof runResult.testCasesPassed === "number" ? runResult.testCasesPassed : undefined,
      totalTestCases:
        typeof runResult.totalTestCases === "number" ? runResult.totalTestCases : undefined,
      runtime: runResult.runtime || null,
      memory: runResult.memory || null,
      failedCases,
    };
  }

  return null;
}

export default function ChatInterface({
  problem = null,
  currentCode = "",
  language = "",
  runResult = null,
  submissionResult = null,
  actionError = null,
  onClose = null,
  onNavigateToLogin = null,
}) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { copiedId: copiedMessageId, copyText } = useCopyFeedback();

  // Channel ID for conversation persistence
  const problemId = problem?._id || problem?.id || null;
  const channelId = problemId || "global";
  const rawChannelMessages = useSelector((state) => state.chat.conversations[channelId]);

  const initialMessage = buildInitialMessage({
    isAuthenticated,
    firstName: user?.firstName,
    problemTitle: problem?.title,
  });

  const executionContext = useMemo(
    () => buildExecutionContext({ actionError, submissionResult, runResult }),
    [actionError, submissionResult, runResult]
  );

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [promptScroll, setPromptScroll] = useState({ canLeft: false, canRight: false });

  const latestChatRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);
  const inputRef = useRef(null);
  const promptsScrollRef = useRef(null);
  const activeAbortRef = useRef(null);
  const hydrateAbortRef = useRef(null);
  const requestEpochRef = useRef(0);

  const syncPromptScroll = useCallback(() => {
    const el = promptsScrollRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 2;
    const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setPromptScroll((prev) =>
      prev.canLeft === canLeft && prev.canRight === canRight ? prev : { canLeft, canRight }
    );
  }, []);

  useEffect(() => {
    syncPromptScroll();
    const el = promptsScrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncPromptScroll);
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncPromptScroll, problemId]);

  const scrollPromptsBy = (delta) => {
    promptsScrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  // Abort any active stream on unmount or when switching problem channels
  useEffect(() => {
    return () => {
      requestEpochRef.current += 1;
      if (activeAbortRef.current) {
        activeAbortRef.current.abort();
        activeAbortRef.current = null;
      }
      setIsTyping(false);
    };
  }, [channelId]);

  // Hydrate authoritative server-side chat history when authenticated (clearing stale localStorage if server is empty)
  useEffect(() => {
    if (!isAuthenticated) return;

    const controller = new AbortController();
    hydrateAbortRef.current = controller;
    const hydrateEpoch = requestEpochRef.current;
    let cancelled = false;

    const hydrateHistory = async () => {
      try {
        const data = await fetchChatHistoryApi(problemId, { signal: controller.signal });
        if (cancelled || controller.signal.aborted || requestEpochRef.current !== hydrateEpoch) {
          return;
        }

        const serverMessages = Array.isArray(data?.messages)
          ? data.messages.map((m) => ({
              id: m.id || generateMessageId("srv"),
              role: m.role === "teacher" || m.role === "assistant" ? "teacher" : "user",
              text: m.text || "",
              model: m.model || null,
              finishReason: m.finishReason || null,
              truncated: Boolean(m.truncated),
              timestamp: formatServerTimestamp(m.createdAt),
            }))
          : [];

        if (serverMessages.length > 0) {
          dispatch(setChatMessages({ channelId, messages: serverMessages }));
        } else {
          dispatch(clearChatConversation({ channelId }));
        }
      } catch (_) {
        // Keep local cached/welcome view if offline or aborted
      } finally {
        if (hydrateAbortRef.current === controller) {
          hydrateAbortRef.current = null;
        }
      }
    };

    hydrateHistory();

    return () => {
      cancelled = true;
      controller.abort();
      if (hydrateAbortRef.current === controller) {
        hydrateAbortRef.current = null;
      }
    };
  }, [channelId, dispatch, isAuthenticated, problemId]);

  const welcomeMessage = useMemo(
    () => createWelcomeNotice(`welcome-${channelId}`, initialMessage),
    [channelId, initialMessage]
  );

  const messages = useMemo(
    () =>
      rawChannelMessages && rawChannelMessages.length > 0 ? rawChannelMessages : [welcomeMessage],
    [rawChannelMessages, welcomeMessage]
  );

  const isStreamingMessage = useMemo(
    () => messages.some((m) => Boolean(m.isStreaming)),
    [messages]
  );

  const handleChatScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom <= 48;
  };

  useEffect(() => {
    if (!shouldAutoScrollRef.current) return;
    latestChatRef.current?.scrollIntoView?.({
      behavior: isStreamingMessage ? "auto" : "smooth",
    });
  }, [messages, isTyping, isStreamingMessage]);

  useEffect(() => {
    if (isAuthenticated) {
      inputRef.current?.focus();
    }
  }, [isAuthenticated]);

  const quickPrompts = problem?.title
    ? [
        "Optimal time complexity?",
        "Can you review my code?",
        "Algorithmic hint",
        "Edge cases to test?",
      ]
    : [
        "Explain Big-O notation",
        "Binary search intuition",
        "Two Pointers pattern",
        "Dynamic programming tips",
      ];

  const handleSendMessage = async (customText = null) => {
    const textToSend = (typeof customText === "string" ? customText : input).trim();
    if (!textToSend || isTyping) return;

    if (!isAuthenticated) {
      const authNotice = createTimedMessage(
        "auth-notice",
        "teacher",
        "Please sign in to your account to chat with the DSA Tutor.",
        { isLocalNotice: true }
      );
      dispatch(addChatMessage({ channelId, message: authNotice }));
      return;
    }

    if (hydrateAbortRef.current) {
      hydrateAbortRef.current.abort();
      hydrateAbortRef.current = null;
    }
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
    }
    const controller = new AbortController();
    activeAbortRef.current = controller;
    const currentEpoch = ++requestEpochRef.current;

    const userMsg = createTimedMessage("user", "user", textToSend);
    const assistantMsg = createTimedMessage("teacher", "teacher", "", {
      isStreaming: true,
    });

    shouldAutoScrollRef.current = true;
    dispatch(addChatMessage({ channelId, message: userMsg }));
    dispatch(addChatMessage({ channelId, message: assistantMsg }));
    setInput("");
    setIsTyping(true);

    let receivedAnyDelta = false;

    try {
      const result = await streamChatMessageApi(
        {
          message: textToSend,
          problemId,
          currentCode: currentCode || null,
          language: language || null,
          executionContext,
        },
        {
          signal: controller.signal,
          onDelta: (delta) => {
            if (controller.signal.aborted || requestEpochRef.current !== currentEpoch) return;
            receivedAnyDelta = true;
            dispatch(
              appendChatMessageDelta({
                channelId,
                messageId: assistantMsg.id,
                delta,
              })
            );
          },
        }
      );

      if (controller.signal.aborted || requestEpochRef.current !== currentEpoch) return;

      const finalText =
        result?.reply || (receivedAnyDelta ? undefined : "No response from DSA Tutor.");
      dispatch(
        finalizeChatMessage({
          channelId,
          messageId: assistantMsg.id,
          text: finalText,
          model: result?.model || null,
          finishReason: result?.finishReason || null,
          truncated: Boolean(result?.truncated),
        })
      );
    } catch (err) {
      if (!receivedAnyDelta) {
        dispatch(removeChatMessage({ channelId, messageId: assistantMsg.id }));
      } else {
        dispatch(
          finalizeChatMessage({
            channelId,
            messageId: assistantMsg.id,
          })
        );
      }

      const isAborted =
        controller.signal.aborted ||
        requestEpochRef.current !== currentEpoch ||
        err.name === "AbortError" ||
        err.name === "CanceledError" ||
        err.code === "ERR_CANCELED";

      if (isAborted) {
        return;
      }

      const status = err.status || err.response?.status;
      let errorText = "Could not send message. Please verify network connectivity.";

      if (status === 401) {
        errorText = "Please sign in to chat with the DSA Tutor.";
      } else if (err.userMessage || err.response?.data?.message) {
        errorText = `Error: ${err.userMessage || err.response.data.message}`;
      }

      const errorMsg = createTimedMessage("error", "teacher", errorText, {
        isLocalNotice: true,
      });
      dispatch(addChatMessage({ channelId, message: errorMsg }));
    } finally {
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      if (requestEpochRef.current === currentEpoch) {
        setIsTyping(false);
      }
    }
  };

  const handleResetChat = async () => {
    requestEpochRef.current += 1;
    if (hydrateAbortRef.current) {
      hydrateAbortRef.current.abort();
      hydrateAbortRef.current = null;
    }
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
    setIsTyping(false);

    dispatch(
      setChatMessages({
        channelId,
        messages: [createWelcomeNotice(generateMessageId("reset"), initialMessage)],
      })
    );

    if (isAuthenticated) {
      try {
        await clearChatHistoryApi(problemId);
      } catch (_) {}
    }
  };

  return (
    <div className={CHAT_CONTAINER_CLASSES}>
      <div className={CHAT_HEADER_CLASSES}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded-full bg-brand/12 text-brand flex items-center justify-center shrink-0">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold text-heading truncate">DSA Tutor</span>
            <span
              className={`text-2xs font-medium px-1.5 py-0.5 rounded-full border ${
                isAuthenticated
                  ? CHAT_STATUS_BADGE_CLASSES.online
                  : CHAT_STATUS_BADGE_CLASSES.offline
              }`}
            >
              {isAuthenticated ? "Online" : "Sign in required"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetChat}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-caption text-secondary hover:text-heading hover:bg-panel-hover transition-colors"
            title="Clear Chat"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Clear</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-secondary hover:text-heading hover:bg-panel-hover transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={handleChatScroll}
        className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs"
      >
        {messages.map((msg) => {
          const isTeacher = msg.role === "teacher";
          const isEmptyStreaming = Boolean(msg.isStreaming && !msg.text);

          if (isEmptyStreaming) {
            return null;
          }

          return (
            <div
              key={msg.id}
              className={`flex flex-col space-y-1 ${isTeacher ? "items-start" : "items-end"}`}
            >
              <div className="flex items-center gap-1.5 text-2xs text-secondary px-1">
                <span className="font-medium text-primary">{isTeacher ? "DSA Tutor" : "You"}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>

                {!msg.isStreaming && msg.text && (
                  <button
                    type="button"
                    onClick={() => copyText(msg.text, msg.id)}
                    className="opacity-50 hover:opacity-100 transition-opacity ml-1 p-0.5 rounded hover:bg-panel-hover"
                    title="Copy message"
                  >
                    {copiedMessageId === msg.id ? (
                      <Check className="w-3 h-3 text-easy" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>

              <div
                className={`px-3.5 py-2.5 text-xs leading-relaxed max-w-[92%] sm:max-w-[85%] ${
                  isTeacher ? CHAT_BUBBLE_CLASSES.teacher : CHAT_BUBBLE_CLASSES.user
                }`}
              >
                <FormattedMessage text={msg.text} />

                {msg.truncated && !msg.isStreaming && (
                  <div className="mt-2 pt-1.5 border-t border-border flex items-center justify-between gap-2 text-2xs text-secondary">
                    <span>Response reached output length limit.</span>
                    <button
                      type="button"
                      onClick={() => handleSendMessage("Please continue from where you stopped.")}
                      disabled={isTyping}
                      className="text-brand font-semibold hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Continue
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && !messages.some((m) => m.isStreaming && m.text) && (
          <div className="flex flex-col items-start space-y-1">
            <div className="text-2xs text-secondary px-1">DSA Tutor • Thinking...</div>
            <div className="p-2.5 rounded-2xl rounded-bl-sm bg-panel border border-border text-xs text-secondary flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-brand animate-ping" />
              <span>Thinking about your question...</span>
            </div>
          </div>
        )}

        <div ref={latestChatRef} />
      </div>

      {!isAuthenticated && (
        <div className="px-3.5 py-2 bg-panel border-t border-border flex items-center justify-between text-xs text-secondary shrink-0">
          <div className="flex items-center gap-1.5 text-caption">
            <Lock className="w-3.5 h-3.5 shrink-0 text-muted" />
            <span>Sign in to ask questions to the DSA Tutor</span>
          </div>
          {onNavigateToLogin && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="px-2.5 py-1 rounded-full bg-accent-ink hover:bg-accent-ink-hover text-on-accent text-2xs font-semibold transition-colors cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      )}

      <div className="px-3 py-1.5 bg-canvas-subtle border-t border-border flex items-center gap-1.5 shrink-0 text-caption">
        <span className="text-muted shrink-0 flex items-center gap-1">
          <Lightbulb className="w-3 h-3 text-brand" />
          Prompts:
        </span>

        {promptScroll.canLeft && (
          <button
            type="button"
            onClick={() => scrollPromptsBy(-140)}
            aria-label="Scroll prompts left"
            className="p-0.5 rounded bg-panel hover:bg-panel-hover border border-border text-secondary hover:text-heading shrink-0 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
        )}

        <div
          ref={promptsScrollRef}
          onScroll={syncPromptScroll}
          onWheel={(e) => {
            const el = promptsScrollRef.current;
            if (
              !el ||
              el.scrollWidth <= el.clientWidth ||
              Math.abs(e.deltaY) <= Math.abs(e.deltaX)
            ) {
              return;
            }
            el.scrollLeft += e.deltaY;
          }}
          className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {quickPrompts.map((promptText) => (
            <button
              key={promptText}
              type="button"
              onClick={() => handleSendMessage(promptText)}
              disabled={isTyping || !isAuthenticated}
              className="px-2.5 py-0.5 rounded-full bg-panel hover:bg-panel-hover border border-border text-secondary hover:text-heading whitespace-nowrap transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {promptText}
            </button>
          ))}
        </div>

        {promptScroll.canRight && (
          <button
            type="button"
            onClick={() => scrollPromptsBy(140)}
            aria-label="Scroll prompts right"
            className="p-0.5 rounded bg-panel hover:bg-panel-hover border border-border text-secondary hover:text-heading shrink-0 cursor-pointer transition-colors"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="p-2.5 bg-panel border-t border-border shrink-0">
        <div className={CHAT_COMPOSER_WRAPPER_CLASSES}>
          <input
            ref={inputRef}
            type="text"
            placeholder={
              isAuthenticated
                ? "Ask anything about the algorithm or code..."
                : "Sign in to chat with the DSA Tutor..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isTyping || !isAuthenticated}
            className="w-full h-7 bg-transparent text-xs text-heading placeholder:text-muted focus:outline-none disabled:opacity-50"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || isTyping || !isAuthenticated}
            className="w-7 h-7 rounded-full bg-accent-ink hover:bg-accent-ink-hover text-on-accent flex items-center justify-center shrink-0 disabled:opacity-35 transition-colors cursor-pointer"
            title="Send"
            aria-label="Send message"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
