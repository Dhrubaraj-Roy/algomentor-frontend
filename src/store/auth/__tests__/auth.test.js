import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import authReducer, { clearError, clearPendingVerification, sessionExpired } from "@/store/auth";
import {
  loginUser,
  registerUser,
  verifySignupOtp,
  resendSignupOtp,
  checkAuth,
  logoutUser,
} from "@/store/auth/actions";
import chatReducer from "@/store/chat";
import { setChatMessages } from "@/store/chat/actions";
import problemReducer from "@/store/problems";
import { api } from "@/services/client";

vi.mock("@/services/client", () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      chat: chatReducer,
      problems: problemReducer,
    },
  });

describe("auth store", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("returns expected initial state", () => {
    const store = createTestStore();
    expect(store.getState().auth).toEqual({
      user: null,
      isAuthenticated: false,
      isCheckingAuth: true,
      isLoading: false,
      isResendingOtp: false,
      pendingVerificationEmail: null,
      error: null,
    });
  });

  it("logs in a user on fulfilled loginUser and clears error with clearError", async () => {
    const user = { _id: "u1", firstName: "Alice", email: "alice@example.com", role: "user" };
    api.post.mockResolvedValueOnce({ data: { user, message: "Welcome back" } });

    const store = createTestStore();
    await store.dispatch(loginUser({ email: "alice@example.com", password: "Password1!" }));

    expect(api.post).toHaveBeenCalledWith(
      "/login",
      {
        emailId: "alice@example.com",
        password: "Password1!",
      },
      {}
    );
    expect(store.getState().auth).toMatchObject({
      user,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    api.post.mockRejectedValueOnce({
      response: { data: { message: "Invalid credentials" } },
    });
    await store.dispatch(loginUser({ email: "alice@example.com", password: "wrong" }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.error).toBe("Invalid credentials");

    store.dispatch(clearError());
    expect(store.getState().auth.error).toBeNull();
  });

  it("registers a user with emailId payload and authenticates when user is returned immediately", async () => {
    const user = { _id: "u2", firstName: "Bob", emailId: "bob@example.com" };
    api.post.mockResolvedValueOnce({ data: { user } });

    const store = createTestStore();
    await store.dispatch(
      registerUser({ firstName: "Bob", email: "bob@example.com", password: "Password1!" })
    );

    expect(api.post).toHaveBeenCalledWith(
      "/register",
      {
        firstName: "Bob",
        emailId: "bob@example.com",
        password: "Password1!",
      },
      {}
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user).toEqual(user);
    expect(store.getState().auth.pendingVerificationEmail).toBeNull();
  });

  it("handles two-step OTP registration, verification, resend, and reset", async () => {
    const user = { _id: "u3", firstName: "Carol", emailId: "carol@example.com" };
    api.post.mockResolvedValueOnce({
      data: { message: "OTP sent", emailId: "carol@example.com", requiresVerification: true },
    });

    const store = createTestStore();
    await store.dispatch(
      registerUser({ firstName: "Carol", email: "carol@example.com", password: "Password1!" })
    );

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.pendingVerificationEmail).toBe("carol@example.com");

    api.post.mockResolvedValueOnce({ data: { message: "OTP resent" } });
    await store.dispatch(resendSignupOtp({ email: "carol@example.com" }));
    expect(api.post).toHaveBeenCalledWith("/resend-otp", { emailId: "carol@example.com" }, {});
    expect(store.getState().auth.isResendingOtp).toBe(false);

    api.post.mockResolvedValueOnce({ data: { user } });
    await store.dispatch(verifySignupOtp({ email: "carol@example.com", otp: "123456" }));
    expect(api.post).toHaveBeenCalledWith(
      "/verify-otp",
      {
        emailId: "carol@example.com",
        otp: "123456",
      },
      {}
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user).toEqual(user);
    expect(store.getState().auth.pendingVerificationEmail).toBeNull();

    store.dispatch(clearPendingVerification());
    expect(store.getState().auth.pendingVerificationEmail).toBeNull();
  });

  it("handles checkAuth authenticated and unauthenticated responses", async () => {
    const user = { _id: "u1", firstName: "Alice", role: "admin" };
    api.get.mockResolvedValueOnce({ data: { authenticated: true, user } });

    const store = createTestStore();
    await store.dispatch(checkAuth());

    expect(store.getState().auth.isCheckingAuth).toBe(false);
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user).toEqual(user);

    api.get.mockRejectedValueOnce(new Error("Unauthorized"));
    await store.dispatch(checkAuth());

    expect(store.getState().auth.isCheckingAuth).toBe(false);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });

  it("clears auth state, chat history, and code drafts on logoutUser and sessionExpired", async () => {
    const user = { _id: "u1", firstName: "Alice" };
    api.post.mockResolvedValueOnce({ data: { user } });

    const store = createTestStore();
    await store.dispatch(loginUser({ email: "alice@example.com", password: "Password1!" }));

    store.dispatch(
      setChatMessages({
        channelId: "p1",
        messages: [{ id: "m1", role: "user", text: "hi" }],
      })
    );
    localStorage.setItem("code_p1_python", "print(1)");
    localStorage.setItem("unrelated_theme", "dark");

    api.post.mockResolvedValueOnce({ data: { message: "Logged out" } });
    await store.dispatch(logoutUser());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().chat.conversations).toEqual({});
    expect(localStorage.getItem("dsa_chat_conversations")).toBeNull();
    expect(localStorage.getItem("code_p1_python")).toBeNull();
    expect(localStorage.getItem("unrelated_theme")).toBe("dark");

    // Verify sessionExpired also wipes cached chat & drafts
    store.dispatch(
      setChatMessages({
        channelId: "p2",
        messages: [{ id: "m2", role: "user", text: "secret" }],
      })
    );
    localStorage.setItem("code_p2_cpp", "int main(){}");
    store.dispatch(sessionExpired());

    expect(store.getState().chat.conversations).toEqual({});
    expect(localStorage.getItem("dsa_chat_conversations")).toBeNull();
    expect(localStorage.getItem("code_p2_cpp")).toBeNull();
    // Verify unauthenticated checkAuth also clears stale chat cache & drafts
    store.dispatch(
      setChatMessages({
        channelId: "p3",
        messages: [{ id: "m3", role: "user", text: "userA secret" }],
      })
    );
    localStorage.setItem("code_p3_python", "print(42)");
    api.get.mockResolvedValueOnce({ data: { authenticated: false, user: null } });
    await store.dispatch(checkAuth());

    expect(store.getState().chat.conversations).toEqual({});
    expect(localStorage.getItem("dsa_chat_conversations")).toBeNull();
    expect(localStorage.getItem("code_p3_python")).toBeNull();

    // Verify logging in as a different user wipes any prior user's cached chat
    api.post.mockResolvedValueOnce({ data: { user: { _id: "u1", firstName: "Alice" } } });
    await store.dispatch(loginUser({ email: "alice@example.com", password: "Password1!" }));
    store.dispatch(
      setChatMessages({
        channelId: "p4",
        messages: [{ id: "m4", role: "user", text: "alice msg" }],
      })
    );
    api.post.mockResolvedValueOnce({ data: { user: { _id: "u2", firstName: "Bob" } } });
    await store.dispatch(loginUser({ email: "bob@example.com", password: "Password1!" }));
    expect(store.getState().chat.conversations).toEqual({});
    expect(localStorage.getItem("dsa_chat_conversations")).toBeNull();
  });
});
