import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { loginSchema } from "@/schemas/auth";
import { clearError } from "@/store/auth";
import { loginUser } from "@/store/auth/actions";
import Logo from "@/components/Logo";
import Alert from "@/components/Alert";
import Button from "@/components/Button";
import Input from "@/components/Input";
import {
  AUTH_CARD_CLASSES,
  AUTH_FOOTER_CLASSES,
  AUTH_FORM_CLASSES,
  AUTH_HEADER_CLASSES,
  AUTH_PASSWORD_TOGGLE_CLASSES,
  AUTH_SUBTITLE_CLASSES,
  AUTH_SWITCH_LINK_CLASSES,
  AUTH_TITLE_CLASSES,
  AUTH_WRAPPER_CLASSES,
} from "@/components/auth/styles";

export default function LoginForm() {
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
    <div className={AUTH_WRAPPER_CLASSES}>
      <div className={AUTH_CARD_CLASSES}>
        <div className={AUTH_HEADER_CLASSES}>
          <Logo className="w-10 h-10 mx-auto" />
          <h1 className={AUTH_TITLE_CLASSES}>Sign in to AlgoMentor</h1>
          <p className={AUTH_SUBTITLE_CLASSES}>
            Practice problems, build streaks, and prepare for interviews.
          </p>
        </div>

        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {displayError && <Alert variant="error">{displayError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className={AUTH_FORM_CLASSES} noValidate>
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
                className={AUTH_PASSWORD_TOGGLE_CLASSES}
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

        <div className={AUTH_FOOTER_CLASSES}>
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className={AUTH_SWITCH_LINK_CLASSES}
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
}
