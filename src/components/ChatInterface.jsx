import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Send,
  Bot,
  User,
  RotateCcw,
  Sparkles,
  Lightbulb,
  Lock,
  Copy,
  Check,
  X,
} from "lucide-react";
import { sendChatMessageApi } from "../lib/api";
import { addChatMessage, setChatMessages } from "../store/chatSlice";
import { copyToClipboard } from "../lib/clipboard";
import FormattedMessage from "./FormattedMessage";

const createTimedMessage = (prefix, role, text) => ({
  id: `${prefix}-${Date.now()}`,
  role,
  text,
  timestamp: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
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

export default function ChatInterface({
  problem = null,
  currentCode = "",
  language = "",
  onClose = null,
  onNavigateToLogin = null,
}) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // Channel ID for conversation persistence
  const channelId = problem?._id || problem?.id || "global";
  const rawChannelMessages = useSelector((state) => state.chat.conversations[channelId]);

  const [copiedMessageId, setCopiedMessageId] = useState(null);

  const initialMessage = buildInitialMessage({
    isAuthenticated,
    firstName: user?.firstName,
    problemTitle: problem?.title,
  });

  const hasChannelMessages = Boolean(rawChannelMessages && rawChannelMessages.length > 0);

  useEffect(() => {
    if (!hasChannelMessages) {
      dispatch(
        setChatMessages({
          channelId,
          messages: [
            {
              id: `welcome-${channelId}`,
              role: "teacher",
              text: initialMessage,
              timestamp: "Just now",
            },
          ],
        })
      );
    }
  }, [channelId, dispatch, hasChannelMessages, initialMessage]);

  const messages = useMemo(
    () =>
      rawChannelMessages && rawChannelMessages.length > 0
        ? rawChannelMessages
        : [
            {
              id: `welcome-${channelId}`,
              role: "teacher",
              text: initialMessage,
              timestamp: "Just now",
            },
          ],
    [channelId, initialMessage, rawChannelMessages]
  );

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const latestChatRef = useRef(null);
  const inputRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    latestChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isAuthenticated) {
      inputRef.current?.focus();
    }
  }, [isAuthenticated]);

  const handleCopyMessage = async (msgId, text) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedMessageId(msgId);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopiedMessageId(null), 2000);
    }
  };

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
        "Please sign in to your account to chat with the DSA Tutor."
      );
      dispatch(addChatMessage({ channelId, message: authNotice }));
      return;
    }

    const userMsg = createTimedMessage("user", "user", textToSend);

    dispatch(addChatMessage({ channelId, message: userMsg }));
    setInput("");
    setIsTyping(true);

    try {
      const apiResponse = await sendChatMessageApi({
        message: textToSend,
        history: messages.map((m) => ({
          role: m.role === "teacher" ? "assistant" : "user",
          content: m.text,
        })),
        problemId: problem?._id || problem?.id || null,
        problemTitle: problem?.title || null,
        problemDescription: problem?.description || null,
        currentCode: currentCode || null,
        language: language || null,
      });

      const replyText = apiResponse?.reply || apiResponse?.message || "No response from DSA Tutor.";

      const teacherMsg = createTimedMessage("teacher", "teacher", replyText);

      dispatch(addChatMessage({ channelId, message: teacherMsg }));
    } catch (err) {
      const status = err.response?.status;
      let errorText = "Could not send message. Please verify network connectivity.";

      if (status === 401) {
        errorText = "Please sign in to chat with the DSA Tutor.";
      } else if (err.response?.data?.message) {
        errorText = `Error: ${err.response.data.message}`;
      }

      const errorMsg = createTimedMessage("error", "teacher", errorText);
      dispatch(addChatMessage({ channelId, message: errorMsg }));
    } finally {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    dispatch(
      setChatMessages({
        channelId,
        messages: [
          {
            id: `reset-${Date.now()}`,
            role: "teacher",
            text: initialMessage,
            timestamp: "Just now",
          },
        ],
      })
    );
  };

  return (
    <div className="flex flex-col h-full bg-canvas-subtle text-primary overflow-hidden select-text">
      {/* Header Bar */}
      <div className="h-11 bg-panel border-b border-border px-3.5 flex items-center justify-between shrink-0 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded-full bg-brand/12 text-brand flex items-center justify-center shrink-0">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold text-heading truncate">DSA Tutor</span>
            <span
              className={`text-2xs font-medium px-1.5 py-0.5 rounded-full border ${
                isAuthenticated
                  ? "bg-easy/10 text-easy border-easy/25"
                  : "bg-panel-elevated text-secondary border-border-subtle"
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

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs">
        {messages.map((msg) => {
          const isTeacher = msg.role === "teacher";

          return (
            <div
              key={msg.id}
              className={`flex flex-col space-y-1 ${isTeacher ? "items-start" : "items-end"}`}
            >
              {/* Message Meta */}
              <div className="flex items-center gap-1.5 text-2xs text-secondary px-1">
                <span className="font-medium text-primary">{isTeacher ? "DSA Tutor" : "You"}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>

                <button
                  type="button"
                  onClick={() => handleCopyMessage(msg.id, msg.text)}
                  className="opacity-50 hover:opacity-100 transition-opacity ml-1 p-0.5 rounded hover:bg-panel-hover"
                  title="Copy message"
                >
                  {copiedMessageId === msg.id ? (
                    <Check className="w-3 h-3 text-easy" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>

              {/* Message Bubble */}
              <div
                className={`px-3.5 py-2.5 text-xs leading-relaxed max-w-[92%] sm:max-w-[85%] ${
                  isTeacher
                    ? "bg-panel border border-border rounded-2xl rounded-bl-sm text-primary"
                    : "bg-panel-elevated border border-border-subtle rounded-2xl rounded-br-sm text-heading"
                }`}
              >
                <FormattedMessage text={msg.text} />
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex flex-col items-start space-y-1">
            <div className="text-2xs text-secondary px-1">DSA Tutor • Thinking...</div>
            <div className="p-2.5 rounded-2xl rounded-bl-sm bg-panel border border-border text-xs text-secondary flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-brand animate-ping"></div>
              <span>Thinking about your question...</span>
            </div>
          </div>
        )}

        <div ref={latestChatRef} />
      </div>

      {/* Unauthenticated Alert */}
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

      {/* Quick Suggestions Chips */}
      <div className="px-3 py-1.5 bg-canvas-subtle border-t border-border flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 text-caption">
        <span className="text-muted shrink-0 flex items-center gap-1">
          <Lightbulb className="w-3 h-3 text-brand" />
          Prompts:
        </span>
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

      {/* Input Bar — ChatGPT Pill Composer */}
      <div className="p-2.5 bg-panel border-t border-border shrink-0">
        <div className="flex items-center gap-2 bg-panel-elevated border border-border-subtle rounded-full pl-3.5 pr-1.5 py-1 focus-within:border-brand/60 transition-colors">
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
