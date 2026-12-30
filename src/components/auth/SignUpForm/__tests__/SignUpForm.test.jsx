import { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import SignUpForm from "@/components/auth/SignUpForm";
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

const renderSignUp = () => {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  render(
    <StrictMode>
      <Provider store={store}>
        <MemoryRouter>
          <SignUpForm />
        </MemoryRouter>
      </Provider>
    </StrictMode>
  );

  return { store };
};

describe("SignUpForm with Email OTP Verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows validation errors and skips API call on empty signup submission", async () => {
    const user = userEvent.setup();
    renderSignUp();

    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("First name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("transitions to an empty OTP input step and verifies code to authenticate", async () => {
    const user = userEvent.setup();
    const verifiedUser = {
      _id: "u1",
      firstName: "Alex",
      emailId: "alex@example.com",
      role: "user",
    };

    api.post
      .mockResolvedValueOnce({
        data: {
          message: "Verification code sent to alex@example.com",
          emailId: "alex@example.com",
          requiresVerification: true,
        },
      })
      .mockResolvedValueOnce({
        data: {
          user: verifiedUser,
        },
      });

    const { store } = renderSignUp();

    await user.type(screen.getByLabelText("First Name"), "Alex");
    await user.type(screen.getByLabelText("Email"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "Password1!");
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Verify Your Email")).toBeInTheDocument();
    expect(screen.getByText("alex@example.com")).toBeInTheDocument();

    const otpInput = screen.getByLabelText("Verification Code");
    expect(otpInput).toHaveValue("");
    expect(store.getState().auth.isAuthenticated).toBe(false);

    await user.type(otpInput, "654321");
    await user.click(screen.getByRole("button", { name: "Verify & Create Account" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/verify-otp",
      {
        emailId: "alex@example.com",
        otp: "654321",
      },
      {}
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user).toEqual(verifiedUser);
  });

  it("shows server error on invalid OTP and preserves details when changing email", async () => {
    const user = userEvent.setup();
    api.post
      .mockResolvedValueOnce({
        data: {
          message: "OTP sent",
          emailId: "alex@example.com",
          requiresVerification: true,
        },
      })
      .mockRejectedValueOnce({
        response: { data: { message: "Invalid verification code" } },
      });

    renderSignUp();

    await user.type(screen.getByLabelText("First Name"), "Alex");
    await user.type(screen.getByLabelText("Email"), "alex@example.com");
    await user.type(screen.getByLabelText("Password"), "Password1!");
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Verify Your Email")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Verification Code"), "000000");
    await user.click(screen.getByRole("button", { name: "Verify & Create Account" }));

    expect(await screen.findByText("Invalid verification code")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Resend in \d+s/ })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Change email" }));
    expect(await screen.findByText("Create an Account")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("alex@example.com");
  });
});
