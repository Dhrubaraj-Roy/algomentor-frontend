import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Toaster, toast } from "sonner";
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import Home from "./components/Home";
import NotFound from "./components/NotFound";
import ErrorBoundary from "./components/ErrorBoundary";
import Logo from "./components/Logo";
import { Spinner } from "./components/ui";
import { checkAuth, logoutUser, sessionExpired } from "./store/authSlice";
import { setUnauthorizedHandler } from "./lib/api";
import { LogOut, Shield, Bot } from "lucide-react";

// Code-split heavy routes and components so Monaco Editor & Admin tools only download on demand
const ProblemDetail = lazy(() => import("./components/ProblemDetail"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const CreateProblem = lazy(() => import("./components/CreateProblem"));
const Login = lazy(() => import("./components/Login"));
const Signup = lazy(() => import("./components/Signup"));
const ChatInterface = lazy(() => import("./components/ChatInterface"));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[calc(100vh-52px)] bg-canvas flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <span className="text-xs text-secondary">Loading view...</span>
      </div>
    </div>
  );
}

/**
 * Route guard: Requires authenticated admin.
 * Redirects unauthenticated users to /login and non-admin users to /.
 */
function AdminRoute({ children }) {
  const { user, isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isCheckingAuth) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

/**
 * Route guard: Guests only.
 * Redirects logged-in users away from /login and /signup.
 */
function GuestRoute({ children }) {
  const { user, isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  if (isCheckingAuth) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/"} replace />;
  }

  return children;
}

export default function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const { user, isAuthenticated, isCheckingAuth } = useSelector((state) => state.auth);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSlowBoot, setIsSlowBoot] = useState(false);
  const isAuthenticatedRef = useRef(isAuthenticated);

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // Register global 401 session-expiry handler
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!isAuthenticatedRef.current) return;
      dispatch(sessionExpired());
      toast.error("Your session has expired. Please sign in again.", {
        id: "session-expired",
      });
      navigate("/login", { replace: true });
    });

    return () => setUnauthorizedHandler(null);
  }, [dispatch, navigate]);

  // Dispatch authentication check on mount
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  // Show a cold-start hint if initial auth check takes more than 4 seconds
  useEffect(() => {
    if (!isCheckingAuth) {
      return;
    }
    const timer = setTimeout(() => setIsSlowBoot(true), 4000);
    return () => clearTimeout(timer);
  }, [isCheckingAuth]);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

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

  const isAdmin = isAuthenticated && user?.role === "admin";
  const isProblemDetail =
    location.pathname.startsWith("/problem/") && location.pathname !== "/problem/create";

  return (
    <div className="min-h-screen bg-canvas text-primary flex flex-col">
      {/* Top Header — Obsidian GitHub/Antigravity Command Bar */}
      {!isProblemDetail && (
        <header className="h-[52px] bg-canvas/95 backdrop-blur-md border-b border-border px-4 sm:px-6 sticky top-0 z-50 flex items-center justify-between">
          {/* Brand & Left Navigation Links */}
          <div className="flex items-center gap-5">
            <Link
              to={isAdmin ? "/admin" : "/"}
              className="flex items-center gap-2.5 select-none group"
            >
              <Logo className="w-6 h-6 shrink-0" />
              <span className="font-semibold text-sm sm:text-base tracking-tight text-primary group-hover:text-heading transition-colors">
                AlgoMentor
              </span>
            </Link>

            <span className="hidden sm:inline-block h-4 w-px bg-border" aria-hidden="true" />

            {/* Navigation Links */}
            <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  location.pathname === "/"
                    ? "bg-panel-elevated text-heading font-medium border border-border"
                    : "text-secondary hover:text-primary hover:bg-panel/60 border border-transparent"
                }`}
              >
                Problems
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                    location.pathname === "/admin" || location.pathname === "/problem/create"
                      ? "bg-brand/12 text-brand font-medium border border-brand/25"
                      : "text-secondary hover:text-primary hover:bg-panel/60 border border-transparent"
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </Link>
              )}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2.5">
                {/* Profile Pill */}
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-panel border border-border text-xs text-primary">
                  <div className="w-5 h-5 rounded-full bg-accent-ink text-on-accent font-semibold flex items-center justify-center text-caption">
                    {(user.firstName || user.email || "U")[0].toUpperCase()}
                  </div>
                  <span className="hidden sm:inline font-medium max-w-[120px] truncate">
                    {user.firstName || user.email}
                  </span>
                  {isAdmin && (
                    <span className="text-2xs font-semibold text-brand bg-brand/12 border border-brand/25 px-1.5 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-secondary hover:text-heading hover:bg-panel-hover border border-transparent hover:border-border transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-secondary hover:text-heading hover:bg-panel transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-accent-ink hover:bg-accent-ink-hover text-on-accent transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </header>
      )}

      {/* Main Routed Area */}
      <main className="flex-1 w-full">
        <ErrorBoundary
          key={location.pathname}
          title="Failed to load page"
          message="An error occurred while loading this view. You can retry below or return to problems."
        >
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/problem/:id" element={<ProblemDetail />} />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
                }
              />
              <Route
                path="/problem/create"
                element={
                  <AdminRoute>
                    <CreateProblem />
                  </AdminRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <GuestRoute>
                    <div className="min-h-[calc(100vh-52px)] flex items-center justify-center p-4">
                      <Login />
                    </div>
                  </GuestRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <GuestRoute>
                    <div className="min-h-[calc(100vh-52px)] flex items-center justify-center p-4">
                      <Signup />
                    </div>
                  </GuestRoute>
                }
              />
              {/* 404 Catch-All Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Floating DSA Tutor Widget */}
      {!isProblemDetail && (
        <div className="fixed bottom-5 right-5 z-50">
          {isChatOpen ? (
            <div className="w-[380px] sm:w-[420px] h-[520px] max-w-[calc(100vw-2.5rem)] max-h-[calc(100vh-6rem)] shadow-2xl rounded-xl border border-border overflow-hidden flex flex-col bg-panel">
              <Suspense
                fallback={
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 bg-panel text-xs text-secondary">
                    <Spinner size="md" />
                    <span>Loading tutor...</span>
                  </div>
                }
              >
                <ChatInterface
                  onClose={() => setIsChatOpen(false)}
                  onNavigateToLogin={() => {
                    setIsChatOpen(false);
                    navigate("/login");
                  }}
                />
              </Suspense>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-panel hover:bg-panel-hover border border-border-subtle hover:border-brand/50 text-primary shadow-xl transition-all cursor-pointer group"
              title="Chat with DSA Tutor"
            >
              <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
              <Bot className="w-4 h-4 text-primary group-hover:text-brand transition-colors" />
              <span className="text-xs font-medium tracking-tight">DSA Tutor</span>
            </button>
          )}
        </div>
      )}

      {/* Accessible Non-Blocking Toast Container */}
      <Toaster theme="dark" position="top-center" richColors closeButton />
    </div>
  );
}
