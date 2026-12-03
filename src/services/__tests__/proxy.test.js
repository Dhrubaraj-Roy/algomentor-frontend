import { describe, it, expect, vi, afterEach } from "vitest";
import { onRequest } from "../../../functions/api/[[path]].js";

describe("Cloudflare Pages API proxy", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs upstream errors server-side and returns a generic 502 without leaking raw error details", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("connect ECONNREFUSED 10.0.0.42:3000"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await onRequest({
      request: new Request("https://algomentor.pages.dev/api/problem/all", { method: "GET" }),
      params: { path: ["problem", "all"] },
      env: { BACKEND_URL: "https://internal-backend.example.com" },
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(consoleSpy).toHaveBeenCalledWith(
      "[api-proxy] Upstream request failed:",
      expect.objectContaining({
        method: "GET",
        path: "problem/all",
        message: "connect ECONNREFUSED 10.0.0.42:3000",
      })
    );

    expect(response.status).toBe(502);
    expect(response.headers.get("Content-Type")).toBe("application/json");
    expect(response.headers.get("Cache-Control")).toBe("no-store");

    const body = await response.json();
    expect(body).toEqual({
      message: "Failed to reach AlgoMentor backend service. Please try again shortly.",
      code: "UPSTREAM_PROXY_ERROR",
    });
    expect(JSON.stringify(body)).not.toContain("ECONNREFUSED");
    expect(JSON.stringify(body)).not.toContain("10.0.0.42");
  });
});
