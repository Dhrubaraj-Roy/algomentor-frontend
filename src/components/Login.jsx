import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { loginSchema } from "../schemas/authSchema";
import { loginUser, clearError } from "../store/authSlice";
import Logo from "./Logo";
import { Alert, Button, Input } from "./ui";

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoading, error: reduxError } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setServerError("");
      setSuccessMessage("");
      dispatch(clearError());

      const result = await dispatch(loginUser(data));

      if (loginUser.fulfilled.match(result)) {
        setSuccessMessage(result.payload?.message || "Sign in successful. Welcome back!");
        reset();
        navigate(result.payload?.user?.role === "admin" ? "/admin" : "/");
      } else {
        setServerError(
          result.payload || "Invalid credentials. Please verify your email and password."
        );
      }
    } catch (err) {
      setServerError(err.message || "Invalid credentials. Please verify your details.");
    }
  };

  const displayError = serverError || reduxError;

  const clearDisplayError = () => {
    if (displayError) {
      setServerError("");
      dispatch(clearError());
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="bg-panel rounded-2xl border border-border p-7 space-y-6">
        {/* Header & Logo */}
        <div className="text-center space-y-2.5">
          <Logo className="w-10 h-10 mx-auto" />
          <h1 className="text-xl font-semibold tracking-tight text-heading">
            Sign in to AlgoMentor
          </h1>
          <p className="text-xs text-secondary">
            Practice problems, build streaks, and prepare for interviews.
          </p>
        </div>

        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {displayError && <Alert variant="error">{displayError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs" noValidate>
          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            leftIcon={Mail}
            error={errors.email?.message}
            {...register("email", { onChange: clearDisplayError })}
          />

          <Input
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            leftIcon={Lock}
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary hover:text-heading cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            }
            {...register("password", { onChange: clearDisplayError })}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting || isLoading}
            className="w-full mt-2"
          >
            <span>{isSubmitting || isLoading ? "Signing In..." : "Sign In"}</span>
          </Button>
        </form>

        <div className="text-center text-xs text-secondary pt-1">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="text-brand hover:underline font-semibold cursor-pointer"
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
}
