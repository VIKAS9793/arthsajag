/**
 * Standalone edge worker for Sites / Cloudflare Pages.
 * Normalizes known canonical paths without trailing slashes via 301 redirect
 * while preserving direct static asset delivery and SPA fallback on unknown routes.
 */

const KNOWN_NO_SLASH = new Set([
  "/before-borrowing",
  "/manage-emi",
  "/payment-pressure",
  "/recovery-rights",
  "/dos-donts",
  "/faq",
  "/disclaimer",
  "/privacy",
  "/hi",
  "/hi/before-borrowing",
  "/hi/manage-emi",
  "/hi/payment-pressure",
  "/hi/recovery-rights",
  "/hi/dos-donts",
  "/hi/faq",
  "/hi/disclaimer",
  "/hi/privacy",
  "/mr",
  "/mr/before-borrowing",
  "/mr/manage-emi",
  "/mr/payment-pressure",
  "/mr/recovery-rights",
  "/mr/dos-donts",
  "/mr/faq",
  "/mr/disclaimer",
  "/mr/privacy",
]);

const ALIAS_REDIRECTS = new Map([
  ["/scope", "/disclaimer/"],
  ["/hi/scope", "/hi/disclaimer/"],
  ["/mr/scope", "/mr/disclaimer/"],
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (["GET", "HEAD"].includes(request.method)) {
      if (ALIAS_REDIRECTS.has(url.pathname)) {
        return new Response(null, {
          status: 301,
          headers: { location: `${url.origin}${ALIAS_REDIRECTS.get(url.pathname)}${url.search}` },
        });
      }
      if (KNOWN_NO_SLASH.has(url.pathname)) {
        return new Response(null, {
          status: 301,
          headers: { location: `${url.origin}${url.pathname}/${url.search}` },
        });
      }
    }

    const response = await env.ASSETS.fetch(request);
    const acceptsHtml = request.headers.get("accept")?.includes("text/html");

    if (response.status !== 404 || !acceptsHtml || !["GET", "HEAD"].includes(request.method)) {
      return response;
    }

    const indexUrl = new URL(request.url);
    indexUrl.pathname = "/index.html";
    indexUrl.search = "";
    return env.ASSETS.fetch(new Request(indexUrl, request));
  },
};
