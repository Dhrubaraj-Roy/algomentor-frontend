const DEFAULT_BACKEND_URL = "https://algomentor-backend-nc57.onrender.com";

/**
 * Rewrites Set-Cookie headers from the upstream Render backend so cookies are
 * stored as first-party cookies on the Cloudflare Pages domain.
 */
function rewriteCookieForFirstParty(cookie) {
  return cookie
    .replace(/;\s*Domain=[^;]+/gi, "")
    .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
}

/**
 * Cloudflare Pages Function catching all `/api/*` requests and proxying them
 * to the Render backend. Keeps auth cookies same-origin (first-party) and
 * streams Server-Sent Events (SSE) responses transparently.
 */
export async function onRequest(context) {
  const { request, params, env } = context;

  const backendBase = (env.BACKEND_URL || DEFAULT_BACKEND_URL).replace(/\/+$/, "");
  const pathSegments = Array.isArray(params.path)
    ? params.path
    : params.path
      ? [params.path]
      : [];
  const subPath = pathSegments.join("/");

  const incomingUrl = new URL(request.url);
  const targetUrl = `${backendBase}/${subPath}${incomingUrl.search}`;

  const upstreamHeaders = new Headers(request.headers);
  const hopOrEdgeHeaders = [
    "host",
    "connection",
    "content-length",
    "cdn-loop",
    "cf-connecting-ip",
    "cf-ipcountry",
    "cf-ray",
    "cf-visitor",
    "cf-worker",
  ];
  for (const headerName of hopOrEdgeHeaders) {
    upstreamHeaders.delete(headerName);
  }
  upstreamHeaders.set("x-forwarded-host", incomingUrl.host);
  upstreamHeaders.set("x-forwarded-proto", incomingUrl.protocol.replace(":", ""));

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers: upstreamHeaders,
      body: hasBody ? request.body : undefined,
      redirect: "manual",
    });

    const contentType = upstreamResponse.headers.get("content-type") || "";

    // Replace raw HTML gateway error pages (e.g. Render 502 while waking up) with compact JSON
    if (
      upstreamResponse.status >= 502 &&
      upstreamResponse.status <= 504 &&
      !contentType.includes("application/json")
    ) {
      await upstreamResponse.body?.cancel?.().catch(() => {});
      const errorHeaders = new Headers({
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      const renderRouting = upstreamResponse.headers.get("x-render-routing");
      if (renderRouting) {
        errorHeaders.set("x-render-routing", renderRouting);
      }

      return new Response(
        JSON.stringify({
          message:
            "Backend server is waking up or temporarily unavailable. Please wait a moment and try again.",
          code: "BACKEND_UNAVAILABLE",
        }),
        {
          status: upstreamResponse.status,
          headers: errorHeaders,
        }
      );
    }

    const responseHeaders = new Headers(upstreamResponse.headers);

    if (typeof upstreamResponse.headers.getSetCookie === "function") {
      const setCookies = upstreamResponse.headers.getSetCookie();
      if (setCookies.length > 0) {
        responseHeaders.delete("set-cookie");
        for (const cookie of setCookies) {
          responseHeaders.append("set-cookie", rewriteCookieForFirstParty(cookie));
        }
      }
    }

    if (contentType.includes("text/event-stream")) {
      responseHeaders.set("cache-control", "no-cache, no-transform");
    }

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("[api-proxy] Upstream request failed:", {
      method: request.method,
      path: subPath,
      message: err?.message,
    });

    return new Response(
      JSON.stringify({
        message: "Failed to reach AlgoMentor backend service. Please try again shortly.",
        code: "UPSTREAM_PROXY_ERROR",
      }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
