import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import LoginForm from "@/components/auth/LoginForm";
import authReducer from "@/store/auth";
import { api } from "@/services/client";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/services/client", () => ({
  api: {
    post: vi.fn(),
  },
}));

const renderLogin = (props = {}) => {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <LoginForm {...props} />
      </MemoryRouter>
    </Provider>
  );

  return { store };
};

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows validation errors and skips API call on invalid form submission", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("toggles password visibility when clicking the eye button", async () => {
    const user = userEvent.setup();
    renderLogin();

    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(passwordInput).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("submits credentials and redirects admin users to /admin", async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValueOnce({
      data: {
        message: "Welcome back, Admin!",
        user: { _id: "a1", firstName: "Root", role: "admin" },
      },
    });

    const { store } = renderLogin();

    await user.type(screen.getByLabelText("Email"), "admin@example.com");
    await user.type(screen.getByLabelText("Password"), "Password1!");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/admin");
    });

    expect(api.post).toHaveBeenCalledWith(
      "/login",
      {
        emailId: "admin@example.com",
        password: "Password1!",
      },
      {}
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it("shows server error on failed login and clears it when typing", async () => {
    const user = userEvent.setup();
    api.post.mockRejectedValueOnce({
      response: { data: { message: "Invalid email or password" } },
    });

    renderLogin();

    await user.type(screen.getByLabelText("Email"), "user@example.com");
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Email"), "x");
    await waitFor(() => {
      expect(screen.queryByText("Invalid email or password")).not.toBeInTheDocument();
    });
  });
});
