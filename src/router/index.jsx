import React, { Suspense, lazy, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { toast } from "sonner";
import ErrorBoundary from "@/components/ErrorBoundary";
import Spinner from "@/components/Spinner";
import MainLayout from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import AdminRoute from "@/router/AdminRoute";
import GuestRoute from "@/router/GuestRoute";
import { setUnauthorizedHandler } from "@/services/client";
import { sessionExpired } from "@/store/auth";

const ProblemDetailPage = lazy(() => import("@/pages/ProblemDetailPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const CreateProblemPage = lazy(() => import("@/pages/CreateProblemPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[calc(100dvh-52px)] bg-canvas flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <span className="text-xs text-secondary">Loading view...</span>
      </div>
    </div>
  );
}

function RootShell() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const isAuthenticatedRef = useRef(isAuthenticated);

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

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

  return (
    <ErrorBoundary
      key={location.pathname}
      title="Failed to load page"
      message="An error occurred while loading this view. You can retry below or return to problems."
    >
      <Suspense fallback={<RouteLoadingFallback />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  );
}

const router = createBrowserRouter([
  {
    element: <RootShell />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: "/", element: <HomePage /> },
          {
            path: "/admin",
            element: (
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            ),
          },
          {
            path: "/problem/create",
            element: (
              <AdminRoute>
                <CreateProblemPage />
              </AdminRoute>
            ),
          },
          {
            path: "/login",
            element: (
              <GuestRoute>
                <AuthPage />
              </GuestRoute>
            ),
          },
          {
            path: "/signup",
            element: (
              <GuestRoute>
                <AuthPage />
              </GuestRoute>
            ),
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
      {
        path: "/problem/:id",
        element: <ProblemDetailPage />,
      },
    ],
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}
