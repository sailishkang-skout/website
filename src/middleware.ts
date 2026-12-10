import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { WORKSPACE_ORIGIN } from "@/lib/constants";

/**
 * Forwards /api/public/* to the API. Vercel sets x-real-ip and x-vercel-ip-country itself, so a caller cannot forge
 * them. The API's proxy trusts x-skout-client-ip and x-skout-client-country only alongside the shared secret.
 */
function proxyPublicApi(request: NextRequest) {
  const secret = process.env.EDGE_SHARED_SECRET;
  const clientIp = request.headers.get("x-real-ip");
  if (!secret || !clientIp) return new NextResponse("Service unavailable", { status: 503 });

  const headers = new Headers(request.headers);
  headers.delete("cookie");
  headers.set("x-skout-edge-secret", secret);
  headers.set("x-skout-client-ip", clientIp);
  // PAPI-094: the caller's country from Vercel's geo lookup, for the API abuse dashboard. Always set (empty when
  // unknown) so a value the caller sent in this header can't reach the API.
  headers.set("x-skout-client-country", request.headers.get("x-vercel-ip-country") ?? "");
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(new URL(pathname + search, WORKSPACE_ORIGIN), {
    request: { headers },
  });
}

/**
 * /api/public alone is only the prefix: it has no endpoint, and Caddy's public rule (/api/public/*) doesn't cover
 * it, so it isn't sent to the API. Answer here in the API's error format instead of the website's HTML 404.
 */
function publicApiRootNotFound() {
  const requestId = `req_${crypto.randomUUID().replace(/-/g, "")}`;
  return NextResponse.json(
    {
      error: {
        type: "invalid_request_error",
        code: "not_found",
        message:
          "No endpoint at this path. The API is at https://www.skoutai.io/api/public/v1; see https://www.skoutai.io/docs/api/reference.",
        request_id: requestId,
        doc_url: "https://www.skoutai.io/docs/api/errors#not_found",
      },
    },
    {
      status: 404,
      headers: {
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "strict-transport-security": "max-age=63072000; includeSubDomains",
        "x-request-id": requestId,
      },
    },
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/public" || pathname === "/api/public/") return publicApiRootNotFound();
  if (pathname.startsWith("/api/public/")) return proxyPublicApi(request);

  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const token = request.cookies.get("admin_token")?.value;
    if (!token || token !== process.env.ADMIN_SECRET) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/public", "/api/public/:path*"],
};
