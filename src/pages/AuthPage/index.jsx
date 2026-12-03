import React from "react";
import { useLocation } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";
import SignUpForm from "@/components/auth/SignUpForm";

export default function AuthPage() {
  const location = useLocation();
  const isSignup = location.pathname === "/signup";

  return <AuthLayout>{isSignup ? <SignUpForm /> : <LoginForm />}</AuthLayout>;
}
