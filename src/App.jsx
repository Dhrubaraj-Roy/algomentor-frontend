import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "sonner";
import Spinner from "@/components/Spinner";
import Router from "@/router";
import { checkAuth } from "@/store/auth/actions";

export default function App() {
  const dispatch = useDispatch();
  const { isCheckingAuth } = useSelector((state) => state.auth);
  const [isSlowBoot, setIsSlowBoot] = useState(false);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!isCheckingAuth) {
      return;
    }
    const timer = setTimeout(() => setIsSlowBoot(true), 4000);
    return () => clearTimeout(timer);
  }, [isCheckingAuth]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Spinner size="xl" />
          <span className="text-xs text-secondary">Loading AlgoMentor...</span>
          {isSlowBoot && (
            <span className="text-caption text-secondary max-w-xs">
              Waking up backend server (30–60s on first visit)...
            </span>
          )}
        </div>
        <Toaster theme="dark" position="top-center" richColors closeButton />
      </div>
    );
  }

  return (
    <>
      <Router />
      <Toaster theme="dark" position="top-center" richColors closeButton />
    </>
  );
}
