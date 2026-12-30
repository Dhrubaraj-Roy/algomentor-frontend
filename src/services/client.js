import axios from "axios";
import { toast } from "sonner";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const COLD_START_TIMEOUT_MS = 65000;
const HEALTH_ATTEMPT_TIMEOUT_MS = 45000;
const HEALTH_POLL_INTERVAL_MS = 3000;
const WAKEUP_TOAST_ID = "algomentor-backend-wakeup";

let inFlightWakeup = null;
let unauthorizedHandler = null;

/**
 * Registers a callback invoked when an authenticated request fails with HTTP 401.
 */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
};

export const notifyUnauthorized = (error) => {
  if (unauthorizedHandler) {
    unauthorizedHandler(error);
  }
};

const AUTH_EXEMPT_401_PATHS = [
  "/check",
  "/login",
  "/register",
  "/verify-otp",
  "/resend-otp",
  "/logout",
  "/problem/solved",
];

// Endpoints that must NEVER undergo automatic cold-start retries (prevents duplicate LLM spend/rate-limit burn)
const NO_COLD_START_RETRY_PATHS = ["/chat"];

const shouldTriggerUnauthorizedHandler = (config) => {
  const url = config?.url || "";
  return !AUTH_EXEMPT_401_PATHS.some((path) => url.includes(path));
};

const shouldAllowColdStartRetry = (config) => {
  if (!config || config.skipColdStartRetry) return false;
  const url = config.url || "";
  return !NO_COLD_START_RETRY_PATHS.some((path) => url.includes(path));
};

const createCancelError = () => {
  if (typeof axios.CanceledError === "function") {
    return new axios.CanceledError("Request canceled");
  }
  const cancelErr = new Error("Request canceled");
  cancelErr.name = "CanceledError";
  cancelErr.code = "ERR_CANCELED";
  return cancelErr;
};

const raceWithSignal = (promise, signal) => {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(createCancelError());
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(createCancelError());
    signal.addEventListener("abort", onAbort, { once: true });

    promise.then(
      (value) => {
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (err) => {
        signal.removeEventListener("abort", onAbort);
        reject(err);
      }
    );
  });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Single-flight backend warm-up helper.
 * Polls `/health` until the Render free-tier instance wakes up (up to ~65s).
 */
const wakeUpBackend = () => {
  if (inFlightWakeup) {
    return inFlightWakeup;
  }

  inFlightWakeup = (async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return false;
    }

    const deadline = Date.now() + COLD_START_TIMEOUT_MS;
    toast.loading("Waking up backend server (30–60s)...", {
      id: WAKEUP_TOAST_ID,
    });

    try {
      while (Date.now() < deadline) {
        const remaining = deadline - Date.now();
        const attemptController = new AbortController();
        const attemptTimer = setTimeout(
          () => attemptController.abort(),
          Math.min(HEALTH_ATTEMPT_TIMEOUT_MS, Math.max(remaining, 1000))
        );

        try {
          const res = await fetch(`${API_BASE_URL}/health`, {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: attemptController.signal,
          });
          clearTimeout(attemptTimer);

          if (res.ok) {
            toast.success("Backend server is ready.", {
              id: WAKEUP_TOAST_ID,
              duration: 2000,
            });
            return true;
          }
        } catch (_) {
          clearTimeout(attemptTimer);
        }

        const timeLeft = deadline - Date.now();
        if (timeLeft <= 0) break;
        await sleep(Math.min(HEALTH_POLL_INTERVAL_MS, timeLeft));
      }

      toast.dismiss(WAKEUP_TOAST_ID);
      return false;
    } finally {
      inFlightWakeup = null;
    }
  })();

  return inFlightWakeup;
};

/**
 * Unified Axios instance with standard configuration.
 * Automatically handles baseURL, cookies, and 65-second cold-start timeout.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // Allows HTTP-only cookies to be sent and received
  timeout: COLD_START_TIMEOUT_MS, // Allows Render free-tier cold starts (30-60s) to finish
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor: Retries cold-start 502/503/504 responses (except non-idempotent AI routes) and normalizes errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Pass through canceled requests silently
    if (axios.isCancel(error) || error.name === "CanceledError" || error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    const status = error.response?.status;
    const isGatewayColdStart = status === 502 || status === 503 || status === 504;
    const isNetworkOrTimeout =
      !error.response && (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED");

    if (
      originalRequest &&
      !originalRequest._coldStartRetried &&
      shouldAllowColdStartRetry(originalRequest) &&
      (isGatewayColdStart || isNetworkOrTimeout)
    ) {
      originalRequest._coldStartRetried = true;
      const wokeUp = await raceWithSignal(wakeUpBackend(), originalRequest.signal);
      if (wokeUp) {
        return api.request(originalRequest);
      }
    }

    if (
      status === 401 &&
      unauthorizedHandler &&
      shouldTriggerUnauthorizedHandler(originalRequest)
    ) {
      unauthorizedHandler(error);
    }

    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      error.message =
        "The request took too long and timed out. The server may still be waking up—please retry in a moment.";
    }

    if (status === 502 || status === 503 || status === 504) {
      error.userMessage =
        error.response?.data?.message ||
        "The backend server is waking up or temporarily unavailable. Please wait a few seconds and try again.";
    } else {
      // Standardized user-facing error message
      error.userMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "An unexpected network error occurred.";
    }

    return Promise.reject(error);
  }
);

export default api;
