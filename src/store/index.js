import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/store/auth";
import problemReducer from "@/store/problems";
import chatReducer from "@/store/chat";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    problems: problemReducer,
    chat: chatReducer,
  },
});

export default store;
