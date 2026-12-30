import { createSlice } from "@reduxjs/toolkit";
import { CHAT_STORAGE_KEY } from "@/constants/storageKeys";
import { sessionExpired } from "@/store/auth";
import {
  checkAuth,
  loginUser,
  logoutUser,
  registerUser,
  verifySignupOtp,
} from "@/store/auth/actions";

const loadCachedState = () => {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return { ownerUserId: null, conversations: {} };
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      "conversations" in parsed &&
      "ownerUserId" in parsed
    ) {
      return {
        ownerUserId: parsed.ownerUserId || null,
        conversations: parsed.conversations || {},
      };
    }
    return { ownerUserId: null, conversations: parsed || {} };
  } catch (_) {
    return { ownerUserId: null, conversations: {} };
  }
};

const persistConversations = (conversations, ownerUserId = null) => {
  try {
    const sanitized = {};
    for (const [channelId, msgs] of Object.entries(conversations)) {
      if (!Array.isArray(msgs)) continue;
      // Exclude ephemeral UI-only notices and empty streaming placeholders from local cache
      const cleanMsgs = msgs.filter((m) => m && !m.isLocalNotice && !m.isStreaming);
      if (cleanMsgs.length > 0) {
        sanitized[channelId] = cleanMsgs;
      }
    }
    if (Object.keys(sanitized).length === 0) {
      localStorage.removeItem(CHAT_STORAGE_KEY);
      return;
    }
    localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify({
        ownerUserId,
        conversations: sanitized,
      })
    );
  } catch (_) {}
};

const clearChatCache = (state) => {
  state.ownerUserId = null;
  state.conversations = {};
  try {
    localStorage.removeItem(CHAT_STORAGE_KEY);
  } catch (_) {}
};

const syncOwnerForUser = (state, user) => {
  const nextUserId = user?._id || user?.id || null;
  if (!nextUserId) {
    clearChatCache(state);
    return;
  }
  if (state.ownerUserId && state.ownerUserId !== nextUserId) {
    state.conversations = {};
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch (_) {}
  }
  state.ownerUserId = nextUserId;
};

const cached = loadCachedState();

const initialState = {
  ownerUserId: cached.ownerUserId,
  conversations: cached.conversations,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addChatMessage: (state, action) => {
      const { channelId = "global", message } = action.payload;
      if (!state.conversations[channelId]) {
        state.conversations[channelId] = [];
      }
      state.conversations[channelId].push(message);
      persistConversations(state.conversations, state.ownerUserId);
    },

    appendChatMessageDelta: (state, action) => {
      const { channelId = "global", messageId, delta } = action.payload;
      const list = state.conversations[channelId];
      if (!Array.isArray(list)) return;
      const target = list.find((m) => m.id === messageId);
      if (target) {
        target.text = `${target.text || ""}${delta}`;
      }
    },

    finalizeChatMessage: (state, action) => {
      const {
        channelId = "global",
        messageId,
        text,
        model = null,
        finishReason = null,
        truncated = false,
      } = action.payload;
      const list = state.conversations[channelId];
      if (!Array.isArray(list)) return;
      const target = list.find((m) => m.id === messageId);
      if (target) {
        if (typeof text === "string" && text.length > 0) {
          target.text = text;
        }
        target.isStreaming = false;
        target.model = model;
        target.finishReason = finishReason;
        target.truncated = truncated;
      }
      persistConversations(state.conversations, state.ownerUserId);
    },

    removeChatMessage: (state, action) => {
      const { channelId = "global", messageId } = action.payload;
      const list = state.conversations[channelId];
      if (!Array.isArray(list)) return;
      state.conversations[channelId] = list.filter((m) => m.id !== messageId);
      persistConversations(state.conversations, state.ownerUserId);
    },

    setChatMessages: (state, action) => {
      const { channelId = "global", messages } = action.payload;
      state.conversations[channelId] = messages;
      persistConversations(state.conversations, state.ownerUserId);
    },

    clearChatConversation: (state, action) => {
      const { channelId = "global" } = action.payload;
      delete state.conversations[channelId];
      persistConversations(state.conversations, state.ownerUserId);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        syncOwnerForUser(state, action.payload?.user);
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        if (action.payload?.user && !action.payload?.requiresVerification) {
          syncOwnerForUser(state, action.payload.user);
        }
      })
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        syncOwnerForUser(state, action.payload?.user);
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        if (action.payload?.authenticated && action.payload?.user) {
          syncOwnerForUser(state, action.payload.user);
        } else {
          clearChatCache(state);
        }
      })
      .addCase(checkAuth.rejected, (state) => {
        clearChatCache(state);
      })
      .addCase(logoutUser.fulfilled, (state) => {
        clearChatCache(state);
      })
      .addCase(logoutUser.rejected, (state) => {
        clearChatCache(state);
      })
      .addCase(sessionExpired, (state) => {
        clearChatCache(state);
      });
  },
});

export const {
  addChatMessage,
  appendChatMessageDelta,
  finalizeChatMessage,
  removeChatMessage,
  setChatMessages,
  clearChatConversation,
} = chatSlice.actions;

export default chatSlice.reducer;
