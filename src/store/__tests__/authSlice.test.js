import { describe, it, expect, vi, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import authReducer, {
  clearError,
  loginUser,
  registerUser,
  checkAuth,
  logoutUser,
} from "../authSlice";
import { api } from "../../lib/api";

vi.mock("../../lib/api", () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

const createTestStore = () =>
  configureStore({
    reducer: { auth: authReducer },
  });

describe("authSlice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns expected initial state", () => {
    const store = createTestStore();
    expect(store.getState().auth).toEqual({
      user: null,
      isAuthenticated: false,
      isCheckingAuth: true,
      isLoading: false,
      error: null,
    });
  });

  it("logs in a user on fulfilled loginUser and clears error with clearError", async () => {
    const user = { _id: "u1", firstName: "Alice", email: "alice@example.com", role: "user" };
    api.post.mockResolvedValueOnce({ data: { user, message: "Welcome back" } });

    const store = createTestStore();
    await store.dispatch(loginUser({ email: "alice@example.com", password: "Password1!" }));

    expect(api.post).toHaveBeenCalledWith("/login", {
      emailId: "alice@example.com",
      password: "Password1!",
    });
    expect(store.getState().auth).toMatchObject({
      user,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    // Simulate failed login then clearError
    api.post.mockRejectedValueOnce({
      response: { data: { message: "Invalid credentials" } },
    });
    await store.dispatch(loginUser({ email: "alice@example.com", password: "wrong" }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.error).toBe("Invalid credentials");

    store.dispatch(clearError());
    expect(store.getState().auth.error).toBeNull();
  });

  it("registers a user on fulfilled registerUser", async () => {
    const user = { _id: "u2", firstName: "Bob", email: "bob@example.com" };
    api.post.mockResolvedValueOnce({ data: { user } });

    const store = createTestStore();
    await store.dispatch(
      registerUser({ firstName: "Bob", email: "bob@example.com", password: "Password1!" })
    );

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user).toEqual(user);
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

  it("clears user state on logoutUser", async () => {
    const user = { _id: "u1", firstName: "Alice" };
    api.post.mockResolvedValueOnce({ data: { user } });

    const store = createTestStore();
    await store.dispatch(loginUser({ email: "alice@example.com", password: "Password1!" }));
    expect(store.getState().auth.isAuthenticated).toBe(true);

    api.post.mockResolvedValueOnce({ data: { message: "Logged out" } });
    await store.dispatch(logoutUser());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.user).toBeNull();
  });
});
