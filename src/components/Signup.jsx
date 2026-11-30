import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { signupSchema } from "../schemas/authSchema";
import { registerUser, clearError } from "../store/authSlice";
import Logo from "./Logo";
import { Alert, Button, Input } from "./ui";

export default function Signup() {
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
        setServerError(result.payload || "Registration failed. Please try again.");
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
          <h1 className="text-xl font-semibold tracking-tight text-heading">Create an Account</h1>
          <p className="text-xs text-secondary">
            Join AlgoMentor to solve coding challenges and benchmark performance.
          </p>
        </div>

        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {displayError && <Alert variant="error">{displayError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs" noValidate>
          <Input
            id="firstName"
            label="First Name"
            type="text"
            placeholder="Alex"
            autoComplete="given-name"
            leftIcon={User}
            error={errors.firstName?.message}
            {...register("firstName")}
          />

          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            leftIcon={Mail}
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="At least 8 characters"
            autoComplete="new-password"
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
            {...register("password")}
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting || isLoading}
            className="w-full mt-2"
          >
            <span>{isSubmitting || isLoading ? "Creating Account..." : "Create Account"}</span>
          </Button>
        </form>

        <div className="text-center text-xs text-secondary pt-1">
          Already registered?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-brand hover:underline font-semibold cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
