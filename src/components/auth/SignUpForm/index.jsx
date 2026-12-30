import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, Eye, EyeOff, KeyRound, ArrowLeft } from "lucide-react";
import { signupSchema, otpSchema } from "@/schemas/auth";
import { clearError, clearPendingVerification } from "@/store/auth";
import { registerUser, verifySignupOtp, resendSignupOtp } from "@/store/auth/actions";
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

const RESEND_COOLDOWN_SECONDS = 60;

export default function SignUpForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    isLoading,
    isResendingOtp,
    pendingVerificationEmail,
    error: reduxError,
  } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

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

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    reset: resetOtp,
    formState: { errors: otpErrors, isSubmitting: isSubmittingOtp },
  } = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearPendingVerification());
    };
  }, [dispatch]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const displayError = serverError || reduxError;

  const clearDisplayError = () => {
    if (displayError) {
      setServerError("");
      dispatch(clearError());
    }
  };

  const onSubmitSignup = async (data) => {
    try {
      setServerError("");
      setSuccessMessage("");
      dispatch(clearError());

      const result = await dispatch(registerUser(data));

      if (registerUser.fulfilled.match(result)) {
        if (result.payload?.user && !result.payload?.requiresVerification) {
          setSuccessMessage("Account created successfully! Welcome to AlgoMentor.");
          reset();
          navigate("/");
        } else {
          setSuccessMessage(
            result.payload?.message || `We sent a 6-digit verification code to ${data.email}.`
          );
          setResendCooldown(RESEND_COOLDOWN_SECONDS);
          resetOtp();
        }
      } else {
        setServerError(result.payload || "Registration failed. Please try again.");
      }
    } catch (err) {
      setServerError(err.message || "Registration failed. Please try again.");
    }
  };

  const onSubmitOtp = async (data) => {
    if (!pendingVerificationEmail) return;

    try {
      setServerError("");
      setSuccessMessage("");
      dispatch(clearError());

      const result = await dispatch(
        verifySignupOtp({
          email: pendingVerificationEmail,
          otp: data.otp,
        })
      );

      if (verifySignupOtp.fulfilled.match(result)) {
        setSuccessMessage("Email verified! Welcome to AlgoMentor.");
        reset();
        resetOtp();
        navigate("/");
      } else {
        setServerError(result.payload || "Invalid or expired verification code.");
      }
    } catch (err) {
      setServerError(err.message || "Verification failed. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    if (!pendingVerificationEmail || resendCooldown > 0 || isResendingOtp) return;

    try {
      setServerError("");
      setSuccessMessage("");
      dispatch(clearError());

      const result = await dispatch(resendSignupOtp({ email: pendingVerificationEmail }));

      if (resendSignupOtp.fulfilled.match(result)) {
        setSuccessMessage(
          result.payload?.message ||
            `A new verification code has been sent to ${pendingVerificationEmail}.`
        );
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      } else {
        setServerError(result.payload || "Failed to resend verification code.");
      }
    } catch (err) {
      setServerError(err.message || "Failed to resend verification code.");
    }
  };

  const handleChangeEmail = () => {
    setServerError("");
    setSuccessMessage("");
    setResendCooldown(0);
    resetOtp();
    dispatch(clearPendingVerification());
  };

  const handleGoToLogin = () => {
    dispatch(clearPendingVerification());
    navigate("/login");
  };

  const isVerificationStep = Boolean(pendingVerificationEmail);

  return (
    <div className={AUTH_WRAPPER_CLASSES}>
      <div className={AUTH_CARD_CLASSES}>
        <div className={AUTH_HEADER_CLASSES}>
          <Logo className="w-10 h-10 mx-auto" />
          <h1 className={AUTH_TITLE_CLASSES}>
            {isVerificationStep ? "Verify Your Email" : "Create an Account"}
          </h1>
          <p className={AUTH_SUBTITLE_CLASSES}>
            {isVerificationStep ? (
              <>
                Enter the 6-digit code sent to{" "}
                <span className="font-medium text-primary">{pendingVerificationEmail}</span>
              </>
            ) : (
              "Join AlgoMentor to solve coding challenges and benchmark performance."
            )}
          </p>
        </div>

        {successMessage && <Alert variant="success">{successMessage}</Alert>}
        {displayError && <Alert variant="error">{displayError}</Alert>}

        {isVerificationStep ? (
          <form
            key="otp-verification-form"
            onSubmit={handleOtpSubmit(onSubmitOtp)}
            className={AUTH_FORM_CLASSES}
            noValidate
          >
            <Input
              id="otp"
              label="Verification Code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              leftIcon={KeyRound}
              className="font-mono tracking-[0.25em]"
              error={otpErrors.otp?.message}
              {...registerOtp("otp", { onChange: clearDisplayError })}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmittingOtp || isLoading}
              className="w-full mt-2"
            >
              <span>
                {isSubmittingOtp || isLoading ? "Verifying..." : "Verify & Create Account"}
              </span>
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={handleChangeEmail}
                className="inline-flex items-center gap-1 text-secondary hover:text-heading cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change email</span>
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isResendingOtp}
                className="text-brand hover:underline font-semibold disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
              >
                {isResendingOtp
                  ? "Sending..."
                  : resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend code"}
              </button>
            </div>
          </form>
        ) : (
          <form
            key="signup-details-form"
            onSubmit={handleSubmit(onSubmitSignup)}
            className={AUTH_FORM_CLASSES}
            noValidate
          >
            <Input
              id="firstName"
              label="First Name"
              type="text"
              placeholder="Alex"
              autoComplete="given-name"
              leftIcon={User}
              error={errors.firstName?.message}
              {...register("firstName", { onChange: clearDisplayError })}
            />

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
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
              <span>{isSubmitting || isLoading ? "Sending Code..." : "Create Account"}</span>
            </Button>
          </form>
        )}

        <div className={AUTH_FOOTER_CLASSES}>
          Already registered?{" "}
          <button type="button" onClick={handleGoToLogin} className={AUTH_SWITCH_LINK_CLASSES}>
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
