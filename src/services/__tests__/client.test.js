import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { api, setUnauthorizedHandler } from "@/services/client";

describe("api 401 unauthorized interceptor", () => {
  let originalAdapter;

  beforeEach(() => {
    originalAdapter = api.defaults.adapter;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    setUnauthorizedHandler(null);
  });

  it("invokes unauthorizedHandler on mid-session 401 for protected endpoints", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    api.defaults.adapter = vi.fn((config) =>
      Promise.reject({
        config,
        response: { status: 401, data: { message: "Session expired" } },
      })
    );

    await expect(api.post("/problem/run/123", { code: "pass" })).rejects.toMatchObject({
      userMessage: "Session expired",
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("skips unauthorizedHandler on auth-exempt endpoints like /check and /login", async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    api.defaults.adapter = vi.fn((config) =>
      Promise.reject({
        config,
        response: { status: 401, data: { message: "Not authenticated" } },
      })
    );

    await expect(api.get("/check")).rejects.toBeDefined();
    await expect(api.post("/login", {})).rejects.toBeDefined();
    await expect(api.post("/verify-otp", {})).rejects.toBeDefined();
    await expect(api.post("/resend-otp", {})).rejects.toBeDefined();
    await expect(api.get("/problem/solved")).rejects.toBeDefined();

    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
