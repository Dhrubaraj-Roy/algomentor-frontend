import { createSlice } from "@reduxjs/toolkit";
import { logoutUser, sessionExpired } from "./authSlice";

const loadCachedConversations = () => {
  try {
    const raw = localStorage.getItem("dsa_chat_conversations");
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
};

const persistConversations = (conversations) => {
  try {
    localStorage.setItem("dsa_chat_conversations", JSON.stringify(conversations));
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
        localStorage.removeItem("dsa_chat_conversations");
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
