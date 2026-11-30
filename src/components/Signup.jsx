import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { signupSchema } from "../schemas/authSchema";
import { registerUser, clearError } from "../store/authSlice";
import Logo from "./Logo";

export default function Signup({ onSwitchToLogin }) {
  const navigate = useNavigate();
  const handleSwitchToLogin = onSwitchToLogin || (() => navigate("/login"));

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
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setServerError("");
      setSuccessMessage("");
      dispatch(clearError());

      const result = await dispatch(registerUser(data));

      if (registerUser.fulfilled.match(result)) {
        setSuccessMessage("Account created successfully! Welcome to AlgoMentor.");
        reset();
        navigate("/");
      } else {
        const errorMsg = result.payload || "Registration failed. Please try again.";
        setServerError(errorMsg);
      }
    } catch (err) {
      setServerError(err.message || "Registration failed. Please try again.");
    }
  };

  const displayError = serverError || reduxError;

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="bg-panel rounded-2xl border border-border p-7 space-y-6">
        {/* Header & Logo */}
        <div className="text-center space-y-2.5">
          <Logo className="w-10 h-10 mx-auto" />
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Create an Account
          </h1>
          <p className="text-xs text-secondary">
            Join AlgoMentor to solve coding challenges and benchmark performance.
          </p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-easy text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {displayError && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-hard text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs" noValidate>
          {/* First Name */}
          <div className="space-y-1">
            <label className="text-gray-300 font-medium block" htmlFor="firstName">
              First Name
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              <input
                id="firstName"
                type="text"
                placeholder="Alex"
                autoComplete="given-name"
                className={`w-full h-9 pl-9 pr-3 bg-panel-subtle border rounded-md text-white placeholder:text-gray-500 focus:outline-none transition-colors ${
                  errors.firstName
                    ? "border-rose-500 focus:border-rose-500"
                    : "border-border focus:border-brand"
                }`}
                {...register("firstName")}
              />
            </div>
            {errors.firstName && (
              <span className="text-[11px] text-hard block">
                {errors.firstName.message}
              </span>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-gray-300 font-medium block" htmlFor="email">
              Email
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                className={`w-full h-9 pl-9 pr-3 bg-panel-subtle border rounded-md text-white placeholder:text-gray-500 focus:outline-none transition-colors ${
                  errors.email
                    ? "border-rose-500 focus:border-rose-500"
                    : "border-border focus:border-brand"
                }`}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <span className="text-[11px] text-hard block">
                {errors.email.message}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-gray-300 font-medium block" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className={`w-full h-9 pl-9 pr-9 bg-panel-subtle border rounded-md text-white placeholder:text-gray-500 focus:outline-none transition-colors ${
                  errors.password
                    ? "border-rose-500 focus:border-rose-500"
                    : "border-border focus:border-brand"
                }`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            {errors.password && (
              <span className="text-[11px] text-hard block">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="w-full h-9 mt-2 rounded-lg bg-[#f4f4f5] hover:bg-white text-[#0d0d0f] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting || isLoading ? (
              <div className="w-3.5 h-3.5 rounded-full border border-black border-t-transparent animate-spin"></div>
            ) : null}
            <span>{isSubmitting || isLoading ? "Creating Account..." : "Create Account"}</span>
          </button>
        </form>

        {/* Switch Link */}
        <div className="text-center text-xs text-secondary pt-1">
          Already registered?{" "}
          <button
            type="button"
            onClick={handleSwitchToLogin}
            className="text-brand hover:underline font-semibold cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
