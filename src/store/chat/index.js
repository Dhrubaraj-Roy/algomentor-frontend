import { createSlice } from "@reduxjs/toolkit";
import { CHAT_STORAGE_KEY } from "@/constants/storageKeys";
import { sessionExpired } from "@/store/auth";
import { logoutUser } from "@/store/auth/actions";

const loadCachedConversations = () => {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
};

const persistConversations = (conversations) => {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(conversations));
  } catch (_) {}
};

const initialState = {
  conversations: loadCachedConversations(),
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
      persistConversations(state.conversations);
    },

    setChatMessages: (state, action) => {
      const { channelId = "global", messages } = action.payload;
      state.conversations[channelId] = messages;
      persistConversations(state.conversations);
    },

    clearChatConversation: (state, action) => {
      const { channelId = "global" } = action.payload;
      delete state.conversations[channelId];
      persistConversations(state.conversations);
    },

    clearAllChatConversations: (state) => {
      state.conversations = {};
      try {
        localStorage.removeItem(CHAT_STORAGE_KEY);
      } catch (_) {}
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        state.conversations = {};
      })
      .addCase(logoutUser.rejected, (state) => {
        state.conversations = {};
      })
      .addCase(sessionExpired, (state) => {
        state.conversations = {};
      });
  },
});

export const { addChatMessage, setChatMessages, clearChatConversation, clearAllChatConversations } =
  chatSlice.actions;

export default chatSlice.reducer;
